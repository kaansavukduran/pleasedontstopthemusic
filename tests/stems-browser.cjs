// Run against web/, PDM_URL or a self-contained PDM_OFFLINE_HTML.
'use strict';
const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {chromium}=require('playwright');
const url=process.env.PDM_URL||'http://127.0.0.1:3391/index.html';
const executablePath=process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);

async function bytes(file) {
  const chunks=[];
  for await(const chunk of await file.createReadStream())chunks.push(chunk);
  return Buffer.concat(chunks);
}

// Inspect what Chromium actually downloaded. Stored entries have a known
// length, so we can slice the WAVs directly without unpacking to disk.
function verifyArchive(zip) {
  const files=new Map();
  let at=0;
  while(zip.readUInt32LE(at)===0x04034b50){
    assert.equal(zip.readUInt16LE(at+8),0,'ZIP store');
    const nameEnd=at+30+zip.readUInt16LE(at+26);
    const name=zip.toString('utf8',at+30,nameEnd);
    const start=nameEnd+zip.readUInt16LE(at+28);
    const end=start+zip.readUInt32LE(at+18);
    assert.ok(!files.has(name),name);
    files.set(name,zip.subarray(start,end));
    at=end;
  }
  assert.equal(zip.readUInt32LE(at),0x02014b50);
  assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);
  assert.equal(zip.readUInt16LE(zip.length-12),6);
  const names=['01 - Arp.wav','02 - Çello.wav','03 - Flüt.wav','04 - Korno.wav','05 - Davul seti.wav'];
  assert.deepEqual([...files.keys()].sort(),[...names,'Bilgi.txt']);
  const info=files.get('Bilgi.txt').toString('utf8');
  assert.match(info,/120 vuruş/);
  assert.match(info,/16 sn/);
  assert.match(info,/Davul seti\.wav .*8 sn/);
  // At 120 bpm one beat lasts half a second. The flute enters on beat
  // two, then horn and drums join exactly at the start of bar five.
  const entries=[0,0,.5,8,8];
  for(const [i,name] of names.entries()){
    const wav=files.get(name);
    assert.equal(wav.toString('ascii',0,4),'RIFF');
    assert.equal(wav.toString('ascii',8,12),'WAVE');
    assert.equal(wav.readUInt16LE(20),1);
    assert.equal(wav.readUInt16LE(22),2);
    assert.equal(wav.readUInt32LE(24),44100);
    assert.equal(wav.readUInt16LE(34),16);
    const rate=44100*2*2;
    assert.equal(wav.readUInt32LE(40),16*rate);
    const samples=wav.subarray(44);
    assert.equal(samples.length,16*rate);
    const start=entries[i]*rate;
    assert.ok(samples.subarray(0,start).every(byte=>byte===0),name);
    assert.ok(samples.subarray(start,start+rate/10).some(byte=>byte!==0),name);
  }
  return files.get(names[4]);
}

async function run(browser,width,height,mobile) {
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    locale:'tr-TR',reducedMotion:'reduce',acceptDownloads:true});
  page.setDefaultTimeout(8000);
  const errors=[],downloads=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('download',file=>downloads.push(file.suggestedFilename()));
  if(process.env.PDM_OFFLINE_HTML){
    await page.context().setOffline(true);
    await page.route('**/*',route=>route.request().url()===url ?
      route.fulfill({path:process.env.PDM_OFFLINE_HTML,contentType:'text/html; charset=utf-8'}):
      route.abort());
  }
  const el=s=>page.locator(s);
  const press=s=>mobile?el(s).tap():el(s).click();
  const act=id=>press('[data-action="'+id+'"]:visible');
  const lab=id=>press('[data-lab="'+id+'"]:visible');
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pdm.project')));
  const closed=()=>el('dialog[open]').waitFor({state:'hidden'});
  async function menu(kind='stems'){
    await act('export');
    await el('#fileKind').selectOption(kind);
  }
  async function download(){
    const [file]=await Promise.all([page.waitForEvent('download',{timeout:40000}),act('saveFile')]);
    await closed();
    return bytes(file);
  }

  try {
    await page.goto(url,{timeout:30000});
    await press('[data-mode=studio]');
    await act('toolbox');
    await act('desk');
    await menu();
    assert.match(await el('#exportNote').innerText(),/nota|ses/);
    assert.ok(await el('[data-action=saveFile]').isDisabled());
    await el('#fileKind').selectOption('json');
    assert.ok(await el('[data-action=saveFile]').isEnabled());
    await act('close');

    await press('[data-mode=learn]');
    await act('lab');
    await lab('field:oyun');
    await el('#lbUnit').selectOption('Proje · Kıyı feneri');
    await lab('lesson:game-finale');
    await lab('b');
    await lab('task');
    assert.equal(await el('#lbCopy').inputValue(),'b');
    await lab('transfer');
    await el('.dkGrid [data-channel="0"]').waitFor();

    // This mix has no audible soloist. A stem export must still isolate
    // each musician independently and preserve both switches afterwards.
    await press('[data-desk=mix]');
    await press('[data-track="0"] [data-mix=solo]');
    await press('[data-track="0"] [data-mix=mute]');
    const project=await saved();
    assert.deepEqual(project.study,{id:'game-finale',version:'b'});
    assert.ok(project.tracks[0].solo&&project.tracks[0].mute);

    await menu();
    assert.match(await el('#exportNote').innerText(),/5 ayrı WAV .* MB/);
    await act('saveFile');
    assert.equal(await el('#stemProgress progress').getAttribute('max'),'5');
    await act('cancelStems');
    await closed();
    assert.deepEqual(await saved(),project);
    assert.deepEqual(downloads,[]);

    await menu();
    const drum=verifyArchive(await download());
    await menu('stem');
    await el('#stemTrack').selectOption('4');
    assert.ok(drum.equals(await download()),'ZIP and single-part WAV differ');
    assert.deepEqual(downloads.map(name=>name.slice(-4)),['.zip','.wav']);
    assert.deepEqual(await saved(),project);
    assert.deepEqual(errors,[]);
    console.log(width+'×'+height+' · Boş beste, iptal, yeniden deneme ve beş ayrı 16 sn WAV geçti.');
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
