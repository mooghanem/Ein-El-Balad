// Supabase > Project Settings > API. Use the anon (publishable) key ONLY, never service_role.
const SUPABASE_URL = 'PASTE_PROJECT_URL';
const SUPABASE_ANON_KEY = 'PASTE_ANON_KEY';

const db = window.supabase && SUPABASE_URL.startsWith('http')
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
