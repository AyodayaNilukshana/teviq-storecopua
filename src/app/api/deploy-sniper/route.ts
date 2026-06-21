import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createSniperClient } from '@/utils/supabase-sniper'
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
    const supabaseSniper = createSniperClient()

    // 1. Get User Profile (Credits & Category)
    const { data: profile } = await supabaseSniper
      .from('sniper_profiles')
      .select('available_credits, primary_category, portfolio_links')
      .eq('user_email', email)
      .single()

    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 })

    const currentCredits = profile.available_credits || 0
    if (currentCredits < 100) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })
    
    // User ගේ Category එක පොඩි අකුරු වලට හරවනවා ලේසියෙන් හොයන්න
    const userCategory = (profile.primary_category || 'All Categories').toLowerCase().trim();
    const userPortfolio = profile.portfolio_links || '';

    // 2. Fetch ALL Global Jobs (SQL වලින් ෆිල්ටර් කරන්නේ නෑ, ඔක්කොම අදිනවා)
    const { data: allGlobalJobs, error: fetchError } = await supabaseAdmin
      .from('global_upwork_jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300) // අන්තිම ජොබ්ස් 300 ගන්නවා
      
    if (fetchError || !allGlobalJobs) throw fetchError

    // 🔥 3. THE BULLETPROOF JAVASCRIPT FILTER
    let matchedGlobalJobs = allGlobalJobs;
    
    if (userCategory !== 'all categories') {
        matchedGlobalJobs = allGlobalJobs.filter(job => {
            const jobCat = (job.category || '').toLowerCase().trim();
            // Category එකේ පොඩි කෑල්ලක් හරි මැච් වෙනවද බලනවා (උදා: "Graphic" සහ "Graphic Design")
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
        error: `No new targets available for "${profile.primary_category}" right now. Please wait for the next AI extraction cycle.` 
      }, { status: 404 })
    }

    // 5. Calculate affordable count
    const affordableCount = Math.min(freshJobs.length, Math.floor(currentCredits / 100), targets);
    if (affordableCount === 0) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })

    const jobsToUnlock = freshJobs.slice(0, affordableCount);
    const actualCost = affordableCount * 100;

    // 6. Copy the Global Job to the User's Table (And Inject Custom Portfolio!)
    const insertData = jobsToUnlock.map(job => {
      let finalCoverLetter = job.cover_letter || "";
      
      // User ගේ Portfolio ලින්ක් එක Cover Letter එකේ [Insert Link to Portfolio] තියෙන තැනට දානවා
      if (userPortfolio && userPortfolio !== 'N/A') {
          const firstLink = userPortfolio.split(',')[0].trim();
          finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, firstLink);
      } else {
          // Link එකක් නැත්නම් ඒ Placeholder එක මකලා දානවා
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
        is_unlocked: true // Instantly unlocked for this user
      }
    });

    const { error: insertError } = await supabaseAdmin.from('upwork_jobs').insert(insertData)
    if (insertError) throw insertError

    // 7. Deduct Credits
    const newCredits = currentCredits - actualCost
    await supabaseSniper.from('sniper_profiles').update({ available_credits: newCredits }).eq('user_email', email)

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