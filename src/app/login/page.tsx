'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase'
import toast from 'react-hot-toast'
import ReCAPTCHA from 'react-google-recaptcha'

type AuthView = 'login' | 'signup' | 'forgot_password' | 'check_email'

export default function LoginPage() {
  const [view, setView] = useState<AuthView>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // 🚀 Captcha State
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const recaptchaRef = useRef<ReCAPTCHA>(null)
  
  const router = useRouter()
  const supabase = createClient()

  // 🚀 Email/Password Authentication Logic
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // 🚀 Check if CAPTCHA is completed for signup/login (බොට්ලා නවත්තන කෑල්ල)
    if (!captchaToken && view !== 'forgot_password') {
      setError("Please verify that you are not a robot.")
      setLoading(false)
      return
    }

    try {
      if (view === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
        // 🚀 Signup සාර්ථක වුණාම 'Check Email' පිටුවට මාරු කරනවා
        setView('check_email')
        
      } else if (view === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        
        // 🚀 Login වුණාම Metadata එකේ username තියෙනවද බලනවා (Onboarding යවන්න)
        const { data: { user } } = await supabase.auth.getUser()
        if (user && !user.user_metadata?.username) {
          router.push('/onboarding')
        } else {
          toast.success('Welcome back!')
          router.push('/dashboard')
        }
        
      } else if (view === 'forgot_password') {
        const { error } = await supabase.auth.resetPasswordForEmail(email)
        if (error) throw error
        toast.success('Password reset link sent to your email!')
        setView('login')
      }
    } catch (err: any) {
      setError(err.message)
      toast.error(err.message)
      // Error එකක් ආවොත් Captcha එක Reset කරනවා
      if (recaptchaRef.current) recaptchaRef.current.reset()
      setCaptchaToken(null)
    } finally {
      setLoading(false)
    }
  }

  // 🚀 Google OAuth Logic
  const handleGoogleLogin = async () => {
    setLoading(true)
    setError(null)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      })
      if (error) throw error
    } catch (err: any) {
      setError(err.message)
      toast.error(err.message)
      setLoading(false)
    }
  }

  // 🚀 Email Verification View (අලුතින් රෙජිස්ටර් වුණාම පේන කෑල්ල)
  if (view === 'check_email') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-blue-100 selection:text-blue-900">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
          <Link href="/" className="text-3xl font-extrabold tracking-tight text-slate-900 inline-block hover:scale-105 transition-transform">
            Teviq.
          </Link>
        </div>
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center bg-white py-12 px-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 sm:rounded-2xl sm:px-10">
          <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">📧</div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Check your email</h2>
          <p className="text-slate-600 mb-8 text-sm leading-relaxed">
            We sent a verification link to <span className="font-semibold text-slate-900">{email}</span>. Please click the link to activate your account.
          </p>
          <button onClick={() => setView('login')} className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors">
            ← Back to log in
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-blue-100 selection:text-blue-900">
      
      {/* 🚀 Logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
        <Link href="/" className="text-3xl font-extrabold tracking-tight text-slate-900 inline-block hover:scale-105 transition-transform">
          Teviq.
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 sm:rounded-2xl sm:px-10">
          
          <h2 className="text-center text-xl font-bold text-slate-900 mb-8">
            {view === 'login' && 'Log in to your account'}
            {view === 'signup' && "Let's create your account"}
            {view === 'forgot_password' && 'Reset your password'}
          </h2>

          {/* 🚀 Google Login Button (Only show on Login/Signup) */}
          {view !== 'forgot_password' && (
            <>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 text-slate-700 font-semibold text-sm py-2.5 rounded-lg hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </button>

              <div className="relative flex items-center py-6">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink-0 mx-4 text-slate-400 text-xs uppercase tracking-widest font-semibold">or</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>
            </>
          )}

          {/* 🚀 The Form */}
          <form className="space-y-5" onSubmit={handleAuth}>
            
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50/50"
                placeholder="you@example.com"
              />
            </div>

            {/* Password Field */}
            {view !== 'forgot_password' && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                    Password
                  </label>
                  {/* Forgot Password Link */}
                  {view === 'login' && (
                    <button
                      type="button"
                      onClick={() => setView('forgot_password')}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-500 transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50/50"
                  placeholder="••••••••"
                />
              </div>
            )}

            {/* 🚀 I am not a robot (reCAPTCHA) */}
            {view !== 'forgot_password' && (
              <div className="flex justify-center my-4 overflow-hidden rounded-lg">
                <ReCAPTCHA
                  ref={recaptchaRef}
                  sitekey="6LcL4iEtAAAAAN5vkIVZAZgX7D7AeDcMP4Xoc0Fm" // Google Test Key
                  onChange={(token) => setCaptchaToken(token)}
                />
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 text-red-500 text-xs font-semibold p-3 rounded-lg border border-red-100">
                {error}
              </div>
            )}

            {/* Main Action Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2.5 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                  Processing...
                </span>
              ) : (
                <>
                  {view === 'login' && 'Log in'}
                  {view === 'signup' && 'Create account'}
                  {view === 'forgot_password' && 'Send reset link'}
                </>
              )}
            </button>
          </form>

          {/* 🚀 Footer Toggle Links */}
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            {view === 'login' && (
              <p className="text-sm text-slate-600">
                Don't have an account?{' '}
                <button onClick={() => setView('signup')} className="font-semibold text-blue-600 hover:text-blue-500">
                  Sign up
                </button>
              </p>
            )}
            
            {view === 'signup' && (
              <p className="text-sm text-slate-600">
                Already have an account?{' '}
                <button onClick={() => setView('login')} className="font-semibold text-blue-600 hover:text-blue-500">
                  Log in
                </button>
              </p>
            )}

            {view === 'forgot_password' && (
              <p className="text-sm text-slate-600">
                Remember your password?{' '}
                <button onClick={() => setView('login')} className="font-semibold text-blue-600 hover:text-blue-500">
                  Back to log in
                </button>
              </p>
            )}
          </div>

          {/* Terms & Conditions Note for Signup */}
          {view === 'signup' && (
            <p className="mt-4 text-center text-xs text-slate-500">
              By signing up, you agree to Teviq's{' '}
              <Link href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link> and{' '}
              <Link href="/terms" className="text-blue-600 hover:underline">Terms & Conditions</Link>.
            </p>
          )}

        </div>
      </div>
    </div>
  )
}