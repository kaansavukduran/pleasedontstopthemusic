// Run against the normal site, a PDM_URL or a bundled PDM_OFFLINE_HTML.
'use strict';
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {chromium} = require('playwright');
const url = process.env.PDM_URL || 'http://127.0.0.1:3391/index.html';
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);

async function run(browser,width,height,mobile) {
  const page = await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    locale:'tr-TR',reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  const failures = [];
  page.on('pageerror',e=>failures.push(e.message));
  page.on('response',r=>{
    if (r.status()>=400 && ['script','stylesheet','font'].includes(r.request().resourceType()))
      failures.push(r.status()+' '+r.url());
  });
  if (process.env.PDM_OFFLINE_HTML) {
    await page.context().setOffline(true);
    await page.route('**/*',route=>route.request().url()===url ?
      route.fulfill({path:process.env.PDM_OFFLINE_HTML,contentType:'text/html; charset=utf-8'}):
      route.abort());
  }
  const el = s=>page.locator(s);
  const press = s=>mobile?el(s).tap():el(s).click();
  const easy = name=>press('[data-easy="'+name+'"]:visible');
  const act = name=>press('[data-action="'+name+'"]:visible');
  const key = pitch=>press('main [data-note="'+pitch+'"]');
  const song = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pdm.project')));
  const labels = ()=>el('.ezSlot span').allTextContents();
  async function fits(step) {
    const issues = await page.evaluate(async()=>{
      await document.fonts.ready;
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      const selectors = ['html','body','main.easy','.ezWrap','.ezHead','.ezPaper','.ezRead','.ezNotes',
        '.ezSheet','.ezSounds','.ezFoot','.ezKeys','main.easy button','dialog[open]','dialog[open] button'];
      return [...document.querySelectorAll(selectors.join(','))].filter(e=>{
        if (!e.clientWidth) return false;
        const box=e.getBoundingClientRect();
        return e.scrollWidth>e.clientWidth+2 || e.scrollHeight>e.clientHeight+2 ||
          box.top< -1 || box.left< -1 || box.bottom>innerHeight+1 || box.right>innerWidth+1;
      }).map(e=>e.dataset.easy||e.dataset.action||e.className||e.tagName);
    });
    assert.deepEqual(issues,[],JSON.stringify(page.viewportSize())+' '+step+' '+issues.join(', '));
  }
  async function open() {
    await page.goto(url,{timeout:30000});
    await press('[data-mode="studio"]');
    await el('main#studio.easy').waitFor();
  }
  await open();
  await fits('İlk açılış');
  const blank=await song();
  assert.equal(await el('.ezGhost').count(),4);
  await easy('play');
  await el('.ezSlot.isPlaying').first().waitFor();
  assert.equal(await el('.ezGhost').count(),0);
  await easy('play');
  assert.equal(await el('.ezGhost').count(),4);
  assert.deepEqual(await song(),blank);
  assert.ok(await el('main [data-action=undo]').isDisabled());

  const pitches=[60,64,67,72];
  if(mobile) {
    for(const n of pitches) await key(n);
  } else {
    for(const letter of 'adgk') await page.keyboard.press(letter);
  }
  const original=await song();
  assert.deepEqual(original.tracks[0].notes.map(n=>n.pitch),pitches);
  assert.deepEqual(await labels(),['Do','Mi','Sol','Do']);
  await fits('Dört nota');
  await press('.ezSlot[data-beat="1"]');
  await key(62);
  assert.deepEqual((await song()).tracks[0].notes.map(n=>n.pitch),[60,62,67,72]);
  await act('undo');
  assert.deepEqual(await song(),original);

  await easy('rhythm');
  await easy('pick-house');
  await page.waitForFunction(()=>Sound.position()>0);
  await act('close');
  assert.deepEqual(await song(),original);
  await easy('rhythm');
  await easy('pick-disco');
  await easy('apply');
  const disco=await song();
  assert.deepEqual(disco.tracks.map(t=>t.instrument),['piano','drums']);
  assert.deepEqual(disco.tracks[0],original.tracks[0]);
  assert.ok(disco.tracks[1].notes.length>0);
  await easy('rhythm');
  await easy('pick-dnb');
  await easy('apply');
  const updated=await song();
  assert.equal(updated.tracks.length,2);
  assert.deepEqual(updated.tracks[0],original.tracks[0]);
  assert.notDeepEqual(updated.tracks[1].notes,disco.tracks[1].notes);
  await easy('rhythm');
  await easy('erase');
  assert.deepEqual(await song(),original);
  await act('undo');
  assert.deepEqual(await song(),updated);
  await open();
  assert.deepEqual(await labels(),['Do','Mi','Sol','Do']);
  assert.deepEqual(await song(),updated);
  assert.match(await el('[data-easy=rhythm]').innerText(),/Drum/);

  if(mobile) {
    for(const size of [{width:320,height:568},{width:568,height:320}]) {
      await page.setViewportSize(size);
      await fits('Beste');
      await easy('rhythm');
      await fits('Ritmi değiştir');
      await act('close');
      await act('toolbox');
      await fits('Gelişmiş');
      await act('close');
    }
    await page.setViewportSize({width,height});
  }
  await act('toolbox');
  await press('dialog[open] [data-action=desk]');
  await el('.dkGrid [data-channel="0"]').waitFor();
  await press('[data-desk=exit]');
  await el('main#studio.easy').waitFor();
  assert.deepEqual(await song(),updated);

  // Follow the audio clock across measures without changing the edit cursor.
  await easy('project');
  await act('settings');
  assert.equal(await el('dialog #velocity,dialog #meter').count(),0);
  await el('#title').fill('İki ölçü');
  await el('#bpm').fill('200');
  await act('apply');
  assert.equal((await song()).title,'İki ölçü');
  await easy('more');
  await key(65);
  await easy('rhythm');
  await easy('pick-funk');
  await easy('apply');
  const extended=await song();
  assert.equal(extended.tracks.length,2);
  assert.equal(extended.tracks[0].notes.at(-1).at,4);
  await easy('prev');
  await easy('play');
  await page.waitForFunction(()=>document.querySelector('.ezPages span').textContent==='2. ölçü');
  assert.equal((await labels())[0],'Fa');
  await easy('play');
  assert.equal(await el('.ezPages span').innerText(),'1. ölçü');
  assert.deepEqual(await song(),extended);
  await easy('instrument');
  await el('#ezTrack').selectOption('1');
  await el('.ezPads').waitFor();
  await fits('Davul');
  await easy('instrument');
  await el('#ezTrack').selectOption('0');
  assert.deepEqual(await labels(),['Do','Mi','Sol','Do']);

  // A chord entered in the advanced editor must survive simple keyboard use.
  const chord=structuredClone(updated);
  const notes=chord.tracks[0].notes;
  notes.splice(1,0,{...notes[0],pitch:64},{...notes[0],pitch:67});
  await page.evaluate(p=>localStorage.setItem('pdm.project',JSON.stringify(p)),chord);
  await open();
  await el('.ezComplex [data-action=desk]').waitFor();
  await fits('Akor');
  await key(65);
  await page.keyboard.press('g');
  assert.deepEqual(await song(),chord);
  assert.ok(await el('main [data-action=undo]').isDisabled());
  assert.deepEqual(failures,[]);
  await page.context().close();
  console.log(width+'×'+height+' · Kolay beste, örnek, düzeltme, ritim, geri alma, yeniden açma, Stüdyo ve akor koruması geçti.');
}

(async()=>{
  const browser=await chromium.launch({executablePath,args:['--no-sandbox']});
  try {
    await run(browser,390,844,true);
    await run(browser,1366,768,false);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
