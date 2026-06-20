import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase'
import { createSniperClient } from '@/utils/supabase-sniper'

export async function POST(request: Request) {
  try {
    const { targets } = await request.json()
    const cost = targets * 100 // 1 target = 100 credits

    const supabaseAuth = createClient()
    const supabaseSniper = createSniperClient()

    // 1. යූසර් ලොග් වෙලාද කියලා සෙකියුරිටි චෙක් එකක් කරනවා
    const { data: { session } } = await supabaseAuth.auth.getSession()
    if (!session || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
    }

    const email = session.user.email

    // 2. යූසර්ගේ දැනට තියෙන ක්‍රෙඩිට් ගාණ ඩේටාබේස් එකෙන් ගන්නවා
    const { data: profile, error: profileError } = await supabaseSniper
      .from('sniper_profiles')
      .select('available_credits')
      .eq('user_email', email)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const currentCredits = profile.available_credits || 0

    // 3. ක්‍රෙඩිට් මදි නම් මෙතනින්ම බ්ලොක් කරනවා
    if (currentCredits < cost) {
      return NextResponse.json({ error: "Insufficient credits available" }, { status: 400 })
    }

    // 4. ක්‍රෙඩිට් ගාණ අඩු කරලා ඩේටාබේස් එක අප්ඩේට් කරනවා
    const newCredits = currentCredits - cost
    const { error: updateError } = await supabaseSniper
      .from('sniper_profiles')
      .update({ available_credits: newCredits })
      .eq('user_email', email)

    if (updateError) throw updateError

    // 5. ඩැෂ්බෝඩ් එකට අලුත් ක්‍රෙඩිට් ගාණ ආපහු යවනවා
    return NextResponse.json({ 
      success: true, 
      newCredits,
      message: `Successfully deducted ${cost} credits for ${targets} targets.`
    })

  } catch (error) {
    console.error("Sniper Deployment API Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}