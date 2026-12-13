import React, { useEffect, useState } from 'react';
import { CornerDownLeft, Search } from 'lucide-react';
import { useEscape } from '../lib/store';

export interface Command { id: string; label: string; hint: string; keywords?: string; run: () => void }

export const CommandPalette: React.FC<{ commands: Command[]; onClose: () => void }> = ({ commands, onClose }) => {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  useEscape(onClose);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = commands
    .filter((c) => words.every((w) => `${c.label} ${c.hint} ${c.keywords ?? ''}`.toLowerCase().includes(w)))
    .slice(0, 12);

  useEffect(() => setActive(0), [query]);

  const choose = (c?: Command) => { if (c) { onClose(); c.run(); } };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === 'Enter') { e.preventDefault(); choose(results[active]); }
  };

  return (
    <div className="fixed inset-0 z-[65] bg-slate-900/60 flex items-start justify-center p-4 pt-24" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-label="Quick search" className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center gap-3 px-4 border-b border-slate-100">
          <Search className="w-4 h-4 text-slate-400" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKeyDown}
            placeholder="Find a student, page or action…" className="w-full py-3.5 text-sm bg-transparent text-slate-900 focus:outline-hidden" />
        </div>
        <ul className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && <li className="p-4 text-center text-xs text-slate-400">Nothing matches “{query}”.</li>}
          {results.map((c, i) => (
            <li key={c.id}>
              <button onClick={() => choose(c)} onMouseEnter={() => setActive(i)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left ${i === active ? 'bg-slate-100' : ''}`}>
                <span className="text-sm font-semibold text-slate-800 truncate">{c.label}</span>
                <span className="text-[11px] text-slate-500 flex items-center gap-1 shrink-0">{c.hint}{i === active && <CornerDownLeft className="w-3 h-3" />}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
