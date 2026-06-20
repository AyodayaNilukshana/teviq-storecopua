import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Webhook එකට Server එක පැත්තෙන් Supabase කතා කරන්න ඕන නිසා Admin Keys පාවිච්චි කරනවා
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! 
)

export async function POST(req: Request) {
  try {
    // Gumroad එකෙන් එවන දත්ත (Form Data) අපි අල්ලගන්නවා
    const formData = await req.formData()
    const email = formData.get('email') as string
    const permalink = formData.get('permalink') as string // මේකෙන් තමයි Product එක අඳුරගන්නේ

    // ඔයාගේ Gumroad ලින්ක් එකේ අග කෑල්ල 'pgwhq' නිසා ඒකෙන් Upwork App එක අඳුරගන්නවා
    if (email && permalink === 'pgwhq') {
      const appId = 'upwork-sniper'
      
      // Database එකට සේව් කරනවා (කස්ටමර්ව Unlock වෙනවා)
      const { error } = await supabaseAdmin.from('user_subscriptions').insert([
        {
          user_email: email,
          app_id: appId,
          status: 'active'
        }
      ])

      if (error) {
        console.error('❌ Supabase Database Error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      console.log(`✅ Success! Subscription activated for ${email} on App: ${appId}`)
    }

    // Gumroad එකට අපි කියනවා "හරි අපිට මැසේජ් එක ආවා" කියලා
    return NextResponse.json({ message: 'Webhook received successfully' }, { status: 200 })
    
  } catch (error) {
    console.error('❌ Webhook Server Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}