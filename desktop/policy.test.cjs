'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { assetPath, offlineURL, contentPolicy } = require('./policy.cjs');

const root = path.resolve('web');
test('loads the offline index and assets with UTF-8 names, cache keys and fragments', () => {
  assert.equal(assetPath(root, 'music://app/'), path.join(root, 'index.html'));
  assert.equal(assetPath(root, 'music://app/ses/piyano%20Do.mp3?v=2#p'), path.join(root, 'ses', 'piyano Do.mp3'));
  assert.equal(assetPath(root, 'music://app/%C3%A7ello.ogg'), path.join(root, 'çello.ogg'));
});

test('only reads files in the packaged web tree', () => {
  for (const location of ['https://example.com/', 'file:///etc/passwd', 'music://other/index.html',
    'music://app/%2e%2e%2fmain.cjs', 'music://app/..%5cmain.cjs', 'music://app/base%00.js',
    'music://app/../%2Fetc/passwd', 'music://app/c:%5cfile', 'music://app/%ff']) {
    assert.equal(assetPath(root, location), null, location);
  }
});

test('network filtering permits local music and Blob exports without allowing remote content', () => {
  for (const url of ['music://app/note.js', 'blob:music://app/local', 'data:audio/wav;base64,AA==']) assert.ok(offlineURL(url));
  for (const url of ['https://github.com/', 'file:///tmp/local', 'http://app/music', 'music://app.attacker', 'wss://app/']) assert.ok(!offlineURL(url));
  assert.ok(contentPolicy.includes("script-src 'self';"));
  assert.ok(!contentPolicy.includes("unsafe-eval"));
});
