import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    // 🔒 මෙතනට ඔයාගේ Tokens දාන්න. එතකොට Frontend එකේ කාටවත් මේවා පේන්නේ නෑ.
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "8892898131:AAFzNtpyExwoauIHN_SJ02G2YWDUsDjE23w";
    const SETTINGS_BOT_TOKEN = process.env.SETTINGS_TELEGRAM_BOT_TOKEN || "8864746247:AAHG903u8hV-ySMgXO-eQw3VVT2dLUPqoTM";
    
    const action = formData.get('action');

    // Action 1: Billing Slip එක යැවීම
    if (action === 'sendDocument') {
      formData.delete('action');
      const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      return NextResponse.json(data);
    }

    // Action 2: Settings වලදී Username එක Verify කිරීම
    if (action === 'getUpdates') {
      const res = await fetch(`https://api.telegram.org/bot${SETTINGS_BOT_TOKEN}/getUpdates`);
      const data = await res.json();
      return NextResponse.json(data);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error("Telegram API Error:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}