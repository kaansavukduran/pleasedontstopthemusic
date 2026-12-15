const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

require('../web/audio.js');
require('../web/project.js');
const source = file => fs.readFileSync(__dirname + '/../web/' + file,'utf8');
const lib = {Sound, Blob, setTimeout};
vm.createContext(lib);
function prepare() {
  vm.runInContext(source('exports/lamejs.js'), lib);
  vm.runInContext(source('exports.js'), lib);
}

test('MP3 çıktısı stereo ses ve eksiksiz MPEG kareleri taşır', async () => {
  prepare();
  const p = Score.fromLesson({title:'Örnek',bpm:120,notes:[[60,64,67], 0, 69, 72]});
  const output = await lib.Exports.mp3(p);
  assert.equal(output.type,'audio/mpeg');
  const buf = Buffer.from(await output.arrayBuffer());
  let offset=0, frames=0;
  while (offset<buf.length) {
    assert.equal(buf[offset],255);
    assert.equal(buf[offset+1]&0xfe,0xfa); // MPEG 1, Layer III
    assert.notEqual(buf[offset+3]>>6,3);   // stereo
    const rate = [44100,48000,32000][(buf[offset+2]>>2)&3];
    const kbps = [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][buf[offset+2]>>4];
    const length = Math.floor(144000*kbps/rate) + ((buf[offset+2]>>1)&1);
    assert.ok(length > 4);
    offset += length;
    frames++;
  }
  assert.equal(offset, buf.length);
  const hz = [44100,48000,32000][(buf[2]>>2)&3];
  assert.ok(Math.abs(frames*1152/hz - 2)<0.1);
  assert.equal(typeof lib.Exports.print,'function');
});
