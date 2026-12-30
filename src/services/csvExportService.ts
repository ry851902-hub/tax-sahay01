import type {
  AfterSurveyRecord,
  BeforeSurveyRecord,
  FeedbackRecord,
} from '../types/models';
import { formatSubmissionDate, getExportDateSlug } from '../utils/dateFormat';

const UTF8_BOM = '\uFEFF';
const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) and applies strict
 * RFC 4180 quoting so commas, quotes, newlines, Hindi, and Kannada open
 * safely in Microsoft Excel and Google Sheets.
 */
export function escapeCsvCell(value: unknown): string {
  let str = value === null || value === undefined ? '' : String(value);

  if (FORMULA_PREFIX_REGEX.test(str)) {
    str = `'${str}`;
  }

  const needsQuotes = /[",\n\r]/.test(str);
  if (needsQuotes) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvContent(headers: string[], rows: Array<Array<unknown>>): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return UTF8_BOM + [headerLine, ...dataLines].join('\r\n');
}

export function buildBeforeSurveysCsv(records: BeforeSurveyRecord[]): string {
  const headers = [
    'Document ID',
    'Survey Type',
    'Language',
    'Submitted At',
    'Ward / Area',
    'Knows House Tax',
    'Knows Official Portal',
    'Paid Online Before',
    'Confidence Level (1-5)',
    'Knows Required Documents',
    'Primary Challenge',
    'Awareness Score (0-100)',
    'App Version',
  ];

  const rows = records.map((r) => [
    r.id,
    r.surveyType,
    r.language,
    formatSubmissionDate(r.submittedAt, r.clientSubmittedAt, 'en'),
    r.wardOrArea ?? '',
    r.answers?.knowsHouseTax ?? '',
    r.answers?.knowsOfficialPortal ?? '',
    r.answers?.paidOnlineBefore ?? '',
    r.answers?.confidenceLevel ?? '',
    r.answers?.knowsRequiredDocuments ?? '',
    r.answers?.primaryChallenge ?? '',
    r.awarenessScore,
    r.appVersion,
  ]);

  return buildCsvContent(headers, rows);
}

export function buildAfterSurveysCsv(records: AfterSurveyRecord[]): string {
  const headers = [
    'Document ID',
    'Survey Type',
    'Language',
    'Submitted At',
    'Ward / Area',
    'Understands House Tax Now',
    'Knows Official Portal Now',
    'Will Use Official Portal',
    'Confidence Level After (1-5)',
    'Knows Required Documents Now',
    'Most Helpful Feature',
    'Awareness Score (0-100)',
    'App Version',
  ];

  const rows = records.map((r) => [
    r.id,
    r.surveyType,
    r.language,
    formatSubmissionDate(r.submittedAt, r.clientSubmittedAt, 'en'),
    r.wardOrArea ?? '',
    r.answers?.understandsHouseTaxNow ?? '',
    r.answers?.knowsOfficialPortalNow ?? '',
    r.answers?.willUseOfficialPortal ?? '',
    r.answers?.confidenceLevelAfter ?? '',
    r.answers?.knowsRequiredDocumentsNow ?? '',
    r.answers?.mostHelpfulFeature ?? '',
    r.awarenessScore,
    r.appVersion,
  ]);

  return buildCsvContent(headers, rows);
}

export function buildFeedbackCsv(records: FeedbackRecord[]): string {
  const headers = [
    'Document ID',
    'Language',
    'Submitted At',
    'Name',
    'Ward / Area',
    'Overall Rating (1-5)',
    'Ease of Understanding',
    'Language Clarity Rating (1-5)',
    'Suggestions',
    'App Version',
  ];

  const rows = records.map((r) => [
    r.id,
    r.language,
    formatSubmissionDate(r.submittedAt, r.clientSubmittedAt, 'en'),
    r.name ?? '',
    r.wardOrArea ?? '',
    r.overallRating,
    r.easeOfUnderstanding,
    r.languageClarityRating,
    r.suggestions,
    r.appVersion,
  ]);

  return buildCsvContent(headers, rows);
}

function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportBeforeSurveysCsv(records: BeforeSurveyRecord[]): void {
  const filename = `tax-sahay-before-surveys-${getExportDateSlug()}.csv`;
  triggerCsvDownload(filename, buildBeforeSurveysCsv(records));
}

export function exportAfterSurveysCsv(records: AfterSurveyRecord[]): void {
  const filename = `tax-sahay-after-surveys-${getExportDateSlug()}.csv`;
  triggerCsvDownload(filename, buildAfterSurveysCsv(records));
}

export function exportFeedbackCsv(records: FeedbackRecord[]): void {
  const filename = `tax-sahay-feedback-${getExportDateSlug()}.csv`;
  triggerCsvDownload(filename, buildFeedbackCsv(records));
}
