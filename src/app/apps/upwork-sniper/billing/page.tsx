'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import { createClient } from '@/utils/supabase'
import { createSniperClient } from '@/utils/supabase-sniper'
import Link from 'next/link'

// 🔥 Security Fix: Telegram Bot Token එක මෙතනින් අයින් කරලා Backend API එකට ගෙනිච්චා.
const TELEGRAM_CHAT_ID = "8737022311"

function BillingContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const supabaseAuth = createClient() 
  const supabaseSniper = createSniperClient() 

  const plan = searchParams.get('plan') || 'standard'
  const price = searchParams.get('price') || '4'
  const cycle = searchParams.get('cycle') || 'monthly'

  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'crypto' | 'bank'>('card')
  
  const [slipFile, setSlipFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  
  // 🔥 Digital Payment Loading State
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)

  // Live Exchange Rate States
  const [lkrAmount, setLkrAmount] = useState<number | null>(null)
  const [isFetchingRate, setIsFetchingRate] = useState(false)

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabaseAuth.auth.getSession()
      if (session && session.user.email) {
        setUserEmail(session.user.email)
      } else {
        router.push('/login')
      }
    }
    checkUser()
  }, [router, supabaseAuth])

  // Fetch Live Exchange Rate when Bank Transfer is selected
  useEffect(() => {
    if (selectedMethod === 'bank' && !lkrAmount) {
      const fetchExchangeRate = async () => {
        setIsFetchingRate(true)
        try {
          const res = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json')
          const data = await res.json()
          const rate = data.usd.lkr 
          
          const totalUsd = parseFloat(price)
          const rawLkr = totalUsd * rate
          
          const roundedLkr = Math.ceil(rawLkr / 10) * 10
          setLkrAmount(roundedLkr)

        } catch (error) {
          console.error("Failed to fetch exchange rate", error)
          const fallbackLkr = Math.ceil((parseFloat(price) * 310) / 10) * 10
          setLkrAmount(fallbackLkr)
        } finally {
          setIsFetchingRate(false)
        }
      }
      fetchExchangeRate()
    }
  }, [selectedMethod, price, lkrAmount])

  // 🔥 DYNAMIC PAYMENT API LOGIC (Gumroad & NowPayments)
  const handleDigitalPayment = async () => {
    if (!userEmail) return;
    setIsProcessingPayment(true);

    try {
      const endpoint = selectedMethod === 'card' ? '/api/pay/gumroad' : '/api/pay/nowpayments';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          price: parseFloat(price),
          cycle,
          email: userEmail
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate payment link');
      }

      const data = await response.json();
      
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error('No checkout URL returned from API');
      }

    } catch (error) {
      console.error("Payment API Error:", error);
      alert("Unable to connect to the payment gateway. Please try again.");
      setIsProcessingPayment(false);
    }
  }

  // Bank Transfer Submit Logic
  const handleBankTransferSubmit = async () => {
    if (!slipFile || !userEmail) return
    setIsUploading(true)

    try {
      const fileExt = slipFile.name.split('.').pop()
      const fileName = `${userEmail.replace(/[^a-zA-Z0-9]/g, '_')}-${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabaseSniper.storage
        .from('slips')
        .upload(fileName, slipFile)

      if (uploadError) {
        console.error("Storage Error:", uploadError)
        alert("Upload Failed! Please make sure the 'slips' bucket is created and public.")
        setIsUploading(false)
        return
      }

      const { data: { publicUrl } } = supabaseSniper.storage.from('slips').getPublicUrl(fileName)

      const { data: dbData, error: dbError } = await supabaseSniper.from('payment_transactions').insert({
        user_email: userEmail,
        amount: parseFloat(price),
        plan_name: plan,
        billing_cycle: cycle,
        payment_method: 'bank',
        status: 'pending',
        slip_url: publicUrl
      }).select('id').single()

      if (dbError) throw dbError

      const formData = new FormData()
      // 🔥 Security Fix: Backend API එකට යවනවා 'action' එකත් එක්ක
      formData.append("action", "sendDocument") 
      formData.append("chat_id", TELEGRAM_CHAT_ID)
      formData.append("document", slipFile) 
      formData.append("caption", `💰 *New Manual Payment!*\n\n*User:* ${userEmail}\n*Plan:* ${plan.toUpperCase()}\n*Cycle:* ${cycle}\n*Amount:* $${price} *(Rs. ${lkrAmount?.toLocaleString()})*\n*Method:* Bank Transfer\n*Status:* Pending Approval\n\n[View in Database](${publicUrl})`)
      formData.append("parse_mode", "HTML")

      if (dbData && dbData.id) {
        const keyboard = {
          inline_keyboard: [[
            { text: "✅ Approve Payment", callback_data: `approve_tx_${dbData.id}` }
          ]]
        }
        formData.append("reply_markup", JSON.stringify(keyboard))
      }

      // 🔥 Security Fix: Telegram එකට කෙලින්ම යවන්නේ නෑ. අපේ secure route එකට යවනවා.
      fetch(`/api/secure-telegram`, {
        method: 'POST',
        body: formData
      }).catch(err => console.error("Background Telegram Error:", err))

      router.push('/dashboard?payment=pending')

    } catch (error) {
      console.error("Submission Error:", error)
      alert("An unexpected error occurred. Please try again.")
      setIsUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#0f172a] font-sans pb-24">
      
      <header className="border-b border-gray-200 bg-white px-6 h-14 flex items-center justify-between">
        <Link href="/store/upwork-sniper/pricing" className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <span className="w-5 h-5 bg-slate-900 rounded-[4px] flex items-center justify-center text-[10px] text-white font-bold">T</span>
          Teviq
        </Link>
      </header>

      <main className="max-w-[1000px] mx-auto px-6 mt-10">
        
        <div className="flex justify-center mb-10">
          <div className="flex items-center text-[11px] font-semibold text-gray-400">
            <div className="flex flex-col items-center gap-2 text-blue-600">
              <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
              </div>
              <span>Plan</span>
            </div>
            <div className="w-12 h-[2px] bg-blue-600 mb-5 -mx-1"></div>
            
            <div className="flex flex-col items-center gap-2 text-blue-600">
              <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
              </div>
              <span>Account details</span>
            </div>
            <div className="w-12 h-[2px] bg-blue-600 mb-5 -mx-1"></div>
            
            <div className="flex flex-col items-center gap-2 text-blue-600">
              <div className="w-4 h-4 rounded-full border-2 border-blue-600 bg-white flex items-center justify-center"></div>
              <span>Payment</span>
            </div>
            <div className="w-12 h-[2px] bg-gray-200 mb-5 -mx-1"></div>
            
            <div className="flex flex-col items-center gap-2">
              <div className="w-4 h-4 rounded-full border-2 border-gray-300 bg-white flex items-center justify-center"></div>
              <span>Review</span>
            </div>
          </div>
        </div>

        <h1 className="text-center text-xl font-medium text-slate-900 mb-10">Complete your upgrade</h1>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-10 items-start">
          
          <div className="w-full">
            <h2 className="text-lg font-medium text-slate-800 mb-4">Payment method</h2>
            
            <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
              
              <label className={`flex items-center p-4 border-b border-gray-200 cursor-pointer transition-colors ${selectedMethod === 'card' ? 'bg-blue-50/30' : 'hover:bg-gray-50'}`}>
                <input 
                  type="radio" 
                  name="payment_method" 
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                  checked={selectedMethod === 'card'}
                  onChange={() => setSelectedMethod('card')}
                />
                <div className="ml-4 flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                  <span className="text-sm font-medium text-slate-700">Credit / Debit Card</span>
                </div>
              </label>

              <label className={`flex items-center p-4 border-b border-gray-200 cursor-pointer transition-colors ${selectedMethod === 'crypto' ? 'bg-blue-50/30' : 'hover:bg-gray-50'}`}>
                <input 
                  type="radio" 
                  name="payment_method" 
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                  checked={selectedMethod === 'crypto'}
                  onChange={() => setSelectedMethod('crypto')}
                />
                <div className="ml-4 flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  <span className="text-sm font-medium text-slate-700">Cryptocurrency (NowPayments)</span>
                </div>
              </label>

              <label className={`flex items-center p-4 cursor-pointer transition-colors ${selectedMethod === 'bank' ? 'bg-blue-50/30 border-b border-gray-200' : 'hover:bg-gray-50'}`}>
                <input 
                  type="radio" 
                  name="payment_method" 
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                  checked={selectedMethod === 'bank'}
                  onChange={() => setSelectedMethod('bank')}
                />
                <div className="ml-4 flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>
                  <span className="text-sm font-medium text-slate-700">Bank Transfer (Manual)</span>
                </div>
              </label>

              {selectedMethod === 'bank' && (
                <div className="p-6 bg-slate-50 border-t border-gray-200 animate-in fade-in duration-200">
                  
                  <div className="bg-[#eff6ff] border border-blue-200 rounded-xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-[14px] font-semibold text-blue-900 mb-1">Amount to Transfer</h4>
                      <p className="text-[12px] text-blue-600/80">Based on real-time USD/LKR exchange rate</p>
                    </div>
                    <div className="text-right">
                      {isFetchingRate ? (
                        <div className="animate-pulse h-8 w-28 bg-blue-200/50 rounded-md"></div>
                      ) : (
                        <div className="text-2xl font-black text-blue-700 tracking-tight">
                          Rs. {lkrAmount?.toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-[13px] mb-6">
                    <div>
                      <span className="block text-gray-500 mb-1">Bank</span>
                      <strong className="text-slate-800 font-semibold">Commercial Bank</strong>
                    </div>
                    <div>
                      <span className="block text-gray-500 mb-1">Account No</span>
                      <strong className="text-slate-800 font-semibold">8030361481</strong>
                    </div>
                    <div className="col-span-2">
                      <span className="block text-gray-500 mb-1">Account Name</span>
                      <strong className="text-slate-800 font-semibold">R.M.Ayodaya Nilukshana</strong>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-[13px] font-medium text-slate-700 mb-2">Upload payment receipt</label>
                    <input 
                      type="file" 
                      accept="image/*,.pdf"
                      onChange={(e) => setSlipFile(e.target.files?.[0] || null)}
                      className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-[13px] file:font-medium file:bg-gray-200 file:text-slate-700 hover:file:bg-gray-300 border border-gray-300 rounded-md p-1.5 bg-white cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
              <Link href="/store/upwork-sniper/pricing" className="px-4 py-2 border border-gray-300 rounded-md text-[13px] font-medium text-slate-700 hover:bg-gray-50 transition-colors">
                <span className="mr-1">‹</span> Previous step
              </Link>
              
              {selectedMethod === 'bank' ? (
                 <button 
                  onClick={handleBankTransferSubmit} 
                  disabled={!slipFile || isUploading || isFetchingRate}
                  className={`px-6 py-2 rounded-md text-[13px] font-medium transition-colors flex items-center justify-center min-w-[120px] ${slipFile && !isUploading && !isFetchingRate ? 'bg-[#2563eb] text-white hover:bg-[#1d4ed8]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                >
                  {isUploading ? (
                    <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                  ) : (
                    'Submit proof'
                  )}
                </button>
              ) : (
                <button 
                  onClick={handleDigitalPayment}
                  disabled={isProcessingPayment}
                  className={`px-6 py-2 rounded-md text-[13px] font-medium transition-colors flex items-center justify-center min-w-[150px] ${isProcessingPayment ? 'bg-blue-400 text-white cursor-not-allowed' : 'bg-[#2563eb] text-white hover:bg-[#1d4ed8]'}`}
                >
                  {isProcessingPayment ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                      Processing...
                    </span>
                  ) : (
                    'Save & continue'
                  )}
                </button>
              )}
            </div>

          </div>

          <div className="w-full">
            <div className="border border-gray-200 bg-white rounded-xl p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)]">
              <h3 className="text-base font-semibold text-slate-900 mb-5">Summary</h3>
              
              <div className="mb-6">
                <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Account</span>
                <div className="bg-gray-50 rounded-lg p-3 flex items-center gap-3 border border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600 uppercase border border-gray-300">
                    {userEmail?.substring(0,2) || 'US'}
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-[13px] font-medium text-slate-900 truncate">{userEmail || 'Loading...'}</div>
                    <div className="text-[11px] text-gray-500">Personal</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-start text-[13px] mb-4">
                <div>
                  <span className="text-slate-800 capitalize">{plan} plan</span>
                  <span className="text-gray-500 block mt-0.5">({cycle})</span>
                </div>
                <span className="font-medium text-slate-900">${price}.00</span>
              </div>

              <div className="border-t border-gray-200 pt-4 flex justify-between items-center mb-3">
                <span className="text-[14px] font-semibold text-slate-900">Total to pay</span>
                <span className="text-[14px] font-semibold text-slate-900">${price}.00</span>
              </div>
              
              <p className="text-[11px] text-gray-400">All prices are in U.S. dollars.</p>
            </div>
          </div>

        </div>

      </main>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-slate-500 text-sm font-medium">Loading checkout...</div>}>
      <BillingContent />
    </Suspense>
  )
}