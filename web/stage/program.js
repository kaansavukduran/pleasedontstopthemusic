// Positions and durations use the same quarter-beat grid as the Sandbox.
(() => {
  'use strict';
  const scales = {
    major: ['Majör',[0,2,4,5,7,9,11]],
    minor: ['Doğal minör',[0,2,3,5,7,8,10]],
    harmonic: ['Armonik minör',[0,2,3,5,7,8,11]],
    dorian: ['Doryen',[0,2,3,5,7,9,10]],
    mixolydian: ['Miksolidyen',[0,2,4,5,7,9,10]]
  };
  const styles = {
    melody: ['Ezgi',[0],'Her rakam bir nota. Rakam büyüdükçe ses incelir.'],
    chord: ['Akor',[0,2,4],'Bir ses seç. Dizide birer atlayarak iki ses daha ekle. Üçünü birlikte çal.'],
    seventh: ['Yedili akor',[0,2,4,6],'Birer atlayarak dört ses seç. İlkinden sonuncusuna yedi basamak sayarsın.'],
    arp: ['Arpej',[0,2,4,2],'Akorun seslerini sırayla çal. En ince sesten sonra ortadaki sese dön.'],
    bass: ['Bas eşliği',[0,4],'Kalın bir oktav seç. Önce akorun ilk sesini, sonra dizide dört basamak üstünü çal.'],
    drums: ['Davul',[0],'1 bas davul, 2 trampet, 3 kapalı zil, 4 açık zil. Sesi seçmek için numarasına dokun.']
  };
  const kit = [[36,'Bas'],[38,'Trampet'],[42,'Kapalı zil'],[46,'Açık zil']];
  const names = ['Do','Re♭','Re','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];
  const white = [0,2,4,5,7,9,11];
  const drum = i => i.id==='drums';
  const simultaneous = style => style==='chord'||style==='seventh';
  const check = (ok,message) => { if (!ok) throw new Error(message); };
  const number = n => n.toLocaleString('tr');
  const pos = (at,meter) => (Math.floor(at/meter)+1)+'. ölçü · '+(Math.floor(at%meter)+1)+'. vuruş'+['',' + ¼',' + ½',' + ¾'][at%1*4];

  // A diatonic step also advances the letter, including across Si / Do.
  function tone(cfg,degree) {
    if (cfg.style==='drums') {
      const [pitch,label] = kit[degree-1];
      return {pitch,label,name:label};
    }
    const {root,scale,octave} = cfg;
    const d = degree-1;
    const value = root + scales[scale][1][d%7] + 12*Math.floor(d/7);
    const letter = white.findIndex(x=>names[root].startsWith(names[x])) + d;
    const octaves = Math.floor(letter/7);
    const key = white[letter%7];
    const change = value-key-12*octaves;
    const name = names[key]+(change<0?'♭':'♯').repeat(Math.abs(change));
    return {pitch:12*(octave+1)+value,name,label:name+(octave+octaves)};
  }

  function defaults(instrument) {
    const poly = ['piano','organ','harp','guitar','vibes','electricguitar','accordion','marimba'].includes(instrument.id);
    const style = drum(instrument)?'drums':poly?'chord':'melody';
    const octave = Math.max(Math.ceil(instrument.low/12)-1,Math.min(4,Math.floor((instrument.high-12)/12)-1));
    return {style,scale:'major',root:0,octave,order:drum(instrument)?'1323':poly?'1451':'1231',
      gap:1,duration:1,delay:0,repeats:1};
  }

  function plan({project,index,at,instruments},cfg) {
    const {style,scale,root,octave,order,gap,duration,delay,repeats} = cfg;
    const track = project.tracks[index];
    const instrument = instruments.find(i=>i.id===track?.instrument);
    check(instrument && Object.hasOwn(styles,style) && drum(instrument)===(style==='drums'),'Çalgıya uygun bir çalma biçimi seç.');
    check(Object.hasOwn(scales,scale) && Number.isInteger(root) && names[root] && Number.isInteger(octave) && octave>=0 && octave<=8,'Diziyi ve oktavı kontrol et.');
    check(typeof order==='string' && (drum(instrument)?/^[0-4]{1,16}$/:/^[0-8]{1,16}$/).test(order) && /[1-8]/.test(order),'En az bir ses seç. Bir sıraya en çok 16 adım sığar.');
    check([at,gap,duration,delay].every(n=>Number.isFinite(n) && Number.isInteger(n*4)) && at>=0 && delay>=0 && duration>=.25 && duration<=gap && gap<=4,'Süreyi iki giriş arasındaki boşluktan uzun seçme.');
    check(Number.isInteger(repeats) && repeats>=1 && repeats<=16,'1 ile 16 arasında tekrar seç.');
    const offsets = styles[style][1];
    const width = simultaneous(style)?1:offsets.length;
    const start = at+delay;
    const beats = order.length*width*gap*repeats;
    const end = start+beats;
    const bars = Math.max(project.bars, Math.ceil(end/project.meter));
    check(bars<=128,'128 ölçü aşılır. Ritmi kısalt ya da tekrar sayısını azalt.');
    const groups = [...order].map(d=>d==='0'?[]:offsets.map(i=>tone(cfg,+d+i)));
    const notes = [];
    for (let r=0; r<repeats; r++) {
      groups.forEach((group,i)=>group.forEach(({pitch,label},j)=>{
        const low = pitch<instrument.low;
        check(!low && pitch<=instrument.high,label+' bu çalgı için fazla '+(low?'kalın. Daha yüksek':'ince. Daha düşük')+' bir oktav seç.');
        const step = (r*order.length+i)*width + (width===1?0:j);
        notes.push({at:start+step*gap,duration,pitch,velocity:.8});
      }));
    }
    const overlaps = track.notes.filter(n=>n.at<end && n.at+n.duration>start);
    const crosses = overlaps.some(n=>n.at<start || n.at+n.duration>end);
    return {notes,groups,start,end,bars,beats,width,overlaps,crosses};
  }

  function apply(ctx,cfg,replace=false) {
    const result = plan(ctx,cfg);
    check(!result.crosses,'Bir nota bu bölümün dışına taşıyor. Başlangıcı veya ritmi değiştir.');
    check(!result.overlaps.length || replace===true,'Önce mevcut notaları değiştirmeyi onayla.');
    const next = Score.validate(ctx.project,ctx.instruments);
    const track = next.tracks[ctx.index];
    next.bars = result.bars;
    track.notes = track.notes.filter(n=>n.at<result.start || n.at>=result.end)
      .concat(result.notes).sort((a,b)=>a.at-b.at || a.pitch-b.pitch);
    return next;
  }

  function preview(ctx,cfg) {
    const {notes,start,beats} = plan(ctx,cfg);
    const {meter,bpm} = ctx.project;
    const track = Score.track(ctx.project.tracks[ctx.index].instrument);
    if(ctx.project.tracks[ctx.index].pizzicato)track.pizzicato=true;
    track.notes = notes.map(n=>({...n,at:n.at-start}));
    return {title:'Çalgı önizlemesi',bpm,meter,bars:Math.ceil(beats/meter),tracks:[track]};
  }

  function open(ctx) {
    const {project,index,instruments,onPreview,onApply,onStop} = ctx;
    const inst = instruments.find(i=>i.id===project.tracks[index].instrument);
    const cfg = defaults(inst);
    const isKit = drum(inst);
    const steps = ['Sesler','Sıra','Ritim','Kontrol'];
    const durations = [.25,.5,.75,1,1.5,2,3,4];
    const times = list=>list.map(n=>[n,number(n)]);
    const field = (id,title,items,value=cfg[id])=>'<label>'+title+select('pg-'+id,title,items,value)+'</label>';
    const button = (id,label,style='',icon='',attrs='')=>btn('pg-'+id,label,style,icon,attrs);
    const get = id=>$('#pg-'+id);
    const action = id=>$('[data-action="pg-'+id+'"]');
    const hint = text=>'<p class="pg-hint">'+esc(text)+'</p>';
    const pairs = obj=>Object.entries(obj).map(([k,v])=>[k,v[0]]);
    let page = 0, current = 0;

    function scaleView() {
      const strip = Array.from({length:isKit?4:7},(_,i)=>
        '<span><small>'+(i+1)+'</small>'+esc(tone(cfg,i+1).name)+'</span>').join('');
      const wind = simultaneous(cfg.style) && inst.family?.includes('üflemeli');
      return '<div class="pg-strip">'+strip+'</div>'+hint(wind?
        'Tek bir üflemeli çalgıda sesleri sırayla çalmak için arpej seç. Akoru birlikte çalmak için birden çok müzisyen gerekir.':
        styles[cfg.style][2]);
    }
    function soundPage() {
      if (isKit) return hint('Davulda her rakam farklı bir parçaya vurur.')+scaleView();
      return '<div class="pg-pair">'+field('root','Ana ses',names.map((n,i)=>[i,n]))+
        field('scale','Dizi',pairs(scales))+
        field('style','Nasıl çalsın?',pairs(styles).filter(([k])=>k!=='drums'))+
        field('octave','Oktav',Array.from({length:9},(_,i)=>[i,i+' · '+(i<4?'kalın':i===4?'orta':'ince')]))+
        '</div><div id="pg-scaleView" aria-live="polite">'+scaleView()+'</div>'+
        hint('Dizi, ana sesten başlayan ses sırasıdır. Oktavı artırınca aynı sesler incelir.');
    }

    function orderPage() {
      const presets = isKit ? ['1323','13241323','10302030'] : ['1451','1564','251','1231','1358','10203051'];
      const keys = Array.from({length:isKit?4:8},(_,i)=>button('key'+(i+1),
        '<strong>'+(i+1)+'</strong><small>'+esc(tone(cfg,i+1).name)+'</small>')).join('');
      return field('preset','Hazır sıra', [['','Kendi sıram'],...presets.map(s=>[s,[...s].join(' · ')])],cfg.order)+
        '<output id="pg-order" aria-live="polite"></output>'+
        '<div class="pg-keys">'+keys+'</div><div class="pg-edits">'+button('key0','0 · Sus')+
        button('undo','Sonu sil')+button('empty','Temizle')+'</div>'+
        hint(isKit?'Numaralara dokunarak ritmini kur. 0 bir adım sessizlik bırakır.':
          'Dizideki her sesin sıra numarasına derece denir. Bir dereceye dokunarak sona ekle. 0 bir adım susturur.');
    }
    function rhythmPage() {
      return '<div class="pg-pair">'+field('gap','Kaç vuruşta bir?',times(durations))+
        field('duration','Sesin süresi',times(durations.filter(n=>n<=cfg.gap)))+
        field('delay','Gecikme',times(Array.from({length:project.meter*8+1},(_,i)=>i/4)))+
        field('repeats','Kaç kez?',times(Array.from({length:16},(_,i)=>i+1)))+
        '</div>'+hint('Değerler vuruş cinsinden. Süreyi kısaltırsan seslerin arasında boşluk kalır.')+
        '<div id="pg-math" aria-live="polite"></div>';
    }
    function review(result) {
      const group = result.groups[current];
      const semitones = group.map(n=>n.pitch-group[0].pitch);
      const quality = {'0,4,7':'majör','0,3,7':'minör','0,3,6':'eksilmiş','0,4,8':'artmış',
        '0,4,7,10':'dominant yedili','0,4,7,11':'majör yedili','0,3,7,10':'minör yedili',
        '0,3,6,10':'yarı eksilmiş yedili','0,3,6,9':'eksilmiş yedili','0,3,7,11':'minör majör yedili','0,4,8,11':'artmış majör yedili'};
      const kind = quality[semitones.slice(0,cfg.style==='arp'?3:4).join(',')];
      const title = kind?group[0].name+' '+kind:group.length?styles[cfg.style][0]:'Sus';
      const details = group.length>1?'Kökten uzaklık '+semitones.join(' · ')+' yarım ses':
        group.length&&!isKit?cfg.order[current]+'. derece · Ana sesten '+(group[0].pitch-tone(cfg,1).pitch)+' yarım ses':'';
      const label = group.map(n=>n.label).join(simultaneous(cfg.style)?' + ':' → ');
      const warning = result.crosses ? '<p class="pg-alert">Bir nota bölümün dışına taşıyor. Geri dönüp gecikmeyi veya ritmi değiştir.</p>' :
        result.overlaps.length ? '<label class="pg-check"><input id="pg-replace" type="checkbox">Bu bölümdeki '+result.overlaps.length+' notayı değiştir</label>' : '';
      const more = result.bars-project.bars;
      const part = project.tracks[index];
      const muted = part.mute || part.volume===0 || (!part.solo && project.tracks.some(t=>t.solo));
      return '<div class="spread">'+button('prev','','square','prev','aria-label="Önceki adım"')+
        '<b>'+(current+1)+' / '+cfg.order.length+' · '+esc(title)+'</b>'+button('next','','square','next','aria-label="Sonraki adım"')+'</div>'+
        '<div class="pg-proof" aria-live="polite"><strong>'+esc(label||'Sessizlik')+'</strong><small>'+esc(details)+'</small></div>'+
        hint(pos(result.start,project.meter)+' · '+number(result.beats)+' vuruş · '+result.notes.length+' nota'+(more?' · '+more+' ölçü eklenecek.':''))+
        hint(muted?'Dinle ile yeni notaları duyarsın. Bu çalgı bestede sessiz. Ses ayarlarını kontrol et.':
          'Dinle ile yalnız bu çalgının yeni notalarını duyarsın.')+warning;
    }

    function update() {
      const last = page===3;
      action('play').disabled = false;
      action('go').disabled = false;
      get('error').hidden = true;
      if (page===0 && !isKit) get('scaleView').innerHTML = scaleView();
      if (page===1) {
        get('preset').value = [...get('preset').options].some(o=>o.value===cfg.order)?cfg.order:'';
        get('order').textContent = [...cfg.order].join(' ')||'Bir ses seç';
        action('undo').disabled = action('empty').disabled = !cfg.order.length;
        $$('#pg-page .pg-keys button, #pg-page .pg-edits button:first-child').forEach(b=>b.disabled=cfg.order.length>=16);
      }
      if (page===2) get('math').textContent = '';
      let result;
      try { result = plan(ctx,cfg); }
      catch (e) {
        get('error').textContent = e.message;
        get('error').hidden = false;
        action('play').disabled = true;
        action('go').disabled = page>=2 || (page===1 && !/[1-8]/.test(cfg.order));
        return;
      }
      if (page===2) {
        const count = cfg.order.length+' adım'+(result.width>1?' × '+result.width+' aralık':'');
        get('math').innerHTML = '<b>'+count+' × '+number(cfg.gap)+' vuruş × '+cfg.repeats+' tekrar = '+number(result.beats)+' vuruş</b>'+
          hint('İlk adım · '+pos(result.start,project.meter));
      }
      if (!last) return;
      get('page').innerHTML = review(result);
      const check = get('replace');
      action('go').disabled = result.crosses || !!check;
      if (check) check.onchange = ()=>{ action('go').disabled=!check.checked; };
      for (const [id,delta] of [['prev',-1],['next',1]]) {
        action(id).disabled = cfg.order.length===1;
        action(id).onclick = ()=>{
          const confirmed = check?.checked;
          current = (current+delta+cfg.order.length)%cfg.order.length;
          update();
          if (confirmed) { get('replace').checked = true; action('go').disabled = false; }
          action(id).focus({preventScroll:true});
        };
      }
    }

    function render() {
      const body = '<section id="pg-page">'+[soundPage,orderPage,rhythmPage,()=>''][page]()+'</section>'+
        '<p id="pg-error" class="pg-alert" role="alert" hidden></p>';
      const footer = '<div id="pg-nav">'+(page?button('back','Geri','plain','prev'):'')+
        button('play','Dinle','','play')+button('stop','','square','stop','aria-label="Durdur"')+
        button('go',page===3?'Besteye yaz':steps[page+1],'primary',page===3?'':'next')+'</div>';
      pop((page+1)+'/4 · '+steps[page]+' · '+inst.name,body,footer);
      get('page').onchange = e=>{
        const id = e.target.id.slice(3);
        if (id==='replace') return;
        onStop();
        const linked = cfg.duration===cfg.gap;
        if (id==='preset') cfg.order=e.target.value;
        else cfg[id] = (id==='scale'||id==='style')?e.target.value:+e.target.value;
        if (id==='gap') {
          cfg.duration = linked?cfg.gap:Math.min(cfg.duration,cfg.gap);
          get('duration').innerHTML = options(times(durations.filter(n=>n<=cfg.gap)),cfg.duration);
        }
        update();
      };
      if (page===1) {
        for (let i=0; i<=(isKit?4:8); i++) action('key'+i).onclick = ()=>{onStop();cfg.order+=i;update();};
        action('undo').onclick = ()=>{onStop();cfg.order=cfg.order.slice(0,-1);update();};
        action('empty').onclick = ()=>{onStop();cfg.order='';update();};
      }
      if (page) action('back').onclick = ()=>{onStop();page--;render();};
      action('play').onclick = ()=>{onStop();onPreview(preview(ctx,cfg));};
      action('stop').onclick = ()=>onStop();
      action('go').onclick = ()=>{
        onStop();
        if (page<3) { current=0; page++; render(); return; }
        const next = apply(ctx,cfg,get('replace')?.checked);
        dialog.close();
        onApply(next);
      };
      update();
    }
    render();
    dialog.addEventListener('close',()=>onStop(),{once:true});
  }
  globalThis.OrchestraProgram = {open,defaults,plan,apply,preview};
})();
