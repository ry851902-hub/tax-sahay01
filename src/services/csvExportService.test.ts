import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBeforeSurveysCsv,
  buildFeedbackCsv,
  escapeCsvCell,
} from './csvExportService';

test('escapeCsvCell handles commas, quotes, newlines, and spreadsheet formula prefixes', () => {
  assert.equal(escapeCsvCell('simple'), 'simple');
  assert.equal(escapeCsvCell('a, b'), '"a, b"');
  assert.equal(escapeCsvCell('say "hi"'), '"say ""hi"""');
  assert.equal(escapeCsvCell('line1\nline2'), '"line1\nline2"');
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('+cmd'), "'+cmd");
  assert.equal(escapeCsvCell('-10'), "'-10");
  assert.equal(escapeCsvCell('@evil'), "'@evil");
});

test('CSV exports prepend UTF-8 BOM and preserve Hindi and Kannada Unicode safely', () => {
  const feedbackCsv = buildFeedbackCsv([
    {
      id: 'doc-1',
      language: 'kn',
      submittedAt: null,
      clientSubmittedAt: '2026-12-01T10:00:00.000Z',
      name: 'ರವಿ',
      wardOrArea: 'सोलादेवनहल्ली',
      overallRating: 5,
      easeOfUnderstanding: 'very_easy',
      languageClarityRating: 5,
      suggestions: 'Great guide, "=test" & ಕನ್ನಡ + हिंदी',
      appVersion: '1.0.0',
    },
  ]);

  assert.equal(feedbackCsv.startsWith('\uFEFF'), true);
  assert.equal(feedbackCsv.includes('ರವಿ'), true);
  assert.equal(feedbackCsv.includes('सोलादेवनहल्ली'), true);
  assert.equal(feedbackCsv.includes('ಕನ್ನಡ + हिंदी'), true);

  const beforeCsv = buildBeforeSurveysCsv([]);
  assert.equal(beforeCsv.startsWith('\uFEFF'), true);
  assert.equal(beforeCsv.includes('Awareness Score (0-100)'), true);
});
