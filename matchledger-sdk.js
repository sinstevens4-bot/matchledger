/**
 * MatchLedger SDK (v1) — Zero-dependency connector for future parent apps.
 *
 * Usage (pulling live stats from Supabase into another web or mobile app):
 *   const client = MatchLedgerSDK.createClient({
 *     supabaseUrl: 'https://YOUR_PROJECT.supabase.co',
 *     supabaseAnonKey: 'YOUR_PUBLIC_ANON_KEY',
 *     accessToken: userSessionAccessToken // optional for RLS-authenticated user
 *   });
 *   const summary = await client.getPlayerSummary();
 *   const matches = await client.getMatches({ limit: 20, status: 'verified' });
 */
(function (global) {
  function createClient({ supabaseUrl, supabaseAnonKey, accessToken } = {}) {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('MatchLedgerSDK requires supabaseUrl and supabaseAnonKey');
    }
    const base = supabaseUrl.replace(/\/$/, '');

    function headers() {
      const h = {
        apikey: supabaseAnonKey,
        Accept: 'application/json'
      };
      if (accessToken) {
        h.Authorization = 'Bearer ' + accessToken;
      }
      return h;
    }

    async function getPlayerSummary() {
      const res = await fetch(`${base}/rest/v1/v1_player_summary?select=*&limit=1`, {
        headers: headers()
      });
      if (!res.ok) throw new Error(`Summary fetch failed: ${res.status}`);
      const rows = await res.json();
      return rows[0] || null;
    }

    async function getMatches({ limit = 25, status } = {}) {
      const params = new URLSearchParams({
        select: '*',
        order: 'played_at.desc',
        limit: String(limit)
      });
      if (status === 'verified' || status === 'pending') {
        params.set('verification_status', `eq.${status}`);
      }
      const res = await fetch(`${base}/rest/v1/v1_matches?${params.toString()}`, {
        headers: headers()
      });
      if (!res.ok) throw new Error(`Matches fetch failed: ${res.status}`);
      return res.json();
    }

    return {
      schemaVersion: '1.0',
      getPlayerSummary,
      getMatches
    };
  }

  global.MatchLedgerSDK = { createClient };
})(typeof window !== 'undefined' ? window : globalThis);
