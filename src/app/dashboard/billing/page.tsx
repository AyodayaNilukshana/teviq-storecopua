'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'
import { createSniperClient } from '@/utils/supabase-sniper' // 🔥 ඇත්ත බිල් ටික ගන්න අලුත් කනෙක්ෂන් එක
import Link from 'next/link'

export default function Billing() {
  const [userEmail, setUserEmail] = useState<string>('')
  const [subscriptions, setSubscriptions] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([]) // 🔥 අලුත් State එක බිල් ටිකට
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getBillingInfo = async () => {
      const supabase = createClient()
      const supabaseSniper = createSniperClient() // පේමන්ට් ඩේටාබේස් එකට කනෙක්ෂන් එක
      
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user && user.email) {
        setUserEmail(user.email)
        
        // 1. Active Subscriptions ටික ගන්නවා (Main DB)
        const { data: subs } = await supabase
          .from('user_subscriptions')
          .select('*')
          .eq('user_email', user.email)

        if (subs) setSubscriptions(subs)

        // 2. ඇත්තම Payment Transactions ටික ගන්නවා (Sniper DB)
        const { data: txs } = await supabaseSniper
          .from('payment_transactions')
          .select('*')
          .eq('user_email', user.email)
          .order('created_at', { ascending: false }) // අලුත්ම බිල උඩින්ම පෙන්නන්න

        if (txs) setTransactions(txs)
      }
      setLoading(false)
    }
    getBillingInfo()
  }, [])

  const handleManageBilling = () => {
    alert('To manage or change your payment method, please click the "Manage Membership" link found in your Gumroad/Crypto email receipt.')
  }

  // 🔥 අලුත් Function එක (Subscription එක Cancel කරන්න)
  const handleCancelSubscription = async (subId: string, appName: string) => {
    const isConfirmed = window.confirm(`Are you sure you want to cancel your ${appName} subscription? You will lose access immediately.`)
    
    if (!isConfirmed) return;

    const supabase = createClient()
    
    // Status එක 'canceled' කරනවා
    const { error } = await supabase
      .from('user_subscriptions')
      .update({ status: 'canceled' })
      .eq('id', subId)

    if (error) {
      alert("Something went wrong while canceling. Please try again.")
      console.error(error)
    } else {
      // UI එකෙන් එතනම අයින් කරලා පෙන්නනවා
      setSubscriptions(currentSubs => 
        currentSubs.map(s => s.id === subId ? { ...s, status: 'canceled' } : s)
      )
      alert("Your subscription has been successfully canceled.")
    }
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
          <div className="h-64 bg-slate-100 rounded-xl w-full mt-8"></div>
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
                    
                    {/* 🔥 අලුත් බොත්තම් දෙක (Manage & Cancel) */}
                    <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
                      <button 
                        onClick={handleManageBilling}
                        className="w-full sm:w-auto bg-white border border-slate-300 text-slate-700 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm"
                      >
                        Manage Billing
                      </button>
                      <button 
                        onClick={() => handleCancelSubscription(sub.id, sub.app_id)}
                        className="w-full sm:w-auto bg-red-50 border border-red-200 text-red-600 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors shadow-sm"
                      >
                        Cancel Plan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 🔥 REAL Payment History Section */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4">Invoice History</h2>
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 font-semibold">Plan / Cycle</th>
                      <th className="px-6 py-4 font-semibold">Amount</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.length > 0 ? (
                      transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 text-sm text-slate-700">
                            {new Date(tx.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-700 capitalize">
                            {tx.plan_name} <span className="text-xs text-slate-400 ml-1">({tx.billing_cycle})</span>
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                            ${tx.amount?.toFixed(2) || '0.00'}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {tx.status === 'approved' ? (
                              <span className="inline-flex items-center gap-1.5 text-green-600 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>Approved</span>
                            ) : tx.status === 'pending' ? (
                              <span className="inline-flex items-center gap-1.5 text-amber-600 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>Pending</span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-red-600 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>Failed</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-right font-medium">
                            {tx.slip_url ? (
                              <a href={tx.slip_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-800 underline">
                                View Slip
                              </a>
                            ) : (
                              <span className="text-slate-400">Digital</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-400">
                          No payment history available yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

        </div>
      )}
    </div>
  )
}