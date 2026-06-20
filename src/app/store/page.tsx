'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'

const CATEGORIES = ['All', 'Social media', 'AI', 'Agents', 'Lead generation', 'E-commerce', 'SEO tools', 'Automation']

export default function AppStore() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [ownedApps, setOwnedApps] = useState<string[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [activeCategory, setActiveCategory] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')

  // Hydration අවුල් නොඑන්න Time එක State එකක තියාගන්නවා
  const [now, setNow] = useState<number | null>(null)

  const supabase = createClient()

  useEffect(() => {
    // සජීවීව වෙලාව අප්ඩේට් වෙනවා
    setNow(Date.now())
    const interval = setInterval(() => setNow(Date.now()), 60000)

    const loadStoreData = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session && session.user.email) {
        setIsLoggedIn(true)
        setUserEmail(session.user.email)
        
        const { data: subs } = await supabase
          .from('user_subscriptions')
          .select('app_id')
          .eq('user_email', session.user.email)
          .eq('status', 'active')

        if (subs) {
          setOwnedApps(subs.map(sub => sub.app_id))
        }
      }

      const { data: storeProducts } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true })
      
      if (storeProducts) {
        setProducts(storeProducts)
      }
      
      setLoading(false)
    }
    
    loadStoreData()

    return () => clearInterval(interval)
  }, [])

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    const productCategory = product.category || 'Automation'
    const matchesCategory = activeCategory === 'All' ? true : productCategory === activeCategory

    return matchesSearch && matchesCategory
  })

  const getColorByIndex = (index: number) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-amber-500', 'bg-purple-500', 'bg-rose-500', 'bg-teal-500', 'bg-slate-800']
    return colors[index % colors.length]
  }

  // 🔥 2026-06-19 01:00 AM ඉඳන් විනාඩි 40න් 40ට හැදෙන ස්මාර්ට් ලොජික් එක
  const getDynamicStats = (index: number) => {
    if (!now) return { ratings: 0, users: 0 }
    
    const launchDate = new Date('2026-06-19T01:00:00+05:30').getTime()
    const minutesPassed = Math.max(0, Math.floor((now - launchDate) / (1000 * 60)))
    
    // Product එකින් එකට ගණන් ටිකක් වෙනස් වෙන්න Index එක පාවිච්චි කරනවා
    const effectiveMinutes = minutesPassed + (index * 55)

    const ratings = Math.floor(effectiveMinutes / 40)
    const users = (ratings * 2) + 23

    return { ratings, users }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 flex flex-col">
      
      {/* =========================================================
          1. CLEAN TOP NAVIGATION BAR
         ========================================================= */}
      <nav className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-extrabold tracking-tight text-slate-900">
              Teviq.
            </Link>
            <div className="hidden md:flex gap-6 text-sm font-semibold text-slate-500">
              <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
              <Link href="/store" className="text-slate-900 transition-colors">Store</Link>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard" className="text-sm font-semibold bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 shadow-sm transition-all">
                  Workspace
                </Link>
                <div className="hidden sm:flex w-9 h-9 rounded-full bg-slate-100 border border-slate-200 items-center justify-center text-xs font-bold text-slate-600 uppercase" title={userEmail || ''}>
                  {userEmail?.substring(0, 2)}
                </div>
              </div>
            ) : (
              <Link href="/login" className="text-sm font-semibold bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 shadow-sm transition-all">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* =========================================================
          2. MAIN STORE CONTENT (Full Width Layout)
         ========================================================= */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-10 md:py-16">
        
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4">App Store</h1>
          <p className="text-slate-500 text-lg">Discover and deploy ready-to-use AI agents and automation nodes.</p>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1 max-w-2xl">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input
              type="text"
              placeholder="Search Applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-slate-300 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-sm bg-white"
            />
          </div>
          <button className="bg-slate-900 text-white font-semibold text-sm px-8 py-3 rounded-xl hover:bg-slate-800 transition-colors shadow-sm">
            Search
          </button>
        </div>

        {/* Categories Pills */}
        <div className="flex flex-wrap gap-2 mb-12">
          {CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors border ${activeCategory === category ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-6 border-b border-slate-200 pb-4">
          <h2 className="text-xl font-bold text-slate-900">Available Systems</h2>
          <span className="text-sm font-semibold text-slate-500">{filteredProducts.length} Results</span>
        </div>

        {/* 🚀 STORE GRID */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm h-[240px]">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-200 animate-pulse flex-shrink-0"></div>
                  <div className="w-full mt-1">
                    <div className="h-4 bg-slate-200 rounded animate-pulse w-3/4 mb-2"></div>
                    <div className="h-3 bg-slate-100 rounded animate-pulse w-1/2"></div>
                  </div>
                </div>
                <div className="space-y-2 mb-auto mt-2">
                  <div className="h-3 bg-slate-100 rounded animate-pulse w-full"></div>
                  <div className="h-3 bg-slate-100 rounded animate-pulse w-full"></div>
                  <div className="h-3 bg-slate-100 rounded animate-pulse w-4/5"></div>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between">
                  <div className="h-4 bg-slate-200 rounded animate-pulse w-1/4"></div>
                  <div className="h-4 bg-slate-200 rounded animate-pulse w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product, index) => {
                const hasApp = ownedApps.includes(product.app_id)
                
                // අලුත් Dynamic Stats ලොජික් එකෙන් ගණන් ගන්නවා
                const stats = getDynamicStats(index)
                
                // Upwork Sniper එකට විතරක් පට්ට Description එකක් දානවා
                const isSniper = product.app_id === 'upwork-sniper'
                const displayDescription = isSniper 
                  ? "Fully automated proposal engine. Bypass AI detectors, filter out scams, and win high-paying clients with hyper-personalized psychological cover letters." 
                  : product.description

                return (
                  <Link key={product.id} href={`/store/${product.app_id}`} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm hover:shadow-lg hover:border-blue-200 transition-all cursor-pointer group h-[240px]">
                    
                    {/* Card Header */}
                    <div className="flex items-start gap-4 mb-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-bold text-xl shadow-inner uppercase ${getColorByIndex(index)}`}>
                        {product.name.substring(0, 2)}
                      </div>
                      <div className="mt-0.5 pr-2">
                        <h3 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1" title={product.name}>
                          {product.name}
                        </h3>
                        <p className="text-[10px] font-mono text-slate-500 truncate mt-1">teviq/{product.app_id}</p>
                      </div>
                    </div>

                    {/* Card Description */}
                    <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-3 flex-1 mt-2">
                      {displayDescription}
                    </p>

                    {/* Card Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                      <div className="flex items-center gap-1.5">
                        {hasApp ? (
                          <span className="bg-green-50 text-green-700 border border-green-200 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Owned</span>
                        ) : (
                          // 🔥 Price එක මෙතනින් වෙනස් කරන්න පුළුවන් (e.g. /mo , /year)
                          <span className="text-base font-bold text-slate-900">
                            ${product.price}
                            <span className="text-xs text-slate-500 font-normal">/mo</span>
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 font-medium">
                        
                        {/* Dynamic Rating */}
                        <div className="flex items-center gap-1" title="Average Rating">
                          <svg className="w-3.5 h-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                          <span>4.9 <span className="text-slate-400">({stats.ratings.toLocaleString()})</span></span>
                        </div>

                        {/* Dynamic Users */}
                        <div className="flex items-center gap-1" title="Total Active Users">
                          <svg className="w-3.5 h-3.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                          <span>{stats.users.toLocaleString()}</span>
                        </div>

                      </div>
                    </div>

                  </Link>
                )
              })
            ) : (
              <div className="col-span-full py-20 text-center bg-white border border-slate-200 rounded-2xl border-dashed">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <p className="text-slate-600 font-medium">No applications found matching your search.</p>
                <button
                  onClick={() => {setSearchQuery(''); setActiveCategory('All')}}
                  className="mt-4 text-blue-600 font-semibold hover:underline"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}