import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { plan, cycle, email } = await request.json()

    const GUMROAD_USERNAME = "ayodayanil" 

    // Frontend එකෙන් එන දත්ත Simple අකුරු කරනවා
    const planLower = plan.toLowerCase()
    const cycleLower = cycle.toLowerCase() 

    // 🔥 1. Cycle එක අනුව Product ID එක තෝරනවා
    let GUMROAD_PRODUCT_ID = "faansd"; // මේක Monthly Product එකේ ID එක

    if (cycleLower === 'annual') {
      // ඔයා අලුතින් හදන Annual Product එකේ ID එක මෙතනට දාන්න
      GUMROAD_PRODUCT_ID = "jlfei"; 
    }

    // 🔥 2. Plan නම හොයාගන්නවා (දැන් අගට Monthly/Annual කෑලි ඕනෙ නෑ)
    let gumroadVariantName = "Starter"; 
    
    if (planLower.includes('starter')) {
      gumroadVariantName = 'Starter';
    } 
    else if (planLower.includes('professional') || planLower.includes('pro')) {
      gumroadVariantName = 'Professional';
    } 
    else if (planLower.includes('elite')) {
      gumroadVariantName = 'Elite';
    } 
    else if (planLower.includes('byok')) {
      gumroadVariantName = 'BYOK Node';
    }

    // ?variant= පාවිච්චි කරලා අදාල Product එකේ, අදාල Plan එක හරියටම තෝරනවා
    const checkoutUrl = `https://${GUMROAD_USERNAME}.gumroad.com/l/${GUMROAD_PRODUCT_ID}?variant=${encodeURIComponent(gumroadVariantName)}&email=${encodeURIComponent(email)}`

    return NextResponse.json({ checkoutUrl })

  } catch (error) {
    console.error("Gumroad API Error:", error)
    return NextResponse.json({ error: "Failed to generate Gumroad link" }, { status: 500 })
  }
}