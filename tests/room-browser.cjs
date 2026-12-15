// Requires Playwright, Chromium and a server for web/ or the release HTML.
'use strict';
const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {chromium}=require('playwright');
const url=process.env.PDM_URL||'http://127.0.0.1:3391/index.html';
const executablePath=process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);
async function run(browser) {
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const failures=[];
  page.on('pageerror',err=>failures.push(err.message));
  const el=s=>page.locator(s);
  const act=name=>el('[data-action="'+name+'"]').click();
  const tool=name=>el('[data-room="'+name+'"]').click();
  const song=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pdm.project')));
  async function openTool(name) {
    await el('main#studio.easy').waitFor();
    await act('toolbox');
    await fits();
    await el('dialog[open] [data-action="'+name+'"]').tap();
  }
  async function fits() {
    const outside=await page.evaluate(()=>{
      const d=document.documentElement;
      const results=[];
      if(d.scrollHeight>d.clientHeight||d.scrollWidth>d.clientWidth)results.push('Sayfa');
      const dlg=document.querySelector('dialog[open]');
      if(dlg&&dlg.scrollHeight>dlg.clientHeight+1)results.push('Pencere');
      for(const b of (dlg||document).querySelectorAll('header button, main button:not(.seat),dialog[open] button')){
        if(b.offsetWidth&&b.scrollWidth>b.clientWidth+2)results.push(b.textContent);
      }
      return results;
    });
    assert.deepEqual(outside,[]);
  }
  if(process.env.PDM_OFFLINE_HTML){
    await page.context().setOffline(true);
    await page.route('**/*', route=>route.request().url()===url
      ?route.fulfill({path:process.env.PDM_OFFLINE_HTML,contentType:'text/html; charset=utf-8'})
      :route.abort());
  }
  await page.goto(url);
  await el('[data-mode=studio]').tap();
  await openTool('stage');
  await tool('example');
  assert.equal(await el('.seat').count(),5);
  assert.ok(await el('canvas[tabindex]').evaluate(c=>!!c.getContext('webgl2')));
  await act('play');
  await page.waitForFunction(()=>document.querySelector('.seat.sounding')&&document.querySelector('.roomHint').textContent.includes('vuruş'));
  await act('play');
  await page.waitForFunction(()=>!document.querySelector('.seat.sounding'));
  const [a,b]=await Promise.all([0,1].map(i=>el('.seat').nth(i).boundingBox()));
  const center=box=>[box.x+box.width/2,box.y+box.height/2];
  await page.mouse.move(...center(a));await page.mouse.down();
  await page.mouse.move(...center(b),{steps:4});await page.mouse.up();
  const moved=await song();
  assert.ok(moved.tracks[0].seat.x>moved.tracks[1].seat.x);
  assert.ok(moved.tracks[0].pan>moved.tracks[1].pan);
  await el('.seat').nth(2).tap();
  assert.equal(await el('#part').inputValue(),'2');
  await el('[data-player=program]').waitFor();await act('close');
  await tool('parts');await tool('explode');await tool('color');
  assert.equal(await el('[data-room=explode]').getAttribute('aria-pressed'),'true');
  await el('.prSelect select').selectOption({index:2});
  assert.notEqual(await el('.partTag').textContent(),'');
  await el('[title="Malzeme listesi"]').click();
  await el('[title="Montaj sırası"]').click();
  await el('[aria-label="Sonraki montaj adımı"]').click();
  await tool('solo');
  for (const [width,height] of [[1366,768],[568,320],[320,568]]){
    await page.setViewportSize({width,height});await page.waitForTimeout(160);await fits();
  }
  await tool('back');await fits();
  await act('multiply');await el('#copies').fill('2');await act('copyParts');
  assert.equal((await song()).tracks.length,7);
  await tool('other');await fits();await act('undo');
  assert.deepEqual(await song(),moved);
  await page.reload();await el('[data-mode=studio]').tap();await openTool('stage');
  await tool('other');await act('pitchMath');await fits();
  assert.match(await el('#stepsBetween').textContent(),/Hz/);
  await act('mathPlay');await act('close');
  await act('leaveStage');await openTool('advancedNotes');await act('chord');
  for(const pitch of [60,64])await el('[data-note="'+pitch+'"]').tap();
  await act('history');await act('stage');await tool('other');await act('divide');await act('splitNow');
  const split=await song();
  assert.ok(split.tracks.length>=7);
  assert.deepEqual(split.tracks[0].seat,moved.tracks[0].seat);
  await act('player');await el('[data-player=program]').click();await el('#pg-style').waitFor();await act('close');
  await act('stagePractice');await el('[data-action="exercise-back"]').waitFor();
  await act('close');await act('leaveStage');
  assert.deepEqual(failures,[]);
  console.log('3B çalma, sürükleme, konum, montaj, çoğaltma, geri alma, akor dağıtımı, hesap ve alıştırma geçti.');
}
(async()=>{
  const b=await chromium.launch({executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader']});
  try{await run(b);}finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
