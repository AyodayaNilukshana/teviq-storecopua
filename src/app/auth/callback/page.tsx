'use client'

import { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase'

function AuthCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const handleAuth = async () => {
      const code = searchParams.get('code')
      const next = searchParams.get('next') ?? '/dashboard'

      if (code) {
        const supabase = createClient()
        await supabase.auth.exchangeCodeForSession(code)
        router.push(next)
      } else {
        // Code එකක් නැත්නම් කෙලින්ම Dashboard එකට යවනවා
        router.push('/dashboard')
      }
    }
    
    handleAuth()
  }, [router, searchParams])

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-[#2563eb] rounded-full animate-spin"></div>
        <span className="text-sm font-bold text-slate-500 uppercase tracking-widest animate-pulse">Authenticating...</span>
      </div>
    </div>
  )
}

// 🔥 මෙන්න මේ Suspense එක තමයි Next.js එකෙන් ඉල්ලුවේ
export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-[#2563eb] rounded-full animate-spin"></div>
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  )
}