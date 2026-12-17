import React from 'react';
import { 
  X, 
  Printer, 
  Download, 
  Award, 
  ShieldCheck, 
  School, 
  Calendar, 
  Phone, 
  MapPin,
  CheckCircle2
} from 'lucide-react';
import { Student, FeeItem, SchoolNotice } from '../types';
import { SCHOOL_INFO } from '../data/mockData';
import { allStoredAttendance } from '../services/storage';
import { divisionFor } from './MarksModal';

/** Attendance from the saved register only; blank when nothing has been marked. */
const registerAttendance = (studentId: string) => {
  const marks = Object.values(allStoredAttendance()).flat().filter((r) => r.studentId === studentId);
  if (!marks.length) return '—';
  const present = marks.filter((r) => r.status === 'present' || r.status === 'late').length;
  return `${Math.round((present / marks.length) * 100)}% (${present} of ${marks.length} days)`;
};

export type PrintableDocumentType = 
  | { type: 'report_card'; student: Student }
  | { type: 'id_card'; student: Student }
  | { type: 'fee_receipt'; feeItem: FeeItem }
  | { type: 'notice'; notice: SchoolNotice }
  | { type: 'text'; title: string; content: string };

interface PrintableDocumentModalProps {
  documentData: PrintableDocumentType | null;
  onClose: () => void;
}

export const PrintableDocumentModal: React.FC<PrintableDocumentModalProps> = ({
  documentData,
  onClose
}) => {
  if (!documentData) return null;

  const exam = documentData.type === 'report_card' ? documentData.student.exams?.[0] : undefined;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-none print:rounded-none">
        {/* Top Floating Control Bar (Hidden on Print) */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <School className="w-5 h-5 text-amber-400" />
            <span className="font-bold text-xs sm:text-sm font-outfit">
              MP Board Print Preview • {SCHOOL_INFO.name}, Bhopal
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print / PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Content Body */}
        <div className="p-8 overflow-y-auto space-y-6 text-slate-900 bg-white print:p-6 print:overflow-visible">
          {documentData.type === 'text' && (
            <div>
              <h2 className="text-lg font-bold mb-3">{documentData.title}</h2>
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{documentData.content}</div>
            </div>
          )}
          
          {/* ========================================================================= */}
          {/* TYPE 1: MP BOARD MARKSHEET */}
          {/* ========================================================================= */}
          {documentData.type === 'report_card' && (
            <div className="border-4 border-double border-slate-800 p-6 space-y-6 rounded-2xl bg-white">
              {/* Header Letterhead */}
              <div className="text-center border-b-2 border-slate-800 pb-4 space-y-1">
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 text-amber-400 border border-amber-400 flex items-center justify-center font-bold text-xl shadow-md">
                    MP
                  </div>
                  <div>
                    <h1 className="text-2xl font-black font-outfit uppercase tracking-tight text-slate-900">
                      {SCHOOL_INFO.name}
                    </h1>
                    <p className="text-[11px] font-semibold text-slate-700">
                      {SCHOOL_INFO.affiliation} • School Code: {SCHOOL_INFO.schoolCode} • DISE: {SCHOOL_INFO.diseCode}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {SCHOOL_INFO.address} • Email: {SCHOOL_INFO.email}
                    </p>
                  </div>
                </div>
                <div className="mt-3 inline-block px-4 py-1 bg-slate-900 text-amber-300 font-bold text-xs uppercase tracking-widest rounded-full">
                  MPBSE, Bhopal • {exam ? `${exam.examName} • ${exam.academicYear}` : 'Marksheet'}
                </div>
              </div>

              {/* Student Bio Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-amber-50/50 p-4 rounded-xl border border-amber-200 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Student Name</span>
                  <strong className="text-sm font-outfit text-slate-900">{documentData.student.name}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Samagra ID</span>
                  <span className="font-mono font-bold text-slate-800">{documentData.student.samagraId || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Class / Section</span>
                  <strong className="text-slate-900">Class {documentData.student.grade} - {documentData.student.section}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Board Roll No</span>
                  <strong className="font-mono text-slate-900">{documentData.student.rollNo}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Father's Name</span>
                  <span className="font-medium text-slate-800">{documentData.student.fatherName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Mother's Name</span>
                  <span className="font-medium text-slate-800">{documentData.student.motherName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Medium</span>
                  <span className="font-medium text-slate-800">English</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Attendance</span>
                  <span className="font-bold text-emerald-700 font-mono">{registerAttendance(documentData.student.id)}</span>
                </div>
              </div>

              {/* Scholastic Marks Table */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 font-mono">
                  Part 1: Scholastic Evaluation (Theory and Practical)
                </h3>
                <table className="w-full text-left text-xs border border-slate-300">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                    <tr>
                      <th className="p-2.5 border-r border-slate-300">Subject</th>
                      <th className="p-2.5 text-center border-r border-slate-300">Theory (75/80)</th>
                      <th className="p-2.5 text-center border-r border-slate-300">Practical / Project (25/20)</th>
                      <th className="p-2.5 text-center border-r border-slate-300">Total (100)</th>
                      <th className="p-2.5 text-center">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {documentData.student.exams && documentData.student.exams[0] ? (
                      documentData.student.exams[0].grades.map((g, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-medium border-r border-slate-300">{g.subject}</td>
                          <td className="p-2.5 text-center font-mono border-r border-slate-300">{g.theoryMarks ?? '—'}</td>
                          <td className="p-2.5 text-center font-mono border-r border-slate-300">{g.practicalMarks ?? '—'}</td>
                          <td className="p-2.5 text-center font-bold font-mono border-r border-slate-300">{g.marksObtained}</td>
                          <td className="p-2.5 text-center font-bold text-slate-900">{g.grade}</td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={5} className="p-4 text-center">No examination records logged</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Co-Scholastic & Remarks */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <h4 className="font-bold text-slate-800 uppercase text-[10px]">Part 2: Co-scholastic and Personal Qualities (CCE)</h4>
                  {['Moral and Environmental Education', 'Art and Cultural Activities', 'Physical and Yoga Education', 'Discipline and Regularity'].map((quality) => (
                    <div key={quality} className="flex justify-between gap-2"><span>{quality}:</span> <span className="w-16 border-b border-slate-400" /></div>
                  ))}
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <h4 className="font-bold text-slate-800 uppercase text-[10px]">Result and Division</h4>
                  <div className="flex justify-between"><span>Total percentage:</span> <strong className="text-slate-900 font-mono">{exam ? `${exam.percentage}%` : '—'}</strong></div>
                  <div className="flex justify-between"><span>Division:</span> <strong className="text-emerald-700">{exam ? divisionFor(exam) : '—'}</strong></div>
                  <div className="text-[11px] text-slate-600 pt-1">
                    Class teacher's remark: {exam?.remarks ? <em>{exam.remarks}</em> : <span className="block mt-4 border-b border-slate-400" />}
                  </div>
                </div>
              </div>

              {/* Signatures & Stamp */}
              <div className="pt-10 flex items-end justify-between text-center text-xs">
                <div className="space-y-1">
                  <div className="w-32 border-b border-slate-900 mx-auto"></div>
                  <span className="font-bold text-slate-700">Class Teacher</span>
                </div>

                <div className="w-24 h-24 rounded-full border-2 border-dashed border-amber-700 flex flex-col items-center justify-center text-[9px] font-bold text-slate-800 uppercase">
                  <span>School Seal</span>
                  <span>MPBSE Bhopal</span>
                </div>

                <div className="space-y-1">
                  <div className="w-32 border-b border-slate-900 mx-auto"></div>
                  <span className="font-bold text-slate-700">Principal</span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TYPE 2: STUDENT ID CARD */}
          {/* ========================================================================= */}
          {documentData.type === 'id_card' && (
            <div className="max-w-md mx-auto space-y-6">
              {/* Front Side */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 text-white rounded-3xl p-6 shadow-xl border-2 border-amber-500/40 relative overflow-hidden">
                <div className="flex items-center gap-3 pb-3 border-b border-amber-500/30">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-lg">
                    MP
                  </div>
                  <div>
                    <h3 className="font-bold font-outfit text-sm tracking-tight">{SCHOOL_INFO.name}</h3>
                    <p className="text-[10px] text-amber-300">MPBSE, Bhopal • Student Identity Card</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <img
                    src={documentData.student.avatarUrl}
                    alt={documentData.student.name}
                    className="w-24 h-28 rounded-2xl object-cover border-2 border-white shadow-md shrink-0"
                  />
                  <div className="space-y-1 text-xs">
                    <h4 className="text-base font-bold text-white font-outfit">{documentData.student.name}</h4>
                    <div className="text-amber-200">
                      Class: <strong className="text-white">{documentData.student.grade} - {documentData.student.section}</strong>
                    </div>
                    <div className="text-amber-200">
                      Samagra ID: <strong className="font-mono text-white">{documentData.student.samagraId || '—'}</strong>
                    </div>
                    <div className="text-amber-200">
                      Admission No: <strong className="font-mono text-white">{documentData.student.admissionNo}</strong>
                    </div>
                    <div className="text-amber-200">
                      Blood Group: <strong className="text-white">{documentData.student.bloodGroup || '—'}</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-amber-500/30 flex items-center justify-between text-[10px] text-amber-300">
                  <span>School Code: {SCHOOL_INFO.schoolCode}</span>
                  <span className="font-bold text-white">Session: {SCHOOL_INFO.session}</span>
                </div>
              </div>

              {/* Back Side */}
              <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-md border-2 border-slate-300 text-xs space-y-3">
                <div className="text-center font-bold text-slate-800 text-[11px] uppercase border-b pb-2">
                  Emergency Contact and Address
                </div>
                <div className="space-y-1 text-[11px] text-slate-600">
                  <p><strong>Father / Guardian:</strong> {documentData.student.fatherName || '—'}{documentData.student.fatherPhone && ` (${documentData.student.fatherPhone})`}</p>
                  <p><strong>Address:</strong> {documentData.student.address || '—'}</p>
                  <p><strong>School helpline:</strong> {SCHOOL_INFO.phone}</p>
                </div>
                <div className="pt-3 border-t flex items-center justify-between text-[10px]">
                  <span className="font-mono">MPBSE Code: 231450</span>
                  <span className="font-bold">Principal's Signature</span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TYPE 3: OFFICIAL MP ONLINE / SCHOOL FEE RECEIPT */}
          {/* ========================================================================= */}
          {documentData.type === 'fee_receipt' && (
            <div className="border-2 border-slate-400 p-6 rounded-2xl bg-white space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4">
                <div>
                  <h2 className="text-xl font-bold font-outfit uppercase">{SCHOOL_INFO.name}</h2>
                  <p className="text-xs text-slate-600">{SCHOOL_INFO.address}</p>
                  <p className="text-[10px] text-slate-500">{SCHOOL_INFO.affiliation} • School Code: {SCHOOL_INFO.schoolCode}</p>
                </div>
                <div className="text-right font-mono">
                  <div className="text-xs font-bold text-amber-700">{documentData.feeItem.invoiceNo}</div>
                  <div className="text-[11px] text-slate-500">Date: {documentData.feeItem.paidDate || 'Not paid yet'}</div>
                </div>
              </div>

              {/* Student Details */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Student Name</span>
                  <strong className="text-slate-900">{documentData.feeItem.studentName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Admission No / Samagra ID</span>
                  <strong className="font-mono text-slate-900">{documentData.feeItem.admissionNo}</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Class & Section</span>
                  <span>Class {documentData.feeItem.grade} - {documentData.feeItem.section}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Term</span>
                  <span>{documentData.feeItem.term}</span>
                </div>
              </div>

              {/* Fee Breakdown Table */}
              <table className="w-full text-left text-xs border border-slate-300">
                <thead className="bg-slate-100 font-bold border-b border-slate-300">
                  <tr>
                    <th className="p-2.5 border-r border-slate-300">Particulars</th>
                    <th className="p-2.5 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-2.5 border-r border-slate-300">Tuition Fee</td>
                    <td className="p-2.5 text-right font-mono font-semibold">₹{documentData.feeItem.tuitionFee.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border-r border-slate-300">Transport Fee</td>
                    <td className="p-2.5 text-right font-mono font-semibold">₹{documentData.feeItem.transportFee.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border-r border-slate-300">Science Laboratory and Practical Fee</td>
                    <td className="p-2.5 text-right font-mono font-semibold">₹{documentData.feeItem.labAndComputerFee.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border-r border-slate-300">Sports, Library and Development Fee</td>
                    <td className="p-2.5 text-right font-mono font-semibold">₹{documentData.feeItem.activityAndSportsFee.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border-r border-slate-300">MPBSE Examination and Evaluation Fee</td>
                    <td className="p-2.5 text-right font-mono font-semibold">₹{documentData.feeItem.examinationFee.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="p-2.5 border-r border-slate-300">Total Fee</td>
                    <td className="p-2.5 text-right font-mono">₹{documentData.feeItem.totalAmount.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr className="bg-emerald-50 text-emerald-900 font-bold text-sm">
                    <td className="p-2.5 border-r border-slate-300">Paid Amount</td>
                    <td className="p-2.5 text-right font-mono">₹{documentData.feeItem.paidAmount.toLocaleString('en-IN')}</td>
                  </tr>
                </tbody>
              </table>

              {/* Settlement Mode & Sign */}
              <div className="flex items-center justify-between text-xs pt-4 border-t">
                <div>
                  <p><strong>Payment mode:</strong> {documentData.feeItem.paymentMode || '—'}</p>
                  <p className="font-mono text-slate-500 text-[11px]">Txn Ref: {documentData.feeItem.transactionRef || '—'}</p>
                </div>
                <div className="text-center space-y-1">
                  <div className="w-32 border-b border-slate-900 mx-auto"></div>
                  <span className="font-bold text-slate-700">Accountant / Cashier</span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TYPE 4: OFFICIAL NOTICE / CIRCULAR */}
          {/* ========================================================================= */}
          {documentData.type === 'notice' && (
            <div className="border-2 border-slate-800 p-8 rounded-2xl bg-white space-y-6">
              {/* Header Letterhead */}
              <div className="text-center border-b-2 border-slate-800 pb-4 space-y-1">
                <h1 className="text-2xl font-black font-outfit uppercase tracking-tight text-slate-900">
                  {SCHOOL_INFO.name}
                </h1>
                <p className="text-xs text-slate-600">
                  Kolar Road, Bhopal (M.P.) • {SCHOOL_INFO.affiliation}
                </p>
                <div className="inline-block px-3 py-1 bg-slate-900 text-amber-300 font-bold text-[11px] uppercase tracking-widest mt-2">
                  School Office Notice (Official Order)
                </div>
              </div>

              <div className="flex justify-between text-xs text-slate-600 font-mono border-b pb-2">
                <span>No: EVSB/Notice/{documentData.notice.date.slice(0, 4)}/{documentData.notice.id.slice(-4)}</span>
                <span>Date: {documentData.notice.date}</span>
              </div>

              <div className="space-y-3">
                <h2 className="text-base font-bold text-slate-900 underline">
                  Subject: {documentData.notice.title}
                </h2>
                <div className="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                  {documentData.notice.content}
                </div>
              </div>

              <div className="pt-12 text-right space-y-1 text-xs">
                <p className="font-bold text-slate-700">{documentData.notice.signedBy}</p>
                <p className="text-[10px] text-slate-500">Education Valley School, Bhopal</p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
