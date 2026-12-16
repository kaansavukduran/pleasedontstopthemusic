from pathlib import Path
import base64, html, hashlib, re, json, sys

repo = Path(__file__).resolve().parents[1]
root = repo / 'web'
version = (repo / 'VERSION').read_text('utf-8').strip()
dest = Path(sys.argv[1]) if len(sys.argv)>1 else repo / 'dist' / 'index.html'
dest.parent.mkdir(parents=True, exist_ok=True)

def read(name): return (root/name).read_text('utf-8')
def encode(name): return base64.b64encode((root/name).read_bytes()).decode('ascii')
def data(name,kind): return 'data:'+kind+';base64,'+encode(name)

def inline_css(name):
    css=read(name)
    for face in ['Regular.woff','Bold.woff']:
        css=css.replace('url('+('../' if name.startswith('giris/') else '')+face+')','url("'+data(face,'font/woff')+'")')
    return '<style>\n'+css+'\n</style>'

def script(name,source):
    assert '</script' not in source.lower()
    return '<script data-file="'+name+'">'+source+'</script>'

# Preserve the exact encoder distribution as a replaceable script, with the
# corresponding source, notices and licensing available from the help menu.
assert hashlib.sha256((root/'exports/lamejs.js').read_bytes()).hexdigest()=='0be202ec162aa3042d5c5c4e6288ad326cff8cec7312c2894a0a91ad2f9aeda1'
files = [
 ('Kaynaklar ve değiştirme bilgileri','KAYNAKLAR.txt'),
 ('Yazı tipleri ve nota işaretleri · OFL','OFL.txt'),
 ('Three.js · MIT','model/THREE-LICENSE.txt'),
 ('Metalofon · Kaynaklar','model/README.md'),
 ('MP3 · Kaynak bilgisi','exports/NOTICE.md'),
 ('MP3 · LAME lisansı','exports/LAME-LICENSE.txt'),
 ('MP3 · LGPL 3.0','exports/LGPL-3.txt'),
 ('MP3 · GPL 3.0','exports/GPL-3.txt'),
 ('MP3 · Kaynak kod','exports/lamejs-source.tar.gz'),
 ('Kontrbas · Kayıtlar','studio/BASS.md'),
 ('Davul · Kayıtlar','studio/SAMPLES.md'),
 ('MP3 · Dağıtılan kod','exports/lamejs.js'),
]
credits=read('../CREDITS.md').replace('- Masaüstü paketi Electron kullanır. Electron ve Chromium lisansları pakette bulunur. [Masaüstü bağımlılıkları](desktop/README.md).','')
credits+='''

Tek dosyalı sürüm

Tüm lisans belgelerine ve MP3 kaynak arşivine Yardım → Lisanslar bölümünden ulaşabilirsin.
MP3 kodlayıcısını değiştirebilirsin. exports/NOTICE.md içindeki derleme adımlarından sonra
bu HTML dosyasındaki data-file="exports/lamejs.js" etiketli script içeriğini kendi
dist/lamejs.iife.js dosyanın içeriğiyle değiştir ve dosyayı yeniden aç. Kaynak arşivi ile
asıl kitaplık ayrıca indirilebilir. Bu dağıtımda uygulamanın dışta tuttuğu belge ve kitaplıklar
aynı HTML dosyasına yerleştirilmiştir.
'''
license_blocks=[]
for i,(label,name) in enumerate(files[:-1]):
    source=credits if i==0 else encode(name) if name.endswith('.gz') else read(name)
    assert '</script' not in source.lower()
    license_blocks.append('<script type="text/plain" id="pdm-notice-'+str(i)+'">'+source+'</script>')

# The workshop keeps its own styles and Web Audio bindings in an inert template.
g=read('giris/index.html')
rec=data('giris/bir-ses.mp3','audio/mpeg')
assert rec in g
g=g.replace('<link rel="stylesheet" href="giris.css">',inline_css('giris/giris.css'))
g=g.replace('href="../index.html"','id="returnToLessons" href="#dersler"')
g=g.replace('download href="bir-ses.mp3"','id="saveWorkshopMP3" download="bir-ses.mp3"')
js=read('giris/giris.js')
a=js.index('if(melody.length===4){try{localStorage')
b=js.index('return;}step=',a)
js=js[:a]+'exitWorkshop();'+js[b:]
js+="""
function exitWorkshop(){
  stop();
  const notes=melody.length===4?melody.map(n=>n+60):[];
  window.frameElement.dispatchEvent(new CustomEvent('pdm-return',{detail:notes}));
}
el('saveWorkshopMP3').href=mp3.src;
el('returnToLessons').addEventListener('click',event=>{event.preventDefault();exitWorkshop()});
"""
g=g.replace('<script src="giris.js"></script>',script('giris/giris.js',js))
workshop='<template id="pdm-workshop"><iframe title="Sesli atölye · Üç sesten orkestraya" style="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:100;background:#191b20" srcdoc="'+html.escape(g,quote=True)+'"></iframe></template>'

source=read('index.html').replace('icon.svg',data('icon.svg','image/svg+xml'))
source=re.sub(r'<link\s+rel="manifest"\s+href="[^"]+"\s*/?>\s*','',source)
source=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:inline_css(m.group(1)),source)
def inline(m):
    name=m.group(1)
    js=read(name)
    if name=='app.js':
        assert f"const VERSION='{version}'" in js
        js=js.replace('href="giris/index.html"','href="#ses-atolyesi"')
        js=js.replace('David Bolton · FluidSynth</p>','David Bolton · FluidSynth · <a href="#lisanslar">Lisanslar</a></p>')
        assert '#lisanslar' in js
    if name=='exports.js':
        # No network fallback is needed or allowed.
        js=js[:js.index('  let loading;')]+"""  function loadEncoder() {
    return globalThis.lamejs.Mp3Encoder;
  }
"""+js[js.index('  async function mp3('):]
        return script('exports/lamejs.js',read('exports/lamejs.js'))+'\n'+script(name,js)
    return script(name,js)
source=re.sub(r'<script src="([^"]+)"></script>',inline,source)
bridge="""
(() => {
  const fileList=__FILES__;
  function notices(){
    pop('Lisanslar ve kaynaklar',select('noticeFile','Belge',fileList.map(([label],i)=>[i,label]),0)+
      '<p class="small">Yazı tipleri ve nota işaretleri Noto, 3B görünüm Three.js, MP3 kodlayıcısı LAME ve lamejs kullanır.</p>'+
      '<button class="primary" id="saveNotice">Dosyayı indir</button>');
    $('#saveNotice').onclick=()=>{
      const index=+$('#noticeFile').value;
      const name=fileList[index][1];
      const binary=name.endsWith('.gz');
      const data=index===fileList.length-1?
        document.querySelector('script[data-file="exports/lamejs.js"]').textContent:
        document.getElementById('pdm-notice-'+index).textContent;
      const content=binary?Uint8Array.from(atob(data),ch=>ch.charCodeAt(0)):data;
      const link=document.createElement('a');
      link.download=name.split('/').pop();
      link.href=URL.createObjectURL(new Blob([content],{type:binary?'application/gzip':'text/plain;charset=utf-8'}));
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    };
  }

  const hash='#ses-atolyesi';
  const app=document.getElementById('app');
  let frame, title, focusTarget;
  function leave(){
    if(!frame)return;
    frame.remove();
    frame=null;
    app.hidden=false;
    document.title=title;
    if(focusTarget?.isConnected&&focusTarget.getClientRects().length)focusTarget.focus({preventScroll:true});
    else document.querySelector('nav [aria-current]')?.focus({preventScroll:true});
  }
  function enter(){
    if(frame)return;
    if(dialog.open)dialog.close();
    halt();
    title=document.title;
    focusTarget=document.activeElement;
    app.hidden=true;
    frame=document.getElementById('pdm-workshop').content.firstElementChild.cloneNode(true);
    // Only the bundled same-origin srcdoc can dispatch to its own frameElement.
    frame.addEventListener('pdm-return',event=>{
      const notes=event.detail;
      const valid=Array.isArray(notes)&&notes.length===4&&notes.every(n=>Number.isInteger(n)&&n>=60&&n<=72);
      leave();
      if(valid){
        phrase=Array.from(notes);
        save('phrase',phrase);
        chooseLesson(0);
        document.querySelector('[data-action="play"]')?.focus({preventScroll:true});
      }
      if(history.state?.pdmWorkshop)history.back();
      else if(location.hash===hash) {
        try {history.replaceState(null,'',location.href.split('#')[0])}
        catch {location.hash=''}
      }
    },{once:true});
    document.body.appendChild(frame);
    document.title='Üç sesten orkestraya · Please Don’t Stop the Music';
    frame.focus({preventScroll:true});
  }
  function sync(){if(location.hash===hash)enter();else leave()}
  addEventListener('popstate',sync);
  addEventListener('hashchange',sync);
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link)return;
    const target=link.getAttribute('href');
    if(target==='#lisanslar'){event.preventDefault();notices();return}
    if(target!==hash)return;
    event.preventDefault();
    if(location.hash!==hash){
      try{history.pushState({pdmWorkshop:true},'',hash)}
      catch{location.hash=hash}
    }
    enter();
  });
  sync();
})();
""".replace('__FILES__',json.dumps(files,ensure_ascii=False))
source=source.replace('</body></html>',workshop+'\n'+'\n'.join(license_blocks)+'\n'+script('standalone.js',bridge)+'\n</body></html>')
assert '<script src=' not in source
assert 'srcdoc=' in source and 'pdm-notice-8' in source
dest.write_text(source,encoding='utf-8')
print(dest,dest.stat().st_size,hashlib.sha256(dest.read_bytes()).hexdigest())
