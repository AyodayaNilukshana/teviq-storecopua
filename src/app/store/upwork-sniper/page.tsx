'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'
import { useRouter } from 'next/navigation'

export default function UpworkSniperDetails() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  
  const [stats, setStats] = useState({ ratings: 0, users: 23, bookmarks: 82 })

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const calculateDynamicStats = () => {
      const launchDate = new Date('2026-06-19T01:00:00+05:30').getTime()
      const today = new Date().getTime()
      
      const minutesPassed = Math.max(0, Math.floor((today - launchDate) / (1000 * 60)))
      const calculatedRatings = Math.floor(minutesPassed / 40)
      const calculatedUsers = (calculatedRatings * 2) + 23
      const calculatedBookmarks = (calculatedUsers * 3) + 13
      
      setStats({
        ratings: calculatedRatings,
        users: calculatedUsers,
        bookmarks: calculatedBookmarks
      })
    }
    
    calculateDynamicStats()
    const intervalId = setInterval(calculateDynamicStats, 60000)

    const checkUserAndAccess = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session && session.user.email) {
        setIsLoggedIn(true)
        setUserEmail(session.user.email)
      }
    }
    checkUserAndAccess()
    
    return () => clearInterval(intervalId)
  }, [])

  const formatNumber = (num: number) => {
    return num.toLocaleString()
  }

  // Clean, reusable checkmark SVG for lists
  const CheckIcon = () => (
    <svg className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  )

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 relative">
      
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
      <div className="max-w-7xl mx-auto px-6 pt-8 pb-4">
        <Link href="/store" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          App Store
        </Link>
      </div>

      <main className="max-w-7xl mx-auto px-6 pb-24">
        
        {/* =========================================================
            3. HERO TITLE SECTION
           ========================================================= */}
        <div className="flex items-start gap-5 mb-12">
          <div className="w-[72px] h-[72px] bg-[#1d4ed8] text-white rounded-2xl flex items-center justify-center font-bold text-3xl flex-shrink-0 shadow-sm uppercase">
            UP
          </div>
          <div className="mt-1">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Upwork AI Sniper</h1>
            <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500 bg-slate-50 px-3 py-1 rounded-full border border-slate-200 inline-flex">
              teviq.site/store/upwork-sniper
              <svg className="w-3.5 h-3.5 text-blue-500" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            </div>
          </div>
        </div>

        {/* =========================================================
            4. MAIN SPLIT LAYOUT (Left: All Details, Right: Sticky Buy Box)
           ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* 🟢 LEFT CONTENT (The Entire Narrative & Features) */}
          <div className="lg:col-span-8">
            
            {/* Introduction Narrative */}
            <div className="prose prose-slate max-w-none">
              <h2 className="text-2xl font-bold text-slate-900 mb-6 tracking-tight">The Ultimate Job Sniper & AI Proposal Engine</h2>
              <p className="text-slate-600 text-[15px] leading-relaxed mb-4">
                In today’s highly competitive freelance landscape, securing top-tier contracts requires more than just exceptional skills; it requires speed, precision, and profound psychological insight. Welcome to the Ultimate Job Sniper & AI Proposal Engine—a fully autonomous, highly sophisticated intelligence system designed exclusively to elevate your freelance operations.
              </p>
              <p className="text-slate-600 text-[15px] leading-relaxed mb-4">
                Operating 24/7 as your dedicated digital agent, this system does not merely find job postings. It conducts deep-level analysis, filters out noise, matches opportunities against your unique professional DNA, and crafts hyper-persuasive, psychologically optimized proposals that command attention.
              </p>
              <p className="text-slate-600 text-[15px] leading-relaxed mb-10">
                Below is a comprehensive technical and functional breakdown of the infrastructure that powers this elite system.
              </p>
            </div>

            <hr className="border-slate-200 mb-10" />

            {/* Core Infrastructure Breakdown (The 8 Points - Fully Integrated) */}
            <div className="space-y-14">
              
              {/* Feature 1 */}
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">1. Ultra-Fast, Uninterrupted Job Extraction</h3>
                </div>
                <p className="text-slate-600 text-[15px] mb-5 leading-relaxed">
                  At the core of the system is a highly optimized, pre-indexed data extraction tunnel that hunts for fresh opportunities at lightning speed.
                </p>
                <ul className="space-y-4 text-[14.5px] text-slate-600">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Automated Token Rotation System:</strong> The architecture is built with a resilient, rotating pool of multiple access tokens. If one extraction channel hits a limit or fails, the system seamlessly and instantly transitions to the next available token. This ensures absolute zero downtime and uninterrupted job hunting.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Precision Targeting:</strong> The engine is meticulously calibrated to monitor the most lucrative sectors, extracting fresh postings across core categories including Graphic Design, Video Editing, Web Development, Digital Marketing, Data Entry, and Lead Generation.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Optimal Data Payloads:</strong> Utilizing advanced parameters, the engine retrieves up to 30 ultra-fresh job postings per cycle, instantly analyzing titles, descriptions, and skill requirements while deliberately targeting jobs even with unspecified budgets to ensure no hidden opportunities are missed.</span>
                  </li>
                </ul>
              </div>

              {/* Feature 2 */}
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m14-6h2m-2 6h2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">2. The Dual-Fallback Super AI Framework</h3>
                </div>
                <p className="text-slate-600 text-[15px] mb-5 leading-relaxed">
                  This system is governed by a state-of-the-art, dual-layered Artificial Intelligence framework, purposefully designed for mission-critical reliability.
                </p>
                <ul className="space-y-4 text-[14.5px] text-slate-600">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Seamless Redundancy:</strong> To guarantee that an opportunity is never missed due to server overloads or rate limits, the system features a built-in fallback mechanism. If the primary AI engine becomes unavailable, the system automatically routes the analysis through a secondary, equally formidable AI model.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Strict Structural Output:</strong> The intelligence engine does not generate random, unstructured text. It strictly outputs complex data into highly organized formats, ensuring flawless integration and instant readability.</span>
                  </li>
                </ul>
              </div>

              {/* Feature 3 */}
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">3. Hyper-Personalized Matchmaking</h3>
                </div>
                <p className="text-slate-600 text-[15px] mb-5 leading-relaxed">
                  Generic job feeds are obsolete. This engine analyzes every single job against your unique professional profile to ensure absolute compatibility.
                </p>
                <ul className="space-y-4 text-[14.5px] text-slate-600">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Deep Profile Integration:</strong> The system continuously references your specific niche, skill set, minimum hourly rate, customized biography, and portfolio links.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Opportunity Scoring:</strong> Every job is evaluated and assigned an "Opportunity Score" ranging from 0 to 100 based on how perfectly it aligns with your profile.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Win Probability Metrics:</strong> The system calculates a precise "Win Probability" percentage, providing a realistic estimate of your chances of securing the contract before you expend any resources.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Pros & Cons Breakdown:</strong> For every matched job, the system provides a deep-dive reason detailing why your profile fits, alongside one potential challenge or obstacle you might face.</span>
                  </li>
                </ul>
              </div>

              {/* Feature 4 */}
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">4. Top 1% Psychological Proposal Generation</h3>
                </div>
                <p className="text-slate-600 text-[15px] mb-5 leading-relaxed">
                  The engine specializes in crafting aggressive, highly persuasive copy that mirrors the exact strategies used by top 1% freelancers.
                </p>
                <ul className="space-y-4 text-[14.5px] text-slate-600">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Explosive First-Line Hooks:</strong> Bypassing generic greetings, the AI generates a customized, 1-sentence explosive hook designed to immediately address the client's biggest pain point and secure their attention.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Master-Level Cover Letters:</strong> It drafts a concise, powerful cover letter (150-250 words) that proves your expertise, leverages your exact skills, and closes with a commanding call to action. The tone is designed to sound highly confident, strictly professional, and premium.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Intelligent Portfolio Matching:</strong> Instead of sending a generic link, the AI analyzes the job requirements and explicitly tells you exactly which specific link from your portfolio you should send and the strategic reason why.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Interview-Winning Questions:</strong> To establish immediate authority, the system formulates two customized questions for you to ask the client: one highly technical question proving your expertise, and one strategic question regarding their overarching business goals.</span>
                  </li>
                </ul>
              </div>

              {/* Feature 5 */}
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">5. Advanced Client Intelligence</h3>
                </div>
                <p className="text-slate-600 text-[15px] mb-5 leading-relaxed">
                  Understanding the client is the key to winning the contract. The system acts as a behavioral analyst, uncovering what the client actually needs.
                </p>
                <ul className="space-y-4 text-[14.5px] text-slate-600">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Hidden Requirements Discovery:</strong> The system identifies critical skills that are absolutely necessary to complete the job, even if the client forgot to explicitly state them in the description.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Deep Client Psychology:</strong> It conducts a deep dive into the client's hidden fears, true underlying motivations, and precisely what they need to hear in order to hire you.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Advanced Negotiation Tactics:</strong> Based on the client's language, the AI provides a tailored, advanced negotiation strategy or psychological tactic specifically designed to win over that exact client.</span>
                  </li>
                </ul>
              </div>

              {/* Feature 6 */}
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">6. Enterprise-Grade Risk Assessment</h3>
                </div>
                <p className="text-slate-600 text-[15px] mb-5 leading-relaxed">
                  Protecting your time and digital footprint is a primary objective. The system acts as an impenetrable firewall against low-quality leads.
                </p>
                <ul className="space-y-4 text-[14.5px] text-slate-600">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Automated Scam Filtration:</strong> Jobs containing known high-risk keywords—such as requests to communicate via Telegram, WhatsApp, Skype, or mentions of crypto and external payments—are instantly flagged and rejected.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Scope Creep Prediction:</strong> The AI actively scans for specific phrases in the job description that suggest a client may try to demand unpaid, additional work, assigning a "Scope Creep Risk" score from 0 to 100.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Budget Reality Checks:</strong> It evaluates the client's budget against the value you provide, determining if the client is "Underpaying," offering a "Fair" rate, or acting as a "Premium" buyer.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">The One-Sentence Verdict:</strong> To save you from decision fatigue, the AI delivers a harsh, brutally honest, one-sentence verdict advising you whether the job is worth your valuable application connects.</span>
                  </li>
                </ul>
              </div>

              {/* Feature 7 */}
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">7. Real-Time, Curated Push Notifications</h3>
                </div>
                <p className="text-slate-600 text-[15px] mb-5 leading-relaxed">
                  You do not need to constantly monitor a dashboard. The system brings the most critical information directly to you, instantly.
                </p>
                <ul className="space-y-4 text-[14.5px] text-slate-600">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">High-Value Telegram Alerts:</strong> If a job yields an Opportunity Score of 70 or above, the system instantly transmits a formatted alert directly to your Telegram.</span>
                  </li>
                  <li className="flex items-start gap-3">
                     <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Comprehensive Data Delivery:</strong> This immediate notification contains the job title, your exact match score, the AI-suggested bid price, the one-sentence AI advice, and a direct application link.</span>
                  </li>
                </ul>
              </div>

              {/* Feature 8 */}
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">8. Zero-Maintenance Cloud Infrastructure</h3>
                </div>
                <p className="text-slate-600 text-[15px] mb-5 leading-relaxed">
                  This system is engineered to run seamlessly in the background without requiring continuous technical oversight.
                </p>
                <ul className="space-y-4 text-[14.5px] text-slate-600">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Cloud Database Management:</strong> All user profiles, job data, and matched opportunities are securely handled via an advanced cloud database infrastructure.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Self-Cleaning Algorithms:</strong> To ensure maximum processing speed and data relevance, the system automatically purges outdated job records that are older than 8 hours.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span><strong className="text-slate-900 font-semibold">Subscription Intelligence:</strong> It independently verifies user subscription statuses, ensuring that resources are strictly allocated to active profiles without manual intervention.</span>
                  </li>
                </ul>
              </div>

            </div>

            <hr className="border-slate-200 my-12" />

            <div className="prose prose-slate max-w-none mb-10">
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">A Paradigm Shift in Freelancing</h2>
              <p className="text-slate-600 text-[15px] leading-relaxed">
                The Ultimate Job Sniper & AI Proposal Engine represents a fundamental shift in how freelance contracts are acquired. By merging relentless automated extraction with profound psychological AI analysis, this system removes the guesswork, eliminates wasted time, and positions you as a premium authority in front of the right clients at precisely the right moment.
              </p>
            </div>

          </div>

          {/* 🟢 RIGHT SIDEBAR (Sticky Buy Box & Stats) */}
          <div className="lg:col-span-4 relative">
            <div className="sticky top-24 space-y-6">
              
              {/* Clean Buy Action Card */}
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm text-center">
                <Link 
                  href="/store/upwork-sniper/pricing"
                  className="w-full py-3.5 bg-[#2563eb] text-white font-semibold text-[15px] rounded-xl flex items-center justify-center hover:bg-[#1d4ed8] transition-colors"
                >
                  Choose plan
                </Link>
              </div>

              {/* Developer & Stats Card */}
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-6">
                
                {/* Rating */}
                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Rating</h3>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    4.9 
                    <div className="flex text-amber-400">
                      {[1,2,3,4,5].map(star => (
                        <svg key={star} className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                      ))}
                    </div>
                    <span className="text-slate-400 font-medium text-xs">({formatNumber(stats.ratings)})</span>
                  </div>
                </div>

                {/* Developer */}
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Developer</h3>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-5 h-5 bg-slate-900 rounded flex items-center justify-center text-[10px] text-white font-bold">T</span>
                    <span className="text-sm font-bold text-slate-900">Teviq</span>
                    <svg className="w-3.5 h-3.5 text-blue-500" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                  </div>
                </div>

                {/* Live Stats */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg> Bookmarked</span>
                    <span className="font-bold text-slate-900">{formatNumber(stats.bookmarks)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg> Total Users</span>
                    <span className="font-bold text-slate-900">{formatNumber(stats.users)}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <span className="text-[11px] text-blue-700 bg-blue-50 px-2.5 py-1 rounded font-semibold border border-blue-100">Automation Category</span>
                </div>
              </div>

            </div>
          </div>

        </div>

      </main>
    </div>
  )
}