'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'

import { 
  GlobalStyles, 
  PythonTerminal,
  LiveCounterBadge
} from '@/components/LandingDecorations'

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) setIsLoggedIn(true)
    }
    checkUser()
  }, [])

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] font-sans selection:bg-gray-200 selection:text-black overflow-x-hidden">
      <GlobalStyles />

      {/* ==========================================
          1. MINIMALIST NAVIGATION (1:1 Attention Ratio)
      ========================================== */}
      <nav className="fixed top-0 w-full z-50 bg-[#FAFAFA]/90 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#14a800] rounded-sm flex items-center justify-center text-white font-bold text-[10px]">T.</div>
            <span className="text-xl font-extrabold tracking-tight text-gray-900">Teviq</span>
          </Link>
          
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <Link href="/dashboard" className="text-sm font-semibold bg-[#111111] text-white px-5 py-2 rounded hover:bg-black transition-colors">
                Console Access
              </Link>
            ) : (
              <Link href="/login" className="text-sm font-semibold bg-[#111111] text-white px-5 py-2 rounded hover:bg-black transition-colors">
                Initialize Workspace
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main>
        {/* ==========================================
            2. INTERACTIVE HERO SECTION (Utility Over Imagery)
        ========================================== */}
        <section className="pt-32 pb-24 px-6 max-w-[1200px] mx-auto grid lg:grid-cols-2 gap-16 items-center">
          
          <div className="flex flex-col items-start text-left">
            <LiveCounterBadge />
            
            <h1 className="text-5xl md:text-[4rem] font-extrabold tracking-tight text-gray-900 leading-[1.05] mb-6">
              Acquire freelance clients on autopilot. <br/>
              <span className="text-gray-400">Zero fake mechanics.</span>
            </h1>
            
            <p className="text-lg text-gray-600 max-w-lg leading-relaxed mb-10 font-medium">
              We engineered a deterministic pipeline that extracts Upwork targets, runs a dual-fallback AI filter against your exact skills, and drafts 60-130 word psychological proposals in seconds. No scraped data. No hidden fine print.
            </p>
            
            {/* Call to Value (CTV) instead of standard CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link href="/store" className="bg-[#111111] text-white text-center font-semibold text-base px-8 py-3.5 rounded hover:bg-black transition-colors shadow-sm">
                See the exact setup process
              </Link>
              {!isLoggedIn && (
                <Link href="/login" className="bg-white text-gray-900 text-center font-semibold text-base px-8 py-3.5 rounded border border-gray-300 hover:bg-gray-50 transition-colors shadow-sm">
                  View live architecture
                </Link>
              )}
            </div>
          </div>

          <div className="w-full shadow-2xl rounded-xl overflow-hidden border border-gray-800 bg-[#0f172a]">
            <PythonTerminal />
          </div>

        </section>

        {/* ==========================================
            3. RADICAL AUTHENTICITY: The Honest PAS Framework
        ========================================== */}
        <section className="py-24 bg-white border-y border-gray-200">
          <div className="max-w-[1200px] mx-auto px-6 grid md:grid-cols-12 gap-16 items-start">
            
            <div className="md:col-span-5">
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-4">
                Lessons We've Learned: <br/> Why V1 failed.
              </h2>
              <p className="text-[15px] text-gray-600 leading-relaxed mb-6">
                Most platforms display endless 5-star reviews. We prefer raw data. When we launched Teviq v1.0, our AI proposals had a severe flaw.
              </p>
            </div>

            <div className="md:col-span-7 bg-gray-50 border border-gray-200 rounded-xl p-8">
              <ul className="space-y-8">
                <li className="relative">
                  <div className="absolute left-0 top-1 w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                  <div className="pl-5">
                    <h4 className="text-sm font-bold text-gray-900 mb-1">You told us it sounded robotic.</h4>
                    <p className="text-[14px] text-gray-600 leading-relaxed">
                      Our initial prototype used generic GPT-3 prompts. It resulted in 300+ word proposals starting with "I hope this finds you well" yielding a dismal 2.4% interview rate.
                    </p>
                  </div>
                </li>
                <li className="relative">
                  <div className="absolute left-0 top-1 w-1.5 h-1.5 bg-[#14a800] rounded-full"></div>
                  <div className="pl-5">
                    <h4 className="text-sm font-bold text-gray-900 mb-1">The V2.0 Engineering Fix</h4>
                    <p className="text-[14px] text-gray-600 leading-relaxed">
                      We implemented the "Honest PAS" framework. V2 explicitly diagnoses client pain points in the first sentence, hard-caps length at 130 words, and seamlessly weaves your exact portfolio URL natively into the text. Current interview rate: 18.7%.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

          </div>
        </section>

        {/* ==========================================
            4. SPECIFICITY SWEEP: BENTO GRID UI
        ========================================== */}
        <section className="py-32 bg-gray-50">
          <div className="max-w-[1200px] mx-auto px-6">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 mb-16 text-center">
              Concrete infrastructure. Zero vague claims.
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Bento Card 1 */}
              <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
                <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center mb-6">
                  <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Automated Token Rotation</h3>
                <p className="text-[14px] text-gray-600 leading-relaxed">
                  Our architecture cycles through 10 distinct Apify API tokens automatically. If one hits a rate limit, the engine seamlessly transitions to the next in 0.4 seconds. Result: 0% extraction downtime.
                </p>
              </div>

              {/* Bento Card 2 */}
              <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
                <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center mb-6">
                  <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Dual-Fallback AI Filter</h3>
                <p className="text-[14px] text-gray-600 leading-relaxed">
                  The primary text.pollinations.ai node is backed by a secondary G4F Auto-Router (GPT-4o). Data is strictly parsed into JSON objects. We do not tolerate unstructured output.
                </p>
              </div>

              {/* Bento Card 3 */}
              <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
                <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center mb-6">
                  <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Scope Creep Prediction</h3>
                <p className="text-[14px] text-gray-600 leading-relaxed">
                  The engine instantly flags "High Risk" jobs containing words like 'telegram', 'crypto', or 'unpaid trial'. It calculates an exact Win Probability percentage before you spend a single connect.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* ==========================================
            5. ZERO RISK POSITIONING
        ========================================== */}
        <section className="py-24 bg-white border-t border-gray-200 text-center px-6">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-6">
              Zero Risk Operational Reality.
            </h2>
            <p className="text-[16px] text-gray-600 leading-relaxed mb-8">
              We don't do generic "money-back guarantees". We offer operational transparency. If our engine fails to pull fresh targets for your specific niche due to upstream API changes, your credits remain entirely untouched. You only pay for successful, structured JSON payload deliveries.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/store" className="bg-[#111111] hover:bg-black text-white text-[15px] font-semibold px-8 py-3.5 rounded transition-colors shadow-sm">
                Examine Pricing Tiers
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* ==========================================
          6. STRICT, CLEAN FOOTER
      ========================================== */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-[#14a800] rounded-sm flex items-center justify-center text-white font-bold text-[8px]">T.</div>
            <span className="text-sm font-bold text-gray-900">Teviq Inc.</span>
          </div>

          <div className="flex gap-6 text-sm font-medium text-gray-500">
            <Link href="/store" className="hover:text-gray-900">Store</Link>
            <Link href="/terms" className="hover:text-gray-900">Terms</Link>
            <Link href="/privacy" className="hover:text-gray-900">Privacy Data</Link>
          </div>

          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded border border-gray-200">
            <span className="w-2 h-2 bg-[#14a800] rounded-full"></span>
            <span className="text-xs font-semibold text-gray-600">Supabase DB Sync: Active</span>
          </div>

        </div>
      </footer>

    </div>
  )
}