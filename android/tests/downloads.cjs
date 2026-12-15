// Node 18+, exercises a detached download link followed by immediate URL revocation.
const assert = require("node:assert/strict");
const {test} = require("node:test");
const {readFileSync} = require("node:fs");
const {runInNewContext} = require("node:vm");
const {join} = require("node:path");

test("a local Blob is saved byte for byte, without changing ordinary links", async () => {
  class Link { click() { this.clicked = true; } }
  class LocalURL extends URL {}
  let end, printed, title;
  const done = new Promise(ok => { end = ok; });
  const bytes = [];
  const api = {
    begin(name) { title = name; return true; },
    append(encoded) { bytes.push(Buffer.from(encoded, "base64")); return true; },
    finish() { end(); },
    cancel() { throw new Error("cancelled"); },
    printPage() { printed = true; }
  };
  const host = { AudioFiles: api };
  const env = {
    window: host, URL: LocalURL, HTMLAnchorElement: Link, Blob, Uint8Array, btoa,
    document: {addEventListener() {}}, console, fetch, alert(text) {throw new Error(text);}
  };
  runInNewContext(readFileSync(join(__dirname, "../downloads.js"), "utf8"), env);
  const plain = new Link();
  plain.href = "https://example.com";
  plain.click();
  assert.equal(plain.clicked,true);
  const original = Buffer.alloc(592087);
  for(let i=0;i<original.length;i++) original[i] = i % 251;
  const link = new Link();
  link.download = "Müziğim.wav";
  link.href = LocalURL.createObjectURL(new Blob([original], {type:"audio/wav"}));
  link.click();
  LocalURL.revokeObjectURL(link.href);
  await done;
  assert.equal(link.clicked, undefined);
  assert.equal(title,"Müziğim.wav");
  assert.ok(bytes.length>1);
  assert.deepEqual(Buffer.concat(bytes),original);
  host.print();
  assert.equal(printed,true);
});
