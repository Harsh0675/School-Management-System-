import { createClient } from '@supabase/supabase-js';

// Both values are public by design: what a signed-in user may do is decided by supabase/schema.sql.
// Without them the portal runs as the browser-only demo.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const cloudEnabled = Boolean(url && key);
export const supabase = cloudEnabled ? createClient(url!, key!) : null;
