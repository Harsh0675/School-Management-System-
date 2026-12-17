import React, { useState } from 'react';
import { ChevronDown, LogOut, Menu, Moon, School, Search, Sun, UserCheck, UserPlus } from 'lucide-react';
import { Role } from '../types';
import { SCHOOL_INFO } from '../data/mockData';

export const ROLES: { key: Role; name: string; tag: string }[] = [
  { key: 'principal', name: 'Dr. R. Pandey', tag: 'Principal / Admin' },
  { key: 'teacher', name: 'Mrs. Neha Verma', tag: 'Class 10th-A Teacher' },
  { key: 'accountant', name: 'Accounts Desk', tag: 'Fee Counter' },
  { key: 'student', name: 'Aarav Sharma', tag: 'Student & Parent' },
];

interface Props {
  account: { name: string; signOut: () => void } | null;
  canAdmit: boolean;
  currentRole: Role;
  onRoleChange: (role: Role) => void;
  onOpenNewAdmission: () => void;
  onOpenSearch: () => void;
  onOpenMenu: () => void;
  dark: boolean;
  onToggleDark: () => void;
}

export const Header: React.FC<Props> = ({ account, canAdmit, currentRole, onRoleChange, onOpenNewAdmission, onOpenSearch, onOpenMenu, dark, onToggleDark }) => {
  const [open, setOpen] = useState(false);
  const role = ROLES.find((r) => r.key === currentRole)!;

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 shrink-0 z-20 print:hidden">
      <div className="bg-slate-950 px-4 py-1 text-[11px] text-amber-400 font-semibold truncate">
        {SCHOOL_INFO.affiliation} • School Code {SCHOOL_INFO.schoolCode} • Session {SCHOOL_INFO.session}
      </div>
      <div className="px-3 sm:px-5 py-3 flex items-center gap-2 sm:gap-4">
        <button onClick={onOpenMenu} aria-label="Open menu" className="lg:hidden p-2 rounded-lg hover:bg-slate-800"><Menu className="w-5 h-5" /></button>
        <div className="hidden sm:flex items-center gap-2.5 min-w-0">
          <School className="w-7 h-7 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <h1 className="text-base font-bold font-outfit truncate">Education Valley School</h1>
            <p className="text-[11px] text-slate-400">MP Board • Bhopal</p>
          </div>
        </div>

        <button onClick={onOpenSearch} className="flex-1 min-w-0 max-w-md mx-auto flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-400 hover:border-amber-500">
          <Search className="w-4 h-4 shrink-0" />
          <span className="truncate">Search students or pages…</span>
          <kbd className="ml-auto hidden md:inline text-[10px] border border-slate-600 rounded px-1.5">Ctrl K</kbd>
        </button>

        <button onClick={onToggleDark} aria-label={dark ? 'Use light theme' : 'Use dark theme'} className="p-2 rounded-lg hover:bg-slate-800">
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        {canAdmit && (
          <button onClick={onOpenNewAdmission} aria-label="New admission" className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold">
            <UserPlus className="w-4 h-4" /><span className="hidden md:inline">New admission</span>
          </button>
        )}

        {account ? (
          <button onClick={account.signOut} aria-label="Sign out" className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-xl">
            <span className="hidden lg:block text-left"><span className="block text-[11px] font-semibold">{account.name}</span><span className="block text-[10px] text-slate-400 capitalize">{currentRole}</span></span>
            <LogOut className="w-4 h-4 text-amber-400" />
          </button>
        ) : (
        <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOpen(false)}>
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Switch role" className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-xl">
            <UserCheck className="w-4 h-4 text-amber-400" />
            <span className="hidden lg:block text-left"><span className="block text-[11px] font-semibold">{role.name}</span><span className="block text-[10px] text-slate-400">{role.tag}</span></span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
          {open && (
            <div className="absolute right-0 top-full mt-2 w-60 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 z-50">
              <p className="px-3 py-1 text-[10px] text-slate-400 uppercase font-bold">View as (demo, no login)</p>
              {ROLES.map((r) => (
                <button key={r.key} onClick={() => { onRoleChange(r.key); setOpen(false); }} className={`w-full text-left px-3 py-2 rounded-xl text-xs ${r.key === currentRole ? 'bg-amber-500/20 text-amber-200' : 'hover:bg-slate-800'}`}>
                  <span className="block font-bold">{r.name}</span><span className="block text-[10px] text-slate-400">{r.tag}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        )}
      </div>
    </header>
  );
};
