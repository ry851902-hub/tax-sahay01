import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isValidOtpCode,
  maskPhoneNumber,
  normalizePhoneToE164,
  sanitizeOtpInput,
} from './phoneValidation.ts';

test('normalizePhoneToE164 normalizes 10-digit Indian mobile numbers', () => {
  assert.equal(normalizePhoneToE164('9876543210'), '+919876543210');
  assert.equal(normalizePhoneToE164('98765 43210'), '+919876543210');
  assert.equal(normalizePhoneToE164('612-345-6789'), '+916123456789');
});

test('normalizePhoneToE164 accepts explicit 91 prefix and international E.164 numbers', () => {
  assert.equal(normalizePhoneToE164('919876543210'), '+919876543210');
  assert.equal(normalizePhoneToE164('+91 98765 43210'), '+919876543210');
  assert.equal(normalizePhoneToE164('+1 (650) 555-1234'), '+16505551234');
});

test('normalizePhoneToE164 rejects invalid inputs', () => {
  assert.equal(normalizePhoneToE164(''), null);
  assert.equal(normalizePhoneToE164('12345'), null);
  assert.equal(normalizePhoneToE164('5123456789'), null); // invalid Indian start digit
  assert.equal(normalizePhoneToE164('abcdefghij'), null);
  assert.equal(normalizePhoneToE164('+0123456789'), null);
  assert.equal(normalizePhoneToE164('+919876543210123456'), null); // too long
});

test('sanitizeOtpInput strips non-digits and caps at 6 characters', () => {
  assert.equal(sanitizeOtpInput('12a3-45 678'), '123456');
  assert.equal(sanitizeOtpInput(''), '');
  assert.equal(sanitizeOtpInput('42'), '42');
});

test('isValidOtpCode accepts strictly 6 digits', () => {
  assert.equal(isValidOtpCode('123456'), true);
  assert.equal(isValidOtpCode('000000'), true);
  assert.equal(isValidOtpCode('12345'), false);
  assert.equal(isValidOtpCode('1234567'), false);
  assert.equal(isValidOtpCode('12345a'), false);
});

test('maskPhoneNumber conceals middle digits while showing last 4', () => {
  assert.equal(maskPhoneNumber('+919876543210'), '+91 •••••• 3210');
  assert.equal(maskPhoneNumber('+16505551234'), '+165 •••••• 1234');
  assert.equal(maskPhoneNumber('1234'), '1234');
});
