'use client'

import React, { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'
import { createSniperClient } from '@/utils/supabase-sniper'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const CATEGORIES = [
  "Graphic Design", "Logo Design", "Video Editing", "Web Development", 
  "WordPress Development", "Social Media Management", "Digital Marketing", 
  "Data Entry", "Content Writing", "Lead Generation"
]

export default function SettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [isExpired, setIsExpired] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  // Form State
  const [primaryCategory, setPrimaryCategory] = useState('')
  const [skills, setSkills] = useState('')
  const [portfolioLinks, setPortfolioLinks] = useState('')
  const [bio, setBio] = useState('')
  const [minHourlyRate, setMinHourlyRate] = useState<number>(10)
  const [telegramAlertsActive, setTelegramAlertsActive] = useState(false)
  const [telegramChatId, setTelegramChatId] = useState('')

  const supabaseAuth = createClient()
  const supabaseSniper = createSniperClient()

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session } } = await supabaseAuth.auth.getSession()
      if (!session || !session.user.email) {
        router.push('/login')
        return
      }
      setUserEmail(session.user.email)

      // Check Subscription
      const { data: sub } = await supabaseAuth
        .from('user_subscriptions')
        .select('created_at, status')
        .eq('user_email', session.user.email)
        .eq('app_id', 'upwork-sniper')
        .single()

      if (!sub || sub.status !== 'active') {
        setIsExpired(true)
        setLoading(false)
        return
      }

      // Load Profile Data
      const { data: profile } = await supabaseSniper
        .from('sniper_profiles')
        .select('*')
        .eq('user_email', session.user.email)
        .single()

      if (profile) {
        setPrimaryCategory(profile.primary_category || '')
        setSkills(profile.skills || '')
        setPortfolioLinks(profile.portfolio_links || '')
        setBio(profile.bio || '')
        setMinHourlyRate(profile.min_hourly_rate || 10)
        setTelegramAlertsActive(profile.telegram_alerts_active || false)
        setTelegramChatId(profile.telegram_chat_id || '')
      }

      setLoading(false)
    }

    fetchProfile()
  }, [router])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSuccessMsg('')

    if (!primaryCategory) {
      alert("Please select a Primary Category!")
      setSaving(false)
      return
    }

    const { error } = await supabaseSniper
      .from('sniper_profiles')
      .update({
        primary_category: primaryCategory,
        skills,
        portfolio_links: portfolioLinks,
        bio,
        min_hourly_rate: minHourlyRate,
        telegram_alerts_active: telegramAlertsActive,
        telegram_chat_id: telegramChatId
      })
      .eq('user_email', userEmail)

    if (error) {
      console.error(error)
      alert("Failed to save settings. Please try again.")
    } else {
      setSuccessMsg("Settings saved successfully! The AI will now use these details.")
      setTimeout(() => setSuccessMsg(''), 4000)
    }
    
    setSaving(false)
  }

  if (loading) {
    return <div className="min-h-screen bg-[#111111] flex items-center justify-center text-slate-400">Loading Configuration Workspace...</div>
  }

  if (isExpired) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center p-6">
        <div className="bg-[#1A1A1A] border border-red-900/50 rounded-xl p-10 text-center max-w-xl shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-3">Access Suspended</h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-8">
            Your tactical access to the Teviq Sniper Engine has concluded. Renew connection to access settings.
          </p>
          <Link href="/store" className="inline-block bg-[#14a800] text-white font-semibold py-3 px-8 rounded-lg hover:bg-[#118c00] transition-all">
            Renew Subscription
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#111111] text-slate-300 font-sans pb-32">
      
      {/* HEADER */}
      <header className="bg-[#1A1A1A] border-b border-[#333] px-6 py-4 flex justify-between items-center sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-4">
          <Link href="/apps/upwork-sniper" className="flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to Sniper
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-[#14a800] text-white rounded-[4px] flex items-center justify-center font-bold text-[10px]">UP</div>
          <h1 className="text-sm font-bold tracking-tight text-white uppercase">Engine Configuration</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 mt-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white tracking-tight">AI Persona Setup</h2>
          <p className="text-slate-400 text-sm mt-2">
            The Teviq AI Engine uses this data to write hyper-personalized, winning proposals on your behalf. Be as detailed as possible.
          </p>
        </div>

        {successMsg && (
          <div className="bg-[#14a800]/10 border border-[#14a800]/30 text-[#14a800] px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-8 bg-[#1A1A1A] border border-[#333] p-8 rounded-xl shadow-xl">
          
          {/* Section 1: Core Target */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-[#333] pb-2">🎯 Core Target</h3>
            
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Primary Niche / Category <span className="text-red-500">*</span></label>
              <select 
                value={primaryCategory} 
                onChange={(e) => setPrimaryCategory(e.target.value)}
                className="w-full bg-[#0D0D0D] border border-[#333] text-white rounded-lg p-3 outline-none focus:border-[#14a800] appearance-none"
                required
              >
                <option value="" disabled>Select your main domain...</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <p className="text-xs text-slate-500 mt-1">The AI will only intercept jobs within this category.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Your Skills (Comma separated)</label>
              <input 
                type="text" 
                value={skills} 
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. React, Node.js, UI Design, Figma"
                className="w-full bg-[#0D0D0D] border border-[#333] text-white rounded-lg p-3 outline-none focus:border-[#14a800]"
              />
            </div>
          </div>

          {/* Section 2: AI Ammunition */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-[#333] pb-2">🔫 AI Ammunition (Context)</h3>
            
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">About You / Background</label>
              <textarea 
                value={bio} 
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                placeholder="Tell the AI about your experience, achievements, and unique selling points..."
                className="w-full bg-[#0D0D0D] border border-[#333] text-white rounded-lg p-3 outline-none focus:border-[#14a800]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Portfolio Links (Drive/Behance/Github)</label>
              <textarea 
                value={portfolioLinks} 
                onChange={(e) => setPortfolioLinks(e.target.value)}
                rows={3}
                placeholder="https://behance.net/mywork (Logo Design)&#10;https://github.com/myrepo (Web Dev)"
                className="w-full bg-[#0D0D0D] border border-[#333] text-white rounded-lg p-3 outline-none focus:border-[#14a800] font-mono text-sm"
              />
              <p className="text-xs text-slate-500 mt-1">The AI will select the most relevant link from here and include it in the proposal.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Minimum Hourly Rate ($)</label>
              <input 
                type="number" 
                min="0"
                value={minHourlyRate} 
                onChange={(e) => setMinHourlyRate(parseInt(e.target.value) || 0)}
                className="w-32 bg-[#0D0D0D] border border-[#333] text-white rounded-lg p-3 outline-none focus:border-[#14a800] font-mono"
              />
            </div>
          </div>

          {/* Section 3: Integrations */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-[#333] pb-2">📡 Integrations</h3>
            
            <div className="flex items-center gap-3">
              <input 
                type="checkbox" 
                id="telegramToggle"
                checked={telegramAlertsActive} 
                onChange={(e) => setTelegramAlertsActive(e.target.checked)}
                className="w-4 h-4 accent-[#14a800] bg-[#0D0D0D] border-[#333] rounded"
              />
              <label htmlFor="telegramToggle" className="text-sm font-semibold text-slate-300 cursor-pointer">Enable Telegram Live Alerts (For jobs &gt;80% match)</label>
            </div>

            {telegramAlertsActive && (
              <div className="pl-7 mt-3 animate-in fade-in slide-in-from-top-2">
                <label className="block text-sm font-semibold text-slate-300 mb-2">Your Telegram Chat ID</label>
                <input 
                  type="text" 
                  value={telegramChatId} 
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  placeholder="e.g. 8737022311"
                  className="w-full sm:w-1/2 bg-[#0D0D0D] border border-[#333] text-white rounded-lg p-3 outline-none focus:border-[#14a800] font-mono"
                />
                <p className="text-xs text-slate-500 mt-1">Talk to @userinfobot on Telegram to get your Chat ID.</p>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-[#333]">
            <button 
              type="submit" 
              disabled={saving}
              className="w-full sm:w-auto bg-[#14a800] hover:bg-[#118c00] text-white font-bold py-3 px-8 rounded-lg shadow-[0_0_15px_rgba(20,168,0,0.3)] transition-all flex items-center justify-center gap-2"
            >
              {saving ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Synchronizing...</>
              ) : (
                'Save Engine Configuration'
              )}
            </button>
          </div>

        </form>
      </main>
    </div>
  )
}