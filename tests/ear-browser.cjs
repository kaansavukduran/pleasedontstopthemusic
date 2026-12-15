// Start at the public entry, then use the same controls as a learner.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {existsSync}=require('node:fs');
const url=process.env.PDM_URL||'http://127.0.0.1:3391/index.html';
const executablePath=process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);
async function run(browser,width,height,mobile){
 const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'tr-TR',reducedMotion:'reduce'});
 const fail=[];
 page.on('pageerror',e=>fail.push(e.message));
 page.setDefaultTimeout(9000);
 if(process.env.PDM_OFFLINE_HTML){
  await page.context().setOffline(true);
  await page.route('**/*',route=>route.request().url()===url?
   route.fulfill({path:process.env.PDM_OFFLINE_HTML,contentType:'text/html; charset=utf-8'}):route.abort());
 }
 const el=s=>page.locator(s);
 const press=s=>mobile?el(s).tap():el(s).click();
 const act=name=>press('[data-action="'+name+'"]:visible');
 const ear=name=>press('[data-ear="'+name+'"]:visible');
 const saved=k=>page.evaluate(key=>JSON.parse(localStorage.getItem('pdm.'+key)),k);
 const progress=()=>saved('earTraining');
 const wait=()=>page.waitForFunction(()=>document.querySelector('[data-ear=example]').textContent==='Örnek'&&document.querySelector('[data-ear=mine]').textContent==='Yazdığım');
 const hint=()=>el('#earHint').innerText();
 const shot=async name=>{
  if(process.env.PDM_EAR_SHOTS){
   await page.waitForTimeout(420);
   await page.screenshot({path:process.env.PDM_EAR_SHOTS+'-'+name+'-'+width+'.png'});
  }
 };
 const open=async (kind,id)=>{
  await ear('menu');
  await el('#earKind').selectOption(kind);
  await ear('open:'+id);
 };
 const listen=async()=>{
  await ear('example');
  await page.waitForFunction(()=>Sound.position()>.1);
  await wait();
 };
 try{
  await page.goto(url,{timeout:30000});
  await act('ear');
  assert.equal(await el('h1').innerText(),'İki tuşu ayırt et');
  assert.equal(await el('.ezSlot').count(),4);
  const box=await el('.earPaper').boundingBox();
  await ear('example');
  await page.waitForSelector('.earScore .isPlaying');
  assert.deepEqual(await el('.ezSlot>span').allTextContents(),Array(4).fill('·'));
  assert.equal(await el('.key.lit').count(),0);
  assert.deepEqual((await progress()).done,[]);
  await wait();
  assert.equal((await progress()).drafts['ear-iki'].heard,true);
  await ear('input:60');
  await ear('input:62');
  await ear('undo');
  assert.deepEqual((await progress()).drafts['ear-iki'].input,[60,null,null,null]);
  await page.reload({timeout:30000});
  await act('ear');
  assert.equal(await el('[data-ear="beat:1"]').getAttribute('aria-pressed'),'true');
  if(mobile)await ear('input:60');else await page.keyboard.press('a');
  for(const pitch of [62,60])await ear('input:'+pitch);
  await ear('check');
  assert.equal(await el('.earRight').count(),3);
  assert.match(await hint(),/2\. vuruş.*ince/);
  assert.equal(await el('[data-ear=scope]').getAttribute('aria-pressed'),'true');
  assert.deepEqual((await progress()).done,[]);
  await shot('yanit');
  await ear('slow');
  await ear('example');
  await page.waitForFunction(()=>Sound.position()>1.05&&Sound.position()<2);
  await wait();
  await ear('mine');await wait();
  await ear('input:62');await ear('check');
  assert.equal(await el('.earRight').count(),4);
  assert.deepEqual((await progress()).done,['ear-iki']);
  assert.deepEqual(await el('.earPaper').boundingBox(),box);
  assert.match(await el('#earWhy').innerText(),/değiştir/);
  await shot('dogru');
  await ear('studio');
  await el('.dkGrid').waitFor();
  const score=await saved('project');
  assert.deepEqual(score.tracks[0].notes.map(n=>n.pitch),[60,62,62,60]);
  assert.equal(score.bpm,72);
  assert.equal(score.study.id,'ear-iki');
  await act('review');
  await press('#lbDemo0');
  await page.waitForFunction(()=>Sound.position()>.1);
  await press('dialog .square[data-action=close]');
  await press('[data-mode=learn]');
  assert.equal(await el('.earRight').count(),4);
  await ear('studio');
  await el('[data-action=confirm]').waitFor();
  await press('dialog .square[data-action=close]');
  await ear('next');
  assert.equal(await el('h1').innerText(),'Sesin yönünü izle');
  await open('rhythm','ear-alkis');
  assert.equal(await el('[data-ear=slow]').getAttribute('aria-pressed'),'true');
  await ear('slow');
  await listen();
  for(const value of [1,1,1])await ear('input:'+value);
  assert.ok(await el('[data-ear=check]').isDisabled());
  await ear('input:1');await ear('check');
  assert.match(await hint(),/3\. vuruş/);
  await ear('input:0');await ear('check');
  assert.equal(await el('.earRight').count(),4);
  await shot('ritim');
  await ear('studio');
  await act('confirm');
  assert.deepEqual((await saved('project')).tracks[0].notes.map(n=>n.at),[0,1,3]);
  await press('[data-mode=learn]');
  await ear('retry');
  assert.deepEqual((await progress()).done,['ear-iki','ear-alkis']);
  await listen();
  for(const value of [1,1,0,1])await ear('input:'+value);
  await ear('check');
  assert.equal(await el('#earCount').innerText(),'2 / 18 tamamlandı');
  await open('mixed','ear-isaret');
  await ear('input:67');await ear('input:72');await ear('input:0');
  await ear('menu');
  await press('dialog .square[data-action=close]');
  await act('backLearn');
  assert.equal(await el('#learn').count(),1);
  await act('ear');
  assert.deepEqual(await el('.ezSlot>span').allTextContents(),['Sol','İnce Do','Sus','·']);
  assert.deepEqual((await saved('project')).tracks[0].notes.map(n=>n.at),[0,1,3]);
  assert.deepEqual(fail,[]);
  console.log(width+'×'+height+' · İşitme, yazma, tek vuruş, yavaşlatma, geri bildirim, taslak, ritim, ilerleme, Stüdyo ve iptal geçti.');
 }finally{await page.context().close()}
}
(async()=>{
 const b=await chromium.launch({executablePath,args:['--no-sandbox']});
 try{await run(b,390,844,true);await run(b,1366,768,false)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
