// Keep the editor's source of truth in MIDI ticks. The three-decimal seconds
// display is intentionally never read back on a unit switch or an unchanged save.
;(() => {
  'use strict';
  const PPQ = 480;
  const ticks = beats => Math.round(beats * PPQ);
  const number = value => value.toLocaleString('tr',{useGrouping:false,maximumFractionDigits:3});
  const gcd = (a,b) => b ? gcd(b,a%b) : a;
  function beats(value) {
    const n = Math.floor(value / PPQ), remainder = value % PPQ;
    if (!remainder) return String(n);
    const d = gcd(remainder,PPQ);
    return (n ? n+' + ' : '') + (remainder/d)+'/'+(PPQ/d);
  }

  // General MIDI percussion, pitches 35 through 81, in note-number order.
  const names = [
    'Akustik bas davul','Bas davul','Kenar vuruşu','Trampet','El çırpma','Elektronik trampet',
    'Kalın yer tomu','Kapalı hi-hat','İnce yer tomu','Pedallı hi-hat','Kalın tom','Açık hi-hat',
    'Kalın orta tom','İnce orta tom','Crash zili 1','İnce tom','Ride zili 1','Çin zili',
    'Ride zili göbeği','Tef','Splash zili','Çan','Crash zili 2','Vibraslap','Ride zili 2',
    'İnce bongo','Kalın bongo','Boğuk ince konga','Açık ince konga','Kalın konga','İnce timbal',
    'Kalın timbal','İnce agogo','Kalın agogo','Cabasa','Marakas','Kısa düdük','Uzun düdük',
    'Kısa güiro','Uzun güiro','Ritim çubukları','İnce tahta blok','Kalın tahta blok',
    'Boğuk cuíca','Açık cuíca','Boğuk üçgen','Açık üçgen'
  ];
  const drumName = pitch => names[pitch-35] || 'Vurmalı '+pitch;
  const first = [36,38,42,46,45,49];
  const kit = [...first,...names.map((_,i)=>35+i).filter(p=>!first.includes(p))];

  class Draft {
    constructor({project,index,at,noteIndex=-1,pitch}) {
      this.track = project.tracks[index];
      this.inst = Sound.instruments.find(i=>i.id===this.track.instrument);
      this.drums = this.inst.id==='drums';
      this.noteIndex = noteIndex;
      this.bpm = project.bpm;
      this.end = ticks(project.meter * project.bars);
      const old = this.track.notes[noteIndex];
      this.at = ticks(old?.at ?? at);
      this.duration = old ? ticks(old.duration) : Math.min(this.drums ? 120 : PPQ,Math.max(1,this.end-this.at));
      this.pitch = old?.pitch ?? pitch ?? (this.drums ? 36 : Math.min(this.inst.high, Math.max(this.inst.low,60)));
      if (!old) {
        const used = new Set(this.track.notes.filter(n=>ticks(n.at)===this.at).map(n=>n.pitch));
        if (used.has(this.pitch)) {
          const choices = this.drums ? kit : [4,7,12,-5,-12,2,5,9].map(d=>this.pitch+d);
          this.pitch = choices.find(p=>p>=this.inst.low && p<=this.inst.high && !used.has(p)) ?? this.pitch;
        }
      }
      this.velocity = old?.velocity ?? .8;
      this.seconds = true;
    }
    secondsAt(t) { return t*60/(PPQ*this.bpm); }
    setTime(key,raw) {
      const text = raw.trim().replace(',','.');
      const value = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) ? Number(text) : NaN;
      const time = Math.round(value*PPQ*(this.seconds ? this.bpm/60 : 1));
      this[key] = Number.isSafeInteger(time) ? time : NaN;
    }
    display(key) {
      const t = this[key];
      return this.seconds ? this.secondsAt(t).toFixed(3) : String(+((t/PPQ).toFixed(6)));
    }
    equivalent(key) {
      const t = this[key];
      if (!Number.isFinite(t) || t>this.end) return '';
      return this.seconds ? beats(t)+' vuruş' : number(this.secondsAt(t))+' sn';
    }
    error() {
      if (!Number.isFinite(this.at)) return 'Başlangıç için 0 veya daha büyük bir sayı yaz.';
      if (!Number.isFinite(this.duration) || this.duration<1) return 'Süre en az 1/480 vuruş olmalı. Bir vuruşla dene.';
      if (this.at>=this.end || this.at+this.duration>this.end)
        return 'Parça '+number(this.secondsAt(this.end))+' saniye sürüyor. Süreyi kısalt veya sayaçtan ileri gidip parçayı uzat.';
      if (!Number.isInteger(this.pitch) || this.pitch<this.inst.low || this.pitch>this.inst.high)
        return 'Bu ses çalgının aralığı dışında. Listeden başka bir ses seç.';
      if (!(this.velocity>=0 && this.velocity<=1)) return 'Şiddet için %0 ile %100 arasında bir değer seç.';
      if (this.track.notes.some((n,i)=>i!==this.noteIndex && ticks(n.at)===this.at && n.pitch===this.pitch))
        return 'Bu ses zaten aynı anda başlıyor. Başka bir ses seç veya başlangıcı değiştir.';
      return '';
    }
    warning() {
      if (!this.velocity) return 'Şiddet sıfır olduğu için bu sesi duyamazsın. Çubuğu sağa çek.';
      const hits = new Set([this.pitch]);
      const wind = this.inst.family.includes('üflemeli');
      for (const [i,n] of this.track.notes.entries()) {
        if (i===this.noteIndex || !n.velocity) continue;
        const start = ticks(n.at);
        if (wind && start<this.at+this.duration && start+ticks(n.duration)>this.at)
          return 'Üflemeli çalgılar genellikle tek ses verir. Çakışan notalardan birini kaydır veya başka birine ver.';
        if (this.drums && start===this.at) hits.add(n.pitch);
      }
      if (this.drums) {
        if (hits.has(46) && (hits.has(42) || hits.has(44)))
          return 'İki hi-hat zili aynı anda hem açık hem kapalı olamaz. Vuruşlardan birini geciktir.';
        const hands = [...hits].filter(p=>p>=37 && p!==44);
        if (hands.length>2)
          return 'İki elle aynı anda bu kadar yere vurmak zor. Bir vuruşu kaydır veya ikinci bir çalgıcı ekle.';
      }
      return '';
    }
    note() {
      const error = this.error();
      if (error) throw new Error(error);
      return {at:this.at/PPQ,duration:this.duration/PPQ,velocity:this.velocity,pitch:this.pitch};
    }
  }

  function open(ctx) {
    const draft = new Draft(ctx);
    const {inst,drums} = draft;
    const existing = draft.noteIndex>=0;
    const choices = drums ? [...kit] : Array.from({length:inst.high-inst.low+1},(_,i)=>inst.low+i);
    if (!choices.includes(draft.pitch)) choices.unshift(draft.pitch);
    const options = choices.map(p=>{
      const label = (drums ? drumName(p)+' · ' : '')+Notation.name(p,true);
      return '<option value="'+p+'"'+(draft.pitch===p?' selected':'')+'>'+esc(label)+'</option>';
    }).join('');
    const field = (id,label) => '<label>'+label+
      '<input id="ev-'+id+'" inputmode="decimal" autocomplete="off" maxlength="14" aria-describedby="ev-'+id+'-eq ev-tip">'+
      '<span class="ev-eq" id="ev-'+id+'-eq"></span></label>';
    const presets = ['0.25:¼','0.5:½','1:1','2:2'].map(item => {
      const [val,label] = item.split(':');
      return '<button type="button" data-evdur="'+val+'" aria-label="'+label+' vuruş" title="'+label+' vuruş">'+label+'</button>';
    }).join('');
    const body = '<div id="ev-page"><div class="ev-time">'+
      '<div class="ev-pair" role="group" aria-label="Zaman birimi">'+
      btn('ev-seconds','Saniye')+btn('ev-beats','Vuruş')+'</div>'+
      '<div class="ev-pair">'+field('at','Başlangıç')+field('duration','Süre')+'</div>'+
      '<div class="ev-presets" role="group" aria-label="Hızlı süre">'+presets+'</div>'+
      '<p id="ev-location"></p></div><div class="ev-sound">'+
      '<label>'+esc(inst.name)+' · '+(drums?'Vurulacak parça':'Nota')+
      '<select id="ev-pitch">'+options+'</select></label>'+
      '<label><span>Ses şiddeti <output id="ev-level" for="ev-velocity"></output></span>'+
      '<input type="range" id="ev-velocity" min="0" max="100" value="'+Math.round(draft.velocity*100)+'"></label>'+
      '<p id="ev-tip" role="status"></p></div></div>';
    const actions = '<div id="ev-actions">'+(existing?btn('ev-delete','Sil','danger'):'')+
      btn('ev-preview','Dinle','','play')+btn('ev-save','Kaydet','primary')+'</div>';
    pop(existing?'Notayı düzenle':'Nota ekle',body,actions);
    const get = name => dialog.querySelector('#ev-'+name);
    const button = name => dialog.querySelector('[data-action="ev-'+name+'"]');
    const keys = ['at','duration'];
    function update() {
      const error = draft.error();
      const warning = !error && draft.warning();
      for (const key of keys) get(key+'-eq').textContent = draft.equivalent(key);
      const canSwitch = keys.every(key=>Number.isFinite(draft[key]) && draft[key]<=draft.end);
      button('seconds').disabled = button('beats').disabled = !canSwitch;
      button('preview').disabled = !!error || !draft.velocity;
      button('save').disabled = !!error;
      get('level').textContent = '%'+Math.round(draft.velocity*100);
      const beat = Math.floor(draft.at/PPQ);
      const meter = ctx.project.meter;
      const location = Math.floor(beat/meter)+1+'. ölçü · '+(beat%meter+1)+'. vuruş';
      get('location').textContent = error ? '1 vuruş ≈ '+number(60/draft.bpm)+' sn' :
        location+' · Bitiş '+number(draft.secondsAt(draft.at+draft.duration))+' sn';
      const tip = get('tip');
      tip.className = error ? 'ev-error' : warning ? 'ev-warn' : '';
      tip.textContent = error || warning || (draft.seconds ?
        'Başlangıç 0 ise ses hemen gelir. Bu hızda bir vuruş yaklaşık '+number(60/draft.bpm)+' saniye sürer.' :
        'Bir vuruş 480 eşit parçaya ayrılır. Zamanı en yakın parçaya yuvarlarız.');
      for (const b of dialog.querySelectorAll('[data-evdur]')) {
        b.setAttribute('aria-pressed',String(draft.duration === Math.round(+b.dataset.evdur * PPQ)));
      }
    }
    function unit(seconds) {
      draft.seconds = seconds;
      button('seconds').setAttribute('aria-pressed',String(seconds));
      button('beats').setAttribute('aria-pressed',String(!seconds));
      for (const key of keys) {
        get(key).value = draft.display(key);
        get(key).setAttribute('aria-label',(key==='at'?'Başlangıç':'Süre')+' ('+(seconds?'saniye':'vuruş')+')');
      }
      update();
    }
    for (const key of keys) get(key).oninput = e=>{draft.setTime(key,e.target.value);update();};
    for (const b of dialog.querySelectorAll('[data-evdur]')) {
      b.onclick = () => {
        draft.duration = Math.round(+b.dataset.evdur * PPQ);
        get('duration').value = draft.display('duration');
        update();
      };
    }
    get('pitch').onchange = e=>{draft.pitch=+e.target.value;update();};
    get('velocity').oninput = e=>{draft.velocity=+e.target.value/100;update();};
    button('seconds').onclick = ()=>unit(true);
    button('beats').onclick = ()=>unit(false);
    button('preview').onclick = ()=>Sound.previewChord(inst.id,[draft.note()],draft.bpm,!!ctx.project.tracks[ctx.index].pizzicato);
    button('save').onclick = ()=>ctx.onSave(draft.note());
    if (existing) button('delete').onclick = ()=>ctx.onDelete();
    unit(true);
  }
  globalThis.StudioEvent = {open,kit,drumName,Draft};
})();
