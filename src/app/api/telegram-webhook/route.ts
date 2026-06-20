import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// 🔥 Bot Token & Admin Chat ID
const TELEGRAM_BOT_TOKEN = "8892898131:AAFzNtpyExwoauIHN_SJ02G2YWDUsDjE23w";
const ADMIN_CHAT_ID = "8737022311";

// 🔥 Fix: Fallback URL for Build Time (or use existing createSniperClient)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL_SNIPER || "https://placeholder-url.supabase.co";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY_SNIPER || "placeholder-key"; 
const supabaseSniper = createClient(supabaseUrl, supabaseKey);

// Package Credits Map
// ... (ෆයිල් එකේ ඉතුරු ටික එහෙම්මම තියන්න) ...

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
      const data = callbackQuery.data; // e.g. "approve_tx_123" or "act:pro:monthly:user@abc.com"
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

          // 2. User ගේ Profile එක Update කරනවා
          const { data: profile } = await supabaseSniper.from('sniper_profiles').select('available_credits').eq('user_email', tx.user_email).single();
          const currentCredits = profile?.available_credits || 0;

          await supabaseSniper.from('sniper_profiles').update({
            available_credits: currentCredits + creditsToAdd,
            subscription_tier: tx.plan_name.toLowerCase()
          }).eq('user_email', tx.user_email);

          // 3. Transaction Status එක Approved කරනවා
          await supabaseSniper.from('payment_transactions').update({ status: 'approved' }).eq('id', txId);

          // 4. Telegram Message එක Update කරනවා (බොත්තම අයින් කරලා Approved කියලා දානවා)
          await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/editMessageCaption`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              message_id: messageId,
              caption: callbackQuery.message.caption + `\n\n✅ *APPROVED* (Added ${creditsToAdd} Credits)`,
              parse_mode: 'Markdown',
              reply_markup: { inline_keyboard: [] } // බොත්තම අයින් කරනවා
            })
          });
        }
      }

      // 👉 Admin ගේ මෙනු එකෙන් Manual Package එකක් Active කරද්දි
      if (data.startsWith('act:')) {
        const parts = data.split(':'); // act : plan : cycle : email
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
            text: `✅ Successfully activated *${plan.toUpperCase()}* for ${email}!\nAdded ${creditsToAdd} Credits.`,
            parse_mode: 'Markdown'
          })
        });
      }

      // Telegram එකට OK කියලා යවනවා (Loading එක නවතින්න)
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

      // Email එකක් වගේ නම් ( @ සහ . තියෙනවා නම්)
      if (text.includes('@') && text.includes('.')) {
        const email = text;

        // User ගේ විස්තර DB එකෙන් ගන්නවා
        const { data: profile } = await supabaseSniper.from('sniper_profiles').select('*').eq('user_email', email).single();

        if (profile) {
          const messageText = `👤 *User Found:*\n📧 Email: ${email}\n🏆 Current Tier: ${profile.subscription_tier?.toUpperCase() || 'None'}\n💰 Credits: ${profile.available_credits || 0}\n\n*Select a package to activate for this user:*`;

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
              parse_mode: 'Markdown',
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
    return NextResponse.json({ success: true }); // Always return true to Telegram so it doesn't retry infinitely
  }
}