export type SupportedLanguage = 'en' | 'hi' | 'kn';

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export const MAX_CHAT_MESSAGE_LENGTH = 1500;
export const MAX_CHAT_HISTORY_TURNS = 10;
export const MAX_TTS_TEXT_LENGTH = 1200;
export const MAX_AUDIO_BASE64_LENGTH = 8 * 1024 * 1024; // ~6 MB binary audio

export const ALLOWED_AUDIO_MIME_TYPES = new Set<string>([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/aac',
  'audio/flac',
]);

export function normalizeLanguage(input: unknown): SupportedLanguage {
  if (input === 'hi' || input === 'kn' || input === 'en') {
    return input;
  }
  return 'en';
}

/**
 * Normalizes audio MIME types such as "audio/webm;codecs=opus" -> "audio/webm".
 * Returns null if the MIME type is not in the allowlist.
 */
export function normalizeAudioMimeType(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const base = raw.split(';')[0]?.trim().toLowerCase() ?? '';
  if (!base || !ALLOWED_AUDIO_MIME_TYPES.has(base)) {
    return null;
  }
  return base === 'audio/x-wav' ? 'audio/wav' : base;
}

/**
 * Cleans user or model chat text by trimming whitespace and stripping null bytes.
 */
export function sanitizeText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/\0/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates and caps multi-turn conversation history for stateless replay.
 */
export function sanitizeChatHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const valid: ChatTurn[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const text = sanitizeText((item as { text?: unknown }).text, MAX_CHAT_MESSAGE_LENGTH);
    if ((role === 'user' || role === 'assistant') && text.length > 0) {
      valid.push({ role, text });
    }
  }
  return valid.slice(-MAX_CHAT_HISTORY_TURNS);
}

/**
 * Lightly strips markdown formatting characters so TTS reads natural sentences
 * instead of pronouncing asterisks, hashes, or raw URL syntax.
 */
export function cleanTextForSpeech(input: string, maxLength = MAX_TTS_TEXT_LENGTH): string {
  return sanitizeText(input, maxLength * 2)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
    .replace(/https?:\/\/bbmptax\.karnataka\.gov\.in\/?/gi, 'the official BBMP property tax portal')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[*_`#>~]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Maps UI language to a BCP-47 speech locale for Gemini TTS.
 */
export function mapLanguageToSpeechLocale(lang: SupportedLanguage): string {
  switch (lang) {
    case 'hi':
      return 'hi-IN';
    case 'kn':
      return 'kn-IN';
    case 'en':
    default:
      return 'en-IN';
  }
}

/**
 * Detects script predominantly present in a reply so TTS can match the spoken
 * answer's language even if the user typed in a language different from UI state.
 */
export function detectScriptLanguage(text: string, fallback: SupportedLanguage): SupportedLanguage {
  const kannadaCount = (text.match(/[\u0C80-\u0CFF]/g) ?? []).length;
  const devanagariCount = (text.match(/[\u0900-\u097F]/g) ?? []).length;
  const latinCount = (text.match(/[A-Za-z]/g) ?? []).length;

  if (kannadaCount > 4 && kannadaCount >= devanagariCount) return 'kn';
  if (devanagariCount > 4 && devanagariCount > kannadaCount) return 'hi';
  if (latinCount > 12 && kannadaCount < 3 && devanagariCount < 3) return 'en';
  return fallback;
}

/**
 * Validates that a base64 audio payload contains only safe base64 characters
 * and fits within size limits.
 */
export function validateAudioBase64(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_AUDIO_BASE64_LENGTH) return null;
  // Reject data-URL prefixes if caller forgot to strip them; strip cleanly here.
  const withoutPrefix = trimmed.includes(',') ? trimmed.split(',').slice(1).join(',') : trimmed;
  if (!withoutPrefix || withoutPrefix.length < 32) return null;
  if (!/^[A-Za-z0-9+/=\s]+$/.test(withoutPrefix)) return null;
  return withoutPrefix.replace(/\s+/g, '');
}
