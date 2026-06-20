'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase'
import toast from 'react-hot-toast'

export default function OnboardingPage() {
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const router = useRouter()
  const supabase = createClient()

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // 🚀 Supabase User Metadata එකට නමයි, Username එකයි සේව් කරනවා
      const { error } = await supabase.auth.updateUser({
        data: { 
          full_name: fullName,
          username: username.toLowerCase().replace(/\s+/g, '') // Spaces අයින් කරනවා
        }
      })

      if (error) throw error
      
      toast.success('Profile created successfully!')
      router.push('/dashboard') // වැඩේ ඉවරයි, Dashboard එකට යවනවා
      
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Welcome to Teviq.</h2>
        <p className="text-slate-500 mt-2">Let's set up your workspace profile.</p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm border border-slate-200 sm:rounded-2xl sm:px-10">
          
          <form className="space-y-6" onSubmit={handleSaveProfile}>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <input 
                type="text" 
                required 
                value={fullName} 
                onChange={(e) => setFullName(e.target.value)} 
                className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-slate-900 outline-none" 
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Choose a Username</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 text-sm font-bold">@</span>
                <input 
                  type="text" 
                  required 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                  className="w-full border border-slate-200 rounded-lg pl-8 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-slate-900 outline-none lowercase" 
                  placeholder="johndoe"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">This will be your unique identifier.</p>
            </div>

            {error && <div className="bg-red-50 text-red-500 text-xs font-semibold p-3 rounded-lg border border-red-100">{error}</div>}

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full flex justify-center py-2.5 rounded-lg text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-all disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Complete Profile & Enter Workspace'}
            </button>
            
          </form>
        </div>
      </div>
    </div>
  )
}