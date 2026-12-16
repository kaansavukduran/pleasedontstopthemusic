// Standard MIDI File (Format 0 & 1) importer converting tracks into validated Score objects.
(() => {
  'use strict';

  const PPQ = 480;

  function toBytes(input) {
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    throw new Error('Geçerli bir MIDI dosyası seç.');
  }

  function medianPitch(notes) {
    const pitches = notes.map(n => n.pitch).sort((a, b) => a - b);
    return pitches[Math.floor(pitches.length / 2)];
  }

  function mapInstrument(channel, program, notes, available) {
    const ids = new Set(available.map(i => i.id));
    const pick = (id, fallback = 'piano') => ids.has(id) ? id : (ids.has(fallback) ? fallback : available[0].id);

    if (channel === 9) return {instrument: pick('drums'), pizzicato: false};

    const median = medianPitch(notes);
    if (program === 45) {
      const stringId = median < 52 ? 'bass' : median < 60 ? 'cello' : 'violin';
      return {instrument: pick(stringId), pizzicato: true};
    }

    const exact = available.find(i => i.id !== 'drums' && i.gm === program);
    if (exact) return {instrument: exact.id, pizzicato: false};

    let id = 'piano';
    if (program >= 0 && program <= 7) id = 'piano';
    else if (program <= 15) id = program <= 10 ? 'vibes' : (median >= 65 ? 'xylophone' : 'marimba');
    else if (program <= 23) id = program >= 21 ? 'accordion' : 'organ';
    else if (program <= 31) id = program >= 26 ? 'electricguitar' : 'guitar';
    else if (program <= 39) id = program === 32 ? 'bass' : 'electricbass';
    else if (program <= 47) id = program === 47 ? 'bass' : (median < 48 ? 'bass' : median < 55 ? 'cello' : median < 64 ? 'viola' : 'violin');
    else if (program >= 56 && program <= 63) id = program === 59 ? 'trumpet' : (median < 48 ? 'tuba' : median < 56 ? 'trombone' : median < 65 ? 'horn' : 'trumpet');
    else if (program >= 64 && program <= 79) {
      if (program === 64 || program === 66 || program === 67) id = 'sax';
      else if (program === 69) id = 'oboe';
      else if (program === 72 || program >= 75) id = median >= 72 ? 'recorder' : 'flute';
      else id = 'clarinet';
    }
    return {instrument: pick(id), pizzicato: false};
  }

  function parse(buffer, title) {
    const bytes = toBytes(buffer);
    if (bytes.length < 14) throw new Error('MIDI dosyası eksik veya çok kısa.');

    const u16 = at => (bytes[at] << 8) | bytes[at + 1];
    const u32 = at => ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0;
    const tag = at => String.fromCharCode(bytes[at], bytes[at + 1], bytes[at + 2], bytes[at + 3]);

    if (tag(0) !== 'MThd') throw new Error('Geçerli bir MIDI dosyası değil (MThd başlığı bulunamadı).');
    const headerLength = u32(4);
    if (headerLength < 6 || 8 + headerLength > bytes.length) {
      throw new Error('MIDI dosya başlığı bozuk.');
    }

    const format = u16(8);
    if (format !== 0 && format !== 1) {
      throw new Error('Yalnızca Format 0 ve Format 1 MIDI dosyaları destekleniyor.');
    }
    const trackCount = u16(10);
    if (trackCount < 1) throw new Error('MIDI dosyasında hiç parça bulunamadı.');

    const division = u16(12);
    if ((division & 0x8000) !== 0 || division === 0) {
      throw new Error('SMPTE zaman kodlu MIDI dosyaları desteklenmiyor.');
    }

    const decoder = new TextDecoder('utf-8', {fatal: false});
    const tempos = [];
    const timeSigs = [];
    const trackNames = [];
    const buckets = new Map();
    const bucketOrder = [];

    function getBucket(trackIndex, channel) {
      const key = trackIndex + ':' + channel;
      if (!buckets.has(key)) {
        const entry = {
          channel,
          programs: [],
          active: Array.from({length: 128}, () => []),
          notes: []
        };
        buckets.set(key, entry);
        bucketOrder.push(entry);
      }
      return buckets.get(key);
    }

    function closeActive(entry, pitch, endTick, trackIndex, channel) {
      const stack = entry.active[pitch];
      if (!stack.length) return;
      const on = stack.shift();
      const start = Math.round(on.tick * PPQ / division);
      const duration = Math.max(1, Math.round((endTick - on.tick) * PPQ / division));
      entry.notes.push({
        rawTick: on.tick,
        startTick: start,
        durTick: duration,
        pitch,
        velocity: on.velocity
      });
    }

    function parseTrack(start, end, trackIndex) {
      let p = start;
      let tick = 0;
      let runningStatus = 0;

      function readVlq() {
        let value = 0;
        for (let i = 0; i < 4; i++) {
          if (p >= end) throw new Error('MIDI zaman bilgisi eksik veya bozuk.');
          const b = bytes[p++];
          value = (value << 7) | (b & 0x7f);
          if ((b & 0x80) === 0) return value;
        }
        throw new Error('MIDI zaman bilgisi geçersiz.');
      }

      while (p < end) {
        tick += readVlq();
        if (p >= end) break;

        let status = bytes[p];
        if (status >= 0x80) {
          p++;
          if (status < 0xf0) {
            runningStatus = status;
          } else if (status === 0xf0 || status === 0xf7) {
            runningStatus = 0;
            const len = readVlq();
            if (p + len > end) throw new Error('MIDI SysEx verisi eksik.');
            p += len;
            continue;
          } else if (status === 0xff) {
            runningStatus = 0;
            if (p >= end) throw new Error('MIDI meta olayı eksik.');
            const type = bytes[p++];
            const len = readVlq();
            if (p + len > end) throw new Error('MIDI meta verisi eksik.');
            if (type === 0x2f) {
              p = end;
              break;
            }
            if (type === 0x51 && len === 3) {
              const us = (bytes[p] << 16) | (bytes[p + 1] << 8) | bytes[p + 2];
              if (us > 0) tempos.push({tick, bpm: 60000000 / us});
            } else if (type === 0x58 && len >= 2) {
              const num = bytes[p];
              const denom = 1 << bytes[p + 1];
              if (num > 0 && denom > 0) timeSigs.push({tick, meter: Math.round(num * 4 / denom)});
            } else if (type === 0x03 && len > 0) {
              const label = decoder.decode(bytes.subarray(p, p + len)).replace(/[\x00-\x1f]/g, ' ').trim();
              if (label && !trackNames[trackIndex]) trackNames[trackIndex] = label;
            }
            p += len;
            continue;
          } else {
            runningStatus = 0;
            if (status === 0xf2) p += 2;
            else if (status === 0xf1 || status === 0xf3) p += 1;
            continue;
          }
        } else {
          if (!runningStatus) throw new Error('MIDI olay durumu eksik veya bozuk.');
          status = runningStatus;
        }

        const cmd = status & 0xf0;
        const channel = status & 0x0f;
        if (cmd === 0xc0 || cmd === 0xd0) {
          if (p >= end) throw new Error('MIDI olay verisi eksik.');
          const d1 = bytes[p++];
          if (cmd === 0xc0) {
            getBucket(trackIndex, channel).programs.push({tick, program: d1 & 0x7f});
          }
        } else {
          if (p + 1 >= end) throw new Error('MIDI olay verisi eksik.');
          const d1 = bytes[p++] & 0x7f;
          const d2 = bytes[p++] & 0x7f;
          if (cmd === 0x90 && d2 > 0) {
            const entry = getBucket(trackIndex, channel);
            if (entry.active[d1].length) closeActive(entry, d1, tick, trackIndex, channel);
            entry.active[d1].push({tick, velocity: d2 / 127});
          } else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) {
            const entry = getBucket(trackIndex, channel);
            closeActive(entry, d1, tick, trackIndex, channel);
          }
        }
      }

      for (const entry of bucketOrder) {
        for (let pitch = 0; pitch < 128; pitch++) {
          while (entry.active[pitch].length) {
            const on = entry.active[pitch][0];
            const fallbackEnd = tick > on.tick ? tick : on.tick + Math.max(1, Math.round(division / 4));
            closeActive(entry, pitch, fallbackEnd, trackIndex, entry.channel);
          }
        }
      }
    }

    let pos = 8 + headerLength;
    let parsedTracks = 0;
    while (pos + 8 <= bytes.length && parsedTracks < trackCount) {
      const id = tag(pos);
      const len = u32(pos + 4);
      const start = pos + 8;
      const end = start + len;
      if (end > bytes.length) throw new Error('MIDI parçası eksik veya bozuk.');
      if (id === 'MTrk') {
        parseTrack(start, end, parsedTracks);
        parsedTracks++;
      }
      pos = end;
    }
    if (parsedTracks === 0) throw new Error('MIDI dosyasında MTrk parçası bulunamadı.');

    const nonEmpty = bucketOrder.filter(b => b.notes.length > 0);
    if (!nonEmpty.length) throw new Error('MIDI dosyasında içe aktarılacak nota bulunamadı.');

    tempos.sort((a, b) => a.tick - b.tick);
    timeSigs.sort((a, b) => a.tick - b.tick);

    const rawBpm = tempos.length ? tempos[0].bpm : 90;
    const bpm = Math.round(Math.min(240, Math.max(40, rawBpm)) * 10) / 10;
    const rawMeter = timeSigs.length ? timeSigs[0].meter : 4;
    const meter = Math.min(7, Math.max(2, rawMeter));

    let maxEnd = 0;
    for (const bucket of nonEmpty) {
      for (const n of bucket.notes) {
        if (n.startTick >= 0) maxEnd = Math.max(maxEnd, n.startTick + n.durTick);
      }
    }
    const barTicks = meter * PPQ;
    const bars = Math.min(128, Math.max(1, Math.ceil(maxEnd / barTicks)));
    const totalTicks = bars * barTicks;

    const tracks = [];
    for (const bucket of nonEmpty) {
      if (tracks.length >= Score.MAX_TRACKS) break;
      const dedup = new Map();
      for (const n of bucket.notes) {
        if (n.startTick < 0 || n.startTick >= totalTicks) continue;
        const durTick = Math.min(n.durTick, totalTicks - n.startTick);
        if (durTick < 1) continue;
        const key = n.startTick + ':' + n.pitch;
        const prev = dedup.get(key);
        if (!prev || durTick > prev.durTick || (durTick === prev.durTick && n.velocity > prev.velocity)) {
          dedup.set(key, {
            rawTick: n.rawTick,
            startTick: n.startTick,
            durTick,
            pitch: n.pitch,
            velocity: n.velocity
          });
        }
      }
      if (!dedup.size) continue;
      const cleanNotes = [...dedup.values()].sort((a, b) => a.startTick - b.startTick || a.pitch - b.pitch);
      const firstRawTick = cleanNotes.reduce((m, n) => Math.min(m, n.rawTick), Infinity);
      let program = bucket.programs[0]?.program ?? 0;
      for (const pc of bucket.programs) {
        if (pc.tick <= firstRawTick) program = pc.program;
        else break;
      }
      const {instrument, pizzicato} = mapInstrument(bucket.channel, program, cleanNotes, Sound.instruments);
      const part = Score.track(instrument);
      if (pizzicato) part.pizzicato = true;
      part.notes = cleanNotes.map(n => ({
        at: n.startTick / PPQ,
        duration: n.durTick / PPQ,
        pitch: n.pitch,
        velocity: n.velocity
      }));
      tracks.push(part);
    }

    if (!tracks.length) throw new Error('MIDI dosyasında içe aktarılacak nota bulunamadı.');

    const cleanArgTitle = typeof title === 'string'
      ? title.replace(/\.midi?$/i, '').replace(/[\x00-\x1f]/g, ' ').trim()
      : '';
    const projectTitle = cleanArgTitle || trackNames.find(Boolean) || 'MIDI bestesi';

    return Score.validate({title: projectTitle, bpm, meter, bars, tracks}, Sound.instruments);
  }

  globalThis.MidiImport = {parse};
})();
