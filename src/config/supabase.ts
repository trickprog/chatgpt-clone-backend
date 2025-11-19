import { createClient, SupabaseClient } from '@supabase/supabase-js';
import config from './config';

const supabase: SupabaseClient = createClient(
  config.supabase.url,
  config.supabase.anonKey
);

const supabaseAdmin: SupabaseClient = createClient(
  config.supabase.url,
  config.supabase.serviceKey
);

export { supabase, supabaseAdmin };
