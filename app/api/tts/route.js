import { LANGUAGE_CODE_MAP, VOICE_SPEAKER_MAP } from '../../../lib/languages';

export const runtime = 'edge';

const MAX_TTS_CHARS = 1000;

export async function POST(req) {
  try {
    const { text, language, voice } = await req.json();

    if (typeof text !== 'string' || !text.trim() || typeof language !== 'string') {
      return Response.json({ error: 'Invalid input' }, { status: 400 });
    }

    if (!process.env.SARVAM_API_KEY) {
      return Response.json(
        { error: 'Server configuration required: set SARVAM_API_KEY.' },
        { status: 503 }
      );
    }

    const speechText = text.trim().slice(0, MAX_TTS_CHARS);
    const targetLanguageCode = LANGUAGE_CODE_MAP[language] || 'hi-IN';
    const speaker = VOICE_SPEAKER_MAP[voice] || 'shubh';
    const model = process.env.SARVAM_TTS_MODEL || 'bulbul:v3';

    const r = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': process.env.SARVAM_API_KEY,
      },
      body: JSON.stringify({
        text: speechText,
        target_language_code: targetLanguageCode,
        model,
        speaker,
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!r.ok) {
      return Response.json(
        { error: `Sarvam TTS request failed (${r.status}).` },
        { status: 502 }
      );
    }

    const d = await r.json();
    const audio = d.audios?.[0];

    if (typeof audio !== 'string' || !audio) {
      return Response.json({ error: 'Unexpected TTS response.' }, { status: 502 });
    }

    return Response.json({ audio });
  } catch {
    return Response.json({ error: 'Unable to generate audio.' }, { status: 500 });
  }
}
