-- School portal database. Paste the whole file into Supabase > SQL Editor > Run.
-- Safe to run again after an update.

-- One row per login. New sign-ups are 'pending' and can read nothing until the principal approves them.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'pending' check (role in ('pending','principal','teacher','accountant','student')),
  student_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.students (id text primary key, data jsonb not null, created_at timestamptz not null default now());
create table if not exists public.fees (id text primary key, data jsonb not null, student_id text generated always as (data->>'studentId') stored, created_at timestamptz not null default now());
create table if not exists public.notices (id text primary key, data jsonb not null, created_at timestamptz not null default now());
create table if not exists public.staff (id text primary key, data jsonb not null, created_at timestamptz not null default now());
create table if not exists public.attendance (id text primary key, data jsonb not null, created_at timestamptz not null default now());

create or replace function public.my_role() returns text
language sql stable security definer set search_path = '' as
$$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.my_student() returns text
language sql stable security definer set search_path = '' as
$$ select student_id from public.profiles where id = auth.uid() and role = 'student' $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Teachers cannot change fee figures; the fee desk can change nothing else on a student.
create or replace function public.guard_student_update() returns trigger
language plpgsql security definer set search_path = '' as $$
declare fee_keys text[] := array['totalFeeDue','totalFeePaid','feeStatus']; k text;
begin
  if public.my_role() = 'teacher' then
    foreach k in array fee_keys loop new.data := jsonb_set(new.data, array[k], coalesce(old.data->k, 'null')); end loop;
  elsif public.my_role() = 'accountant' then
    declare incoming jsonb := new.data;
    begin
      new.data := old.data;
      foreach k in array fee_keys loop new.data := jsonb_set(new.data, array[k], coalesce(incoming->k, old.data->k, 'null')); end loop;
    end;
  end if;
  return new;
end $$;

drop trigger if exists guard_student_update on public.students;
create trigger guard_student_update before update on public.students for each row execute function public.guard_student_update();

alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.fees enable row level security;
alter table public.notices enable row level security;
alter table public.staff enable row level security;
alter table public.attendance enable row level security;

revoke all on public.profiles, public.students, public.fees, public.notices, public.staff, public.attendance from anon;
grant select, insert, update, delete on public.profiles, public.students, public.fees, public.notices, public.staff, public.attendance to authenticated;

do $$
declare p record;
begin
  for p in select policyname, tablename from pg_policies where schemaname = 'public'
    and tablename in ('profiles','students','fees','notices','staff','attendance')
  loop execute format('drop policy %I on public.%I', p.policyname, p.tablename); end loop;
end $$;

create policy read_profiles on public.profiles for select to authenticated using (id = auth.uid() or public.my_role() = 'principal');
-- The principal manages other accounts, never their own, so the school cannot lock itself out.
create policy manage_profiles on public.profiles for update to authenticated
  using (public.my_role() = 'principal' and id <> auth.uid()) with check (public.my_role() = 'principal' and id <> auth.uid());

create policy read_students on public.students for select to authenticated
  using (public.my_role() in ('principal','teacher','accountant') or id = public.my_student());
create policy add_students on public.students for insert to authenticated with check (public.my_role() = 'principal');
create policy edit_students on public.students for update to authenticated
  using (public.my_role() in ('principal','teacher','accountant')) with check (public.my_role() in ('principal','teacher','accountant'));
create policy remove_students on public.students for delete to authenticated using (public.my_role() = 'principal');

create policy read_fees on public.fees for select to authenticated
  using (public.my_role() in ('principal','accountant') or student_id = public.my_student());
create policy add_fees on public.fees for insert to authenticated with check (public.my_role() in ('principal','accountant'));
create policy edit_fees on public.fees for update to authenticated
  using (public.my_role() in ('principal','accountant')) with check (public.my_role() in ('principal','accountant'));
create policy remove_fees on public.fees for delete to authenticated using (public.my_role() = 'principal');

create policy read_notices on public.notices for select to authenticated
  using (public.my_role() in ('principal','teacher','accountant')
    or (public.my_role() = 'student' and data->>'targetAudience' is distinct from 'Teachers'));
create policy write_notices on public.notices for all to authenticated
  using (public.my_role() in ('principal','teacher')) with check (public.my_role() in ('principal','teacher'));

create policy read_staff on public.staff for select to authenticated using (public.my_role() in ('principal','teacher','accountant'));
create policy write_staff on public.staff for all to authenticated using (public.my_role() = 'principal') with check (public.my_role() = 'principal');

create policy write_attendance on public.attendance for all to authenticated
  using (public.my_role() in ('principal','teacher')) with check (public.my_role() in ('principal','teacher'));
