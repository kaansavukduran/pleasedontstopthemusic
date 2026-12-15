// Concert pitch throughout. A step is one sixteenth note (¼ of a beat).
;(() => {
  'use strict'

  // The first number is the bass note. The remaining three fit the three
  // upper strings of a guitar. Seventh chords get their root from the bass.
  const harmony = {
    Am:[33,57,60,64], C:[36,55,60,64], Dm:[38,57,62,65], Em:[28,55,59,64],
    F:[29,57,60,65], G:[31,55,59,67], Gm:[31,58,62,67], Bb:[34,58,62,65],
    A7:[33,55,61,64], D7:[38,57,60,66], E7:[28,56,62,64], G7:[31,55,59,65]
  }

  // High-G ukulele, strum the C–E–A strings. Simply shifting the guitar's
  // low G up an octave would collapse two different strings into one note.
  const ukulele = {
    Am:[60,64,69], C:[60,64,72], Dm:[62,65,69], Em:[64,67,71],
    F:[60,65,69], G:[62,67,71], Gm:[62,67,70], Bb:[62,65,70],
    A7:[61,67,69], D7:[60,66,69], E7:[62,68,71], G7:[62,65,71]
  }

  // Each tune has two four-bar phrases. The six pitches in each bar are
  // sung to one of the two rhythms in 'lead'. Bass offsets are semitones.
  const charts = {
    disco:{
      name:'Disko', title:'Açık hava', bpm:122,
      description:'Her sayıda bas davulu, iki sayı arasında zili dinle. Kontrbas aynı notayı bir kalın, bir ince çalıyor.',
      solo:'violin', answer:'horn',
      kick:[0,4,8,12], snare:[4,12], open:[2,6,10,14], ghost:[11],
      bass:[[0,0],[2,12],[4,0],[6,12],[8,0],[10,12],[12,7],[14,12]],
      keys:[2,6,10,14], guitar:[3,7,9,12,15], reply:[0,6,10],
      lead:[[0,2,4,7,10,12],[2,4,6,8,11,14]],
      phrases:[
        ['Am',69,72,76,74,72,69], ['F',69,72,74,72,69,65],
        ['C',67,72,76,79,76,74], ['G',71,74,72,71,69,67],
        ['Dm',74,72,69,65,67,69], ['Em',71,67,64,67,69,71],
        ['F',72,69,65,69,72,77], ['E7',76,74,71,68,71,74]
      ]
    },
    house:{
      name:'House', title:'Ara sokak', bpm:124,
      description:'Bas davuluna ayakla eşlik et. Kontrbasın araya giren kısa notaları sonraki vuruşu nasıl hazırlıyor?',
      solo:'sax', answer:'trumpet',
      kick:[0,4,8,12,15], snare:[4,12], open:[2,6,10,14], ghost:[7],
      bass:[[0,0],[2,12],[5,7],[7,0],[10,12],[13,7],[15,0]],
      keys:[0,3,6,10,14], guitar:[2,6,10,14], reply:[2,7,12],
      lead:[[0,3,5,7,10,14],[2,4,6,9,11,13]],
      phrases:[
        ['Dm',69,74,77,76,74,72], ['Bb',70,74,77,74,72,70],
        ['F',69,72,77,76,72,69], ['C',67,72,76,79,76,72],
        ['Gm',70,74,79,77,74,70], ['F',69,72,77,79,77,72],
        ['Em',67,71,76,74,71,67], ['A7',69,73,76,79,76,73]
      ]
    },
    dnb:{
      name:'Drum & Bass', title:'Gece treni', bpm:168,
      description:'Davul hızla ilerlerken kontrbas uzun seslere yaslanır. Trampetle birlikte el çırp, sonra yalnız kontrbası dinle.',
      solo:'clarinet', answer:'horn',
      kick:[0,10], snare:[4,12], open:[14], ghost:[3,7,9,15],
      bass:[[0,0],[6,7],[10,0],[14,12]],
      keys:[0,6,9,14], guitar:[3,7,10,14], reply:[0,6,10],
      lead:[[0,4,6,9,10,13],[0,2,5,8,10,14]],
      phrases:[
        ['Am',69,72,76,79,76,72], ['Em',71,67,64,67,71,76],
        ['F',77,72,69,72,76,77], ['Dm',74,69,65,69,72,74],
        ['C',72,76,79,83,79,76], ['G',71,74,79,81,79,74],
        ['Dm',74,77,81,77,76,74], ['E7',76,71,68,71,74,76]
      ]
    },
    funk:{
      name:'Funk', title:'Köşe başı', bpm:108,
      description:'Dörde kadar say. Trampet iki ve dörtte çalarken gitarın aralara serpiştirdiği kısa akorları bul.',
      solo:'sax', answer:'trombone',
      kick:[0,3,6,8,11], snare:[4,12], open:[14], ghost:[7,10,15],
      bass:[[0,0],[3,12],[6,7],[8,0],[11,7],[14,12],[15,7]],
      keys:[0,6,11,14], guitar:[2,3,7,9,10,13,15], reply:[3,6,12],
      lead:[[0,3,6,7,10,14],[1,2,5,8,11,12]],
      phrases:[
        ['Dm',62,65,69,72,69,65], ['G7',67,65,62,59,62,65],
        ['Dm',62,65,67,69,72,74], ['A7',76,73,72,69,67,64],
        ['Bb',70,72,74,77,74,70], ['C',72,76,74,72,67,64],
        ['Gm',67,70,74,72,70,67], ['A7',64,67,69,73,76,73]
      ]
    },
    breakbeat:{
      name:'Breakbeat', title:'Rayların üstünde', bpm:132,
      description:'Trampet iki ve dörtte kalıyor. Bas davulun atladığı vuruşları ayağınla tamamla. Kontrbasın davulla nerede birleştiğine dikkat et.',
      solo:'vibes', answer:'viola',
      kick:[0,6,9,11,14], snare:[4,12], open:[6], ghost:[3,7,10],
      bass:[[0,0],[6,7],[9,12],[11,7],[14,0]],
      keys:[0,3,9,14], guitar:[2,6,10,11,15], reply:[0,6,11],
      lead:[[0,3,6,9,11,14],[2,4,7,8,10,13]],
      phrases:[
        ['Em',76,71,67,71,74,76], ['C',72,67,64,67,71,72],
        ['G',71,74,79,76,74,71], ['Am',72,69,64,67,69,71],
        ['C',64,67,72,74,76,79], ['Am',76,72,69,67,64,69],
        ['Dm',65,69,72,74,72,69], ['Em',67,71,74,71,67,64]
      ]
    },
    latin:{
      name:'Latin', title:'Sahil yolu', bpm:116,
      description:'Sekiz eşit adımı üç, üç ve iki diye grupla. Her grubun başında el çırp.',
      solo:'flute', answer:'trumpet',
      kick:[0,6,10], snare:[4,12], open:[14], ghost:[3,8],
      bass:[[0,0],[6,7],[12,12],[14,7]],
      keys:[2,4,8,10,14], guitar:[0,6,12], reply:[2,8,12],
      lead:[[0,2,4,6,10,12],[2,4,6,9,12,14]],
      phrases:[
        ['Gm',67,69,70,74,72,70], ['C',67,72,76,74,72,67],
        ['F',69,72,77,76,72,69], ['D7',66,69,72,74,72,69],
        ['Bb',70,74,77,74,72,70], ['F',69,67,65,69,72,77],
        ['Am',76,72,69,67,69,72], ['D7',74,72,69,66,69,72]
      ]
    }
  }
  const styles=Object.entries(charts).map(([id,{name,description,bpm}])=>({id,name,description,bpm}))
  const chartFor=id=>{
    if(!Object.hasOwn(charts,id))throw Error('Bir dans ritmi seç.')
    return charts[id]
  }
  const basses=['bass','electricbass','bassoon','cello','tuba']
  const backing=['horn','trombone','viola']
  const keys=['piano','organ','harp','accordion']
  const guitars=['guitar','electricguitar','ukulele']

  function pattern(styleId,instrumentId,meter,barIndex=0){
    const c=chartFor(styleId)
    const instrument=Sound.instruments.find(i=>i.id===instrumentId)
    if(!instrument)throw Error('Çalgıyı listeden seç.')
    if(!Number.isInteger(meter)||meter<2||meter>7)throw Error('Ölçüde 2 ile 7 arasında vuruş olmalı.')
    if(!Number.isInteger(barIndex)||barIndex<0)throw Error('Geçerli bir ölçü seç.')
    const steps=meter*4, section=Math.floor(barIndex/4)%4, bar=barIndex%4
    // In the final phrase bring the dominant back just before the closing
    // tonic. The breakbeat chart resolves by a whole step (Dm to Em).
    const cadence=section===3&&bar===2
    const phrase=cadence?(styleId==='breakbeat'?6:7):(section===2?4:0)+bar
    const [symbol,...melody]=c.phrases[phrase]
    const [root,...chord]=harmony[symbol]
    const notes=[]
    function hit(step,pitch,length,accent){
      if(step>=steps)return
      // Shift the whole note by octaves, never clamp it to a different pitch class.
      while(pitch<instrument.low)pitch+=12
      while(pitch>instrument.high)pitch-=12
      notes.push({at:step/4,duration:Math.min(length,steps-step)/4,pitch,velocity:accent/100})
    }
    function line(pulses,play){
      for(let start=0;start<steps;start+=16){
        pulses.forEach((pulse,i)=>{
          const time=start+pulse
          if(time<steps)play(time,i,(pulses[i+1]??16+pulses[0])-pulse)
        })
      }
    }
    if(instrumentId==='drums'){
      for(let step=0;step<steps;step++){
        const s=step%16
        if(c.kick.includes(s))hit(step,36,1,step===0?100:89)
        if(bar===3&&step>=steps-4){
          const roll=step-(steps-4)
          hit(step,[38,48,45,41][roll],1,[87,65,78,95][roll])
          continue
        }
        if(c.snare.includes(s))hit(step,38,1,88)
        else if(c.ghost.includes(s))hit(step,styleId==='latin'?37:38,1,39)
        if(!step&&bar===0&&section>0)hit(step,49,2,68)
        else if(section===2&&s%4===0)hit(step,51,2,48)
        else if(c.open.includes(s))hit(step,46,2,63)
        else if(s%2===0)hit(step,42,1,s%4?54:44)
        else if(styleId==='funk'&&s%4===1)hit(step,42,1,31)
      }
    }else if(basses.includes(instrumentId)){
      const octave=['bassoon','cello'].includes(instrumentId)?12:0
      line(c.bass.map(([s])=>s),(step,i,gap)=>{
        const offset=c.bass[i][1]
        hit(step,root+octave+offset,Math.max(1,gap-1),i===0?95:offset===12?72:83)
      })
    }else if(keys.includes(instrumentId)||guitars.includes(instrumentId)){
      const guitar=guitars.includes(instrumentId)
      line(guitar?c.guitar:c.keys,(step,i,gap)=>{
        const duration=guitar?1:Math.min(3,gap)
        const voicing=instrumentId==='ukulele'?ukulele[symbol]:chord
        voicing.forEach((pitch,j)=>hit(step,pitch,duration,(i%2?61:73)-j*3))
      })
    }else if(backing.includes(instrumentId)||instrumentId===c.answer){
      line(c.reply,(step,i,gap)=>{
        hit(step,chord[(i+bar)%3]+(instrumentId==='trumpet'?12:0),Math.min(gap-1,4),i===0?77:65)
      })
    }else{
      const rhythm=c.lead[(bar+section)%2]
      line(rhythm,(step,i,gap)=>{
        // Leave a breath between phrases. The xylophone speaks an octave up.
        const length=i===melody.length-1?Math.max(1,gap-1):gap
        hit(step,melody[i]+(['xylophone','recorder'].includes(instrumentId)?12:0),length,[89,69,78,86,70,75][i])
      })
    }
    return notes.sort((a,b)=>a.at-b.at||a.pitch-b.pitch)
  }

  function band(styleId,duo=false){
    const c=chartFor(styleId)
    const players=[
      ['drums',.98,0],['bass',.98,-.05],['piano',.39,-.36],
      ['guitar',.43,.4],[c.solo,c.solo==='vibes' ? .58 : .68,.12],[c.answer,.65,-.18]
    ]
    if(duo)players.length=2
    const tracks=players.map(([id,volume,pan])=>({...Score.track(id),volume,pan}))
    tracks.find(t=>t.instrument==='bass').pizzicato=true
    // Introduce the melody over the rhythm section, answer it, then make
    // room for the drums before the full group returns in the last phrase.
    for(let bar=0;bar<16;bar++){
      tracks.forEach(part=>{
        const id=part.instrument
        if(id===c.solo&&[0,3,7,11].includes(bar))return
        if(id===c.answer&&![3,5,7,9,10,13,14,15].includes(bar))return
        if(id==='guitar'&&(bar<2||bar===8||bar===11))return
        if(id==='piano'&&[6,7,11].includes(bar))return
        if(bar===15){
          const [root,...chord]=harmony[c.phrases[0][0]]
          const pitches=id==='drums'?[36,49]:id==='bass'?[root]:id===c.solo?[root+36]:
            id===c.answer?[chord[1]]:chord
          for(const pitch of pitches)part.notes.push({at:bar*4,duration:id==='drums'?1:3,pitch,velocity:.83})
        }else{
          for(const n of pattern(styleId,id,4,bar)){
            if(bar===11&&id==='bass'&&n.at>=2)continue
            part.notes.push({...n,at:bar*4+n.at})
          }
        }
      })
    }
    return {title:c.title+(duo?' · Davul ve kontrbas':''),bpm:c.bpm,meter:4,bars:16,tracks}
  }
  globalThis.Groove={styles,band,pattern}
})()
