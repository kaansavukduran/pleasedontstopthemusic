// Stereo activity reflects the written notes and channel settings, not a dB measurement.
;(() => {
  'use strict';
  const pct = v => '%'+Math.round(100*Math.abs(v));
  const side = v => Math.abs(v)<.005?'Orta':(v<0?'Sol ':'Sağ ')+pct(v);
  const arrow = direction => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><path d="'+(direction<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>';
  const markup = `
    <button type="button" data-mix="select" class="bm-name"><span></span><b></b></button>
    <span class="bm-gain">Ses <b></b></span>
    <div class="bm-rail">
      <div class="bm-slide">
        <input type="range" min="0" max="1" step=".01" data-mix="volume" aria-orientation="vertical">
      </div>
      <div class="bm-meter" title="Notalara göre sol ve sağ ses düzeyi" aria-hidden="true"><i></i><i></i></div>
    </div>
    <div class="bm-pan">
      <div><span>Sol</span><b></b><span>Sağ</span></div>
      <input type="range" min="-1" max="1" step=".01" data-mix="pan">
    </div>
    <div class="bm-switches">
      <button type="button" data-mix="mute" title="Bu çalgıyı sustur">Sustur</button>
      <button type="button" data-mix="solo" title="Yalnızca Solo açık olan çalgıları dinle">Solo</button>
    </div>`;

  // A quarter-beat table keeps even a dense orchestral score out of the animation loop.
  function activity(notes,project) {
    const slots = new Float32Array(project.bars*project.meter*4);
    for(const note of notes){
      const start=Math.floor(note.at*4), end=Math.min(slots.length,Math.ceil((note.at+note.duration)*4-1e-9));
      for(let i=start;i<end;i++) slots[i]+=note.velocity**2*(i===start?1:.65);
    }
    return slots;
  }
  function create(container,api) {
    const root=document.createElement('div');
    root.className='bmix';
    root.setAttribute('role','region');
    root.setAttribute('aria-label','Çalgıların ses dengesi');
    root.innerHTML=`
      <div class="bm-top">
        <div class="bm-count"></div>
        <div class="bm-pages">
          <button type="button" data-mix="prev" aria-label="Önceki çalgılar">${arrow(-1)}</button>
          <select data-mix="page" aria-label="Gösterilen çalgılar"></select>
          <button type="button" data-mix="next" aria-label="Sonraki çalgılar">${arrow(1)}</button>
        </div>
        <span class="bm-tip">Sesi artırmak için sürgüyü yukarı çek. Solo ile yalnızca seçtiklerini dinle.</span>
      </div>
      <div class="bm-console">
        <div class="bm-bank"></div>
        <div class="bm-guide">
          <p><b>Ses düzeyi</b>Dikey sürgüyü yukarı çekince çalgının sesi güçlenir.</p>
          <p><b>Sol ve sağ</b>Yatay sürgü sesi seçtiğin tarafa taşır. Ortada iki taraftan da eşit duyarsın.</p>
          <p><b>Birlikte dinle</b>Sustur ile o çalgının sesini kes. Solo açıkken yalnızca Solo seçtiğin çalgıları duyarsın.</p>
        </div>
      </div>`;
    container.append(root);
    const find=s=>root.querySelector(s);
    const bank=find('.bm-bank'), pages=find('.bm-pages'), choose=find('[data-mix=page]');
    const names=new Map(api.instruments.map(i=>[i.id,i.name]));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let page=0, capacity=0, total=0, selected=-1, strips=[], disposed=false;
    let beat=null, startTime=0, frame=0, previousTime=0;

    function strip(index) {
      const el=document.createElement('div');
      el.className='bm-strip';
      el.dataset.track=index;
      el.style.setProperty('--bm-tone',['#ffa275','#7ad4c4','#adc3ff','#eab1dc','#ead17e','#a4d997'][index%6]);
      el.setAttribute('role','group');
      el.innerHTML=markup;
      bank.append(el);
      const take=s=>el.querySelector(s);
      return {
        el,index,select:take('.bm-name'),num:take('.bm-name span'),name:take('.bm-name b'),
        volume:take('[data-mix=volume]'),pan:take('[data-mix=pan]'),
        gainText:take('.bm-gain b'),panText:take('.bm-pan b'),
        mute:take('[data-mix=mute]'),solo:take('[data-mix=solo]'),
        left:take('.bm-meter i'),right:take('.bm-meter i:last-child')
      };
    }
    function readout(c) {
      const gain=+c.volume.value, pan=+c.pan.value;
      c.gainText.textContent=pct(gain);
      c.panText.textContent=pan===0?'Orta':(pan<0?'← ':'→ ')+pct(pan);
      c.volume.setAttribute('aria-valuetext',pct(gain));
      c.pan.setAttribute('aria-valuetext',side(pan));
      c.volume.style.setProperty('--gain',gain*100+'%');
      const angle=(pan+1)*Math.PI/4;
      c.l=pan===1?0:gain*Math.cos(angle);
      c.r=pan===-1?0:gain*Math.sin(angle);
    }
    function refresh() {
      if(disposed)return;
      const project=api.project, tracks=project.tracks, width=root.clientWidth, height=root.clientHeight;
      const space=height<180?156:height<260?136:130;
      const size=Math.max(1,Math.min(12,Math.floor(width/space)));
      const resized=size!==capacity, changed=tracks.length!==total;
      capacity=size;
      total=tracks.length;
      const count=Math.ceil(total/capacity);
      if(api.index!==selected||resized)page=Math.floor(api.index/capacity);
      selected=api.index;
      page=Math.max(0,Math.min(page,count-1));
      const first=page*capacity, last=Math.min(first+capacity,total);
      if(changed||resized){
        find('.bm-count').textContent=total+' çalgı';
        root.classList.toggle('bm-sparse',total<=2);
        root.classList.toggle('bm-paged',count>1);
        pages.hidden=count<=1;
        choose.replaceChildren();
        for(let i=0;i<count;i++){
          const a=i*capacity+1,b=Math.min(total,a+capacity-1);
          choose.add(new Option((a===b?a:a+'–'+b)+' / '+total+' çalgı',i));
        }
      }
      choose.value=String(page);
      find('[data-mix=prev]').disabled=page===0;
      find('[data-mix=next]').disabled=page>=count-1;
      if(first!==strips[0]?.index||strips.length!==last-first){
        bank.replaceChildren();
        bank.style.setProperty('--visible',last-first);
        strips=Array.from({length:last-first},(_,i)=>strip(first+i));
      }
      const solo=tracks.some(t=>t.solo);
      for(const c of strips){
        const t=tracks[c.index], name=names.get(t.instrument)||'Çalgı', title=(c.index+1)+'. '+name;
        c.el.setAttribute('aria-label',title);
        c.num.textContent=String(c.index+1).padStart(2,'0');
        c.name.textContent=name;
        c.select.title=title+' çalgısını seç';
        c.select.setAttribute('aria-pressed',c.index===selected);
        c.el.classList.toggle('bm-selected',c.index===selected);
        c.mute.setAttribute('aria-pressed',t.mute);
        c.solo.setAttribute('aria-pressed',t.solo);
        c.mute.setAttribute('aria-label',title+' çalgısını sustur');
        c.solo.setAttribute('aria-label',title+' için Solo');
        c.volume.setAttribute('aria-label',title+' ses düzeyi');
        c.pan.setAttribute('aria-label',title+' sol ve sağ dengesi');
        c.volume.value=t.volume;
        c.pan.value=t.pan;
        c.quiet=t.mute||(solo&&!t.solo);
        c.el.classList.toggle('bm-quiet',c.quiet);
        c.slots=activity(t.notes,project);
        readout(c);
      }
      if(!api.playing)tick(null);
      else draw(performance.now());
    }
    function move(next) {
      page=next;
      refresh();
    }
    root.addEventListener('click',e=>{
      const btn=e.target.closest('button[data-mix]');
      if(!btn||btn.disabled||disposed)return;
      const key=btn.dataset.mix;
      if(key==='prev'||key==='next')return move(page+(key==='prev'?-1:1));
      const i=+btn.closest('.bm-strip').dataset.track;
      if(key==='select')api.select(i);
      else api.edit(i,{[key]:!api.project.tracks[i][key]});
    });
    root.addEventListener('input',e=>{
      const el=e.target.closest('.bm-strip');
      if(el)readout(strips[Number(el.dataset.track)-page*capacity]);
    });
    root.addEventListener('change',e=>{
      if(disposed)return;
      if(e.target===choose)return move(+choose.value);
      const index=+e.target.closest('.bm-strip').dataset.track;
      const key=e.target.dataset.mix, value=+e.target.value;
      if(api.project.tracks[index][key]!==value)api.edit(index,{[key]:value});
    });
    function draw(now) {
      const elapsed=Math.max(0,now-startTime)*api.project.bpm/60000;
      const pos=beat===null?-1:4*(beat+elapsed);
      const phase=pos-Math.floor(pos);
      const pulse=reduced.matches?1:1-.23*phase;
      for(const c of strips){
        const level=c.quiet?0:Math.sqrt(c.slots[Math.floor(pos)]||0)*pulse;
        c.left.style.setProperty('--level',Math.min(1,level*c.l));
        c.right.style.setProperty('--level',Math.min(1,level*c.r));
      }
    }
    function advance(now) {
      frame=0;
      if(disposed)return;
      if(!api.playing||beat===null)return tick(null);
      // The studio transport already supplies fractional beats. Fill in gaps
      // only when the host supplies integer beats or skips animation frames.
      if(now-previousTime>=48){draw(now);previousTime=now}
      frame=requestAnimationFrame(advance);
    }
    function tick(value) {
      if(disposed)return;
      if(value==null||!api.playing){
        beat=null;
        cancelAnimationFrame(frame);
        frame=0;
        draw(performance.now());
      }else{
        if(value!==beat){
          beat=value;
          startTime=performance.now();
          previousTime=startTime;
          draw(startTime);
        }
        if(!frame)frame=requestAnimationFrame(advance);
      }
    }
    const observer=new ResizeObserver(refresh);
    observer.observe(root);
    refresh();
    return {refresh,tick,dispose(){
      disposed=true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      root.remove();
    }};
  }
  globalThis.BandMixer={create};
})();
