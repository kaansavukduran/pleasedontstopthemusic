const test=require('node:test')
const assert=require('node:assert/strict')
require('../web/lessons.js')
require('../web/audio.js')
require('../web/project.js')
require('../web/glyphs.js')
require('../web/notation.js')
require('../web/teaching.js')

test('Ezginin anlamı ilk sesten önce ve eski bir çalışmayı açınca görünür',()=>{
  for(const pitches of [[60,64,67,72],[60,60,60,60],[61,63,66,70],[72,71,69,60]]){
    const steps=pitches.map((_,i)=>Teaching.first(pitches.slice(0,i))).concat(Teaching.first(pitches))
    assert.match(steps[0].body,/mırıldan/i)
    assert.match(steps[0].body,/ezgi/i)
    assert.match(steps[1].body,/nota/i)
    assert.match(steps[2].body,/porte/i)
    assert.match(steps[3].body,/vuruş/i)
    assert.match(steps[4].body,/ezgi/i)
    assert.ok(steps.every(s=>s.body.length<=145 && !s.body.includes('undefined')))
    assert.equal(new Set(steps.map(s=>s.body)).size,5)
  }
})
test('Her dersin iki farklı, çalınabilir dinleme örneği ve dinleme ipucu var',()=>{
  for (const lesson of [Teaching.intro,...lessons]){
    const {tip,a,b}=Teaching.compare(lesson)
    assert.ok(tip.length>=36 && tip.length<=165,lesson.title)
    assert.ok(a.name && b.name && a.name!==b.name,lesson.title)
    const [one,two]=[a,b].map(ex=>Score.validate(Teaching.piece(ex),Sound.instruments))
    assert.notDeepEqual({...one,title:''},{...two,title:''})
    for (const p of [one,two]){
      assert.ok(p.tracks.every(t=>t.notes.length>0),lesson.title)
      assert.ok(p.bars*p.meter*60/p.bpm<=12,lesson.title)
    }
  }
})
test('Aynı sesler sırayla ezgi, aynı anda akor olarak duyulabilir',()=>{
  const [m,c]=Teaching.contrast.map(ex=>Teaching.piece(ex).tracks[0].notes)
  assert.deepEqual(m.map(n=>n.pitch),c.map(n=>n.pitch))
  assert.deepEqual(m.map(n=>n.at),[0,1,2])
  assert.deepEqual(c.map(n=>n.at),[0,0,0])
})
test('Fa anahtarı bir örneğin son sayfasında da korunur',()=>{
  const notes=Notation.events(lessons[4].notes)
  assert.ok(Notation.staff(notes.slice(4),-1,440,false,notes).includes('Fa anahtarı'))
})
