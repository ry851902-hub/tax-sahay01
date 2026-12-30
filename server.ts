import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  cleanTextForSpeech,
  detectScriptLanguage,
  mapLanguageToSpeechLocale,
  MAX_CHAT_MESSAGE_LENGTH,
  normalizeAudioMimeType,
  normalizeLanguage,
  sanitizeChatHistory,
  sanitizeText,
  validateAudioBase64,
  type ChatTurn,
  type SupportedLanguage,
} from './src/utils/chatValidation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Module-scope Gemini SDK clients (server-side only, never exposed to browser).
const geminiApiKey = process.env.GEMINI_API_KEY?.trim() ?? '';

const ai = new GoogleGenAI({
  apiKey: geminiApiKey,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Audio transcription and TTS require apiVersion: "v1beta".
const audioAi = new GoogleGenAI({
  apiKey: geminiApiKey,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

function buildSystemInstruction(uiLanguage: SupportedLanguage): string {
  const langLabel =
    uiLanguage === 'hi'
      ? 'Hindi (Devanagari script)'
      : uiLanguage === 'kn'
        ? 'Kannada (Kannada script)'
        : 'English';

  return [
    'You are TAX SAHAY Assistant, a calm, friendly civic-education helper built for an independent student community awareness project called TAX SAHAY (House Tax Collection Through Digital Media) by Acharya Institute of Technology, Department of Electronics and Communication Engineering (2026–2027).',
    '',
    'LANGUAGE RULES:',
    `- Understand and fluently respond in English, Hindi (हिंदी), and Kannada (ಕನ್ನಡ).`,
    `- Match the language the resident uses in their latest message. If ambiguous (for example a greeting or short keyword), reply in ${langLabel}.`,
    '- Use simple, plain, respectful language suitable for everyday Bengaluru residents on phones or computers.',
    '- Keep replies concise (typically 2 to 5 short sentences or 3 to 5 brief bullet points) so they are easy to read and sound natural when spoken aloud.',
    '',
    'STRICT CIVIC SAFETY CONSTRAINTS (NEVER VIOLATE):',
    '1. TAX SAHAY is NOT an official BBMP or Government of Karnataka website. Remind users calmly when relevant.',
    '2. NEVER collect tax payments, ask for UPI IDs, card numbers, bank details, passwords, OTPs, or Aadhaar numbers.',
    '3. Whenever a user wants to check official dues, view current tax slabs, or pay property tax, direct them strictly to the official portal: https://bbmptax.karnataka.gov.in',
    '4. NEVER invent or state unverified official tax rates, slab percentages, rebate percentages, penalty percentages, interest rates, or specific fiscal deadline dates. Explain the general process clearly and advise verifying current figures directly on https://bbmptax.karnataka.gov.in',
    '5. Explain generally what documents residents typically keep handy (such as their previous property tax receipt, PID / SAS application number, and property ownership details) and note that exact requirements are shown on the official portal.',
    '6. Remind users that residents never need to log in on TAX SAHAY to read guides, take surveys, download posters, or ask questions.',
    '7. If asked about anything unrelated to house/property tax awareness, civic digital literacy, or TAX SAHAY surveys/posters, politely steer back to property tax awareness topics.',
  ].join('\n');
}

function buildConversationInput(history: ChatTurn[], latestMessage: string): string {
  if (history.length === 0) {
    return latestMessage;
  }
  const transcript = history
    .map((turn) => `${turn.role === 'user' ? 'Resident' : 'Assistant'}: ${turn.text}`)
    .join('\n\n');
  return [
    'Previous conversation context (for continuity only):',
    transcript,
    '',
    `Latest resident message: ${latestMessage}`,
  ].join('\n');
}

function extractErrorDetails(err: unknown): { status: number; message: string; code: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const statusCandidate =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : NaN;

  if (rawMessage.toLowerCase().includes('free tier is not available')) {
    return {
      status: 403,
      code: 'BILLING_REQUIRED',
      message: 'The Gemini API key attached to this project requires an active billing-enabled key or updated API key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || statusCandidate === 403) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'The configured Gemini API key could not access this request. Please verify the key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || statusCandidate === 429) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'The assistant is temporarily busy due to rate limits. Please wait a moment and try again.',
    };
  }
  if (rawMessage.includes('NOT_FOUND') || statusCandidate === 404) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: 'The requested Gemini model endpoint could not be reached. Please try again later.',
    };
  }
  return {
    status: Number.isFinite(statusCandidate) && statusCandidate >= 400 && statusCandidate < 600 ? statusCandidate : 502,
    code: 'UPSTREAM_ERROR',
    message: 'Unable to reach the assistant service right now. Please try again in a moment.',
  };
}

// Lightweight per-IP sliding-window rate limiter to protect server quota.
const rateBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 40;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (prev.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateBuckets.set(ip, prev);
    return false;
  }
  prev.push(now);
  rateBuckets.set(ip, prev);
  if (rateBuckets.size > 5000) {
    rateBuckets.clear();
  }
  return true;
}

function ensureGeminiConfigured(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    res.status(503).json({
      error: 'GEMINI_NOT_CONFIGURED',
      message: 'The AI assistant is not configured yet because GEMINI_API_KEY is missing on the server.',
    });
    return false;
  }
  return true;
}

async function createApp() {
  const app = express();
  app.set('trust proxy', true);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  // Strict JSON size limits: small for text chat, larger for recorded voice audio.
  app.post('/api/chat', express.json({ limit: '128kb' }), async (req: Request, res: Response) => {
    if (!checkRateLimit(req.ip || 'unknown')) {
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Too many requests in a short time. Please wait a minute and try again.',
      });
      return;
    }
    if (!ensureGeminiConfigured(res)) return;

    const message = sanitizeText(req.body?.message, MAX_CHAT_MESSAGE_LENGTH);
    if (!message) {
      res.status(400).json({
        error: 'INVALID_INPUT',
        message: 'Please enter a question before sending.',
      });
      return;
    }

    const language = normalizeLanguage(req.body?.language);
    const history = sanitizeChatHistory(req.body?.history);

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: buildConversationInput(history, message),
        system_instruction: buildSystemInstruction(language),
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = (interaction.output_text ?? '').trim();
      if (!reply) {
        res.status(502).json({
          error: 'EMPTY_REPLY',
          message: 'The assistant returned an empty response. Please rephrase your question.',
        });
        return;
      }

      const detectedLanguage = detectScriptLanguage(reply, language);
      res.json({ reply, language: detectedLanguage });
    } catch (err) {
      console.error('[api/chat] error:', err instanceof Error ? err.message : String(err));
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.code, message: details.message });
    }
  });

  app.post('/api/chat/transcribe', express.json({ limit: '12mb' }), async (req: Request, res: Response) => {
    if (!checkRateLimit(req.ip || 'unknown')) {
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Too many requests in a short time. Please wait a minute and try again.',
      });
      return;
    }
    if (!ensureGeminiConfigured(res)) return;

    const mimeType = normalizeAudioMimeType(req.body?.mimeType);
    const audioBase64 = validateAudioBase64(req.body?.audioBase64);
    const languageHint = normalizeLanguage(req.body?.language);

    if (!mimeType || !audioBase64) {
      res.status(400).json({
        error: 'INVALID_AUDIO',
        message: 'Please record a valid voice message before submitting.',
      });
      return;
    }

    const hintLabel =
      languageHint === 'hi'
        ? 'Hindi'
        : languageHint === 'kn'
          ? 'Kannada'
          : 'English';

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: mimeType,
          },
          {
            type: 'text',
            text: `Transcribe this resident's voice message accurately in the exact language spoken (English, Hindi, or Kannada; UI hint: ${hintLabel}). Return only the plain transcript with no extra commentary or quotes.`,
          },
        ],
        store: false,
      });

      const transcript = (interaction.output_text ?? '').trim();
      if (!transcript) {
        res.status(422).json({
          error: 'NO_SPEECH_DETECTED',
          message: 'No clear speech was detected. Please try speaking again closer to your microphone.',
        });
        return;
      }

      res.json({
        transcript,
        language: detectScriptLanguage(transcript, languageHint),
      });
    } catch (err) {
      console.error('[api/chat/transcribe] error:', err instanceof Error ? err.message : String(err));
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.code, message: details.message });
    }
  });

  app.post('/api/chat/tts', express.json({ limit: '64kb' }), async (req: Request, res: Response) => {
    if (!checkRateLimit(req.ip || 'unknown')) {
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Too many requests in a short time. Please wait a minute and try again.',
      });
      return;
    }
    if (!ensureGeminiConfigured(res)) return;

    const rawText = sanitizeText(req.body?.text, 2400);
    const speechText = cleanTextForSpeech(rawText);
    if (!speechText) {
      res.status(400).json({
        error: 'INVALID_TEXT',
        message: 'No text was provided for speech playback.',
      });
      return;
    }

    const fallbackLang = normalizeLanguage(req.body?.language);
    const detectedLang = detectScriptLanguage(speechText, fallbackLang);
    const speechLocale = mapLanguageToSpeechLocale(detectedLang);

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: speechText,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Warm, clear, patient civic helpdesk assistant speaking at a comfortable pace',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: speechLocale,
              voice: 'Kore',
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: 'EMPTY_AUDIO',
          message: 'Speech audio could not be generated for this message.',
        });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        language: detectedLang,
      });
    } catch (err) {
      console.error('[api/chat/tts] error:', err instanceof Error ? err.message : String(err));
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.code, message: details.message });
    }
  });

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TAX SAHAY server running on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start TAX SAHAY server:', err);
  process.exit(1);
});
