/** Local geometry and lesson data checks. Run with node web/model/check.cjs. */
'use strict'
const assert = require('node:assert/strict')
const {parts, pose, bars} = require('./model.js')
assert.deepEqual(bars.map(p => p.midi), [60,62,64,65,67,69,71,72])
for (const p of parts) {
  assert.ok(p.plain && p.like && p.without && p.detail && p.make.joins)
  assert.ok(['diy','mod','buy'].includes(p.make.mode))
  assert.ok(p.make.connects.every(id => parts.some(x => x.id === id)))
  if (p.make.mode !== 'buy') {
    assert.ok(p.make.tools.length && p.make.materials.length && p.make.check)
    assert.ok(p.make.steps.length >= 3)
  }
  if (p.make.mode !== 'diy') {
    assert.ok(p.make.source.names.length && p.make.source.where.length)
    assert.ok(p.make.source.spec && p.make.why)
  }
}
const all = parts.flatMap(p => p.boxes.map((b,index) => ({part:p,b,index})))
const bounds = (item,t) => pose(item.part,item.b,t).map((v,i) =>
  [v-item.b.size[i]/2,v+item.b.size[i]/2])
const eps = 1e-6
let mass = 0
let center = [0,0,0]
for(const {b} of all){
  mass+=b.mass
  center=center.map((v,i)=>v+b.at[i]*b.mass)
}
center=center.map(v=>v/mass)
for (let frame=0;frame<=48;frame++) {
  const boxes=all.map(obj=>bounds(obj,frame/48))
  for(const [i,a] of boxes.entries()){
    assert.ok(a[1][0]>=-eps,'floor')
    let supported=Math.abs(a[1][0])<eps
    for(const [j,b] of boxes.entries()){
      if(i===j) continue
      const depth=a.map(([lo,hi],k)=>Math.min(hi,b[k][1])-Math.max(lo,b[k][0]))
      assert.ok(Math.min(...depth)<=eps,'overlap '+i+' / '+j+' @ '+frame)
      if(Math.abs(a[1][0]-b[1][1])<eps&&depth[0]>eps&&depth[2]>eps) supported=true
    }
    if(frame===0) assert.ok(supported,'floating '+i)
  }
}
const base=parts[0].boxes[0]
const margin=Math.min(...[0,2].map(k=>base.size[k]/2-Math.abs(center[k]-base.at[k])))
assert.ok(margin>1)
assert.equal(bars.length,8)
for (const [i,bar] of bars.entries()){
  const s=bar.boxes[0]
  const pads=parts.find(p=>p.id==='pads').boxes.filter(b=>b.at[0]===s.at[0])
  assert.equal(pads.length,2)
  assert.ok(pads[0].at[2]*pads[1].at[2]<0)
  assert.ok(pads.every(b=>Math.abs(Math.abs(b.at[2])/s.size[2]-.276)<.001))
  assert.ok(Math.abs((bars[0].boxes[0].size[2]/s.size[2])**2-2**((bar.midi-60)/12))<1e-6)
  if(i>0) assert.ok(s.size[2]<bars[i-1].boxes[0].size[2])
}
console.log({steps:49,parts:parts.length,boxes:all.length,massKg:mass,centerCm:center,marginCm:margin})
