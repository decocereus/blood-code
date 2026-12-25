;(()=>{
const SETTLE='cubic-bezier(.22,1,.36,1)'
const PARTS='.bi-body,.bi-part,.bi-blood,.bi-dry,.bi-wet'
const STATES=['blood-icon-go','blood-icon-still']

// Script animations are kept together so pausing can clear all of them at once.
const running=new Set()
function move(el,frames,duration,options){
 const anim=el.animate(frames,{duration,easing:SETTLE,...options})
 running.add(anim)
 anim.done=anim.finished.catch(()=>{}).then(()=>running.delete(anim))
 return anim
}

/* Icon motion. The official stylesheet draws every gesture. These functions choose when one starts
   and carry the pose on screen into the next one, so a gesture can be left or repeated midway. */
const states=new WeakMap()
function pose(svg,playing){
 const state=states.get(svg)
 const parts=[...svg.querySelectorAll(PARTS)].map(el=>{
  const {transform,opacity,clipPath}=getComputedStyle(el)
  const from={offset:0}
  if(transform!=='none')from.transform=transform
  if(opacity!=='1')from.opacity=opacity
  if(clipPath!=='none')from.clipPath=clipPath
  return [el,from]
 })
 state.blends.forEach(a=>a.cancel())
 svg.classList.remove(...STATES)
 svg.getBoundingClientRect()
 svg.classList.add(playing?'blood-icon-go':'blood-icon-still')
 // No last frame: the pose dissolves into whatever the stylesheet is doing underneath.
 state.blends=parts.filter(([,from])=>Object.keys(from).length>1).map(([el,from])=>move(el,[from],playing?140:380))
}
function adopt(svg){
 if(!states.has(svg)){
  states.set(svg,{blends:[],start:-1e9})
  svg.classList.add('blood-icon-still')
 }
 return svg
}
function release(svg){
 clearTimeout(states.get(svg).timer)
 if(svg.classList.contains('blood-icon-go'))pose(svg,false)
}
function play(svg,tapped=false){
 if(!svg||calm())return
 const state=states.get(adopt(svg)),now=performance.now()
 state.tapped=tapped
 // A click right after the pointer arrives belongs to the gesture that has just begun.
 if(now-state.start<180&&svg.classList.contains('blood-icon-go'))return
 state.start=now
 pose(svg,true)
 const ends=svg.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).map(a=>a.effect.getComputedTiming().endTime)
 clearTimeout(state.timer)
 state.timer=setTimeout(()=>{state.tapped=false;if(!attended(svg))release(svg)},Math.max(0,...ends)+20)
}
const drawing=owner=>owner?.querySelector('.blood-icon')
let over=null
function attended(svg){
 return over?.contains(svg)||!!svg.closest('[data-icon],#display')?.matches(':focus-visible')
}
function leave(owner){
 const svg=drawing(owner)
 if(svg&&states.has(svg)&&!states.get(svg).tapped&&!attended(svg))release(svg)
}

/* Sound. Voices leave through the shared output, so the speaker button cuts them. */
let voice,noise,lastHover=0
function speak(){
 const ctx=getAudio()
 if(!ctx)return
 // A new sound tucks the previous one away.
 if(voice?.context===ctx)voice.gain.setTargetAtTime(0,ctx.currentTime,.02)
 voice=ctx.createGain()
 voice.connect(audioOutput())
 const bus=voice
 setTimeout(()=>bus.disconnect(),1200)
 return voice
}
function playIcon(name,action,svg){
 const hover=action==='hover',now=performance.now()
 if(hover&&(!navigator.userActivation?.hasBeenActive||now-lastHover<60))return
 const bus=speak()
 if(!bus)return
 if(hover)lastHover=now
 const ctx=bus.context,t=ctx.currentTime,amount=hover?.46:1
 function tone(freq,to,delay,seconds,volume,type='sine'){
  const node=ctx.createOscillator(),gain=ctx.createGain(),start=t+delay
  node.type=type;node.frequency.setValueAtTime(freq,start);node.frequency.exponentialRampToValueAtTime(to,start+seconds)
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(amount*volume,start+.004)
  gain.gain.exponentialRampToValueAtTime(.0001,start+seconds)
  node.connect(gain).connect(bus);node.start(start);node.stop(start+seconds+.01)
 }
 function friction(hz,end,delay,duration,volume){
  const start=t+delay,n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
  if(noise?.sampleRate!==ctx.sampleRate){
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  n.buffer=noise
  filter.type='bandpass';filter.frequency.setValueAtTime(hz,start);filter.frequency.exponentialRampToValueAtTime(end,start+duration)
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(volume*amount,start+duration*.21);g.gain.exponentialRampToValueAtTime(.0001,start+duration)
  n.connect(filter).connect(g).connect(bus);n.start(start,Math.random()*.4,duration+.01)
 }
 switch(name){
  case 'bell': tone(1383,1377,0,.51,.068);tone(3165,3135,0,.26,.023);tone(1380,1377,.092,.24,.029);return
  case 'rocket': friction(280,4100,0,.48,.23);tone(120,560,.02,.32,.055);return
  case 'bug': for(let j=0;j<4;j++)tone(186+j*32,88,j*.052,.055,.044,'triangle');return
  case 'terminal': for(const d of [0,.096]){friction(4200,1210,d,.052,.22);tone(395,156,d,.062,.08)}return
  case 'flame': friction(760,190,0,.5,.26);for(let j=0;j<5;j++)friction(5300,1200,j*.052,.03,.087);return
  case 'folder-open':friction(1100,3000,0,.16,.14);tone(191,95,.097,.13,.103);return
 }
 // Every other icon is voiced by how it moves. Its name picks a note, so neighbours stay in tune.
 let hash=0
 for(const c of name)hash=(hash*31+c.charCodeAt(0))>>>0
 const note=[1,1.125,1.25,1.5,1.6875,2,2.25,2.5][hash%8],hz=196*note
 const motion=svg?.innerHTML.match(/\bbi-(?!body|part|blood|ink|dry|wet)([a-z]{3,})/)?.[1]
 switch(motion){
  case 'swing':tone(hz*4,hz*3.97,0,.34,.05);tone(hz*4,hz*3.97,.18,.2,.022);break
  case 'hop':tone(hz,hz*1.9,0,.1,.07);tone(hz*.9,hz*.45,.3,.1,.075);break
  case 'spin':case 'flip':case 'roll':friction(500*note,2300,0,.28,.13);tone(hz,hz*1.5,.02,.24,.04);break
  case 'shake':case 'wiggle':for(let j=0;j<3;j++)tone(hz*(j%2?1.3:1.1),hz*.8,j*.07,.055,.05,'triangle');break
  case 'open':case 'flap':case 'sway':friction(900*note,2700,0,.17,.14);tone(hz,hz*.5,.09,.11,.07);break
  case 'drive':case 'launch':friction(420*note,3200,0,.24,.16);tone(hz*.7,hz*1.6,.02,.18,.045);break
  case 'pour':case 'float':tone(hz*3.4,hz*1.5,0,.12,.055);tone(hz*2.8,hz*1.2,.13,.14,.045);break
  case 'flicker':for(let j=0;j<4;j++)friction(4200-j*500,1100,j*.055,.035,.1);tone(hz*.7,hz*.5,0,.22,.05);break
  case 'beat':case 'talk':tone(hz*.6,hz*.32,0,.1,.11);tone(hz*.55,hz*.3,.15,.12,.08);break
  case 'stretch':tone(hz,hz*1.6,0,.09,.06);tone(hz*1.6,hz,.09,.12,.05);break
  case 'seek':case 'blink':tone(hz*2.6,hz*2.1,0,.05,.05,'triangle');tone(hz*2.2,hz*1.9,.12,.05,.04,'triangle');break
  default:tone(hz*1.15,hz*.6,0,.13,.085);friction(1800,360,0,.06,.09)
 }
}
function tick(note,volume=.03){
 const bus=speak()
 if(!bus)return
 const t=bus.context.currentTime,node=bus.context.createOscillator(),gain=bus.context.createGain()
 node.type='triangle';node.frequency.setValueAtTime(note,t);node.frequency.exponentialRampToValueAtTime(note*.6,t+.045)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.003);gain.gain.exponentialRampToValueAtTime(.0001,t+.045)
 node.connect(gain).connect(bus);node.start(t);node.stop(t+.055)
}

/* One owner is under the pointer at a time. Coordinates tell a moving hand from a page that changed beneath it. */
let px,py
function greet(owner){
 const svg=drawing(owner)
 play(svg)
 if(owner.dataset.icon)playIcon(owner.dataset.icon,'hover',svg)
 else if(owner.dataset.note&&navigator.userActivation?.hasBeenActive)tick(+owner.dataset.note)
}
function point(owner){
 if(owner===over)return
 const last=over,known=owner?.matches(':focus-visible')
 over=owner
 if(last)leave(last)
 if(owner&&!known)greet(owner)
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||e.clientX===px&&e.clientY===py)return
 px=e.clientX;py=e.clientY
 point(e.target.closest?.('[data-icon],#display,[data-note]')||null)
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>{px=py=undefined;point(null)})
document.addEventListener('focusin',e=>{
 const owner=e.target.closest('[data-icon],#display,[data-note]')
 if(owner&&owner!==over&&owner.matches(':focus-visible'))greet(owner)
})
document.addEventListener('focusout',e=>{
 const owner=e.target.closest('[data-icon],#display')
 // :focus-visible is still true while this event runs.
 if(owner)queueMicrotask(()=>leave(owner))
})
// A held key is one press.
document.addEventListener('keydown',e=>{
 if(e.repeat&&e.key==='Enter'&&e.target.closest('[data-icon],[data-note],#display,.pages button'))e.preventDefault()
})
for(const svg of all('[data-icon] .blood-icon'))adopt(svg)

function rest(){
 running.forEach(a=>a.cancel())
 for(const svg of all('.blood-icon-go')){
  clearTimeout(states.get(svg)?.timer)
  svg.classList.replace('blood-icon-go','blood-icon-still')
 }
}
document.addEventListener('motionchange',()=>{if(calm())rest()})
window.addEventListener('pageshow',e=>{if(e.persisted){over=null;rest()}})

for(const b of all('.pages button,#reset,#copy-svg,#save-svg'))b.addEventListener('click',()=>effect(1.25))

/* Arrow keys move around any strip of icons. Tab still visits each one. */
for(const strip of all('.strip'))strip.addEventListener('keydown',e=>{
 const tiles=[...strip.querySelectorAll('[data-icon]')],i=tiles.indexOf(e.target.closest('[data-icon]'))
 if(i<0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
 const columns=getComputedStyle(strip).gridTemplateColumns.split(' ').length
 const next={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+columns,ArrowUp:i-columns,Home:0,End:tiles.length-1}[e.key]
 if(next===undefined)return
 e.preventDefault()
 tiles[next]?.focus()
})

/* Type. A held arrow key makes one sound. Dragging clicks softly at each named weight. */
function slider(input,sound){
 let last=-1e9,value=+input.value
 input.addEventListener('input',()=>{
  const next=+input.value
  if(input.max==='700'&&input.matches(':active')&&Math.floor(value/100)!==Math.floor(next/100))tick(220+next/2,.045)
  value=next
 })
 input.addEventListener('change',()=>{
  const now=performance.now()
  if(now-last>140)sound()
  last=now
 })
}
const weight=$('.quick-weight input')
if(weight){
 const glyphs=$('.glyphs')
 const pairs=[['0','O'],['i','j'],[';',':'],['=>','->'],['{}','[]'],['.','!']]
 pairs.forEach(([a,b],i)=>{
  const key=document.createElement('button'),text=document.createElement('span')
  key.type='button';text.textContent=a;key.append(text)
  key.dataset.a=a;key.dataset.b=b;key.dataset.note=330+i*46
  key.setAttribute('aria-label','Compare '+a+' with '+b);key.setAttribute('aria-pressed','false')
  key.onclick=()=>{
   const on=key.getAttribute('aria-pressed')!=='true'
   key.setAttribute('aria-pressed',on);text.textContent=on?b:a
   effect(.8+i*.12+(on?.08:0))
  }
  glyphs.append(key)
 })
 const apply=()=>{glyphs.style.setProperty('--weight',weight.value);$('.quick-weight output').value=weight.value}
 weight.oninput=apply
 slider(weight,()=>effect(weight.value/500))
 // The browser may bring back an earlier slider position after this script has run.
 window.addEventListener('pageshow',apply)
}

let chain=''
document.addEventListener('click',e=>{
 const icon=e.target.closest('[data-icon]')
 if(!icon)return
 chain=(chain+' '+icon.dataset.icon).trim().split(' ').slice(-3).join(' ')
 if(chain!=='bug terminal rocket')return
 const strip=icon.closest('.strip')
 const keys=[...strip.querySelectorAll('.blood-icon')]
 for(const [i,svg] of keys.entries()){
  setTimeout(()=>{
   if(!strip.isConnected||!svg.isConnected||document.hidden||calm())return
   play(svg,true)
   // The jump leaves from the current pose and lands wherever hover has put the icon by then.
   move(svg,[{offset:0,transform:getComputedStyle(svg).transform,easing:'cubic-bezier(.2,.7,.4,1)'},{offset:.42,transform:'translateY(-32px) rotate(-12deg)',easing:'cubic-bezier(.45,0,.6,1)'}],490,{easing:'linear'})
  },i*95)
 }
 chain=''
})

const sample=$('#sample')
if(sample){
 const size=$('#size'),weight=$('#weight'),liga=$('#liga')
 const initial=Math.min(44,Math.floor(innerWidth*.051))
 let returning
 const apply=()=>{
  returning?.cancel()
  $('#wt').textContent=weight.value;$('#sz').textContent=size.value+' px'
  sample.style.fontSize=size.value+'px';sample.style.fontWeight=weight.value
  sample.style.fontVariantLigatures=liga.checked?'normal':'none'
 }
 function reset(){sample.value=sample.defaultValue;size.value=initial;weight.value=500;liga.checked=true;apply()}
 const report=el=>track('type_setting',{setting:el.id})
 for(const el of [size,weight,liga])el.oninput=apply
 for(const el of [size,weight])slider(el,()=>{effect(.8);report(el)})
 liga.onchange=()=>{effect(.8);report(liga)}
 sample.addEventListener('input',()=>track('type_test'),{once:true})
 $('#reset').onclick=()=>{
  const {fontSize,fontWeight}=getComputedStyle(sample)
  reset()
  sample.scrollTop=0
  if(!calm()&&(parseFloat(fontSize)!==initial||fontWeight!=='500'))returning=move(sample,[{offset:0,fontSize,fontWeight}],240)
 }
 reset()
}

const library=$('#library')
const PAGE=12
let iconData='',iconName='',bundle,url
function link(){
 const save=$('#save-svg')
 if(!bundle)return save.removeAttribute('href')
 const [css,notice]=bundle,old=url
 const file=iconData.replace('>', '><metadata>'+notice.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</metadata><style><![CDATA['+css+']]></style>')
 url=URL.createObjectURL(new Blob([file],{type:'image/svg+xml'}))
 save.href=url;save.download=iconName+'.svg'
 // A download that has just started may still be reading the previous file.
 if(old)setTimeout(()=>URL.revokeObjectURL(old),20000)
}
function status(text){
 const el=$('#iconstatus')
 el.textContent=text
 if(text&&!calm())move(el,[{offset:0,opacity:0,transform:'translateY(4px)'}],180)
}
function show(svg,origin){
 const display=$('#display')
 for(const old of [...display.children]){
  if(calm()){old.remove();continue}
  if(old.leaving)continue
  old.leaving=true
  const {opacity,transform}=getComputedStyle(old)
  move(old,[{opacity,transform},{opacity:0,transform:'scale(.95)'}],130,{easing:'ease-out',fill:'forwards'}).done.then(()=>old.remove())
 }
 display.prepend(adopt(svg))
 if(calm())return
 let shift=''
 if(origin){
  // Start a few pixels toward the icon that was pressed.
  const a=origin.getBoundingClientRect(),b=display.getBoundingClientRect()
  const x=a.x+a.width/2-b.x-b.width/2,y=a.y+a.height/2-b.y-b.height/2,k=14/Math.max(1,Math.hypot(x,y))
  shift='translate('+x*k+'px,'+y*k+'px) '
 }
 move(svg,[{offset:0,opacity:0,transform:shift+'scale(.95)'}],220)
}
function selectIcon(btn,tapped=true){
 const name=btn.dataset.icon
 all('#library [data-icon]').forEach(b=>b.setAttribute('aria-pressed',btn===b))
 if(name!==iconName){
  const svg=drawing(btn).cloneNode(true)
  svg.classList.remove(...STATES)
  iconData=svg.outerHTML
  // The page arrives with its first drawing in place.
  if(iconName)show(svg,tapped&&btn)
  else adopt($('#display').firstElementChild)
  iconName=name
  const label=$('#iconname')
  label.textContent=name;label.style.setProperty('--chars',name.length)
  $('#display').setAttribute('aria-label','Replay '+name)
  link();status('')
 }
 if(tapped)play($('#display').firstElementChild,true)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-icon]')
 if(!b)return
 const svg=drawing(b)
 if(library)selectIcon(b)
 play(svg,true);playIcon(b.dataset.icon,'tap',svg)
 track('icon_preview',{icon:b.dataset.icon})
})
if(library){
 const display=$('#display'),search=$('#search'),prev=$('#prev'),next=$('#next'),total=$('#total')
 display.setAttribute('role','button');display.tabIndex=0
 const replay=()=>{const svg=display.firstElementChild;play(svg,true);playIcon(iconName,'tap',svg)}
 display.onclick=replay
 display.onkeydown=e=>{
  if(e.key!=='Enter'&&e.key!==' ')return
  e.preventDefault()
  if(!e.repeat)replay()
 }
 Promise.all(['/blood-icons.css','/BLOOD-ICONS-LICENSE.txt'].map(path=>fetch(path).then(r=>r.ok?r.text():Promise.reject()))).then(files=>{bundle=files;link()}).catch(()=>status('Styles unavailable. Try reloading.'))

 const cache=new Map()
 let names=[],offset=0,revision=0
 function set(key){
  if(!cache.has(key)){
   const data=fetch('/icons/set-'+key+'.json').then(r=>r.ok?r.json():Promise.reject())
   cache.set(key,data)
   data.catch(()=>cache.delete(key))
  }
  return cache.get(key)
 }
 const file=i=>Math.floor(i/64)
 function tile(name,svg){
  const holder=document.createElement('template')
  holder.innerHTML='<button class="sample" data-icon="'+name+'" aria-label="Preview '+name+'" title="'+name+'">'+svg+'<span>'+name+'</span></button>'
  adopt(holder.content.querySelector('svg'))
  return holder.content.firstChild
 }
 // The old tiles fade where they stood, without being part of the grid, the tab order or the page.
 function ghost(gone,direction){
  const layer=document.createElement('div')
  layer.className='leaving strip-ghost';layer.inert=true;layer.setAttribute('aria-hidden','true')
  layer.style.cssText='left:'+library.offsetLeft+'px;top:'+library.offsetTop+'px;width:'+library.offsetWidth+'px;height:'+library.offsetHeight+'px'
  const origin=library.getBoundingClientRect()
  for(const old of gone){
   const box=old.getBoundingClientRect(),copy=old.cloneNode(true)
   for(const name of ['data-icon','aria-label','title'])copy.removeAttribute(name)
   copy.style.cssText='left:'+(box.x-origin.x)+'px;top:'+(box.y-origin.y)+'px;width:'+box.width+'px;height:'+box.height+'px;opacity:'+getComputedStyle(old).opacity
   const svg=copy.querySelector('svg'),from=[drawing(old),...old.querySelectorAll(PARTS)],to=[svg,...svg.querySelectorAll(PARTS)]
   svg.classList.remove(...STATES);svg.classList.add('blood-icon-still')
   from.forEach((el,i)=>{
    const {transform,opacity,clipPath}=getComputedStyle(el)
    Object.assign(to[i].style,{transform,opacity,clipPath})
   })
   layer.append(copy)
  }
  library.after(layer)
  move(layer,[{},{opacity:0,transform:'translateX('+direction*-10+'px)'}],130,{easing:'ease-out',fill:'forwards'}).done.then(()=>layer.remove())
 }
 function render(page,svgs,direction){
  const still=calm(),old=[...library.children],kept=new Map()
  const wanted=new Set(page.map(r=>r.name))
  for(const el of old)if(wanted.has(el.dataset.icon))kept.set(el.dataset.icon,[el,el.getBoundingClientRect()])
  const gone=old.filter(el=>!wanted.has(el.dataset.icon))
  if(!still&&gone.some(el=>el.dataset.icon))ghost(gone.filter(el=>el.dataset.icon),direction)
  gone.forEach(el=>el.remove())
  const added=[]
  page.forEach(({name},i)=>{
   let el=kept.get(name)?.[0]
   if(!el){el=tile(name,svgs[i]);added.push(el)}
   if(library.children[i]!==el)library.insertBefore(el,library.children[i]||null)
  })
  if(!page.length){
   const empty=document.createElement('p')
   empty.textContent='No matches. Try “bell” or “git”.'
   library.append(empty);added.push(empty)
  }
  if(still)return
  // Matches you already had slide to their new place. New ones appear in theirs.
  const boxes=[...kept.values()].map(([el,from])=>[el,from,el.getBoundingClientRect()])
  for(const [el,from] of boxes){
   el.sliding?.cancel()
   const to=el.getBoundingClientRect(),x=from.x-to.x,y=from.y-to.y
   if(x||y)el.sliding=move(el,[{offset:0,transform:'translate('+x+'px,'+y+'px)'}],200)
  }
  added.forEach((el,i)=>{
   const from={offset:0,opacity:0}
   if(direction)from.transform='translateX('+direction*12+'px)'
   move(el,[from],direction?200:150,{delay:direction?i%4*14:0,fill:'backwards'})
  })
 }
 async function update(direction=0){
  if(!names.length)return
  const seq=++revision,q=search.value.toLowerCase().trim().replaceAll(' ','-')
  const results=names.map((name,i)=>({name,i})).filter(r=>r.name.includes(q))
  if(q)results.sort((a,b)=>Number(b.name===q)-Number(a.name===q)||a.name.indexOf(q)-b.name.indexOf(q))
  offset=Math.max(0,Math.min(offset,Math.floor((results.length-1)/PAGE)*PAGE))
  const page=results.slice(offset,offset+PAGE)
  library.setAttribute('aria-busy','true')
  try{
   const svgs=await Promise.all(page.map(async({i})=>(await set(file(i)))[i%64]))
   if(seq!==revision)return
   render(page,svgs,direction)
  }finally{if(seq===revision)library.removeAttribute('aria-busy')}
  total.textContent=results.length?(offset+1)+'–'+(offset+page.length)+' of '+results.length:'0 results'
  const focus=document.activeElement
  prev.disabled=offset===0;next.disabled=offset+PAGE>=results.length
  if(focus===prev&&prev.disabled&&!next.disabled)next.focus()
  if(focus===next&&next.disabled&&!prev.disabled)prev.focus()
  const first=library.querySelector('[data-icon]')
  if(first)selectIcon(first,false)
  // Have the neighbouring page ready before it is asked for.
  for(const r of [results[offset+PAGE],results[offset+2*PAGE-1]])if(r)set(file(r.i)).catch(()=>{})
 }
 function load(direction){
  const seq=revision+1
  return update(direction).catch(()=>{if(seq===revision)total.textContent='Reload to retry'})
 }
 prev.onclick=()=>{offset=Math.max(0,offset-PAGE);load(-1)}
 next.onclick=()=>{offset+=PAGE;load(1)}
 search.oninput=()=>{offset=0;load()}
 search.addEventListener('keydown',e=>{
  if(e.key!=='ArrowDown'||e.isComposing)return
  const first=library.querySelector('[data-icon]')
  if(first){e.preventDefault();first.focus()}
 })
 selectIcon(library.querySelector('[data-icon="rocket"]'),false)
 $('#copy-svg').onclick=async()=>{
  const name=iconName
  try{
   await navigator.clipboard.writeText(iconData)
   if(name===iconName)status('SVG copied')
   track('icon_copy',{icon:name})
  }catch{status('Use Download instead.')}
 }
 fetch('/icons/names.json').then(r=>r.ok?r.json():Promise.reject()).then(data=>{
  names=data;total.textContent='1–'+PAGE+' of '+names.length
  if(search.value)load()
 }).catch(()=>{total.textContent='Library offline'})
}
})()
/* library */
