import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const isConfigured = !SUPABASE_URL.startsWith('YOUR_');

let _client = null;

async function getClient() {
  if (!isConfigured) return null;
  if (_client) return _client;
  try {
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2?bundle');
    _client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    if (!_client?.auth) throw new Error('Supabase client initialised without auth — check your API key');
  } catch (e) {
    console.error('[Supabase]', e);
    return null;
  }
  return _client;
}

export async function getSession() {
  const sb = await getClient();
  if (!sb) return null;
  const { data: { session } } = await sb.auth.getSession();
  return session;
}

export async function signIn(email, password) {
  const sb = await getClient();
  if (!sb) throw new Error('Supabase not configured');
  return sb.auth.signInWithPassword({ email, password });
}

export async function signUp(email, password) {
  const sb = await getClient();
  if (!sb) throw new Error('Supabase not configured');
  return sb.auth.signUp({ email, password });
}

export async function signOut() {
  const sb = await getClient();
  return sb?.auth.signOut();
}

export async function saveScore(userId, email, score) {
  const sb = await getClient();
  if (!sb) return;
  await sb.from('scores').insert({ user_id: userId, email, score });
}

export async function getLeaderboard() {
  const sb = await getClient();
  if (!sb) return [];
  const { data } = await sb.from('scores').select('score, email').order('score', { ascending: false }).limit(10);
  return (data ?? []).map(row => ({ score: row.score, email: row.email ?? 'anonymous' }));
}
