const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../web/audio.js'),'utf8');

// Simulate the Web Audio clock independently of the UI timers. Keep the
// scheduled PCM so tests can inspect the sound, not just the timestamps.
function studio() {
  let now = 0;
  const timers = new Map(), nodes = [];
  function advance(seconds) {
    const limit = now+seconds;
    for (;;) {
      const next = [...timers].sort((a,b)=>a[1]-b[1])[0];
      if (!next || next[1]>limit) break;
      timers.delete(next[0]);
      now = next[1];
      next[0]();
    }
    now = limit;
  }
  class AudioContext {
    state = 'running';
    get currentTime() { return now; }
    createGain() {
      return {gain:{setTargetAtTime(){}},connect(){},disconnect(){}};
    }
    createBuffer(channels,length,sampleRate) {
      const data = Array.from({length:channels},()=>new Float32Array(length));
      return {length,sampleRate,duration:length/sampleRate,getChannelData:i=>data[i]};
    }
    createBufferSource() {
      return {
        playbackRate:{value:1},connect(){},disconnect(){},
        start(time,offset) {
          this.time = time;
          this.offset = offset;
          this.seconds = this.buffer.duration/this.playbackRate.value;
          this.end = time+this.seconds;
          nodes.push(this);
        },
        stop() { this.stopped=true; }
      };
    }
  }
  const env = {AudioContext,Blob,Math,Float32Array,
    setTimeout(fn,ms){
      if (!ms) return setTimeout(fn,0); // WAV yields to the real event loop.
      timers.set(fn,now+ms/1000);
      return fn;
    },
    clearTimeout(fn){ timers.delete(fn); }};
  vm.runInNewContext(source,env,{filename:'web/audio.js'});
  function pcm(channel=0) {
    const out = new Float32Array(nodes.reduce((sum,n)=>sum+n.buffer.length,0));
    let i = 0;
    for (const {buffer} of nodes) { out.set(buffer.getChannelData(channel),i); i+=buffer.length; }
    return out;
  }
  return {sound:env.Sound,nodes,advance,pcm};
}
const note = (pitch,at,duration) => ({pitch,at,duration,velocity:.8});
const score = (notes=[],instrument='organ') => ({
  title:'Döngü',bpm:120,meter:4,bars:2,
  tracks:[{instrument,notes,pan:0,volume:.8,mute:false,solo:false}]
});
const near = (a,b,tolerance=1e-8) => assert.ok(Math.abs(a-b)<tolerance,a+' ≠ '+b);
function peak(samples,from=0,to=Infinity) {
  let result = 0;
  for (const s of samples.subarray(Math.round(from*44100),Math.round(to*44100))) {
    result=Math.max(result,Math.abs(s));
  }
  return result;
}
function continuous(nodes) {
  for (const [i,node] of nodes.entries()) {
    assert.equal(node.offset,0);
    if (i) near(node.time,nodes[i-1].end);
  }
}

test('Başlangıç dahil, bitiş hariç. 1/480 vuruşluk zaman ve doğal sönüm korunur.',()=>{
  const {sound,nodes,advance,pcm} = studio();
  let ended = 0;
  const from = 2+1/480;
  const p = score([note(55,0,from),note(67,from,3),note(73,3,1)]);
  const copy = structuredClone(p);
  sound.playRegion(p,{from,to:3,onEnd:()=>ended++});
  near(sound.position(),from);
  advance(nodes[0].time+.12);
  near(sound.position(),from+.24);
  advance(.4);
  near(sound.position(),3);
  assert.equal(ended,0);
  advance(.4);
  assert.equal(ended,1);
  near(nodes.at(-1).end-nodes[0].time,(3-from)*.5+.082,1/44100);
  assert.ok(peak(pcm(),.51,.53)>.005);
  continuous(nodes);
  assert.deepEqual(p,copy);
  const isolated = studio();
  isolated.sound.playRegion(score([p.tracks[0].notes[1]]),{from,to:3});
  isolated.advance(1);
  assert.deepEqual(pcm(),isolated.pcm());
});

test('Uzun notanın ortasına atlamak piyano telini yeniden vurmaz, orgun süren sesini duyurur',()=>{
  function sample(id,at) {
    const s = studio();
    s.sound.playRegion(score([note(60,0,8)],id),{from:at,to:at+1});
    return s.pcm();
  }
  const struck = sample('piano',0),held = sample('piano',5);
  assert.ok(peak(held)>.001);
  assert.ok(peak(held)<peak(struck)*.2);
  assert.equal(held[0],0);
  const organ = sample('organ',5);
  assert.ok(peak(organ,.003,.008)>.05);
  assert.equal(organ[0],0);
});

test('Duraklatılan yerden başlayan döngü sonraki geçişlerde seçimin tümünü boşluksuz tekrarlar',()=>{
  const {sound,nodes,advance} = studio();
  const p = {...score([note(60,0,8)]),bpm:137};
  const from=2.25,to=3.75,start=3+1/480;
  const duration = (to-from)*60/p.bpm, intro = (to-start)*60/p.bpm;
  let ended = 0;
  sound.playRegion(p,{from,to,start,loop:true,onEnd:()=>ended++});
  near(sound.position(),start);
  advance(nodes[0].time+intro);
  near(sound.position(),from);
  advance(duration+.13);
  near(sound.position(),from+.13*p.bpm/60);
  const native = nodes.at(-1);
  assert.ok(native.loop);
  near(native.time,nodes[0].time+intro+duration);
  near(native.seconds,duration);
  continuous(nodes);
  advance(1000*duration);
  near(sound.position(),from+.13*p.bpm/60);
  assert.equal(ended,0);
  sound.stop();
  assert.ok(native.stopped);
  assert.equal(sound.position(),0);
  advance(1);
  assert.equal(ended,0);
});

test('Tek tiklik sessiz döngü ses saatinde sürer, sıfır uzunlukta seçim beklemez',async()=>{
  const {sound,nodes,advance,pcm} = studio();
  sound.playRegion(score(),{from:1,to:1+1/480,loop:true});
  assert.equal(nodes.length,1);
  assert.ok(nodes[0].loop);
  near(nodes[0].seconds,1/960);
  assert.equal(peak(pcm()),0);
  advance(nodes[0].time+1000+1/1920);
  near(sound.position(),1+1/960);
  let ended=0;
  sound.playRegion(score(),{from:4,to:4,loop:true,onEnd:()=>ended++});
  await Promise.resolve();
  assert.equal(ended,1);
  assert.ok(nodes[0].stopped);
  sound.playRegion(score(),{from:4,to:4,onEnd:()=>ended++});
  sound.stop();
  await Promise.resolve();
  assert.equal(ended,1);
});

test('Uzun seçim akışında ikinci geçişin ilk karesi öncekinin sonuna denk gelir',()=>{
  const {sound,nodes,advance} = studio();
  sound.playRegion({...score(),bars:8},{from:.25,to:25.25,loop:true});
  advance(nodes[0].time+12.56);
  near(sound.position(),.37);
  continuous(nodes);
  assert.ok(nodes.some(node=>Math.abs(node.time-nodes[0].time-12.5)<1e-8));
  assert.ok(nodes.every(node=>!node.loop && node.buffer.length<=4096));
  sound.stop();
});

test('Metronom kesirli seçimde gerçek ölçü başını vurgular ve WAV dosyasına girmez',async()=>{
  const {sound,advance,pcm} = studio();
  const p = score();
  sound.playRegion(p,{from:2.5,to:5.5,click:true});
  advance(2);
  const data = pcm();
  assert.equal(peak(data,0,.25),0);
  const first = peak(data,.25,.30),accent = peak(data,.75,.8);
  assert.ok(first>.1 && accent>first*1.3);
  near(first,peak(data,1.25,1.30),1e-4);
  assert.ok(peak(data,.5,.7)<.001);
  const wav = new Int16Array(await (await sound.wav(p)).arrayBuffer(),44);
  assert.ok(wav.every(n=>n===0));
});
