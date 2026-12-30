import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAfterAwarenessScore,
  computeBeforeAwarenessScore,
} from './surveyConfig';

test('before awareness score spans exact 5..100 integer range with deterministic weights', () => {
  const lowest = computeBeforeAwarenessScore({
    knowsHouseTax: 'no',
    knowsOfficialPortal: 'no',
    paidOnlineBefore: 'no',
    confidenceLevel: 1,
    knowsRequiredDocuments: 'no',
    primaryChallenge: 'lack_of_awareness',
  });
  const highest = computeBeforeAwarenessScore({
    knowsHouseTax: 'yes',
    knowsOfficialPortal: 'yes',
    paidOnlineBefore: 'yes',
    confidenceLevel: 5,
    knowsRequiredDocuments: 'yes',
    primaryChallenge: 'none',
  });

  assert.equal(lowest, 5);
  assert.equal(highest, 100);
  assert.equal(Number.isInteger(lowest), true);
  assert.equal(Number.isInteger(highest), true);
});

test('after awareness score uses identical weighting scale as before survey', () => {
  const beforeScore = computeBeforeAwarenessScore({
    knowsHouseTax: 'somewhat',
    knowsOfficialPortal: 'no',
    paidOnlineBefore: 'not_applicable',
    confidenceLevel: 3,
    knowsRequiredDocuments: 'somewhat',
    primaryChallenge: 'language_barrier',
  });

  const afterScore = computeAfterAwarenessScore({
    understandsHouseTaxNow: 'somewhat',
    knowsOfficialPortalNow: 'no',
    willUseOfficialPortal: 'maybe',
    confidenceLevelAfter: 3,
    knowsRequiredDocumentsNow: 'somewhat',
    mostHelpfulFeature: 'local_language',
  });

  assert.equal(beforeScore, afterScore);
  assert.equal(beforeScore, 13 + 0 + 13 + 15);
});
