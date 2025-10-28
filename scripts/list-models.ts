import 'dotenv/config';
import fetch from 'node-fetch';

function getKey(): string {
  return (
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    ''
  );
}

async function main() {
  const key = getKey();
  if (!key) {
    console.error('Missing GOOGLE_API_KEY (or GEMINI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY).');
    process.exit(1);
  }

  const url = 'https://generativelanguage.googleapis.com/v1/models';
  try {
    const res = await fetch(url, {
      headers: { 'x-goog-api-key': key },
      timeout: 15000 as any,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`ListModels ${res.status}: ${text}`);
    }
    const json: any = await res.json();
    const models: any[] = Array.isArray(json.models) ? json.models : [];
    if (!models.length) {
      console.log('No models returned.');
      return;
    }

    // Sort by display name then name for readability
    models.sort((a, b) => String(a.displayName).localeCompare(String(b.displayName)) || String(a.name).localeCompare(String(b.name)));

    console.log('\nAvailable Gemini models (v1):');
    console.log('name\tdisplayName\tsupports(generateContent)\tinputTokens\toutputTokens');
    for (const m of models) {
      const name: string = String(m.name || '');
      const sanitized = name.replace(/^models\//, '');
      const display = String(m.displayName || '');
      const methods: string[] = Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
      const supportsGen = methods.includes('generateContent') ? 'yes' : 'no';
      const inTok = m.inputTokenLimit ?? '';
      const outTok = m.outputTokenLimit ?? '';
      console.log(`${sanitized}\t${display}\t${supportsGen}\t${inTok}\t${outTok}`);
    }

    console.log('\nTip: set MODEL_ID in your .env to one of the names above (without the "models/" prefix).');
  } catch (err: any) {
    console.error('ListModels error:', err?.message || err);
    process.exit(1);
  }
}

main();

