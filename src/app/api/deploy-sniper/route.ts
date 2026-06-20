import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createSniperClient } from '@/utils/supabase-sniper'

export async function POST(request: Request) {
  try {
    const { targets } = await request.json()

    // 1. 🔴 Server-side Supabase Client (Cookies කියවන්න පුළුවන් වෙන්න)
    const cookieStore = cookies()
    const supabaseAuth = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
        },
      }
    )

    const supabaseSniper = createSniperClient()

    // 2. යූසර්ව චෙක් කරනවා
    const { data: { session } } = await supabaseAuth.auth.getSession()
    if (!session || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
    }

    const email = session.user.email

    // 3. යූසර්ගේ දැනට තියෙන ක්‍රෙඩිට් ගාණ ගන්නවා
    const { data: profile, error: profileError } = await supabaseSniper
      .from('sniper_profiles')
      .select('available_credits')
      .eq('user_email', email)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const currentCredits = profile.available_credits || 0
    const expectedCost = targets * 100

    if (currentCredits < expectedCost) {
      return NextResponse.json({ error: "Insufficient credits available" }, { status: 400 })
    }

    // 🔥 4. ඩේටාබේස් එකේ හැංගිලා (Locked) තියෙන ජොබ්ස් ටික අදිනවා
    const { data: lockedJobs, error: fetchError } = await supabaseSniper
      .from('upwork_jobs')
      .select('id')
      .eq('user_email', email)
      .eq('is_unlocked', false)
      .order('created_at', { ascending: false })
      .limit(targets) // යූසර් ඉල්ලපු ගාණට විතරයි ගන්නේ

    if (fetchError) throw fetchError;

    // ඩේටාබේස් එකේ එක ජොබ් එකක්වත් හැංගිලා නැත්නම්
    if (!lockedJobs || lockedJobs.length === 0) {
      return NextResponse.json({ 
        error: "No new targets acquired yet. The engine is still scanning your niche in the background. Please try again in a few minutes!" 
      }, { status: 404 })
    }

    // ඇත්තටම හම්බවුණු ජොබ්ස් ගාණට විතරක් ක්‍රෙඩිට්ස් හදනවා
    const actualUnlockedCount = lockedJobs.length;
    const actualCost = actualUnlockedCount * 100;

    // 🔥 5. ඒ ජොබ්ස් ටික Unlock කරනවා (is_unlocked: true)
    const jobIds = lockedJobs.map(job => job.id);
    const { error: unlockError } = await supabaseSniper
      .from('upwork_jobs')
      .update({ is_unlocked: true })
      .in('id', jobIds);

    if (unlockError) throw unlockError;

    // 6. ක්‍රෙඩිට් ගාණ අඩු කරලා ඩේටාබේස් එක අප්ඩේට් කරනවා
    const newCredits = currentCredits - actualCost
    const { error: updateError } = await supabaseSniper
      .from('sniper_profiles')
      .update({ available_credits: newCredits })
      .eq('user_email', email)

    if (updateError) throw updateError

    return NextResponse.json({ 
      success: true, 
      newCredits,
      unlockedCount: actualUnlockedCount,
      message: `Successfully unlocked ${actualUnlockedCount} targets!`
    })

  } catch (error) {
    console.error("Sniper Deployment API Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}