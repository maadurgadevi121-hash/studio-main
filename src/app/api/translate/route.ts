import { NextResponse } from 'next/server';
import { translate } from '@/ai/flows/translate';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, target } = body || {};
    if (!text || !target) {
      return NextResponse.json(
        { ok: false, error: 'missing text or target' },
        { status: 400 }
      );
    }

    // Use the translation flow
    try {
      const result = await translate({ text, target });
      return NextResponse.json({
        ok: true,
        translated: result.translated,
        target: result.target
      });
    } catch (err) {
      console.error('Translation error:', err);
      return NextResponse.json(
        { ok: false, error: 'translation failed', translated: text },
        { status: 500 }
      );
    }
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: 'invalid json' },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, msg: 'translate endpoint active' });
}
