// Playwright against the normal site, PDM_URL, or the offline HTML bundle.
'use strict';
const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {chromium}=require('playwright');
const url=process.env.PDM_URL||'http://127.0.0.1:3391/index.html';
const executablePath=process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);

async function verifyDrumStem(file) {
  assert.match(file.suggestedFilename(),/Davul.*\.wav$/i);
  const pieces=[];
  for await(const part of await file.createReadStream()) pieces.push(part);
  const wav=Buffer.concat(pieces);
  assert.equal(wav.toString('ascii',0,4),'RIFF');
  assert.equal(wav.toString('ascii',8,12),'WAVE');
  assert.equal(wav.readUInt16LE(20),1);
  assert.equal(wav.readUInt16LE(34),16);
  const bytesPerSecond=wav.readUInt32LE(24)*wav.readUInt16LE(22)*2;
  assert.equal(bytesPerSecond,wav.readUInt32LE(28));
  assert.equal(wav.readUInt32LE(40),16*bytesPerSecond);
  const samples=wav.subarray(44);
  assert.equal(samples.length,16*bytesPerSecond);
  // Four silent bars at 120 BPM, followed by a drum entry at 8 seconds.
  assert.ok(samples.subarray(0,8*bytesPerSecond).every(byte=>byte===0));
  const attack=samples.subarray(8*bytesPerSecond,8.1*bytesPerSecond);
  assert.ok(attack.some(byte=>byte!==0));
}

async function run(browser,width,height,mobile) {
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    locale:'tr-TR',reducedMotion:'reduce'});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{
    if(r.status()>=400&&['script','stylesheet','font'].includes(r.request().resourceType()))
      errors.push(r.status()+' '+r.url());
  });
  if(process.env.PDM_OFFLINE_HTML) {
    await page.context().setOffline(true);
    await page.route('**/*',route=>route.request().url()===url ?
      route.fulfill({path:process.env.PDM_OFFLINE_HTML,contentType:'text/html; charset=utf-8'}):
      route.abort());
  }
  const el=s=>page.locator(s);
  const press=s=>mobile?el(s).tap():el(s).click();
  const act=id=>press('[data-action="'+id+'"]:visible');
  const lab=id=>press('[data-lab="'+id+'"]:visible');
  const selected=id=>el('[data-lab="'+id+'"]').getAttribute('aria-pressed');
  const saved=key=>page.evaluate(k=>JSON.parse(localStorage.getItem('pdm.'+k)),key);
  const title=()=>el('main h1').innerText();
  const listen=()=>page.waitForFunction(()=>Sound.position()>.25&&document.querySelector('.lbRead b').textContent!=='0,0 sn');
  async function fits(step) {
    const issues=await page.evaluate(async()=>{
      await document.fonts.ready;
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      const nodes=document.querySelectorAll('html,body,#lab,.lbIndex,.lbTopic,.lbLesson,.lbDo,.lbPaper,.lbSwitch,'+
        '.lbText,.lbRead,#lab button,dialog[open],dialog[open] button');
      return [...nodes].filter(node=>{
        if(!node.clientWidth) return false;
        const b=node.getBoundingClientRect();
        return b.top< -1||b.left< -1||b.right>innerWidth+1||b.bottom>innerHeight+1||
          node.scrollHeight>node.clientHeight+2||node.scrollWidth>node.clientWidth+2;
      }).map(n=>n.dataset.lab||n.dataset.action||n.className||n.tagName);
    });
    assert.deepEqual(issues,[],width+'×'+height+' '+step+' '+issues.join(', '));
  }

  try {
    await page.goto(url,{timeout:30000});
    await press('[data-mode=learn]');
    await act('lab');
    assert.equal(await title(),'Beste atölyesi');
    await fits('Konular');
    await lab('field:oyun');
    assert.equal(await title(),'Oyun müziği');
    await el('#lbUnit').selectOption('Proje · Kıyı feneri');
    await fits('Dersler');

    // Listen beyond the four-second loop boundary without seeking manually.
    await lab('lesson:game-stems');
    await lab('loop');
    await lab('b');
    assert.equal(await selected('loop'),'true');
    await page.waitForFunction(()=>Sound.position()>6);
    await page.waitForFunction(()=>Sound.position()>.1&&Sound.position()<5);
    assert.match(await el('[data-lab=b]').innerText(),/Durdur/);
    await lab('next');
    assert.equal(await title(),'Fırtınayı yönet');
    assert.equal(await selected('loop'),'false');
    assert.equal(await saved('labLast'),'game-finale');

    await lab('a');
    await listen();
    assert.equal(await el('.lbTrack').count(),3);
    await lab('b');
    await listen();
    assert.equal(await selected('b'),'true');
    assert.equal(await el('.lbTrack').count(),5);
    await fits('B örneği');
    await lab('track:0');
    await listen();
    assert.equal(await selected('track:0'),'true');
    assert.equal(await el('.lbTrack.quiet').count(),4);
    await lab('track:0');
    await listen();
    assert.equal(await el('.lbTrack.quiet').count(),0);
    await lab('b');
    assert.match(await el('[data-lab=b]').innerText(),/Dinle/);
    await lab('quiz');
    await fits('Kendini sına');
    await lab('answer:1');
    assert.equal(await el('#popTitle').innerText(),'Bir daha dinle');
    assert.deepEqual(await saved('labAnswers')||[],[]);
    await lab('again');
    await lab('quiz');
    await lab('answer:0');
    assert.equal(await el('#popTitle').innerText(),'Doğru cevap');
    assert.deepEqual(await saved('labAnswers'),['game-finale']);
    await lab('again');
    assert.match(await el('[data-lab="field:oyun"] .lbCount').innerText(),/^1\s*\//);

    await page.reload({timeout:30000});
    await press('[data-mode=learn]');
    await act('lab');
    await lab('resume');
    assert.equal(await title(),'Fırtınayı yönet');
    assert.match(await el('[data-lab=quiz]').innerText(),/Tekrar/);
    await lab('quiz');
    await lab('answer:0');
    assert.deepEqual(await saved('labAnswers'),['game-finale']);
    await lab('applyTask');
    await fits('Sıra sende');
    await el('#lbCopy').selectOption('b');
    assert.equal(await saved('project'),null);
    await lab('transfer');
    await el('.dkGrid [data-channel="0"]').waitFor();
    const project=await saved('project');
    assert.equal(project.bars,8);
    assert.equal(project.bpm,120);
    assert.deepEqual(project.tracks.map(t=>t.instrument),['harp','cello','flute','horn','drums']);
    assert.deepEqual(project.study,{id:'game-finale',version:'b'});
    await act('review');
    await fits('Görevi karşılaştır');
    await press('#lbDemo0');
    await page.waitForFunction(()=>Sound.position()>.1);
    await press('#lbDemo1');
    await page.waitForFunction(()=>Sound.position()>.1);
    await act('harmony');
    await el('#hmWhen').waitFor();
    await fits('Ses uyumu');
    await press('#hmPlay');
    await page.waitForFunction(()=>Sound.position()>.1);
    await press('#hmTry');
    await press('#hmOne');
    await act('hmNext');
    await act('close');
    assert.deepEqual(await saved('project'),project);
    await act('export');
    await el('#fileKind').selectOption('stem');
    await el('#stemTrack').selectOption('4');
    await fits('Tek çalgı · WAV');
    const [file]=await Promise.all([page.waitForEvent('download',{timeout:20000}),act('saveFile')]);
    await verifyDrumStem(file);
    assert.deepEqual(await saved('project'),project);

    await press('[data-mode=learn]');
    assert.equal(await title(),'Fırtınayı yönet');
    await lab('task');
    await el('#lbCopy').selectOption('a');
    await lab('transfer');
    assert.equal(await el('#popTitle').innerText(),'Besteyi değiştir');
    await act('close');
    assert.deepEqual(await saved('project'),project);
    assert.equal(await title(),'Fırtınayı yönet');
    assert.deepEqual(errors,[]);
    console.log(width+'×'+height+' · Beste atölyesi, döngü, A/B, tek çalgı, soru, ilerleme, Stüdyo, 16 sn WAV ve iptal geçti.');
  } catch(error) {
    console.error(width+'×'+height,await page.title(),errors);
    throw error;
  } finally {
    await page.context().close();
  }
}

(async()=>{
  const browser=await chromium.launch({executablePath,args:['--no-sandbox']});
  try {
    await run(browser,390,844,true);
    await run(browser,1366,768,false);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
