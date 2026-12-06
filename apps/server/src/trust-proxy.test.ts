import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toFastifyTrustProxy } from './trust-proxy.js';

test('toFastifyTrustProxy keeps "off" and address specs unchanged', () => {
  assert.equal(toFastifyTrustProxy(false), false);
  assert.equal(toFastifyTrustProxy('10.0.0.0/8,127.0.0.1'), '10.0.0.0/8,127.0.0.1');
});

test('toFastifyTrustProxy turns a hop count into a right-to-left trust function', () => {
  const one = toFastifyTrustProxy(1);
  assert.equal(typeof one, 'function');
  if (typeof one !== 'function') return;
  assert.equal(one('172.18.0.2', 0), true); // the socket peer (our proxy)
  assert.equal(one('203.0.113.7', 1), false); // the entry our proxy appended = client
  const two = toFastifyTrustProxy(2);
  if (typeof two !== 'function') return assert.fail('expected a function');
  assert.equal(two('a', 1), true);
  assert.equal(two('b', 2), false);
});

test('toFastifyTrustProxy treats zero, negative or fractional counts as off', () => {
  assert.equal(toFastifyTrustProxy(0), false);
  assert.equal(toFastifyTrustProxy(-1), false);
  assert.equal(toFastifyTrustProxy(1.5), false);
});
