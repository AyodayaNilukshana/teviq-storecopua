import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { plan, price, cycle, email } = await request.json()

    // .env ෆයිල් එකෙන් අපි NowPayments API Key එක ගන්නවා (Security!)
    const NOWPAYMENTS_API_KEY = process.env.NOWPAYMENTS_API_KEY

    if (!NOWPAYMENTS_API_KEY) {
      throw new Error("NOWPAYMENTS_API_KEY is missing in .env")
    }

    // NowPayments Invoice API එකට Request එක යවනවා
    const response = await fetch('https://api.nowpayments.io/v1/invoice', {
      method: 'POST',
      headers: {
        'x-api-key': NOWPAYMENTS_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        price_amount: price,
        price_currency: "usd",
        order_id: `teviq_${plan}_${cycle}_${Date.now()}`,
        order_description: `Teviq Upwork Sniper - ${plan.toUpperCase()} (${cycle})`,
        // ගෙව්වට පස්සේ කස්ටමර්ව ආයේ යවන්න ඕන ලින්ක් එක
        success_url: `https://teviq.store/dashboard?payment=success`, 
        cancel_url: `https://teviq.store/apps/upwork-sniper/billing`
      })
    })

    const data = await response.json()

    if (data.invoice_url) {
      // Invoice එක හැදුනොත් ඒ ලින්ක් එක Frontend එකට යවනවා
      return NextResponse.json({ checkoutUrl: data.invoice_url })
    } else {
      throw new Error("Invalid response from NowPayments API")
    }

  } catch (error) {
    console.error("NowPayments API Error:", error)
    return NextResponse.json({ error: "Failed to generate Crypto link" }, { status: 500 })
  }
}