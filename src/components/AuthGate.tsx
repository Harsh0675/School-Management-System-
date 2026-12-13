import React, { useEffect, useState } from 'react';
import { School } from 'lucide-react';
import { CloudSnapshot, loadSnapshot } from '../lib/schoolData';
import { supabase } from '../lib/supabase';
import { Role } from '../types';
import { ghostBtn, inputCls, primaryBtn } from './ui';

export interface Account {
  id: string;
  email: string;
  name: string;
  role: Role;
  studentId: string | null;
  signOut: () => void;
}

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <main className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
    <div className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-4 shadow-2xl">
      <div className="text-center">
        <School className="w-10 h-10 text-amber-500 mx-auto" />
        <h1 className="text-lg font-bold font-outfit text-slate-900">Education Valley School</h1>
        <p className="text-xs text-slate-500">MP Board • Bhopal • School portal</p>
      </div>
      {children}
    </div>
  </main>
);

const SignIn: React.FC = () => {
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email')).trim();
    const password = String(form.get('password'));
    setBusy(true);
    setMessage('');
    const { data, error } = creating
      ? await supabase!.auth.signUp({ email, password, options: { data: { full_name: String(form.get('name')).trim() } } })
      : await supabase!.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setMessage(error.message);
    else if (creating && !data.session) setMessage('Account created. Confirm it from the email sent to you, then sign in.');
  };

  return (
    <Frame>
      <form onSubmit={submit} className="space-y-3">
        {creating && <input name="name" required placeholder="Full name" aria-label="Full name" autoComplete="name" className={inputCls} />}
        <input name="email" type="email" required placeholder="Email" aria-label="Email" autoComplete="email" className={inputCls} />
        <input name="password" type="password" required minLength={8} placeholder="Password" aria-label="Password" autoComplete={creating ? 'new-password' : 'current-password'} className={inputCls} />
        {message && <p role="alert" className="text-xs text-rose-600">{message}</p>}
        <button type="submit" disabled={busy} className={`${primaryBtn} w-full`}>{busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}</button>
      </form>
      <button type="button" onClick={() => { setCreating(!creating); setMessage(''); }} className="w-full text-xs text-slate-600 underline">
        {creating ? 'I already have an account' : 'New here? Create an account'}
      </button>
    </Frame>
  );
};

type State =
  | { step: 'loading' }
  | { step: 'signedOut' }
  | { step: 'waiting'; email: string }
  | { step: 'error'; message: string }
  | { step: 'ready'; account: Account; snapshot: CloudSnapshot };

const signOut = () => { void supabase!.auth.signOut(); };

export const AuthGate: React.FC<{ children: (account: Account, snapshot: CloudSnapshot) => React.ReactNode }> = ({ children }) => {
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ step: 'loading' });

  useEffect(() => {
    const { data } = supabase!.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId === undefined) return;
    if (userId === null) { setState({ step: 'signedOut' }); return; }
    let cancelled = false;
    setState({ step: 'loading' });
    (async () => {
      const { data: profile, error } = await supabase!.from('profiles').select('email,full_name,role,student_id').eq('id', userId).single();
      if (error) throw new Error(error.message);
      if (profile.role === 'pending') return { step: 'waiting', email: profile.email } as State;
      const account: Account = { id: userId, email: profile.email, name: profile.full_name || profile.email, role: profile.role as Role, studentId: profile.student_id, signOut };
      return { step: 'ready', account, snapshot: await loadSnapshot() } as State;
    })().then(
      (next) => !cancelled && setState(next),
      (err: Error) => !cancelled && setState({ step: 'error', message: err.message }),
    );
    return () => { cancelled = true; };
  }, [userId, attempt]);

  if (state.step === 'ready') return <React.Fragment key={state.account.id}>{children(state.account, state.snapshot)}</React.Fragment>;
  if (state.step === 'signedOut') return <SignIn />;
  if (state.step === 'loading') return <Frame><p className="text-center text-sm text-slate-500">Loading…</p></Frame>;
  return (
    <Frame>
      <p className="text-sm text-center text-slate-600">
        {state.step === 'waiting'
          ? `Your account (${state.email}) is waiting for the principal's approval.`
          : `Could not load the school records: ${state.message}`}
      </p>
      <div className="flex justify-center gap-2">
        <button className={primaryBtn} onClick={() => setAttempt((a) => a + 1)}>Check again</button>
        <button className={ghostBtn} onClick={signOut}>Sign out</button>
      </div>
    </Frame>
  );
};
