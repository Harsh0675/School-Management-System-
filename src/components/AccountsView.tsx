import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Student } from '../types';
import { inputCls, primaryBtn, useToast } from './ui';

interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  student_id: string | null;
}

const ROLE_OPTIONS = [
  ['pending', 'No access'],
  ['principal', 'Principal'],
  ['teacher', 'Teacher'],
  ['accountant', 'Accountant'],
  ['student', 'Student / Parent'],
];

const Row: React.FC<{ profile: Profile; students: Student[]; own: boolean; onSaved: (p: Profile) => void }> = ({ profile, students, own, onSaved }) => {
  const toast = useToast();
  const [role, setRole] = useState(profile.role);
  const [studentId, setStudentId] = useState(profile.student_id ?? '');
  const changed = role !== profile.role || (role === 'student' && studentId !== (profile.student_id ?? ''));

  const save = async () => {
    const student_id = role === 'student' ? studentId : null;
    const { data, error } = await supabase!.from('profiles').update({ role, student_id }).eq('id', profile.id).select('id');
    if (error || !data.length) { toast(`Not saved: ${error?.message ?? 'not allowed'}`, 'info'); return; }
    onSaved({ ...profile, role, student_id });
    toast(`Updated ${profile.email}`);
  };

  return (
    <li className="py-3 flex flex-wrap items-center gap-2">
      <div className="flex-1 min-w-48">
        <div className="text-sm font-bold text-slate-900">{profile.full_name || profile.email}{own && ' (you)'}</div>
        <div className="text-xs text-slate-500">{profile.email}</div>
      </div>
      <select aria-label={`Role for ${profile.email}`} disabled={own} value={role} onChange={(e) => setRole(e.target.value)} className={`${inputCls} !w-44`}>
        {ROLE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      {role === 'student' && (
        <select aria-label={`Student for ${profile.email}`} value={studentId} onChange={(e) => setStudentId(e.target.value)} className={`${inputCls} !w-60`}>
          <option value="">Choose the student…</option>
          {students.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.grade}-{s.section} ({s.admissionNo})</option>)}
        </select>
      )}
      {!own && <button className={primaryBtn} disabled={!changed || (role === 'student' && !studentId)} onClick={save}>Save</button>}
    </li>
  );
};

export const AccountsView: React.FC<{ students: Student[]; myId: string }> = ({ students, myId }) => {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase!.from('profiles').select('id,email,full_name,role,student_id').order('created_at', { ascending: false })
      .then(({ data, error }) => (error ? setError(error.message) : setProfiles(data as Profile[])));
  }, []);

  const waiting = profiles?.filter((p) => p.role === 'pending').length ?? 0;

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-5xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-slate-900 font-outfit">Accounts</h2>
        <p className="text-xs text-slate-500 mt-1">
          {waiting} waiting for approval. Anyone can create an account, so give access only after confirming who the person is.
        </p>
      </div>
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      <ul className="bg-white rounded-2xl border border-slate-200 px-5 divide-y divide-slate-100">
        {profiles?.map((p) => (
          <Row key={p.id} profile={p} students={students} own={p.id === myId}
            onSaved={(next) => setProfiles((list) => list!.map((x) => (x.id === next.id ? next : x)))} />
        ))}
      </ul>
    </div>
  );
};
