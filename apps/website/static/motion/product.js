;(()=>{
if(!$('#interface'))return
const out='cubic-bezier(.22,1,.36,1)'
const press=(buttons,button)=>buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
// Starting audio can block for 150 ms, so the first press paints before it.
const thud=(...args)=>audio?effect(...args):requestAnimationFrame(()=>setTimeout(effect,0,...args))

// Gallery. The last painted frame stays on a canvas until the next one has decoded.
const screen=$('.screen'),shot=screen.querySelector('img'),sources=screen.querySelectorAll('source')
const views=all('[data-view]'),order=views.map(b=>b.dataset.view)
const labels={agents:'All agents waiting for a keyboard shortcut decision',mode:'A thread about search results',usage:'Usage across nine sessions'}
const held=document.createElement('canvas'),edge=document.createElement('i'),note=document.createElement('p')
held.hidden=edge.hidden=true
held.width=held.height=0
edge.className='wipe';note.className='shot-note';note.setAttribute('role','status')
screen.append(held,edge);screen.after(note)
const pen=held.getContext('2d')
let current,painted,heldView,state,request=0,wipe,slow,loading,fade

function setState(next){
 state=screen.dataset.state=next
 screen.setAttribute('aria-busy',next==='loading')
 note.textContent=next==='error'?'Didn’t load. Press to try again.':''
 screen.setAttribute('aria-label',(next==='error'?'Try again. ':'Enlarge. ')+shot.alt)
}
function release(){
 if(wipe){wipe.reveal.cancel();wipe.line.cancel();wipe=null}
 held.hidden=edge.hidden=true
 held.removeAttribute('data-dim')
 held.width=held.height=0
 heldView=null
}
// Copy exactly what is visible, including a half-finished wipe, so a new selection can start from it.
function hold(){
 if(state!=='ready')return
 fade?.cancel()
 const w=held.width||Math.round(screen.clientWidth*Math.min(devicePixelRatio,2))
 const h=held.height||Math.round(screen.clientHeight*Math.min(devicePixelRatio,2))
 if(wipe){
  const seen=w*(wipe.reveal.effect.getComputedTiming().progress??1)
  const opacity=Number(getComputedStyle(held).opacity)
  pen.globalAlpha=1-opacity;pen.fillStyle='#160f10';pen.fillRect(0,0,w,h);pen.globalAlpha=1
  pen.save();pen.beginPath();pen.rect(wipe.forward?w-seen:0,0,seen,h);pen.clip()
  pen.drawImage(shot,0,0,w,h);pen.restore()
  wipe.reveal.cancel();wipe.line.cancel();wipe=null
  heldView=null
 }else{
  held.width=w;held.height=h
  pen.imageSmoothingQuality='high'
  pen.drawImage(shot,0,0,w,h)
  heldView=painted
 }
 held.removeAttribute('data-dim')
 edge.hidden=true;held.hidden=false
}
function reveal(view){
 const from=painted
 painted=view
 setState('ready')
 if(held.hidden){
  if(!calm())fade=shot.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'})
  return
 }
 if(calm()||heldView===view){release();return}
 const forward=order.indexOf(view)>=order.indexOf(from),width=screen.clientWidth
 const timing={duration:380,easing:out,fill:'forwards'}
 edge.hidden=false
 wipe={
  forward,
  reveal:held.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:forward?'inset(0 100% 0 0)':'inset(0 0 0 100%)'}],timing),
  line:edge.animate([{transform:`translateX(${forward?width:0}px)`},{transform:`translateX(${forward?0:width}px)`}],timing)
 }
 wipe.reveal.onfinish=release
}
async function decoded(){
 for(;;){
  try{await shot.decode();return true}catch{
   if(shot.complete)return shot.naturalWidth>0
   await new Promise(done=>{for(const type of ['load','error'])shot.addEventListener(type,done,{once:true})})
  }
 }
}
function showFrame(view){
 if(current===view&&state!=='error')return loading
 const ticket=++request
 clearTimeout(slow)
 hold()
 current=view
 shot.alt='Sample project. '+labels[view]
 setState('loading')
 sources[0].srcset='/media/phone-'+view+'.webp'
 sources[1].srcset='/media/tablet-'+view+'.webp'
 shot.src='/media/wide-'+view+'.webp'
 slow=setTimeout(()=>{held.dataset.dim='';note.textContent='Loading'},180)
 return loading=decoded().then(ok=>{
  if(ticket!==request)return false
  clearTimeout(slow)
  if(ok)reveal(view)
  else{held.dataset.dim='';setState('error')}
  return ok
 })
}
const nearby=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 nearby.disconnect()
 showFrame(current||'agents')
},{rootMargin:'96px'})
nearby.observe(screen)
let measured=screen.clientWidth
new ResizeObserver(()=>{
 if(measured===screen.clientWidth)return
 measured=screen.clientWidth
 if(!held.hidden)release()
}).observe(screen)

const warmed=new Map()
function warm(view){
 if(view===current||navigator.connection?.saveData)return
 const size=matchMedia('(max-width:670px)').matches?'phone':matchMedia('(max-width:1080px)').matches?'tablet':'wide'
 const url='/media/'+size+'-'+view+'.webp'
 if(warmed.has(url))return
 const image=new Image()
 image.onerror=()=>warmed.delete(url)
 image.src=url
 warmed.set(url,image)
}
for(const b of views){
 b.onpointerenter=()=>warm(b.dataset.view)
 b.onclick=()=>{
  const view=b.dataset.view
  if(b.getAttribute('aria-pressed')==='true'){
   if(state==='error')showFrame(view)
   return
  }
  press(views,b)
  showFrame(view)
  thud(.94);track('app_preview',{view})
 }
}

// Viewer. The frame owns the layout box, so transforms never change the scroll range.
const viewer=$('#viewer'),still=viewer.querySelector('img'),frame=document.createElement('div')
frame.className='viewer-frame'
still.replaceWith(frame);frame.append(still)
still.tabIndex=0;still.decoding='sync';still.setAttribute('role','button')
let glide
const place=(rect,box)=>`translate(${rect.left-box.left}px,${rect.top-box.top}px) scale(${rect.width/box.width},${rect.height/box.height})`
function move(from,to,duration){
 glide?.cancel()
 if(calm())return
 const box=still.getBoundingClientRect()
 glide=still.animate([{transform:place(from,box)},{transform:to?place(to,box):'none'}],{duration,easing:out,fill:to?'forwards':'none'})
}
function setZoom(full){
 still.classList.toggle('full',full)
 still.setAttribute('aria-label',(full?'Zoom out. ':'Zoom in. ')+still.alt)
}
function openViewer(){
 if(viewer.open)return
 if(wipe)release()
 const closing=getComputedStyle(viewer).display!=='none'
 const from=(closing?still:screen).getBoundingClientRect()
 const src=shot.currentSrc||shot.src
 if(still.src!==src)still.src=src
 still.alt=shot.alt
 setZoom(false)
 viewer.style.setProperty('--ratio',shot.naturalWidth/shot.naturalHeight)
 viewer.setAttribute('aria-label',shot.alt)
 viewer.showModal()
 move(from,null,320)
 track('expand_capture');thud(.83)
}
screen.onclick=async()=>{
 screen.focus({preventScroll:true})
 if(state==='ready')return openViewer()
 const ticket=showFrame(current||'agents')
 const wanted=request
 if(!await ticket||wanted!==request||document.activeElement!==screen)return
 const r=screen.getBoundingClientRect()
 if(r.bottom>0&&r.top<innerHeight)openViewer()
}
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
viewer.onclose=()=>{
 const from=still.getBoundingClientRect()
 setZoom(false)
 if(calm()||getComputedStyle(viewer).display==='none'){glide?.cancel();return}
 const to=screen.getBoundingClientRect()
 if(to.bottom>0&&to.top<innerHeight)move(from,to,260)
}
function zoom(x,y){
 const from=still.getBoundingClientRect()
 glide?.cancel()
 const full=!still.classList.contains('full')
 setZoom(full)
 if(full)viewer.scrollTo(frame.offsetWidth*(x-from.left)/from.width-x,frame.offsetHeight*(y-from.top)/from.height-y)
 move(from,null,300)
}
still.onclick=e=>zoom(e.clientX,e.clientY)
still.onkeydown=e=>{
 if(e.key!=='Enter'&&e.key!==' ')return
 e.preventDefault()
 if(!e.repeat)zoom(innerWidth/2,innerHeight/2)
}

// Benchmarks. Numbers switch at once. Each row's bars continue from their current length.
const stats=all('[data-stat]'),measures=all('.measure')
const panels=measures.map(m=>[...m.querySelectorAll('td i')].map(el=>({el,a:parseFloat(el.style.getPropertyValue('--a')),b:parseFloat(el.style.getPropertyValue('--b'))})))
const rows=Array.from({length:Math.max(...panels.map(p=>p.length))},()=>({a:{from:0,to:0},b:{from:0,to:0}}))
const level=bar=>bar.from+(bar.to-bar.from)*(bar.run?.effect.getComputedTiming().progress??1)
const clip=value=>`inset(0 ${100-value}% 0 0)`
function drawBars(index,duration){
 rows.forEach((row,n)=>{
  const next=panels[index][n]
  for(const key of ['a','b']){
   const bar=row[key],from=level(bar),to=next?next[key]:0
   bar.run?.cancel()
   Object.assign(bar,{from,to,run:null})
   if(!next||calm()||Math.abs(from-to)<.1)continue
   bar.run=next.el.animate([{clipPath:clip(from)},{clipPath:clip(to)}],{duration,easing:out,pseudoElement:key==='a'?'::before':'::after'})
  }
 })
}
const selected=()=>stats.findIndex(b=>b.getAttribute('aria-pressed')==='true')
for(const row of rows.keys())for(const key of ['a','b'])rows[row][key].from=rows[row][key].to=panels[selected()][row]?.[key]??0
const arrival=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)return
 arrival.disconnect()
 // Only grow from zero when scrolling in. A jump straight to the chart keeps it still.
 if(entry.intersectionRatio>.35||rows.some(r=>r.a.run))return
 for(const row of rows)for(const key of ['a','b'])Object.assign(row[key],{from:0,to:0})
 drawBars(selected(),700)
})
arrival.observe($('.bench table'))
for(const b of stats)b.onclick=()=>{
 if(b.getAttribute('aria-pressed')==='true')return
 const index=Number(b.dataset.stat)
 press(stats,b)
 measures.forEach((el,n)=>el.inert=n!==index)
 drawBars(index,440)
 thud(1.04+index*.13,true);track('benchmark',{group:b.textContent})
}

document.addEventListener('motionchange',()=>{
 if(!calm())return
 fade?.cancel()
 if(wipe)release()
 glide?.finish()
 for(const row of rows)for(const key of ['a','b'])row[key].run?.finish()
})
})()
