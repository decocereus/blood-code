;(()=>{
// Secondary canvases: the vessels and the footer drop.
// Every displacement is a spring that keeps its velocity, so any input can interrupt any motion.
const TAU=2*Math.PI,STEP=1/120
const clamp=(v,a,b)=>v<a?a:v>b?b:v
const near=(rate,dt)=>1-Math.exp(-rate*dt)
function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}

// A scene provides size(w,h), press(x,y), step(dt,t,pointer), draw(t,pointer) and settle(clicked).
// toggle(clicked) is for a scene whose press also changes shape while motion is off.
// Coordinates are CSS pixels, independent of backing resolution.
function moving(el,scene){
 if(!el)return
 const canvas=el.querySelector('canvas'),g=canvas.getContext('2d')
 let w=0,h=0,ratio=0,visible=false,raf=0,prev=0,t=.9
 const raw={x:0,y:0,active:false,press:false,handoff:false}
 // `on` and `down` are eased influence. Position follows the hand and coasts after it leaves.
 const p={x:0,y:0,vx:0,vy:0,on:0,down:0}
 const s=scene(g)
 function locate(e){
  const b=el.getBoundingClientRect()
  raw.x=e.clientX-b.left;raw.y=e.clientY-b.top
 }
 function enter(e){
  locate(e)
  if(!raw.active&&Math.hypot(raw.x-p.x,raw.y-p.y)>120)raw.handoff=true
  raw.active=true
 }
 function leave(){raw.active=raw.press=false}
 function follow(dt){
  // Re-entering far away releases the old spot before the new one takes hold.
  if(raw.handoff&&p.on<.04){p.x=raw.x;p.y=raw.y;p.vx=p.vy=0;raw.handoff=false}
  const held=raw.active&&!raw.handoff
  if(held){
   p.vx+=((raw.x-p.x)*420-p.vx*38)*dt;p.vy+=((raw.y-p.y)*420-p.vy*38)*dt
  }else{
   const drag=Math.exp(-5*dt);p.vx*=drag;p.vy*=drag
  }
  p.x+=p.vx*dt;p.y+=p.vy*dt
  p.on+=(held-p.on)*near(held?10:raw.handoff?26:5.5,dt)
  p.down+=((held&&raw.press)-p.down)*near(raw.press?20:12,dt)
 }
 function paint(){g.clearRect(0,0,w,h);s.draw(t,p);g.globalAlpha=1}
 function resize(){
  const W=el.clientWidth,H=el.clientHeight,k=Math.min(2,devicePixelRatio,2000/Math.max(1,W))
  if(!W||!H||(W===w&&H===h&&k===ratio))return
  w=W;h=H;ratio=k
  canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);g.setTransform(k,0,0,k,0,0)
  s.size(w,h)
  // Resizing clears the bitmap, so repaint before the browser presents it.
  paint();nudge()
 }
 function loop(now){
  raf=0
  if(!visible||document.hidden||!w||calm()){prev=0;return}
  const dt=prev?Math.min(.05,(now-prev)/1000):1/60
  prev=now
  const n=Math.ceil(dt/STEP-.01)
  for(let i=0;i<n;i++){t+=dt/n;follow(dt/n);s.step(dt/n,t,p)}
  paint();nudge()
 }
 function nudge(){if(!raf)raf=requestAnimationFrame(loop)}
 el.addEventListener('pointerenter',enter)
 el.addEventListener('pointermove',enter)
 el.addEventListener('pointerdown',e=>{enter(e);raw.press=true})
 el.addEventListener('pointerleave',leave)
 el.addEventListener('pointercancel',leave)
 window.addEventListener('pointerup',e=>{raw.press=false;if(e.pointerType!=='mouse')raw.active=false})
 el.addEventListener('click',e=>{
  // Enter, Space and assistive clicks have no position of their own.
  if(e.detail===0){raw.x=w*.73;raw.y=h*.5}
  else locate(e)
  effect(.68,true)
  if(calm()){const on=el.classList.toggle('clicked');s.toggle?.(on);paint()}
  else{s.press(raw.x,raw.y);nudge()}
 })
 new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;nudge()}).observe(el)
 new ResizeObserver(resize).observe(el)
 document.addEventListener('visibilitychange',nudge)
 document.addEventListener('motionchange',()=>{
  // Pause holds the current frame. Reduced motion shows a composed still.
  if(!calm())el.classList.remove('clicked')
  else if(reduced.matches&&w){
   raw.active=raw.press=raw.handoff=false;p.on=p.down=p.vx=p.vy=0
   s.settle(el.classList.contains('clicked'));paint()
  }
  nudge()
 })
}

// Vessels. Branches share nodes, so every fork stays joined while its strands spring independently.
moving($('.vessel'),g=>{
 const rand=random(27),X=[1.055],Y=[.435],D=[0],up=[0],edge=[0],give=[0],limbs=[]
 function grow(x,y,theta,len,r,level,parent){
  const line=[parent],bend=(rand()-.5)*1.72
  for(let j=1;j<=10;j++){
   const a=theta+bend*j/10+(rand()-.5)*.42
   x+=Math.cos(a)*len/10;y+=Math.sin(a)*len/10
   up.push(line[j-1]);edge.push(len/10);D.push(D[line[j-1]]+len/10);give.push(1-level/5)
   line.push(X.push(x)-1);Y.push(y)
  }
  limbs.push({line,r,at:rand()})
  if(level===0)return
  for(const sign of [-1,1]){
   const k=sign===1?10:6+Math.floor(rand()*4)
   grow(X[line[k]],Y[line[k]],theta+bend+sign*(.21+rand()*.65),len*(.62+rand()*.2),r*(.52+rand()*.24),level-1,line[k])
  }
 }
 for(let i=0;i<6;i++)grow(X[0],Y[0],Math.PI+(i-2.5)*.41,.36+rand()*.19,3+rand()*6,5,0)
 const N=X.length,make=()=>new Float32Array(N)
 const hx=make(),hy=make(),ox=make(),oy=make(),vx=make(),vy=make(),x=make(),y=make(),pressure=make(),light=make()
 const thick=limbs.filter(l=>l.r>1.45),fine=limbs.filter(l=>l.r<=1.45).sort((a,b)=>a.r-b.r),groups=[]
 for(let i=0;i<fine.length;i+=Math.ceil(fine.length/7)){
  const set=fine.slice(i,i+Math.ceil(fine.length/7))
  groups.push({set,r:set.reduce((n,l)=>n+l.r,0)/set.length})
 }
 const pool=Array.from({length:6},make),waves=[]
 let w,h,span,body,shine,bead
 const bump=q=>q>-1&&q<1?(1-q*q)**2:0
 function ramp(rgb){
  const c=g.createLinearGradient(0,0,w,0)
  c.addColorStop(0,`rgba(${rgb},.03)`);c.addColorStop(.22,`rgba(${rgb},.03)`);c.addColorStop(.88,`rgba(${rgb},1)`)
  return c
 }
 function trace(path,line,side=0){
  const px=j=>x[line[j]]+(side?nx[j]*side:0),py=j=>y[line[j]]+(side?ny[j]*side:0)
  path.moveTo(px(0),py(0))
  for(let j=1;j<10;j++)path.quadraticCurveTo(px(j),py(j),(px(j)+px(j+1))/2,(py(j)+py(j+1))/2)
  path.lineTo(px(10),py(10))
 }
 const nx=new Float32Array(11),ny=new Float32Array(11),full=new Float32Array(11).fill(1),lit=new Float32Array(11)
 // A closed ribbon with its own width at every node.
 function ribbon(path,line,scale){
  const px=(j,s)=>x[line[j]]+nx[j]*scale[j]*s,py=(j,s)=>y[line[j]]+ny[j]*scale[j]*s
  path.moveTo(px(0,1),py(0,1))
  for(let j=1;j<10;j++)path.quadraticCurveTo(px(j,1),py(j,1),(px(j,1)+px(j+1,1))/2,(py(j,1)+py(j+1,1))/2)
  path.lineTo(px(10,1),py(10,1));path.lineTo(px(10,-1),py(10,-1))
  for(let j=9;j>0;j--)path.quadraticCurveTo(px(j,-1),py(j,-1),(px(j,-1)+px(j-1,-1))/2,(py(j,-1)+py(j-1,-1))/2)
  path.lineTo(px(0,-1),py(0,-1));path.closePath()
 }
 return {
  size(W,H){
   w=W;h=H;span=Math.min(w,h*1.68)
   for(let i=0;i<N;i++){hx[i]=w+(X[i]-1)*span;hy[i]=Y[i]*h}
   body=ramp('230,27,52');shine=ramp('255,82,103');bead=ramp('255,96,112')
   for(let i=0;i<N;i++){x[i]=hx[i]+ox[i];y[i]=hy[i]+oy[i]}
  },
  press(px,py){
   let from=0,best=1/0
   for(let i=1;i<N;i++){
    const d=Math.hypot(x[i]-px,y[i]-py)*(1+give[i]*.6)
    if(d<best){best=d;from=i}
   }
   // Blood distance from the pressed vessel: walk to the heart, then out through every branch.
   const dist=waves.length<pool.length?pool.find(a=>!waves.some(v=>v.dist===a)):waves.shift().dist
   dist.fill(-1);dist[from]=0
   for(let i=from;i;i=up[i])dist[up[i]]=dist[i]+edge[i]
   for(let i=1;i<N;i++)if(dist[i]<0)dist[i]=dist[up[i]]+edge[i]
   waves.push({x:px,y:py,age:0,dist})
  },
  step(dt,t,p){
   for(const v of waves)v.age+=dt
   while(waves.length&&waves[0].age>2.6)waves.shift()
   const s=p.on*(1-2.3*p.down)*.5,dragX=clamp(p.vx,-1500,1500)*.034*p.on,dragY=clamp(p.vy,-1500,1500)*.034*p.on
   const live=waves.map(v=>({x:v.x,y:v.y,r:v.age*760,push:34*Math.exp(-v.age*1.7)*Math.min(1,v.age*14)}))
   for(let i=1;i<N;i++){
    const dx=x[i]-p.x,dy=y[i]-p.y,fall=1/(1+(dx*dx+dy*dy)/14900)
    let tx=(dx*s+dragX)*fall,ty=(dy*s+dragY)*fall
    for(const v of live){
     const ax=hx[i]-v.x,ay=hy[i]-v.y,d=Math.sqrt(ax*ax+ay*ay)+1,b=bump((d-v.r)/120)*v.push
     tx+=ax/d*b;ty+=ay/d*b
    }
    // Trunks answer first. Capillaries are looser and trail behind them.
    const k=170-give[i]*80,c=15-give[i]*6.5
    vx[i]+=((tx-ox[i])*k-vx[i]*c)*dt;vy[i]+=((ty-oy[i])*k-vy[i]*c)*dt
    ox[i]+=vx[i]*dt;oy[i]+=vy[i]*dt
   }
   for(const l of limbs)l.at=(l.at+dt*(.34+pressure[l.line[5]]*.9))%1
  },
  settle(){for(const a of [ox,oy,vx,vy])a.fill(0);waves.length=0},
  draw(t,p){
   for(let i=0;i<N;i++){
    x[i]=hx[i]+ox[i]+Math.sin(t*1.47+hy[i]*.017+D[i]*4)*5
    y[i]=hy[i]+oy[i]+Math.sin(t*1.68+hx[i]*.018+D[i]*7)*7
    let f=0
    for(const v of waves){
     // The front crosses open tissue quickly; the pulse inside the vessels follows its branches.
     const d=Math.hypot(x[i]-v.x,y[i]-v.y),start=Math.min(1,v.age*16)
     f+=start*(bump((v.dist[i]-v.age*.92)/.17)*Math.exp(-v.age*.95)*1.2+bump((d-v.age*760)/110)*Math.exp(-v.age*2.6)*.85)
    }
    f=Math.min(1.25,f)
    // Two-part heartbeat, leaving the heart and thinning out towards the capillaries.
    const beat=(t*.64-D[i]*.82)%1,at=beat<0?beat+1:beat
    const heart=(bump((at-.12)/.12)+.5*bump((at-.34)/.1))*Math.exp(-D[i]*.8),away=x[i]/w
    pressure[i]=f+heart
    // Keep the light low behind the copy.
    light[i]=Math.min(1,f*(.3+.7*clamp((away-.2)*2.2,0,1))+heart*.6*clamp((away-.22)*1.5,0,1))
   }
   g.lineCap='round';g.lineJoin='round'
   const near=new Path2D(),glow=p.on>.01
   const close=line=>Math.abs(x[line[5]]-p.x)<260&&Math.abs(y[line[5]]-p.y)<260
   for(const {set,r} of groups){
    const path=new Path2D()
    for(const l of set){trace(path,l.line);if(glow&&close(l.line))trace(near,l.line)}
    g.strokeStyle=body;g.globalAlpha=.42;g.lineWidth=Math.max(.5,r*span/740);g.stroke(path)
    g.strokeStyle=shine;g.globalAlpha=.4;g.lineWidth=.82;g.stroke(path)
   }
   const lumen=new Path2D(),flush=new Path2D(),walls=new Path2D(),core=new Path2D()
   for(const l of thick){
    const {line,r}=l
    for(let j=0;j<=10;j++){
     const a=line[Math.max(0,j-1)],b=line[Math.min(10,j+1)],dx=x[b]-x[a],dy=y[b]-y[a],len=Math.hypot(dx,dy)||1
     const half=Math.max(.35,r*span/1480*(1.16-j*.03)*(1+pressure[line[j]]*.85))
     nx[j]=-dy/len*half;ny[j]=dx/len*half
    }
    trace(walls,line,1.5);trace(walls,line,-1.5);trace(core,line)
    ribbon(lumen,line,full)
    let bright=0
    for(let j=0;j<=10;j++){lit[j]=light[line[j]]**.7;bright=Math.max(bright,lit[j])}
    if(bright>.06)ribbon(flush,line,lit)
    if(glow&&close(line))trace(near,line)
   }
   g.fillStyle=body;g.globalAlpha=.5;g.fill(lumen)
   g.strokeStyle=body;g.globalAlpha=.55;g.lineWidth=.6;g.stroke(walls)
   g.strokeStyle=shine;g.globalAlpha=.55;g.lineWidth=.82;g.stroke(core)
   if(glow){
    const c=g.createRadialGradient(p.x,p.y,0,p.x,p.y,230)
    c.addColorStop(0,'rgba(255,82,103,.6)');c.addColorStop(1,'rgba(255,82,103,0)')
    g.strokeStyle=c;g.globalAlpha=p.on;g.lineWidth=1.1;g.stroke(near)
   }
   // Pressure fills a trunk from its centre. Capillaries take it in graded strengths.
   g.fillStyle='#ff5064';g.globalAlpha=.68;g.fill(flush)
   const hot=Array.from({length:7},()=>new Path2D())
   for(const {set} of groups)for(const {line} of set)for(let j=1;j<10;j++){
    const i=line[j],q=light[i]
    if(q<.05)continue
    const a=line[j-1],b=line[j+1],path=hot[Math.min(6,Math.floor(q*7))]
    path.moveTo((x[a]+x[i])/2,(y[a]+y[i])/2);path.quadraticCurveTo(x[i],y[i],(x[i]+x[b])/2,(y[i]+y[b])/2)
   }
   g.strokeStyle='#ff6574';g.lineCap='butt'
   for(let i=0;i<7;i++){g.globalAlpha=(i+.6)/7*.95;g.lineWidth=.85+i*.17;g.stroke(hot[i])}
   // Cells ease in at each fork and out before the next one.
   const cells=new Path2D()
   g.fillStyle=bead;g.globalAlpha=.85
   for(const {line,r,at} of limbs){
    const fade=Math.min(1,at*7,(1-at)*7),tail=r>1.3?7:0
    for(let j=tail;j>=0;j--){
     const q=at*10-j*.14
     if(q<0)continue
     const m=Math.min(9,Math.floor(q)),a=line[m],b=line[m+1],cx=x[a]+(x[b]-x[a])*(q-m),cy=y[a]+(y[b]-y[a])*(q-m)
     if(j){const d=(1.8-j*.17)*fade;g.fillRect(cx-d/2,cy-d/2,d,d);continue}
     const d=Math.min(4,.95+r*.31)*fade
     cells.moveTo(cx+d,cy);cells.arc(cx,cy,d,0,TAU)
    }
   }
   g.fill(cells)
  }
 }
})

// Footer drop. A press tears through it from the point of contact; each particle changes shape
// as the front reaches it, flies free for a moment, then the brackets pull it in.
moving($('.swarm'),g=>{
 const rand=random(194),N=3600,make=()=>new Float32Array(N),dots=[]
 for(let i=0;i<N;i++){
  const y=rand(),v=rand()*2-1,side=i%2===0?1:-1
  const r=y<.63?y*.49:.309*Math.sqrt(1-((y-.63)/.37)**2)
  const phase=rand()*TAU
  dots.push({x:r*v,y:y-.5,bx:side*(.18+.29*(1-Math.abs(y*2-1))+rand()*.035),by:(y-.5)*.67,
   phase,size:.43+rand()**3*1.46,edge:Math.abs(v),speed:rand()})
 }
 // Sorted into ink densities so each one is set once per frame.
 dots.sort((a,b)=>a.edge-b.edge)
 const BANDS=6,x=make(),y=make(),vx=make(),vy=make(),grip=make().fill(1),form=new Uint8Array(N),seen=new Uint32Array(N)
 let w,h,k,cx,cy,open=false,since=0,count=0,waves=[]
 function tear(at,to,force){waves.push({...at,to,force,id:++count,r:0});open=!!to;since=0}
 const beat=(t,y)=>Math.pow(Math.max(0,Math.sin(t*5.2-y*3)),8)
 function home(i,t,out){
  const d=dots[i]
  if(form[i]){
   out.x=d.bx+.006*Math.sin(t*1.9+d.by*7);out.y=d.by+.006*Math.cos(t*1.6+d.phase)
  }else{
   // The surface rolls as one body, with a little loose grain on top.
   const roll=Math.sin(t*1.5-d.y*5.2)*.011*(d.y+.62)
   out.x=d.x*(1+beat(t,d.y)*.09)+roll+.005*Math.sin(t*2+d.phase)
   out.y=d.y+.009*Math.sin(t*1.15+d.x*6)+.005*Math.cos(t*1.7+d.phase)
  }
 }
 const to={x:0,y:0}
 return {
  size(W,H){
   const first=!w
   w=W;h=H;k=Math.min(h*.81,w*.84);cx=w/2;cy=h/2
   if(first)this.settle(false)
  },
  press(px,py){tear({x:(px-cx)/k,y:(py-cy)/k},open?0:1,1)},
  step(dt,t,p){
   since+=dt
   if(open&&since>2.15)tear({x:0,y:0},0,-.42)
   for(const v of waves)v.r+=dt*4.6
   const mx=(p.x-cx)/k,my=(p.y-cy)/k,R=1400/(k*k),stirX=clamp(p.vx/k,-5,5),stirY=clamp(p.vy/k,-5,5)
   for(let i=0;i<N;i++){
    const d=dots[i]
    for(const v of waves){
     if(seen[i]>=v.id)continue
     const ax=x[i]-v.x,ay=y[i]-v.y,dist=Math.sqrt(ax*ax+ay*ay)
     if(dist>v.r)continue
     seen[i]=v.id;form[i]=v.to;grip[i]=.06
     // Splatter: mostly away from the finger, with a turbulent share per particle.
     const f=v.force*(1.5+d.speed*3.1),s=1/(dist+.12)
     vx[i]+=(ax*s*.62+Math.cos(d.phase)*.62)*f;vy[i]+=(ay*s*.62+Math.sin(d.phase)*.62)*f
    }
    home(i,t,to)
    if(p.on>.004){
     const u=x[i]-mx,v=y[i]-my,fall=p.on/(1+(u*u+v*v)/R)*(form[i]?.4:1),push=(1.5-2.5*p.down)*fall
     to.x+=u*push;to.y+=v*push
     vx[i]+=stirX*fall*5*dt;vy[i]+=stirY*fall*5*dt
    }
    if(grip[i]<1)grip[i]=Math.min(1,grip[i]+dt*(2.1+d.speed*1.1))
    // The lighter plate is looser, so it slips out of register whenever the ink moves.
    const G=grip[i]*grip[i],K=(d.edge>.85?120:190)*G,C=(d.edge>.85?14:19)*(.24+.76*G)
    vx[i]+=((to.x-x[i])*K-vx[i]*C)*dt;vy[i]+=((to.y-y[i])*K-vy[i]*C)*dt
    x[i]+=vx[i]*dt;y[i]+=vy[i]*dt
   }
   waves=waves.filter(v=>v.r<4)
  },
  toggle(clicked){this.settle(clicked)},
  settle(clicked){
   open=clicked;since=0;waves=[]
   form.fill(+clicked);grip.fill(1);vx.fill(0);vy.fill(0)
   for(let i=0;i<N;i++){home(i,.9,to);x[i]=to.x;y[i]=to.y}
  },
  draw(t){
   const scale=Math.max(1.1,k/165)
   for(let b=0;b<BANDS;b++){
    const a=Math.floor(N*b/BANDS),z=Math.floor(N*(b+1)/BANDS)
    g.globalAlpha=.46+.42*(b+.5)/BANDS;g.fillStyle=b===BANDS-1?'#ff5f68':'#f4213c'
    for(let i=a;i<z;i++){
     const r=dots[i].size*scale,X=cx+x[i]*k,Y=cy+y[i]*k,u=vx[i]*k,v=vy[i]*k
     g.fillRect(X,Y,r,r)
     // Fast ink leaves a short, tapering tail.
     if(u*u+v*v>32000){
      g.fillRect(X-u*.009+r*.15,Y-v*.009+r*.15,r*.7,r*.7)
      g.fillRect(X-u*.017+r*.28,Y-v*.017+r*.28,r*.44,r*.44)
     }
    }
   }
  }
 }
})
})()
