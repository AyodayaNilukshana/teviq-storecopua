import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SNIPER_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SNIPER_SUPABASE_ANON_KEY!

// 🚀 කනෙක්ෂන් එක එක පාරක් විතරක් හදලා තියාගන්න (Singleton Pattern)
let sniperClientInstance: SupabaseClient | null = null

export const createSniperClient = () => {
  // දැනටමත් කනෙක්ෂන් එකක් නැත්නම් විතරක් අලුත් එකක් හදනවා
  if (!sniperClientInstance) {
    sniperClientInstance = createClient(supabaseUrl, supabaseAnonKey)
  }
  
  // තියෙන කනෙක්ෂන් එක හැමෝටම දෙනවා
  return sniperClientInstance
}