'use client'
import { useEffect, useState } from 'react'

export function GlobalStyles() {
  return (
    <style dangerouslySetInnerHTML={{__html: `
      body {
        background-color: #f8fafc;
        background-image: radial-gradient(#e2e8f0 1px, transparent 1px);
        background-size: 24px 24px;
      }
      .animate-fade-up { animation: fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
      @keyframes fadeUp { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
      .data-stream { stroke-dasharray: 6; animation: dataFlow 1s linear infinite; }
      @keyframes dataFlow { to { stroke-dashoffset: -12; } }
      .cursor-blink { animation: blink 1s step-end infinite; }
      @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      @keyframes marquee { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
      .animate-marquee { display: flex; width: 200%; animation: marquee 30s linear infinite; }
    `}} />
  )
}

// ==========================================
// 2. THE REALISTIC ZERO-BASED COUNTER (Pure Typography, No Boxes)
// ==========================================
export function LiveCounterBadge() {
  const [deployCount, setDeployCount] = useState<number | null>(null)

  useEffect(() => {
    const savedCount = localStorage.getItem('teviq_deployments_real')
    let currentCount = savedCount ? parseInt(savedCount) : 0
    setDeployCount(currentCount)
    
    const interval = setInterval(() => {
      currentCount += 1
      setDeployCount(currentCount)
      localStorage.setItem('teviq_deployments_real', currentCount.toString())
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])

  if (deployCount === null) return <div className="h-8 mb-8"></div>

  return (
    // කිසිම කොටුවක් නෑ. ලස්සන අකුරු සහ සිනිඳු ඉරක් (Divider) පමණයි.
    <div className="flex items-center gap-3 mb-8 animate-fade-up">
      <span className="text-2xl md:text-3xl font-black text-slate-900 tabular-nums tracking-tighter">
        {deployCount}
      </span>
      <div className="w-px h-6 bg-slate-300"></div>
      <span className="text-sm font-semibold text-slate-500">
        Active deployments
      </span>
    </div>
  )
}

export function PurchaseNotification() {
  const [notification, setNotification] = useState<{app: string, node: string} | null>(null)

  useEffect(() => {
    const timer = setInterval(() => {
      const apps = ['B2B Lead Extractor', 'Upwork Smart Bidder', 'Data Pipeline']
      const nodes = ['us-east', 'eu-west', 'ap-south']
      setNotification({ app: apps[Math.floor(Math.random() * apps.length)], node: nodes[Math.floor(Math.random() * nodes.length)] })
      setTimeout(() => setNotification(null), 4000) 
    }, 35000)
    return () => clearInterval(timer)
  }, [])

  if (!notification) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fade-up">
      <div className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl p-4 min-w-[280px] shadow-xl flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center font-bold">✓</div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{notification.app}</p>
          <p className="text-xs text-slate-500 mt-0.5">Deployed successfully to {notification.node}</p>
        </div>
      </div>
    </div>
  )
}

export function HeroAnimations() {
  return (
    <div className="relative w-full h-full flex justify-center items-center">
      {/* Sleek Gradient Glows */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-400 rounded-full mix-blend-multiply filter blur-[80px] opacity-20"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-400 rounded-full mix-blend-multiply filter blur-[80px] opacity-20"></div>
      
      {/* Modern Apify-style Data Flow SVG */}
      <svg viewBox="0 0 600 600" className="w-full h-full relative z-10" fill="none">
        {/* Soft rounded paths */}
        <path d="M 100 300 C 200 300, 200 150, 300 150" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
        <path d="M 100 300 C 200 300, 200 450, 300 450" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
        <path d="M 300 150 C 400 150, 400 300, 500 300" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
        <path d="M 300 450 C 400 450, 400 300, 500 300" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />

        {/* Floating Data Particles */}
        <circle r="4" fill="#3b82f6"><animateMotion dur="3s" repeatCount="indefinite" path="M 100 300 C 200 300, 200 150, 300 150" /></circle>
        <circle r="4" fill="#8b5cf6"><animateMotion dur="4s" repeatCount="indefinite" path="M 100 300 C 200 300, 200 450, 300 450" /></circle>

        {/* Nodes */}
        <rect x="80" y="280" width="40" height="40" rx="10" fill="#fff" stroke="#e2e8f0" strokeWidth="2" />
        <rect x="280" y="130" width="40" height="40" rx="10" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
        <rect x="280" y="430" width="40" height="40" rx="10" fill="#fff" stroke="#8b5cf6" strokeWidth="2" />
        <rect x="480" y="280" width="40" height="40" rx="10" fill="#fff" stroke="#e2e8f0" strokeWidth="2" />
      </svg>
    </div>
  )
}

export function MarqueeStrip() {
  return (
    <div className="border-y border-slate-200 bg-white py-4 overflow-hidden z-20 relative">
      <div className="animate-marquee flex gap-12 items-center text-slate-400 font-semibold text-sm">
        <span>Trusted by 2000+ Teams</span> • <span>99.9% Uptime SLA</span> • <span>Bank-grade Encryption</span> • <span>24/7 Support</span> • 
        <span>Trusted by 2000+ Teams</span> • <span>99.9% Uptime SLA</span> • <span>Bank-grade Encryption</span> • <span>24/7 Support</span>
      </div>
    </div>
  )
}

export function MakeWorkflowAnimation() {
  return (
    <div className="relative w-full h-[400px] bg-white border border-slate-200 rounded-2xl p-8 flex items-center justify-center shadow-sm overflow-hidden">
      <svg className="absolute inset-0 w-full h-full z-10" viewBox="0 0 600 400">
        <path d="M 120 200 C 200 200, 200 100, 300 100" fill="none" stroke="#e2e8f0" strokeWidth="3" className="data-stream" />
        <path d="M 120 200 C 200 200, 200 300, 300 300" fill="none" stroke="#e2e8f0" strokeWidth="3" className="data-stream" />
        <path d="M 300 100 C 400 100, 400 200, 480 200" fill="none" stroke="#e2e8f0" strokeWidth="3" className="data-stream" />
        <path d="M 300 300 C 400 300, 400 200, 480 200" fill="none" stroke="#e2e8f0" strokeWidth="3" className="data-stream" />
        
        {/* Modern Rounded Nodes */}
        <rect x="80" y="160" width="80" height="80" rx="16" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
        <text x="120" y="205" fill="#64748b" fontSize="12" fontWeight="600" textAnchor="middle">Data Source</text>
        
        <rect x="260" y="60" width="80" height="80" rx="16" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
        <text x="300" y="105" fill="#0f172a" fontSize="12" fontWeight="600" textAnchor="middle">Teviq Core</text>

        <rect x="260" y="260" width="80" height="80" rx="16" fill="#fff" stroke="#10b981" strokeWidth="2" />
        <text x="300" y="305" fill="#0f172a" fontSize="12" fontWeight="600" textAnchor="middle">LLM Filter</text>

        <rect x="440" y="160" width="80" height="80" rx="16" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
        <text x="480" y="205" fill="#64748b" fontSize="12" fontWeight="600" textAnchor="middle">Destination</text>
      </svg>
    </div>
  )
}

export function PythonTerminal() {
  const [codeText, setCodeText] = useState('')
  const fullCode = `import { TeviqClient } from '@teviq/sdk';\n\nconst client = new TeviqClient({\n  apiKey: process.env.TEVIQ_KEY\n});\n\nawait client.deploy({\n  appId: 'b2b-lead-engine',\n  region: 'us-east'\n});\n\nconsole.log('System live.');`

  useEffect(() => {
    let i = 0;
    const typeWriter = setInterval(() => {
      setCodeText(fullCode.slice(0, i))
      i++
      if (i > fullCode.length + 30) i = 0
    }, 30)
    return () => clearInterval(typeWriter)
  }, [])

  return (
    <div className="w-full bg-[#0f172a] rounded-xl flex flex-col h-[350px]">
      <div className="border-b border-slate-800 bg-[#1e293b] px-4 py-3 flex items-center gap-2">
        <div className="w-3 h-3 bg-red-400 rounded-full"></div>
        <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
        <div className="w-3 h-3 bg-green-400 rounded-full"></div>
      </div>
      <div className="p-6 font-mono text-sm text-blue-300 leading-relaxed overflow-hidden">
        <pre className="whitespace-pre-wrap">
          {codeText}
          <span className="inline-block w-2 h-4 bg-slate-400 cursor-blink align-middle ml-1"></span>
        </pre>
      </div>
    </div>
  )
}

export function GlobalRadarAnimation() { return null; }