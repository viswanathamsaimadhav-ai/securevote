import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const tables = { Election: 'elections', Candidate: 'candidates', Vote: 'votes' };
const requireClient = () => { if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'); };
const sortSpec = (order) => { if (!order) return null; const desc = order.startsWith('-'); return { column: (desc ? order.slice(1) : order).replace('created_date', 'created_at'), ascending: !desc }; };

function makeEntity(entityName) {
  const table = tables[entityName];
  return {
    async list(order) { requireClient(); let q = supabase.from(table).select('*'); const s = sortSpec(order); if (s) q = q.order(s.column, { ascending: s.ascending }); const { data, error } = await q; if (error) throw error; return data || []; },
    async filter(filters = {}, order) { requireClient(); let q = supabase.from(table).select('*'); for (const [key, value] of Object.entries(filters)) q = q.eq(key, value); const s = sortSpec(order); if (s) q = q.order(s.column, { ascending: s.ascending }); const { data, error } = await q; if (error) throw error; return data || []; },
    async create(payload) {
      requireClient();
      if (entityName === 'Vote') {
        const { data, error } = await supabase.rpc('cast_vote', { p_election_id: payload.election_id, p_candidate_id: payload.candidate_id, p_vote_hash: payload.vote_hash });
        if (error) throw error; return Array.isArray(data) ? data[0] : data;
      }
      const { data, error } = await supabase.from(table).insert(payload).select().single(); if (error) throw error; return data;
    },
    async update(id, payload) { requireClient(); const { data, error } = await supabase.from(table).update(payload).eq('id', id).select().single(); if (error) throw error; return data; },
    async delete(id) { requireClient(); const { error } = await supabase.from(table).delete().eq('id', id); if (error) throw error; return true; },
  };
}

export const base44 = {
  entities: { Election: makeEntity('Election'), Candidate: makeEntity('Candidate'), Vote: makeEntity('Vote') },
  auth: {
    async isAuthenticated() { requireClient(); const { data, error } = await supabase.auth.getSession(); if (error) throw error; return Boolean(data.session); },
    async me() { requireClient(); const { data: { user }, error } = await supabase.auth.getUser(); if (error) throw error; if (!user) return null; const { data: profile, error: profileError } = await supabase.from('profiles').select('full_name,role').eq('id', user.id).maybeSingle(); if (profileError) throw profileError; return { id: user.id, email: user.email, full_name: profile?.full_name || user.user_metadata?.full_name || user.email, role: profile?.role || 'voter' }; },
    async logout() { requireClient(); const { error } = await supabase.auth.signOut(); if (error) throw error; window.location.assign('/#/login'); },
    redirectToLogin(returnUrl) { const target = returnUrl ? `?returnTo=${encodeURIComponent(returnUrl)}` : ''; window.location.assign(`/#/login${target}`); },
  },
};
