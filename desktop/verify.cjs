'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const asar = require('@electron/asar');
const config = require('./electron-builder.cjs');

const output = path.resolve(__dirname, config.directories.output);
const web = config.files.find(file => file.to === 'web').from;
const digest = buffer => createHash('sha256').update(buffer).digest('hex');

const files = fs.readdirSync(web, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && !entry.name.startsWith('.'))
  .map(entry => path.relative(web, path.join(entry.parentPath, entry.name)));

const targets = {
  linux: ['linux-unpacked', 'linux-x86_64.AppImage'],
  win: ['win-unpacked', 'win-x64.exe']
};
const selected = process.argv.slice(2);

for (const key of selected.length ? selected : Object.keys(targets)) {
  assert.ok(Object.hasOwn(targets, key), 'Expected linux or win');
  const [directory, extension] = targets[key];
  const folder = path.join(output, directory);
  const archive = path.join(folder, 'resources', 'app.asar');
  const packageInfo = JSON.parse(asar.extractFile(archive, 'package.json'));
  assert.equal(packageInfo.version, config.extraMetadata.version);
  const artifact = path.join(output, packageInfo.name + '-' + packageInfo.version + '-' + extension);
  assert.ok(fs.statSync(artifact).size > fs.statSync(archive).size / 10, artifact);
  for (const name of ['LICENSE.electron.txt', 'LICENSES.chromium.html']) {
    assert.ok(fs.statSync(path.join(folder, name)).size > 0, name);
  }
  for (const relative of files) {
    const bytes = asar.extractFile(archive, path.join('web', relative));
    assert.equal(digest(bytes), digest(fs.readFileSync(path.join(web, relative))), relative);
  }
  console.log(artifact, files.length, 'web assets matched');
}
