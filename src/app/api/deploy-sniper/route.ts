import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const action = body.action || 'fetch_raw'; 

    const cookieStore = await cookies()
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

    // 🔥 FIX: Warning Fixed! Changed getSession() to getUser() for secure authentication
    const { data: { user } } = await supabaseAuth.auth.getUser()
    if (!user || !user.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const email = user.email

    const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    const supabaseSniperAdmin = createClient(process.env.NEXT_PUBLIC_SNIPER_SUPABASE_URL!, process.env.SNIPER_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SNIPER_SUPABASE_ANON_KEY!)

    // ==============================================================
    // STEP 1: FETCH RAW JOBS 
    // ==============================================================
    if (action === 'fetch_raw') {
        const targets = body.targets || 1 
        
        const { data: profile } = await supabaseSniperAdmin.from('sniper_profiles').select('available_credits, primary_category, portfolio_links, bio, skills').eq('user_email', email).single()
        if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 })

        const currentCredits = profile.available_credits || 0
        if (currentCredits < 100) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })
        
        const userCategory = (profile.primary_category || 'All Categories').toLowerCase().trim();

        const { data: allGlobalJobs, error: fetchError } = await supabaseAdmin.from('global_upwork_jobs').select('*').order('created_at', { ascending: false }).limit(1000) 
        if (fetchError || !allGlobalJobs) throw fetchError

        let matchedGlobalJobs = allGlobalJobs;
        if (userCategory !== 'all categories') {
            matchedGlobalJobs = allGlobalJobs.filter(job => {
                const jobCat = (job.category || '').toLowerCase().trim();
                return jobCat.includes(userCategory) || userCategory.includes(jobCat);
            });
        }

        const { data: userUnlockedJobs } = await supabaseAdmin.from('upwork_jobs').select('external_link').eq('user_email', email)
        const unlockedLinks = new Set((userUnlockedJobs || []).map(j => j.external_link))
        const freshJobs = matchedGlobalJobs.filter(job => !unlockedLinks.has(job.external_link))

        if (freshJobs.length === 0) {
          return NextResponse.json({ error: `No targets available for "${profile.primary_category}" right now.` }, { status: 404 })
        }

        const affordableCount = Math.min(freshJobs.length, Math.floor(currentCredits / 100), targets);
        if (affordableCount === 0) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })

        return NextResponse.json({ success: true, rawJobs: freshJobs.slice(0, affordableCount), profile, currentCredits })
    }

    // ==============================================================
    // STEP 2: SAVE SINGLE JOB (Called by Frontend one by one)
    // ==============================================================
    if (action === 'save_single_job') {
        const { generatedJob } = body;
        if (!generatedJob) return NextResponse.json({ error: "No job provided." }, { status: 400 });

        // Security: Check credits for each single job
        const { data: profile } = await supabaseSniperAdmin.from('sniper_profiles').select('available_credits').eq('user_email', email).single()
        const currentCredits = profile?.available_credits || 0
        
        if (currentCredits < 100) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })

        // Save Job
        const { error: insertError } = await supabaseAdmin.from('upwork_jobs').insert([generatedJob])
        if (insertError) throw insertError

        // Deduct 100 Credits
        const newCredits = currentCredits - 100;
        await supabaseSniperAdmin.from('sniper_profiles').update({ available_credits: newCredits }).eq('user_email', email)

        return NextResponse.json({ success: true, newCredits })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  } catch (error: any) {
    console.error("Sniper API Error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}