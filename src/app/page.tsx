'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase'

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [activeTab, setActiveTab] = useState('javascript')
  const supabase = createClient()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) setIsLoggedIn(true)
    }
    checkUser()
  }, [])

  return (
    <div className="min-h-screen bg-white text-[#111111] font-sans selection:bg-blue-100 selection:text-blue-900">
      
      {/* ==========================================
          1. ENTERPRISE NAVIGATION
      ========================================== */}
      <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 h-[72px] flex items-center justify-between">
          <div className="flex items-center gap-12">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 flex flex-wrap gap-0.5">
                <div className="w-[15px] h-[15px] bg-[#14a800] rounded-tl-lg"></div>
                <div className="w-[15px] h-[15px] bg-blue-600 rounded-tr-lg"></div>
                <div className="w-[15px] h-[15px] bg-amber-500 rounded-bl-lg"></div>
                <div className="w-[15px] h-[15px] bg-slate-900 rounded-br-lg"></div>
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-gray-900 ml-1">Teviq.</span>
            </Link>
            
            <div className="hidden lg:flex items-center gap-8 text-[15px] font-medium text-gray-600">
              <Link href="/store" className="hover:text-gray-900 transition-colors">Store</Link>
              <Link href="#platform" className="hover:text-gray-900 transition-colors">Platform</Link>
              <Link href="#infrastructure" className="hover:text-gray-900 transition-colors">Infrastructure</Link>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            {isLoggedIn ? (
              <Link href="/dashboard" className="bg-[#111111] hover:bg-black text-white text-[15px] font-semibold px-6 py-2.5 rounded-lg transition-colors shadow-sm">
                Workspace
              </Link>
            ) : (
              <Link href="/login" className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[15px] font-semibold px-6 py-2.5 rounded-lg transition-colors shadow-sm">
                Get Started
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main>
        {/* ==========================================
            2. HERO SECTION 
        ========================================== */}
        <section className="pt-24 pb-24 px-6 text-center max-w-[1400px] mx-auto">
          
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-blue-200 bg-blue-50/50 text-blue-700 text-sm font-medium mb-12">
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Live</span>
            Upwork Sniper v2.0 Engine is now active →
          </div>

          <h1 className="text-[3.5rem] md:text-[5rem] font-extrabold tracking-tight text-gray-900 leading-[1.05] mb-6">
            The intelligent <br/>
            <span className="text-[#2563eb]">automation workspace.</span>
          </h1>
          
          <p className="text-xl text-gray-500 max-w-3xl mx-auto leading-relaxed mb-12 font-normal">
            Deploy specialized AI agents for client acquisition, lead generation, and targeted data extraction. Run complex Python workflows in the cloud without managing servers.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-2xl mx-auto mb-24">
            <Link href="/store" className="h-14 px-8 flex items-center justify-center bg-[#111111] hover:bg-black text-white text-lg font-semibold rounded-lg shrink-0 transition-colors w-full sm:w-auto shadow-sm">
              Explore Agents
            </Link>
            {!isLoggedIn && (
               <Link href="/login" className="h-14 px-8 flex items-center justify-center bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 text-lg font-semibold rounded-lg shrink-0 transition-colors w-full sm:w-auto shadow-sm">
                 Create free account
               </Link>
            )}
          </div>

          {/* Realistic Store Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left max-w-6xl mx-auto">
            
            {/* Real App: Upwork Sniper */}
            <Link href="/store/upwork-sniper" className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all group bg-white cursor-pointer block">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-lg bg-[#14a800] flex items-center justify-center text-white font-bold text-lg">UP</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-[17px]">Upwork AI Sniper</h3>
                  <p className="text-xs text-gray-500 font-mono">teviq/upwork-sniper</p>
                </div>
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-6 line-clamp-2">
                Automate freelance acquisition. Scrapes fresh jobs, filters scams, and writes hyper-personalized proposals instantly.
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-4 border-t border-gray-100">
                <span className="flex items-center gap-1.5"><div className="w-4 h-4 rounded-full bg-slate-900 flex items-center justify-center text-white text-[8px] font-bold">T</div> Teviq Core</span>
                <span className="text-[#14a800] font-semibold bg-[#14a800]/10 px-2 py-1 rounded">Active</span>
              </div>
            </Link>

            {/* In Dev: LinkedIn */}
            <div className="border border-gray-200 rounded-xl p-6 transition-all group bg-gray-50 opacity-80 cursor-not-allowed">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-lg bg-[#0a66c2] flex items-center justify-center text-white font-bold text-lg">IN</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-[17px]">LinkedIn Lead Gen</h3>
                  <p className="text-xs text-gray-500 font-mono">teviq/linkedin-scraper</p>
                </div>
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-6 line-clamp-2">
                Extract B2B leads, emails, and profiles securely. Feed data directly into your sales pipelines.
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-4 border-t border-gray-200">
                <span className="flex items-center gap-1.5"><div className="w-4 h-4 rounded-full bg-slate-900 flex items-center justify-center text-white text-[8px] font-bold">T</div> Teviq Core</span>
                <span className="text-amber-600 font-semibold">In Development</span>
              </div>
            </div>

            {/* In Dev: Email Engine */}
            <div className="border border-gray-200 rounded-xl p-6 transition-all group bg-gray-50 opacity-80 cursor-not-allowed">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-lg bg-rose-500 flex items-center justify-center text-white font-bold text-lg">@</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-[17px]">Cold Email Engine</h3>
                  <p className="text-xs text-gray-500 font-mono">teviq/cold-outreach</p>
                </div>
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-6 line-clamp-2">
                Verify emails and automate personalized outreach campaigns using AI language models.
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-4 border-t border-gray-200">
                <span className="flex items-center gap-1.5"><div className="w-4 h-4 rounded-full bg-slate-900 flex items-center justify-center text-white text-[8px] font-bold">T</div> Teviq Core</span>
                <span className="text-amber-600 font-semibold">In Development</span>
              </div>
            </div>

          </div>
        </section>

        {/* ==========================================
            3. REALISTIC BENTO BOX FEATURES
        ========================================== */}
        <section id="platform" className="py-24 bg-gray-50 border-t border-gray-200">
          <div className="max-w-[1200px] mx-auto px-6">
            <h2 className="text-4xl md:text-[2.75rem] font-medium text-center text-gray-900 mb-16 tracking-tight">
              Powerful logic, simplified.
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              
              {/* Box 1 */}
              <div className="p-8 border-b md:border-b-0 md:border-r border-gray-200">
                <div className="h-40 flex items-center justify-center mb-6 relative">
                  <div className="bg-white border border-gray-200 shadow-sm py-3 px-5 rounded-lg flex items-center gap-3 z-10 text-sm font-bold text-gray-800">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span> Deploy Agent
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Pre-built Automations</h3>
                <p className="text-[15px] text-gray-600 leading-relaxed mb-4">
                  Deploy complex Python scrapers and logic flows instantly from your dashboard. No coding or server configuration required.
                </p>
              </div>

              {/* Box 2 */}
              <div className="p-8 border-b md:border-b-0 md:border-r border-gray-200">
                <div className="h-40 flex flex-col items-center justify-center mb-6">
                  <div className="bg-slate-900 shadow-sm py-2 px-4 rounded-lg font-mono text-xs text-blue-400 mb-4 border border-slate-700">
                    Routing to GPT-4o...
                  </div>
                  <div className="flex gap-2">
                    <div className="px-3 py-1 border border-gray-200 rounded text-xs font-semibold text-gray-600">Context</div>
                    <div className="px-3 py-1 border border-gray-200 rounded text-xs font-semibold text-gray-600">Filters</div>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">AI Payload Routing</h3>
                <p className="text-[15px] text-gray-600 leading-relaxed mb-4">
                  Data is automatically parsed through intelligent models to remove noise, structure JSON, and generate personalized outputs.
                </p>
              </div>

              {/* Box 3 */}
              <div className="p-8">
                <div className="h-40 flex items-center justify-center mb-6">
                  <div className="bg-blue-50 border border-blue-200 text-blue-700 py-3 px-5 rounded-lg text-sm font-bold flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg> Telegram Push
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Real-time Delivery</h3>
                <p className="text-[15px] text-gray-600 leading-relaxed mb-4">
                  Connect your endpoints. Receive instant alerts via Telegram bots or push data straight to your private databases.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* ==========================================
            4. CODE EDITOR SECTION (Teviq Reality)
        ========================================== */}
        <section id="infrastructure" className="bg-white border-t border-gray-200 py-24">
          <div className="max-w-[1200px] mx-auto px-6">
            <h2 className="text-4xl md:text-[2.75rem] font-medium text-center text-gray-900 mb-12 tracking-tight">
              Developer-grade infrastructure
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 items-stretch border border-gray-200 rounded-xl bg-white overflow-hidden shadow-sm">
              <div className="p-12 lg:border-r border-gray-200 flex flex-col justify-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">Seamless API Access</h3>
                <p className="text-[16px] text-gray-600 leading-relaxed mb-6">
                  Under the hood, Teviq handles rate limits, proxy rotation, and database scaling. You can access the engine programmatically to trigger targets.
                </p>
                <ul className="space-y-3 text-sm font-medium text-gray-700">
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg> Built on Supabase Edge</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg> Token-based authentication</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg> Real-time Postgres listeners</li>
                </ul>
              </div>
              
              {/* Terminal UI */}
              <div className="bg-[#f8f9fa] h-full flex flex-col">
                <div className="flex items-center gap-4 px-6 py-3 border-b border-gray-200 text-sm font-medium">
                  <button onClick={() => setActiveTab('javascript')} className={`${activeTab === 'javascript' ? 'text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}>JavaScript</button>
                  <button onClick={() => setActiveTab('python')} className={`${activeTab === 'python' ? 'text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}>cURL</button>
                </div>
                <div className="p-6 font-mono text-sm leading-relaxed overflow-x-auto text-gray-800">
                  {activeTab === 'javascript' ? (
                    <pre>
                      <code>
<span className="text-gray-400 select-none">1 </span> <span className="text-purple-600">const</span> response = <span className="text-blue-600">await</span> fetch(<span className="text-green-600">'https://teviq.store/api/deploy-sniper'</span>, {'{'}<br/>
<span className="text-gray-400 select-none">2 </span>   method: <span className="text-green-600">'POST'</span>,<br/>
<span className="text-gray-400 select-none">3 </span>   headers: {'{'}<br/>
<span className="text-gray-400 select-none">4 </span>     <span className="text-green-600">'Content-Type'</span>: <span className="text-green-600">'application/json'</span>,<br/>
<span className="text-gray-400 select-none">5 </span>     <span className="text-green-600">'Authorization'</span>: <span className="text-green-600">'Bearer YOUR_API_KEY'</span><br/>
<span className="text-gray-400 select-none">6 </span>   {'}'},<br/>
<span className="text-gray-400 select-none">7 </span>   body: JSON.stringify({'{'} <span className="text-blue-600">targets</span>: 5 {'}'})<br/>
<span className="text-gray-400 select-none">8 </span> {'}'});<br/>
<span className="text-gray-400 select-none">9 </span><br/>
<span className="text-gray-400 select-none">10</span> <span className="text-purple-600">const</span> data = <span className="text-blue-600">await</span> response.json();<br/>
<span className="text-gray-400 select-none">11</span> console.log(data.message); <span className="text-gray-500">// Successfully pulled 5 targets!</span>
                      </code>
                    </pre>
                  ) : (
                    <pre>
                      <code>
<span className="text-gray-400 select-none">1 </span> curl -X POST https://teviq.store/api/deploy-sniper \<br/>
<span className="text-gray-400 select-none">2 </span>   -H <span className="text-green-600">"Content-Type: application/json"</span> \<br/>
<span className="text-gray-400 select-none">3 </span>   -H <span className="text-green-600">"Authorization: Bearer YOUR_API_KEY"</span> \<br/>
<span className="text-gray-400 select-none">4 </span>   -d <span className="text-green-600">'{"{"}"targets": 5{"}"}'</span>
                      </code>
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            5. STORE & EXPORT DATA (Adapted for Teviq)
        ========================================== */}
        <section className="bg-white border-t border-gray-200">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-16 md:p-32 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-gray-200">
              <h2 className="text-4xl md:text-[2.75rem] font-medium tracking-tight text-gray-900 mb-6">
                Structured JSON payloads
              </h2>
              <p className="text-[16px] text-gray-600 leading-relaxed mb-8">
                Every agent on Teviq strictly enforces output formatting. Data is securely locked in your Supabase instance, ready to be reviewed on the dashboard or accessed directly.
              </p>
            </div>
            
            {/* The Dropdown UI Mockup */}
            <div className="p-16 md:p-32 bg-[#f8f9fa] flex items-center justify-center relative overflow-hidden">
              <div className="bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-gray-200 p-6 w-full max-w-sm relative z-10">
                <div className="mb-4">
                  <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Target Database</p>
                  <div className="border border-gray-200 rounded-lg p-3 flex justify-between items-center bg-gray-50">
                    <span className="font-semibold text-gray-900 text-sm">Upwork Acquired Jobs</span>
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded">Synced</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Data Format</p>
                  <div className="border border-gray-200 rounded-lg bg-white overflow-hidden shadow-sm">
                    <div className="p-3 border-b border-gray-100 flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-700">JSON Object</span>
                    </div>
                    <div className="p-3 bg-gray-50 text-[11px] font-mono text-gray-600 whitespace-pre">
                      {`{
  "client_flags": "🟢 High Budget",
  "opportunity_score": 94,
  "scam_signals": "Clean"
}`}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ==========================================
          6. REALISTIC FOOTER
      ========================================== */}
      <footer className="bg-white border-t border-gray-200 pt-20 pb-12">
        <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-10 lg:gap-16 mb-20">
          
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 flex flex-wrap gap-0.5">
                <div className="w-[15px] h-[15px] bg-[#14a800] rounded-tl-lg"></div>
                <div className="w-[15px] h-[15px] bg-blue-600 rounded-tr-lg"></div>
                <div className="w-[15px] h-[15px] bg-amber-500 rounded-bl-lg"></div>
                <div className="w-[15px] h-[15px] bg-slate-900 rounded-br-lg"></div>
              </div>
            </Link>
            <p className="text-sm text-gray-500 font-medium leading-relaxed">
              Enterprise automation and AI routing workspace. Build, deploy, and scale.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-6 uppercase tracking-wider text-xs">Product</h4>
            <ul className="space-y-4 text-[14px] text-gray-600 font-medium">
              <li><Link href="/store" className="hover:text-gray-900">Agent Store</Link></li>
              <li><Link href="/dashboard" className="hover:text-gray-900">Console Workspace</Link></li>
              <li><Link href="/store/upwork-sniper/pricing" className="hover:text-gray-900">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-6 uppercase tracking-wider text-xs">Support</h4>
            <ul className="space-y-4 text-[14px] text-gray-600 font-medium">
              <li><Link href="#" className="hover:text-gray-900">Help Center</Link></li>
              <li><Link href="#" className="hover:text-gray-900">API Documentation</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-6 uppercase tracking-wider text-xs">Legal</h4>
            <ul className="space-y-4 text-[14px] text-gray-600 font-medium">
              <li><Link href="/terms" className="hover:text-gray-900">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-gray-900">Privacy Policy</Link></li>
            </ul>
          </div>

        </div>

        <div className="max-w-[1400px] mx-auto px-6 pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium text-gray-500">
          <span>© {new Date().getFullYear()} Teviq Inc. All rights reserved.</span>
          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
            <span className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
            <span className="text-xs">Systems Operational</span>
          </div>
        </div>
      </footer>

    </div>
  )
}