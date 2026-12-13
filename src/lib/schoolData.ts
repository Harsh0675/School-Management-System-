import { useCallback, useEffect, useRef, useState } from 'react';
import { MOCK_FEES, MOCK_NOTICES, MOCK_STAFF, MOCK_STUDENTS } from '../data/mockData';
import { setAttendanceStore } from '../services/storage';
import { AttendanceRecord, FeeItem, SchoolNotice, StaffMember, Student } from '../types';
import { usePersistentState } from './store';
import { cloudEnabled, supabase } from './supabase';

export interface SchoolData {
  students: Student[];
  fees: FeeItem[];
  notices: SchoolNotice[];
  staff: StaffMember[];
}

type Table = keyof SchoolData | 'attendance';
type Row = { id: string; data: unknown };

export type CloudSnapshot = SchoolData & { attendance: Map<string, AttendanceRecord[]> };

const PAGE = 1000; // Supabase returns at most this many rows per request.

async function readAll(table: Table): Promise<Row[]> {
  const rows: Row[] = [];
  for (;;) {
    const { data, error } = await supabase!.from(table).select('id,data')
      .order('created_at', { ascending: false }).order('id').range(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data as Row[]));
    if (data.length < PAGE) return rows;
  }
}

export async function loadSnapshot(): Promise<CloudSnapshot> {
  const [students, fees, notices, staff, attendance] = await Promise.all(
    (['students', 'fees', 'notices', 'staff', 'attendance'] as const).map(readAll),
  );
  const unwrap = <T,>(rows: Row[]) => rows.map((r) => r.data as T);
  return {
    students: unwrap<Student>(students), fees: unwrap<FeeItem>(fees), notices: unwrap<SchoolNotice>(notices), staff: unwrap<StaffMember>(staff),
    attendance: new Map(attendance.map((r) => [r.id, r.data as AttendanceRecord[]])),
  };
}

const chunks = <T,>(list: T[], size: number) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

// A write the database rules block can come back as "0 rows" instead of an error, so count the rows.
function check(result: { data: unknown[] | null; error: { message: string } | null }, expected: number) {
  if (result.error) throw new Error(result.error.message);
  if ((result.data?.length ?? 0) < expected) throw new Error('your account is not allowed to change this');
}

/** Sends only what changed between two versions of a list, so one user's save does not overwrite other records. */
async function pushDiff(table: Table, prev: { id: string }[], next: { id: string }[]) {
  const before = new Map(prev.map((r) => [r.id, r]));
  const keep = new Set(next.map((r) => r.id));
  const added = next.filter((r) => !before.has(r.id));
  const changed = next.filter((r) => before.has(r.id) && JSON.stringify(before.get(r.id)) !== JSON.stringify(r));
  const removed = prev.filter((r) => !keep.has(r.id)).map((r) => r.id);
  const db = () => supabase!.from(table);

  for (const part of chunks(added, 500)) check(await db().insert(part.map((r) => ({ id: r.id, data: r }))).select('id'), part.length);
  for (const r of changed) check(await db().update({ data: r }).eq('id', r.id).select('id'), 1);
  for (const part of chunks(removed, 100)) check(await db().delete().in('id', part).select('id'), part.length);
}

type Setter<T> = (action: T | ((current: T) => T)) => void;
type Setters = { [K in keyof SchoolData as `set${Capitalize<K>}`]: Setter<SchoolData[K]> };
export type SchoolStore = SchoolData & Setters;

function useDemoData(): SchoolStore {
  const [students, setStudents] = usePersistentState<Student[]>('students', MOCK_STUDENTS);
  const [fees, setFees] = usePersistentState<FeeItem[]>('fees', MOCK_FEES);
  const [notices, setNotices] = usePersistentState<SchoolNotice[]>('notices', MOCK_NOTICES);
  const [staff, setStaff] = usePersistentState<StaffMember[]>('staff', MOCK_STAFF);
  return { students, fees, notices, staff, setStudents, setFees, setNotices, setStaff };
}

function useCloudData(snapshot: CloudSnapshot, onError: (message: string) => void): SchoolStore {
  const [data, setData] = useState<SchoolData>(snapshot);
  const current = useRef<SchoolData>(snapshot);
  const attendance = useRef(snapshot.attendance);
  const queue = useRef(Promise.resolve());
  const pending = useRef(0);
  const report = useRef(onError);
  report.current = onError;

  const reload = useCallback(async () => {
    const fresh = await loadSnapshot();
    if (pending.current) return; // a newer local change is still being saved
    current.current = fresh;
    attendance.current = fresh.attendance;
    setData(fresh);
  }, []);

  // Saves run one at a time, in the order they were made.
  const enqueue = useCallback((job: () => Promise<void>) => {
    pending.current += 1;
    queue.current = queue.current.then(job).then(
      () => { pending.current -= 1; },
      (err: Error) => {
        pending.current -= 1;
        report.current(`Not saved: ${err.message}`);
        return reload().catch(() => {});
      },
    );
  }, [reload]);

  const setter = useCallback(<K extends keyof SchoolData>(key: K): Setter<SchoolData[K]> => (action) => {
    const prev = current.current[key];
    const next = typeof action === 'function' ? (action as (c: SchoolData[K]) => SchoolData[K])(prev) : action;
    current.current = { ...current.current, [key]: next };
    setData(current.current);
    enqueue(() => pushDiff(key, prev, next));
  }, [enqueue]);

  // The attendance screen reads synchronously, so serve it from the loaded copy.
  useState(() => setAttendanceStore({
    get: (key) => attendance.current.get(key) ?? [],
    set: (key, records) => {
      const exists = attendance.current.has(key);
      attendance.current.set(key, records);
      enqueue(async () => {
        const table = supabase!.from('attendance');
        check(await (exists ? table.update({ data: records }).eq('id', key).select('id') : table.insert({ id: key, data: records }).select('id')), 1);
      });
    },
    all: () => Object.fromEntries(attendance.current),
    replace: (entries) => {
      const toRows = (m: Map<string, AttendanceRecord[]>) => [...m].map(([id, records]) => ({ id, records }));
      const prev = toRows(attendance.current);
      attendance.current = new Map(Object.entries(entries));
      const next = toRows(attendance.current);
      enqueue(async () => {
        const keep = new Set(next.map((r) => r.id));
        const had = new Set(prev.map((r) => r.id));
        const removed = prev.filter((r) => !keep.has(r.id)).map((r) => r.id);
        for (const part of chunks(removed, 100)) check(await supabase!.from('attendance').delete().in('id', part).select('id'), part.length);
        for (const r of next) {
          const table = supabase!.from('attendance');
          check(await (had.has(r.id) ? table.update({ data: r.records }).eq('id', r.id).select('id') : table.insert({ id: r.id, data: r.records }).select('id')), 1);
        }
      });
    },
  }));

  // Pick up other people's changes.
  useEffect(() => {
    const refresh = () => { if (!pending.current && !document.hidden) reload().catch(() => {}); };
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [reload]);

  return { ...data, setStudents: setter('students'), setFees: setter('fees'), setNotices: setter('notices'), setStaff: setter('staff') };
}

export const useSchoolData: (snapshot: CloudSnapshot | null, onError: (message: string) => void) => SchoolStore = cloudEnabled
  ? (snapshot, onError) => useCloudData(snapshot!, onError)
  : () => useDemoData();
