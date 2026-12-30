import test from 'node:test';
import assert from 'node:assert/strict';
import { validateQrUrl } from './urlValidation';

test('validateQrUrl accepts valid https URLs and flags localhost/preview hosts', () => {
  const prod = validateQrUrl('https://tax-sahay.web.app');
  assert.equal(prod.isValid, true);
  assert.equal(prod.isLocalOrPreview, false);

  const local = validateQrUrl('http://localhost:3000');
  assert.equal(local.isValid, true);
  assert.equal(local.isLocalOrPreview, true);

  const preview = validateQrUrl('https://ais-dev-abc123.asia-northeast1.run.app');
  assert.equal(preview.isValid, true);
  assert.equal(preview.isLocalOrPreview, true);
});

test('validateQrUrl rejects javascript:, data:, empty, and malformed URLs', () => {
  assert.equal(validateQrUrl('').isValid, false);
  assert.equal(validateQrUrl('not-a-url').isValid, false);
  assert.equal(validateQrUrl('javascript:alert(1)').isValid, false);
  assert.equal(validateQrUrl('data:text/html,<h1>hi</h1>').isValid, false);
});
