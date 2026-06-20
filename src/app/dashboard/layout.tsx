'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase'
import { usePathname } from 'next/navigation'
import TeviqChat from '@/components/TeviqChat'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false) // 📱 මොබයිල් මෙනු එක Open ද නැද්ද කියා බැලීමට
  const supabase = createClient()
  const pathname = usePathname()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const navLinks = [
    { name: 'My Apps', path: '/dashboard' },
    { name: 'App Store', path: '/store' },
    { name: 'Billing', path: '/dashboard/billing' },
    { name: 'Settings', path: '/dashboard/settings' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row text-black font-sans relative">
      
      {/* 💬 අපේ Custom Live Chat එක */}
      <TeviqChat /> 

      {/* ========================================================= */}
      {/* 📱 1. MOBILE HEADER (ෆෝන් වලින් එන අයට විතරක් පෙනෙන උඩ බාර් එක) */}
      {/* ========================================================= */}
      <header className="w-full bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 md:hidden sticky top-0 z-40">
        <Link href="/" className="text-xl font-extrabold tracking-tight">Teviq.</Link>
        
        {/* Hamburger Button */}
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 text-gray-600 hover:text-black focus:outline-none"
          title="Open Menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </header>

      {/* ========================================================= */}
      {/* 📱 2. MOBILE DRAWER OVERLAY (මොබයිල් මෙනු එක ඇරුණම එන සිස්ටම් එක) */}
      {/* ========================================================= */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* කළු පාට Background Backdrop එක (පිටුපස බොඳ කිරීමට) */}
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>

          {/* ලිස්සලා එන Sidebar එක */}
          <aside className="relative w-4/5 max-w-xs bg-white h-full flex flex-col p-6 shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="flex justify-between items-center pb-6 border-b border-gray-100 mb-6">
              <div>
                <div className="text-xl font-extrabold tracking-tight">Teviq.</div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Workspace</div>
              </div>
              {/* Close (X) බට්න් එක */}
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-gray-400 hover:text-black text-2xl font-bold"
              >
                &times;
              </button>
            </div>

            <nav className="flex-grow space-y-1">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.path}
                  onClick={() => setIsMobileMenuOpen(false)} // ලින්ක් එකක් ක්ලික් කරපු ගමන් මෙනු එක වහනවා
                  className={`block px-4 py-3 text-sm font-bold transition-colors ${
                    pathname === link.path 
                      ? 'bg-gray-100 text-black border-l-4 border-yellow-400' 
                      : 'text-gray-500 hover:bg-gray-50 hover:text-black'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            <div className="pt-4 border-t border-gray-200 flex flex-col gap-2">
              <button 
                onClick={handleSignOut}
                className="w-full text-left px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ========================================================= */}
      {/* 💻 3. DESKTOP SIDEBAR (පරිගණක වලින් එන අයට විතරක් පෙනෙන පැත්තේ බාර් එක) */}
      {/* ========================================================= */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex sticky top-0 h-screen">
        <div className="p-6 border-b border-gray-200">
          <Link href="/" className="text-2xl font-extrabold tracking-tight">Teviq.</Link>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Workspace</div>
        </div>
        
        <nav className="flex-grow p-4 space-y-1">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.path}
              className={`block px-4 py-3 text-sm font-bold transition-colors ${
                pathname === link.path 
                  ? 'bg-gray-100 text-black border-l-4 border-yellow-400' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-black'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200 flex flex-col gap-2">
          <button 
            onClick={handleSignOut}
            className="w-full text-left px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* 🚀 4. MAIN CONTENT AREA (මැද ප්‍රධාන කොටස) */}
      {/* ========================================================= */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>

    </div>
  )
}