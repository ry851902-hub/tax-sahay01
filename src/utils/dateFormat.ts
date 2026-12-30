import type { FirestoreTimestampLike, LanguageCode } from '../types/models';

const LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
};

/**
 * Safely converts a Firestore Timestamp, seconds object, or ISO fallback string
 * into a human-readable date/time without crashing on pending server timestamps.
 */
export function formatSubmissionDate(
  timestamp: FirestoreTimestampLike | null | undefined,
  fallbackIso: string | undefined,
  language: LanguageCode = 'en'
): string {
  let date: Date | null = null;

  if (timestamp && typeof timestamp.toDate === 'function') {
    const candidate = timestamp.toDate();
    if (!Number.isNaN(candidate.getTime())) {
      date = candidate;
    }
  } else if (timestamp && typeof timestamp.seconds === 'number') {
    const candidate = new Date(timestamp.seconds * 1000);
    if (!Number.isNaN(candidate.getTime())) {
      date = candidate;
    }
  }

  if (!date && fallbackIso) {
    const candidate = new Date(fallbackIso);
    if (!Number.isNaN(candidate.getTime())) {
      date = candidate;
    }
  }

  if (!date) {
    return '—';
  }

  try {
    return new Intl.DateTimeFormat(LOCALE_MAP[language], {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function getExportDateSlug(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
