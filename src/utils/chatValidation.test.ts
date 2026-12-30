import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cleanTextForSpeech,
  detectScriptLanguage,
  mapLanguageToSpeechLocale,
  normalizeAudioMimeType,
  normalizeLanguage,
  sanitizeChatHistory,
  sanitizeText,
  validateAudioBase64,
} from './chatValidation.ts';

test('normalizeLanguage accepts only en, hi, kn and defaults to en', () => {
  assert.equal(normalizeLanguage('hi'), 'hi');
  assert.equal(normalizeLanguage('kn'), 'kn');
  assert.equal(normalizeLanguage('en'), 'en');
  assert.equal(normalizeLanguage('fr'), 'en');
  assert.equal(normalizeLanguage(null), 'en');
});

test('normalizeAudioMimeType strips codec suffixes and enforces allowlist', () => {
  assert.equal(normalizeAudioMimeType('audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(normalizeAudioMimeType('AUDIO/MP4'), 'audio/mp4');
  assert.equal(normalizeAudioMimeType('audio/x-wav'), 'audio/wav');
  assert.equal(normalizeAudioMimeType('text/html'), null);
  assert.equal(normalizeAudioMimeType('application/javascript'), null);
});

test('sanitizeText removes null bytes and caps length', () => {
  assert.equal(sanitizeText('  hello\0world\r\n  ', 20), 'helloworld');
  assert.equal(sanitizeText('abcdef', 3), 'abc');
  assert.equal(sanitizeText(42, 10), '');
});

test('sanitizeChatHistory filters invalid entries and keeps only the latest 10 turns', () => {
  const input = Array.from({ length: 14 }, (_, idx) => ({
    role: idx % 2 === 0 ? 'user' : 'assistant',
    text: `msg-${idx}`,
  }));
  const invalid = [
    { role: 'system', text: 'inject' },
    { role: 'user', text: '   ' },
    null,
    ...input,
  ];
  const result = sanitizeChatHistory(invalid);
  assert.equal(result.length, 10);
  assert.equal(result[0]?.text, 'msg-4');
  assert.equal(result[9]?.text, 'msg-13');
});

test('cleanTextForSpeech removes markdown syntax and reads portal URL naturally', () => {
  const out = cleanTextForSpeech('**Important:** Visit https://bbmptax.karnataka.gov.in now!');
  assert.equal(out.includes('**'), false);
  assert.equal(out.includes('https://'), false);
  assert.equal(out.includes('official BBMP property tax portal'), true);
});

test('detectScriptLanguage identifies Kannada, Devanagari, and English replies', () => {
  assert.equal(detectScriptLanguage('ಬೆಂಗಳೂರು ಆಸ್ತಿ ತೆರಿಗೆ ಬಗ್ಗೆ ಮಾಹಿತಿ', 'en'), 'kn');
  assert.equal(detectScriptLanguage('बेंगलुरु संपत्ति कर की जानकारी', 'en'), 'hi');
  assert.equal(detectScriptLanguage('Please visit the official portal for current rates.', 'hi'), 'en');
  assert.equal(detectScriptLanguage('OK', 'kn'), 'kn');
});

test('mapLanguageToSpeechLocale returns Indian regional locales', () => {
  assert.equal(mapLanguageToSpeechLocale('en'), 'en-IN');
  assert.equal(mapLanguageToSpeechLocale('hi'), 'hi-IN');
  assert.equal(mapLanguageToSpeechLocale('kn'), 'kn-IN');
});

test('validateAudioBase64 accepts valid audio base64 and rejects invalid payloads', () => {
  const sample = 'data:audio/webm;base64,' + 'QUJD'.repeat(20);
  assert.equal(validateAudioBase64(sample), 'QUJD'.repeat(20));
  assert.equal(validateAudioBase64('short'), null);
  assert.equal(validateAudioBase64('<script>alert(1)</script>' + 'A'.repeat(40)), null);
});
