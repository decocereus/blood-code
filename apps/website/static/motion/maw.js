// Each half of the engraving is drawn in local coordinates, from temple to nose.
// The moving plates share the footer's coordinate system and never change its box.
;(()=>{
 const stage=document.querySelector('.maw')
 if(!stage)return
 const face=stage.querySelector('.face'),drop=stage.querySelector('.swarm')
 const links=[...stage.querySelectorAll('.bite a')]
 const mobile=matchMedia('(max-width:700px)')
 const red='#ef2139', ink='#090808', bone='#f6ecd7',wine='#83091b'
 const path=(d,fill=ink)=>'<path d="'+d+'" fill="'+fill+'"/>'
 const group=(s,t='',c='')=>'<g class="'+c+'" transform="'+t+'">'+s+'</g>'
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const mirror=(s,w)=>s+group(s,'translate('+w+' 0) scale(-1 1)')
 const line=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
 let seed
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const round=x=>Math.round(x*10)/10
 const points=(...args)=>args.map(round).join(' ')
 function spikes(n,fn){
  let d=''
  for(let i=0;i<n;i++)d+='M'+points(...fn(i/n,i))+'Z'
  return d
 }
 function eye(){
  const socket='M-193 -84 C-99 -53 -15 -88 152 39 C96 66 28 77 -49 40 Q-137 0 -193 -84Z'
  let iris=circle(0,0,66,ink)+circle(0,0,60,red)
  iris+=path(spikes(68,(_,i)=>{
   const a=i*Math.PI/34,r=33+rand()*21
   return [60*Math.cos(a),60*Math.sin(a),r*Math.cos(a+.04),r*Math.sin(a+.04),61*Math.cos(a+.07),61*Math.sin(a+.07)]
  }))
  iris+=path('M0 -54 Q46 0 0 56 Q-46 0 0 -54Z')+circle(-16,-13,9,bone)+circle(21,18,3,bone)
  const sclera=path(socket,bone)+path(spikes(34,t=>{
   const x=-189+t*132,y=-81+t*112-22*Math.sin(t*Math.PI)
   return [x,y,x+16+rand()*28,y-15-rand()*18,x+9,y+7]
  }))
  const pupil=group(iris,'','pupil')
  const lids=path('M-188 -91 Q-72 -66 33 -38 L152 22 Q61 -34 9 -48 Q-81 -86 -188 -91Z',red)
    +path('M-144 -3 Q-18 105 126 55 Q-8 120 -144 -3Z',wine)
    +path('M-134 26 Q-28 110 115 70 Q-8 129 -134 26Z',red)
    +path(spikes(18,t=>{
     const x=-160+129*t,y=-86+24*t
     return [x,y,x-33-rand()*55,y-25-rand()*54,x+6,y+1]
    }),wine)
    +path('M-286 -122 Q-142 -102 -40 -87 Q-144 -108 -286 -122Z',red)
  return lids+'<g class="lid"><g clip-path="url(#maw-socket)">'+sclera+pupil+'</g></g>'
 }
 function tooth(x,y,w,h,lean,dir){
  // A curved inward cutting edge, with a cast shadow and engraved grooves at the root.
  const tip=lean*w
  const outline='M0 0 Q'+points(w*.17,h*.43,tip,h)+' Q'+points(w*.78,h*.51,w,-2)+' Q'+points(w*.42,-.17*h,0,0)+'Z'
  let s=path(outline,bone)
  s+=path('M0 0 Q'+points(w*.14,h*.37,tip,h)+' Q'+points(w*.37,h*.33,0,0),wine)
  s+=path(spikes(12,t=>{
   const length=.1+rand()*.25+.09*Math.cos(t*6)
   return [w*t,-.12*h,w*(t*(1-length)+tip/w*length),h*length,w*(t+.058),-.12*h]
  }))
  if(h>90)s+=path('M'+points(w*.88,5)+' Q'+points(w*.79,h*.54,tip,h*.945)+' Q'+points(w*.95,h*.49,w*.88,5),ink)
  return group(s,'translate('+points(x,y)+') scale(1 '+dir+')')
 }
 function jaw(w,h,top,small){
  const n=small?7:14,dir=top?1:-1
  const baseline=top?(small?177:225):(small?721:555)
  const r=small?56:90,dx=(w*.5-r)/n
  const y=x=>baseline-dir*(small?32:55)*Math.pow((x-w*.5)/(w*.5),2)
  let ridge='M'+points(-35,y(0)-dir*12)
  for(let i=0;i<=35;i++)ridge+=' L'+points(i*w/68,y(i*w/68)-dir*(9+rand()*7))
  let result=line(ridge,wine,19)+line(ridge,red,4)
  let teeth=''
  for(let i=0;i<n;i++){
   const x=r+i*dx,wide=dx*(.75+rand()*.26),fang=i===0||i===(small?2:3)
   const size=fang?(small?(i?104:159):(i?128:193)):(small?43+rand()*35:38+rand()*37)
   const len=size*(top?1:.89)
   const rot=(i===0?-13:-6+rand()*9)*dir
   teeth+=group(tooth(0,0,wide,len,.37+rand()*.4,dir),'translate('+points(x,y(x))+') rotate('+rot+')')
   const gum=path('M'+points(x-3,y(x)-dir*14,x+dx*.57,y(x)+dir*7,x+dx+3,y(x)-dir*17)+'Z',red)
   result+=gum
  }
  return group(mirror(result+teeth,w),'',top?'jaw jaw-top':'jaw jaw-base')
 }
 function build(){
  seed=3899
  const small=mobile.matches,w=small?600:1440,h=small?814:676
  const eh=small?102:117,scale=small ? .567 : 1.09,ex=w*.286
  const boundary=small?40:78
  let cheek=path('M0 0H'+w/2+'V'+h+'H0Z',red)
  cheek+=path('M0 0H'+w/2+'V'+h+'L0 '+h+'Q'+points(boundary*2,h*.58,0,0))
  cheek+=path(spikes(59,t=>{
   const y=t*h,x=boundary*Math.sin(Math.PI*t)*.8
   return [-2,y,x+rand()*boundary*1.6,y+(y-h*.56)*(.12+rand()*.35),-2,y+5+rand()*22]
  }),ink)
  cheek+=path(spikes(45,t=>{
   const y=t*h,x=boundary*Math.sin(Math.PI*t)
   return [0,y-2,x*(.35+rand()*.88),y+(y-h*.56)*(.1+rand()*.17),0,y+rand()*7]
  }),red)
  cheek+=path(spikes(38,t=>{
   const x=t*w*.46
   return [x,0,x*.6+rand()*55,rand()*54*(1-t),x+1+rand()*14,0]
  }),wine)
  cheek+=path(spikes(65,t=>{
   const x=t*w*.5
   return [x,h,x*.83+rand()*18,h-rand()*60-24,x+rand()*13+3,h]
  }),wine)
  const corners=small?'M13 189 Q87 383 24 714 Q118 490 13 189Z':'M17 160 Q132 370 35 636 Q171 433 17 160Z'
  cheek+=path(corners,wine)
  const sockets=mirror(group(eye(),'translate('+points(ex,eh)+') scale('+scale+')'),w)
  const jawline=jaw(w,h,true,small)+jaw(w,h,false,small)
  face.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><defs><clipPath id="maw-socket">'+path('M-193 -84 C-99 -53 -15 -88 152 39 C96 66 28 77 -49 40 Q-137 0 -193 -84Z')+'</clipPath></defs>'+mirror(cheek,w)+sockets+jawline+'</svg>'
 }
 let pupils,lids,upper,lower,ready=false,visible=false,raf=0,last=0,time=0
 let blinkAt=2.2,blink=0,cycle=-1,down=false
 let pointer=null,focus=null
 const spring=v=>({x:v,v:0})
 const gape=spring(0),squeeze=spring(0)
 const eyes=[0,1].map(()=>({x:spring(5),y:spring(4)}))
 function track(s,goal,dt,k,d){
  s.v+=(k*(goal-s.x)-d*s.v)*dt
  s.x+=s.v*dt
 }
 function compose(){
  build()
  pupils=face.querySelectorAll('.pupil')
  lids=face.querySelectorAll('.lid')
  upper=face.querySelector('.jaw-top')
  lower=face.querySelector('.jaw-base')
  ready=true
  draw()
 }
 function draw(){
  if(!ready)return
  for(let i=0;i<2;i++){
   const e=eyes[i],scale=1+squeeze.x*.28
   pupils[i].setAttribute('transform','translate('+points(e.x.x,e.y.x)+') scale('+scale+')')
   lids[i].setAttribute('transform','scale(1 '+Math.max(.025,1-blink-squeeze.x*.21)+')')
  }
  upper.setAttribute('transform','translate(0 '+round(gape.x)+')')
  lower.setAttribute('transform','translate(0 '+round(-gape.x*1.28)+')')
 }
 function step(dt){
  time+=dt
  const target=focus||pointer,small=mobile.matches
  if(cycle>=0){cycle+=dt;if(cycle>1.35)cycle=-1}
  const bite=cycle>=0&&cycle<.14
  const snarl=cycle>=.14&&cycle<.89
  if(time>=blinkAt){
   const t=time-blinkAt
   blink=t<.08?t/.08:Math.max(0,1-(t-.08)/.134)
   if(t>.215)blinkAt=time+3.1+rand()*3.2
  }
  for(let i=0;i<2;i++){
   const e=eyes[i],d=i?-1:1
   const x=target?.x??(.5+.18*Math.sin(time*1.1))
   const y=target?.y??(.31+.11*Math.cos(time*1.8))
   const gazeX=(x-(i ? .714 : .286))*d,gazeY=y-(small ? .125 : .173)
   const dx=Math.tanh(gazeX*3.85)*51
   const dy=Math.tanh(gazeY*2.65)*17+dx*.215
   track(e.x,bite?32:dx,dt,255,26)
   track(e.y,bite?-3:dy,dt,255,26)
  }
  const expand=target?-5:0
  const aim=bite?23:snarl?-14:down?9:expand+2.8*Math.sin(time*2.12)
  track(gape,aim,dt,bite?420:182,bite?24:18)
  track(squeeze,(bite||down)?1:snarl ? .7 : target ? .16 : 0,dt,185,18)
 }
 function frame(t){
  raf=0
  if(!visible||document.hidden||calm()){last=0;return}
  const dt=last?Math.min(.05,(t-last)/1000):1/60
  last=t
  const n=Math.max(1,Math.ceil(dt*120))
  for(let i=0;i<n;i++)step(dt/n)
  draw()
  start()
 }
 function start(){
  if(!raf&&visible&&!document.hidden&&!calm())raf=requestAnimationFrame(frame)
 }
 function enter(e){
  const r=stage.getBoundingClientRect()
  pointer={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}
  if(e.pointerType==='mouse')focus=null
 }
 function clear(){pointer=null;down=false}
 stage.addEventListener('pointermove',enter)
 stage.addEventListener('pointerdown',e=>{enter(e);down=true})
 stage.addEventListener('pointerleave',clear)
 stage.addEventListener('pointercancel',clear)
 stage.addEventListener('pointerup',e=>{down=false;if(e.pointerType!=='mouse')clear()})
 for(const el of [drop,...links]){
  el.addEventListener('focus',()=>{
   if(!el.matches(':focus-visible'))return
   const r=stage.getBoundingClientRect(),b=el.getBoundingClientRect()
   focus={x:(b.left+b.width/2-r.left)/r.width,y:(b.top+b.height/2-r.top)/r.height}
  })
  el.addEventListener('blur',()=>focus=null)
 }
 drop.addEventListener('click',()=>{
  if(calm())return
  cycle=0
  blink=0
  blinkAt=time+1.8
  start()
 })
 new IntersectionObserver(entries=>{
  visible=entries.at(-1).isIntersecting
  if(visible&&!ready)compose()
  if(!visible){last=0;clear()}
  start()
 },{rootMargin:'96px'}).observe(stage)
 mobile.addEventListener('change',()=>{if(ready)compose()})
 document.addEventListener('motionchange',()=>{
  if(reduced.matches){
   for(const e of eyes)for(const s of [e.x,e.y]){s.x=5;s.v=0}
   cycle=-1;gape.x=gape.v=squeeze.x=squeeze.v=blink=0;draw()
  }
  start()
 })
 document.addEventListener('visibilitychange',start)
})()
