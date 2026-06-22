import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

// 🔥 Ultra-Fast, Block-Resistant AI Generator (With Auto-Retry)
async function generatePersonalizedProposal(job: any, profile: any, retryCount = 0): Promise<any> {
  const prompt = `You are a master direct-response copywriter and an expert in "${profile.primary_category}". Your goal is to write a highly persuasive, results-focused cover letter that a top 1% freelancer can copy and paste to get an interview.

CLIENT'S JOB POSTING:
- Title: ${job.job_title}
- Description: ${job.raw_description || job.summary}

FREELANCER PROFILE (Use this to personalize the proposal):
- Skills: ${profile.skills || 'General Expertise'}
- Background/Bio: ${profile.bio || 'Experienced Professional'}

STRICT RULES FOR THE COVER LETTER (THE "HONEST PAS" FRAMEWORK):
1. ZERO AI FLUFF: No "I hope this finds you well" or "I am writing to apply". Sound like a highly skilled, confident human expert.
2. THE HOOK (First Line): Start directly by diagnosing their core problem or identifying what they actually need. 
   - Example: "Most ${profile.primary_category} freelancers focus on [basic task]. Based on your description, you need someone who focuses on [business result]."
3. THE SOLUTION & PROOF (Body): Briefly explain how you approach this using the Freelancer Profile provided. Focus on business results, strategy, and efficient execution. Use bullet points if it helps readability. Do NOT use fake years of experience.
4. PORTFOLIO PLACEHOLDER: You must include exactly this text: "[Insert Link to Portfolio]"
5. THE CLOSING: End with exactly ONE relevant question about their project or business to start a conversation.
6. LENGTH: 80 - 150 words. Extremely concise and impactful.

STRICT RULES FOR SMART PRICING:
- MUST BE EXTREMELY SHORT (Max 5 words). 
- E.g., "$30/hr - Fair Value" OR "$250 Fixed - Scope Based".

Return ONLY a valid JSON object matching exactly this structure:
{
  "smart_pricing": "<Short pricing string>",
  "client_flags": "<🟢 Green: 1 positive | 🚩 Red: 1 risk>",
  "questions": ["<1 highly technical question to ask the client>"],
  "cover_letter": "<The finalized cover letter following the rules above>",
  "opportunity_score": <Integer 80-100>,
  "opportunity_reasons": ["<Why this freelancer is perfect for this>"],
  "win_probability": <Integer 80-100>,
  "win_reasons": ["<Why they will hire this freelancer>"],
  "competition_level": "<High | Medium | Low>",
  "budget_reality": "<Underpaying | Fair | Premium>",
  "best_time_to_apply": "<Immediately | Low Urgency>",
  "urgency_level": "<Urgent | Normal>",
  "scope_creep_risk": <Integer 0-100>,
  "client_psychology": "<What is the client's true pain point here?>",
  "first_line_hook": "<A 1-sentence punchy hook diagnosing their problem without greetings>"
}`;

  try {
    // 🔥 FIX: Clean, correct URL. No brackets!
    const res = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: prompt }],
        jsonMode: true,
        model: "gpt-4o"
      })
    });

    if (!res.ok) {
      throw new Error(`API Rate Limit or Server Error: ${res.status}`);
    }
    
    const data = await res.json();
    let text = data?.choices?.[0]?.message?.content || "";
    
    // 🔥 BULLETPROOF JSON EXTRACTOR: AI එක මොන විකාර ලිව්වත් මේකෙන් අල්ලගන්නවා!
    const startIndex = text.indexOf('{');
    const endIndex = text.lastIndexOf('}');
    
    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
        text = text.substring(startIndex, endIndex + 1);
        return JSON.parse(text);
    } else {
        throw new Error("No JSON found in response");
    }
  } catch (error) {
    // 🔥 AUTO-RECOVERY: Block වුණොත් හරි අවුලක් ගියොත් තත්පර 3ක් ඉඳලා ආයෙත් Try කරනවා! (උපරිම 3 පාරක්)
    if (retryCount < 3) {
        console.log(`⚠️ AI Attempt ${retryCount + 1} failed for ${job.job_title}. Retrying in 3 seconds...`);
        // Wait for 3 seconds before trying again
        await new Promise(resolve => setTimeout(resolve, 3000));
        return generatePersonalizedProposal(job, profile, retryCount + 1);
    }
    console.error("❌ AI Generation completely failed for job:", job.job_title, error);
    return null; 
  }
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
    
    const supabaseSniperAdmin = createClient(
      process.env.NEXT_PUBLIC_SNIPER_SUPABASE_URL!,
      process.env.SNIPER_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SNIPER_SUPABASE_ANON_KEY!
    )

    // 1. Get User Profile 
    const { data: profile } = await supabaseSniperAdmin
      .from('sniper_profiles')
      .select('available_credits, primary_category, portfolio_links, bio, skills')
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

    // 6. 🔥 THE MAGIC: Generate proposals SEQUENTIALLY with a Queue!
    const processedJobsRaw = [];
    
    for (const job of jobsToUnlock) {
      const aiData = await generatePersonalizedProposal(job, profile);
      
      if (aiData) {
        // Portfolio Link Replacement
        let finalCoverLetter = aiData.cover_letter || "";
        if (userPortfolio && userPortfolio !== 'N/A') {
            const firstLink = userPortfolio.split(',')[0].trim();
            finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, firstLink);
        } else {
            finalCoverLetter = finalCoverLetter.replace(/\[Insert Link to Portfolio\]/g, "");
        }

        processedJobsRaw.push({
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
        });
      }
      
      // 🔥 SMART QUEUE: තත්පර 1.5ක පරතරයක් තියලා ඊළඟ එක යවනවා (Block වෙන එක 100% ක් නතර කරන්න)
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    // 7. Check if anything was successfully generated
    if (processedJobsRaw.length === 0) {
      return NextResponse.json({ error: "AI Engine failed to generate proposals (API Rate Limit). Please try again in a few minutes. No credits were deducted." }, { status: 500 })
    }

    // 8. Insert Custom Personalized Jobs
    const { error: insertError } = await supabaseAdmin.from('upwork_jobs').insert(processedJobsRaw)
    if (insertError) throw insertError

    // 9. Deduct Credits (Only for successfully generated ones)
    const actualCost = processedJobsRaw.length * 100;
    const newCredits = currentCredits - actualCost
    await supabaseSniperAdmin.from('sniper_profiles').update({ available_credits: newCredits }).eq('user_email', email)

    return NextResponse.json({ 
      success: true, 
      newCredits: newCredits,
      unlockedCount: processedJobsRaw.length,
      deductedCredits: actualCost,
      message: `Successfully generated and pulled ${processedJobsRaw.length} targets!`
    })

  } catch (error: any) {
    console.error("Sniper Deployment API Error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}