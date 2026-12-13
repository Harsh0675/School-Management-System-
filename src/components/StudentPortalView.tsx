import React from 'react';
import { GraduationCap, IdCard } from 'lucide-react';
import { SchoolNotice, Student } from '../types';
import { ghostBtn, primaryBtn } from './ui';

interface Props {
  student: Student;
  notices: SchoolNotice[];
  onPrintReportCard: () => void;
  onPrintIdCard: () => void;
}

export const StudentPortalView: React.FC<Props> = ({ student, notices, onPrintReportCard, onPrintIdCard }) => {
  const rate = student.attendanceRate;
  const exam = student.exams?.[0];
  const cards = [
    { label: 'Attendance', value: `${rate}%`, note: rate < 75 ? 'Below the 75% board requirement' : 'Eligible for board exams', bad: rate < 75 },
    { label: 'Latest result', value: exam ? `${exam.percentage}%` : '—', note: exam ? exam.examName : 'No marks entered yet', bad: false },
    { label: 'Fee due', value: `₹${student.totalFeeDue.toLocaleString('en-IN')}`, note: student.totalFeeDue ? 'Pay at the fee counter' : 'All clear', bad: student.totalFeeDue > 0 },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-5xl mx-auto">
      <div className="bg-slate-900 text-white rounded-3xl p-6 flex flex-wrap items-center gap-4">
        <img src={student.avatarUrl} alt="" className="w-16 h-16 rounded-2xl object-cover" />
        <div className="flex-1 min-w-48">
          <h2 className="text-2xl font-bold font-outfit">Welcome, {student.name}</h2>
          <p className="text-xs text-slate-300">Class {student.grade}-{student.section} • Roll {student.rollNo} • {student.admissionNo}</p>
        </div>
        <button className={`${primaryBtn} inline-flex items-center gap-1.5`} onClick={onPrintReportCard}><GraduationCap className="w-4 h-4" />Marksheet</button>
        <button className={`${ghostBtn} inline-flex items-center gap-1.5`} onClick={onPrintIdCard}><IdCard className="w-4 h-4" />ID card</button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="text-[11px] font-bold uppercase text-slate-400">{c.label}</div>
            <div className={`text-3xl font-bold font-outfit ${c.bad ? 'text-rose-600' : 'text-slate-900'}`}>{c.value}</div>
            <div className="text-xs text-slate-500">{c.note}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 font-outfit">Latest notices</h3>
        {notices.slice(0, 3).map((n) => (
          <div key={n.id} className="border-t border-slate-100 pt-3">
            <h4 className="text-xs font-bold text-slate-900">{n.title}</h4>
            <p className="text-xs text-slate-600 mt-1 line-clamp-2">{n.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
