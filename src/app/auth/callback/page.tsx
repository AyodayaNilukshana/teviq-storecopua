'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase'

export default function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  useEffect(() => {
    const handleAuth = async () => {
      // URL එකෙන් Google එක එවපු 'code' එක ගන්නවා
      const code = searchParams.get('code')
      
      if (code) {
        // ඒ කෝඩ් එක දීලා Supabase එකෙන් Session එකක් (Login එක) හදාගන්නවා
        await supabase.auth.exchangeCodeForSession(code)
        // වැඩේ හරි ගියාම Dashboard එකට යවනවා
        router.push('/dashboard')
      } else {
        // මොකක් හරි අවුලක් වුණොත් ආයෙත් Login එකට යවනවා
        router.push('/login')
      }
    }

    handleAuth()
  }, [router, searchParams, supabase])

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
      {/* Premium Loading Spinner */}
      <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-6"></div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
        Authenticating Session...
      </p>
    </div>
  )
}