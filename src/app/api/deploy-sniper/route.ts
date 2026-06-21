import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const targets = body.targets || 1 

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

    const { data: { session } } = await supabaseAuth.auth.getSession()
    if (!session || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    const email = session.user.email

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY! 
    )
    
    // 🔥 FIX: Sniper DB එකට Service Role Key එක පාවිච්චි කරනවා RLS Bypass කරන්න
    const supabaseSniperAdmin = createClient(
      process.env.NEXT_PUBLIC_SNIPER_SUPABASE_URL!,
      process.env.SNIPER_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SNIPER_SUPABASE_ANON_KEY!
    )

    // 1. Get User Profile
    const { data: profile } = await supabaseSniperAdmin
      .from('sniper_profiles')
      .select('available_credits, primary_category, portfolio_links')
      .eq('user_email', email)
      .single()

    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 })

    const currentCredits = profile.available_credits || 0
    if (currentCredits < 100) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })
    
    const userCategory = (profile.primary_category || 'All Categories').toLowerCase().trim();
    const userPortfolio = profile.portfolio_links || '';

    // 2. Fetch ALL Global Jobs 
    const { data: allGlobalJobs, error: fetchError } = await supabaseAdmin
      .from('global_upwork_jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1000) 
      
    if (fetchError || !allGlobalJobs) throw fetchError

    // 3. Category Filter
    let matchedGlobalJobs = allGlobalJobs;
    if (userCategory !== 'all categories') {
        matchedGlobalJobs = allGlobalJobs.filter(job => {
            const jobCat = (job.category || '').toLowerCase().trim();
            return jobCat.includes(userCategory) || userCategory.includes(jobCat);
        });
    }

    // 4. Filter out jobs the user ALREADY unlocked 
    const { data: userUnlockedJobs } = await supabaseAdmin
      .from('upwork_jobs')
      .select('external_link')
      .eq('user_email', email)

    const unlockedLinks = new Set((userUnlockedJobs || []).map(j => j.external_link))
    const freshJobs = matchedGlobalJobs.filter(job => !unlockedLinks.has(job.external_link))

    if (freshJobs.length === 0) {
      return NextResponse.json({ 
        error: `No targets available for "${profile.primary_category}" right now. We have searched older databases as well. Please wait for the next extraction.` 
      }, { status: 404 })
    }

    // 5. Calculate affordable count
    const affordableCount = Math.min(freshJobs.length, Math.floor(currentCredits / 100), targets);
    if (affordableCount === 0) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })

    const jobsToUnlock = freshJobs.slice(0, affordableCount);
    const actualCost = affordableCount * 100;

    // 6. Prepare data
    const insertData = jobsToUnlock.map(job => {
      let finalCoverLetter = job.cover_letter || "";
      if (userPortfolio && userPortfolio !== 'N/A') {
          const firstLink = userPortfolio.split(',')[0].trim();
          finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, firstLink);
      } else {
          finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, "");
      }

      return {
        user_email: email,
        job_title: job.job_title,
        category: job.category,
        external_link: job.external_link,
        budget: job.budget,
        summary: job.summary,
        smart_pricing: job.smart_pricing,
        client_flags: job.client_flags,
        questions: job.questions,
        cover_letter: finalCoverLetter.trim(),
        opportunity_score: job.opportunity_score,
        opportunity_reasons: job.opportunity_reasons,
        win_probability: job.win_probability,
        win_reasons: job.win_reasons,
        scam_signals: job.scam_signals,
        competition_level: job.competition_level,
        budget_reality: job.budget_reality,
        best_time_to_apply: job.best_time_to_apply,
        urgency_level: job.urgency_level,
        scope_creep_risk: job.scope_creep_risk,
        client_psychology: job.client_psychology,
        first_line_hook: job.first_line_hook,
        is_unlocked: true 
      }
    });

    // 7. Insert Custom Jobs
    const { error: insertError } = await supabaseAdmin.from('upwork_jobs').insert(insertData)
    if (insertError) throw insertError

    // 8. Deduct Credits
    const newCredits = currentCredits - actualCost
    await supabaseSniperAdmin.from('sniper_profiles').update({ available_credits: newCredits }).eq('user_email', email)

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