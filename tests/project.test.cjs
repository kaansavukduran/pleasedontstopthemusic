const {test} = require('node:test');
const assert = require('node:assert/strict');
require('../web/project.js');
const {create, track, fromLesson, examples, validate, analyze} = globalThis.Score;

const instruments = [
  ['piano', 'Piyano', 21, 108], ['violin', 'Keman', 55, 100],
  ['viola', 'Viyola', 48, 88], ['cello', 'Çello', 36, 81],
  ['bass', 'Bas', 28, 67], ['flute', 'Flüt', 60, 96], ['harp', 'Arp', 23, 103],
  ['guitar', 'Gitar', 40, 88], ['xylophone', 'Ksilofon', 65, 108], ['drums', 'Davul', 35, 81]
].map(([id, name, low, high]) => ({id, name, low, high}));

const fixture = () => fromLesson({title:'İki ses', bpm:110, notes:[60, 64]});
const report = score => analyze(score, instruments).join('\n');

test('yeni beste ve partiler birbirinden bağımsızdır', () => {
  const a = create();
  assert.deepEqual(a, {title:'İlk bestem', bpm:90, meter:4, bars:2, tracks:[{
    instrument:'piano', volume:0.8, pan:0, mute:false, solo:false, notes:[]
  }]});
  a.tracks[0].notes.push({});
  assert.equal(create().tracks[0].notes.length, 0);
  assert.equal(track('cello').instrument, 'cello');
});

test('dersten projeye geçişte suslar, akorlar ve vuruş süreleri korunur', () => {
  const lesson = {title:'Üç ses', bpm:120, notes:[60, [60,64,67], 0, {n:65,d:0.5}, {n:[60,64],d:2}]};
  const score = fromLesson(lesson, 'violin');
  assert.deepEqual([score.title,score.bpm,score.bars,score.tracks[0].instrument], ['Üç ses',120,2,'violin']);
  assert.deepEqual(score.tracks[0].notes.map(n=>[n.at,n.duration,n.pitch]),
    [[0,1,60],[1,1,60],[1,1,64],[1,1,67],[3,0.5,65],[3.5,2,60],[3.5,2,64]]);
  assert.deepEqual(validate(score,instruments),score);
  assert.equal(fromLesson({notes:[{n:0,d:9}]}).bars,3);
  assert.equal(fromLesson({notes:[]}).bars,1);
  assert.equal(fromLesson({meter:3,notes:[60,62,64,65]}).bars,2);
  assert.equal(fromLesson({meter:7,notes:[60,62,64,65]}).bars,1);
});

test('içe aktarım yalnızca tanımlanan verileri yeni bir nesneye taşır', () => {
  const score = fixture();
  const dirty = structuredClone(score);
  for (const item of [dirty,dirty.tracks[0],dirty.tracks[0].notes[0]]) {
    item.extra = 'yok';
    Object.defineProperty(item, '__proto__', {value:{kirli:true}, enumerable:true});
  }
  const clean = validate(dirty, instruments);
  assert.deepEqual(clean,score);
  dirty.tracks[0].notes[0].pitch = 53;
  assert.equal(clean.tracks[0].notes[0].pitch,60);
});

test('alt ve üst sınırlar ile ölçü sonunda biten notalar kabul edilir', () => {
  for (let meter=2;meter<=7;meter++){
    const project = create();
    Object.assign(project,{bars:128, meter, bpm:meter===2?40:240});
    project.tracks = Array.from({length:48},()=>track('piano'));
    project.tracks[0].notes.push({at:128*meter-.25,duration:.25,pitch:127,velocity:1});
    assert.deepEqual(validate(project, instruments),project);
  }
});

test('hatalı başlık, tempo, zaman, çalgı ve nota verileri reddedilir', () => {
  const fails = input => assert.throws(()=>validate(input,instruments), e=> e instanceof Error && !(e instanceof TypeError));
  for (const input of [null, [], false, {}, {tracks:[]}]) fails(input);
  for (const field of [{title:7},{meter:3.5},{meter:8},{bars:0},{bars:129},{bpm:NaN},{bpm:241},{bpm:'90'},
      {tracks:new Array(2)},{tracks:Array.from({length:129},()=>track())}]) {
    fails({...create(), ...field});
  }
  for (const field of [{mute:1},{solo:'hayır'},{volume:1.1},{pan:-1.1},{instrument:'yok'},{notes:null},{notes:new Array(2)}]) {
    const project = fixture();
    Object.assign(project.tracks[0],field);
    fails(project);
  }
  for(const field of [{at:-1},{at:0.2001},{at:4},{duration:5},{duration:0},{duration:1/960},{pitch:-1},{pitch:128},
      {pitch:56.5},{velocity:Infinity},{velocity:-1}]) {
    const project = fixture();
    Object.assign(project.tracks[0].notes[0],field);
    fails(project);
  }
});

test('üst üste binen sesler ve çevrim tanınır, susan partiler hesaba katılmaz', () => {
  const project = fromLesson({notes:[{n:64,d:3}]});
  const upper = fromLesson({notes:[0,[67,72]]}, 'flute').tracks[0];
  project.tracks.push(upper);
  assert.match(report(project),/Do majör/);
  assert.match(report(project),/birinci çevrim/i);
  for (const field of [{mute:true},{volume:0}]) {
    Object.assign(upper,field);
    assert.doesNotMatch(report(project),/Do majör/);
    Object.assign(upper,{mute:false,volume:1});
  }
  upper.solo = true;
  assert.doesNotMatch(report(project),/Do majör/);
});

test('trampet perde sayılmaz, biten ses yenisine taşmaz', () => {
  const project = fromLesson({notes:[60,[64,67]]});
  project.tracks.push(fromLesson({notes:[0,36]},'drums').tracks[0]);
  assert.doesNotMatch(report(project),/Do majör/);
  assert.match(report(fromLesson({notes:[[60,63,67]]})),/Do minör/);
  assert.match(report(fromLesson({notes:[[62,66,69]]})),/Fa♯/);
  assert.match(report(fromLesson({notes:[[67,71,74,77]]})),/yedili/);
});

test('aynı akorun farklı basları ayrı ayrı ölçü ve vuruşlarıyla açıklanır', () => {
  const project = fromLesson({notes:[{n:[60,64,67], d:2}, {n:[64,67,72], d:2}, [67,72,76]]});
  const hints = analyze(project,instruments);
  assert.match(hints[0],/1\. ölçü.*1\. vuruş.*kök durumda/);
  assert.match(hints[1],/1\. ölçü.*3\. vuruş.*birinci çevrim/);
  assert.match(hints[2],/2\. ölçü.*1\. vuruş.*ikinci çevrim/);
  assert.ok(hints.every(h=>h.length<=130));
});

test('çalınabilir aralık dışında kalan notalar silinmeden açıklanır', () => {
  const project = fromLesson({notes:[53]},'violin');
  assert.equal(validate(project,instruments).tracks[0].notes[0].pitch,53);
  assert.match(report(project),/Keman/);
  assert.match(report(project),/Fa3/);
  assert.match(report(project),/Sol3/);
});

test('üç özgün taslak güncel şemaya ve çalgı alanlarına uyar', () => {
  const projects = examples();
  assert.equal(projects.length,3);
  assert.equal(new Set(projects.map(p=>p.title)).size,3);
  assert.ok(projects.some(p=>p.tracks.some(t=>t.instrument==='drums')));
  for (const p of projects) {
    assert.deepEqual(validate(p,instruments),p);
    for (const t of p.tracks) {
      const {low,high}=instruments.find(i=>i.id===t.instrument);
      assert.ok(t.notes.length && t.notes.every(n=>n.pitch>=low && n.pitch<=high), t.instrument);
    }
  }
  for (const p of [create(),fixture(), ...projects]) {
    const hints = analyze(p,instruments);
    assert.ok(hints.length && hints.every(s=>typeof s==='string' && s.length>0 && s.length<=130));
  }
  projects[0].tracks[0].notes.length=0;
  assert.notEqual(examples()[0].tracks[0].notes.length,0);
});

test('128 müzisyenin yerleri saklanır, geçersiz sahne verisi reddedilir', () => {
  assert.equal(Score.MAX_TRACKS, 128);
  const song = create();
  song.tracks = Array.from({length:128}, (_,i)=>({...track('violin'),seat:{x:(i%16)/15,z:Math.floor(i/16)/7}}));
  const saved = validate(JSON.parse(JSON.stringify(song)), instruments);
  assert.deepEqual(saved, song);
  song.tracks[0].seat.x = -1;
  assert.throws(()=>validate(song,instruments),/sahne konumu/);
  assert.equal(saved.tracks[0].seat.x,0);
  for(const seat of [null,{},'sağ',{x:0,z:2},{x:NaN,z:1}]){
    song.tracks[0].seat = seat;
    assert.throws(()=>validate(song,instruments),/sahne konumu/);
  }
});

test('sahne farklı enlerde ve çoğaltma sırasında her çalgıya ayrı yer verir', () => {
  require('../web/stage/room.js');
  for(const n of [1,2,3,4,5,10,19,20,21,56,100,128]){
    const band=Array.from({length:n},()=>track('violin'));
    band[0].seat={x:1,z:1};
    for(const aspect of [.4,.8,1,2.5]){
      const {seats}=StageRoom.layout(band,aspect);
      assert.deepEqual(seats[0],band[0].seat);
      assert.equal(new Set(seats.map(p=>JSON.stringify(p))).size,n);
      assert.ok(seats.every(p=>p.x>=0&&p.x<=1&&p.z>=0&&p.z<=1));
    }
  }
});

test('akoru ayrı müzisyenlere verir, süreleri ve her bir notayı korur', () => {
  const t=track('flute');
  t.notes=[[0,60,2],[0,64,1],[0,67,1],[1,65,1],[1,69,1],[2,62,2]]
    .map(([at,pitch,duration])=>({at,pitch,duration,velocity:.8}));
  const copy=structuredClone(t);
  const lines=Score.divide(t);
  assert.equal(lines.length,3);
  for(const line of lines)for(let i=1;i<line.length;i++){
    assert.ok(line[i-1].at+line[i-1].duration<=line[i].at);
  }
  const sort=(a,b)=>a.at-b.at||a.pitch-b.pitch;
  assert.deepEqual(lines.flat().sort(sort),copy.notes);
  lines[0][0].pitch++;
  assert.deepEqual(t,copy);
  const flute={id:'flute',name:'Flüt',family:'Tahta üflemeliler',low:60,high:96};
  assert.match(Score.analyze({...create(),tracks:[t]},[flute]).join(' '),/Akoru dağıt/);
});
