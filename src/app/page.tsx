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
  PythonTerminal,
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
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden relative">
      <GlobalStyles />
      <PurchaseNotification />

      {/* 🚀 NAVIGATION (Clean SaaS Look - Apify Style) */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-10">
            <Link href="/" className="text-2xl font-extrabold tracking-tight text-slate-900">
              Teviq.
            </Link>
            <div className="hidden md:flex gap-8 text-sm font-semibold text-slate-600">
              <Link href="/store" className="hover:text-blue-600 transition-colors">Store</Link>
              <Link href="#platform" className="hover:text-blue-600 transition-colors">Platform</Link>
              <Link href="#infrastructure" className="hover:text-blue-600 transition-colors">Infrastructure</Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <Link href="/dashboard" className="text-sm font-bold bg-[#14a800] text-white rounded-lg px-6 py-2.5 hover:bg-[#118c00] shadow-sm transition-all">
                Go to Workspace
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors hidden sm:block">Log in</Link>
                <Link href="/login" className="text-sm font-bold bg-[#2563eb] text-white rounded-lg px-6 py-2.5 hover:bg-[#1d4ed8] shadow-sm transition-all">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* 🚀 HERO SECTION (Apify Vibe - Sleek, Left Aligned, Large Fonts) */}
      <section className="relative w-full max-w-7xl mx-auto px-6 pt-32 pb-20 md:pt-48 md:pb-32">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 flex flex-col items-start text-left relative z-10">
            <div className="mb-6">
              <LiveCounterBadge />
            </div>
            
            <h1 className="text-5xl md:text-[5.5rem] font-extrabold tracking-tight leading-[1.05] text-slate-900 mb-6">
              The full-stack <br/>
              <span className="text-[#2563eb]">AI automation</span> platform.
            </h1>
            
            <p className="text-xl text-slate-500 max-w-xl leading-relaxed mb-10 font-medium">
              Deploy enterprise-grade AI agents, scrape dynamic data, and bypass complex bot protections without managing your own infrastructure.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link href="/store" className="bg-[#2563eb] text-white text-center font-bold text-base px-8 py-4 rounded-xl hover:bg-[#1d4ed8] shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-0.5">
                Explore AI Agents
              </Link>
              {!isLoggedIn && (
                <Link href="/login" className="bg-white text-slate-700 text-center font-bold text-base px-8 py-4 rounded-xl border border-slate-300 hover:bg-slate-50 hover:text-slate-900 shadow-sm transition-all">
                  Start for free
                </Link>
              )}
            </div>
          </div>

          {/* Right Side Graphic from your components */}
          <div className="lg:col-span-5 relative w-full h-[400px] md:h-[500px] flex justify-center items-center">
            <HeroAnimations />
          </div>
        </div>
      </section>

      {/* 🚀 TRUST / MARQUEE SECTION */}
      <div className="border-y border-slate-100 bg-slate-50 py-10 overflow-hidden">
        <p className="text-center text-xs font-bold text-slate-400 mb-8 uppercase tracking-widest">Powering Next-Gen Automations Worldwide</p>
        <MarqueeStrip />
      </div>

      {/* 🚀 PLATFORM OVERVIEW (Apify's "What you can do" Bento Box style) */}
      <section id="platform" className="py-32 max-w-7xl mx-auto px-6">
        <div className="mb-16 md:w-2/3">
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">Everything you need to automate the web.</h2>
          <p className="text-xl text-slate-500">Teviq handles the heavy lifting—from proxy rotation to AI payload generation—so you can focus on scaling your business.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 group">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">Deploy AI Agents</h3>
            <p className="text-slate-600 leading-relaxed">Instantly launch specialized nodes like the Upwork Sniper. Let AI handle complex data extraction, filtering, and highly-personalized outreach.</p>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:purple-200 transition-all duration-300 group">
            <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">Cloud Execution</h3>
            <p className="text-slate-600 leading-relaxed">Run workflows 24/7 on our scalable infrastructure. Trigger jobs via API, schedule them with cron, and receive clean JSON data via webhooks.</p>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:emerald-200 transition-all duration-300 group">
            <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">Anti-Bot Bypass</h3>
            <p className="text-slate-600 leading-relaxed">Built-in smart proxy rotation, browser fingerprint spoofing, and automated CAPTCHA solving. Access the data you need without blocks.</p>
          </div>
        </div>
      </section>

      {/* 🚀 STORE PREVIEW SECTION (Apify's "Ready-to-use" Grid) */}
      <section className="py-32 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div className="max-w-2xl">
              <h2 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-4">Ready-to-use AI Agents.</h2>
              <p className="text-xl text-slate-500">Don't reinvent the wheel. Browse our store of pre-built automation nodes and deploy them in one click.</p>
            </div>
            <Link href="/store" className="shrink-0 bg-white border border-slate-300 text-slate-900 font-bold px-6 py-3 rounded-lg hover:bg-slate-100 transition-colors">
              View all Agents
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Store Item 1 - Upwork Sniper */}
            <Link href="/store/upwork-sniper" className="bg-white border border-slate-200 p-6 rounded-2xl hover:shadow-lg hover:border-[#14a800]/50 transition-all group">
              <div className="w-12 h-12 bg-[#14a800] rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4 group-hover:scale-105 transition-transform">UP</div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">Upwork AI Sniper</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mb-4">Automate your freelancing. Scrapes fresh jobs, filters scams, and writes personalized proposals.</p>
              <div className="text-xs font-semibold text-blue-600 group-hover:underline">View Agent →</div>
            </Link>

            {/* Dummy Store Item 2 */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl opacity-70 cursor-not-allowed">
              <div className="w-12 h-12 bg-[#0a66c2] rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4">IN</div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">LinkedIn Lead Gen</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mb-4">Extract B2B leads, emails, and profiles securely. (Coming Soon)</p>
              <div className="text-xs font-semibold text-slate-400">In Development</div>
            </div>

            {/* Dummy Store Item 3 */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl opacity-70 cursor-not-allowed">
              <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4">X</div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">X (Twitter) Monitor</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mb-4">Real-time keyword monitoring and sentiment analysis via AI. (Coming Soon)</p>
              <div className="text-xs font-semibold text-slate-400">In Development</div>
            </div>

            {/* Dummy Store Item 4 */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl opacity-70 cursor-not-allowed">
              <div className="w-12 h-12 bg-rose-500 rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4">@</div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">Smart Mail Verifier</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mb-4">Clean your email lists and remove bounced addresses automatically. (Coming Soon)</p>
              <div className="text-xs font-semibold text-slate-400">In Development</div>
            </div>
          </div>
        </div>
      </section>

      {/* 🚀 TERMINAL SECTION (Apify's Developer Section) */}
      <section id="infrastructure" className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <h2 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-6">Developer-grade power.<br/>Zero code required.</h2>
            <p className="text-xl text-slate-500 leading-relaxed mb-8">
              Under the hood, Teviq powers massive automated networks using standard protocols. We took that raw engineering power and wrapped it in a beautiful, 1-click execution interface for you.
            </p>
            <ul className="space-y-4 text-base text-slate-700 font-medium mb-10">
              <li className="flex items-center gap-3"><svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg> Deliver data in JSON or CSV</li>
              <li className="flex items-center gap-3"><svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg> Seamless API integration</li>
              <li className="flex items-center gap-3"><svg className="w-5 h-5 text-[#2563eb]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg> Built for endless scalability</li>
            </ul>
            <Link href="/store" className="inline-block bg-slate-100 text-slate-900 border border-slate-300 rounded-xl font-bold text-base px-8 py-4 hover:bg-slate-200 transition-all">
              See how it works
            </Link>
          </div>
          <div className="w-full shadow-2xl rounded-2xl overflow-hidden border border-slate-800">
            <PythonTerminal />
          </div>
        </div>
      </section>

      {/* 🚀 ROI CALCULATOR (Styled sleekly) */}
      <section className="py-32 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-extrabold tracking-tight mb-4">Calculate your efficiency.</h2>
          <p className="text-xl text-slate-400 mb-12">See how much time and money Teviq saves your business.</p>
          
          <div className="bg-slate-800 border border-slate-700 rounded-3xl p-8 md:p-12 shadow-2xl text-left">
            <label className="block text-sm font-semibold text-slate-300 mb-6 uppercase tracking-wider">
              Manual hours spent per week: <span className="text-white text-2xl font-bold ml-2">{hoursSaved} hrs</span>
            </label>
            <input 
              type="range" min="1" max="100" value={hoursSaved} 
              onChange={(e) => setHoursSaved(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer mb-12 accent-[#2563eb]"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-700 pt-8">
              <div>
                <p className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Annual Time Recovered</p>
                <div className="text-5xl font-bold text-white">{(hoursSaved * 52).toLocaleString()} <span className="text-2xl text-slate-500 font-medium">hours</span></div>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Capital Retained <span className="text-xs normal-case">(at $50/hr)</span></p>
                <div className="text-5xl font-bold text-emerald-400">${(hoursSaved * 52 * 50).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🚀 BOTTOM CTA */}
      <section className="py-32 bg-white text-center">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-8">Ready to scale your operations?</h2>
          <Link href="/login" className="inline-block bg-[#2563eb] text-white font-bold text-lg px-10 py-5 rounded-2xl hover:bg-[#1d4ed8] shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-1">
            Start automating for free
          </Link>
          <p className="mt-6 text-slate-500 font-medium">No credit card required • Instant access</p>
        </div>
      </section>

      {/* 🚀 FOOTER (Clean SaaS) */}
      <footer className="bg-slate-50 py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <div className="text-2xl font-extrabold tracking-tight text-slate-900 mb-4">Teviq.</div>
            <p className="text-slate-500 text-sm max-w-sm font-medium leading-relaxed">
              The modern infrastructure for automation, custom scripts, and intelligent AI bots.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-6 text-sm text-slate-900 uppercase tracking-wider">Product</h4>
            <ul className="space-y-4 text-sm font-medium text-slate-500">
              <li><Link href="/store" className="hover:text-[#2563eb] transition-colors">App Store</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#2563eb] transition-colors">Workspace</Link></li>
              <li><Link href="/login" className="hover:text-[#2563eb] transition-colors">Sign In</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6 text-sm text-slate-900 uppercase tracking-wider">Legal</h4>
            <ul className="space-y-4 text-sm font-medium text-slate-500">
              <li><Link href="/privacy" className="hover:text-[#2563eb] transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#2563eb] transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium text-slate-400">
          <span>© {new Date().getFullYear()} Teviq Inc. All rights reserved.</span>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]"></span>
            <span>All systems operational</span>
          </div>
        </div>
      </footer>
    </div>
  )
}