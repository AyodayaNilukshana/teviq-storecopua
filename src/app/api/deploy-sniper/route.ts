import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

// 🔥 HELPER: Safely extract URL from database JSON or String
function extractPortfolioUrl(portfolioData: any): string {
  if (!portfolioData || portfolioData === 'N/A') return "";
  try {
    const parsed = typeof portfolioData === 'string' ? JSON.parse(portfolioData) : portfolioData;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed[0].url || parsed[0].link || parsed[0].name || "";
    }
  } catch (e) {
    return typeof portfolioData === 'string' ? portfolioData.split(',')[0].trim() : "";
  }
  return "";
}

// 🔥 GROQ ENGINE WITH AUTO-RETRY (Bypasses Rate Limits smoothly)
async function generateWithRetry(prompt: string, maxRetries = 3) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey.trim() === "") throw new Error("GROQ API Key is missing. Please add GROQ_API_KEY to your .env file.");

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" } 
      })
    });

    if (groqRes.ok) {
      const data = await groqRes.json();
      return JSON.parse(data.choices[0].message.content);
    }

    if (groqRes.status === 429) {
      console.warn(`Groq Limit Hit! Waiting 8 seconds... (Attempt ${attempt}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, 8000)); // Wait 8s and try again!
      continue;
    }

    const errorData = await groqRes.json().catch(() => ({}));
    throw new Error(`Groq AI Error: ${errorData?.error?.message || groqRes.statusText}`);
  }
  throw new Error("Groq API Rate Limit exceeded after multiple retries.");
}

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
          set(name: string, value: string, options: any) { try { cookieStore.set({ name, value, ...options }) } catch (error) {} },
          remove(name: string, options: any) { try { cookieStore.set({ name, value: '', ...options }) } catch (error) {} },
        },
      }
    )

    const { data: { user } } = await supabaseAuth.auth.getUser()
    if (!user || !user.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const email = user.email

    const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    const supabaseSniperAdmin = createClient(process.env.NEXT_PUBLIC_SNIPER_SUPABASE_URL!, process.env.SNIPER_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SNIPER_SUPABASE_ANON_KEY!)

    // ==============================================================
    // STEP 1: FETCH RAW JOBS (Just gets the targets to process)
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

        if (freshJobs.length === 0) return NextResponse.json({ error: `No targets available right now.` }, { status: 404 })

        const affordableCount = Math.min(freshJobs.length, Math.floor(currentCredits / 100), targets);
        if (affordableCount === 0) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })

        return NextResponse.json({ success: true, rawJobs: freshJobs.slice(0, affordableCount), profile })
    }

    // ==============================================================
    // STEP 2: PROCESS SINGLE JOB (Called one by one from Frontend)
    // ==============================================================
    if (action === 'process_single') {
        const { job, profile } = body;
        if (!job || !profile) return NextResponse.json({ error: "Missing job data." }, { status: 400 });

        // Security check credits for this single operation
        const { data: currentProfile } = await supabaseSniperAdmin.from('sniper_profiles').select('available_credits').eq('user_email', email).single()
        const credits = currentProfile?.available_credits || 0
        if (credits < 100) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })

        const safePortfolioUrl = extractPortfolioUrl(profile.portfolio_links);

        const prompt = `You are a master direct-response copywriter and an expert in "${profile.primary_category}". Your goal is to write a highly persuasive, results-focused cover letter that a top 1% freelancer can copy and paste to get an interview.

CLIENT'S JOB POSTING:
- Title: ${job.job_title}
- Description: ${job.raw_description || job.summary}

FREELANCER PROFILE:
- Skills: ${profile.skills || 'General Expertise'}
- Background/Bio: ${profile.bio || 'Experienced Professional'}

STRICT RULES:
1. ZERO AI FLUFF: No "I hope this finds you well". Sound human.
2. THE HOOK (First Line): Start by diagnosing their core problem.
3. THE SOLUTION & PROOF (Body): Briefly explain how you approach this using the Freelancer Profile provided. 
4. PORTFOLIO PLACEHOLDER: Include exactly: "[Insert Link to Portfolio]"
5. THE CLOSING: End with ONE relevant question.
6. LENGTH: 80 - 150 words. Extremely concise.

Return ONLY a valid JSON object matching exactly this structure:
{
  "smart_pricing": "$30/hr - Fair Value",
  "client_flags": "🟢 Good Target",
  "questions": ["Your technical question here?"],
  "cover_letter": "The cover letter here...",
  "opportunity_score": 90,
  "opportunity_reasons": ["Reason 1"],
  "win_probability": 85,
  "win_reasons": ["Reason 1"],
  "competition_level": "Medium",
  "budget_reality": "Fair",
  "best_time_to_apply": "Immediately",
  "urgency_level": "Normal",
  "scope_creep_risk": 20,
  "client_psychology": "Analysis here...",
  "first_line_hook": "Hook here..."
}`;

        // 1. Generate via Groq with Retry Logic
        const aiData = await generateWithRetry(prompt);

        let finalCoverLetter = aiData.cover_letter || "";
        if (safePortfolioUrl) {
            finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, safePortfolioUrl);
        } else {
            finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, "my Upwork profile");
        }

        const newJobToSave = {
          user_email: email,
          job_title: job.job_title,
          category: job.category,
          external_link: job.external_link,
          budget: job.budget,
          summary: job.summary, 
          smart_pricing: aiData.smart_pricing,
          client_flags: aiData.client_flags,
          questions: aiData.questions,
          cover_letter: finalCoverLetter.trim(),
          opportunity_score: aiData.opportunity_score,
          opportunity_reasons: aiData.opportunity_reasons,
          win_probability: aiData.win_probability,
          win_reasons: aiData.win_reasons,
          scam_signals: job.scam_signals || "Low", 
          competition_level: aiData.competition_level,
          budget_reality: aiData.budget_reality,
          best_time_to_apply: aiData.best_time_to_apply,
          urgency_level: aiData.urgency_level,
          scope_creep_risk: aiData.scope_creep_risk,
          client_psychology: aiData.client_psychology,
          first_line_hook: aiData.first_line_hook,
          is_unlocked: true 
        };

        // 2. Save to Database
        const { data: insertedJob, error: insertError } = await supabaseAdmin.from('upwork_jobs').insert([newJobToSave]).select().single()
        if (insertError) throw insertError

        // 3. Deduct Credits
        const newCredits = credits - 100
        await supabaseSniperAdmin.from('sniper_profiles').update({ available_credits: newCredits }).eq('user_email', email)

        return NextResponse.json({ success: true, newCredits, newJob: insertedJob })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  } catch (error: any) {
    console.error("Sniper Deployment API Error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}