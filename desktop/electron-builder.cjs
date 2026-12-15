'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { version } = require('./package.json');

// Level nine consumes several GB of memory when cross-packing the portable EXE.
process.env.ELECTRON_BUILDER_COMPRESSION_LEVEL ??= '3';

const web = path.resolve(__dirname, process.env.PDM_WEB || '../web');
if (!fs.existsSync(path.join(web, 'index.html'))) throw new Error('Missing ' + path.join(web, 'index.html'));

module.exports = {
  appId: 'io.github.kaansavukduran.pleasedontstopthemusic',
  productName: 'Please Dont Stop the Music',
  extraMetadata: { version: process.env.PDM_VERSION || version },
  ...(process.env.PDM_ELECTRON_DIST ? { electronDist: process.env.PDM_ELECTRON_DIST } : {}),
  directories: { output: process.env.PDM_OUT || 'dist' },
  npmRebuild: false,
  asar: true,
  files: ['main.cjs', 'policy.cjs', 'icon.png', { from: web, to: 'web' }],
  linux: { syncDesktopName: true, category: 'Education', icon: 'icon.png', executableName: 'pleasedontstopthemusic' },
  win: { icon: 'icon.png', signExecutable: false },
  portable: { requestExecutionLevel: 'user' },
  artifactName: 'pleasedontstopthemusic-${version}-${os}-${arch}.${ext}'
};
