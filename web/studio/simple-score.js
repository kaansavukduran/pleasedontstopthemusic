// One editable slot per beat. Complex bars belong to the full score editor.
;(() => {
  'use strict';
  const ticks = beat => Math.round(beat * 480);

  function barStart(project, bar) {
    const {bars, meter} = project;
    if (!Number.isInteger(meter) || meter<2 || meter>7 ||
        !Number.isInteger(bars) || bars<1 || bars>128 ||
        !Number.isInteger(bar) || bar<0 || bar>=bars)
      throw Error('Bestede var olan bir ölçüyü seç.');
    return bar * meter;
  }

  function inspect(project, index, bar) {
    const start = barStart(project,bar);
    if (!Number.isInteger(index) || !project.tracks[index]) throw Error('Önce bir çalgı seç.');
    const slots = Array(project.meter).fill(null);
    let safe = true;
    for (const n of project.tracks[index].notes) {
      if (n.at>=start+project.meter || ticks(n.at+n.duration)<=ticks(start)) continue;
      const beat = n.at-start;
      if (beat<0 || !Number.isInteger(beat) || slots[beat]!==null) {
        safe = false;
        continue;
      }
      if (n.duration!==1) safe = false;
      slots[beat] = n.pitch;
    }
    return {slots, safe, used:slots.filter(p=>p!==null).length, next:slots.indexOf(null)};
  }

  function write(project, index, bar, beat, pitch) {
    const next = Score.validate(project,Sound.instruments);
    if (!inspect(next,index,bar).safe)
      throw Error('Bu ölçüdeki sesleri korumak için ayrıntılı düzenleyiciyi kullan.');
    if (!Number.isInteger(beat) || beat<0 || beat>=next.meter)
      throw Error('Ölçüdeki vuruşlardan birini seç.');
    const track = next.tracks[index];
    const inst = Sound.instruments.find(i=>i.id===track.instrument);
    if (pitch!==null && (!Number.isInteger(pitch) || pitch<inst.low || pitch>inst.high))
      throw Error('Bu ses çalgının ses aralığı dışında.');
    const at = bar*next.meter+beat;
    const notes = track.notes;
    const old = notes.findIndex(n=>n.at===at);
    if (pitch===null) {
      if (old>=0) notes.splice(old,1);
    } else if (old>=0) {
      notes[old].pitch = pitch;
    } else {
      const after = notes.findIndex(n=>n.at>at);
      notes.splice(after<0?notes.length:after,0,{at,duration:1,pitch,velocity:.8});
    }
    return next;
  }

  // Only patterns written here and still intact can be replaced or removed.
  function patternTrack(project,bar) {
    const start = barStart(project,bar), end = start+project.meter;
    for (const [index,t] of project.tracks.entries()) {
      if (!t.simpleRhythm || t.instrument!=='drums') continue;
      const notes = t.notes.filter(n=>n.at<end && n.at+n.duration>start);
      for (const style of Groove.styles) {
        const source = Groove.pattern(style.id,'drums',project.meter,bar);
        if (source.length===notes.length && source.every((a,j)=>{
          const b = notes[j];
          return b.at===start+a.at && b.duration===a.duration && b.pitch===a.pitch && b.velocity===a.velocity;
        })) return {index,style};
      }
    }
    return null;
  }

  function rhythm(project, bar, id) {
    const start = barStart(project,bar), end = start+project.meter;
    const next = Score.validate(project,Sound.instruments);
    const current = patternTrack(next,bar);
    let part;
    if (current) {
      part = next.tracks[current.index];
      part.notes = part.notes.filter(n=>n.at<start || n.at>=end);
      if (id===null) {
        if (!part.notes.length && next.tracks.length>1) next.tracks.splice(current.index,1);
        return next;
      }
    } else {
      if (id===null) return next;
      // Reuse the drummer for subsequent bars, never touch a hand-written part.
      part = next.tracks.find(t=>t.simpleRhythm && t.instrument==='drums' &&
        !t.notes.some(n=>n.at<end && n.at+n.duration>start));
      if (!part) {
        if (next.tracks.length>=Score.MAX_TRACKS)
          throw Error('Bir bestede en fazla '+Score.MAX_TRACKS+' çalgı olabilir.');
        part = {...Score.track('drums'),simpleRhythm:true};
        next.tracks.push(part);
      }
    }
    part.notes.push(...Groove.pattern(id,'drums',next.meter,bar).map(n=>({...n,at:start+n.at})));
    part.notes.sort((a,b)=>a.at-b.at || a.pitch-b.pitch);
    return next;
  }

  function listenEnd(project) {
    const solo = project.tracks.some(t=>t.solo);
    const barTicks = ticks(project.meter);
    let end = barTicks;
    for (const t of project.tracks) {
      if (t.mute || !t.volume || (solo && !t.solo)) continue;
      for (const n of t.notes) {
        if (n.velocity>0) end = Math.max(end,ticks(n.at+n.duration));
      }
    }
    return Math.min(project.bars,Math.ceil(end/barTicks))*project.meter;
  }

  globalThis.SimpleScore = {inspect,write,rhythm,patternTrack,listenEnd};
})();
