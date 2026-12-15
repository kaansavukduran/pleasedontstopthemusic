const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../web/audio.js'), 'utf8');

// Run the real renderer and scheduler. Only the audio clock and output are fake.
function studio() {
  let now = 0;
  const timers = new Map();
  function schedule(fn, ms) {
    const id = Symbol();
    timers.set(id, {fn, time: now + ms / 1000});
    return id;
  }
  function advance(seconds) {
    const end = now + seconds;
    for (;;) {
      const next = [...timers].sort((a,b) => a[1].time - b[1].time)[0];
      if (!next || next[1].time > end) break;
      timers.delete(next[0]);
      now = next[1].time;
      next[1].fn();
    }
    now = end;
  }

  const voices = new Set();
  class Node {
    connect(output) { return this.output = output; }
    disconnect() { this.disconnected = true; }
  }
  class AudioContext {
    state = 'running';
    destination = new Node();
    get currentTime() { return now; }
    createGain() {
      const bus = new Node();
      bus.buffers = [];
      bus.gain = { value: 1, setTargetAtTime(value) { if (!value) bus.faded = true; } };
      return bus;
    }
    createWaveShaper() { return new Node(); }
    createBuffer(channels,length,sampleRate) {
      const data = Array.from({length: channels}, () => new Float32Array(length));
      return {sampleRate, duration: length/sampleRate, getChannelData: i => data[i]};
    }
    createBufferSource() {
      const src = new Node();
      src.start = (at, offset = 0) => {
        voices.add(src.output);
        src.output.buffers.push(src);
        src.startTime = at - offset;
        src.endTime = src.startTime + src.buffer.duration;
        src.timer = schedule(() => src.onended(), (src.endTime - now)*1000);
      };
      src.stop = (at = now) => {
        src.output.stopped = true;
        timers.delete(src.timer);
        schedule(() => src.onended(), (at - now)*1000);
      };
      return src;
    }
  }
  const env = {AudioContext, setTimeout: schedule, clearTimeout: id => timers.delete(id)};
  vm.runInNewContext(source, env, {filename: 'web/audio.js'});
  const add = pitch => env.Sound.previewNote('piano', {pitch,velocity:.8,duration:4}, 90);
  const active = () => [...voices].filter(v => !v.faded && !v.stopped && !v.disconnected);
  return {sound: env.Sound, add, advance, active, voices};
}

test('Akora ses eklemek diğer sesleri baştan başlatmaz, çıkarınca yalnız o ses söner', () => {
  const {sound, add, advance, active, voices} = studio();
  add(60);
  const [do4] = active();
  const level = do4.gain.value * do4.output.gain.value;
  advance(.08);
  add(64);
  advance(.08);
  add(67);
  advance(.08);
  assert.equal(voices.size, 3);
  assert.equal(active().length, 3);
  const [,mi4,sol4] = active();
  assert.equal(mi4.output, do4.output);
  assert.equal(sol4.output, do4.output);
  assert.equal(do4.gain.value * do4.output.gain.value, level);
  sound.releaseNote(64);
  advance(.2);
  assert.ok(mi4.faded && mi4.stopped);
  assert.equal(active().length, 2);
  assert.equal(active()[0], do4);
  assert.equal(active()[1], sol4);
  assert.equal(voices.size, 3);
  sound.stop();
  assert.equal(active().length, 0);
});

test('90 vuruş/dakikada dört vuruşluk piyano sesi ve ardından sönümü duyulur', () => {
  const {add, advance, active, voices} = studio();
  add(60);
  advance(3.2);
  const [voice] = voices;
  const start = voice.buffers[0].startTime;
  const release = start + 4*60/90;
  const end = voice.buffers.at(-1).endTime;
  assert.ok(end > release + .1 && end < release + .4);
  function peak(from, to) {
    let max = 0;
    for (const {buffer,startTime,endTime} of voice.buffers) {
      if (startTime >= to || endTime <= from) continue;
      const data = buffer.getChannelData(0);
      const first = Math.max(0,Math.ceil((from-startTime)*buffer.sampleRate));
      const limit = Math.min(data.length,Math.ceil((to-startTime)*buffer.sampleRate));
      for (let i=first; i<limit; i++) max = Math.max(max,Math.abs(data[i]));
    }
    return max;
  }
  assert.ok(peak(release-.08,release) > .001);
  assert.ok(peak(release+.01,release+.05) > .0001);
  assert.ok(peak(end-.01,end) < peak(release-.08,release)*.1);
  assert.ok(!voice.stopped && voice.disconnected);
  assert.equal(active().length, 0);
});

test('Parçayı çalmak tüm önizlemeleri kapatır, durdurmak çalmayı keser', () => {
  const {sound, add, advance, active} = studio();
  add(60);
  add(64);
  const chord = active();
  assert.equal(chord.length, 2);
  sound.play({bpm:90,meter:4,bars:1,tracks:[{
    instrument:'organ',notes:[{pitch:67,at:0,duration:4,velocity:.8}]
  }]});
  advance(.3);
  assert.ok(chord.every(v => v.faded && v.stopped && v.disconnected));
  assert.equal(active().length, 1);
  sound.stop();
  advance(.3);
  assert.equal(active().length, 0);
});
