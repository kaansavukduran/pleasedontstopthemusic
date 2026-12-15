// Run against web/ on port 3391, PDM_URL, or a bundled PDM_OFFLINE_HTML file.
'use strict';
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {chromium} = require('playwright');
const url = process.env.PDM_URL || 'http://127.0.0.1:3391/index.html';
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);

async function run(browser,width,height,mobile) {
  const page = await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    acceptDownloads:true,locale:'tr-TR',reducedMotion:'reduce'});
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
  const press = s=>mobile ? el(s).tap() : el(s).click();
  const act = name=>press('[data-action="'+name+'"]');
  const desk = name=>press('[data-desk="'+name+'"]');
  const song = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pdm.project')));
  async function fits(step) {
    const issues = await page.evaluate(()=>{
      const areas = ['html','body','dialog[open]','.dkTransport','.dkTop','.dkBar','.dkFoot','.dkTabs'];
      return [...document.querySelectorAll(areas.join(','))]
        .filter(e=>e.scrollWidth>e.clientWidth+1 || e.scrollHeight>e.clientHeight+1)
        .map(e=>e.className||e.tagName);
    });
    assert.deepEqual(issues,[],width+'×'+height+' '+step);
  }
  async function openStudio() {
    await press('[data-mode=studio]');
    await el('main#studio.easy').waitFor();
    await act('toolbox');
    await fits('Gelişmiş');
    await press('dialog[open] [data-action="desk"]');
    await el('.dkGrid [data-channel="0"]').waitFor();
    await fits('Stüdyo');
  }
  async function download(kind) {
    await act('export');
    await el('#fileKind').selectOption(kind);
    await fits('İndir');
    const [file] = await Promise.all([page.waitForEvent('download'),act('saveFile')]);
    assert.equal(await file.failure(),null);
    assert.ok(file.suggestedFilename().endsWith(kind==='midi'?'.mid':'.json'));
    const chunks = [];
    for await (const chunk of await file.createReadStream()) chunks.push(chunk);
    return Buffer.concat(chunks);
  }

  await page.goto(url);
  await openStudio();
  await desk('grooves');
  await desk('style-disco');
  await fits('Kalıplar');
  await desk('band');
  const band = await song();
  assert.equal(band.tracks.length,6);
  assert.ok(band.tracks.every(t=>t.notes.length));
  const channel = id=>band.tracks.findIndex(t=>t.instrument===id);
  const drums = channel('drums'), bass = channel('bass'), piano = channel('piano');
  const selectTrack = i=>press('[data-channel="'+i+'"]');
  assert.equal(band.tracks[bass].pizzicato,true);

  const clock = el('.dkTime b');
  const initial = await clock.innerText();
  await desk('play');
  await page.waitForFunction(start=>document.querySelector('.dkTime b').textContent!==start,initial);
  assert.equal(await el('[data-desk=play]').getAttribute('aria-label'),'Duraklat');
  await desk('play');
  assert.equal(await el('[data-desk=play]').getAttribute('aria-label'),'Çal');
  assert.notEqual(await clock.innerText(),initial);
  await desk('home');
  assert.equal(await clock.innerText(),initial);

  // Loop just the second bar. Check the live counter crosses the boundary
  // without relying on how quickly this machine starts its audio device.
  await desk('loop');
  await el('#dkFrom').selectOption('1');
  await el('#dkTo').selectOption('1');
  await desk('on');
  const loop = el('[data-desk=loop]');
  assert.equal(await loop.getAttribute('aria-pressed'),'true');
  await desk('play');
  const inBar = beats=>page.waitForFunction(values=>{
    const label = document.querySelector('.dkTime small').textContent;
    return values.some(v=>label==='2. ölçü · '+v+'. vuruş');
  },beats);
  await inBar([3,4]);
  await inBar([1,2]);
  await desk('play');
  await desk('loop');
  await desk('off');
  assert.equal(await loop.getAttribute('aria-pressed'),'false');
  await desk('home');

  await selectTrack(drums);
  await desk('steps');
  await fits('Davul adımları');
  assert.deepEqual((await el('[data-keypitch]').evaluateAll(rows=>rows.map(r=>+r.dataset.keypitch))).slice(0,6),
    [36,38,42,46,45,49]);
  assert.match(await el('[data-keypitch="38"]').innerText(),/Trampet/);
  const cell = '[data-rowpitch="45"] [data-slot="0.25"]';
  assert.equal(await el(cell).getAttribute('aria-pressed'),'false');
  await press(cell);
  assert.equal(await el(cell).getAttribute('aria-pressed'),'true');
  assert.ok((await song()).tracks[drums].notes.some(n=>n.pitch===45 && n.at===.25));
  await press(cell);
  assert.deepEqual(await song(),band);

  await desk('stepSetup');
  await fits('Adım ayarları');
  await el('#dkGrid').selectOption('0.5');
  await el('#dkLength').selectOption('1');
  await el('#dkPower').fill('71');
  await desk('set');
  const row = '[data-rowpitch="45"] ';
  assert.equal(await el(row+'[data-slot]').count(),8);
  const blank = row+'[data-slot="0.5"]';
  assert.equal(await el(blank).getAttribute('aria-pressed'),'false');
  await desk('edit');
  await press(blank);
  assert.equal(await el('#ev-pitch').inputValue(),'45');
  await act('ev-beats');
  assert.equal(+await el('#ev-at').inputValue(),.5);
  await act('close');
  await desk('edit');
  assert.deepEqual(await song(),band);

  // These two drum rows start empty in the first measure of the disco band.
  // Let recording stop on its own, then undo the whole take as a single edit.
  await desk('rec');
  await fits('Bir ölçü kaydet');
  await desk('begin');
  assert.equal(await el('[data-desk=rec]').getAttribute('aria-pressed'),'true');
  for (const pitch of [45,49]) await press('[data-keypitch="'+pitch+'"]');
  await el('[data-desk=rec][aria-pressed="false"]').waitFor();
  const hits = (await song()).tracks[drums].notes.filter(n=>n.at<band.meter && [45,49].includes(n.pitch));
  assert.deepEqual(hits.map(n=>n.pitch).sort(),[45,49]);
  assert.ok(hits.every(n=>Number.isInteger(n.at*2) && n.duration===.5 && n.velocity===.71));
  await act('undo');
  assert.deepEqual(await song(),band);

  await desk('tracks');
  await selectTrack(piano);
  await desk('note');
  await el('#ev-at').fill('0,149');
  await el('#ev-duration').fill('0.547');
  await el('#ev-pitch').selectOption('79');
  await el('#ev-velocity').fill('73');
  await act('ev-beats');
  await act('ev-seconds');
  await fits('Saniye ile nota ekleme');
  await act('ev-preview');
  await act('ev-save');
  const beats = seconds=>Math.round(seconds*band.bpm*480/60)/480;
  const note = {pitch:79,at:beats(.149),duration:beats(.547),velocity:.73};
  const notes = (await song()).tracks[piano].notes;
  assert.equal(notes.length,band.tracks[piano].notes.length+1);
  const i = notes.findIndex(n=>n.at===note.at && n.pitch===note.pitch);
  assert.deepEqual(notes[i],note);

  const block = '[data-line="'+piano+'"] .dkLane i[data-evt="'+i+'"]';
  await press(block);
  assert.equal(await el('#ev-pitch').inputValue(),'79');
  await el('#ev-duration').fill('0,381');
  await act('ev-save');
  const edited = await song();
  assert.deepEqual(edited.tracks[piano].notes[i],{...note,duration:beats(.381)});
  await press(block);
  await act('ev-delete');
  assert.deepEqual(await song(),band);
  await act('undo');
  assert.deepEqual(await song(),edited);

  await page.reload();
  await openStudio();
  assert.deepEqual(await song(),edited);
  await selectTrack(bass);
  await desk('menu');
  assert.equal(await el('[data-desk=pluck]').innerText(),'Yayla çal');
  await desk('pluck');
  assert.ok(!(await song()).tracks[bass].pizzicato);
  await act('undo');
  assert.deepEqual(await song(),edited);
  assert.deepEqual(JSON.parse((await download('json')).toString()),edited);
  const midi = await download('midi');
  assert.equal(midi.toString('ascii',0,4),'MThd');
  assert.equal(midi.readUInt16BE(10),edited.tracks.length+1);
  assert.equal(midi.readUInt16BE(12),480);
  // The hint changes height during a drag on narrow screens. It must not
  // detach the captured note or change its time scale.
  if(mobile) {
    await page.setViewportSize({width:320,height:568});
    await desk('grooves');
    await desk('duo');
    await desk('band');
    await act('confirm');
    const duo=await song();
    assert.deepEqual(duo.tracks.map(t=>t.instrument),['drums','bass']);
    await desk('more');
    await desk('more');
    const lane=el('[data-line="0"] .dkLane');
    const r=await lane.locator('i[data-evt="0"]').boundingBox();
    const step=(await lane.boundingBox()).width/16;
    const x=r.x+r.width/2, y=r.y+r.height*.6;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+step,y,{steps:4});
    await page.mouse.up();
    assert.ok((await song()).tracks[0].notes.some(n=>n.pitch===36 && n.at===.25));
    await act('undo');
    assert.deepEqual(await song(),duo);
    await desk('seek');
    await el('#dkSec').fill('45,1');
    await desk('go');
    assert.equal((await song()).bars,23);
    await desk('note');
    assert.equal(+await el('#ev-at').inputValue(),45.1);
    await act('close');
    await act('undo');
    assert.deepEqual(await song(),duo);
  }
  assert.deepEqual(failures,[]);
  await page.context().close();
  console.log(width+'×'+height+' · Stüdyo, grup, döngü, adım, kayıt, nota, geri alma, pizzicato, JSON ve MIDI geçti.');
}

(async()=>{
  const browser = await chromium.launch({executablePath,args:['--no-sandbox']});
  try {
    await run(browser,390,844,true);
    await run(browser,1366,768,false);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
