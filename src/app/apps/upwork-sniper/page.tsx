'use client'
import React, { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'
import { createSniperClient } from '@/utils/supabase-sniper'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

// 🔥 THE CLIENT-SIDE DISTRIBUTED AI ENGINE (Runs on User's Browser to bypass IP limits!)
async function generatePersonalizedProposal(job: any, profile: any) {
  const prompt = `You are a master direct-response copywriter and an expert in "${profile.primary_category}". Your goal is to write a highly persuasive, results-focused cover letter that a top 1% freelancer can copy and paste to get an interview.

CLIENT'S JOB POSTING:
- Title: ${job.job_title}
- Description: ${job.raw_description || job.summary}

FREELANCER PROFILE:
- Skills: ${profile.skills || 'General Expertise'}
- Background/Bio: ${profile.bio || 'Experienced Professional'}

STRICT RULES:
1. ZERO AI FLUFF: No "I hope this finds you well". Sound human.
2. THE HOOK (First Line): Start by diagnosing their core problem.
3. THE SOLUTION & PROOF (Body): Briefly explain how you approach this using the Freelancer Profile provided. 
4. PORTFOLIO PLACEHOLDER: Include exactly: "[Insert Link to Portfolio]"
5. THE CLOSING: End with ONE relevant question.
6. LENGTH: 80 - 150 words. Extremely concise.
7. PRICING: Max 5 words (e.g., "$30/hr - Fair Value").

Return ONLY a valid JSON object matching exactly this structure:
{
  "smart_pricing": "...",
  "client_flags": "...",
  "questions": ["..."],
  "cover_letter": "...",
  "opportunity_score": 90,
  "opportunity_reasons": ["..."],
  "win_probability": 85,
  "win_reasons": ["..."],
  "competition_level": "...",
  "budget_reality": "...",
  "best_time_to_apply": "...",
  "urgency_level": "...",
  "scope_creep_risk": 20,
  "client_psychology": "...",
  "first_line_hook": "..."
}`;

  try {
    const res = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: prompt }],
        jsonMode: true,
        model: "gpt-4o"
      })
    });

    if (!res.ok) throw new Error("API Failed");
    
    const data = await res.json();
    let text = data?.choices?.[0]?.message?.content || "";
    
    // Safely extract JSON
    const startIndex = text.indexOf('{');
    const endIndex = text.lastIndexOf('}');
    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
        return JSON.parse(text.substring(startIndex, endIndex + 1));
    }
    return null;
  } catch (error) {
    console.error("Local AI Generation Failed:", error);
    return null; 
  }
}

export default function UpworkSniperApp() {
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [userEmail, setUserEmail] = useState<string>('')
  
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

  // Credits & Deployment Logic State
  const [availableCredits, setAvailableCredits] = useState<number>(0)
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false)
  const [targetCount, setTargetCount] = useState<number>(5)
  const [isDeployingEngine, setIsDeployingEngine] = useState(false)
  const [deployStatusText, setDeployStatusText] = useState<string>('') // 🔥 Status Text for Modal

  // Alert Modal State
  const [alertModal, setAlertModal] = useState<{show: boolean, type: 'success' | 'error' | 'buy_credits', title: string, message: string, count?: number, cost?: number} | null>(null)
  
  const supabaseAuth = createClient()
  const supabaseSniper = createSniperClient()
  const router = useRouter() 

  // Data Fetch Function
  const loadUnlockedJobs = async (email: string) => {
    const { data: jobsData } = await supabaseAuth
      .from('upwork_jobs')
      .select('*')
      .eq('user_email', email)
      .eq('is_unlocked', true)
      .order('created_at', { ascending: false })
      .limit(50)
    
    if (jobsData) {
      setJobs(jobsData) 
    }
  }

  // Realtime Connection & Init
  useEffect(() => {
    let channel: any;
    let isMounted = true; 

    const initializeDashboard = async () => {
      const { data: { session } } = await supabaseAuth.auth.getSession()
      
      if (!isMounted) return; 
      if (!session || !session.user.email) {
        setLoading(false)
        return
      }

      const email = session.user.email
      setUserEmail(email)

      // 1. Subscription Check
      const { data: sub } = await supabaseAuth
        .from('user_subscriptions')
        .select('created_at, status')
        .eq('user_email', email)
        .eq('app_id', 'upwork-sniper')
        .single()

      if (!isMounted) return; 
      if (!sub || sub.status !== 'active') {
        setIsExpired(true)
        setLoading(false)
        return
      }

      // 2. Expiration Check
      const { data: latestTx } = await supabaseSniper.from('payment_transactions')
        .select('billing_cycle')
        .eq('user_email', email)
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      const daysValid = latestTx?.billing_cycle === 'annual' ? 365 : 30;
      const purchaseDate = new Date(sub.created_at)
      const expirationDate = new Date(purchaseDate.getTime() + daysValid * 24 * 60 * 60 * 1000)
      
      if (new Date() > expirationDate) {
        setIsExpired(true)
        setLoading(false)
        return 
      }

      // 3. Credits & Profile
      const { data: profile } = await supabaseSniper
        .from('sniper_profiles')
        .select('*')
        .eq('user_email', email)
        .single()

      if (!isMounted) return; 
      if (profile) {
        setUserProfile(profile)
        setAvailableCredits(profile.available_credits || 0)
      }

      if (!profile || !profile.primary_category) {
        setNeedsSetup(true)
        setLoading(false)
        return
      }

      // 4. Initial Load
      await loadUnlockedJobs(email)
      setLoading(false)

      // 5. Realtime Listener
      const uniqueChannelName = `realtime-main-feed-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      channel = supabaseAuth
        .channel(uniqueChannelName)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'upwork_jobs' }, 
          (payload) => {
           const newJob = payload.new as any;
            if (newJob && newJob.user_email === email && newJob.is_unlocked) {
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
      isMounted = false; 
      if (channel) {
        supabaseAuth.removeChannel(channel)
      }
    }
  }, []) 

  // 🔥 THE DISTRIBUTED DEPLOYMENT LOGIC WITH SEQUENTIAL QUEUE
  const handleConfirmDeployment = async () => {
    const expectedCost = targetCount * 100; 
    
    if (expectedCost > availableCredits) {
      setIsDeployModalOpen(false); 
      setAlertModal({ 
        show: true, 
        type: 'buy_credits', 
        title: 'Insufficient Credits', 
        message: 'You need more credits to acquire these targets. Please top up your balance to continue.' 
      })
      return;
    }

    setIsDeployingEngine(true);
    
    try {
      // Step 1: Fetch Raw Jobs from API
      setDeployStatusText("Securely fetching target blueprints...");
      const resRaw = await fetch('/api/deploy-sniper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'fetch_raw', targets: targetCount })
      });
      const dataRaw = await resRaw.json();

      if (!resRaw.ok) {
        if (dataRaw.error && dataRaw.error.includes("Insufficient credits")) {
           setIsDeployModalOpen(false);
           setAlertModal({ show: true, type: 'buy_credits', title: 'Insufficient Credits', message: 'Please top up your balance to continue.' });
           return;
        }
        throw new Error(dataRaw.error || "Failed to fetch targets");
      }

      const { rawJobs, profile } = dataRaw;

      // Step 2: Sequential Queue Process (Bypass IP Limits!)
      const processedJobsRaw = [];
      const userPortfolio = profile.portfolio_links || '';
      
      for (let i = 0; i < rawJobs.length; i++) {
        const job = rawJobs[i];
        setDeployStatusText(`Extracting target ${i + 1} of ${rawJobs.length}...`);
        
        const aiData = await generatePersonalizedProposal(job, profile);
        
        if (aiData) {
          let finalCoverLetter = aiData.cover_letter || "";
          if (userPortfolio && userPortfolio !== 'N/A') {
              const firstLink = userPortfolio.split(',')[0].trim();
              finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, firstLink);
          } else {
              finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, "");
          }

          processedJobsRaw.push({
            user_email: userEmail,
            job_title: job.job_title,
            category: job.category,
            external_link: job.external_link,
            budget: job.budget,
            summary: job.summary, 
            smart_pricing: aiData.smart_pricing,
            client_flags: aiData.client_flags,
            questions: aiData.questions,
            cover_letter: finalCoverLetter.trim(),
            opportunity_score: aiData.opportunity_score,
            opportunity_reasons: aiData.opportunity_reasons,
            win_probability: aiData.win_probability,
            win_reasons: aiData.win_reasons,
            scam_signals: job.scam_signals || "Low", 
            competition_level: aiData.competition_level,
            budget_reality: aiData.budget_reality,
            best_time_to_apply: aiData.best_time_to_apply,
            urgency_level: aiData.urgency_level,
            scope_creep_risk: aiData.scope_creep_risk,
            client_psychology: aiData.client_psychology,
            first_line_hook: aiData.first_line_hook,
            is_unlocked: true 
          });
        }
        
        // 🔥 Add 1.5s delay between requests to avoid rate limits
        if (i < rawJobs.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      }

      if (processedJobsRaw.length === 0) {
        throw new Error("AI engine failed to connect from this network. Please try again.");
      }

      // Step 3: Save and Deduct
      setDeployStatusText(`Saving ${processedJobsRaw.length} structured payloads to your vault...`);
      const finalCost = processedJobsRaw.length * 100;

      const resSave = await fetch('/api/deploy-sniper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save_and_deduct', generatedJobs: processedJobsRaw, expectedCost: finalCost })
      });
      const dataSave = await resSave.json();

      if (!resSave.ok) throw new Error(dataSave.error || "Failed to save payloads.");

      setAvailableCredits(dataSave.newCredits);
      setIsDeployModalOpen(false);
      
      setAlertModal({ 
        show: true, 
        type: 'success', 
        title: 'Targets Acquired!', 
        message: 'The distributed AI engine successfully extracted new payloads.',
        count: dataSave.unlockedCount,
        cost: dataSave.deductedCredits
      });

      await loadUnlockedJobs(userEmail);

    } catch (error: any) {
      console.error(error);
      setIsDeployModalOpen(false);
      setAlertModal({ show: true, type: 'error', title: 'Deployment Failed', message: error.message || "An error occurred during deployment. Please try again." })
    } finally {
      setIsDeployingEngine(false);
      setDeployStatusText('');
    }
  }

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

      {/* 🔥 PROFESSIONAL ALERT MODAL */}
      {alertModal?.show && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in">
          <div className={`bg-[#1A1A1A] border w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 text-center p-8 relative ${alertModal.type === 'success' ? 'border-[#14a800]' : alertModal.type === 'buy_credits' ? 'border-amber-500' : 'border-red-500'}`}>
            
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${alertModal.type === 'success' ? 'bg-[#14a800]/20 text-[#14a800]' : alertModal.type === 'buy_credits' ? 'bg-amber-500/20 text-amber-500' : 'bg-red-500/20 text-red-500'}`}>
              {alertModal.type === 'success' ? (
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
              ) : alertModal.type === 'buy_credits' ? (
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              ) : (
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              )}
            </div>

            <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">{alertModal.title}</h3>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">{alertModal.message}</p>
            
            {alertModal.type === 'success' && alertModal.count !== undefined && (
              <div className="bg-[#0D0D0D] border border-[#333] rounded-xl p-4 mb-8 text-left">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-500 font-semibold text-[11px] uppercase tracking-wider">Targets Unlocked</span>
                  <span className="text-white font-bold text-lg">{alertModal.count}</span>
                </div>
                <div className="flex justify-between items-center border-t border-[#222] pt-2 mt-2">
                  <span className="text-slate-500 font-semibold text-[11px] uppercase tracking-wider">Credits Used</span>
                  <span className="text-amber-400 font-mono font-bold text-sm">-{alertModal.cost}</span>
                </div>
              </div>
            )}

            {/* 🔥 Buy Credits Button Navigation */}
            {alertModal.type === 'buy_credits' ? (
              <button 
                onClick={() => router.push('/store/upwork-sniper/pricing')}
                className="w-full font-bold py-3.5 rounded-lg transition-all uppercase tracking-wide text-sm text-slate-900 shadow-lg bg-amber-400 hover:bg-amber-500"
              >
                Buy Credits
              </button>
            ) : (
              <button 
                onClick={() => setAlertModal(null)}
                className={`w-full font-bold py-3.5 rounded-lg transition-all uppercase tracking-wide text-sm text-white shadow-lg ${alertModal.type === 'success' ? 'bg-[#14a800] hover:bg-[#118c00]' : 'bg-red-500 hover:bg-red-600'}`}
              >
                {alertModal.type === 'success' ? 'View Payloads' : 'Acknowledge'}
              </button>
            )}
            
            {/* Add close button for buy credits modal so users aren't trapped */}
            {alertModal.type === 'buy_credits' && (
              <button 
                onClick={() => setAlertModal(null)}
                className="mt-4 text-xs text-slate-500 hover:text-white uppercase tracking-wider font-semibold"
              >
                Cancel
              </button>
            )}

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
            <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#333] pb-6">
              <div>
                <h2 className="text-3xl font-bold text-white tracking-tight">Intelligence Dashboard</h2>
                <p className="text-slate-400 text-sm font-medium mt-1">
                  {jobs.length} targets acquired for: <span className="text-[#14a800]">{userProfile?.primary_category}</span>
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <div className="bg-[#1A1A1A] border border-[#333] text-slate-300 text-sm px-5 py-2.5 rounded-lg font-semibold flex items-center gap-3 shadow-inner">
                  <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div>
                  Credits Available: <span className="text-white font-mono text-lg">{availableCredits}</span>
                </div>
                
                <button 
                  onClick={() => setIsDeployModalOpen(true)}
                  className="bg-[#14a800] hover:bg-[#118c00] text-white font-bold py-2.5 px-6 rounded-lg shadow-[0_0_15px_rgba(20,168,0,0.3)] hover:shadow-[0_0_25px_rgba(20,168,0,0.5)] flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  <span>Deploy Sniper</span>
                </button>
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
                {jobs.length === 0 ? (
                  <div className="p-16 text-center flex flex-col items-center">
                    <svg className="w-12 h-12 text-[#333] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    <p className="text-slate-500 text-sm font-mono uppercase tracking-widest">No targets acquired yet. Click 'Deploy Sniper' to scan the network.</p>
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
                      {jobs.map((job) => {
                        const isExpanded = expandedId === job.id
                        const isDeploying = deployingId === job.id
                        const hasDeployed = deployedJobs.includes(job.id) 
                        const oppScore = job.opportunity_score || 0
                        const isUrgent = job.urgency_level?.toLowerCase() === 'urgent'

                        return (
                          <React.Fragment key={job.id}>
                            <tr className={`border-b border-[#222] hover:bg-[#202020] transition-colors group ${isExpanded ? 'bg-[#202020]' : ''}`}>
                              
                              <td className="p-4 align-middle">
                                <span className="text-[#14a800] font-bold text-sm block truncate max-w-sm" title={job.job_title}>
                                  {job.job_title}
                                </span>
                                <div className="text-xs text-slate-500 mt-1.5 truncate max-w-sm" title={job.summary}>
                                  {job.summary}
                                </div>
                                {isUrgent && (
                                  <span className="inline-block mt-2 text-[9px] font-bold px-2 py-0.5 rounded-[3px] uppercase tracking-wider text-amber-500 bg-amber-500/10 border border-amber-500/20">
                                    Urgent Target
                                  </span>
                                )}
                              </td>

                              <td className="p-4 align-middle whitespace-nowrap">
                                <span className="text-xs text-slate-300 font-medium">{job.category}</span>
                              </td>

                              <td className="p-4 align-middle whitespace-nowrap">
                                <span className="text-xs font-mono font-medium text-slate-300">
                                  {job.budget && job.budget !== 'N/A' ? `${job.budget}` : 'TBD'}
                                </span>
                              </td>

                              <td className="p-4 align-middle">
                                <span 
                                  className="inline-block max-w-[140px] truncate text-xs font-mono font-medium text-blue-400 bg-blue-400/10 px-2 py-1 rounded border border-blue-400/20 align-middle"
                                  title={job.smart_pricing || ''}
                                >
                                  {job.smart_pricing || '--'}
                                </span>
                              </td>

                              <td className="p-4 align-middle whitespace-nowrap">
                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-[4px] uppercase tracking-wider border ${getScoreColor(oppScore)}`}>
                                  {oppScore}%
                                </span>
                              </td>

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

                            {isExpanded && !isDeploying && (
                              <tr>
                                <td colSpan={6} className="p-0 border-b border-[#222]">
                                  <div className="bg-[#0D0D0D] p-6 lg:p-8 border-l-2 border-[#14a800] shadow-inner">
                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 whitespace-normal">
                                      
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
                                        <div className="bg-[#141414] border border-[#222] rounded-t-lg p-5 text-sm text-slate-300 font-sans whitespace-pre-wrap leading-relaxed flex-grow">
                                          {job.first_line_hook && (
                                            <div className="text-white font-semibold mb-4 pb-4 border-b border-[#333]">
                                              {job.first_line_hook}
                                            </div>
                                          )}
                                          {job.cover_letter}
                                        </div>
                                        <div className="bg-[#1A1A1A] border-x border-b border-[#222] rounded-b-lg p-4 flex justify-end">
                                          <a 
                                            href={job.external_link} 
                                            target="_blank" 
                                            rel="noreferrer"
                                            className="bg-[#14a800] hover:bg-[#118c00] text-white text-xs font-bold px-6 py-2.5 rounded transition-colors flex items-center gap-2"
                                          >
                                            Apply on Upwork
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                          </a>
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

      {/* 🔥 DEPLOYMENT MODAL (POPUP) */}
      {isDeployModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#1A1A1A] border border-[#333] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-5 border-b border-[#333] flex justify-between items-center">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span>🎯</span> Deploy Target Engine
              </h3>
              <button onClick={() => !isDeployingEngine && setIsDeployModalOpen(false)} className={`transition-colors ${isDeployingEngine ? 'text-[#333] cursor-not-allowed' : 'text-slate-400 hover:text-white'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6">
              {!isDeployingEngine ? (
                <>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">How many targets do you want to extract? (Max 10)</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="10" 
                    value={targetCount}
                    onChange={(e) => setTargetCount(Math.min(10, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="w-full bg-[#0D0D0D] border border-[#333] text-white rounded-lg p-3 outline-none focus:border-[#14a800] mb-6 font-mono text-lg"
                  />

                  <div className="bg-[#0D0D0D] border border-[#333] rounded-xl p-4 mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-slate-400 text-sm">Cost per target:</span>
                      <span className="text-slate-300 font-mono text-sm">100 Credits</span>
                    </div>
                    <div className="flex justify-between items-center border-t border-[#333] pt-2 mt-2">
                      <span className="text-white font-bold">Total Cost:</span>
                      <span className="text-amber-400 font-mono font-bold">{targetCount * 100} Credits</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-[#0D0D0D] border border-[#333] rounded-xl p-6 mb-6 text-center">
                  <div className="w-12 h-12 border-4 border-[#333] border-t-[#14a800] rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-[#14a800] font-mono text-xs uppercase tracking-widest">{deployStatusText}</p>
                  <p className="text-slate-500 text-[10px] mt-2">Bypassing firewalls via distributed browser nodes...</p>
                </div>
              )}

              <button 
                onClick={handleConfirmDeployment}
                disabled={isDeployingEngine}
                className={`w-full py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 ${
                  isDeployingEngine 
                  ? 'bg-[#333] text-slate-500 cursor-not-allowed' 
                  : 'bg-[#14a800] hover:bg-[#118c00] text-white shadow-[0_0_15px_rgba(20,168,0,0.2)]'
                }`}
              >
                {isDeployingEngine ? 'Deployment in progress...' : 'Confirm & Deploy'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}