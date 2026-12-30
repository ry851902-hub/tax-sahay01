export interface UrlValidationResult {
  isValid: boolean;
  normalizedUrl: string;
  isLocalOrPreview: boolean;
  errorKey: 'invalid_url' | null;
}

const PREVIEW_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\.0\.0\.1$/,
  /^0\.0\.0\.0$/,
  /^\[::1\]$/,
  /\.local$/i,
  /^ais-dev-/i,
  /^ais-pre-/i,
  /-dev\./i,
];

/**
 * Validates that a QR destination URL uses strictly http: or https:
 * and detects ephemeral localhost/preview hosts so posters warn users
 * before printing.
 */
export function validateQrUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { isValid: false, normalizedUrl: '', isLocalOrPreview: false, errorKey: 'invalid_url' };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        isValid: false,
        normalizedUrl: '',
        isLocalOrPreview: false,
        errorKey: 'invalid_url',
      };
    }
    if (!parsed.hostname || parsed.hostname.length > 253) {
      return {
        isValid: false,
        normalizedUrl: '',
        isLocalOrPreview: false,
        errorKey: 'invalid_url',
      };
    }
    const isLocalOrPreview = PREVIEW_HOST_PATTERNS.some((pattern) => pattern.test(parsed.hostname));
    return {
      isValid: true,
      normalizedUrl: parsed.toString().replace(/\/$/, parsed.pathname === '/' && !parsed.search && !parsed.hash ? '' : '/'),
      isLocalOrPreview,
      errorKey: null,
    };
  } catch {
    return {
      isValid: false,
      normalizedUrl: '',
      isLocalOrPreview: false,
      errorKey: 'invalid_url',
    };
  }
}

export function getDefaultSiteUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://tax-sahay.web.app';
}
