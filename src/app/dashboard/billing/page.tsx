'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'
import Link from 'next/link'

export default function Billing() {
  const [userEmail, setUserEmail] = useState<string>('')
  const [subscriptions, setSubscriptions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const getBillingInfo = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user && user.email) {
        setUserEmail(user.email)
        const { data: subs } = await supabase
          .from('user_subscriptions')
          .select('*')
          .eq('user_email', user.email)

        if (subs) setSubscriptions(subs)
      }
      setLoading(false)
    }
    getBillingInfo()
  }, [])

  const handleManageBilling = () => {
    alert('To manage or cancel your subscription, please click the "Manage Membership" link found in your Gumroad email receipt.')
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto w-full font-sans text-slate-900">
      
      <div className="mb-10 pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Billing & Plans</h1>
        <p className="text-slate-500 text-sm">Manage your active subscriptions, payment methods, and billing history.</p>
      </div>

      {loading ? (
        <div className="animate-pulse flex flex-col space-y-4">
          <div className="h-32 bg-slate-100 rounded-xl w-full"></div>
        </div>
      ) : (
        <div className="space-y-12">
          
          {/* Active Plans Section */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4">Active Subscriptions</h2>
            
            {subscriptions.filter(s => s.status === 'active').length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center shadow-sm">
                <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                  <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                </div>
                <p className="text-slate-900 font-semibold mb-1">No active plans</p>
                <p className="text-slate-500 text-sm mb-6 max-w-sm">You don't have any active subscriptions. Visit the store to unlock premium features.</p>
                <Link href="/store" className="bg-slate-900 text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-slate-800 transition-colors shadow-sm">
                  Browse App Store
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {subscriptions.filter(s => s.status === 'active').map((sub) => (
                  <div key={sub.id} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-slate-900 text-base capitalize">{sub.app_id.replace('-', ' ')}</h3>
                        <span className="bg-green-50 text-green-700 border border-green-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Active</span>
                      </div>
                      <p className="text-sm text-slate-500">
                        Subscribed on: <span className="font-medium text-slate-700">{new Date(sub.created_at).toLocaleDateString()}</span>
                      </p>
                    </div>
                    <div className="w-full md:w-auto">
                      <button 
                        onClick={handleManageBilling}
                        className="w-full md:w-auto bg-white border border-slate-300 text-slate-700 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm"
                      >
                        Manage via Gumroad
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Payment History Placeholder */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4">Invoice History</h2>
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Amount</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subscriptions.filter(s => s.status === 'active').length > 0 ? (
                     <tr className="hover:bg-slate-50 transition-colors">
                       <td className="px-6 py-4 text-sm text-slate-700">{new Date().toLocaleDateString()}</td>
                       <td className="px-6 py-4 text-sm font-semibold text-slate-900">$4.00</td>
                       <td className="px-6 py-4 text-sm"><span className="inline-flex items-center gap-1.5 text-green-600 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>Paid</span></td>
                       <td className="px-6 py-4 text-sm text-right font-medium text-blue-600 hover:text-blue-800 cursor-pointer">Download PDF</td>
                     </tr>
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-400">
                        No payment history available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

        </div>
      )}
    </div>
  )
}