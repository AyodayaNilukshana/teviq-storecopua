import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createSniperClient } from '@/utils/supabase-sniper'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const targets = body.targets || 1 

    const cookieStore = await cookies()

    // Main Store DB Connection (Jobs තියෙන්නේ මේකේ)
    const supabaseAuth = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) { return cookieStore.get(name)?.value },
          set(name: string, value: string, options: any) {
            try { cookieStore.set({ name, value, ...options }) } catch (error) {}
          },
          remove(name: string, options: any) {
            try { cookieStore.set({ name, value: '', ...options }) } catch (error) {}
          },
        },
      }
    )

    // Sniper DB Connection (Credits වලට)
    const supabaseSniper = createSniperClient()

    const { data: { session }, error: sessionError } = await supabaseAuth.auth.getSession()
    if (sessionError || !session || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized access. Please log in again." }, { status: 401 })
    }
    const email = session.user.email

    // 1. Credits ගාණ ගන්නවා
    const { data: profile } = await supabaseSniper
      .from('sniper_profiles')
      .select('available_credits')
      .eq('user_email', email)
      .single()

    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 })

    const currentCredits = profile.available_credits || 0
    if (currentCredits < 100) {
      return NextResponse.json({ error: "Insufficient credits. Please upgrade your plan." }, { status: 400 })
    }

    // 2. අන්තිමටම Unlock කරපු ජොබ් එක හොයනවා
    const { data: latestUnlocked } = await supabaseAuth
      .from('upwork_jobs')
      .select('created_at')
      .eq('user_email', email)
      .eq('is_unlocked', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    // 3. හැංගිලා තියෙන (Locked) ජොබ්ස් අදිනවා 
    let query = supabaseAuth
      .from('upwork_jobs')
      .select('id, created_at')
      .eq('user_email', email)
      .eq('is_unlocked', false)
      .order('created_at', { ascending: false })
      .limit(targets)

    if (latestUnlocked) {
      query = query.gt('created_at', latestUnlocked.created_at)
    }

    const { data: lockedJobs, error: fetchError } = await query

    if (fetchError) throw fetchError

    if (!lockedJobs || lockedJobs.length === 0) {
      return NextResponse.json({ 
        error: "No ultra-fresh targets available in the database right now. Please wait a bit and try again later!" 
      }, { status: 404 })
    }

    // 4. සල්ලි කපන ගාණ හදනවා
    const actualUnlockedCount = lockedJobs.length;
    const affordableCount = Math.min(actualUnlockedCount, Math.floor(currentCredits / 100));
    
    // ⭐ BUG FIX: මෙතනින් තමයි error එක ආවේ. දැන් ඒක හරි!
    if (affordableCount === 0) {
        return NextResponse.json({ error: "Insufficient credits to unlock targets." }, { status: 400 })
    }

    const finalJobIdsToUnlock = lockedJobs.slice(0, affordableCount).map(job => job.id);
    const actualCost = affordableCount * 100;

    // 5. ජොබ්ස් ටික Unlock කරනවා
    const { error: unlockError } = await supabaseAuth
      .from('upwork_jobs')
      .update({ is_unlocked: true })
      .in('id', finalJobIdsToUnlock);

    if (unlockError) throw unlockError;

    // 6. අලුත් Credits ගාණ අප්ඩේට් කරනවා
    const newCredits = currentCredits - actualCost
    await supabaseSniper
      .from('sniper_profiles')
      .update({ available_credits: newCredits })
      .eq('user_email', email)

    return NextResponse.json({ 
      success: true, 
      newCredits: newCredits,
      unlockedCount: affordableCount,
      deductedCredits: actualCost,
      message: `Successfully pulled ${affordableCount} targets!`
    })

  } catch (error: any) {
    console.error("Sniper Deployment API Error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}