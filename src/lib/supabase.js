import { createClient } from '@supabase/supabase-js';

const supabaseUrl  = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey  = process.env.REACT_APP_SUPABASE_ANON_KEY;

let supabase = null;
let supabaseInitError = null;

if (!supabaseUrl || !supabaseKey) {
  supabaseInitError = [
    'Missing Supabase environment variables.',
    'Check REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in your .env file.',
  ].join(' ');
} else {
  supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: true,
      persistSession:   true,       // keeps user logged in on page refresh
      detectSessionInUrl: true,     // handles OAuth/SSO redirects
    },
  });
}

export { supabase, supabaseInitError };
