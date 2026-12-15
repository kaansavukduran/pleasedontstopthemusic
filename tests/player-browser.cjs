// Exercise the stage from the normal Sandbox entry, online or in a single-file build.
'use strict';
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {chromium} = require('playwright');
const url = process.env.PDM_URL || 'http://127.0.0.1:3391/index.html';
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);

async function run(browser,width,height,mobile) {
  const page = await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    locale:'tr-TR',reducedMotion:'reduce'});
  page.setDefaultTimeout(8000);
  const failures = [];
  page.on('pageerror',err=>failures.push(err.message));
  page.on('response',r=>{
    if (r.status()>=400 && ['script','stylesheet','font'].includes(r.request().resourceType()))
      failures.push(r.status()+' '+r.url());
  });
  if(process.env.PDM_OFFLINE_HTML) {
    await page.context().setOffline(true);
    await page.route('**/*',route=>route.request().url()===url
      ?route.fulfill({path:process.env.PDM_OFFLINE_HTML,contentType:'text/html; charset=utf-8'})
      :route.abort());
  }
  const el = s=>page.locator(s);
  const press = s=>mobile?el(s).tap():el(s).click();
  const act = name=>press('[data-action="'+name+'"]:visible');
  const player = name=>press('dialog[open] [data-player="'+name+'"]');
  const choice = (name,value)=>el('#pe-'+name).selectOption(String(value));
  const song = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pdm.project')));
  const seat = '.seat[data-seat="1"]';
  const note = (pitch,at,duration=.5)=>({pitch,at,duration,velocity:.8});

  async function enterStage() {
    await press('[data-mode="studio"]');
    await act('toolbox');
    await act('stage');
    await el('.seat').first().waitFor();
  }
  async function fits() {
    const issues = await page.evaluate(async()=>{
      await document.fonts.ready;
      const dialog=document.querySelector('dialog[open]');
      const targets=[document.documentElement,dialog,...dialog.querySelectorAll('.dialogBody,button,select,.pe-strip')];
      return targets.filter(t=>{
        const box=t.getBoundingClientRect();
        return t.clientWidth && (t.scrollWidth>t.clientWidth+2 || t.scrollHeight>t.clientHeight+2 ||
          box.left< -1 || box.top< -1 || box.right>innerWidth+1 || box.bottom>innerHeight+1);
      }).map(t=>t.id||t.dataset.player||t.className||t.tagName);
    });
    assert.deepEqual(issues,[],(await el('#popTitle').innerText())+' '+JSON.stringify(page.viewportSize())+' '+issues);
  }
  async function preview(before,mode='listen') {
    await player(mode);
    await page.waitForFunction(()=>Sound.position()>0);
    assert.deepEqual(await song(),before);
  }
  await page.goto(url,{timeout:30000});
  await enterStage();
  await act('add');
  await press('[data-family="Yaylılar"]');
  await press('[data-instrument="viola"]');
  await act('append');
  const initial=await song();
  assert.deepEqual(initial.tracks.map(t=>t.instrument),['piano','viola']);
  await press(seat);
  assert.match(await el('#popTitle').innerText(),/Viyola/);
  await choice('root',65);
  await preview(initial);
  await act('close');
  assert.deepEqual(await song(),initial);

  // Empty melodies should stay editable. A rest is a gap, not a MIDI pitch.
  await press(seat);
  await player('melody');
  await player('next');
  await el('#pe-error:visible').waitFor();
  for(const pitch of [62,65,64])await press('[data-pitch="'+pitch+'"]');
  await player('undo');
  await player('rest');
  await press('[data-pitch="69"]');
  assert.match(await el('.pe-strip').innerText(),/Sus/);
  await fits();
  await player('next');
  await choice('technique','pizzicato');
  await fits();
  await player('next');
  await choice('beat',1.25);
  await choice('duration',.5);
  await fits();
  await player('next');
  await fits();
  await preview(initial,'ensemble');
  await player('apply');
  const melody=await song();
  assert.deepEqual(melody.tracks[0],initial.tracks[0]);
  assert.equal(melody.tracks[1].pizzicato,true);
  assert.deepEqual(melody.tracks[1].notes,[note(62,.25),note(65,.75),note(69,1.75)]);

  // Splitting a chord adds players only on confirmation. Cancel keeps the draft.
  await press(seat);
  await player('chord');
  await choice('arrange','split');
  await fits();
  await player('next');
  assert.equal(await el('#pe-technique').inputValue(),'pizzicato');
  await player('next');
  await choice('beat',1.25);
  await player('next');
  assert.match(await el('.pe-alert').innerText(),/2 nota/);
  await fits();
  await preview(melody);
  await player('apply');
  await fits();
  assert.deepEqual(await song(),melody);
  await player('back');
  assert.deepEqual(await song(),melody);
  await player('apply');
  await player('confirm');
  const split=await song();
  assert.equal(await el('.seat').count(),4);
  assert.deepEqual(split.tracks[0],initial.tracks[0]);
  assert.ok(split.tracks.slice(1).every(t=>t.instrument==='viola'&&t.pizzicato));
  assert.deepEqual(split.tracks.slice(1).map(t=>t.notes),[
    [note(60,.25,1),note(69,1.75)],[note(64,.25,1)],[note(67,.25,1)]
  ]);
  await press('[data-room="other"]');
  await act('undo');
  assert.deepEqual(await song(),melody);
  assert.equal(await el('.seat').count(),2);
  await page.reload({timeout:30000});
  await enterStage();
  assert.deepEqual(await song(),melody);
  if(mobile)await press(seat);
  else await el(seat).press('Enter');
  await player('double');
  await choice('root',60);
  await choice('second',67);
  await player('next');
  assert.equal(await el('#pe-technique').inputValue(),'pizzicato');
  await player('next');
  await choice('bar',2);
  await player('next');
  await preview(melody,'ensemble');
  await player('apply');
  assert.deepEqual((await song()).tracks[1].notes,[...melody.tracks[1].notes,note(60,4,1),note(67,4,1)]);
  // In portrait the two lower seats line up with Listen and Next.
  // A click synthesized after touchend must not reach either control.
  if(mobile) {
    await page.evaluate(()=>{
      window.edits=[];
      document.addEventListener('click',e=>{
        const control=e.target.closest('[data-player]');
        if(control)window.edits.push(control.dataset.player);
      },true);
    });
    for(const [family,id,title] of [['Telli çalgılar','ukulele','Ukulele'],['Tuşlular','accordion','Akordeon']]) {
      await act('add');
      await press('[data-family="'+family+'"]');
      await press('[data-instrument="'+id+'"]');
      await act('append');
      await el('.seat').last().tap();
      assert.equal(await el('dialog[open] #popTitle').innerText(),title+' · Ne çalsın?');
      assert.equal(await el('#pe-page').getAttribute('data-step'),'0');
      await act('close');
    }
    assert.deepEqual(await page.evaluate(()=>window.edits),[]);
  }
  assert.deepEqual(failures,[]);
  await page.context().close();
  console.log(width+'×'+height+' · Sahne, viyola, ezgi, pizzicato, akor dağıtımı, iptal, onay, geri alma, yenileme ve çift ses geçti.');
}

(async()=>{
  const browser=await chromium.launch({executablePath,args:['--no-sandbox','--enable-unsafe-swiftshader']});
  try {
    await run(browser,390,844,true);
    await run(browser,1366,768,false);
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
