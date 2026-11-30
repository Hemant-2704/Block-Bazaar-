import { createClient } from '@supabase/supabase-js';
import { triggerRestore } from './_wake.js';

let cachedClient = null;

function getSupabaseClient() {
  if (cachedClient) return cachedClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.'
    );
  }

  cachedClient = createClient(url, key, {
    global: {
      fetch: async (fetchUrl, options) => {
        const res = await fetch(fetchUrl, options);
        if (!res.ok && res.status >= 500) triggerRestore();
        return res;
      },
    },
  });

  return cachedClient;
}

const supabase = new Proxy(
  {},
  {
    get(_target, prop) {
      const client = getSupabaseClient();
      const value = client[prop];
      return typeof value === 'function' ? value.bind(client) : value;
    },
  }
);

export default supabase;
