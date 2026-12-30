export const runtime = 'edge';

export async function POST(req) {
  try {
    const { topic, language, level, mode } = await req.json();

    if (
      typeof topic !== 'string' ||
      !topic.trim() ||
      topic.length > 1000 ||
      ![language, level, mode].every((v) => typeof v === 'string' && v.length < 40)
    ) {
      return Response.json({ error: 'Invalid input' }, { status: 400 });
    }

    if (!process.env.SARVAM_API_KEY) {
      return Response.json(
        { error: 'Server configuration required: set SARVAM_API_KEY.' },
        { status: 503 }
      );
    }

    const modeInstruction =
      mode === 'Quiz'
        ? 'Generate a 5-question quiz with a separate answer key at the end.'
        : 'Explain the topic clearly using simple, relatable examples.';

    const systemPrompt = [
      'You are an age-appropriate educational tutor.',
      'Provide safe, accurate learning content tailored to the requested language and learning level.',
      'Do not request personal information.',
      modeInstruction,
    ].join(' ');

    const r = await fetch('https://api.sarvam.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': process.env.SARVAM_API_KEY,
      },
      body: JSON.stringify({
        model: process.env.SARVAM_MODEL || 'sarvam-105b',
        max_tokens: 4096,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `Topic: ${topic.trim()}\nLanguage: ${language}\nLearning level: ${level}\nMode: ${mode}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!r.ok) {
      return Response.json(
        { error: `Sarvam request failed (${r.status}). Check server configuration.` },
        { status: 502 }
      );
    }

    const d = await r.json();
    const answer = d.choices?.[0]?.message?.content;

    if (typeof answer !== 'string' || !answer.trim()) {
      return Response.json({ error: 'Unexpected model response.' }, { status: 502 });
    }

    return Response.json({ answer });
  } catch {
    return Response.json({ error: 'Unable to process request.' }, { status: 500 });
  }
}
