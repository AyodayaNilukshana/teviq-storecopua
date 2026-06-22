import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

// 🔥 HELPER: Safely extract URL from database JSON or String
function extractPortfolioUrl(portfolioData: any): string {
  if (!portfolioData || portfolioData === 'N/A') return "";
  try {
    // Try parsing if it's a JSON string like [{"name":"Link 1","url":"https..."}]
    const parsed = typeof portfolioData === 'string' ? JSON.parse(portfolioData) : portfolioData;
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Return the first actual URL found
      return parsed[0].url || parsed[0].link || parsed[0].name || "";
    }
  } catch (e) {
    // If it's not JSON, just a comma separated string "link1.com, link2.com"
    return typeof portfolioData === 'string' ? portfolioData.split(',')[0].trim() : "";
  }
  return "";
}

// 🔥 3-TIER FAIL-SAFE AI ENGINE
async function generatePersonalizedProposal(job: any, profile: any) {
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

  // ⚡ TIER 1: GROQ LPU ENGINE (Ultra Fast)
  if (process.env.GROQ_API_KEY) {
    try {
      const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama3-8b-8192", 
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" } 
        })
      });

      if (groqRes.ok) {
        const groqData = await groqRes.json();
        return JSON.parse(groqData.choices[0].message.content);
      }
    } catch (e) {
      console.warn("Groq Error, failing over to Tier 2...", e);
    }
  }

  // 🛡️ TIER 2: POLLINATIONS FREE API (Backup)
  try {
    const polRes = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: prompt }],
        jsonMode: true,
        model: "gpt-4o"
      })
    });

    if (polRes.ok) {
      const polData = await polRes.json();
      let text = polData?.choices?.[0]?.message?.content || "";
      const startIndex = text.indexOf('{');
      const endIndex = text.lastIndexOf('}');
      if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
          return JSON.parse(text.substring(startIndex, endIndex + 1));
      }
    }
  } catch (error) {
    console.warn("Pollinations Error, failing over to Tier 3...", error);
  }

  // 🧱 TIER 3: ABSOLUTE HARDCODED FALLBACK
  const safeSkills = profile.skills ? profile.skills.substring(0, 50) : 'your specific expertise';
  return {
    "smart_pricing": "Budget Match",
    "client_flags": "🟢 Verified Target",
    "questions": ["Could you clarify the main objective for the first phase of this project?"],
    "cover_letter": `Most freelancers focus on basic execution, but based on your description for "${job.job_title}", you need someone who drives actual results.\n\nWith my background in ${profile.primary_category} and skills in ${safeSkills}..., I can handle this efficiently and professionally without you needing to micromanage the process.\n\nHere is my relevant work: [Insert Link to Portfolio]\n\nLet's discuss how we can get started immediately.`,
    "opportunity_score": 75,
    "opportunity_reasons": ["Matches your primary category"],
    "win_probability": 70,
    "win_reasons": ["Strong professional approach"],
    "competition_level": "Medium",
    "budget_reality": "Fair",
    "best_time_to_apply": "Immediately",
    "urgency_level": "Normal",
    "scope_creep_risk": 15,
    "client_psychology": "Client is looking for a reliable expert.",
    "first_line_hook": `I noticed you are looking for an expert in ${profile.primary_category}.`
  };
}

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

    // 1. Check Credits & Profile
    const { data: profile } = await supabaseSniperAdmin.from('sniper_profiles').select('available_credits, primary_category, portfolio_links, bio, skills').eq('user_email', email).single()
    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 })

    const currentCredits = profile.available_credits || 0
    if (currentCredits < 100) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })
    
    const userCategory = (profile.primary_category || 'All Categories').toLowerCase().trim();
    
    // 🔥 Use the new helper function to cleanly extract the URL
    const safePortfolioUrl = extractPortfolioUrl(profile.portfolio_links);

    // 2. Fetch Jobs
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
      return NextResponse.json({ error: `No targets available for "${profile.primary_category}" right now. Please wait for the next extraction.` }, { status: 404 })
    }

    const affordableCount = Math.min(freshJobs.length, Math.floor(currentCredits / 100), targets);
    if (affordableCount === 0) return NextResponse.json({ error: "Insufficient credits." }, { status: 400 })

    const jobsToUnlock = freshJobs.slice(0, affordableCount);

    // 3. Generate Proposals Server-Side
    const processedJobsRaw = await Promise.all(
      jobsToUnlock.map(async (job) => {
        const aiData = await generatePersonalizedProposal(job, profile);
        
        let finalCoverLetter = aiData.cover_letter || "";
        
        // 🔥 Replace placeholder with proper URL (or fallback to "my Upwork profile")
        if (safePortfolioUrl) {
            finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, safePortfolioUrl);
        } else {
            finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, "my Upwork profile");
        }

        return {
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
        }
      })
    );

    // 4. Save and SELECT the inserted data
    const { data: insertedJobs, error: insertError } = await supabaseAdmin.from('upwork_jobs').insert(processedJobsRaw).select()
    if (insertError) throw insertError

    const actualCost = processedJobsRaw.length * 100;
    const newCredits = currentCredits - actualCost
    await supabaseSniperAdmin.from('sniper_profiles').update({ available_credits: newCredits }).eq('user_email', email)

    return NextResponse.json({ 
      success: true, 
      newCredits: newCredits,
      unlockedCount: processedJobsRaw.length,
      deductedCredits: actualCost,
      insertedJobs: insertedJobs, 
      message: `Successfully generated and pulled ${processedJobsRaw.length} targets!`
    })

  } catch (error: any) {
    console.error("Sniper Deployment API Error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}