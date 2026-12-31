import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

const looksConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your_') &&
  !supabaseAnonKey.includes('your_')

export const isSupabaseConfigured = looksConfigured

export const supabase = looksConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null
