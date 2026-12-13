import { useCallback, useEffect, useState } from 'react';

import { OLD_SAMPLE_TEXT } from './oldSampleText';

const PREFIX = 'evsb2_';

/** useState that survives page reloads. Falls back to the seed if storage is empty or broken. */
export function usePersistentState<T>(key: string, seed: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? (JSON.parse(raw, (_key, v) => (typeof v === 'string' && Object.hasOwn(OLD_SAMPLE_TEXT, v) ? OLD_SAMPLE_TEXT[v] : v)) as T) : seed;
    } catch {
      return seed;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (err) {
      console.error(`Could not save ${key}`, err);
    }
  }, [key, value]);

  return [value, setValue] as const;
}

/** YYYY-MM-DD in the user's own timezone (toISOString() would give the UTC day). */
export const localDate = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const downloadFile = (name: string, content: string, type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
};

export const initialsAvatar = (name: string) => {
  const initials = name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase() || '?';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#f59e0b"/><text x="48" y="60" font-family="sans-serif" font-size="34" font-weight="700" text-anchor="middle" fill="#0f172a">${initials}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const feeStatusFor = (paid: number, due: number): 'paid' | 'partial' | 'overdue' =>
  due <= 0 ? 'paid' : paid > 0 ? 'partial' : 'overdue';

export const useEscape = (onEscape: () => void) => {
  const handler = useCallback((e: KeyboardEvent) => e.key === 'Escape' && onEscape(), [onEscape]);
  useEffect(() => {
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handler]);
};
