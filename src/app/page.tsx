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
  PythonTerminal,
  GlobalRadarAnimation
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
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden relative">
      <GlobalStyles />
      <PurchaseNotification />

      {/* 🚀 NAVIGATION (Clean SaaS Look) */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-10">
            <Link href="/" className="text-xl font-bold tracking-tight text-slate-900">
              Teviq.
            </Link>
            <div className="hidden md:flex gap-8 text-sm font-medium text-slate-500">
              <Link href="/store" className="hover:text-slate-900 transition-colors">Store</Link>
              <Link href="#engine" className="hover:text-slate-900 transition-colors">Engine</Link>
              <Link href="#infrastructure" className="hover:text-slate-900 transition-colors">Infrastructure</Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <Link href="/dashboard" className="text-sm font-semibold bg-slate-900 text-white rounded-lg px-5 py-2 hover:bg-slate-800 shadow-sm transition-all">
                Workspace
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors hidden sm:block">Sign in</Link>
                <Link href="/login" className="text-sm font-semibold bg-slate-900 text-white rounded-lg px-5 py-2 hover:bg-slate-800 shadow-sm transition-all">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* 🚀 HERO SECTION (Apify Vibe - Sleek, Sentence Case) */}
      <section className="relative w-full max-w-7xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-32">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 flex flex-col items-start text-left relative z-10">
            <LiveCounterBadge />
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] text-slate-900 mb-6">
              Automate complex work.<br/>
              <span className="text-slate-400">Scale without limits.</span>
            </h1>
            
            <p className="text-lg text-slate-600 max-w-lg leading-relaxed mb-10">
              Deploy enterprise-grade extraction, smart bidding, and outreach nodes directly to the edge without writing a single line of code.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link href="/store" className="bg-slate-900 text-white text-center font-semibold text-sm px-8 py-4 rounded-xl hover:bg-slate-800 shadow-md transition-all hover:-translate-y-0.5">
                Browse App Store
              </Link>
              {!isLoggedIn && (
                <Link href="/login" className="bg-white text-slate-900 text-center font-semibold text-sm px-8 py-4 rounded-xl border border-slate-200 hover:bg-slate-50 shadow-sm transition-all">
                  Book a Demo
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative w-full h-[400px] md:h-[500px] flex justify-center items-center">
            <HeroAnimations />
          </div>
        </div>
      </section>

      <MarqueeStrip />

      {/* 🚀 DASHBOARD PREVIEW (Soft Shadows, Rounded Corners) */}
      <section className="py-24 bg-white border-b border-slate-100 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">Your unified command center.</h2>
            <p className="text-slate-500 mt-4 text-lg">Monitor, deploy, and scale your autonomous operations.</p>
          </div>

          <div className="w-full max-w-5xl mx-auto border border-slate-200 bg-white shadow-2xl rounded-2xl overflow-hidden flex flex-col">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center gap-2">
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
              <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <div className="mx-auto bg-white border border-slate-200 rounded-md text-xs px-24 py-1 text-slate-400 font-mono shadow-sm">app.teviq.com</div>
            </div>
            
            <div className="flex h-[300px] md:h-[450px]">
              <div className="hidden md:block w-64 border-r border-slate-100 p-6 bg-slate-50/50">
                <div className="space-y-4">
                  <div className="h-3 bg-slate-200 rounded w-full"></div>
                  <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-3 bg-blue-100 rounded w-5/6 border-l-2 border-blue-500 pl-2"></div>
                </div>
              </div>
              <div className="flex-1 p-8 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-slate-100 p-6 bg-white rounded-xl shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="font-semibold text-slate-900 mb-1">Upwork Sniper Core</div>
                      <div className="text-sm text-slate-500 mb-4">ID: NDE-8492</div>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden"><div className="bg-blue-500 h-full w-3/4"></div></div>
                  </div>
                  <div className="border border-slate-100 p-6 bg-white rounded-xl shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="font-semibold text-slate-900 mb-1">LinkedIn Extractor</div>
                      <div className="text-sm text-slate-500 mb-4">ID: NDE-1104</div>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden"><div className="bg-amber-400 h-full w-1/4"></div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🚀 ENGINE SECTION (Sleek Logic flow) */}
      <section id="engine" className="py-32 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <MakeWorkflowAnimation />
          </div>
          <div className="order-1 lg:order-2">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold mb-6">Visual Logic</div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-6">Deterministic pipeline execution.</h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-8">
              Every application follows a strict, mathematical state machine. Inputs are received, tokenized through our AI engine, filtered, and pushed safely to your database.
            </p>
            <ul className="space-y-4 text-sm text-slate-700">
              <li className="flex items-center gap-3"><span className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex justify-center items-center font-bold">✓</span> Anti-ban proxy rotation networks</li>
              <li className="flex items-center gap-3"><span className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex justify-center items-center font-bold">✓</span> LLM Context Orchestration</li>
              <li className="flex items-center gap-3"><span className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex justify-center items-center font-bold">✓</span> Clean payload delivery via Webhooks</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 🚀 TERMINAL SECTION */}
      <section className="py-32 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-6">Developer grade power.<br/>Zero code required.</h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-8">
              Under the hood, Teviq powers massive Python and Node.js automation networks. We took that enterprise-grade power and wrapped it in a beautiful, 1-click execution interface.
            </p>
            <Link href="/store" className="inline-block bg-slate-900 text-white rounded-lg font-semibold text-sm px-8 py-4 shadow-md hover:bg-slate-800 transition-all">
              Explore the Store
            </Link>
          </div>
          <div className="w-full shadow-2xl rounded-2xl overflow-hidden">
            <PythonTerminal />
          </div>
        </div>
      </section>

      {/* 🚀 ROI CALCULATOR (Modern Slider) */}
      <section className="py-32 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Calculate your efficiency.</h2>
          <p className="text-lg text-slate-400 mb-12">See how much time and money automation saves your business.</p>
          
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 md:p-12 shadow-xl text-left">
            <label className="block text-sm font-medium text-slate-300 mb-6">
              Manual hours spent per week: <span className="text-white text-xl font-bold ml-2">{hoursSaved} hrs</span>
            </label>
            <input 
              type="range" min="1" max="100" value={hoursSaved} 
              onChange={(e) => setHoursSaved(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer mb-12 accent-blue-500"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-700 pt-8">
              <div>
                <p className="text-sm text-slate-400 mb-2">Annual Time Recovered</p>
                <div className="text-4xl font-bold text-white">{(hoursSaved * 52).toLocaleString()} <span className="text-xl text-slate-500">hours</span></div>
              </div>
              <div>
                <p className="text-sm text-slate-400 mb-2">Capital Retained <span className="text-xs">(at $50/hr)</span></p>
                <div className="text-4xl font-bold text-green-400">${(hoursSaved * 52 * 50).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🚀 FOOTER (Standard SaaS) */}
      <footer className="bg-white py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <div className="text-2xl font-bold tracking-tight text-slate-900 mb-4">Teviq.</div>
            <p className="text-slate-500 text-sm max-w-sm">
              The modern infrastructure for automation, custom scripts, and intelligent bots.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-6 text-sm text-slate-900">Product</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li><Link href="/store" className="hover:text-slate-900">App Store</Link></li>
              <li><Link href="/dashboard" className="hover:text-slate-900">Workspace</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-6 text-sm text-slate-900">Legal</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li><Link href="/privacy" className="hover:text-slate-900">Privacy</Link></li>
              <li><Link href="/terms" className="hover:text-slate-900">Terms</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400">
          <span>© {new Date().getFullYear()} Teviq Inc.</span>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>All systems operational</span>
          </div>
        </div>
      </footer>
    </div>
  )
}