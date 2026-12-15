const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')

const dir=__dirname+'/../web/giris/'
const html=fs.readFileSync(dir+'index.html','utf8')
const source=fs.readFileSync(dir+'giris.js','utf8')

test('Ses atölyesinin çevrimdışı kaydı indirilen MP3 ile aynı',()=>{
 for(const file of ['giris.js','giris.css','bir-ses.mp3']){
  assert.ok(html.includes(file) && fs.statSync(dir+file).size>100)
 }
 assert.ok(!html.includes('src="https:'))
 assert.ok(html.includes('data:audio/mpeg;base64,'+fs.readFileSync(dir+'bir-ses.mp3','base64')))
})

// Gerçek düğme işleyicilerini ses donanımı veya tarayıcı gerekmeden dene.
function workshop(font=16){
 const node=()=>({
  classList:{toggle(){}},style:{},children:[],
  setAttribute(){},focus(){},pause(){},querySelector:node,
  addEventListener(event,fn){this[event]=fn},
  append(child){this.children.push(child)}
 })
 const dom=Object.fromEntries([...html.matchAll(/ id="([\w-]+)"/g)].map(m=>[m[1],node()]))
 const document={body:node(),createElement:node,getElementById:id=>dom[id],querySelector:node,addEventListener(){}}
 const storage=new Map(), location={}
 const context=vm.createContext({
  window:{addEventListener(){}},document,location,localStorage:{setItem:(k,v)=>storage.set(k,v)},
  setTimeout(){},clearTimeout(){},
  ResizeObserver:class{constructor(fn){this.fn=fn}observe(unit){unit.clientWidth=font;this.fn()}}
 })
 vm.runInContext(source,context)
 vm.runInContext('tone=()=>{}',context)
 const key=n=>dom.keys.children[n].click()
 return {dom,location,storage,key}
}

test('Büyük yazıda da altı adımın tüm açıklamaları erişilebilir',()=>{
 function read(font){
  const {dom}=workshop(font)
  const readings=[]
  for(let i=1;i<=6;i++){
   assert.equal(dom.stepLabel.textContent,i+' / 6')
   const parts=[]
   do{
    parts.push(dom.copy.textContent)
    dom.explain.onclick()
    assert.ok(parts.length<16,'Açıklamalar başa dönmüyor')
   }while(dom.copy.textContent!==parts[0])
   readings.push(parts.join(' '))
   if(i<6)dom.next.onclick()
  }
  return readings
 }
 const standard=read(16)
 assert.deepEqual(read(32),standard)
 assert.match(standard[0],/tuş.+işarete nota.+beş çizgiye porte/)
 assert.match(standard[1],/mırıldandığın ses sırası ezgidir.+birlikte bir akor/i)
 assert.match(standard[2],/Mi bemol.+yarım ses/)
 assert.match(standard[5],/eşit aralıklarla.+bir vuruş/)
})

test('Tuşların sırası, akor ve sesin yönü için çalan kişiye ipucu verilir',()=>{
 const {dom,key}=workshop()
 key(12)
 assert.match(dom.hint.textContent,/ince Do/)
 ;[0,4,7].forEach(key)
 assert.match(dom.hint.textContent,/inceldi/)
 dom.next.onclick()
 ;[0,4,7].forEach(key)
 assert.match(dom.hint.textContent,/Do majör/)
 dom.next.onclick()
 key(3)
 assert.match(dom.hint.textContent,/kalın/)
 key(4)
 assert.match(dom.hint.textContent,/ince/)
})

test('Dört vuruştan sonra yeni tuş sadece son sesi değiştirir ve derslere aktarılır',()=>{
 const {dom,key,location,storage}=workshop(32)
 for(let i=0;i<5;i++)dom.next.onclick()
 key(0);key(4);key(4)
 assert.match(dom.hint.textContent,/tekrarlandı/)
 dom.reset.onclick()
 key(7);key(12)
 assert.match(dom.hint.textContent,/inceldi/)
 key(2)
 assert.match(dom.hint.textContent,/kalınlaştı/)
 dom.next.onclick()
 assert.deepEqual(JSON.parse(storage.get('pdm.phrase')),[60,64,67,62])
 assert.equal(location.href,'../index.html?ezgi=60,64,67,62')
})

test('Yarım kalan deneme önceki ezgiyi silmez',()=>{
 const {dom,key,location,storage}=workshop()
 storage.set('pdm.phrase','[60,61,62,63]')
 for(let i=0;i<5;i++)dom.next.onclick()
 key(0);key(7)
 dom.next.onclick()
 assert.equal(storage.get('pdm.phrase'),'[60,61,62,63]')
 assert.equal(location.href,'../index.html')
})
