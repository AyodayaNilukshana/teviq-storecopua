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
              {/* Clean Logo */}
              <div className="w-8 h-8 flex flex-wrap gap-0.5">
                <div className="w-[15px] h-[15px] bg-[#14a800] rounded-tl-lg"></div>
                <div className="w-[15px] h-[15px] bg-blue-600 rounded-tr-lg"></div>
                <div className="w-[15px] h-[15px] bg-amber-500 rounded-bl-lg"></div>
                <div className="w-[15px] h-[15px] bg-purple-600 rounded-br-lg"></div>
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-gray-900 ml-1">Teviq</span>
            </Link>
            
            <div className="hidden lg:flex items-center gap-8 text-[15px] font-medium text-gray-600">
              <Link href="/store" className="hover:text-gray-900 transition-colors flex items-center gap-1">Product <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></Link>
              <Link href="#solutions" className="hover:text-gray-900 transition-colors flex items-center gap-1">Solutions <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></Link>
              <Link href="#developers" className="hover:text-gray-900 transition-colors flex items-center gap-1">Developers <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></Link>
              <Link href="#resources" className="hover:text-gray-900 transition-colors flex items-center gap-1">Resources <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></Link>
              <Link href="/store" className="hover:text-gray-900 transition-colors">Pricing</Link>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <Link href="/contact" className="text-[15px] font-medium text-gray-600 hover:text-gray-900 hidden sm:block">Contact sales</Link>
            {isLoggedIn ? (
              <Link href="/dashboard" className="bg-[#111111] hover:bg-black text-white text-[15px] font-semibold px-6 py-2.5 rounded-lg transition-colors">
                Go to Console
              </Link>
            ) : (
              <Link href="/login" className="bg-[#111111] hover:bg-black text-white text-[15px] font-semibold px-6 py-2.5 rounded-lg transition-colors">
                Go to Console
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main>
        {/* ==========================================
            2. HERO SECTION (Search & Grid)
        ========================================== */}
        <section className="pt-20 pb-24 px-6 text-center max-w-[1400px] mx-auto">
          
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-blue-200 bg-blue-50/50 text-blue-700 text-sm font-medium mb-12 hover:bg-blue-50 transition-colors cursor-pointer">
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">New</span>
            Upwork Sniper v2.0 is live. Agents now work where you do →
          </div>

          <h1 className="text-[4rem] md:text-[5.5rem] font-extrabold tracking-tight text-gray-900 leading-[1.05] mb-6">
            42,397 tools for your AI
          </h1>
          
          <p className="text-xl text-gray-500 max-w-3xl mx-auto leading-relaxed mb-12 font-normal">
            Teviq is the largest marketplace of trusted tools for AI. Get real-time web data, track competitors, generate leads, monitor social media, and integrate your apps and agents.
          </p>

          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 max-w-2xl mx-auto mb-20">
            <div className="relative w-full">
              <input 
                type="text" 
                placeholder="Extract prod|"
                className="w-full h-14 pl-6 pr-4 border border-gray-300 rounded-lg text-lg text-gray-900 focus:outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 shadow-sm"
              />
            </div>
            <button className="h-14 px-8 bg-[#111111] hover:bg-black text-white text-lg font-semibold rounded-lg shrink-0 transition-colors w-full sm:w-auto">
              Find your Agent
            </button>
          </div>

          {/* Store Grid (6 Items) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            
            {/* Card 1 */}
            <Link href="/store/upwork-sniper" className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all group bg-white cursor-pointer block">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#14a800] flex items-center justify-center text-white font-bold">UP</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-[17px]">Upwork AI Sniper</h3>
                  <p className="text-xs text-gray-500 font-mono">teviq/upwork-sniper</p>
                </div>
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-6 line-clamp-2">
                Automate freelance acquisition. Extract fresh jobs, filter scams, and write hyper-personalized proposals to win clients.
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-4 border-t border-gray-100">
                <span className="flex items-center gap-1.5"><div className="w-4 h-4 rounded-full bg-gray-200 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Teviq" alt="Teviq" /></div> TeviqHQ</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg> 4.9 (1,204)</span>
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg> 18.2K</span>
                </div>
              </div>
            </Link>

            {/* Card 2 */}
            <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all group bg-white cursor-pointer">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#0a66c2] flex items-center justify-center text-white font-bold">IN</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-[17px]">LinkedIn Extractor</h3>
                  <p className="text-xs text-gray-500 font-mono">teviq/linkedin-scraper</p>
                </div>
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-6 line-clamp-2">
                Extract data from thousands of LinkedIn profiles and companies. Get emails, roles, experience, and lead data in seconds.
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-4 border-t border-gray-100">
                <span className="flex items-center gap-1.5"><div className="w-4 h-4 rounded-full bg-blue-100 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Compass" alt="Teviq" /></div> Compass</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg> 4.8 (812)</span>
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg> 12K</span>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all group bg-white cursor-pointer">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">IG</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-[17px]">Instagram Scraper</h3>
                  <p className="text-xs text-gray-500 font-mono">teviq/instagram-scraper</p>
                </div>
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-6 line-clamp-2">
                Scrape and download Instagram posts, profiles, places, hashtags, photos, and comments. Get data from Instagram at scale.
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-4 border-t border-gray-100">
                <span className="flex items-center gap-1.5"><div className="w-4 h-4 rounded-full bg-pink-100 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=TeviqHQ" alt="Teviq" /></div> TeviqHQ</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg> 4.7 (480)</span>
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg> 303K</span>
                </div>
              </div>
            </div>

            {/* Additional 3 Cards to make 6 total */}
            <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all group bg-white cursor-pointer">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold">WC</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-[17px]">Website Content Crawler</h3>
                  <p className="text-xs text-gray-500 font-mono">teviq/website-content-crawler</p>
                </div>
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-6 line-clamp-2">
                Crawl websites and extract text content to feed AI models, LLM applications, vector databases, or RAG pipelines.
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-4 border-t border-gray-100">
                <span className="flex items-center gap-1.5"><div className="w-4 h-4 rounded-full bg-orange-100 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Data" alt="Teviq" /></div> TeviqHQ</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg> 4.6 (205)</span>
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg> 134K</span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all group bg-white cursor-pointer">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-lg bg-yellow-400 flex items-center justify-center text-white font-bold">EC</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-[17px]">E-commerce Scraper</h3>
                  <p className="text-xs text-gray-500 font-mono">teviq/e-commerce-scraper</p>
                </div>
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-6 line-clamp-2">
                Scrape data from e-commerce websites. Get product details, prices, reviews, and images from any retail site in minutes.
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-4 border-t border-gray-100">
                <span className="flex items-center gap-1.5"><div className="w-4 h-4 rounded-full bg-yellow-100 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Store" alt="Teviq" /></div> TeviqHQ</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg> 4.5 (44)</span>
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg> 11K</span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all group bg-white cursor-pointer">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center text-white font-bold">FB</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-[17px]">Facebook Posts Scraper</h3>
                  <p className="text-xs text-gray-500 font-mono">teviq/facebook-scraper</p>
                </div>
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed mb-6 line-clamp-2">
                Extract posts, videos, and engagement metrics from Facebook pages. Get text captions, reactions, video URLs, and more.
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-4 border-t border-gray-100">
                <span className="flex items-center gap-1.5"><div className="w-4 h-4 rounded-full bg-blue-100 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=FB" alt="Teviq" /></div> TeviqHQ</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg> 4.6 (185)</span>
                  <span className="flex items-center gap-1"><svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg> 81K</span>
                </div>
              </div>
            </div>

          </div>

          <div className="text-center mt-10">
            <Link href="/store" className="inline-flex items-center gap-2 text-[15px] font-semibold text-gray-900 hover:text-blue-600 transition-colors">
              Browse Teviq Store <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </Link>
          </div>
        </section>

        {/* ==========================================
            3. TRUST & LOGOS SECTION
        ========================================== */}
        <section className="py-20 border-t border-gray-200 text-center px-6">
          <p className="text-gray-500 font-medium mb-10 text-[15px]">Trusted by global technology leaders</p>
          <div className="flex flex-wrap justify-center gap-12 md:gap-20 items-center opacity-60 grayscale">
            {/* Using text representations as placeholder for logos */}
            <span className="text-2xl font-black tracking-tighter">DECATHLON</span>
            <span className="text-2xl font-black tracking-tighter">accenture</span>
            <span className="text-2xl font-black tracking-tighter flex items-center gap-1"><div className="w-4 h-4 border-4 border-current rounded-sm"></div> Square</span>
            <span className="text-2xl font-black tracking-tighter flex items-center gap-2"><div className="w-5 h-5 rounded-full bg-current"></div> OpenTable</span>
            <span className="text-2xl font-black tracking-tighter">SIEMENS</span>
            <span className="text-2xl font-black tracking-tighter">GROUPON</span>
          </div>
        </section>

        {/* ==========================================
            4. BENTO BOX FEATURE SECTION
        ========================================== */}
        <section className="py-24 bg-gray-50 border-t border-gray-200">
          <div className="max-w-[1200px] mx-auto px-6">
            <h2 className="text-4xl md:text-[2.75rem] font-medium text-center text-gray-900 mb-16 tracking-tight">
              Not just a web scraping API
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              
              {/* Box 1 */}
              <div className="p-8 border-b md:border-b-0 md:border-r border-gray-200">
                <div className="h-40 flex items-center justify-center mb-6 relative">
                  {/* Abstract diagram graphic */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-10">
                     <div className="w-48 h-48 border border-gray-900 rounded-full absolute"></div>
                     <div className="w-32 h-32 border border-gray-900 rounded-full absolute"></div>
                  </div>
                  <div className="bg-white border border-gray-200 shadow-sm py-2 px-4 rounded-full flex items-center gap-2 z-10 text-sm font-medium text-gray-700">
                    Scrape data from TikTok <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Marketplace of 42,398 Agents</h3>
                <p className="text-[15px] text-gray-600 leading-relaxed mb-4">
                  Teviq has Agents for scraping websites, automating the web, and feeding AI with web data.
                </p>
                <Link href="/store" className="text-[14px] font-semibold text-gray-900 flex items-center gap-1 hover:underline">
                  Visit Teviq Store →
                </Link>
              </div>

              {/* Box 2 */}
              <div className="p-8 border-b md:border-b-0 md:border-r border-gray-200">
                <div className="h-40 flex flex-col items-center justify-center mb-6">
                  <div className="bg-white border border-gray-200 shadow-sm py-2 px-4 rounded-lg font-mono text-xs text-gray-600 mb-6">
                    $ <span className="text-blue-600">teviq</span> create my-agent
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded bg-green-100 flex items-center justify-center font-bold text-green-700 text-xs">Py</div>
                    <div className="w-8 h-8 rounded bg-yellow-100 flex items-center justify-center font-bold text-yellow-700 text-xs">JS</div>
                    <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center font-bold text-blue-700 text-xs">TS</div>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Build and deploy your own</h3>
                <p className="text-[15px] text-gray-600 leading-relaxed mb-4">
                  Have a new use case? Start building new Agents with our code templates and extensive guides.
                </p>
                <Link href="#" className="text-[14px] font-semibold text-gray-900 flex items-center gap-1 hover:underline">
                  Start building →
                </Link>
              </div>

              {/* Box 3 */}
              <div className="p-8">
                <div className="h-40 flex items-center justify-center mb-6">
                  <div className="bg-white border border-gray-200 shadow-sm py-3 px-6 rounded-lg text-sm font-medium flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg> Request custom solution
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Or we can build it for you</h3>
                <p className="text-[15px] text-gray-600 leading-relaxed mb-4">
                  Rely on our experts to deliver and maintain custom web scraping solutions for you.
                </p>
                <Link href="#" className="text-[14px] font-semibold text-gray-900 flex items-center gap-1 hover:underline">
                  Learn more →
                </Link>
              </div>

            </div>
          </div>
        </section>

        {/* ==========================================
            5. MCP & CODE EDITOR SECTION
        ========================================== */}
        <section className="bg-white border-t border-gray-200">
          
          {/* MCP Banner */}
          <div className="border-b border-gray-200 grid grid-cols-1 md:grid-cols-2">
            <div className="p-16 md:p-24 md:border-r border-gray-200 flex flex-col justify-center">
              <h2 className="text-[2.5rem] font-medium tracking-tight text-gray-900 leading-[1.1] mb-6">
                Take your Agents<br/>beyond the open web
              </h2>
              <p className="text-[16px] text-gray-600 leading-relaxed mb-8">
                MCP connectors securely link Agents to Notion, Slack, GitHub, and more. Read, write, and trigger workflows mid-run, with no credentials shared.
              </p>
              <div>
                <button className="border border-gray-300 rounded-lg px-6 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors">
                  Read the announcement
                </button>
              </div>
            </div>
            <div className="relative p-16 md:p-24 overflow-hidden bg-gray-50 flex items-center justify-center text-center">
               <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>
               <h3 className="text-3xl font-medium tracking-tight text-gray-900 relative z-10">Introducing<br/>MCP connectors</h3>
            </div>
          </div>

          {/* Code Section */}
          <div className="py-24 max-w-[1200px] mx-auto px-6">
            <h2 className="text-4xl md:text-[2.75rem] font-medium text-center text-gray-900 mb-12 tracking-tight">
              Build and deploy reliable scrapers
            </h2>

            {/* Sub-nav pills */}
            <div className="flex flex-wrap justify-center gap-2 mb-16">
              <span className="px-4 py-1.5 rounded-full border border-gray-300 text-sm font-medium text-gray-900 bg-white shadow-sm">Open-source tools</span>
              <span className="px-4 py-1.5 rounded-full text-sm font-medium text-gray-500 hover:text-gray-900 cursor-pointer transition-colors">Proxies</span>
              <span className="px-4 py-1.5 rounded-full text-sm font-medium text-gray-500 hover:text-gray-900 cursor-pointer transition-colors">Unblocking</span>
              <span className="px-4 py-1.5 rounded-full text-sm font-medium text-gray-500 hover:text-gray-900 cursor-pointer transition-colors">Cloud deployment</span>
              <span className="px-4 py-1.5 rounded-full text-sm font-medium text-gray-500 hover:text-gray-900 cursor-pointer transition-colors">Monitoring</span>
              <span className="px-4 py-1.5 rounded-full text-sm font-medium text-gray-500 hover:text-gray-900 cursor-pointer transition-colors">Data processing</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center border border-gray-200 rounded-xl bg-white overflow-hidden shadow-sm">
              <div className="p-12">
                <h3 className="text-3xl font-medium text-gray-900 mb-4 tracking-tight">We love open source</h3>
                <p className="text-[16px] text-gray-600 leading-relaxed mb-0">
                  Teviq works great with both Python and JavaScript, as well as Playwright, Puppeteer, Selenium, Scrapy, and Crawlee - our own web crawling and browser automation library.
                </p>
              </div>
              
              {/* Terminal UI */}
              <div className="bg-[#f8f9fa] border-l border-gray-200 h-full flex flex-col">
                <div className="flex items-center gap-4 px-6 py-3 border-b border-gray-200 text-sm font-medium">
                  <button onClick={() => setActiveTab('javascript')} className={`${activeTab === 'javascript' ? 'text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}>JavaScript</button>
                  <button onClick={() => setActiveTab('python')} className={`${activeTab === 'python' ? 'text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}>Python</button>
                  <div className="ml-auto text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                  </div>
                </div>
                <div className="p-6 font-mono text-sm leading-relaxed overflow-x-auto text-gray-800">
                  {activeTab === 'javascript' ? (
                    <pre>
                      <code>
<span className="text-gray-400 select-none">1 </span> <span className="text-purple-600">import</span> {'{'} PuppeteerCrawler, Dataset {'}'} <span className="text-purple-600">from</span> <span className="text-green-600">"crawlee"</span>;<br/>
<span className="text-gray-400 select-none">2 </span><br/>
<span className="text-gray-400 select-none">3 </span> <span className="text-blue-600">const</span> crawler = <span className="text-blue-600">new</span> PuppeteerCrawler({'{'}<br/>
<span className="text-gray-400 select-none">4 </span>   <span className="text-blue-600">async</span> requestHandler({'{'} request, page, enqueueLinks {'}'}) {'{'}<br/>
<span className="text-gray-400 select-none">5 </span>     <span className="text-blue-600">await</span> Dataset.pushData({'{'}<br/>
<span className="text-gray-400 select-none">6 </span>       url: request.url,<br/>
<span className="text-gray-400 select-none">7 </span>       title: <span className="text-blue-600">await</span> page.title(),<br/>
<span className="text-gray-400 select-none">8 </span>     {'}'});<br/>
<span className="text-gray-400 select-none">9 </span>     <span className="text-blue-600">await</span> enqueueLinks();<br/>
<span className="text-gray-400 select-none">10</span>   {'}'},<br/>
<span className="text-gray-400 select-none">11</span> {'}'});
                      </code>
                    </pre>
                  ) : (
                    <pre>
                      <code>
<span className="text-gray-400 select-none">1 </span> <span className="text-purple-600">from</span> crawlee.puppeteer_crawler <span className="text-purple-600">import</span> PuppeteerCrawler<br/>
<span className="text-gray-400 select-none">2 </span><br/>
<span className="text-gray-400 select-none">3 </span> crawler = PuppeteerCrawler()<br/>
<span className="text-gray-400 select-none">4 </span><br/>
<span className="text-gray-400 select-none">5 </span> <span className="text-purple-600">@crawler.router.default_handler</span><br/>
<span className="text-gray-400 select-none">6 </span> <span className="text-blue-600">async def</span> request_handler(context):<br/>
<span className="text-gray-400 select-none">7 </span>     <span className="text-blue-600">await</span> context.push_data({'{'}<br/>
<span className="text-gray-400 select-none">8 </span>         <span className="text-green-600">'url'</span>: context.request.url,<br/>
<span className="text-gray-400 select-none">9 </span>         <span className="text-green-600">'title'</span>: <span className="text-blue-600">await</span> context.page.title()<br/>
<span className="text-gray-400 select-none">10</span>     {'}'})<br/>
<span className="text-gray-400 select-none">11</span>     <span className="text-blue-600">await</span> context.enqueue_links()
                      </code>
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            6. STORE & EXPORT DATA (Dropdown UI Mockup)
        ========================================== */}
        <section className="bg-white border-t border-gray-200">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-16 md:p-32 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-gray-200">
              <h2 className="text-4xl md:text-[2.75rem] font-medium tracking-tight text-gray-900 mb-6">
                Store and export data
              </h2>
              <p className="text-[16px] text-gray-600 leading-relaxed mb-8">
                Teviq provides scalable storage for files, structured data, and URL queues. You can easily export and integrate scraping results in formats such as JSON, CSV, or Excel.
              </p>
              <div>
                <button className="border border-gray-300 rounded-lg px-6 py-3 text-[15px] font-semibold text-gray-800 hover:bg-gray-50 transition-colors">
                  Learn more
                </button>
              </div>
            </div>
            
            {/* The Dropdown UI Mockup */}
            <div className="p-16 md:p-32 bg-[#f8f9fa] flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-[0.03] text-[10px] font-mono text-justify leading-tight overflow-hidden break-all text-gray-900">
                {"IPHONE 16 15 CHARGER BLOCK CHICAGO PORTLAND NEW YORK AUSTIN PRICE CHANGED 130W ".repeat(200)}
              </div>
              
              <div className="bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-gray-200 p-6 w-full max-w-sm relative z-10">
                <div className="mb-4">
                  <p className="text-xs font-bold text-gray-500 mb-2">Dataset</p>
                  <div className="border border-gray-200 rounded-lg p-3 flex justify-between items-center bg-gray-50">
                    <span className="font-medium text-gray-900 text-sm">Amazon Products</span>
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg> Success</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 font-medium">Results: <strong className="text-gray-900">12,485</strong></p>
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-500 mb-2">Export format</p>
                  <div className="border border-blue-500 rounded-lg bg-white overflow-hidden shadow-[0_0_0_2px_rgba(59,130,246,0.1)]">
                    <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-blue-50/30">
                      <span className="text-sm font-medium text-gray-700">Select format</span>
                      <svg className="w-4 h-4 text-gray-400 transform rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
                    </div>
                    <div className="p-2 space-y-1">
                      <div className="p-2 hover:bg-gray-50 rounded flex items-center gap-3 cursor-pointer">
                        <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-1.5 rounded">CSV</span>
                        <span className="text-sm text-gray-700 font-medium">CSV</span>
                      </div>
                      <div className="p-2 bg-blue-50 rounded flex items-center gap-3 cursor-pointer">
                        <span className="text-[10px] font-bold bg-green-100 text-green-700 px-1.5 rounded">XLS</span>
                        <span className="text-sm text-gray-900 font-medium">Excel</span>
                      </div>
                      <div className="p-2 hover:bg-gray-50 rounded flex items-center gap-3 cursor-pointer">
                        <span className="text-[10px] font-bold bg-orange-100 text-orange-700 px-1.5 rounded">XML</span>
                        <span className="text-sm text-gray-700 font-medium">XML</span>
                      </div>
                      <div className="p-2 hover:bg-gray-50 rounded flex items-center gap-3 cursor-pointer">
                        <span className="text-[10px] font-bold bg-yellow-100 text-yellow-700 px-1.5 rounded">JSON</span>
                        <span className="text-sm text-gray-700 font-medium">JSON</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Integration Logos Strip */}
          <div className="border-t border-gray-200 py-8 px-6 flex flex-wrap justify-center items-center gap-6 md:gap-12 bg-white">
            <span className="flex items-center gap-2 border border-gray-200 rounded-md px-4 py-2 text-sm font-medium text-gray-700 shadow-sm"><div className="w-4 h-4 bg-purple-500 rounded-sm"></div> LlamaIndex</span>
            <span className="flex items-center gap-2 border border-gray-200 rounded-md px-4 py-2 text-sm font-medium text-gray-700 shadow-sm"><div className="w-4 h-4 bg-green-600 rounded-sm"></div> LangChain</span>
            <span className="flex items-center gap-2 border border-gray-200 rounded-md px-4 py-2 text-sm font-medium text-gray-700 shadow-sm"><div className="w-4 h-4 bg-red-500 rounded-sm"></div> Playwright</span>
            <span className="flex items-center gap-2 border border-gray-200 rounded-md px-4 py-2 text-sm font-medium text-gray-700 shadow-sm"><div className="w-4 h-4 bg-teal-500 rounded-sm"></div> Puppeteer</span>
            <span className="flex items-center gap-2 border border-gray-200 rounded-md px-4 py-2 text-sm font-medium text-gray-700 shadow-sm"><div className="w-4 h-4 bg-orange-500 rounded-sm"></div> Cheerio</span>
            <span className="flex items-center gap-2 border border-gray-200 rounded-md px-4 py-2 text-sm font-medium text-gray-700 shadow-sm"><div className="w-4 h-4 bg-green-500 rounded-sm"></div> Selenium</span>
          </div>
        </section>

        {/* ==========================================
            7. LEARN, CODE, CONNECT
        ========================================== */}
        <section className="border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
            
            {/* Learn */}
            <div className="flex flex-col h-full bg-white group cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="h-[250px] flex items-center justify-center p-12 border-b border-gray-200 text-center">
                <h2 className="text-5xl font-medium tracking-tight text-gray-900">Learn.</h2>
              </div>
              <div className="p-10 flex flex-col flex-grow">
                <h3 className="text-2xl font-medium text-gray-900 mb-4 tracking-tight">Automation Academy</h3>
                <p className="text-[15px] text-gray-600 leading-relaxed mb-8 flex-grow">
                  Classes for beginners and experts. Learn about web scraping and automation with our free courses.
                </p>
                <span className="text-[15px] font-semibold text-gray-900 flex items-center gap-1 group-hover:underline">Visit Academy →</span>
              </div>
            </div>

            {/* Code */}
            <div className="flex flex-col h-full bg-white group cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="h-[250px] flex items-center justify-center p-12 border-b border-gray-200 text-center">
                <h2 className="text-5xl font-medium tracking-tight text-gray-900">Code.</h2>
              </div>
              <div className="p-10 flex flex-col flex-grow">
                <h3 className="text-2xl font-medium text-gray-900 mb-4 tracking-tight">Code templates</h3>
                <p className="text-[15px] text-gray-600 leading-relaxed mb-8 flex-grow">
                  JavaScript, TypeScript, and Python templates to quick-start your web scraping projects.
                </p>
                <span className="text-[15px] font-semibold text-gray-900 flex items-center gap-1 group-hover:underline">Get started →</span>
              </div>
            </div>

            {/* Connect */}
            <div className="flex flex-col h-full bg-white group cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="h-[250px] flex items-center justify-center p-12 border-b border-gray-200 text-center relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 border border-dashed border-gray-300 rounded-full absolute animate-[spin_20s_linear_infinite]"></div>
                  <div className="w-48 h-48 border border-dashed border-gray-300 rounded-full absolute animate-[spin_30s_linear_infinite_reverse]"></div>
                </div>
                <h2 className="text-5xl font-medium tracking-tight text-gray-900 relative z-10">Connect.</h2>
              </div>
              <div className="p-10 flex flex-col flex-grow">
                <h3 className="text-2xl font-medium text-gray-900 mb-4 tracking-tight">Discord community</h3>
                <p className="text-[15px] text-gray-600 leading-relaxed mb-8 flex-grow">
                  Get help from the Teviq developer community of more than 15,000 members.
                </p>
                <span className="text-[15px] font-semibold text-gray-900 flex items-center gap-1 group-hover:underline">Join community →</span>
              </div>
            </div>

          </div>
        </section>

        {/* ==========================================
            8. PUBLISH & CTA
        ========================================== */}
        <section className="border-t border-gray-200 bg-white py-32 text-center px-6">
          <h2 className="text-5xl md:text-[3.5rem] font-medium tracking-tight text-gray-900 mb-10">
            Publish Agents. Get paid.
          </h2>
          <div className="flex justify-center gap-4">
            <Link href="/login" className="bg-[#111111] hover:bg-black text-white text-[15px] font-semibold px-8 py-3.5 rounded-lg transition-colors flex items-center gap-2">
              Get started →
            </Link>
            <Link href="/demo" className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 text-[15px] font-semibold px-8 py-3.5 rounded-lg transition-colors">
              Get a demo
            </Link>
          </div>
        </section>

      </main>

      {/* ==========================================
          9. MASSIVE FOOTER
      ========================================== */}
      <footer className="bg-white border-t border-gray-200 pt-20 pb-12">
        <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-2 md:grid-cols-5 gap-10 lg:gap-16 mb-20">
          
          {/* Logo & Socials */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-10">
              <div className="w-8 h-8 flex flex-wrap gap-0.5">
                <div className="w-[15px] h-[15px] bg-[#14a800] rounded-tl-lg"></div>
                <div className="w-[15px] h-[15px] bg-blue-600 rounded-tr-lg"></div>
                <div className="w-[15px] h-[15px] bg-amber-500 rounded-bl-lg"></div>
                <div className="w-[15px] h-[15px] bg-purple-600 rounded-br-lg"></div>
              </div>
            </Link>
            
            <h4 className="font-bold text-gray-900 mb-4">Socials</h4>
            <div className="flex items-center gap-4 mb-10 text-gray-600">
              <svg className="w-5 h-5 cursor-pointer hover:text-gray-900" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              <svg className="w-5 h-5 cursor-pointer hover:text-gray-900" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              <svg className="w-5 h-5 cursor-pointer hover:text-gray-900" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            </div>

            <h4 className="font-bold text-gray-900 mb-4">Security</h4>
            <div className="flex gap-2">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-[10px] text-white font-bold flex items-center justify-center">GDPR</div>
              <div className="w-10 h-10 rounded-full bg-blue-600 text-[10px] text-white font-bold flex items-center justify-center text-center leading-tight">SOC2</div>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h4 className="font-bold text-gray-900 mb-6">Product</h4>
            <ul className="space-y-4 text-[14px] text-gray-600">
              <li><Link href="/store" className="hover:underline">Teviq Store</Link></li>
              <li><Link href="#" className="hover:underline">Integrations</Link></li>
              <li><Link href="#" className="hover:underline">Proxy</Link></li>
              <li><Link href="#" className="hover:underline">MCP</Link></li>
              <li><Link href="#" className="hover:underline flex items-center gap-1">Crawlee ↗</Link></li>
            </ul>
            
            <h4 className="font-bold text-gray-900 mb-6 mt-10">Support</h4>
            <ul className="space-y-4 text-[14px] text-gray-600">
              <li><Link href="#" className="hover:underline flex items-center gap-1">Help & Support ↗</Link></li>
              <li><Link href="#" className="hover:underline">Submit your ideas</Link></li>
              <li><Link href="#" className="hover:underline">Forum</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-6">Developers</h4>
            <ul className="space-y-4 text-[14px] text-gray-600">
              <li><Link href="#" className="hover:underline">Documentation</Link></li>
              <li><Link href="#" className="hover:underline">Code templates</Link></li>
              <li><Link href="#" className="hover:underline">API reference</Link></li>
              <li><Link href="#" className="hover:underline">Get paid on Teviq</Link></li>
            </ul>

            <h4 className="font-bold text-gray-900 mb-6 mt-10">Spotlight</h4>
            <ul className="space-y-4 text-[14px] text-gray-600">
              <li><Link href="#" className="hover:underline">APIs</Link></li>
              <li><Link href="#" className="hover:underline">What is web scraping?</Link></li>
              <li><Link href="#" className="hover:underline">Best web scraping tools</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-6">Consulting</h4>
            <ul className="space-y-4 text-[14px] text-gray-600">
              <li><Link href="#" className="hover:underline">Professional Services</Link></li>
              <li><Link href="#" className="hover:underline">Teviq Partners</Link></li>
            </ul>

            <h4 className="font-bold text-gray-900 mb-6 mt-10">Company</h4>
            <ul className="space-y-4 text-[14px] text-gray-600">
              <li><Link href="#" className="hover:underline">About Teviq</Link></li>
              <li><Link href="#" className="hover:underline">Contact us</Link></li>
              <li><Link href="#" className="hover:underline flex items-center gap-1">Events ↗</Link></li>
              <li><Link href="#" className="hover:underline">Blog</Link></li>
              <li><Link href="#" className="hover:underline flex items-center gap-2">Jobs <span className="bg-gray-800 text-white text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">We're hiring!</span></Link></li>
            </ul>
          </div>

        </div>

        <div className="max-w-[1400px] mx-auto px-6 pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium text-gray-500">
          <span>© {new Date().getFullYear()} Teviq Inc. All rights reserved.</span>
          <div className="flex gap-6">
            <Link href="/terms" className="hover:text-gray-900">Terms & Conditions</Link>
            <Link href="/privacy" className="hover:text-gray-900">Privacy Policy</Link>
          </div>
        </div>
      </footer>

    </div>
  )
}