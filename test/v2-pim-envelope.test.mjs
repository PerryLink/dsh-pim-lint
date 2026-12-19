import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePimNumericV2 } from '../lib/v2-pim-envelope.js';

test('normalizePimNumericV2 cleans thousands separators cleanly', () => {
  assert.equal(normalizePimNumericV2('12,345.67').value, 12345.67);
  assert.equal(normalizePimNumericV2('N/A').valid, false);
});
