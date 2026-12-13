import React, { useState } from 'react';
import { Student } from '../types';
import { BHOPAL_ZONES } from '../data/mockData';
import { Modal, ghostBtn, inputCls, primaryBtn } from './ui';

export const EditStudentModal: React.FC<{ student: Student; onSave: (s: Student) => void; onClose: () => void }> = ({ student, onSave, onClose }) => {
  const [form, setForm] = useState(student);
  const set = (key: keyof Student) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: e.target.value });

  const field = (label: string, key: keyof Student, type = 'text', required = false) => (
    <label className="text-xs font-semibold text-slate-600">{label}
      <input required={required} type={type} value={String(form[key] ?? '')} onChange={set(key)} className={inputCls} />
    </label>
  );
  const select = (label: string, key: keyof Student, options: string[]) => (
    <label className="text-xs font-semibold text-slate-600">{label}
      <select value={String(form[key])} onChange={set(key)} className={inputCls}>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </label>
  );

  return (
    <Modal wide title={`Edit ${student.name}`} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); onClose(); }} className="grid sm:grid-cols-2 gap-3">
        {field('Name', 'name', 'text', true)}
        {field('Roll number', 'rollNo', 'text', true)}
        {select('Class', 'grade', ['5th', '8th', '9th', '10th', '12th'])}
        {select('Section', 'section', ['A', 'B'])}
        {field('Father’s name', 'fatherName')}
        {field('Mother’s name', 'motherName')}
        {field('Samagra ID', 'samagraId')}
        {field('Date of birth', 'dob', 'date')}
        <label className="text-xs font-semibold text-slate-600">Blood group
          <select value={form.bloodGroup} onChange={set('bloodGroup')} className={inputCls}>
            <option value="">Not recorded</option>
            {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        {field('Phone', 'phone', 'tel')}
        {field('Email', 'email', 'email')}
        {select('Bhopal zone', 'bhopalZone', BHOPAL_ZONES)}
        <div className="sm:col-span-2">{field('Address', 'address')}</div>
        <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button type="button" className={ghostBtn} onClick={onClose}>Cancel</button>
          <button type="submit" className={primaryBtn}>Save changes</button>
        </div>
      </form>
    </Modal>
  );
};
