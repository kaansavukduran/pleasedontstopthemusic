// Start a static server in web/, then run node tests/browser.cjs.
// PDM_URL can point at a locally served release or the published project path.
'use strict';
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { chromium } = require('playwright');

const url = process.env.PDM_URL || 'http://127.0.0.1:3391/index.html';
const executablePath = process.env.CHROMIUM_PATH ||
  (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const layouts = [
  { width:409, height:740, mobile:true, fixedIntro:true },
  { width:390, height:844, mobile:true },
  { width:1366, height:768, mobile:false }
];

async function run(browser, {width,height,mobile,fixedIntro}) {
  const context = await browser.newContext({
    viewport:{width,height}, isMobile:mobile, hasTouch:mobile,
    acceptDownloads:true, reducedMotion:'reduce', locale:'tr-TR'
  });
  const page = await context.newPage();
  if (process.env.PDM_OFFLINE_WEB) {
    // A mock server exposes only the files extracted from the ZIP, including
    // lazy-loaded scripts. The browser cannot fall back to a network service.
    const path = require('node:path');
    const root = path.resolve(process.env.PDM_OFFLINE_WEB);
    const base = new URL('.',url);
    await context.setOffline(true);
    await context.route('**/*',async route=>{
      const request = new URL(route.request().url());
      if (request.origin!==base.origin || !request.pathname.startsWith(base.pathname)) {
        return route.abort();
      }
      const relative = decodeURIComponent(request.pathname.slice(base.pathname.length));
      const asset = path.resolve(root,relative || 'index.html');
      if (!asset.startsWith(root+path.sep) || !existsSync(asset)) {
        return route.fulfill({status:404});
      }
      return route.fulfill({path:asset});
    });
  }
  page.setDefaultTimeout(6000);
  const errors = [];
  const optional = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', response => {
    if (response.status() >= 400 && ['script','stylesheet','font'].includes(response.request().resourceType())) {
      errors.push(response.status()+' '+response.url());
    }
  });
  const locator = selector => page.locator(selector);
  const press = item => mobile ? item.tap() : item.click();
  const act = (action, scope='') => press(locator(scope+' [data-action="'+action+'"]'));
  const key = pitch => press(locator('[data-note="'+pitch+'"]'));
  const close = () => act('close','dialog');
  const staff = () => locator('#score text').allTextContents();
  const trackLabels = () => locator('#part option:not([value="change"])').allTextContents();

  async function fits(label) {
    const overflow = await page.evaluate(() => {
      const elements = [document.body,document.documentElement,...document.querySelectorAll('dialog[open]')];
      return elements.filter(el => el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1)
        .map(el => el.tagName+' '+el.scrollWidth+'×'+el.scrollHeight);
    });
    assert.deepEqual(overflow, [], label+' ekrana sığmıyor '+overflow.join(', '));
  }

  async function openNotes() {
    await locator('main#studio.easy').waitFor();
    await fits('Kolay beste');
    await act('toolbox','main');
    await fits('Gelişmiş');
    await act('advancedNotes','dialog[open]');
    await locator('main#studio .beats').waitFor();
  }

  async function chooseInstrument(family,id,action) {
    await fits('Çalgı aileleri');
    await press(locator('dialog [data-family="'+family+'"]'));
    assert.equal(await locator('#popTitle').innerText(),family);
    const instrument = locator('dialog [data-instrument="'+id+'"]');
    await press(instrument);
    assert.equal(await instrument.getAttribute('aria-pressed'),'true');
    assert.match(await locator('dialog #preview').innerText(),/\S/);
    await fits(family);
    await act('hear','dialog');
    await act(action,'dialog');
  }

  async function programArpeggio() {
    await act('program');
    await locator('#pg-style').selectOption('arp');
    await fits('Programla · sesler');
    await act('pg-go','dialog');
    await act('pg-empty','dialog');
    assert.ok(await locator('[data-action="pg-go"]').isDisabled());
    for (const degree of [1,4,5,1]) await act('pg-key'+degree,'dialog');
    assert.equal(await locator('#pg-order').innerText(),'1 4 5 1');
    await fits('Programla · sıra');
    await act('pg-go','dialog');
    await locator('#pg-gap').selectOption('0.5');
    await locator('#pg-duration').selectOption('0.25');
    assert.match(await locator('#pg-math').innerText(),/= 8 vuruş/);
    await fits('Programla · ritim');
    await act('pg-go','dialog');
    assert.match(await locator('.pg-proof').innerText(),/Do4 → Mi4 → Sol4 → Mi4/);
    await act('pg-next','dialog');
    assert.match(await locator('.pg-proof').innerText(),/Fa4 → La4 → Do5 → La4/);
    await act('pg-play','dialog');
    await act('pg-stop','dialog');
    await fits('Programla · kontrol');
    // The existing chord needs explicit confirmation before replacement.
    assert.ok(await locator('[data-action="pg-go"]').isDisabled());
    assert.deepEqual(await staff(),['Do·Mi·Sol']);
    await press(locator('#pg-replace'));
    await act('pg-go','dialog');
    assert.equal(await locator('[data-action="jump"]').innerText(),'1 / 2');
    assert.deepEqual(await staff(),['Do','Mi','Sol','Mi','Fa','La','Do','La']);
    await act('barNext');
    assert.deepEqual(await staff(),['Sol','Si','Re','Si','Do','Mi','Sol','Mi']);
    await act('undo');
    assert.equal(await locator('[data-action="jump"]').innerText(),'1 / 1');
    assert.deepEqual(await staff(),['Do·Mi·Sol']);
  }

  async function download(kind) {
    const project = kind==='json';
    await act(project ? 'files' : 'export');
    if (!project) await locator('#fileKind').selectOption(kind);
    const [file] = await Promise.all([
      page.waitForEvent('download',{timeout:20000}),
      act(project ? 'file:json' : 'saveFile','dialog')
    ]);
    const name = file.suggestedFilename();
    assert.ok(name.endsWith('.'+(kind==='midi' ? 'mid' : kind)),name);
    assert.equal(await file.failure(),null);
    const chunks = [];
    for await (const chunk of await file.createReadStream()) chunks.push(chunk);
    return {name,buffer:Buffer.concat(chunks)};
  }

  async function settings(title,bpm) {
    await act('settings');
    await locator('#title').fill(title);
    await locator('#bpm').fill(String(bpm));
    await act('apply','dialog');
    assert.match(await locator('[data-action="settings"]').innerText(),new RegExp(bpm+' BPM'));
  }

  try {
    const response = await page.goto(url,{waitUntil:'load',timeout:30000});
    assert.ok(!response || response.ok(),url+' '+response?.status());
    await page.evaluate(() => document.fonts.ready);
    await locator('main#learn .key').first().waitFor();
    await fits('Ders');
    if (fixedIntro) {
      const sample = await staff(), notes = ['Re','Do','Mi','Sol'];
      const panels = [locator('#learn .paper'),locator('#learn .keys'),locator('#score .staff path').first()];
      const baseline = await Promise.all(panels.map(panel=>panel.boundingBox()));
      for (const scale of [100,125,150,200]) {
        await page.evaluate(async size=>{
          document.documentElement.style.fontSize = size+'%';
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        },scale);
        for (const [index,count] of [0,1,2,3,4,3,2,1,0].entries()) {
          if (index>4) await act('backNote');
          else if (count) await key([62,60,64,67][count-1]);
          const label = '%'+scale+' · '+(index>4?'geri al':'giriş')+' · '+count+' ses';
          assert.deepEqual(await staff(),count?notes.slice(0,count):sample,label);
          await fits(label);
          for (const [i,panel] of panels.entries()) {
            const box = await panel.boundingBox();
            for (const prop of ['x','y','width','height']) {
              assert.ok(Math.abs(box[prop]-baseline[i][prop])<=1,
                label+' · '+panel+' '+prop+' '+baseline[i][prop]+' → '+box[prop]);
            }
          }
        }
      }
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+' ✓ ilk dört ses ve geri alma, %100–200 sabit nota alanı ve klavye');
      return;
    }
    const features = await page.evaluate(() => {
      const linked = file => Array.from(document.scripts).some(s => s.src && new URL(s.src).pathname.endsWith('/'+file));
      return {
        mp3:linked('exports.js') || typeof window.Exports?.mp3==='function',
        glossary:linked('glossary.js') || !!window.Glossary,
        model:linked('model/model.js') || typeof window.openInstrumentModel==='function'
      };
    });

    assert.equal(await locator('main h1').innerText(),'Ezgi nedir?');
    assert.match(await locator('.copy').innerText(),/mırıldan/);
    assert.deepEqual(await locator('.copy .term').allTextContents(),['ezgi']);
    await press(locator('.copy .term').filter({hasText:/^ezgi$/i}));
    assert.equal(await locator('#terms option:checked').innerText(),'Ezgi');
    assert.match(await locator('#definition').innerText(),/mırıldan/);
    await close();
    await act('detail');
    for (const id of ['a','b']) {
      await act('hear-'+id,'dialog');
      assert.equal(await locator('dialog [data-action="hear-'+id+'"]').getAttribute('aria-pressed'),'true');
    }
    assert.equal(await locator('dialog [data-action="hear-a"]').getAttribute('aria-pressed'),'false');
    await act('goNext','dialog');
    assert.equal(await locator('#popTitle').innerText(),'Ezgi ve akor');
    await fits('Karşılaştır');
    await close();

    const melody = [60,64,67,72];
    for (const [i,pitch] of melody.entries()) {
      await key(pitch);
      assert.match(await locator('.copy').innerText(),[/nota/i,/porte/i,/vuruş/i,/ezgi/i][i]);
      await fits('İlk dört ses '+(i+1));
    }
    await page.reload({waitUntil:'load'});
    assert.match(await locator('.copy').innerText(),/mırıldan/);
    await press(locator('.copy .term').filter({hasText:/^ezgin$/i}));
    assert.equal(await locator('#terms option:checked').innerText(),'Ezgi');
    await close();
    assert.equal(await locator('[data-action="play"]').innerText(),'Ezgimi dinle');
    assert.deepEqual(await staff(),['Do','Mi','Sol','Do']);
    assert.match(await locator('#hint').innerText(),/4\s*\/\s*4/);
    await act('quiz');
    await act('answer:1','dialog');
    assert.match(await locator('#popTitle').innerText(),/inceleyelim/i);
    await act('quiz','dialog');
    await act('answer:0','dialog');
    assert.match(await locator('#popTitle').innerText(),/Doğru/);
    await close();
    assert.match(await locator('[data-action="quiz"]').innerText(),/Tekrar/);
    await act('send');
    await locator('main#studio').waitFor();
    await openNotes();
    assert.deepEqual(await staff(),['Do','Mi','Sol','Do']);
    await fits('Sandbox');
    await act('guide');
    assert.equal(await locator('#popTitle').innerText(),'Sandbox nedir?');
    await close();

    await act('changeSound');
    await chooseInstrument('Yaylılar','violin','swap');
    assert.equal(await locator('[data-action="changeSound"]').innerText(),'Keman');
    assert.deepEqual(await staff(),['Do','Mi','Sol','Do']);
    await act('undo');
    assert.equal(await locator('[data-action="changeSound"]').innerText(),'Piyano');

    await act('add');
    await chooseInstrument('Telli çalgılar','guitar','append');
    assert.equal(await locator('#part').inputValue(),'1');
    assert.deepEqual(await trackLabels(),['1. Piyano','2. Klasik gitar']);
    await act('chord');
    assert.ok(await locator('[data-action="hearChord"]').isDisabled());
    for (const pitch of [60,64,67]) await key(pitch);
    assert.deepEqual(await staff(),['Do·Mi·Sol']);
    await act('hearChord');
    await key(67);
    assert.deepEqual(await staff(),['Do·Mi']);
    await key(67);
    await fits('Akor');
    await act('undo');
    assert.deepEqual(await staff(),['Do·Mi']);
    await act('history');
    await act('redo','dialog');
    assert.deepEqual(await staff(),['Do·Mi·Sol']);
    await locator('#part').selectOption('change');
    await chooseInstrument('Telli çalgılar','harp','swap');
    assert.equal(await locator('#part').inputValue(),'1');
    assert.deepEqual(await trackLabels(),['1. Piyano','2. Arp']);
    assert.deepEqual(await staff(),['Do·Mi·Sol']);
    await programArpeggio();

    const title = 'Sahil provası';
    await settings(title,120);
    await act('play');
    await locator('[data-beat="1"].playing').waitFor();
    assert.match(await locator('[data-action="play"]').innerText(),/Durdur/);
    await act('play');
    assert.equal(await locator('.beats .playing').count(),0);

    const saved = await download('json');
    const project = JSON.parse(saved.buffer.toString());
    assert.equal(project.title,title);
    assert.equal(project.bpm,120);
    assert.deepEqual(project.tracks.map(t=>t.instrument),['piano','harp']);
    assert.deepEqual(project.tracks[0].notes.map(n=>n.pitch),melody);
    assert.deepEqual(project.tracks[1].notes.map(n=>[n.at,n.pitch]),[[0,60],[0,64],[0,67]]);

    // Change the score before importing, so a no-op import cannot pass.
    await settings('Geçici ad',132);
    await act('files');
    const [picker] = await Promise.all([page.waitForEvent('filechooser'),act('upload','dialog')]);
    await picker.setFiles({...saved,mimeType:'application/json'});
    await act('confirm','dialog');
    assert.equal(await locator('main h1').innerText(),title);
    assert.deepEqual(JSON.parse((await download('json')).buffer.toString()),project);
    await fits('Yüklenen beste');

    const midi = (await download('midi')).buffer;
    assert.equal(midi.toString('ascii',0,4),'MThd');
    assert.equal(midi.readUInt16BE(10),3);
    const wav = (await download('wav')).buffer;
    assert.equal(wav.toString('ascii',0,4),'RIFF');
    assert.equal(wav.toString('ascii',8,12),'WAVE');
    assert.equal(wav.length,44+2*wav.readUInt32LE(28));
    assert.ok(wav.subarray(44).some(value=>value!==0));
    const xml = (await download('musicxml')).buffer.toString();
    const parts = await page.evaluate(source => {
      const doc = new DOMParser().parseFromString(source,'application/xml');
      return [...doc.querySelectorAll('score-partwise > part')].map(p=>p.querySelectorAll('note pitch').length);
    },xml);
    assert.deepEqual(parts,[4,3]);
    if (features.mp3) {
      const mp3 = (await download('mp3')).buffer;
      assert.ok(mp3.length>1000 && (mp3.toString('ascii',0,3)==='ID3' ||
        (mp3[0]===255 && (mp3[1]&224)===224)), 'MP3 başlığı');
      optional.push('MP3');
    }
    if (features.glossary) {
      await act('help');
      await act('dictionary','dialog');
      assert.match(await locator('#popTitle').innerText(),/sözlük|sözlüğü/i);
      assert.ok((await locator('dialog .dialogBody').innerText()).length>10);
      await close();
      await press(locator('nav [data-mode="learn"]'));
      await act('after');
      for (const pitch of [60,67,60]) await key(pitch);
      assert.match(await locator('#hint').innerText(),/Tüm sesleri/);
      await act('detail');
      await act('dictionary','dialog');
      await locator('#termQuery').fill('heksatonik');
      assert.equal(await locator('#terms option').count(),1);
      await act('related','dialog');
      assert.match(await locator('main h1').innerText(),/Heksatonik/);
      await act('after');
      await act('send');
      await act('confirm','dialog');
      await openNotes();
      assert.deepEqual(await trackLabels(),['1. Keman','2. Viyola','3. Çello']);
      await fits('Yaylı üçlüsü');
      optional.push('sözlük, pratik, yaylı üçlüsü');
    }
    await press(locator('nav [data-mode="instrument"]'));
    await locator('main#instrument').waitFor();
    await fits('Enstrümanlar');
    await act('guide');
    assert.equal(await locator('#popTitle').innerText(),'Çalgı nedir?');
    await close();
    if (features.model) {
      await act('model');
      await press(locator('[data-mm="split"]'));
      assert.equal(await locator('[data-mm="split"]').getAttribute('aria-pressed'),'true');
      await press(locator('[data-key="0"]'));
      await press(locator('[data-mm="close"]'));
      await locator('main#instrument').waitFor();
      assert.equal(await locator('[data-mm="close"]').count(),0);
      optional.push('3B');
    }
    assert.deepEqual(errors,[]);
    console.log(width+'×'+height+' ✓ ders, sınama, Sandbox, çalgı değişimi, akor, Programla, geri/ileri, tempo, çalma, JSON, MIDI, WAV, MusicXML'+
      (optional.length ? ', '+optional.join(', ') : ''));
  } catch (error) {
    const status = await locator('dialog[open]').innerText({timeout:200}).catch(()=>'');
    throw new Error([width+'×'+height, status, ...errors, error.stack].filter(Boolean).join('\n'));
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({executablePath,headless:true});
  try {
    for (const layout of layouts) await run(browser,layout);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error.message); process.exitCode=1; });
