'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'

import { 
  GlobalStyles, 
  HeroAnimations, 
  LiveCounterBadge, 
  PurchaseNotification, 
  MarqueeStrip,
  MakeWorkflowAnimation, 
  PythonTerminal
} from '@/components/LandingDecorations'

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const supabase = createClient()
  const [hoursSaved, setHoursSaved] = useState(20)

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) setIsLoggedIn(true)
    }
    checkUser()
  }, [])

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden relative">
      <GlobalStyles />
      <PurchaseNotification />

      {/* ==========================================
          1. NAVIGATION
      ========================================== */}
      <nav className="fixed top-0 w-full z-50 bg-[#FAFAFA]/80 backdrop-blur-lg border-b border-gray-200">
        <div className="max-w-[1300px] mx-auto px-6 h-[70px] flex items-center justify-between">
          <div className="flex items-center gap-10">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-7 h-7 bg-[#14a800] rounded-md flex items-center justify-center text-white font-black text-xs group-hover:rotate-12 transition-transform shadow-md">T.</div>
              <span className="text-2xl font-extrabold tracking-tight text-gray-900">Teviq</span>
            </Link>
            <div className="hidden md:flex gap-8 text-[14px] font-semibold text-gray-500">
              <Link href="/store" className="hover:text-gray-900 transition-colors">App Store</Link>
              <Link href="#infrastructure" className="hover:text-gray-900 transition-colors">Infrastructure</Link>
              <Link href="#workflow" className="hover:text-gray-900 transition-colors">Workflow</Link>
              <Link href="/store/upwork-sniper/pricing" className="hover:text-gray-900 transition-colors">Pricing</Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <Link href="/dashboard" className="text-sm font-bold bg-[#111111] text-white px-6 py-2.5 rounded-lg hover:bg-black shadow-lg transition-all hover:-translate-y-0.5">
                Go to Workspace
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors hidden sm:block">Log in</Link>
                <Link href="/login" className="text-sm font-bold bg-[#2563eb] text-white px-6 py-2.5 rounded-lg hover:bg-[#1d4ed8] shadow-lg shadow-blue-500/30 transition-all hover:-translate-y-0.5">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main>
        {/* ==========================================
            2. HERO SECTION
        ========================================== */}
        <section className="relative w-full max-w-[1300px] mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 flex flex-col items-start text-left relative z-10">
              <div className="mb-6">
                <LiveCounterBadge />
              </div>
              
              <h1 className="text-5xl md:text-[4.5rem] font-extrabold tracking-tight leading-[1.05] text-gray-900 mb-6">
                Enterprise automation. <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">No servers required.</span>
              </h1>
              
              <p className="text-xl text-gray-500 max-w-xl leading-relaxed mb-10 font-medium">
                Teviq is a unified workspace for deploying specialized AI agents. From acquiring freelance clients to B2B lead extraction—run complex Python scraping pipelines directly from your browser.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <Link href="/store" className="bg-[#111111] text-white text-center font-bold text-[15px] px-8 py-4 rounded-xl hover:bg-black shadow-xl transition-all hover:-translate-y-1">
                  Explore App Store
                </Link>
                {!isLoggedIn && (
                  <Link href="/login" className="bg-white text-gray-900 text-center font-bold text-[15px] px-8 py-4 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 shadow-sm transition-all">
                    Initialize Workspace
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 relative w-full h-[400px] md:h-[500px] flex justify-center items-center">
              <HeroAnimations />
            </div>
          </div>
        </section>

        {/* ==========================================
            3. MARQUEE STRIP
        ========================================== */}
        <div className="w-full bg-white border-y border-gray-200 py-6 overflow-hidden">
          <p className="text-center text-[10px] font-black text-gray-400 mb-6 uppercase tracking-widest">Powered by modern web technologies</p>
          <MarqueeStrip />
        </div>

        {/* ==========================================
            4. THE HONEST PLATFORM NARRATIVE
        ========================================== */}
        <section className="py-32 bg-[#FAFAFA]">
          <div className="max-w-[1300px] mx-auto px-6 grid md:grid-cols-2 gap-20 items-center">
            <div>
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-8">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
              </div>
              <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-6">
                Why we built Teviq.
              </h2>
              <p className="text-[17px] text-gray-600 leading-relaxed mb-6 font-medium">
                Running data scrapers and AI agents locally is a nightmare. IPs get banned, APIs change daily, and managing LLM context windows drains resources. 
              </p>
              <p className="text-[17px] text-gray-600 leading-relaxed mb-8 font-medium">
                We handle the dirty work. Teviq manages the proxy rotation, handles the Supabase backend storage, and automatically routes payloads through optimal AI models (like GPT-4o) so you only deal with clean, structured JSON data.
              </p>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-sm font-bold text-gray-900">
                  <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center">✓</span> Cloud-based execution
                </li>
                <li className="flex items-center gap-3 text-sm font-bold text-gray-900">
                  <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center">✓</span> Unrestricted data extraction
                </li>
                <li className="flex items-center gap-3 text-sm font-bold text-gray-900">
                  <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center">✓</span> Bypass human verification
                </li>
              </ul>
            </div>
            
            {/* Real Dashboard Visual */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gray-100 border-b border-gray-200 px-4 py-3 flex items-center gap-2">
                <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                <div className="ml-4 bg-white px-3 py-1 rounded text-[10px] font-mono text-gray-400 border border-gray-200">dashboard.teviq.com</div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                  <div>
                    <h4 className="font-bold text-gray-900">Intelligence Dashboard</h4>
                    <p className="text-xs text-gray-500">Live extraction metrics</p>
                  </div>
                  <div className="bg-[#14a800] text-white text-xs font-bold px-4 py-2 rounded-lg">Deploy Agent</div>
                </div>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg border border-transparent hover:border-gray-100 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded bg-[#14a800]/10 text-[#14a800] flex items-center justify-center font-bold text-xs">UP</div>
                        <div>
                          <div className="text-sm font-bold text-gray-900">Target Acquired: UI/UX</div>
                          <div className="text-[10px] text-gray-500 font-mono">Payload structured • 2 mins ago</div>
                        </div>
                      </div>
                      <div className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">View JSON</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            5. WORKFLOW VISUALIZATION
        ========================================== */}
        <section id="workflow" className="py-32 bg-white border-y border-gray-200">
          <div className="max-w-[1300px] mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1">
              <MakeWorkflowAnimation />
            </div>
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold mb-6 border border-purple-100 uppercase tracking-widest">
                Deterministic Pipeline
              </div>
              <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-6">
                Mathematical execution. <br/> Zero hallucinations.
              </h2>
              <p className="text-[17px] text-gray-600 leading-relaxed mb-8 font-medium">
                Every application on Teviq follows a strict state machine. Data is extracted via proxies, tokenized through our Neural Router to remove noise, and strictly filtered before being pushed to your specific endpoints.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-xl p-5 bg-gray-50">
                  <h4 className="font-bold text-gray-900 text-sm mb-2">1. Extraction</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">Raw HTML and JSON parsed from deep web sources bypassing firewalls.</p>
                </div>
                <div className="border border-gray-200 rounded-xl p-5 bg-gray-50">
                  <h4 className="font-bold text-gray-900 text-sm mb-2">2. AI Parsing</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">LLMs structure the raw data into perfect, predictable JSON arrays.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            6. APP STORE PREVIEW (Multi-product reality)
        ========================================== */}
        <section className="py-32 bg-[#FAFAFA]">
          <div className="max-w-[1300px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
              <div className="max-w-2xl">
                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4">The Agent Store.</h2>
                <p className="text-[17px] text-gray-500 font-medium">Browse our continuously growing repository of automation nodes. Deploy in one click.</p>
              </div>
              <Link href="/store" className="shrink-0 bg-white border border-gray-300 text-gray-900 font-bold px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
                View entire store →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Product 1: The flagship */}
              <Link href="/store/upwork-sniper" className="bg-white border border-gray-200 p-6 rounded-2xl hover:shadow-xl hover:border-[#14a800]/50 transition-all group block">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-[#14a800] rounded-xl flex items-center justify-center text-white font-bold text-xl group-hover:scale-110 transition-transform shadow-md">UP</div>
                  <span className="bg-green-100 text-green-800 text-[10px] font-black px-2 py-1 rounded uppercase tracking-wider">Live</span>
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">Upwork AI Sniper</h3>
                <p className="text-[13px] text-gray-500 line-clamp-3 mb-6 leading-relaxed font-medium">
                  Fully automated proposal engine. Scrapes fresh jobs, filters scams, and writes hyper-personalized psychological cover letters to win clients.
                </p>
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900">Starts at $4/mo</span>
                  <span className="text-[#14a800] text-xs font-bold group-hover:underline">Deploy →</span>
                </div>
              </Link>

              {/* Product 2: In Dev */}
              <div className="bg-white border border-gray-200 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="bg-[#0a66c2] text-white text-xs font-bold px-3 py-1.5 rounded shadow-lg">In Development</span>
                </div>
                <div className="w-12 h-12 bg-[#0a66c2] rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4 opacity-70">IN</div>
                <h3 className="font-bold text-lg text-gray-900 mb-2 opacity-70">LinkedIn Scraper</h3>
                <p className="text-[13px] text-gray-500 line-clamp-3 mb-6 leading-relaxed font-medium opacity-70">
                  Extract thousands of B2B profiles, emails, and company details instantly. Bypass connection limits safely.
                </p>
                <div className="pt-4 border-t border-gray-100">
                  <span className="text-xs font-bold text-gray-400">Coming Q3 2026</span>
                </div>
              </div>

              {/* Product 3: In Dev */}
              <div className="bg-white border border-gray-200 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="bg-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded shadow-lg">In Development</span>
                </div>
                <div className="w-12 h-12 bg-rose-500 rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4 opacity-70">@</div>
                <h3 className="font-bold text-lg text-gray-900 mb-2 opacity-70">Cold Email Engine</h3>
                <p className="text-[13px] text-gray-500 line-clamp-3 mb-6 leading-relaxed font-medium opacity-70">
                  Verify massive email lists, remove bounces, and generate personalized first-lines for cold outreach campaigns.
                </p>
                <div className="pt-4 border-t border-gray-100">
                  <span className="text-xs font-bold text-gray-400">Coming Q4 2026</span>
                </div>
              </div>

              {/* Product 4: In Dev */}
              <div className="bg-white border border-gray-200 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded shadow-lg">In Development</span>
                </div>
                <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4 opacity-70">X</div>
                <h3 className="font-bold text-lg text-gray-900 mb-2 opacity-70">X (Twitter) Monitor</h3>
                <p className="text-[13px] text-gray-500 line-clamp-3 mb-6 leading-relaxed font-medium opacity-70">
                  Real-time sentiment analysis and keyword monitoring. Engage with high-intent leads the second they post.
                </p>
                <div className="pt-4 border-t border-gray-100">
                  <span className="text-xs font-bold text-gray-400">Planning Stage</span>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ==========================================
            7. DEVELOPER INFRASTRUCTURE (Terminal)
        ========================================== */}
        <section id="infrastructure" className="py-32 bg-white border-y border-gray-200">
          <div className="max-w-[1300px] mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-6">
                Developer grade power.<br/>Zero code required.
              </h2>
              <p className="text-[17px] text-gray-600 leading-relaxed mb-8 font-medium">
                You don't need to be an engineer to use Teviq. But if you are, you'll love the backend. Every agent is wrapped in a secure API allowing you to trigger runs and consume structured payloads directly into your own apps.
              </p>
              <ul className="space-y-4 text-[15px] font-bold text-gray-900 mb-10">
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg></div>
                  RESTful API access points
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg></div>
                  Webhook data delivery
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg></div>
                  Supabase database syncing
                </li>
              </ul>
            </div>
            <div className="w-full shadow-2xl rounded-2xl overflow-hidden border border-gray-800">
              <PythonTerminal />
            </div>
          </div>
        </section>

        {/* ==========================================
            8. ROI CALCULATOR
        ========================================== */}
        <section className="py-32 bg-[#0f172a] text-white">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Calculate your efficiency.</h2>
            <p className="text-lg text-slate-400 mb-16 font-medium">Move the slider to see how much capital you retain by automating manual workflows.</p>
            
            <div className="bg-[#1e293b] border border-slate-700 rounded-3xl p-8 md:p-14 shadow-2xl text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-[80px] opacity-20"></div>

              <label className="block text-sm font-bold text-slate-300 mb-8 uppercase tracking-widest">
                Manual hours spent per week: <span className="text-white text-3xl font-black ml-4">{hoursSaved} <span className="text-lg">hrs</span></span>
              </label>
              
              <input 
                type="range" min="1" max="100" value={hoursSaved} 
                onChange={(e) => setHoursSaved(parseInt(e.target.value))}
                className="w-full h-3 bg-slate-800 rounded-full appearance-none cursor-pointer mb-16 accent-blue-500 shadow-inner"
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-slate-700 pt-10">
                <div>
                  <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-widest">Annual Time Recovered</p>
                  <div className="text-5xl font-black text-white">{(hoursSaved * 52).toLocaleString()} <span className="text-2xl text-slate-500 font-medium">hours</span></div>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-widest">Capital Retained <span className="normal-case text-slate-500">(at $50/hr)</span></p>
                  <div className="text-5xl font-black text-[#14a800]">${(hoursSaved * 52 * 50).toLocaleString()}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ==========================================
          9. COMPREHENSIVE FOOTER
      ========================================== */}
      <footer className="bg-white pt-24 pb-12">
        <div className="max-w-[1300px] mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-gray-200 pb-16">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="w-6 h-6 bg-[#14a800] rounded-sm flex items-center justify-center text-white font-bold text-[10px]">T.</div>
              <span className="text-xl font-extrabold tracking-tight text-gray-900">Teviq Inc.</span>
            </Link>
            <p className="text-gray-500 text-[15px] max-w-sm font-medium leading-relaxed mb-6">
              The deterministic infrastructure for enterprise automation, dynamic web extraction, and intelligent AI payload routing.
            </p>
            <div className="flex items-center gap-4 text-gray-400">
              {/* Social Icons Placeholder */}
              <div className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:text-gray-900 cursor-pointer transition-colors">X</div>
              <div className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:text-gray-900 cursor-pointer transition-colors">in</div>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 mb-6 text-sm uppercase tracking-widest">Platform</h4>
            <ul className="space-y-4 text-[15px] font-medium text-gray-500">
              <li><Link href="/store" className="hover:text-blue-600 transition-colors">App Store</Link></li>
              <li><Link href="/store/upwork-sniper" className="hover:text-blue-600 transition-colors">Upwork Sniper</Link></li>
              <li><Link href="/store/upwork-sniper/pricing" className="hover:text-blue-600 transition-colors">Pricing</Link></li>
              <li><Link href="/dashboard" className="hover:text-blue-600 transition-colors">Console Workspace</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 mb-6 text-sm uppercase tracking-widest">Legal & Data</h4>
            <ul className="space-y-4 text-[15px] font-medium text-gray-500">
              <li><Link href="/privacy" className="hover:text-blue-600 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-blue-600 transition-colors">Terms of Service</Link></li>
              <li><span className="text-gray-400 cursor-not-allowed">API Documentation</span></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-[1300px] mx-auto px-6 mt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-semibold text-gray-400">
          <span>© {new Date().getFullYear()} Teviq Inc. All rights reserved.</span>
          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
            <span className="w-2.5 h-2.5 bg-[#14a800] rounded-full shadow-[0_0_8px_rgba(20,168,0,0.5)]"></span>
            <span className="text-xs text-gray-600">All systems operational</span>
          </div>
        </div>
      </footer>
    </div>
  )
}