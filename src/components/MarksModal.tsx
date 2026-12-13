import React, { useState } from 'react';
import { ExamRecord, Student, SubjectGrade } from '../types';
import { Modal, ghostBtn, inputCls, primaryBtn } from './ui';

const SUBJECTS = [
  'Hindi (Special / विशिष्ट)',
  'English (General / सामान्य)',
  'Sanskrit / IT (संस्कृत)',
  'Mathematics (गणित)',
  'Science (विज्ञान)',
  'Social Science (सामाजिक विज्ञान)',
];

const gradeFor = (m: number): SubjectGrade['grade'] =>
  m >= 91 ? 'A1' : m >= 81 ? 'A2' : m >= 71 ? 'B1' : m >= 61 ? 'B2' : m >= 51 ? 'C1' : m >= 41 ? 'C2' : m >= 33 ? 'D' : 'E';

export const divisionFor = (exam: ExamRecord) => {
  const failed = exam.grades.filter((g) => (g.marksObtained / g.maxMarks) * 100 < 33).length;
  if (failed >= 2) return 'Fail';
  if (failed === 1) return 'Supplementary';
  if (exam.percentage >= 75) return '1st Div (Distinction)';
  if (exam.percentage >= 60) return '1st Division';
  if (exam.percentage >= 45) return '2nd Division';
  return exam.percentage >= 33 ? '3rd Division' : 'Fail';
};

export const examForTerm = (s: Student, term: string) => s.exams?.find((e) => e.term.includes(term));

export const MarksModal: React.FC<{ student: Student; term: string; onSave: (s: Student) => void; onClose: () => void }> = ({ student, term, onSave, onClose }) => {
  const existing = examForTerm(student, term);
  const subjects = existing ? existing.grades.map((g) => g.subject) : SUBJECTS;
  const maxFor = (i: number) => existing?.grades[i].maxMarks ?? 100;
  const [marks, setMarks] = useState<string[]>(subjects.map((_, i) => String(existing?.grades[i].marksObtained ?? '')));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const grades: SubjectGrade[] = subjects.map((subject, i) => {
      const got = Number(marks[i]);
      const before = existing?.grades[i];
      // A theory/practical split no longer adds up once the total changes.
      const keepSplit = before?.marksObtained === got;
      return {
        subject,
        marksObtained: got,
        maxMarks: maxFor(i),
        grade: gradeFor((got / maxFor(i)) * 100),
        theoryMarks: keepSplit ? before?.theoryMarks : undefined,
        practicalMarks: keepSplit ? before?.practicalMarks : undefined,
      };
    });
    const total = grades.reduce((a, g) => a + g.marksObtained, 0);
    const max = grades.reduce((a, g) => a + g.maxMarks, 0);
    const exam: ExamRecord = {
      id: existing?.id ?? `ex_${Date.now()}`,
      examName: existing?.examName ?? `${term} Examination`,
      term: existing?.term ?? term,
      academicYear: existing?.academicYear ?? '2025-26',
      totalMaxMarks: max,
      totalObtainedMarks: total,
      percentage: +((total / max) * 100).toFixed(1),
      overallGrade: '',
      remarks: existing?.remarks ?? '',
      grades,
    };
    exam.overallGrade = divisionFor(exam);
    onSave({ ...student, exams: [exam, ...(student.exams ?? []).filter((x) => x.id !== exam.id)] });
    onClose();
  };

  return (
    <Modal title={`${term} marks: ${student.name}`} onClose={onClose}>
      <form onSubmit={save} className="space-y-2">
        {subjects.map((subject, i) => (
          <label key={subject} className="block text-xs font-semibold text-slate-600">{subject} (out of {maxFor(i)})
            <input required type="number" min={0} max={maxFor(i)} value={marks[i]}
              onChange={(e) => setMarks(marks.map((m, j) => (j === i ? e.target.value : m)))} className={inputCls} />
          </label>
        ))}
        <div className="flex justify-end gap-2 pt-3">
          <button type="button" className={ghostBtn} onClick={onClose}>Cancel</button>
          <button type="submit" className={primaryBtn}>Save marks</button>
        </div>
      </form>
    </Modal>
  );
};
