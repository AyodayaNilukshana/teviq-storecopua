import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// 🔥 Bot Token & Admin Chat ID
const TELEGRAM_BOT_TOKEN = "8892898131:AAFzNtpyExwoauIHN_SJ02G2YWDUsDjE23w";
const ADMIN_CHAT_ID = "8737022311";

// 1. Sniper Database Connection (For credits and transactions)
const supabaseUrl = process.env.NEXT_PUBLIC_SNIPER_SUPABASE_URL || "https://placeholder-url.supabase.co";
const supabaseKey = process.env.NEXT_PUBLIC_SNIPER_SUPABASE_ANON_KEY || "placeholder-key"; 
const supabaseSniper = createClient(supabaseUrl, supabaseKey);

// 2. Main Store Database Connection (🔥 NEW: For Dashboard Sync)
const mainSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-url.supabase.co";
const mainSupabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-key"; 
const supabaseMain = createClient(mainSupabaseUrl, mainSupabaseKey);

// Package Credits Map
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

    // 🔴 1. බොත්තමක් එබුවම එන සිග්නල් එක (Callback Query)
    if (body.callback_query) {
      const callbackQuery = body.callback_query;
      const data = callbackQuery.data; 
      const chatId = callbackQuery.message.chat.id;
      const messageId = callbackQuery.message.message_id;

      // Admin ගෙන් ආපු එකක්ද කියලා බලනවා
      if (chatId.toString() !== ADMIN_CHAT_ID) return NextResponse.json({ success: true });

      // 👉 Slip එකෙන් එන "Approve" බොත්තම එබුවම
      if (data.startsWith('approve_tx_')) {
        const txId = data.replace('approve_tx_', '');

        // 1. Transaction එක ගන්නවා
        const { data: tx } = await supabaseSniper.from('payment_transactions').select('*').eq('id', txId).single();
        
        if (tx && tx.status === 'pending') {
          const creditsToAdd = PLAN_CREDITS[tx.plan_name.toLowerCase()] || 0;

          // 2. User ගේ Profile එක Update කරනවා (🔥 BUG 3 FIXED: Profile නැත්නම් අලුතින් හදනවා)
          const { data: profile } = await supabaseSniper.from('sniper_profiles').select('available_credits').eq('user_email', tx.user_email).single();
          
          if (profile) {
            await supabaseSniper.from('sniper_profiles').update({
              available_credits: (profile.available_credits || 0) + creditsToAdd,
              subscription_tier: tx.plan_name.toLowerCase()
            }).eq('user_email', tx.user_email);
          } else {
            await supabaseSniper.from('sniper_profiles').insert([{
              user_email: tx.user_email,
              available_credits: creditsToAdd,
              subscription_tier: tx.plan_name.toLowerCase()
            }]);
          }

          // 3. Transaction Status එක Approved කරනවා
          await supabaseSniper.from('payment_transactions').update({ status: 'approved' }).eq('id', txId);

          // 4. Main Database එක Update කරනවා (🔥 BUG 1 FIXED: Dashboard එකේ ඇප් එක පෙන්වීම)
          const { data: existingSub } = await supabaseMain.from('user_subscriptions')
            .select('id').eq('user_email', tx.user_email).eq('app_id', 'upwork-sniper').single();

          if (existingSub) {
            await supabaseMain.from('user_subscriptions').update({ status: 'active' }).eq('id', existingSub.id);
          } else {
            await supabaseMain.from('user_subscriptions').insert([{
              user_email: tx.user_email,
              app_id: 'upwork-sniper',
              status: 'active'
            }]);
          }

          // 5. Telegram Message එක Update කරනවා (HTML වලින්)
          const originalCaption = callbackQuery.message.caption || `💰 Payment Approved for ${tx.user_email}`;
          await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/editMessageCaption`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              message_id: messageId,
              caption: `${originalCaption}\n\n✅ <b>APPROVED</b> (Added ${creditsToAdd} Credits)`,
              parse_mode: 'HTML',
              reply_markup: { inline_keyboard: [] } 
            })
          });
        }
      }

      // 👉 Admin ගේ මෙනු එකෙන් Manual Package එකක් Active කරද්දි
      if (data.startsWith('act:')) {
        const parts = data.split(':'); 
        const plan = parts[1];
        const email = parts[3];
        const creditsToAdd = PLAN_CREDITS[plan] || 0;

        // 1. Sniper Profile Update (BUG 3 FIXED)
        const { data: profile } = await supabaseSniper.from('sniper_profiles').select('available_credits').eq('user_email', email).single();
        
        if (profile) {
          await supabaseSniper.from('sniper_profiles').update({
            available_credits: (profile.available_credits || 0) + creditsToAdd,
            subscription_tier: plan
          }).eq('user_email', email);
        } else {
          await supabaseSniper.from('sniper_profiles').insert([{
            user_email: email,
            available_credits: creditsToAdd,
            subscription_tier: plan
          }]);
        }

        // 2. Main Database Update (BUG 1 FIXED)
        const { data: existingSub } = await supabaseMain.from('user_subscriptions')
          .select('id').eq('user_email', email).eq('app_id', 'upwork-sniper').single();

        if (existingSub) {
          await supabaseMain.from('user_subscriptions').update({ status: 'active' }).eq('id', existingSub.id);
        } else {
          await supabaseMain.from('user_subscriptions').insert([{
            user_email: email,
            app_id: 'upwork-sniper',
            status: 'active'
          }]);
        }

        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/editMessageText`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            message_id: messageId,
            text: `✅ Successfully activated <b>${plan.toUpperCase()}</b> for ${email}!\nAdded ${creditsToAdd} Credits.`,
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

    // 🔴 2. Admin ටයිප් කරලා යවන මැසේජ් (Email එක ගැහුවම)
    if (body.message && body.message.text) {
      const text = body.message.text.trim();
      const chatId = body.message.chat.id;

      if (chatId.toString() !== ADMIN_CHAT_ID) return NextResponse.json({ success: true });

      if (text.includes('@') && text.includes('.')) {
        const email = text;

        const { data: profile } = await supabaseSniper.from('sniper_profiles').select('*').eq('user_email', email).single();

        if (profile) {
          const messageText = `👤 <b>User Found:</b>\n📧 Email: ${email}\n🏆 Current Tier: ${profile.subscription_tier?.toUpperCase() || 'None'}\n💰 Credits: ${profile.available_credits || 0}\n\n<b>Select a package to activate for this user:</b>`;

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
            body: JSON.stringify({
              chat_id: chatId,
              text: messageText,
              parse_mode: 'HTML',
              reply_markup: keyboard
            })
          });
        } else {
          // අලුත් යූසර් කෙනෙක් වුණත් ප්ලෑන් එකක් දෙන්න පුළුවන් වෙන්න ඕනේ නිසා, මෙනු එක අනිවාර්යයෙන්ම එවනවා
          const messageText = `⚠️ <b>New User Detected</b>\n📧 Email: ${email}\n(This user has not set up their profile yet, but you can still add credits.)\n\n<b>Select a package to activate:</b>`;
          
          const keyboard = {
            inline_keyboard: [
              [
                { text: "Standard (Mo)", callback_data: `act:standard:mo:${email}` },
                { text: "Standard (Yr)", callback_data: `act:standard:yr:${email}` }
              ],
              [
                { text: "Pro (Mo)", callback_data: `act:pro:mo:${email}` },
                { text: "Pro (Yr)", callback_data: `act:pro:yr:${email}` }
              ]
            ]
          };

          await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: messageText,
              parse_mode: 'HTML',
              reply_markup: keyboard
            })
          });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ success: true }); 
  }
}