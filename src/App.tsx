import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Header, ROLES } from './components/Header';
import { NAV_ITEMS, SidebarNav, TabId } from './components/SidebarNav';
import { DashboardView } from './components/DashboardView';
import { StudentsView } from './components/StudentsView';
import { AttendanceView } from './components/AttendanceView';
import { AcademicsView } from './components/AcademicsView';
import { FeesView } from './components/FeesView';
import { NoticesView } from './components/NoticesView';
import { StaffView } from './components/StaffView';
import { TransportView } from './components/TransportView';
import { WelcomeBanner } from './components/WelcomeBanner';
import { AccountsView } from './components/AccountsView';
import { Account, AuthGate } from './components/AuthGate';
import { InsightsView } from './components/InsightsView';
import { StudentPortalView } from './components/StudentPortalView';
import { NewStudentModal } from './components/NewStudentModal';
import { StudentProfileModal } from './components/StudentProfileModal';
import { EditStudentModal } from './components/EditStudentModal';
import { MarksModal } from './components/MarksModal';
import { PrintableDocumentModal, PrintableDocumentType } from './components/PrintableDocumentModal';
import { Command, CommandPalette } from './components/CommandPalette';
import { ConfirmDialog, ToastProvider, useToast } from './components/ui';
import { MOCK_BUS_ROUTES } from './data/mockData';
import { CloudSnapshot, useSchoolData } from './lib/schoolData';
import { cloudEnabled } from './lib/supabase';
import { allStoredAttendance, replaceStoredAttendance } from './services/storage';
import { downloadFile, feeStatusFor, localDate, usePersistentState } from './lib/store';
import { AttendanceRecord, FeeItem, Role, Student } from './types';

// Loaded on demand: it pulls in the large Gemini SDK.
const AiAcademicStudio = lazy(() => import('./components/AiAcademicStudio').then((m) => ({ default: m.AiAcademicStudio })));

const PORTAL_STUDENT_ID = 'std-1';

function Portal({ account, snapshot }: { account: Account | null; snapshot: CloudSnapshot | null }) {
  const toast = useToast();
  const [demoRole, setCurrentRole] = usePersistentState<Role>('role', 'principal');
  const currentRole = account?.role ?? demoRole;
  const [activeTab, setActiveTab] = usePersistentState<TabId>('tab', 'dashboard');
  const [dark, setDark] = usePersistentState('dark', false);
  const { students, fees, notices, staff, setStudents, setFees, setNotices, setStaff } = useSchoolData(snapshot, (message) => toast(message, 'info'));

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [marksFor, setMarksFor] = useState<{ id: string; term: string } | null>(null);
  const [printDoc, setPrintDoc] = useState<PrintableDocumentType | null>(null);

  const byId = (id: string | null) => students.find((s) => s.id === id) ?? null;
  // A signed-in family sees only the student the principal linked to them.
  const me = account ? byId(account.studentId) : byId(PORTAL_STUDENT_ID) ?? students[0];
  const isStudent = currentRole === 'student';
  const allowed = NAV_ITEMS.find((i) => i.id === activeTab)?.roles.includes(currentRole);
  const tab: TabId = allowed ? activeTab : 'dashboard';
  const canEdit = currentRole === 'principal' || currentRole === 'teacher';
  // With real accounts only the principal admits, because an admission also creates an invoice.
  const canAdmit = account ? currentRole === 'principal' : canEdit;

  // The student view shows only its own record, invoices and non-staff notices.
  const visibleStudents = useMemo(() => (isStudent ? (me ? [me] : []) : students), [isStudent, me, students]);
  const visibleFees = isStudent ? fees.filter((f) => f.studentId === me?.id) : fees;
  const visibleNotices = isStudent ? notices.filter((n) => n.targetAudience !== 'Teachers') : notices;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const updateStudent = (next: Student) => {
    setStudents((list) => list.map((s) => (s.id === next.id ? next : s)));
    toast(`Saved ${next.name}`);
  };

  const addStudent = (student: Student) => {
    const taken = students.filter((s) => s.grade === student.grade && s.section === student.section).map((s) => Number(s.rollNo) || 0);
    const next = { ...student, rollNo: String(Math.max(0, ...taken) + 1) };
    setStudents((list) => [next, ...list]);
    // Keep the fee ledger in step with the admission's deposit.
    const total = next.totalFeePaid + next.totalFeeDue;
    setFees((list) => [{
      id: `fee_${Date.now()}`, invoiceNo: `EVSB-ADM-${Date.now().toString().slice(-6)}`, studentId: next.id, studentName: next.name,
      admissionNo: next.admissionNo, grade: next.grade, section: next.section, term: 'Admission', tuitionFee: total, transportFee: 0,
      labAndComputerFee: 0, activityAndSportsFee: 0, examinationFee: 0, totalAmount: total, paidAmount: next.totalFeePaid,
      dueAmount: next.totalFeeDue, dueDate: localDate(), paidDate: next.totalFeePaid ? localDate() : undefined, status: next.feeStatus,
    }, ...list]);
    toast(`${next.name} admitted to class ${next.grade}-${next.section}`);
  };

  const applyToStudent = (studentId: string, paid: number, due: number) =>
    setStudents((list) => list.map((s) => {
      if (s.id !== studentId) return s;
      const totalFeePaid = s.totalFeePaid + paid;
      const totalFeeDue = Math.max(0, s.totalFeeDue + due);
      return { ...s, totalFeePaid, totalFeeDue, feeStatus: feeStatusFor(totalFeePaid, totalFeeDue) };
    }));

  const addInvoice = (fee: FeeItem) => {
    setFees((list) => [fee, ...list]);
    applyToStudent(fee.studentId, fee.paidAmount, fee.dueAmount);
    toast(`Invoice ${fee.invoiceNo} recorded`);
  };

  const settleInvoice = (id: string, amount: number) => {
    const fee = fees.find((f) => f.id === id);
    if (!fee || amount <= 0) return;
    const paid = Math.min(amount, fee.dueAmount);
    setFees((list) => list.map((f) => f.id === id
      ? { ...f, paidAmount: f.paidAmount + paid, dueAmount: f.dueAmount - paid, paidDate: localDate(), status: feeStatusFor(f.paidAmount + paid, f.dueAmount - paid) }
      : f));
    applyToStudent(fee.studentId, paid, -paid);
    toast(`₹${paid.toLocaleString('en-IN')} recorded for ${fee.studentName}`);
  };

  const deleteStudent = (id: string) => {
    setStudents((list) => list.filter((s) => s.id !== id));
    setFees((list) => list.filter((f) => f.studentId !== id));
    setProfileId(null);
    toast('Student record removed', 'info');
  };

  const backup = () => {
    const attendance = allStoredAttendance();
    downloadFile(`EVSB_backup_${localDate()}.json`, JSON.stringify({ students, fees, notices, staff, attendance }, null, 2), 'application/json');
    toast('Backup downloaded');
  };

  const restore = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      const lists = [data.students, data.fees, data.notices, data.staff];
      if (!lists.every((l) => Array.isArray(l) && l.every((r) => r && typeof r.id === 'string'))) throw new Error('bad shape');
      setStudents(data.students);
      setFees(data.fees);
      setNotices(data.notices);
      setStaff(data.staff);
      const attendance = Object.entries(data.attendance ?? {})
        .map(([k, v]) => [k.replace(/^evsb_att_/, ''), typeof v === 'string' ? JSON.parse(v) : v] as const)
        .filter(([, v]) => Array.isArray(v));
      replaceStoredAttendance(Object.fromEntries(attendance) as Record<string, AttendanceRecord[]>);
      toast('Backup restored');
    } catch {
      toast('That file is not a valid school backup. Nothing was changed.', 'info');
    }
  };

  const reset = () => {
    ['students', 'fees', 'notices', 'staff'].forEach((k) => localStorage.removeItem(`evsb2_${k}`));
    replaceStoredAttendance({});
    window.location.reload();
  };

  const commands = useMemo<Command[]>(() => {
    const pages: Command[] = NAV_ITEMS.filter((i) => i.roles.includes(currentRole))
      .map((i) => ({ id: i.id, label: i.label, hint: 'Page', run: () => setActiveTab(i.id) }));
    const actions: Command[] = [{ id: 'theme', label: 'Toggle dark mode', hint: 'Action', run: () => setDark((d) => !d) }];
    if (canAdmit) actions.push({ id: 'admit', label: 'New admission', hint: 'Action', keywords: 'add student', run: () => setAdmissionOpen(true) });
    const people: Command[] = visibleStudents.map((s) => ({
      id: s.id, label: s.name, hint: `Class ${s.grade}-${s.section}`,
      keywords: `${s.admissionNo} ${s.samagraId ?? ''} ${s.rollNo} ${s.fatherName} ${s.phone}`, run: () => setProfileId(s.id),
    }));
    return [...pages, ...actions, ...people];
  }, [currentRole, canAdmit, visibleStudents, setActiveTab, setDark]);

  const unpaid = visibleFees.filter((f) => f.dueAmount > 0).length;
  const low = students.filter((s) => s.attendanceRate < 75).length;
  const badges: Partial<Record<TabId, string>> = {
    students: String(students.length),
    attendance: low ? String(low) : undefined,
    fees: unpaid ? String(unpaid) : undefined,
    notices: String(visibleNotices.length),
  };

  const printReport = (student: Student) => setPrintDoc({ type: 'report_card', student });
  const printId = (student: Student) => setPrintDoc({ type: 'id_card', student });
  const select = (s: Student) => setProfileId(s.id);
  const openAdmission = () => setAdmissionOpen(true);

  const renderTab = () => {
    switch (tab) {
      case 'students':
        return <StudentsView students={students} onSelectStudent={select} onOpenNewAdmission={canAdmit ? openAdmission : undefined} onPrintIdCard={printId} onPrintReportCard={printReport} currentRole={currentRole} />;
      case 'attendance':
        return <AttendanceView students={students} onUpdateStudents={setStudents} currentRole={currentRole} />;
      case 'academics':
        return <AcademicsView students={visibleStudents} onPrintReportCard={printReport} onSelectStudent={select} onEditMarks={(s, term) => setMarksFor({ id: s.id, term })} currentRole={currentRole} />;
      case 'fees':
        return <FeesView fees={visibleFees} students={visibleStudents} onAddFeePayment={addInvoice} onSettleInvoice={settleInvoice} onPrintFeeReceipt={(feeItem) => setPrintDoc({ type: 'fee_receipt', feeItem })} currentRole={currentRole} />;
      case 'notices':
        return (
          <NoticesView notices={visibleNotices} currentRole={currentRole}
            onAddNotice={(n) => { setNotices((l) => [n, ...l]); toast('Notice published'); }}
            onDeleteNotice={(id) => { setNotices((l) => l.filter((n) => n.id !== id)); toast('Notice removed', 'info'); }}
            onTogglePin={(id) => setNotices((l) => l.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n)))}
            onPrintNotice={(notice) => setPrintDoc({ type: 'notice', notice })} onOpenAiStudio={() => setActiveTab('studio')} />
        );
      case 'staff':
        return <StaffView staff={staff} onAddStaff={(m) => { setStaff((l) => [m, ...l]); toast(`${m.name} added to faculty`); }} currentRole={currentRole} />;
      case 'transport':
        return <TransportView busRoutes={MOCK_BUS_ROUTES} students={visibleStudents} onSelectStudent={select} currentRole={currentRole} />;
      case 'studio':
        return <AiAcademicStudio currentRole={currentRole} onPrintGeneratedDocument={(title, content) => setPrintDoc({ type: 'text', title, content })} />;
      case 'insights':
        return <InsightsView students={students} fees={fees} onSelectStudent={select} onBackup={backup} onRestore={restore} onReset={account ? undefined : reset} />;
      case 'accounts':
        return account ? <AccountsView students={students} myId={account.id} /> : null;
      default:
        if (isStudent && !me) return <p className="p-6 text-sm text-slate-600">Your account is not linked to a student record yet. Please contact the school office.</p>;
        if (isStudent && me) return <StudentPortalView student={me} notices={visibleNotices} onPrintReportCard={() => printReport(me)} onPrintIdCard={() => printId(me)} />;
        return <DashboardView students={students} staff={staff} fees={fees} notices={notices} busRoutes={MOCK_BUS_ROUTES} onNavigate={(t) => setActiveTab(t as TabId)} onOpenAdmission={canAdmit ? openAdmission : undefined} onSelectStudent={select} currentRole={currentRole} />;
    }
  };

  const profile = byId(profileId);
  const editing = byId(editId);
  const deleting = byId(deleteId);
  const marking = marksFor ? byId(marksFor.id) : null;

  return (
    <>
      <div className={`h-screen flex flex-col bg-slate-100 text-slate-900 ${printDoc ? 'print:hidden' : ''}`}>
        <Header account={account} canAdmit={canAdmit} currentRole={currentRole} dark={dark} onToggleDark={() => setDark(!dark)} onOpenMenu={() => setMenuOpen(true)}
          onRoleChange={(r) => { setCurrentRole(r); setActiveTab('dashboard'); toast(`Viewing as ${ROLES.find((x) => x.key === r)!.name}`, 'info'); }}
          onOpenNewAdmission={openAdmission} onOpenSearch={() => setSearchOpen(true)} />
        <div className="flex flex-1 min-h-0">
          <SidebarNav activeTab={tab} onTabChange={setActiveTab} currentRole={currentRole} badges={badges} open={menuOpen} onClose={() => setMenuOpen(false)} />
          <main className="flex-1 min-w-0 overflow-auto">{tab === 'dashboard' && <WelcomeBanner canEdit={currentRole === 'principal'} />}
            <Suspense fallback={<p className="p-6 text-sm text-slate-500">Loading…</p>}>{renderTab()}</Suspense></main>
        </div>
      </div>

      {searchOpen && <CommandPalette commands={commands} onClose={() => setSearchOpen(false)} />}
      {/* Mounted only while open so each admission starts with an empty form. */}
      {admissionOpen && <NewStudentModal isOpen onClose={() => setAdmissionOpen(false)} onAddStudent={addStudent} />}
      {profile && (
        <StudentProfileModal student={profile} onClose={() => setProfileId(null)}
          onPrintIdCard={(s) => { setProfileId(null); printId(s); }}
          onPrintReportCard={(s) => { setProfileId(null); printReport(s); }}
          onCollectFee={currentRole === 'principal' || currentRole === 'accountant' ? () => { setProfileId(null); setActiveTab('fees'); } : undefined}
          onEdit={canEdit ? () => { setEditId(profile.id); setProfileId(null); } : undefined}
          onDelete={currentRole === 'principal' ? () => setDeleteId(profile.id) : undefined} />
      )}
      {editing && <EditStudentModal student={editing} onSave={updateStudent} onClose={() => setEditId(null)} />}
      {deleting && <ConfirmDialog title={`Remove ${deleting.name}?`} message="This deletes the student record and their fee invoices. It cannot be undone unless you have a backup." confirmLabel="Remove student" onConfirm={() => deleteStudent(deleting.id)} onClose={() => setDeleteId(null)} />}
      {marking && marksFor && <MarksModal student={marking} term={marksFor.term} onSave={updateStudent} onClose={() => setMarksFor(null)} />}
      <PrintableDocumentModal documentData={printDoc} onClose={() => setPrintDoc(null)} />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      {cloudEnabled
        ? <AuthGate>{(account, snapshot) => <Portal account={account} snapshot={snapshot} />}</AuthGate>
        : <Portal account={null} snapshot={null} />}
    </ToastProvider>
  );
}
