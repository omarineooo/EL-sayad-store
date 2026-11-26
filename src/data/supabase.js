// Supabase client. Keys come from .env (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY).
// The anon/publishable key is public by design; the database rules decide who can write.
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
// Set VITE_USE_CODE_DATA=1 in .env to force the data files (handy while editing sports.js etc.)
const forceCode = import.meta.env.VITE_USE_CODE_DATA === '1'

export const supabase = url && key && !forceCode ? createClient(url, key) : null
