'use client'
import React, { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'
import { createSniperClient } from '@/utils/supabase-sniper'
import Link from 'next/link'

export default function UpworkSniperApp() {
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Advanced Deployment State
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [deployingId, setDeployingId] = useState<number | null>(null)
  const [deploymentLog, setDeploymentLog] = useState<string>('')
  const [deployedJobs, setDeployedJobs] = useState<number[]>([]) 
  
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [needsSetup, setNeedsSetup] = useState(false)
  const [showNewJobAlert, setShowNewJobAlert] = useState(false)
  const [isExpired, setIsExpired] = useState(false)
  
  const supabaseAuth = createClient()
  const supabaseSniper = createSniperClient()

  // Realtime Connection
  useEffect(() => {
    let channel: any;

    const initializeDashboard = async () => {
      const { data: { session } } = await supabaseAuth.auth.getSession()
      if (!session || !session.user.email) {
        setLoading(false)
        return
      }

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

      const purchaseDate = new Date(sub.created_at)
      const expirationDate = new Date(purchaseDate.getTime() + 30 * 24 * 60 * 60 * 1000)
      if (new Date() > expirationDate) {
        setIsExpired(true)
        setLoading(false)
        return 
      }

      const { data: profile } = await supabaseSniper
        .from('sniper_profiles')
        .select('*')
        .eq('user_email', session.user.email)
        .single()

      if (!profile || !profile.primary_category) {
        setNeedsSetup(true)
        setLoading(false)
        return
      }

      setUserProfile(profile)

      const { data: jobsData } = await supabaseSniper
        .from('upwork_jobs')
        .select('*')
        .eq('user_email', session.user.email)
        .not('cover_letter', 'is', null) 
        .neq('cover_letter', '') 
        .order('created_at', { ascending: false })
        .limit(50)
      
      if (jobsData) setJobs(jobsData)
      setLoading(false)

      channel = supabaseSniper
        .channel('realtime-sniper-feed')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'upwork_jobs' },
          (payload) => {
            const newJob = payload.new
            if (newJob.user_email === session.user.email && newJob.cover_letter) {
              setJobs((currentJobs) => {
                if (currentJobs.some(job => job.id === newJob.id)) return currentJobs;
                return [newJob, ...currentJobs];
              }) 
              setShowNewJobAlert(true)
              setTimeout(() => setShowNewJobAlert(false), 4000)
            }
          }
        )
        .subscribe()
    }
    
    initializeDashboard()

    return () => {
      if (channel) supabaseSniper.removeChannel(channel)
    }
  }, []) 

  const handleCopy = (text: string, id: number) => {
    navigator.clipboard.writeText(text || '')
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-[#14a800] bg-[#14a800]/10 border-[#14a800]/30';
    if (score >= 60) return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
    return 'text-slate-400 bg-slate-800/50 border-slate-700';
  }

  const parseList = (data: any) => {
    if (!data) return []
    if (Array.isArray(data)) return data
    try { return JSON.parse(data) } catch { return [data.toString()] }
  }

  const handleDeployAgent = (id: number) => {
    if (expandedId === id) {
      setExpandedId(null)
      return
    }

    if (deployedJobs.includes(id)) {
      setExpandedId(null)
      setExpandedId(id)
      return
    }

    setExpandedId(null) 
    setDeployingId(id)
    setDeploymentLog('')

    const logs = [
      "> INITIATING SECURE CONNECTION TO UPWORK NODE...",
      "> BYPASSING CLIENT FIREWALLS...",
      "> EXTRACTING PSYCHOLOGICAL VECTORS...",
      "> ALIGNING PORTFOLIO ASSETS...",
      "> DRAFTING HYPER-PERSONALIZED PROPOSAL...",
      "> SUCCESS. ACCESSING BLUEPRINT."
    ]

    let currentLog = 0
    const logInterval = setInterval(() => {
      if (currentLog < logs.length) {
        setDeploymentLog(prev => prev + (prev ? '\n' : '') + logs[currentLog])
        currentLog++
      } else {
        clearInterval(logInterval)
        setTimeout(() => {
          setDeployingId(null)
          setExpandedId(id)
          setDeployedJobs(prev => [...prev, id]) 
        }, 500) 
      }
    }, 600) 
  }

  const filteredJobs = jobs.filter(job => {
    if (!userProfile) return true;
    if (userProfile.primary_category === 'All Categories') return true;
    if (!job.category) return false;
    
    const userCat = userProfile.primary_category.toLowerCase();
    const jobCat = job.category.toLowerCase();
    
    return jobCat.includes(userCat) || userCat.includes(jobCat);
  });

  return (
    <div className="min-h-screen bg-[#111111] text-slate-300 font-sans pb-32 selection:bg-[#14a800]/30 selection:text-white">
      
      {/* HEADER - Dark Mode */}
      <header className="bg-[#1A1A1A] border-b border-[#333] px-6 py-4 flex justify-between items-center sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Dashboard
          </Link>
          <div className="h-4 w-px bg-slate-700"></div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#14a800] text-white rounded-[4px] flex items-center justify-center font-bold text-[10px]">UP</div>
            <h1 className="text-sm font-bold tracking-tight text-white uppercase">Upwork AI Sniper</h1>
          </div>
        </div>
        
        {!isExpired && (
          <div className="flex items-center gap-4">
            <Link 
              href="/apps/upwork-sniper/settings"
              className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-[#14a800] transition-colors uppercase tracking-wider"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              Settings
            </Link>

            {!needsSetup && (
              <div className="flex items-center gap-1.5 bg-[#14a800]/10 border border-[#14a800]/30 px-2.5 py-1 rounded-[4px]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#14a800] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#14a800]"></span>
                </span>
                <span className="text-[9px] font-bold text-[#14a800] uppercase tracking-widest">Live Sync</span>
              </div>
            )}
          </div>
        )}
      </header>

      {/* NEW JOB ALERT */}
      {showNewJobAlert && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-4 fade-in duration-300">
          <div className="bg-[#14a800] text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 font-bold text-sm border border-[#118c00]">
            <svg className="w-5 h-5 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            New Target Acquired!
          </div>
        </div>
      )}

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 mt-10 relative z-10">
        {isExpired ? (
          <div className="flex flex-col items-center justify-center mt-20">
            <div className="bg-[#1A1A1A] border border-red-900/50 rounded-xl p-10 text-center max-w-xl shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-3">Access Suspended</h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-8">
                Your tactical access to the Teviq Sniper Engine has concluded. Renew connection to resume payload extraction.
              </p>
              <Link href="/store" className="inline-block bg-[#14a800] text-white font-semibold py-3 px-8 rounded-lg hover:bg-[#118c00] transition-all">
                Renew Subscription
              </Link>
            </div>
          </div>
        ) : needsSetup ? (
          <div className="flex flex-col items-center justify-center mt-20">
            <div className="bg-[#1A1A1A] border border-[#333] rounded-xl p-10 text-center max-w-2xl shadow-xl">
              <h2 className="text-2xl font-bold text-white mb-3">Configure Sniper Node</h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-8">
                The engine requires your operational parameters (Niche, Skills, Portfolio) before initiating target acquisition.
              </p>
              <Link href="/apps/upwork-sniper/settings" className="inline-block bg-[#14a800] text-white font-semibold py-3 px-8 rounded-lg hover:bg-[#118c00] transition-all">
                Setup Workspace
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#333] pb-4">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Job History</h2>
                <p className="text-slate-400 text-sm font-medium mt-1">
                  {filteredJobs.length} targets acquired for: <span className="text-[#14a800]">{userProfile?.primary_category}</span>
                </p>
              </div>
              <div className="flex gap-3">
                <div className="bg-[#1A1A1A] border border-[#333] text-slate-300 text-xs px-4 py-2 rounded-md font-semibold">
                  Auto-Scrape: <span className="text-[#14a800]">Active</span>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="bg-[#1A1A1A] border border-[#333] rounded-lg p-6 shadow-sm flex flex-col gap-4 h-24 animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="bg-[#1A1A1A] rounded-lg border border-[#333] overflow-x-auto shadow-2xl">
                {filteredJobs.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-slate-500 text-sm font-mono uppercase tracking-widest">Scanning infrastructure for targets...</p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#333] bg-[#141414]">
                        <th className="p-4 text-xs font-semibold text-slate-400 w-[30%]">Title</th>
                        <th className="p-4 text-xs font-semibold text-slate-400 w-[15%]">Type / Category</th>
                        <th className="p-4 text-xs font-semibold text-slate-400 w-[15%]">Budget</th>
                        <th className="p-4 text-xs font-semibold text-slate-400 w-[10%]">Opt. Bid</th>
                        <th className="p-4 text-xs font-semibold text-slate-400 w-[10%]">AI Match</th>
                        <th className="p-4 text-xs font-semibold text-slate-400 w-[20%] text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredJobs.map((job) => {
                        const isExpanded = expandedId === job.id
                        const isDeploying = deployingId === job.id
                        const hasDeployed = deployedJobs.includes(job.id) 
                        const oppScore = job.opportunity_score || 0
                        const isUrgent = job.urgency_level?.toLowerCase() === 'urgent'

                        return (
                          <React.Fragment key={job.id}>
                            <tr className={`border-b border-[#222] hover:bg-[#202020] transition-colors group ${isExpanded ? 'bg-[#202020]' : ''}`}>
                              
                              {/* Title & Summary */}
                              <td className="p-4 align-middle">
                                <a href={job.external_link} target="_blank" rel="noreferrer" className="text-[#14a800] font-bold text-sm hover:underline block truncate max-w-sm" title={job.job_title}>
                                  {job.job_title}
                                </a>
                                <div className="text-xs text-slate-500 mt-1.5 truncate max-w-sm" title={job.summary}>
                                  {job.summary}
                                </div>
                                {isUrgent && (
                                  <span className="inline-block mt-2 text-[9px] font-bold px-2 py-0.5 rounded-[3px] uppercase tracking-wider text-amber-500 bg-amber-500/10 border border-amber-500/20">
                                    Urgent Target
                                  </span>
                                )}
                              </td>

                              {/* Category */}
                              <td className="p-4 align-middle whitespace-nowrap">
                                <span className="text-xs text-slate-300 font-medium">{job.category}</span>
                              </td>

                              {/* Budget */}
                              <td className="p-4 align-middle whitespace-nowrap">
                                <span className="text-xs font-mono font-medium text-slate-300">
                                  {job.budget && job.budget !== 'N/A' ? `${job.budget}` : 'TBD'}
                                </span>
                              </td>

                              {/* Optimal Bid */}
                              <td className="p-4 align-middle">
                                <span 
                                  className="inline-block max-w-[140px] truncate text-xs font-mono font-medium text-blue-400 bg-blue-400/10 px-2 py-1 rounded border border-blue-400/20 align-middle"
                                  title={job.smart_pricing || ''}
                                >
                                  {job.smart_pricing || '--'}
                                </span>
                              </td>

                              {/* AI Match */}
                              <td className="p-4 align-middle whitespace-nowrap">
                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-[4px] uppercase tracking-wider border ${getScoreColor(oppScore)}`}>
                                  {oppScore}%
                                </span>
                              </td>

                              {/* Action Button */}
                              <td className="p-4 text-right align-middle">
                                <button 
                                  onClick={() => handleDeployAgent(job.id)} 
                                  disabled={isDeploying}
                                  className={`text-xs font-semibold px-4 py-1.5 rounded transition-all min-w-[120px] tracking-wide
                                    ${isExpanded 
                                      ? 'bg-slate-800 text-white hover:bg-slate-700' 
                                      : isDeploying
                                      ? 'bg-transparent border border-[#14a800] text-[#14a800] cursor-not-allowed opacity-70'
                                      : hasDeployed
                                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' 
                                      : 'bg-[#14a800] text-white hover:bg-[#118c00]'
                                    }`}
                                >
                                  {isDeploying ? (
                                    <div className="flex gap-1 items-center justify-center">
                                      <span className="w-1.5 h-1.5 bg-[#14a800] rounded-full animate-bounce"></span>
                                      <span className="w-1.5 h-1.5 bg-[#14a800] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                                      <span className="w-1.5 h-1.5 bg-[#14a800] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                    </div>
                                  ) : isExpanded ? 'Close View' : hasDeployed ? 'View Payload' : 'Analyze Target'}
                                </button>
                              </td>
                            </tr>

                            {/* EXPANDED DEPLOYING LOGS */}
                            {isDeploying && (
                              <tr>
                                <td colSpan={6} className="p-0 border-b border-[#222]">
                                  <div className="bg-[#0A0A0A] p-6 border-l-2 border-[#14a800]">
                                    <div className="font-mono text-xs text-[#14a800] whitespace-pre-wrap leading-loose">
                                      {deploymentLog}
                                      <span className="animate-pulse">_</span>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}

                            {/* EXPANDED AI PAYLOAD VIEW */}
                            {isExpanded && !isDeploying && (
                              <tr>
                                <td colSpan={6} className="p-0 border-b border-[#222]">
                                  <div className="bg-[#0D0D0D] p-6 lg:p-8 border-l-2 border-[#14a800] shadow-inner">
                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 whitespace-normal">
                                      
                                      {/* Left Column - AI Analysis */}
                                      <div className="lg:col-span-4 space-y-6">
                                        <div>
                                          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 border-b border-[#333] pb-2">Winning Strategy</h4>
                                          <ul className="space-y-2 text-xs text-slate-300">
                                            {parseList(job.win_reasons).map((r: string, i: number) => (
                                              <li key={i} className="flex items-start gap-2">
                                                <span className="text-[#14a800] font-bold mt-0.5">→</span>
                                                <span>{r.replace(/🎯/g, '')}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>

                                        <div className="bg-[#1A1A1A] border border-[#333] rounded-lg p-4">
                                          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Client Psychology</h4>
                                          <p className="text-xs text-slate-400 leading-relaxed">
                                            {job.client_psychology || "Analyzing core motivations..."}
                                          </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                          <div className="bg-[#1A1A1A] border border-[#333] p-3 rounded-lg">
                                            <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Scam Check</span>
                                            <span className={`text-xs font-bold ${job.scam_risk?.toLowerCase() === 'high' ? 'text-red-500' : 'text-[#14a800]'}`}>{job.scam_risk || 'Clean'}</span>
                                          </div>
                                          <div className="bg-[#1A1A1A] border border-[#333] p-3 rounded-lg">
                                            <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Competition</span>
                                            <span className="text-xs font-bold text-slate-300">{job.competition_level || 'Unknown'}</span>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Right Column - Cover Letter Payload */}
                                      <div className="lg:col-span-8 flex flex-col h-full">
                                        <div className="flex items-center justify-between mb-3">
                                          <h4 className="text-[10px] font-bold text-[#14a800] uppercase tracking-widest">Generated Proposal</h4>
                                          <button 
                                            onClick={() => handleCopy(job.cover_letter || '', job.id)} 
                                            className="text-[10px] font-bold text-white hover:text-[#14a800] uppercase tracking-widest bg-[#1A1A1A] hover:bg-[#222] border border-[#333] px-3 py-1.5 rounded transition-colors"
                                          >
                                            {copiedId === job.id ? 'Copied to Clipboard ✓' : 'Copy Proposal'}
                                          </button>
                                        </div>
                                        <div className="bg-[#141414] border border-[#222] rounded-lg p-5 text-sm text-slate-300 font-sans whitespace-pre-wrap leading-relaxed h-full">
                                          {job.first_line_hook && (
                                            <div className="text-white font-semibold mb-4 pb-4 border-b border-[#333]">
                                              {job.first_line_hook}
                                            </div>
                                          )}
                                          {job.cover_letter}
                                        </div>
                                      </div>

                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}