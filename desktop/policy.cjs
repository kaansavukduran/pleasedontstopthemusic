'use strict';

const path = require('node:path');

const contentPolicy = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:", "media-src 'self' data: blob:", "img-src 'self' data: blob:",
  "worker-src 'self' blob:", "connect-src 'self' data: blob:", "object-src 'none'",
  "frame-src 'none'", "base-uri 'none'", "form-action 'none'"
].join('; ');

function offlineURL(url) {
  return url.startsWith('music://app/') || url.startsWith('blob:') || url.startsWith('data:');
}

function assetPath(root, url) {
  if (!url.startsWith('music://app/')) return null;
  let relative;
  try {
    relative = decodeURIComponent(new URL(url).pathname.slice(1)) || 'index.html';
  } catch {
    return null;
  }
  if (/[\\:\0]/.test(relative) || relative.startsWith('/') || relative.split('/').includes('..')) return null;
  return path.join(root, relative);
}

module.exports = { assetPath, offlineURL, contentPolicy };
