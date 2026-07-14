/// <reference types="vite/client" />
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ompqevkkstmvzfysddoj.supabase.co/';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9tcHFldmtrc3RtdnpmeXNkZG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5Njg4NTUsImV4cCI6MjA5OTU0NDg1NX0.dTFqio9TaoFmba1ELpirg9ARk4psi9BsKG7G3gDfuQo';

export const supabase: SupabaseClient | null = (SUPABASE_URL && SUPABASE_ANON_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
