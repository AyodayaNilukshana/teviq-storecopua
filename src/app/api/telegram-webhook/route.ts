import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// 🔥 Bot Token & Admin Chat ID
const TELEGRAM_BOT_TOKEN = "8892898131:AAFzNtpyExwoauIHN_SJ02G2YWDUsDjE23w";
const ADMIN_CHAT_ID = "8737022311";

const supabaseUrl = process.env.NEXT_PUBLIC_SNIPER_SUPABASE_URL || "https://placeholder-url.supabase.co";
const supabaseKey = process.env.NEXT_PUBLIC_SNIPER_SUPABASE_ANON_KEY || "placeholder-key"; 
const supabaseSniper = createClient(supabaseUrl, supabaseKey);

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

      if (data.startsWith('approve_tx_')) {
        const txId = data.replace('approve_tx_', '');

        const { data: tx } = await supabaseSniper.from('payment_transactions').select('*').eq('id', txId).single();
        if (tx && tx.status === 'pending') {
          const creditsToAdd = PLAN_CREDITS[tx.plan_name.toLowerCase()] || 0;

          const { data: profile } = await supabaseSniper.from('sniper_profiles').select('available_credits').eq('user_email', tx.user_email).single();
          const currentCredits = profile?.available_credits || 0;

          await supabaseSniper.from('sniper_profiles').update({
            available_credits: currentCredits + creditsToAdd,
            subscription_tier: tx.plan_name.toLowerCase()
          }).eq('user_email', tx.user_email);

          await supabaseSniper.from('payment_transactions').update({ status: 'approved' }).eq('id', txId);

          // 🔥 මෙන්න මේකයි අලුත් කෑල්ල (HTML වලින් වැඩ කරන්නේ)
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

      if (data.startsWith('act:')) {
        const parts = data.split(':'); 
        const plan = parts[1];
        const email = parts[3];
        const creditsToAdd = PLAN_CREDITS[plan] || 0;

        const { data: profile } = await supabaseSniper.from('sniper_profiles').select('available_credits').eq('user_email', email).single();
        const currentCredits = profile?.available_credits || 0;

        await supabaseSniper.from('sniper_profiles').update({
          available_credits: currentCredits + creditsToAdd,
          subscription_tier: plan
        }).eq('user_email', email);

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

    if (body.message && body.message.text) {
      const text = body.message.text.trim();
      const chatId = body.message.chat.id;

      if (chatId.toString() !== ADMIN_CHAT_ID) return NextResponse.json({ success: true });

      if (text.includes('@') && text.includes('.')) {
        const email = text;

        const { data: profile } = await supabaseSniper.from('sniper_profiles').select('*').eq('user_email', email).single();

        if (profile) {
          // HTML පාවිච්චි කරලා ලියපු Admin Message එක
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
          await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: `❌ User profile not found for ${email}. Have they logged into the Sniper app yet?`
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