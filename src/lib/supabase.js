import { createClient } from '@supabase/supabase-js'
import { auth, firebaseReady } from './firebase.js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://spjnrsmhqxedixgfmlkm.supabase.co'
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseReady = Boolean(supabaseUrl && supabasePublishableKey && firebaseReady)
export const supabase = supabaseReady ? createClient(supabaseUrl, supabasePublishableKey, {
  accessToken: async () => (await auth.currentUser?.getIdToken()) ?? null
}) : null
