// Public settings. The publishable key is designed to live in app code:
// on its own it can't read anything, because the table only allows signed-in users,
// and everything stored there is encrypted on the phone first.
export const SUPABASE_URL = 'https://zmeywoyvixfykunylcrc.supabase.co'
export const SUPABASE_KEY = 'sb_publishable_h9n6XPbd1ezPRAzJ64MGEw_UmnoHATL'

export const TRAVELLERS = ['Dia', 'Adi'] as const
export type Traveller = (typeof TRAVELLERS)[number]
