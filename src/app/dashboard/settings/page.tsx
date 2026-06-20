'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase'

export default function Settings() {
  const [userEmail, setUserEmail] = useState<string>('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState({ text: '', type: '' })
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setUserEmail(user.email ?? '')
    }
    getUser()
  }, [])

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ text: '', type: '' })

    const { error } = await supabase.auth.updateUser({ password: newPassword })
    
    if (error) {
      setMessage({ text: error.message, type: 'error' })
    } else {
      setMessage({ text: 'Password updated successfully! Please use it for your next login.', type: 'success' })
      setNewPassword('')
    }
    setLoading(false)
  }

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto w-full font-sans text-slate-900">
      <div className="mb-10 pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Settings</h1>
        <p className="text-slate-500 text-sm">Manage your account credentials and security preferences.</p>
      </div>

      {/* Account Details */}
      <div className="mb-12">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Account Profile</h2>
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row gap-5 items-center shadow-sm">
          <div className="w-16 h-16 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center text-xl font-bold text-slate-400 uppercase">
            {userEmail ? userEmail.charAt(0) : '?'}
          </div>
          <div className="text-center md:text-left">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Email Address</p>
            <p className="text-lg font-semibold text-slate-900">{userEmail}</p>
          </div>
        </div>
      </div>

      {/* Password Reset */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Change Password</h2>
        <form onSubmit={updatePassword} className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl shadow-sm">
          
          {message.text && (
            <div className={`p-4 mb-6 text-sm font-medium rounded-lg flex items-start gap-3 ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
              <div className="mt-0.5">{message.type === 'error' ? '⚠️' : '✅'}</div>
              <div>{message.text}</div>
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-semibold text-slate-700 mb-2">New Password</label>
            <input 
              type="password" 
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all shadow-sm" 
              placeholder="Enter at least 6 characters"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-6 rounded-lg transition-colors text-sm disabled:opacity-50 shadow-sm"
          >
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

    </div>
  )
}