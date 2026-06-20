'use client'
import { useEffect, useState, Suspense } from 'react'
import { createClient } from '@/utils/supabase'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

function DashboardContent() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [userName, setUserName] = useState<string | null>(null)
  const [ownedApps, setOwnedApps] = useState<string[]>([]) 
  const [loading, setLoading] = useState(true)
  const [showCheckout, setShowCheckout] = useState(false)
  
  // 🔥 Pending Payment State
  const [showPending, setShowPending] = useState(false)
  
  const supabase = createClient()
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const getUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserEmail(user.email ?? '')
        setUserName(user.user_metadata?.full_name || user.email?.split('@')[0])
        
        const { data: subs } = await supabase
          .from('user_subscriptions')
          .select('app_id')
          .eq('user_email', user.email)
          .eq('status', 'active')

        if (subs) {
          setOwnedApps(subs.map(sub => sub.app_id))
        }
      }
      setLoading(false)
    }
    getUserData()

    // අර පරණ Checkout Modal එක (දැන් අපි Billing page එකක් හදපු නිසා මේක අනාගතේදි අයින් කරන්නත් පුළුවන්)
    if (searchParams.get('checkout') === 'upwork-sniper') {
      setShowCheckout(true)
    }

    // 🔥 Bank Transfer එක කරලා ආවම URL එකේ තියෙන Parameter එක අල්ලගන්නවා
    if (searchParams.get('payment') === 'pending') {
      setShowPending(true)
      
      // URL එක ක්ලීන් කරනවා (Refresh කරාම ආයේ පේන්නෙ නැති වෙන්න)
      const url = new URL(window.location.href)
      url.searchParams.delete('payment')
      window.history.replaceState({}, '', url.toString())
    }
  }, [searchParams])

  const closeCheckout = () => {
    setShowCheckout(false)
    router.replace('/dashboard')
  }

  const handlePayment = () => {
    const gumroadLink = "https://ayodayanil.gumroad.com/l/pgwhq"
    const finalUrl = userEmail ? `${gumroadLink}?email=${userEmail}` : gumroadLink
    window.location.href = finalUrl
  }

  const hasUpwork = ownedApps.includes('upwork-sniper')

  return (
    <div className="relative p-6 md:p-10 max-w-6xl mx-auto w-full font-sans text-slate-900">
      
      {/* 🔥 Pending Verification Banner */}
      {showPending && (
        <div className="mb-10 bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-4 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <div className="flex-1 mt-0.5">
            <h3 className="text-amber-900 font-bold mb-1 text-[15px]">Payment Verification in Progress</h3>
            <p className="text-amber-700 text-sm leading-relaxed">
              We have successfully received your payment receipt. Our team is currently verifying the transaction. Your workspace credits and plan will be updated automatically within 1 to 12 hours.
            </p>
          </div>
          <button 
            onClick={() => setShowPending(false)} 
            className="text-amber-400 hover:text-amber-700 transition-colors p-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      )}

      {/* 🚀 Header Area */}
      <div className="mb-10 pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">My Apps</h1>
        <p className="text-slate-500 text-sm">
          Welcome back, <span className="font-semibold text-slate-700">{userName}</span>. Manage your active workspaces below.
        </p>
      </div>

      {loading ? (
         // 🚀 Loading Skeleton (Apify Style)
         <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
           <div className="bg-white border border-slate-200 rounded-xl h-[280px] p-6 shadow-sm flex flex-col">
             <div className="w-12 h-12 bg-slate-100 rounded-lg animate-pulse mb-6"></div>
             <div className="h-5 bg-slate-200 rounded animate-pulse w-3/4 mb-3"></div>
             <div className="h-4 bg-slate-100 rounded animate-pulse w-full mb-2"></div>
             <div className="h-4 bg-slate-100 rounded animate-pulse w-4/5"></div>
             <div className="mt-auto h-10 bg-slate-200 rounded-lg animate-pulse w-full"></div>
           </div>
         </div>
      ) : ownedApps.length === 0 ? (
        
        /* 🚀 1. The Empty State */
        <div className="bg-white border border-slate-200 rounded-2xl p-12 md:p-16 text-center flex flex-col items-center shadow-sm">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100 shadow-inner">
            <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          </div>
          <h2 className="text-2xl font-bold mb-3 text-slate-900 tracking-tight">No active applications</h2>
          <p className="text-slate-500 max-w-md mx-auto leading-relaxed mb-8 text-sm">
            You haven't subscribed to any applications yet. Visit the App Store to discover premium automation tools.
          </p>
          <Link href="/store" className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold text-sm py-3 px-8 rounded-xl shadow-sm transition-colors">
            Browse App Store
          </Link>
        </div>

      ) : (

        /* 🚀 2. Owned Apps Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {hasUpwork && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col hover:shadow-md transition-shadow group">
              <div className="flex justify-between items-start mb-5">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-xl shadow-inner">
                  UP
                </div>
                <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Active
                </div>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Upwork AI Sniper</h3>
              <p className="text-slate-500 text-sm mb-8 flex-grow leading-relaxed line-clamp-3">
                Advanced AI analysis, smart pricing models, and tailored cover letters to consistently win high-paying clients.
              </p>
              <Link href="/apps/upwork-sniper" className="block w-full text-center bg-white border border-slate-300 text-slate-900 font-semibold rounded-lg py-2.5 px-4 hover:bg-slate-50 transition-colors text-sm shadow-sm">
                Open Workspace
              </Link>
            </div>
          )}

          {/* Discover More Card */}
          <Link href="/store" className="bg-slate-50 border border-slate-200 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:bg-slate-100 transition-colors min-h-[250px] group">
            <div className="w-12 h-12 bg-white border border-slate-200 flex items-center justify-center mb-4 rounded-full shadow-sm group-hover:scale-105 transition-transform">
              <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </div>
            <h3 className="text-slate-900 font-semibold mb-1">Discover More Apps</h3>
            <p className="text-slate-500 text-sm">Explore the Teviq Store.</p>
          </Link>
          
        </div>
      )}

      {/* 🚀 Checkout Modal Overlay (Clean Design) */}
      {showCheckout && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-900">Complete Subscription</h3>
              <button onClick={closeCheckout} className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-md hover:bg-slate-100">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-slate-900">Upwork AI Sniper</span>
                  <span className="font-bold text-slate-900">$4.00</span>
                </div>
                <div className="text-xs text-slate-500 flex justify-between">
                  <span>Monthly Plan</span>
                  <span>/ month</span>
                </div>
              </div>

              <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                You will be securely redirected to our payment partner, Gumroad, to complete your purchase.
              </p>

              <div className="flex flex-col gap-3">
                <button onClick={handlePayment} className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold py-2.5 rounded-lg transition-colors text-sm shadow-sm flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  Proceed to Secure Checkout
                </button>
                <button onClick={closeCheckout} className="w-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold py-2.5 rounded-lg transition-colors text-sm">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default function Dashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Loading Workspace...</span>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  )
}