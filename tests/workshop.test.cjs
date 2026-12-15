const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
test('Ses atölyesi bütün varlıklarını yerelden açar',()=>{
 const path=fs.existsSync('web/giris/index.html')?'web/giris/':'web/'
 assert.ok(fs.existsSync(path+'index.html'), 'Ders giriş dosyası eksik')
 const html=fs.readFileSync(path+'index.html','utf8')
 for(const file of ['giris.js','giris.css','bir-ses.mp3']){
  assert.ok(html.includes(file) && fs.statSync(path+file).size>100)
 }
 assert.ok(!html.includes('src="https:'))
 assert.ok(fs.readFileSync(path+'giris.js','utf8').includes('Dört vuruş senin'))
})
