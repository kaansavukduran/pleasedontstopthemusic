const test = require('node:test');
const assert = require('node:assert/strict');
require('../web/audio.js');
require('../web/project.js');
require('../web/stage/program.js');

const {defaults,plan,apply,preview} = OrchestraProgram;
function context(id='piano',at=0) {
  const project = Score.create();
  project.tracks[0].instrument = id;
  const instruments = Sound.instruments;
  const cfg = defaults(instruments.find(i=>i.id===id));
  return {ctx:{project,index:0,at,instruments},cfg};
}
const labels = result => result.groups.map(g=>g.map(n=>n.label).join(' '));

test('Majör dizide derecelerden üçlü ve yedili akorlar, armonik minörde yükseltilen yedinci ses',()=>{
  const {ctx,cfg} = context();
  const triads = plan(ctx,cfg);
  assert.deepEqual(labels(triads),['Do4 Mi4 Sol4','Fa4 La4 Do5','Sol4 Si4 Re5','Do4 Mi4 Sol4']);
  assert.deepEqual(triads.notes.map(n=>n.at),[0,0,0,1,1,1,2,2,2,3,3,3]);
  assert.deepEqual(labels(plan(ctx,{...cfg,style:'seventh',root:2,order:'57'})),['La4 Do♯5 Mi5 Sol5','Do♯5 Mi5 Sol5 Si5']);
  assert.deepEqual(labels(plan(ctx,{...cfg,root:9,scale:'harmonic',order:'5'})),['Mi5 Sol♯5 Si5']);
  assert.deepEqual(labels(plan(ctx,{...cfg,root:9,scale:'minor',order:'5'})),['Mi5 Sol5 Si5']);
  const flat = plan(ctx,{...cfg,root:5,order:'4'});
  assert.deepEqual(labels(flat),['Si♭4 Re5 Fa5']);
  assert.deepEqual(flat.notes.map(n=>n.pitch),[70,74,77]);
});

test('Arpej, sus, tekrar ve gecikme çeyrek vuruşlara oturur. Dinleme ilk adımdan başlar.',()=>{
  const {ctx,cfg} = context('piano',6.25);
  const pattern = {...cfg,style:'arp',order:'10',gap:.5,duration:.25,delay:.5,repeats:2};
  const result = plan(ctx,pattern);
  assert.equal(result.beats,8);
  assert.equal(result.bars,4);
  assert.deepEqual(result.notes.map(n=>n.at),[6.75,7.25,7.75,8.25,10.75,11.25,11.75,12.25]);
  assert.ok(result.notes.every(n=>n.duration===.25));
  assert.deepEqual(result.notes.map(n=>n.pitch),[60,64,67,64,60,64,67,64]);
  ctx.project.tracks[0].mute = true;
  const sample = preview(ctx,pattern);
  assert.equal(sample.tracks[0].mute,false);
  assert.equal(sample.tracks[0].notes[0].at,0);
  assert.equal(sample.bars,2);
  assert.deepEqual(Score.validate(sample,ctx.instruments),sample);
  const next = apply(ctx,pattern);
  assert.equal(next.tracks[0].mute,true);
  assert.equal(next.bars,4);
  assert.deepEqual(Score.validate(next,ctx.instruments),next);
});

test('Yalnız seçili çalgı ve bölüm değişir. Onay olmadan silinmez, iki sınırı da aşan notalar kesilmez.',()=>{
  const {ctx,cfg} = context('piano',2);
  ctx.project.tracks.unshift(Score.track('flute'));
  ctx.index = 1;
  const part = ctx.project.tracks[1];
  part.notes = [1,3,6].map(at=>({at,duration:1,pitch:60,velocity:.7}));
  const snapshot = structuredClone(ctx.project);
  assert.throws(()=>apply(ctx,cfg),/onayla/);
  const next = apply(ctx,cfg,true);
  assert.deepEqual(next.tracks[0],snapshot.tracks[0]);
  assert.deepEqual(next.tracks[1].notes,[part.notes[0],...plan(ctx,cfg).notes,part.notes[2]]);
  next.tracks[1].notes[0].velocity = 0;
  next.tracks[0].volume = 0;
  assert.deepEqual(ctx.project,snapshot);
  part.notes[0].duration = 1.25;
  assert.throws(()=>apply(ctx,cfg,true),/taşıyor/);
  part.notes[0].duration = 1;
  part.notes[1].duration = 3.25;
  assert.throws(()=>apply(ctx,cfg,true),/taşıyor/);
});

test('128. ölçüye uzatılabilir. Taşma, sessiz sıra ve geçersiz süreler reddedilir.',()=>{
  const {ctx,cfg} = context('piano',4);
  const last = {...cfg,order:'1'.repeat(16),gap:2,repeats:15,delay:28};
  assert.equal(apply(ctx,last).bars,128);
  assert.throws(()=>apply(ctx,{...last,delay:28.25}),/128/);
  for (const order of ['', '000', '9', '123x', '1'.repeat(17)]) assert.throws(()=>plan(ctx,{...cfg,order}),/ses/);
  assert.throws(()=>apply(ctx,{...cfg,duration:1.5}),/Süre/);
  assert.throws(()=>plan(ctx,{...cfg,delay:.3}),/Süre/);
  assert.throws(()=>plan(ctx,{...cfg,octave:8}),/ince/);
  assert.throws(()=>plan(ctx,{...cfg,octave:0}),/kalın/);
});

test('Her çalgının ilk örneği ses alanına sığar. Davul sesleri ve bas eşliği ayrı hesaplanır.',()=>{
  for (const inst of Sound.instruments) {
    const {ctx,cfg} = context(inst.id);
    const p = apply(ctx,cfg);
    assert.deepEqual(Score.validate(p,ctx.instruments),p);
    assert.ok(p.tracks[0].notes.every(n=>n.pitch>=inst.low && n.pitch<=inst.high));
  }
  const {ctx,cfg} = context('drums');
  assert.deepEqual(plan(ctx,cfg).notes.map(n=>n.pitch),[36,42,38,42]);
  assert.throws(()=>plan(ctx,{...cfg,style:'melody'}),/Çalgı/);
  const bass = context('bass');
  assert.deepEqual(labels(plan(bass.ctx,{...bass.cfg,style:'bass',order:'17',octave:2})),['Do2 Sol2','Si2 Fa3']);
});
