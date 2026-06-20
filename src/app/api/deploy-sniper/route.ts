import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createSniperClient } from '@/utils/supabase-sniper'

export async function POST(request: Request) {
  try {
    // Body එක හරියට ආවේ නැත්නම් Crash වෙන එක නවත්තන්න Safe විදිහට ගන්නවා
    const body = await request.json().catch(() => ({}))
    const targets = body.targets || 1 

    const cookieStore = await cookies()

    // 🔴 UPDATE: Supabase SSR එකට get, set, remove තුනම අනිවාර්යයෙන් ඕනේ.
    const supabaseAuth = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
          set(name: string, value: string, options: any) {
            try {
              cookieStore.set({ name, value, ...options })
            } catch (error) {
              // Server Components වලින් Cookie ලියද්දි එන Error එක අමතක කරන්න
            }
          },
          remove(name: string, options: any) {
            try {
              cookieStore.set({ name, value: '', ...options })
            } catch (error) {
              // Server Components වලින් Cookie මකද්දි එන Error එක අමතක කරන්න
            }
          },
        },
      }
    )

    const supabaseSniper = createSniperClient()

    // යූසර්ව චෙක් කරනවා
    const { data: { session }, error: sessionError } = await supabaseAuth.auth.getSession()
    
    if (sessionError || !session || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized access. Please log in again." }, { status: 401 })
    }

    const email = session.user.email

    // යූසර්ගේ දැනට තියෙන ක්‍රෙඩිට් ගාණ ගන්නවා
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

    // ඩේටාබේස් එකේ හැංගිලා (Locked) තියෙන ජොබ්ස් ටික අදිනවා
    const { data: lockedJobs, error: fetchError } = await supabaseSniper
      .from('upwork_jobs')
      .select('id')
      .eq('user_email', email)
      .eq('is_unlocked', false)
      .order('created_at', { ascending: false })
      .limit(targets)

    if (fetchError) throw fetchError;

    // ඩේටාබේස් එකේ එක ජොබ් එකක්වත් හැංගිලා නැත්නම්
    if (!lockedJobs || lockedJobs.length === 0) {
      return NextResponse.json({ 
        error: "No new targets acquired yet. The engine is scanning in the background. Please try again in a few minutes!" 
      }, { status: 404 })
    }

    const actualUnlockedCount = lockedJobs.length;
    const actualCost = actualUnlockedCount * 100;

    // ඒ ජොබ්ස් ටික Unlock කරනවා
    const jobIds = lockedJobs.map(job => job.id);
    const { error: unlockError } = await supabaseSniper
      .from('upwork_jobs')
      .update({ is_unlocked: true })
      .in('id', jobIds);

    if (unlockError) throw unlockError;

    // ක්‍රෙඩිට් ගාණ අඩු කරලා ඩේටාබේස් එක අප්ඩේට් කරනවා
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

  } catch (error: any) {
    // මොකක් හරි අලුත් Error එකක් ආවොත්, ඒ මොකක්ද කියලා Frontend එකට යවනවා (Debugging ලේසි වෙන්න)
    console.error("Sniper Deployment API Error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}