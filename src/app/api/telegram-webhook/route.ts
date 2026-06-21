import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// 🔥 Bot Token & Admin Chat ID (මෙතන තිබ්බට අවුලක් නෑ, මේක Backend එකක්)
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "8892898131:AAFzNtpyExwoauIHN_SJ02G2YWDUsDjE23w";
const ADMIN_CHAT_ID = "8737022311";

// 1. Sniper Database Connection
const supabaseUrl = process.env.NEXT_PUBLIC_SNIPER_SUPABASE_URL || "https://placeholder-url.supabase.co";

// 🚨 SECURITY FIX: RLS Bypass කරන්න SERVICE_ROLE_KEY එක පාවිච්චි කරනවා
const supabaseKey = process.env.SNIPER_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SNIPER_SUPABASE_ANON_KEY || "placeholder-key"; 
const supabaseSniper = createClient(supabaseUrl, supabaseKey);

// 2. Main Store Database Connection (🔥 For Dashboard App Sync)
const mainSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-url.supabase.co";
const mainSupabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-key"; 
const supabaseMain = createClient(mainSupabaseUrl, mainSupabaseKey);

const PLAN_CREDITS: Record<string, number> = {
  free: 300,
  standard: 800,
  pro: 3000,
  elite: 7600,
  byok: 999999
};

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.callback_query) {
      const callbackQuery = body.callback_query;
      const data = callbackQuery.data; 
      const chatId = callbackQuery.message.chat.id;
      const messageId = callbackQuery.message.message_id;

      if (chatId.toString() !== ADMIN_CHAT_ID) return NextResponse.json({ success: true });

      // 👉 1. Slip එකෙන් එන "Approve" බොත්තම එබුවම
      if (data.startsWith('approve_tx_')) {
        const txId = data.replace('approve_tx_', '');

        const { data: tx } = await supabaseSniper.from('payment_transactions').select('*').eq('id', txId).single();
        
        if (tx && tx.status === 'pending') {
          const creditsToAdd = PLAN_CREDITS[tx.plan_name.toLowerCase()] || 0;

          // 🔥 CREDITS RESET LOGIC (පරණ ගාණ අයින් කරලා අලුත් ගාණ Overwrite කරයි)
          const { data: profile } = await supabaseSniper.from('sniper_profiles').select('id').eq('user_email', tx.user_email).single();
          
          if (profile) {
            await supabaseSniper.from('sniper_profiles').update({
              available_credits: creditsToAdd, 
              subscription_tier: tx.plan_name.toLowerCase()
            }).eq('user_email', tx.user_email);
          } else {
            await supabaseSniper.from('sniper_profiles').insert([{
              user_email: tx.user_email,
              available_credits: creditsToAdd,
              subscription_tier: tx.plan_name.toLowerCase()
            }]);
          }

          await supabaseSniper.from('payment_transactions').update({ status: 'approved' }).eq('id', txId);

          // 🔥 SUBSCRIPTION SYNC & TIMER RESTART
          const { data: existingSub } = await supabaseMain.from('user_subscriptions')
            .select('id').eq('user_email', tx.user_email).eq('app_id', 'upwork-sniper').single();

          if (existingSub) {
            await supabaseMain.from('user_subscriptions').update({ 
              status: 'active',
              created_at: new Date().toISOString() // ටයිමර් එක රීසෙට් කරයි
            }).eq('id', existingSub.id);
          } else {
            await supabaseMain.from('user_subscriptions').insert([{
              user_email: tx.user_email,
              app_id: 'upwork-sniper',
              status: 'active',
              created_at: new Date().toISOString()
            }]);
          }

          const originalCaption = callbackQuery.message.caption || `💰 Payment Approved for ${tx.user_email}`;
          await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/editMessageCaption`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              message_id: messageId,
              caption: `${originalCaption}\n\n✅ <b>APPROVED</b> (Balance Reset to ${creditsToAdd} Credits)`,
              parse_mode: 'HTML',
              reply_markup: { inline_keyboard: [] } 
            })
          });
        }
      }

      // 👉 2. Admin ගේ මෙනු එකෙන් Manual Package එකක් Active කරද්දි
      if (data.startsWith('act:')) {
        const parts = data.split(':'); 
        const plan = parts[1];
        const cycle = parts[2]; // 'mo' or 'yr'
        const email = parts[3];
        const creditsToAdd = PLAN_CREDITS[plan] || 0;
        const fullCycle = cycle === 'yr' ? 'annual' : 'monthly';

        // 🔥 CREDITS RESET LOGIC
        const { data: profile } = await supabaseSniper.from('sniper_profiles').select('id').eq('user_email', email).single();
        
        if (profile) {
          await supabaseSniper.from('sniper_profiles').update({
            available_credits: creditsToAdd,
            subscription_tier: plan
          }).eq('user_email', email);
        } else {
          await supabaseSniper.from('sniper_profiles').insert([{
            user_email: email,
            available_credits: creditsToAdd,
            subscription_tier: plan
          }]);
        }

        // Frontend එකට Annual ද Monthly ද අඳුරගන්න Dummy Transaction එකක් දානවා
        await supabaseSniper.from('payment_transactions').insert([{
          user_email: email,
          amount: 0,
          plan_name: plan,
          billing_cycle: fullCycle,
          payment_method: 'manual_admin',
          status: 'approved'
        }]);

        // 🔥 SUBSCRIPTION SYNC & TIMER RESTART
        const { data: existingSub } = await supabaseMain.from('user_subscriptions')
          .select('id').eq('user_email', email).eq('app_id', 'upwork-sniper').single();

        if (existingSub) {
          await supabaseMain.from('user_subscriptions').update({ 
            status: 'active',
            created_at: new Date().toISOString()
          }).eq('id', existingSub.id);
        } else {
          await supabaseMain.from('user_subscriptions').insert([{
            user_email: email,
            app_id: 'upwork-sniper',
            status: 'active',
            created_at: new Date().toISOString()
          }]);
        }

        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/editMessageText`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            message_id: messageId,
            text: `✅ Successfully activated <b>${plan.toUpperCase()} (${fullCycle})</b> for ${email}!\nBalance Reset to ${creditsToAdd} Credits.`,
            parse_mode: 'HTML'
          })
        });
      }

      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callback_query_id: callbackQuery.id })
      });
    }

    if (body.message && body.message.text) {
      const text = body.message.text.trim();
      const chatId = body.message.chat.id;

      if (chatId.toString() !== ADMIN_CHAT_ID) return NextResponse.json({ success: true });

      if (text.includes('@') && text.includes('.')) {
        const email = text;
        const { data: profile } = await supabaseSniper.from('sniper_profiles').select('*').eq('user_email', email).single();

        const messageText = profile 
          ? `👤 <b>User Found:</b>\n📧 Email: ${email}\n🏆 Current Tier: ${profile.subscription_tier?.toUpperCase() || 'None'}\n💰 Credits: ${profile.available_credits || 0}\n\n<b>Select a package to activate for this user:</b>`
          : `⚠️ <b>New User Detected</b>\n📧 Email: ${email}\n(This user has not set up their profile yet, but you can still add credits.)\n\n<b>Select a package to activate:</b>`;

        const keyboard = {
          inline_keyboard: [
            [
              { text: "Standard (Mo)", callback_data: `act:standard:mo:${email}` },
              { text: "Standard (Yr)", callback_data: `act:standard:yr:${email}` }
            ],
            [
              { text: "Pro (Mo)", callback_data: `act:pro:mo:${email}` },
              { text: "Pro (Yr)", callback_data: `act:pro:yr:${email}` }
            ],
            [
              { text: "Elite (Mo)", callback_data: `act:elite:mo:${email}` },
              { text: "Elite (Yr)", callback_data: `act:elite:yr:${email}` }
            ]
          ]
        };

        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text: messageText, parse_mode: 'HTML', reply_markup: keyboard })
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ success: true }); 
  }
}