const test = require('node:test');
const assert = require('node:assert/strict');
require('../web/audio.js');

const note = {pitch:64, at:0, duration:2, velocity:.8};
const player = (overrides={}) => ({
  instrument:'violin',volume:.3,pan:0,mute:false,solo:false,notes:[{...note}],...overrides
});
const section = (count,build) => Array.from({length:count},(_,i)=>build(i));
const render = async tracks => {
  const wav = await Sound.wav({title:'Birlikte', bpm:180, meter:2, bars:1, tracks});
  return new Int16Array(await wav.arrayBuffer(),44);
};
function compare(actual,expected) {
  assert.equal(actual.length,expected.length);
  let error = 0;
  for (let i=0;i<actual.length;i++) error=Math.max(error,Math.abs(actual[i]-expected[i]));
  assert.ok(error<=1,'En büyük örnek farkı '+error);
}

test('128 özdeş ses tek dalga olarak üretilir, çalgı belirginleşir ve tepe payı korunur', async ()=>{
  const group = section(128,i=>player({pan:i%2?1:-1}));
  const copy = structuredClone(group);
  const audio = await render(group);
  const solo = await render([player()]);
  let sum=0, ref=0, peak=0;
  for (let i=0;i<audio.length;i++) {
    sum+=audio[i]**2;
    ref+=solo[i]**2;
    peak=Math.max(peak,Math.abs(audio[i]));
  }
  const db = 10*Math.log10(sum/ref);
  assert.ok(db>3 && db<6.1,'Kazanç '+db+' dB');
  assert.ok(peak<30000);
  // A symmetric section, with independent reflections in the stereo room.
  const equivalent = player({volume:.3*Math.sqrt(4*128/(3+128))});
  compare(audio,await render([equivalent]));
  assert.deepEqual(group,copy);
  assert.deepEqual(audio,await render(group));
});

test('Farklı pan ve seviyelerde kanal gücü korunur. Tam sağa yerleşenlerde sol kanal sessizdir.', async ()=>{
  const group = section(32,i=>player({pan:i%2?1:-1,volume:i%2?.4:.2}));
  // Four times the power on the right gives twice the amplitude there.
  const pan = 4*Math.atan2(2,1)/Math.PI-1;
  const reference = player({pan,volume:.4*Math.sqrt(4*20/(3+20))});
  compare(await render(group),await render([reference]));
  const right = await render(section(128,()=>player({pan:1,instrument:'piano'})));
  assert.ok(right.some(s=>s!==0));
  assert.ok(right.every((s,i)=>i%2===1 || s===0));
});

test('Yalnız aynı çalgı, perde, başlangıç, bitiş ve şiddet birlikte işlenir', async ()=>{
  const variants = [
    player(),player({instrument:'viola'}),
    ...[{pitch:65},{at:.5,duration:1.5},{duration:1},{velocity:.47}].map(change=>
      player({notes:[{...note,...change}]}))
  ];
  const copies = 20;
  const group = variants.flatMap(v=>section(copies,()=>structuredClone(v)));
  const expected = variants.map(v=>({...v,volume:v.volume*Math.sqrt(4*copies/(3+copies))}));
  compare(await render(group),await render(expected));
});

test('Küçük toplulukta tek tek çalgılar korunur. Boş ve susturulmuş partiler çıktıyı değiştirmez.', async ()=>{
  const small = section(4,()=>player({solo:true}));
  const audio = await render(small);
  const extras = section(42,i=>player([{}, {solo:true,mute:true}, {solo:true,notes:[]}][i%3]));
  compare(await render([...small,...extras]),audio);
  const grouped = await render([player({volume:.3*Math.sqrt(16/7)})]);
  assert.ok(audio.some((v,i)=>Math.abs(v-grouped[i])>1));
});
