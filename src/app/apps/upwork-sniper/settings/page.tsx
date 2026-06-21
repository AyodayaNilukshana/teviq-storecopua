'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/utils/supabase' 
import { createSniperClient } from '@/utils/supabase-sniper' 
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const TELEGRAM_BOT_TOKEN = "8864746247:AAHG903u8hV-ySMgXO-eQw3VVT2dLUPqoTM"

export default function SniperSettings() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [isExpired, setIsExpired] = useState(false)
  
  // Clean Alerts
  const [toastAlert, setToastAlert] = useState<{show: boolean, type: 'success' | 'error', message: string}>({ show: false, type: 'success', message: '' })
  const [showTelegramModal, setShowTelegramModal] = useState(false)
  const [verifyingTelegram, setVerifyingTelegram] = useState(false)

  // Dynamic Config Base
  const CATEGORY_CONFIG: Record<string, { skills: string, links: string[] }> = {
    "All Categories": { skills: "e.g. React, Photoshop, Copywriting, Admin...", links: ["Website / Portfolio", "LinkedIn", "Other"] },
    "Graphic Design": { skills: "e.g. Photoshop, Illustrator, Figma, Canva...", links: ["Behance / Dribbble", "Personal Website", "Google Drive (Public)"] },
    "Video Editing": { skills: "e.g. Premiere Pro, After Effects, DaVinci Resolve...", links: ["YouTube Playlist", "Vimeo", "Google Drive (Public)"] },
    "Web Development": { skills: "e.g. React, Next.js, Node.js, Tailwind CSS...", links: ["GitHub", "Live Project Link 1", "Live Project Link 2"] },
    "UI/UX Design": { skills: "e.g. Figma, Adobe XD, Wireframing, Prototyping...", links: ["Figma Portfolio", "Behance", "Website"] },
    "Digital Marketing": { skills: "e.g. Facebook Ads, Google Ads, SEO, SMM...", links: ["Case Studies (PDF Link)", "Website", "LinkedIn"] },
    "Copywriting": { skills: "e.g. Sales Copy, Blog Writing, Email Marketing...", links: ["Medium / Blog", "Google Docs (Public)", "Portfolio Website"] },
    "Virtual Assistant": { skills: "e.g. Data Entry, Email Management, Scheduling...", links: ["LinkedIn", "Resume Link", "Other"] },
  }

  const [formData, setFormData] = useState({
    primary_category: 'All Categories',
    min_hourly_rate: '',
    skills: '',
    bio: '',
    profile_image: '',
    telegram_username: '',
    telegram_chat_id: '',
    telegram_alerts_active: false
  })

  const [portfolioLinks, setPortfolioLinks] = useState<{name: string, url: string}[]>([
    { name: 'Link 1', url: '' }, { name: 'Link 2', url: '' }
  ])

  const supabaseAuth = createClient()
  const supabaseSniper = createSniperClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session } } = await supabaseAuth.auth.getSession()
      if (!session || !session.user.email) {
        router.push('/login')
        return
      }
      
      const email = session.user.email
      setUserEmail(email)

      // Check Subscription (Main DB)
      const { data: sub } = await supabaseAuth
        .from('user_subscriptions')
        .select('created_at, status')
        .eq('user_email', email)
        .eq('app_id', 'upwork-sniper')
        .single()

      if (!sub || sub.status !== 'active') {
        setIsExpired(true)
        setLoading(false)
        return
      }

      // Check Profile (Sniper DB)
      const { data: profile, error } = await supabaseSniper
        .from('sniper_profiles')
        .select('*')
        .eq('user_email', email)
        .single()

      if (profile && !error) {
        setFormData({
          primary_category: profile.primary_category || 'All Categories',
          min_hourly_rate: profile.min_hourly_rate || '',
          skills: profile.skills || '',
          bio: profile.bio || '',
          profile_image: profile.profile_image || '',
          telegram_username: profile.telegram_username || '',
          telegram_chat_id: profile.telegram_chat_id || '',
          telegram_alerts_active: profile.telegram_alerts_active || false
        })

        if (profile.portfolio_links) {
          try {
            const parsed = JSON.parse(profile.portfolio_links)
            if (Array.isArray(parsed) && parsed.length > 0) {
              setPortfolioLinks(parsed)
            }
          } catch (e) {
            setPortfolioLinks([{ name: 'Portfolio', url: profile.portfolio_links }])
          }
        }
      } else {
        updateLinkFields('All Categories')
      }
      setLoading(false)
    }

    fetchProfile()
  }, [router])

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cat = e.target.value
    setFormData(prev => ({ ...prev, primary_category: cat }))
    updateLinkFields(cat)
  }

  const updateLinkFields = (category: string) => {
    const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG["All Categories"]
    const newLinks = config.links.map(linkName => ({ name: linkName, url: '' }))
    setPortfolioLinks(prev => newLinks.map((nl, idx) => ({ name: nl.name, url: prev[idx]?.url || '' })))
  }

  const handleLinkChange = (index: number, url: string) => {
    const updated = [...portfolioLinks]
    updated[index].url = url
    setPortfolioLinks(updated)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setToastAlert({ show: true, type: 'error', message: 'Image size should be less than 2MB.' })
      setTimeout(() => setToastAlert({ show: false, type: 'success', message: '' }), 4000)
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, profile_image: reader.result as string }))
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setToastAlert({ show: false, type: 'success', message: '' })

    const validLinks = portfolioLinks.filter(l => l.url.trim() !== '')

    const payload = {
      user_email: userEmail,
      primary_category: formData.primary_category,
      min_hourly_rate: formData.min_hourly_rate ? Number(formData.min_hourly_rate) : 0, 
      skills: formData.skills,
      bio: formData.bio,
      profile_image: formData.profile_image,
      portfolio_links: JSON.stringify(validLinks),
      telegram_username: formData.telegram_username,
      telegram_chat_id: formData.telegram_chat_id,
      telegram_alerts_active: formData.telegram_alerts_active
    }

    const { error } = await supabaseSniper
      .from('sniper_profiles')
      .upsert(payload, { onConflict: 'user_email' })

    setSaving(false)

    if (error) {
      setToastAlert({ show: true, type: 'error', message: 'System Error: Failed to synchronize parameters.' })
      console.error("Supabase Save Error Details:", JSON.stringify(error, null, 2))
    } else {
      setToastAlert({ show: true, type: 'success', message: 'System configuration synchronized successfully.' })
      
      if (!formData.telegram_chat_id) {
        setTimeout(() => setShowTelegramModal(true), 1500)
      } else {
        setTimeout(() => router.push('/apps/upwork-sniper'), 1500)
      }
    }
  }

  // Replace handleVerifyTelegram with this:
  const handleVerifyTelegram = async () => {
    if (!formData.telegram_username) {
      setToastAlert({ show: true, type: 'error', message: 'Required: Telegram Username.' })
      setTimeout(() => setToastAlert({ show: false, type: 'error', message: '' }), 3000)
      return
    }

    setVerifyingTelegram(true)
    try {
      const cleanUsername = formData.telegram_username.replace('@', '').toLowerCase().trim()
      
      // 🔥 FIX: Secure API Endpoint එකට Call කරනවා
      const fd = new FormData();
      fd.append('action', 'getUpdates');
      const response = await fetch('/api/secure-telegram', { method: 'POST', body: fd });
      const data = await response.json()

      if (data.ok && data.result.length > 0) {
        const updates = data.result.reverse() 
        const match = updates.find((u: any) => u.message?.from?.username?.toLowerCase() === cleanUsername)

        if (match) {
          const fetchedChatId = match.message.chat.id.toString()
          setFormData(prev => ({ ...prev, telegram_chat_id: fetchedChatId, telegram_alerts_active: true }))
          
          await supabaseSniper.from('sniper_profiles').update({ 
            telegram_chat_id: fetchedChatId, 
            telegram_username: formData.telegram_username,
            telegram_alerts_active: true 
          }).eq('user_email', userEmail)

          setToastAlert({ show: true, type: 'success', message: 'Connection established. Redirecting...' })
          setTimeout(() => {
            setShowTelegramModal(false)
            router.push('/apps/upwork-sniper') 
          }, 1500)
        } else {
          setToastAlert({ show: true, type: 'error', message: 'Handshake failed. Ensure you have sent a message to the bot.' })
        }
      } else {
        setToastAlert({ show: true, type: 'error', message: 'No traffic detected. Please interact with the bot first.' })
      }
    } catch (error) {
      setToastAlert({ show: true, type: 'error', message: 'Network interruption during verification.' })
    }
    setVerifyingTelegram(false)
    setTimeout(() => setToastAlert({ show: false, type: 'error', message: '' }), 4000)
  }

  const handleSkipTelegram = () => {
    setShowTelegramModal(false)
    router.push('/apps/upwork-sniper')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin"></div>
      </div>
    )
  }

  if (isExpired) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-red-100 rounded-xl p-10 text-center max-w-xl shadow-xl">
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Access Suspended</h2>
          <p className="text-slate-500 text-sm leading-relaxed mb-8">
            Your tactical access to the Teviq Sniper Engine has concluded. Renew connection to access settings.
          </p>
          <Link href="/store" className="inline-block bg-slate-900 text-white font-semibold py-3 px-8 rounded-lg hover:bg-slate-800 transition-all">
            Renew Subscription
          </Link>
        </div>
      </div>
    )
  }

  const currentConfig = CATEGORY_CONFIG[formData.primary_category] || CATEGORY_CONFIG["All Categories"]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20 selection:bg-slate-200 selection:text-slate-900">
      
      {/* HEADER (Professional) */}
      <header className="bg-white border-b border-slate-200 px-8 py-5 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-5">
          <Link href="/apps/upwork-sniper" className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            System Dashboard
          </Link>
          <div className="h-4 w-px bg-slate-300"></div>
          <h1 className="text-sm font-bold tracking-wide text-slate-900 uppercase">Configuration Parameters</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 mt-12">
        
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight uppercase">System Parameters</h2>
          <p className="text-slate-500 text-sm font-medium">Define your operational parameters for the AI Engine.</p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          
          {/* SECTION 1: IDENTITY */}
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-8 border-b border-slate-100 pb-3 flex items-center gap-3">
              <span className="bg-slate-900 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">1</span>
              Entity Definitions
            </h3>
            
            <div className="flex flex-col items-center mb-10">
              <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className="w-20 h-20 rounded-full border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center transition-opacity hover:opacity-80">
                  {formData.profile_image ? (
                    <img src={formData.profile_image} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <svg className="w-8 h-8 text-slate-400" fill="currentColor" viewBox="0 0 24 24"><path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                  )}
                </div>
                <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white p-1.5 rounded-full shadow-md">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
              </div>
              <span className="text-[10px] text-slate-400 mt-4 font-semibold uppercase tracking-wider">Avatar Reference (Max 2MB)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Target Designation</label>
                <select 
                  name="primary_category"
                  value={formData.primary_category}
                  onChange={handleCategoryChange}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none transition-all font-medium text-slate-800"
                >
                  <option value="All Categories">Global Search (All Categories)</option>
                  {Object.keys(CATEGORY_CONFIG).filter(c => c !== "All Categories").map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Base Value Threshold</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 font-bold">$</span>
                  <input 
                    type="number"
                    name="min_hourly_rate"
                    value={formData.min_hourly_rate}
                    onChange={(e) => setFormData(prev => ({ ...prev, min_hourly_rate: e.target.value }))}
                    min="0"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 pl-8 text-sm focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none transition-all"
                    placeholder="e.g. 15"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Contextual Summary</label>
                <textarea 
                  name="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none transition-all resize-none"
                  placeholder="Professional background and core competencies..."
                ></textarea>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Skill Matrix</label>
                <textarea 
                  name="skills"
                  value={formData.skills}
                  onChange={(e) => setFormData(prev => ({ ...prev, skills: e.target.value }))}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none transition-all resize-none"
                  placeholder={currentConfig.skills}
                ></textarea>
              </div>
            </div>
          </div>

          {/* SECTION 2: PORTFOLIO */}
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
            <div className="flex justify-between items-end mb-6 border-b border-slate-100 pb-3">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                <span className="bg-slate-900 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">2</span>
                Data Assets
              </h3>
            </div>
            
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg mb-6 flex gap-3">
              <svg className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                System requires publicly accessible URLs. Authentication-locked repositories will be bypassed by the AI Engine.
              </p>
            </div>

            <div className="space-y-3">
              {portfolioLinks.map((link, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-3">
                  <input 
                    type="text"
                    value={link.name}
                    readOnly
                    className="sm:w-1/3 bg-slate-100 border border-slate-200 rounded-lg p-3 text-xs font-bold text-slate-500 outline-none cursor-not-allowed uppercase tracking-wide"
                  />
                  <input 
                    type="url"
                    value={link.url}
                    onChange={(e) => handleLinkChange(index, e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none transition-all font-mono"
                    placeholder="https://"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* SAVE BUTTON */}
          <div className="bg-slate-900 rounded-2xl p-8 shadow-md flex flex-col justify-center items-center text-center border border-slate-800">
            <button 
              type="submit"
              disabled={saving}
              className="w-full sm:w-1/2 bg-white text-slate-900 font-bold py-3.5 px-8 rounded-lg hover:bg-slate-100 transition-all disabled:opacity-70 flex items-center justify-center gap-3 uppercase tracking-wide text-sm"
            >
              {saving ? (
                <><div className="w-4 h-4 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin"></div> Synchronizing</>
              ) : (
                'Commit Parameters'
              )}
            </button>
          </div>

        </form>
      </main>

      {/* TELEGRAM MODAL (Advanced) */}
      {showTelegramModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300" onClick={handleSkipTelegram}></div>
          <div className="bg-white rounded-2xl w-full max-w-md p-8 relative z-10 shadow-2xl animate-in zoom-in-95 duration-300 border border-slate-200">
            
            <div className="w-12 h-12 bg-slate-100 text-slate-800 rounded-lg flex items-center justify-center mb-6 border border-slate-200">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </div>
            
            <h3 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tight">Endpoint Configuration</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Establish a secure push-notification endpoint to receive real-time target acquisitions. This protocol is optional.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">Target Username</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 font-bold">@</span>
                  <input 
                    type="text"
                    value={formData.telegram_username}
                    onChange={(e) => setFormData(prev => ({ ...prev, telegram_username: e.target.value }))}
                    className="w-full bg-white border border-slate-300 rounded-lg p-3 pl-8 text-sm focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none transition-all font-mono"
                    placeholder="username"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">Handshake Protocol</label>
                <a href="https://t.me/teviq_godmode_bot" target="_blank" rel="noreferrer" className="block text-center w-full bg-slate-100 text-slate-700 font-bold py-3 rounded-lg hover:bg-slate-200 transition-colors text-sm border border-slate-200">
                  Execute Handshake (@teviq_godmode_bot)
                </a>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button 
                  onClick={handleVerifyTelegram}
                  disabled={verifyingTelegram || !formData.telegram_username}
                  className={`w-full text-white font-bold py-3.5 rounded-lg transition-colors shadow-sm flex justify-center items-center gap-2 text-sm uppercase tracking-wide ${verifyingTelegram || !formData.telegram_username ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-800'}`}
                >
                  {verifyingTelegram ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Establishing Link...</> : 'Verify Connection'}
                </button>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button onClick={handleSkipTelegram} className="text-xs text-slate-400 hover:text-slate-600 font-semibold uppercase tracking-wider">
                Bypass Protocol
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastAlert.show && (
        <div className="fixed bottom-6 right-6 z-[60] animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className={`px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 border ${toastAlert.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-slate-900 border-slate-700 text-white'}`}>
            {toastAlert.type === 'error' ? (
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            ) : (
              <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            )}
            <span className="text-sm font-semibold tracking-wide">{toastAlert.message}</span>
          </div>
        </div>
      )}

    </div>
  )
}