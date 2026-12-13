import React, { useRef, useState } from 'react';
import { cloudEnabled } from '../lib/supabase';
import { AlertTriangle, Download, RotateCcw, Upload } from 'lucide-react';
import { FeeItem, Student } from '../types';
import { ConfirmDialog, dangerBtn, ghostBtn, primaryBtn } from './ui';

interface Props {
  students: Student[];
  fees: FeeItem[];
  onSelectStudent: (s: Student) => void;
  onBackup: () => void;
  onRestore: (file: File) => void;
  onReset?: () => void;
}

const Bar: React.FC<{ label: string; value: number; max: number; text: string; color: string }> = ({ label, value, max, text, color }) => (
  <div>
    <div className="flex justify-between text-xs mb-1"><span className="font-semibold text-slate-700">{label}</span><span className="text-slate-500 font-mono">{text}</span></div>
    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden"><div className={`h-full rounded-full ${color}`} style={{ width: `${max ? (value / max) * 100 : 0}%` }} /></div>
  </div>
);

const Card: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
    <h3 className="text-sm font-bold text-slate-900 font-outfit">{title}</h3>
    {children}
  </section>
);

export const InsightsView: React.FC<Props> = ({ students, fees, onSelectStudent, onBackup, onRestore, onReset }) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const classes = [...new Set(students.map((s) => s.grade))].sort((a, b) => parseInt(a) - parseInt(b));
  const collected = fees.reduce((a, f) => a + f.paidAmount, 0);
  const due = fees.reduce((a, f) => a + f.dueAmount, 0);
  const atRisk = students
    .map((s) => ({
      s,
      reasons: [
        s.attendanceRate < 75 && `Attendance ${s.attendanceRate}% (below 75%)`,
        s.totalFeeDue > 0 && `Fee due ₹${s.totalFeeDue.toLocaleString('en-IN')}`,
        s.exams?.[0] && s.exams[0].percentage < 45 && `Last exam ${s.exams[0].percentage}%`,
      ].filter(Boolean) as string[],
    }))
    .filter((x) => x.reasons.length)
    .sort((a, b) => b.reasons.length - a.reasons.length);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-slate-900 font-outfit">Insights & Data</h2>
        <p className="text-xs text-slate-500 mt-1">Live figures from your current records.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card title="Average attendance by class">
          {classes.map((g) => {
            const list = students.filter((s) => s.grade === g);
            const avg = +(list.reduce((a, s) => a + s.attendanceRate, 0) / list.length).toFixed(1);
            return <Bar key={g} label={`Class ${g} (${list.length})`} value={avg} max={100} text={`${avg}%`} color={avg < 75 ? 'bg-rose-500' : 'bg-emerald-500'} />;
          })}
        </Card>

        <Card title="Fee collection">
          <Bar label="Collected" value={collected} max={collected + due} text={`₹${collected.toLocaleString('en-IN')}`} color="bg-emerald-500" />
          <Bar label="Outstanding" value={due} max={collected + due} text={`₹${due.toLocaleString('en-IN')}`} color="bg-rose-500" />
          <p className="text-xs text-slate-500">Recovery rate: <strong className="text-slate-900">{collected + due ? Math.round((collected / (collected + due)) * 100) : 0}%</strong></p>
        </Card>
      </div>

      <Card title={`Students needing attention (${atRisk.length})`}>
        {atRisk.length === 0 && <p className="text-xs text-slate-500">Everyone is on track.</p>}
        <div className="divide-y divide-slate-100">
          {atRisk.map(({ s, reasons }) => (
            <button key={s.id} onClick={() => onSelectStudent(s)} className="w-full flex flex-wrap items-center justify-between gap-2 py-2.5 text-left hover:bg-slate-50 rounded-lg px-2">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900"><AlertTriangle className="w-4 h-4 text-amber-500" />{s.name}<span className="text-xs font-normal text-slate-500">Class {s.grade}-{s.section}</span></span>
              <span className="flex flex-wrap gap-1.5">{reasons.map((r) => <span key={r} className="text-[11px] font-semibold bg-rose-50 text-rose-700 rounded-full px-2 py-0.5">{r}</span>)}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card title="Backup & restore">
        <p className="text-xs text-slate-500">{cloudEnabled ? 'Records are stored in the school database.' : 'Records are stored only in this browser on this device.'} Download a backup regularly; the file contains student personal data, so keep it private.</p>
        <div className="flex flex-wrap gap-2">
          <button className={`${primaryBtn} inline-flex items-center gap-1.5`} onClick={onBackup}><Download className="w-3.5 h-3.5" />Download backup</button>
          <button className={`${ghostBtn} inline-flex items-center gap-1.5`} onClick={() => fileRef.current?.click()}><Upload className="w-3.5 h-3.5" />Restore from file</button>
          {onReset && <button className={`${dangerBtn} inline-flex items-center gap-1.5`} onClick={() => setConfirmReset(true)}><RotateCcw className="w-3.5 h-3.5" />Reset to sample data</button>}
        </div>
        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => { setPendingFile(e.target.files?.[0] ?? null); e.target.value = ''; }} />
      </Card>

      {pendingFile && <ConfirmDialog title="Restore this backup?" message={`All current records will be replaced by the contents of ${pendingFile.name}.`} confirmLabel="Restore" onConfirm={() => onRestore(pendingFile)} onClose={() => setPendingFile(null)} />}
      {confirmReset && onReset && <ConfirmDialog title="Reset all data?" message="Every admission, payment, notice and attendance entry you added will be replaced by the sample data." confirmLabel="Reset data" onConfirm={onReset} onClose={() => setConfirmReset(false)} />}
    </div>
  );
};
