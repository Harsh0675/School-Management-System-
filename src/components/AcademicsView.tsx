import React, { useState } from 'react';
import { 
  GraduationCap, 
  Award, 
  BookOpen, 
  Calendar, 
  Clock, 
  Download, 
  Printer, 
  Search, 
  Star, 
  TrendingUp,
  FileSpreadsheet,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { divisionFor, examForTerm } from './MarksModal';
import { Student, Role } from '../types';
import { TIMETABLE_SLOTS, SCHOOL_INFO } from '../data/mockData';

interface AcademicsViewProps {
  students: Student[];
  onPrintReportCard: (student: Student) => void;
  onSelectStudent: (student: Student) => void;
  onEditMarks: (student: Student, term: string) => void;
  currentRole: Role;
}

export const AcademicsView: React.FC<AcademicsViewProps> = ({
  students,
  onPrintReportCard,
  onSelectStudent,
  onEditMarks,
  currentRole
}) => {
  const [selectedTab, setSelectedTab] = useState<'gradebook' | 'timetable' | 'mp_board_criteria'>('gradebook');
  const [selectedClass, setSelectedClass] = useState<string>(students[0]?.grade ?? '10th');
  const [selectedTerm, setSelectedTerm] = useState<string>('Pre-Board');

  const canEnterMarks = currentRole === 'principal' || currentRole === 'teacher';
  const classStudents = students.filter(s => s.grade === selectedClass);
  // Rank only the students who have marks for the chosen exam
  const ranked = classStudents
    .filter(s => examForTerm(s, selectedTerm))
    .sort((a, b) => examForTerm(b, selectedTerm)!.percentage - examForTerm(a, selectedTerm)!.percentage);

  // MP Board (MPBSE) Division & Grading Scale Definition
  const mpBoardGradingScale = [
    { marks: '75% - 100%', division: '1st Division with Distinction', grade: 'A+', remark: 'Merit List Candidate' },
    { marks: '60% - 74%', division: '1st Division', grade: 'A', remark: 'First Division Passed' },
    { marks: '45% - 59%', division: '2nd Division', grade: 'B', remark: 'Second Division Passed' },
    { marks: '33% - 44%', division: '3rd Division', grade: 'C', remark: 'Pass Division' },
    { marks: '< 33% in 1 subject', division: 'Supplementary / Compartment', grade: 'SUPPL', remark: 'Eligible for Supplementary' },
    { marks: '< 33% in 2+ subjects', division: 'Fail / Essential Repeat', grade: 'FAIL', remark: 'Ruk Jana Nahi scheme / Re-exam' }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 font-outfit">MP Board Examination Suite</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
              MPBSE, Bhopal
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            High School (10th) and Higher Secondary (12th) marksheets, timetable and internal assessment (CCE / Practical)
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setSelectedTab('gradebook')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              selectedTab === 'gradebook'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Gradebook
          </button>
          <button
            onClick={() => setSelectedTab('timetable')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              selectedTab === 'timetable'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Timetable
          </button>
          <button
            onClick={() => setSelectedTab('mp_board_criteria')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              selectedTab === 'mp_board_criteria'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Board Grading Rules
          </button>
        </div>
      </div>

      {/* Tab 1: Gradebook & Roster */}
      {selectedTab === 'gradebook' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Class
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-amber-500"
                >
                  <option value="10th">Class 10th (High School Board)</option>
                  <option value="12th">Class 12th (Higher Secondary Board)</option>
                  <option value="9th">Class 9th (Board Pattern)</option>
                  <option value="8th">Class 8th (Board Pattern)</option>
                  <option value="5th">Class 5th (Primary)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Exam
                </label>
                <select
                  value={selectedTerm}
                  onChange={(e) => setSelectedTerm(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-amber-500"
                >
                  <option value="Pre-Board">Pre-Board Examination {SCHOOL_INFO.session}</option>
                  <option value="Half-Yearly">Half-Yearly Examination</option>
                  <option value="Quarterly">Quarterly Examination</option>
                  <option value="Annual">Annual Board Examination</option>
                </select>
              </div>
            </div>

            <div className="text-xs text-slate-500 font-mono">
              Total students: <strong className="text-slate-900">{classStudents.length}</strong>
            </div>
          </div>

          {/* Marks Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center">Rank</th>
                    <th className="py-3 px-4">Student & Samagra ID</th>
                    <th className="py-3 px-4 text-center">Hindi (100)</th>
                    <th className="py-3 px-4 text-center">English (100)</th>
                    <th className="py-3 px-4 text-center">Sanskrit / IT (100)</th>
                    <th className="py-3 px-4 text-center">Maths (100)</th>
                    <th className="py-3 px-4 text-center">Science (100)</th>
                    <th className="py-3 px-4 text-center">Social Sci. (100)</th>
                    <th className="py-3 px-4 text-center">Total / %</th>
                    <th className="py-3 px-4 text-center">Result</th>
                    <th className="py-3 px-4 text-right">Marksheet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classStudents.map((student) => {
                    const exam = examForTerm(student, selectedTerm) ?? null;
                    const rank = exam ? (currentRole === 'student' ? exam.rankInClass ?? '—' : ranked.indexOf(student) + 1) : '—';

                    return (
                      <tr 
                        key={student.id} 
                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                        onClick={() => onSelectStudent(student)}
                      >
                        <td className="py-3 px-4 text-center">
                          {rank === 1 ? (
                            <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-bold inline-flex items-center justify-center text-xs shadow-xs">
                              1
                            </span>
                          ) : rank === 2 ? (
                            <span className="w-6 h-6 rounded-full bg-slate-300 text-slate-900 font-bold inline-flex items-center justify-center text-xs shadow-xs">
                              2
                            </span>
                          ) : rank === 3 ? (
                            <span className="w-6 h-6 rounded-full bg-amber-700 text-amber-100 font-bold inline-flex items-center justify-center text-xs shadow-xs">
                              3
                            </span>
                          ) : (
                            <span className="font-mono text-slate-400 font-semibold">{rank}</span>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={student.avatarUrl}
                              alt={student.name}
                              className="w-8 h-8 rounded-full object-cover border border-slate-200"
                            />
                            <div>
                              <div className="font-bold text-slate-900">{student.name}</div>
                              <div className="text-[10px] text-slate-500 font-mono">
                                Samagra: <span className="font-semibold text-slate-700">{student.samagraId || student.admissionNo}</span> (Roll: {student.rollNo})
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Subject Marks Columns */}
                        <td className="py-3 px-4 text-center font-mono font-semibold text-slate-800">
                          {exam?.grades.find(g => g.subject.includes('Hindi'))?.marksObtained ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-semibold text-slate-800">
                          {exam?.grades.find(g => g.subject.includes('English'))?.marksObtained ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-semibold text-slate-800">
                          {exam?.grades.find(g => g.subject.includes('Sanskrit') || g.subject.includes('IT'))?.marksObtained ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-semibold text-slate-800">
                          {exam?.grades.find(g => g.subject.includes('Math'))?.marksObtained ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-semibold text-slate-800">
                          {exam?.grades.find(g => g.subject.includes('Science'))?.marksObtained ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-semibold text-slate-800">
                          {exam?.grades.find(g => g.subject.includes('Social'))?.marksObtained ?? '—'}
                        </td>

                        {/* Aggregate Total */}
                        <td className="py-3 px-4 text-center">
                          <div className="font-bold text-slate-900 font-mono">
                            {exam ? `${exam.percentage}%` : '—'}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {exam ? `${exam.totalObtainedMarks}/${exam.totalMaxMarks}` : 'Not entered'}
                          </div>
                        </td>

                        {/* Result / Division */}
                        <td className="py-3 px-4 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {exam ? divisionFor(exam) : 'Pending'}
                          </span>
                        </td>

                        {/* Print Trigger */}
                        <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          {canEnterMarks && (
                            <button onClick={() => onEditMarks(student, selectedTerm)} className="mr-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold">{exam ? 'Edit marks' : 'Add marks'}</button>
                          )}
                          <button
                            onClick={() => onPrintReportCard(student)}
                            className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 shadow-xs"
                            title="Print MP Board marksheet"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Marksheet (Print)</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Class Timetable */}
      {selectedTab === 'timetable' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-outfit">
                  Master Daily Timetable • Class {selectedClass}-A
                </h3>
                <p className="text-xs text-slate-500">
                  8 periods as per board guidelines (08:00 AM to 01:35 PM)
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                Session {SCHOOL_INFO.session}
              </span>
            </div>

            <div className="space-y-3">
              {TIMETABLE_SLOTS.map(slot => (
                <div
                  key={slot.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                    slot.isBreak
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-slate-50 border-slate-200 hover:bg-white text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-bold shrink-0 ${
                      slot.isBreak ? 'bg-amber-200 text-amber-900' : 'bg-slate-900 text-amber-400'
                    }`}>
                      <span className="text-[10px] uppercase">{slot.isBreak ? 'Break' : 'Period'}</span>
                      <span className="text-sm font-mono leading-none">{slot.period}</span>
                    </div>

                    <div>
                      <div className="font-bold text-sm text-slate-900">{slot.subject}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>Teacher: <strong className="text-slate-700">{slot.teacherName}</strong></span>
                        <span>•</span>
                        <span>Room: <strong className="text-slate-700">{slot.room}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shrink-0 self-start sm:self-auto">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>{slot.startTime} - {slot.endTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: MP Board Grading Scale Reference */}
      {selectedTab === 'mp_board_criteria' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-outfit">
              MPBSE Examination and Division Rules
            </h3>
            <p className="text-xs text-slate-500">
              Pass marks and division rules for High School (10th) and Higher Secondary (12th)
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Marks %</th>
                  <th className="py-3 px-4">Division</th>
                  <th className="py-3 px-4 text-center">Grade</th>
                  <th className="py-3 px-4">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mpBoardGradingScale.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">{item.marks}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{item.division}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-900 text-xs">
                        {item.grade}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{item.remark}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
