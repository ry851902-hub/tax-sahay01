/**
 * Pure phone number & OTP validation helpers for Administrator Phone OTP login.
 */

const E164_REGEX = /^\+[1-9]\d{6,14}$/;
const INDIAN_MOBILE_10_REGEX = /^[6-9]\d{9}$/;
const INDIAN_MOBILE_91_REGEX = /^91[6-9]\d{9}$/;
const OTP_6_REGEX = /^\d{6}$/;

/**
 * Normalizes user-entered phone numbers to strict E.164 format for Firebase Phone Auth.
 * - 10-digit Indian mobile numbers starting with 6–9 default to `+91`.
 * - 12-digit numbers starting with `91` + valid Indian mobile prefix normalize to `+91...`.
 * - Explicit international E.164 numbers (e.g., `+16505551234` for Firebase test numbers) are preserved.
 * Returns `null` if invalid.
 */
export function normalizePhoneToE164(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const stripped = raw.replace(/[\s\-().]/g, '');
  if (!stripped) return null;

  if (stripped.startsWith('+')) {
    return E164_REGEX.test(stripped) ? stripped : null;
  }

  if (INDIAN_MOBILE_10_REGEX.test(stripped)) {
    return `+91${stripped}`;
  }

  if (INDIAN_MOBILE_91_REGEX.test(stripped)) {
    return `+${stripped}`;
  }

  return null;
}

/**
 * Keeps only ASCII digits and caps the length to 6 for OTP code entry.
 */
export function sanitizeOtpInput(raw: string): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\D/g, '').slice(0, 6);
}

/**
 * Checks whether an OTP string contains exactly 6 numeric digits.
 */
export function isValidOtpCode(raw: string): boolean {
  return OTP_6_REGEX.test(raw);
}

/**
 * Masks an E.164 phone number for safe display in the UI (e.g. `+91 •••••• 3210`).
 */
export function maskPhoneNumber(e164: string): string {
  if (!e164 || e164.length < 6) return e164;
  const last4 = e164.slice(-4);
  if (e164.startsWith('+91') && e164.length === 13) {
    return `+91 •••••• ${last4}`;
  }
  const plusMatch = e164.match(/^(\+\d{1,3})/);
  const prefix = plusMatch ? plusMatch[1] : '';
  return `${prefix} •••••• ${last4}`.trim();
}
