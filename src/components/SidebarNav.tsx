import React from 'react';
import { BarChart3, Bell, Briefcase, Bus, CreditCard, GraduationCap, LayoutDashboard, Sparkles, UserCheck, Users } from 'lucide-react';
import { Role } from '../types';

export type TabId = 'dashboard' | 'students' | 'attendance' | 'academics' | 'fees' | 'notices' | 'staff' | 'transport' | 'studio' | 'insights';

export const NAV_ITEMS: { id: TabId; label: string; hindi: string; icon: React.ElementType; roles: Role[] }[] = [
  { id: 'dashboard', label: 'Overview', hindi: 'डैशबोर्ड', icon: LayoutDashboard, roles: ['principal', 'teacher', 'accountant', 'student'] },
  { id: 'students', label: 'Students', hindi: 'विद्यार्थी', icon: Users, roles: ['principal', 'teacher', 'accountant'] },
  { id: 'attendance', label: 'Attendance', hindi: 'उपस्थिति', icon: UserCheck, roles: ['principal', 'teacher'] },
  { id: 'academics', label: 'Exams & Marks', hindi: 'अंकसूची', icon: GraduationCap, roles: ['principal', 'teacher', 'student'] },
  { id: 'fees', label: 'Fees', hindi: 'शुल्क', icon: CreditCard, roles: ['principal', 'accountant', 'student'] },
  { id: 'notices', label: 'Notices', hindi: 'सूचना', icon: Bell, roles: ['principal', 'teacher', 'accountant', 'student'] },
  { id: 'staff', label: 'Faculty', hindi: 'शिक्षक', icon: Briefcase, roles: ['principal'] },
  { id: 'transport', label: 'Transport', hindi: 'बस सेवा', icon: Bus, roles: ['principal', 'teacher', 'student'] },
  { id: 'studio', label: 'AI Studio', hindi: 'एआई', icon: Sparkles, roles: ['principal', 'teacher'] },
  { id: 'insights', label: 'Insights & Data', hindi: 'विश्लेषण', icon: BarChart3, roles: ['principal'] },
];

interface Props {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  currentRole: Role;
  badges: Partial<Record<TabId, string>>;
  open: boolean;
  onClose: () => void;
}

export const SidebarNav: React.FC<Props> = ({ activeTab, onTabChange, currentRole, badges, open, onClose }) => (
  <>
    {open && <div className="fixed inset-0 z-30 bg-slate-900/60 lg:hidden" onClick={onClose} />}
    <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-60 shrink-0 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col overflow-y-auto transition-transform print:hidden ${open ? 'translate-x-0' : '-translate-x-full invisible lg:visible lg:translate-x-0'}`}>
      <nav className="p-3 space-y-1" aria-label="Main">
        {NAV_ITEMS.filter((i) => i.roles.includes(currentRole)).map(({ id, label, hindi, icon: Icon }) => {
          const active = id === activeTab;
          return (
            <button key={id} onClick={() => { onTabChange(id); onClose(); }} aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${active ? 'bg-amber-500 text-slate-950 font-bold' : 'hover:bg-slate-800 hover:text-white'}`}>
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1 leading-tight"><span className="block text-xs font-semibold">{label}</span><span className="block text-[10px] opacity-70">{hindi}</span></span>
              {badges[id] && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${active ? 'bg-slate-900 text-amber-300' : 'bg-slate-800 text-slate-300'}`}>{badges[id]}</span>}
            </button>
          );
        })}
      </nav>
    </aside>
  </>
);
