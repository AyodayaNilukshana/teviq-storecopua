'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'
import { createSniperClient } from '@/utils/supabase-sniper'
import { useRouter } from 'next/navigation'

export default function UpworkSniperPricing() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  
  // 🔥 Track both Tier AND Billing Cycle
  const [currentTier, setCurrentTier] = useState<string>('none') 
  const [currentCycle, setCurrentCycle] = useState<string>('none')
  
  const [isChecking, setIsChecking] = useState(true) 
  const [isAnnual, setIsAnnual] = useState(false)

  const router = useRouter()
  const supabaseAuth = createClient()
  const supabaseSniper = createSniperClient()

  useEffect(() => {
    const checkUserAndAccess = async () => {
      const { data: { session } } = await supabaseAuth.auth.getSession()
      if (session && session.user.email) {
        setIsLoggedIn(true)
        setUserEmail(session.user.email)
        
        // Fetch exact tier from sniper DB
        const { data: profile } = await supabaseSniper
          .from('sniper_profiles')
          .select('subscription_tier')
          .eq('user_email', session.user.email)
          .single()
        
        if (profile && profile.subscription_tier) {
          setCurrentTier(profile.subscription_tier.toLowerCase())
        }

        // 🔥 Fetch Billing Cycle from latest approved transaction
        const { data: latestTx } = await supabaseSniper
          .from('payment_transactions')
          .select('billing_cycle')
          .eq('user_email', session.user.email)
          .eq('status', 'approved')
          .order('created_at', { ascending: false })
          .limit(1)
          .single()

        if (latestTx && latestTx.billing_cycle) {
          setCurrentCycle(latestTx.billing_cycle.toLowerCase())
        }
      }
      setIsChecking(false) 
    }
    checkUserAndAccess()
  }, [])

  const handleAction = (planName: string, price: number) => {
    if (!isLoggedIn) {
      router.push('/login') 
      return
    } 
    
    // 🔥 Prevent clicking if it's the EXACT same plan AND cycle
    const viewingCycle = isAnnual ? 'annual' : 'monthly'
    if (planName === currentTier && viewingCycle === currentCycle) {
      return
    }

    const cycle = isAnnual ? 'annual' : 'monthly'
    router.push(`/apps/upwork-sniper/billing?plan=${planName}&price=${price}&cycle=${cycle}`) 
  }

  const tierWeights: Record<string, number> = {
    'none': -1,
    'free': 0,
    'standard': 1,
    'pro': 2,
    'elite': 3,
    'byok': 4
  }

  // 🔥 Smart Button Logic updated to include Billing Cycle
  const getButtonConfig = (planName: string, isHighlighted: boolean = false) => {
    if (isChecking) return { text: 'Loading...', style: 'bg-slate-100 text-transparent animate-pulse border border-slate-200 cursor-wait' }
    
    if (!isLoggedIn) {
      return { 
        text: 'Get Started', 
        style: isHighlighted 
          ? 'bg-[#2563eb] text-white hover:bg-[#1d4ed8] shadow-sm border border-[#2563eb]' 
          : 'bg-white text-slate-900 border border-slate-300 hover:bg-slate-50' 
      }
    }
    
    const userWeight = tierWeights[currentTier] || -1
    const planWeight = tierWeights[planName] || 0
    const viewingCycle = isAnnual ? 'annual' : 'monthly'

    // 🔥 Exact Same Plan & Cycle = Owned
    if (userWeight === planWeight) {
      if (currentCycle === viewingCycle) {
        return { text: 'Owned', style: 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default' }
      }
      // If user has monthly, but looking at annual = Upgrade
      if (currentCycle === 'monthly' && viewingCycle === 'annual') {
        return { text: 'Upgrade to Annual', style: 'bg-[#2563eb] text-white hover:bg-[#1d4ed8] shadow-sm border border-[#2563eb]' }
      }
      // If user has annual, but looking at monthly = Downgrade
      if (currentCycle === 'annual' && viewingCycle === 'monthly') {
        return { text: 'Downgrade to Monthly', style: 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100' }
      }
    }
    
    // Pure Upgrade (Higher Tier)
    if (planWeight > userWeight) {
      return { 
        text: 'Upgrade', 
        style: isHighlighted 
          ? 'bg-[#2563eb] text-white hover:bg-[#1d4ed8] shadow-sm border border-[#2563eb]' 
          : 'bg-white text-slate-900 border border-slate-300 hover:bg-slate-50' 
      }
    }
    
    // Pure Downgrade (Lower Tier)
    return { text: 'Downgrade', style: 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100' }
  }

  const standardFeatures = [
    "Real-time Target Scraping",
    "Teviq Neural Router (AI)",
    "Encrypted Telegram Alerts",
    "Advanced Scam Filtering",
    "Smart Value-Based Pricing"
  ]

  const pricing = {
    standard: { monthly: 4, annual: 43 }, 
    pro: { monthly: 10, annual: 108 },    
    elite: { monthly: 26, annual: 280 },  
    byok: { monthly: 35, annual: 378 }    
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 flex flex-col">
      
      {/* =========================================================
         1. NAVIGATION BAR
         ========================================================= */}
      <nav className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-extrabold tracking-tight text-slate-900">Teviq.</Link>
            <div className="hidden md:flex gap-6 text-sm font-semibold text-slate-500">
              <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
              <Link href="/store" className="text-slate-900 transition-colors">Store</Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard" className="text-sm font-semibold bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 shadow-sm transition-all">Workspace</Link>
                <div className="hidden sm:flex w-9 h-9 rounded-full bg-slate-100 border border-slate-200 items-center justify-center text-xs font-bold text-slate-600 uppercase">{userEmail?.substring(0, 2)}</div>
              </div>
            ) : (
              <Link href="/login" className="text-sm font-semibold bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 shadow-sm transition-all">Sign In</Link>
            )}
          </div>
        </div>
      </nav>

      {/* =========================================================
         2. BACK BUTTON
         ========================================================= */}
      <div className="max-w-7xl mx-auto px-6 pt-8 pb-4 w-full">
        <Link href="/store/upwork-sniper" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Overview
        </Link>
      </div>

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-6 pb-24">
        
        {/* Header & Toggle */}
        <div className="text-center mt-12 mb-16">
          <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-white text-sm font-medium text-slate-600 mb-8 shadow-sm">
            Teviq AI <span className="text-slate-300">|</span> Upwork Sniper
          </div>
          <h1 className="text-4xl md:text-5xl font-normal text-slate-900 tracking-tight mb-4">Flexible plans tailored for you</h1>
          <p className="text-slate-500 text-lg">Pay only for the AI credits you need to secure targets.</p>
          
          <div className="mt-8 inline-flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button 
              onClick={() => setIsAnnual(false)}
              className={`px-6 py-2 rounded-md text-sm font-semibold transition-all ${!isAnnual ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Bill monthly
            </button>
            <button 
              onClick={() => setIsAnnual(true)}
              className={`px-6 py-2 rounded-md text-sm font-semibold flex items-center gap-2 transition-all ${isAnnual ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Bill annually <span className={`text-[10px] px-1.5 py-0.5 rounded ${isAnnual ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'}`}>-10%</span>
            </button>
          </div>
        </div>

        {/* PRICING TABLE */}
        <div className={`grid grid-cols-1 md:grid-cols-2 ${isAnnual ? 'xl:grid-cols-4' : 'xl:grid-cols-5'} border-t border-l border-slate-200 bg-white rounded-2xl overflow-hidden shadow-sm transition-all duration-300`}>
          
          {/* 1. FREE PLAN */}
          {!isAnnual && (
            <div className="flex-1 p-8 xl:border-r border-b xl:border-b-0 border-slate-200 flex flex-col hover:bg-slate-50/50 transition-colors">
              <h3 className="text-[22px] font-normal text-slate-900 mb-4">Free</h3>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-5xl font-light text-slate-900 tracking-tight">$0</span>
              </div>
              <p className="text-[13px] text-slate-500 mt-4 mb-8 h-10">
                <strong className="text-slate-700">300 Credits</strong> to test the engine.<br/>(~3 Jobs)
              </p>
              
              <ul className="text-[13px] text-slate-600 space-y-4 mb-10 flex-1">
                {standardFeatures.map((feat, i) => (
                  <li key={i} className="flex items-start gap-3 leading-tight">
                    <svg className="w-4 h-4 text-[#2563eb] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                    {feat}
                  </li>
                ))}
              </ul>

              <button 
                onClick={() => handleAction('free', 0)} 
                disabled={currentTier === 'free' || currentTier !== 'none'}
                className={`w-full py-2.5 rounded-lg font-semibold text-[14px] transition-all ${getButtonConfig('free', false).style}`}
              >
                {getButtonConfig('free', false).text}
              </button>
            </div>
          )}

          {/* 2. STARTER PLAN */}
          <div className="flex-1 p-8 xl:border-r border-b xl:border-b-0 border-slate-200 flex flex-col hover:bg-slate-50/50 transition-colors">
            <h3 className="text-[22px] font-normal text-slate-900 mb-4">Starter</h3>
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-5xl font-light text-slate-900 tracking-tight">${isAnnual ? pricing.standard.annual : pricing.standard.monthly}</span>
              <span className="text-xs font-medium text-slate-400">/ {isAnnual ? 'year' : 'month'}</span>
            </div>
            <p className="text-[13px] text-slate-500 mt-4 mb-8 h-10">
              <strong className="text-slate-700">800 Credits</strong> {isAnnual ? 'per month' : ''} for part-time freelancers. (~8 Jobs)
            </p>
            
            <ul className="text-[13px] text-slate-600 space-y-4 mb-10 flex-1">
              {standardFeatures.map((feat, i) => (
                <li key={i} className="flex items-start gap-3 leading-tight">
                  <svg className="w-4 h-4 text-[#2563eb] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                  {feat}
                </li>
              ))}
            </ul>

            <button 
              onClick={() => handleAction('standard', isAnnual ? pricing.standard.annual : pricing.standard.monthly)} 
              disabled={currentTier === 'standard' && currentCycle === (isAnnual ? 'annual' : 'monthly')}
              className={`w-full py-2.5 rounded-lg font-semibold text-[14px] transition-all mt-auto ${getButtonConfig('standard', false).style}`}
            >
              {getButtonConfig('standard', false).text}
            </button>
          </div>

          {/* 3. PRO PLAN */}
          <div className="flex-1 p-8 xl:border-r border-b xl:border-b-0 border-slate-200 flex flex-col relative bg-[#f8fafc]/50">
            <div className="absolute top-0 left-0 right-0 h-1 bg-[#2563eb]"></div>
            
            <h3 className="text-[22px] font-normal text-slate-900 mb-4">Professional</h3>
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-5xl font-light text-slate-900 tracking-tight">${isAnnual ? pricing.pro.annual : pricing.pro.monthly}</span>
              <span className="text-xs font-medium text-slate-400">/ {isAnnual ? 'year' : 'month'}</span>
            </div>
            <p className="text-[13px] text-slate-500 mt-4 mb-8 h-10">
              <strong className="text-slate-700">3,000 Credits</strong> {isAnnual ? 'per month' : ''} for serious growth. (~30 Jobs)
            </p>
            
            <ul className="text-[13px] text-slate-600 space-y-4 mb-10 flex-1">
              {standardFeatures.map((feat, i) => (
                <li key={i} className="flex items-start gap-3 leading-tight">
                  <svg className="w-4 h-4 text-[#2563eb] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                  {feat}
                </li>
              ))}
            </ul>

            <button 
              onClick={() => handleAction('pro', isAnnual ? pricing.pro.annual : pricing.pro.monthly)} 
              disabled={currentTier === 'pro' && currentCycle === (isAnnual ? 'annual' : 'monthly')}
              className={`w-full py-2.5 rounded-lg font-semibold text-[14px] transition-all mt-auto ${getButtonConfig('pro', true).style}`}
            >
              {getButtonConfig('pro', true).text}
            </button>
          </div>

          {/* 4. ELITE PLAN */}
          <div className="flex-1 p-8 xl:border-r border-b xl:border-b-0 border-slate-200 flex flex-col hover:bg-slate-50/50 transition-colors">
            <h3 className="text-[22px] font-normal text-slate-900 mb-4">Elite</h3>
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-5xl font-light text-slate-900 tracking-tight">${isAnnual ? pricing.elite.annual : pricing.elite.monthly}</span>
              <span className="text-xs font-medium text-slate-400">/ {isAnnual ? 'year' : 'month'}</span>
            </div>
            <p className="text-[13px] text-slate-500 mt-4 mb-8 h-10">
              <strong className="text-slate-700">7,600 Credits</strong> {isAnnual ? 'per month' : ''} for maximum volume. (~76 Jobs)
            </p>
            
            <ul className="text-[13px] text-slate-600 space-y-4 mb-10 flex-1">
              {standardFeatures.map((feat, i) => (
                <li key={i} className="flex items-start gap-3 leading-tight">
                  <svg className="w-4 h-4 text-[#2563eb] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                  {feat}
                </li>
              ))}
            </ul>

            <button 
              onClick={() => handleAction('elite', isAnnual ? pricing.elite.annual : pricing.elite.monthly)} 
              disabled={currentTier === 'elite' && currentCycle === (isAnnual ? 'annual' : 'monthly')}
              className={`w-full py-2.5 rounded-lg font-semibold text-[14px] transition-all mt-auto ${getButtonConfig('elite', false).style}`}
            >
              {getButtonConfig('elite', false).text}
            </button>
          </div>

          {/* 5. BYOK PLAN */}
          <div className="flex-1 p-8 flex flex-col hover:bg-slate-50/50 transition-colors relative overflow-hidden">
            <h3 className="text-[22px] font-normal text-slate-900 mb-4 flex items-center justify-between">
              BYOK Node
              <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200 uppercase">Custom</span>
            </h3>
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-5xl font-light text-slate-900 tracking-tight">${isAnnual ? pricing.byok.annual : pricing.byok.monthly}</span>
              <span className="text-xs font-medium text-slate-400">/ {isAnnual ? 'year' : 'month'}</span>
            </div>
            <p className="text-[13px] text-slate-500 mt-4 mb-8 h-10">
              Bring Your Own Key.<br/><strong className="text-slate-700">UNLIMITED JOBS.</strong>
            </p>
            
            <ul className="text-[13px] text-slate-600 space-y-4 mb-10 flex-1">
              <li className="flex items-start gap-3 leading-tight">
                <svg className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                Use your own Groq/Gemini API Key
              </li>
              <li className="flex items-start gap-3 leading-tight">
                <svg className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                Zero credit limits. No throttling.
              </li>
              <li className="flex items-start gap-3 leading-tight">
                <svg className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                Full System Engine Control
              </li>
            </ul>

            <button 
              onClick={() => handleAction('byok', isAnnual ? pricing.byok.annual : pricing.byok.monthly)} 
              disabled={currentTier === 'byok' && currentCycle === (isAnnual ? 'annual' : 'monthly')}
              className={`w-full py-2.5 rounded-lg font-semibold text-[14px] transition-all mt-auto ${getButtonConfig('byok', false).style}`}
            >
              {getButtonConfig('byok', false).text}
            </button>
          </div>

        </div>
        
        {/* Footer info */}
        <div className="text-center mt-8">
          <p className="text-xs text-slate-400 font-medium">All payments are securely processed. Cryptocurrency (NowPayments) and manual bank transfers available at checkout.</p>
        </div>

      </main>
    </div>
  )
}