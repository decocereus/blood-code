;(()=>{
const title=$('#title')
if(!title)return
const art=$('.art'),columns=29
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))

// The ragged ink filter is expensive to repaint. The dry and wet letters are filtered once each,
// and the liquid only moves the clip edge between them.
const words=[...title.children]
const dry=document.createElement('div'),flood=document.createElement('div'),ooze=document.createElement('div')
dry.className='dry';flood.className='flood';ooze.className='ooze'
for(const layer of [flood,ooze])layer.setAttribute('aria-hidden','true')
const tide=document.createElement('div')
flood.append(tide)
const pools=words.map((word,i)=>{
 const wet=document.createElement('span')
 wet.dataset.ink=word.textContent
 if(i)tide.append(' ')
 tide.append(wet)
 return {word,level:-.1,speed:0,lag:0,h:new Float32Array(columns),v:new Float32Array(columns)}
})
const drips=[[4,.135,.028,.09],[13,.08,.015,.03],[29,.19,.02,.18],[49,.12,.032,.12],[66,.19,.018,.05],[78,.135,.026,.19]].map(([x,h,w,wait])=>{
 const slot=document.createElement('i'),drop=document.createElement('b')
 slot.style.cssText='left:'+x+'%;--h:'+h+'em;--w:'+w+'em'
 slot.append(drop);ooze.append(slot)
 return {x,drop,wait,soak:0,out:0,speed:0}
})
const paper=document.createElement('div')
paper.append(...title.childNodes)
dry.append(paper)
title.append(dry,flood,ooze)
title.classList.add('liquid')

let bounds=[],stacked=true
function measure(){
 bounds=pools.map(({word:w})=>({x:w.offsetLeft,y:w.offsetTop,w:w.offsetWidth,h:w.offsetHeight}))
 stacked=bounds[1].y>bounds[0].y+bounds[0].h/2
 if(title.classList.contains('wetting'))draw()
}

let hover=false,pressed=false,until=0,raf=0,prev=0,clock=0,wasWet=false
// Critically damped, so a reversal carries the current speed through instead of restarting.
const chase=(gap,speed,rate,dt)=>speed+dt*rate*(rate*gap-2*speed)
function step(dt,wet){
 clock+=dt
 if(wet!==wasWet){
  wasWet=wet
  pools.forEach(p=>{p.lag=p===lead?0:.13})
 }
 for(const p of pools){
  p.lag=Math.max(0,p.lag-dt)
  const rising=p.lag?!wet:wet
  p.speed=chase((rising?1.12:-.1)-p.level,p.speed,rising?5.4:3.3,dt)
  p.level+=p.speed*dt
  const {h,v}=p
  for(let i=0;i<columns;i++){
   const lap=h[Math.max(0,i-1)]+h[Math.min(columns-1,i+1)]-2*h[i]
   v[i]+=dt*(2600*lap-34*h[i]-3.4*v[i])
  }
  for(let i=0;i<columns;i++)h[i]+=v[i]*dt
 }
 for(const d of drips){
  const p=pools[stacked||d.x>52?1:0],wetHere=p.level>.5
  d.soak=wetHere?d.soak+dt:0
  const out=wetHere&&wet&&d.soak>d.wait*2
  d.speed=chase((out?1:0)-d.out,d.speed,out?3.8:4.6,dt)
  d.out=clamp(d.out+d.speed*dt,0,1)
 }
}
// The waterline tears on the paper grain. The grain stays put while the liquid passes it.
const points=97,fract=n=>n-Math.floor(n)
const grain=pools.map((p,k)=>Array.from({length:points},(_,i)=>fract(Math.sin((i+1)*127.1+k*311.7)*43758.5)-.5))
const px=n=>n.toFixed(1)+'px'
function draw(){
 const wet=[],bare=[]
 pools.forEach((p,k)=>{
  const {x,y,w,h}=bounds[k],pad=8,rough=clamp(h*.024,2,5)
  const stir=Math.min(.05,Math.abs(p.speed)*.026)
  const surface=[]
  const last=clamp(Math.round(w/5),24,points-1)
  for(let i=0;i<=last;i++){
   const u=i/last,at=u*(columns-1),c=Math.min(columns-2,Math.floor(at)),f=at-c,mix=f*f*(3-2*f)
   const ripple=stir*(Math.sin(u*10+clock*6+k*2)+.6*Math.sin(u*19-clock*8.5))
   const wave=clamp(p.h[c]*(1-mix)+p.h[c+1]*mix,-.14,.14)
   surface.push([x-pad+u*(w+2*pad),y+h*(1-p.level-ripple-wave)+grain[k][i]*rough])
  }
  // Both pools share one outline. The fixed anchor between them has no area.
  const ring=(edge,shift)=>[[x-pad,edge],...surface.map(([a,b])=>[a,clamp(b+shift,y-pad,y+h+pad)]),[x+w+pad,edge],[x-pad,edge]]
  wet.push(...ring(y+h+pad,0));bare.push(...ring(y-pad,.6))
  const a=bounds[0];wet.push([a.x-pad,a.y+a.h+pad]);bare.push([a.x-pad,a.y-pad])
 })
 const path=r=>'polygon('+r.map(([a,b])=>px(a)+' '+px(b)).join()+')'
 flood.style.clipPath=path(wet);dry.style.clipPath=path(bare)
 for(const d of drips)d.drop.style.transform='translateY('+((d.out-1)*115).toFixed(2)+'%)'
}
function dryOut(){
 cancelAnimationFrame(raf);raf=prev=until=0
 hover=pressed=wasWet=false
 for(const p of pools){p.level=-.1;p.speed=p.lag=0;p.h.fill(0);p.v.fill(0)}
 for(const d of drips)d.out=d.speed=d.soak=0
 title.classList.remove('wetting')
 dry.style.clipPath=flood.style.clipPath=''
}
function loop(now){
 raf=0
 const dt=clamp(prev?(now-prev)/1000:1/60,.001,.05),n=Math.ceil(dt*120-.01)
 prev=now
 const wet=hover||pressed||now<until
 for(let i=0;i<n;i++)step(dt/n,wet)
 const goal=wet?1.12:-.1
 const calmed=pools.every(p=>!p.lag&&Math.abs(goal-p.level)<.03&&Math.abs(p.speed)<.05&&p.h.every(v=>Math.abs(v)<.004))
 const hung=drips.every(d=>Math.abs(d.speed)<.01&&(wet?d.out>.98:d.out<.01))
 if(calmed&&hung&&!wet){dryOut();return}
 draw()
 // Full and still: nothing to paint until something moves again.
 if(calmed&&hung&&wet&&(hover||pressed)){prev=0;return}
 raf=requestAnimationFrame(loop)
}
let lead=pools[0]
function run(){
 if(calm())return
 if(!title.classList.contains('wetting')){
  measure()
  title.classList.add('wetting')
 }
 if(!raf)raf=requestAnimationFrame(loop)
}
function wet(ms){
 until=Math.max(until,performance.now()+ms)
 run()
}
// A soft bump, or a tilt when `side` is set, pushed into the liquid under the pointer.
function stir(e,lift,side=0){
 for(const p of pools){
  const r=p.word.getBoundingClientRect()
  if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left-20||e.clientX>r.right+20)continue
  const at=(e.clientX-r.left)/r.width*(columns-1)
  for(let i=0;i<columns;i++){
   const d=(i-at)/2.6,g=Math.exp(-d*d)
   p.v[i]=clamp(p.v[i]+g*(lift+side*d),-2.4,2.4)
  }
  return p
 }
}
title.addEventListener('pointerenter',e=>{
 if(e.pointerType==='touch'||calm())return
 lead=stir(e,1.5)||pools[0]
 hover=true;wet(700)
})
title.addEventListener('pointermove',e=>{
 if(!hover||!e.movementX)return
 stir(e,0,clamp(e.movementX*.035,-.7,.7));run()
})
title.addEventListener('pointerleave',()=>{if(hover){hover=false;run()}})
$('.menu .drop').addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){lead=pools[0];wet(900)}})

// Mouse and pen press at once. A finger has to stay or tap, so scrolling past stays silent.
function press(target,start,end){
 let timer=0,down=false,active=false
 const begin=e=>{clearTimeout(timer);timer=0;active=true;start(e)}
 const finish=e=>{
  clearTimeout(timer);timer=0;down=false
  if(active){active=false;end(e)}
 }
 target.addEventListener('pointerdown',e=>{
  if(e.button||!e.isPrimary)return
  down=true
  if(e.pointerType==='touch')timer=setTimeout(begin,110,e)
  else begin(e)
 })
 target.addEventListener('pointerup',e=>{
  if(!down)return
  if(!active)begin(e)
  finish(e)
 })
 for(const type of ['pointercancel','pointerleave','lostpointercapture'])target.addEventListener(type,finish)
 addEventListener('blur',finish)
}
press(title,e=>{
 if(calm())return
 lead=stir(e,1.8)||pools[0]
 pressed=true;wet(900)
},()=>{pressed=false;if(raf||title.classList.contains('wetting'))run()})
let silent=false
press(art,()=>{
 // Browsers keep audio locked until a finger lifts for the first time.
 silent=!!navigator.userActivation&&!navigator.userActivation.hasBeenActive
 if(!silent)effect(.83,true)
 track('disturb_organism')
 if(calm())return
 lead=pools[0];pressed=true;wet(900)
},()=>{
 if(silent){silent=false;effect(.83,true)}
 pressed=false;if(title.classList.contains('wetting'))run()
})
document.addEventListener('motionchange',()=>{if(calm())dryOut()})
new ResizeObserver(measure).observe(title)
})()
