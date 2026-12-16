'use strict';
// Concert pitch. C4 is MIDI 60, treble and bass staves share the same diatonic scale.
globalThis.Notation = (() => {
  const names = ['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','Sol♯','La','Si♭','Si']
  const name = (pitch,oct=false) => names[pitch%12]+(oct?Math.floor(pitch/12)-1:'')
  const line = p => Math.floor(p/12)*7 + [0,0,1,2,2,3,3,4,4,5,6,6][p%12]
  function events(notes) {
    let at=0
    return notes.map(item=>{
      const n=item.n??item, d=item.d??1
      const result={at,d,ps:!n?[]:[n].flat().sort((a,b)=>a-b)}
      at+=d
      return result
    })
  }
  function staff(items,active=-1,widthHint=644,hideNames=false,phrase=items,lowestKey=null){
    const pitches=items.flatMap(it=>it.ps)
    const all=phrase.flatMap(it=>it.ps)
    const bass=all.length>0&&all.reduce((a,b)=>a+b,0)/all.length<59
    const title=bass?'Fa anahtarı':'Sol anahtarı'
    const y=p=>132-(line(p)-(bass?25:37))*10
    if(lowestKey!==null)pitches.push(lowestKey)
    const top=Math.min(0,...pitches.map(p=>y(p)-38))
    const bottom=Math.max(174,...pitches.map(p=>y(p)+43))
    const width=Math.max(widthHint,items.length*74+108)
    const mark=(x,v,ch,size=.06,color='currentColor')=>'<path fill="'+color+'" transform="translate('+x+' '+v+') scale('+size+' -'+size+')" d="'+MusicGlyphs[ch]+'"/>'
    let content=''
    for(let i=0;i<5;i++)content+='<path stroke="#5c5950" stroke-width="1.6" d="M10 '+(52+20*i)+' H'+(width-10)+'"/>'
    content+='<path stroke="currentColor" stroke-width="2" d="M10 52v80 M'+(width-10)+' 52v80"/>'+mark(20,132,bass?'𝄢':'𝄞',.08)
    const positions=new Map()
    const labels=[]
    items.forEach(({ps,d},i)=>{
      const x=98+(width-114)*(i+.5)/items.length
      const tone=i===active?'#bf3e12':'#23262b'
      const low=ps.length?y(ps[0]):90,high=ps.length?y(ps.at(-1)):90
      const down=(high+low)/2<92
      const label=ps.length?ps.map(p=>name(p)).join('·'):'Sus'
      labels.push(label)
      if(i===active)content+='<rect x="'+(x-23)+'" y="'+(top+3)+'" width="46" height="'+(bottom-top-8)+'" rx="7" fill="#ff884a" opacity=".19"/>'
      if(!ps.length){
        const rest=d>=3.99&&MusicGlyphs['𝄻']?'𝄻':d>=1.99?'𝄼':d<=.51?'𝄾':'𝄽'
        content+=mark(x-13,134,rest,.08,tone)
      } else {
        for(let j=152;j<=low;j+=20)content+='<path stroke="'+tone+'" stroke-width="2" d="M'+(x-21)+' '+j+'h42"/>'
        for(let j=32;j>=high;j-=20)content+='<path stroke="'+tone+'" stroke-width="2" d="M'+(x-21)+' '+j+'h42"/>'
        const dotted=Math.abs(d-3)<1e-4||Math.abs(d-1.5)<1e-4||Math.abs(d-.75)<1e-4||Math.abs(d-.375)<1e-4
        const base=dotted?d/1.5:d
        const flags=base<=.1251?3:base<=.251?2:base<=.51?1:0
        const pole=x+(down?-11.5:11.5)
        const end=down?low+(flags===3?60:53):high-(flags===3?60:53)
        if(d<4)content+='<path fill="none" stroke="'+tone+'" stroke-width="3" d="M'+pole+' '+(down?high+1:low-1)+' V'+end+'"/>'
        const step=flags===3?11:13
        for(let j=0;j<flags;j++){
          const sign=down?-1:1
          content+='<path fill="'+tone+'" d="M'+pole+' '+(end+sign*j*step)+'q24 '+(sign*12)+' 11 '+(sign*37)+'q6 '+(-sign*24)+' -11 '+(-sign*26)+'Z"/>'
        }
        let shift=0
        ps.forEach((p,index)=>{
          const v=y(p), accident=name(p).slice(-1)
          const sym='♯♭'.includes(accident)?accident:''
          if((positions.get(v)||'')!==sym)content+=mark(x-38,v+5,sym||'♮',.046,tone)
          positions.set(v,sym)
          shift=!shift&&index&&y(ps[index-1])-v<=10?(down?-19:19):0
          content+='<ellipse transform="translate('+(x+shift)+' '+v+') rotate(-22)" rx="13" ry="9" fill="'+tone+'"/>'
          if(dotted)content+='<circle cx="'+(x+shift+23)+'" cy="'+(v-(v%20===12?10:0))+'" r="3.8" fill="'+tone+'"/>'
          if(d>=2)content+='<ellipse transform="translate('+(x+shift)+' '+v+') rotate(-29)" rx="9.5" ry="4.7" fill="#fff9eb"/>'
        })
      }
      if(hideNames)return
      const size=Math.min(26,(width-120)/items.length/(.65*label.length))
      content+='<text text-anchor="middle" x="'+x+'" y="'+(bottom+22)+'" font-size="'+size+'" font-weight="700" fill="'+tone+'">'+label+'</text>'
    })
    return '<svg class="staff" role="img" aria-label="'+title+' · '+labels.join(', ')+'" viewBox="0 '+top+' '+width+' '+(bottom-top+(hideNames?0:36))+'">'+content+'</svg>'
  }
  return {name,line,staff,events}
})()
