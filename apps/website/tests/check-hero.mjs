// Hero motion checks. Run one part or all: node check-hero.mjs [physics|desktop|limits|phone|cost|slowcpu]
// Needs the preview on http://localhost:4972 for everything except physics.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const here=fileURLToPath(new URL('.',import.meta.url)),out=here+'../review/hero/',old=here+'fixtures/hero/'
mkdirSync(out,{recursive:true})
const base=(process.env.SITE_URL || 'http://localhost:4972')+'/',only=process.argv[2]
const save=(name,data)=>writeFileSync(out+name+'.json',JSON.stringify(data,null,1))
const ok=(name,detail='')=>console.log('ok',name,detail)

// Same pointer script through the original and current WASM. Reports the largest change in one frame.
async function physics(){
 const N=49*49*10,results={}
 async function run(file,hz,seconds=7){
  const w=(await WebAssembly.instantiate(readFileSync(file))).instance.exports,before=file.startsWith(old)
  const sp=w.blood_alloc(N*4,16),hp=w.blood_alloc(32,16)
  const st=new Float32Array(w.memory.buffer,sp,N),hand=new Float32Array(w.memory.buffer,hp,8);st.fill(0);hand.fill(0)
  const prev=new Float32Array(N),log=[]
  let t=0,mx=-4,vx=0,x=.5,last=0
  for(let f=0;f<hz*seconds;f++){
   const T=f/hz,dt=1/hz,inside=T>=3&&T<5.5,px=.35+.3*Math.sin((Math.min(T,3.6)-3)*4),grip=inside&&T>4.2&&T<5?1:0
   if(inside){vx=Math.max(-2.2,Math.min(2.2,(px-mx)/Math.max(.012,dt)));mx=x=px}else{mx=-4;vx=0}
   const n=Math.ceil(dt*(before?90:120)-.01)
   for(let i=0;i<n;i++){t+=dt/n
    before?w.tissue(t,dt/n,mx,inside?.5:-4,vx,0,grip,sp,N):w.tissue(t,dt/n,1,x,.5,+inside,grip,hp,8,sp,N)}
   vx*=.75
   let move=0,light=0
   for(let k=0;k<N;k+=10){move=Math.max(move,Math.hypot(st[k]-prev[k],st[k+1]-prev[k+1])*640);light=Math.max(light,Math.abs(st[k+3]-prev[k+3]))}
   prev.set(st);log.push([T,move,light]);last=Math.max(last,Math.abs(st[24*49*10+246]))
   assert(Number.isFinite(move)&&(!f||move<60),'moved '+move)
  }
  const peak=(a,b)=>{const r=log.filter(l=>l[0]>=a-1e-6&&l[0]<b);return {move:+Math.max(...r.map(l=>l[1])).toFixed(2),light:+Math.max(...r.map(l=>l[2])).toFixed(3)}}
  return {ambient:peak(1.5,3),enter:peak(3,3.3),reverse:peak(3.3,3.6),hold:peak(4.2,4.6),release:peak(5,5.4),leave:peak(5.5,6)}
 }
 for(const hz of [60,120])for(const [name,dir] of [['before',old],['after',here+'../dist/']])results[name+hz]=await run(dir+'circulation.wasm',hz)
 console.table(Object.fromEntries(Object.entries(results).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([a,b])=>[a,b.move+'px / '+b.light]))])))
 assert(results.after60.enter.light<results.before60.enter.light*.4&&results.after60.leave.light<results.before60.leave.light*.4)
 for(const stage of ['enter','reverse','hold','release','leave'])assert(results.after60[stage].move<results.before60[stage].move)
 await run(here+'../dist/circulation.wasm',20,12);await run(here+'../dist/circulation.wasm',240)
 ok('physics stays bounded at 20 and 240 Hz');save('physics',results)
}

const hook=()=>{
 window.H={draws:0,hand:null,sounds:0,cancel:0,cls:0,dts:[]}
 const inst=WebAssembly.instantiate.bind(WebAssembly)
 WebAssembly.instantiate=async(...a)=>{
  const r=await inst(...a),e=r.instance?.exports
  if(!e?.tissue)return r
  const real=e.tissue
  return {module:r.module,instance:{exports:{...e,tissue:(...x)=>{H.hand={near:x[5],grip:x[6],live:[...new Float32Array(e.memory.buffer,x[7],8)]};H.dt=(H.dt||0)+x[1];return real(...x)}}}}
 }
 const points=WebGL2RenderingContext.prototype.drawArrays
 WebGL2RenderingContext.prototype.drawArrays=function(...a){if(this.canvas.closest?.('.art')){H.draws++;H.dts.push(H.dt||0);H.dt=0}return points.apply(this,a)}
 const start=OscillatorNode.prototype.start
 OscillatorNode.prototype.start=function(...a){H.sounds++;return start.apply(this,a)}
 addEventListener('pointercancel',()=>H.cancel++,true)
 new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)H.cls+=e.value})).observe({type:'layout-shift',buffered:true})
}
const phone={viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true}
const desk={viewport:{width:1440,height:900},deviceScaleFactor:2}
async function open(b,options,setup,ready=true){
 const c=await b.newContext(options),p=await c.newPage()
 p.setDefaultTimeout(8000);p.fails=[];p.on('pageerror',e=>p.fails.push(e.message))
 await p.addInitScript(hook);if(setup)await setup(p)
 await p.goto(base);await p.evaluate(()=>document.fonts.ready)
 if(ready){await p.waitForSelector('.art.active');await p.waitForTimeout(1500)}
 p.done=async()=>{assert.deepEqual(p.fails,[]);await c.close()}
 return p
}
const draws=(p,ms=400)=>p.evaluate(async ms=>{const a=H.draws;await new Promise(r=>setTimeout(r,ms));return H.draws-a},ms)
// Share of bright red pixels a visitor sees in the art, read from a screenshot.
const lit=async p=>{
 const src='data:image/png;base64,'+(await p.screenshot({clip:await p.locator('.art').boundingBox()})).toString('base64')
 return p.evaluate(async src=>{
  const i=new Image();i.src=src;await i.decode()
  const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');x.drawImage(i,0,0,160,160)
  const d=x.getImageData(0,0,160,160).data;let n=0;for(let k=0;k<d.length;k+=4)n+=d[k]>90;return n/25600
 },src)
}
// The highest point of the first word's liquid, 0 dry to 1 full, for every frame.
const levels=()=>{
 window.L=[];const title=document.querySelector('#title'),flood=title.querySelector('.flood'),word=title.querySelector('.dry span')
 const tick=()=>{const m=flood.style.clipPath.match(/polygon\((.*)\)/)
  if(m){const ys=m[1].split(/, ?/).slice(1,98).map(s=>parseFloat(s.trim().split(' ')[1]));L.push([performance.now(),1-(ys.reduce((a,b)=>a+b)/ys.length-word.offsetTop)/word.offsetHeight])}else L.push([performance.now(),0])
  requestAnimationFrame(tick)};tick()}
const jump=l=>Math.max(...l.slice(1).map((v,i)=>Math.abs(v[1]-l[i][1])/Math.max(1,(v[0]-l[i][0])/16.7)))

async function desktop(b){
 let p=await open(b,desk)
 assert.equal(await p.getAttribute('.art','data-renderer'),'blood-webgl')
 assert((await p.evaluate(()=>H.cls))<.01);ok('no layout shift')
 const art=await p.locator('.art').boundingBox(),cx=art.x+art.width/2,cy=art.y+art.height/2
 const hand=()=>p.evaluate(()=>H.hand)
 await p.mouse.move(cx,cy);await p.waitForTimeout(500)
 assert((await hand()).live[4]>.98)
 await p.mouse.down();await p.mouse.move(cx+90,cy+40,{steps:8});await p.waitForTimeout(500)
 assert((await hand()).live[5]>.98);assert.equal(await p.evaluate(()=>H.cancel),0)
 await p.screenshot({path:out+'hold.png'})
 await p.mouse.move(art.x-60,cy,{steps:8});await p.waitForTimeout(150)
 assert.equal((await hand()).grip,1);ok('hold survives dragging, including past the edge')
 await p.mouse.up();await p.waitForTimeout(900)
 let h=await hand();assert(h.grip===0&&h.near===0&&h.live[4]<.02&&h.live[5]<.02);ok('release lets go')
 assert.equal(await p.evaluate(()=>H.sounds),3)
 await p.mouse.move(cx,cy);await p.mouse.down({button:'right'});assert.equal((await hand()).grip,0);await p.mouse.up({button:'right'});ok('right click does not grip')

 await p.mouse.move(700,850);await p.waitForSelector('#title:not(.wetting)')
 await p.evaluate(levels)
 await p.mouse.move(160,330);await p.mouse.move(420,320,{steps:12});await p.waitForTimeout(250);await p.screenshot({path:out+'title-rising.png'})
 await p.waitForTimeout(700);await p.screenshot({path:out+'title-full.png'})
 await p.mouse.move(700,850);await p.waitForTimeout(450);await p.screenshot({path:out+'title-draining.png'})
 const turn=await p.evaluate(()=>L.at(-1)[1]);assert(turn>.15&&turn<.95)
 await p.mouse.move(420,320);await p.waitForTimeout(1900)
 let track=await p.evaluate(()=>L);save('title-level',track.map(l=>[Math.round(l[0]-track[0][0]),+l[1].toFixed(3)]))
 assert(track.at(-1)[1]>1);assert(jump(track)<.09,'jump '+jump(track));ok('title reverses mid-drain without a jump','largest step '+jump(track).toFixed(3))
 const writes=()=>p.evaluate(async()=>{let n=0;const o=new MutationObserver(l=>n+=l.length);o.observe(document.querySelector('.flood'),{attributes:true});await new Promise(r=>setTimeout(r,400));o.disconnect();return n})
 assert.equal(await writes(),0);ok('full title sleeps while hovered')
 await p.mouse.move(700,850);await p.waitForSelector('#title:not(.wetting)',{timeout:5000});assert.equal(await writes(),0);ok('title dries and stops')

 await p.mouse.move(420,320);await p.waitForTimeout(250);await p.click('#pause');await p.waitForTimeout(80)
 assert.equal(await p.locator('#title.wetting').count(),0);assert.equal(await draws(p),0)
 await p.setViewportSize({width:1200,height:820});await p.waitForTimeout(150);const share=await lit(p);assert(share>.15,'lit '+share);ok('pause freezes, and resizing while paused keeps the art','lit '+share.toFixed(2))
 await p.click('#pause');await p.waitForTimeout(100);assert((await draws(p))>15);ok('resumes')
 await p.evaluate(()=>scrollTo({top:4000,behavior:'instant'}));await p.waitForTimeout(200);assert.equal(await draws(p),0);ok('offscreen draws nothing')
 await p.evaluate(()=>{H.dts.length=0;scrollTo({top:0,behavior:'instant'})});await p.waitForTimeout(400)
 const step=await p.evaluate(()=>Math.max(...H.dts.slice(0,4)));assert(step<.06);ok('re-entry continues','largest first step '+(step*1000).toFixed(1)+'ms')
 await p.done()
}

// Replaces requestAnimationFrame with a display of a chosen rate. `gap` can depend on canvas size.
const display=rate=>`(()=>{let q=[],id=0,now=performance.now();window.gap=${rate};
 requestAnimationFrame=f=>(q.push([++id,f]),id);cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)}
 const run=()=>{const g=gap(document.querySelector('.art canvas')?.width||0);now+=g;const l=q;q=[];window.V=(window.V||0)+1;for(const x of l)x[1](now);setTimeout(run,window.quick?0:Math.min(g,17))};setTimeout(run,8)})()`
async function limits(b){
 for(const hz of [90,120]){
  const p=await open(b,desk,p=>p.addInitScript(display('()=>'+1000/hz)))
  const r=await p.evaluate(async()=>{const a=[H.draws,V];await new Promise(r=>setTimeout(r,500));return [H.draws-a[0],V-a[1]]})
  assert(r[1]>20&&Math.abs(r[0]-r[1])<=1);ok(hz+' Hz display gets every frame',r.join('/'));await p.done()
 }
 const width=p=>p.evaluate(()=>document.querySelector('.art canvas').width)
 const later=async p=>{await p.evaluate(()=>{window.quick=true});await p.waitForTimeout(2200)}
 let p=await open(b,desk,p=>p.addInitScript(display('()=>33.4')));let full=await width(p);await later(p)
 assert.equal(await width(p),full);assert((await draws(p,200))>0);ok('a 30 Hz power saver keeps full sharpness');await p.done()
 p=await open(b,desk,p=>p.addInitScript(display('w=>w>1100?34:16.7')));await later(p)
 assert((await width(p))<1100);assert((await draws(p,200))>0);ok('a slow GPU gets fewer pixels','width '+await width(p));await p.done()
 p=await open(b,desk,p=>p.addInitScript(display('()=>70')));await later(p)
 await p.waitForSelector('.art:not(.active)',{state:'attached'});assert.equal(await draws(p,200),0)
 await p.waitForTimeout(900);assert.equal(await p.locator('.art img').evaluate(i=>getComputedStyle(i).opacity),'1');ok('a hopeless device returns to the print');await p.done()

 p=await open(b,{...desk,reducedMotion:'reduce'},null,false);await p.waitForTimeout(500)
 assert.equal(await p.locator('.art canvas').count(),0);assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('circulation.wasm')).length),0)
 await p.mouse.move(400,320);assert.equal(await p.locator('#title.wetting').count(),0);await p.screenshot({path:out+'reduced.png'})
 ok('reduced motion loads no simulation')
 await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForSelector('.art.active');ok('turning motion on starts it')
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(100)
 assert.equal(await p.locator('.art img').evaluate(i=>getComputedStyle(i).opacity),'1');assert.equal(await draws(p),0);ok('and off again shows the print');await p.done()

 p=await open(b,desk,p=>p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:g.call(this,t,...a)}}),false)
 await p.waitForSelector('.art[data-renderer=blood-canvas] canvas');await p.waitForTimeout(1500)
 assert.equal(await p.locator('.art img').evaluate(i=>getComputedStyle(i).opacity),'1');assert((await lit(p))>.15);await p.screenshot({path:out+'no-webgl.png'});ok('without WebGL the vessels run over the print');await p.done()

 p=await open(b,desk)
 await p.evaluate(()=>{const c=document.querySelector('.art canvas');window.lose=c.getContext('webgl2').getExtension('WEBGL_lose_context');lose.loseContext()})
 await p.waitForSelector('.art[data-renderer=blood-canvas]');await p.waitForTimeout(500)
 assert.equal(await p.locator('.art img').evaluate(i=>getComputedStyle(i).opacity),'1')
 await p.evaluate(()=>lose.restoreContext());await p.waitForSelector('.art.active[data-renderer=blood-webgl]')
 assert.equal(await p.locator('.art canvas').count(),1);assert((await draws(p))>10);ok('graphics context loss recovers');await p.done()
}

async function touch(b){
 const p=await open(b,phone),cd=await p.context().newCDPSession(p)
 const send=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 const state=()=>p.evaluate(()=>({y:scrollY,sounds:H.sounds,grip:H.hand.grip,near:H.hand.near,wet:document.querySelector('#title').classList.contains('wetting')}))
 async function swipe(y0){await send('touchStart',195,y0);for(let i=1;i<=12;i++){await send('touchMove',195,y0-i*20);await p.waitForTimeout(16)}const s=await state();await send('touchEnd');return s}
 let s=await swipe(330);assert(s.y>100,'scrolled '+s.y);assert(!s.sounds&&!s.grip&&!s.wet);ok('swiping over the art scrolls and stays silent','scrolled '+Math.round(s.y)+'px')
 await p.waitForTimeout(600);await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(500)
 s=await swipe(475);assert(s.y>100&&!s.wet&&!s.sounds);ok('swiping over the title too')
 await p.waitForTimeout(600);await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(500)
 await send('touchStart',195,280);await p.waitForTimeout(700);s=await state();assert(s.grip===1&&s.wet);await p.screenshot({path:out+'phone-hold.png'})
 await send('touchMove',240,285);await p.waitForTimeout(100);assert.equal((await state()).grip,1)
 await send('touchEnd');await p.waitForTimeout(150);s=await state();assert(!s.grip&&!s.near&&s.sounds===3);ok('holding grips, lifting lets go and plays once')
 await p.waitForSelector('#title:not(.wetting)',{timeout:6000})
 await p.touchscreen.tap(200,475);await p.waitForTimeout(500);assert((await state()).wet);await p.screenshot({path:out+'phone-title.png'});ok('tapping the title floods it')
 await p.waitForSelector('#title:not(.wetting)',{timeout:6000});ok('and it drains by itself')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);await p.done()
}

const original=async p=>{for(const [f,type] of [['organism.js','text/javascript'],['hero.js','text/javascript'],['hero.css','text/css'],['circulation.wasm','application/wasm']])await p.route('**/'+f,r=>r.fulfill({body:readFileSync(old+f),contentType:type}))}
// Work per second of the original files against the current ones, from a browser trace.
async function cost(b){
 const table={}
 for(const [size,options] of [['desktop',desk],['phone',phone]])for(const version of ['before','after'])for(const act of ['rest','title']){
  const p=await open(b,options,version==='before'&&original)
  await b.startTracing(p,{categories:['toplevel','devtools.timeline','gpu','viz','cc']})
  if(act==='title'){if(size==='phone')await p.touchscreen.tap(200,475);else await p.mouse.move(400,300)}
  await p.waitForTimeout(1800)
  const events=JSON.parse((await b.stopTracing()).toString()).traceEvents,names={},spans={}
  for(const e of events){if(e.ph==='M'&&/^(process|thread)_name$/.test(e.name))names[e.name[0]==='p'?e.pid:e.pid+'/'+e.tid]=e.args.name;if(e.ph==='X'&&e.dur)(spans[e.pid+'/'+e.tid]??=[]).push([e.ts,e.ts+e.dur])}
  const sum={page:0,gpu:0};for(const k in spans){let t=0,end=0;for(const [a,z] of spans[k].sort((x,y)=>x[0]-y[0])){if(z<=end)continue;t+=z-Math.max(a,end);end=z}
   if(names[k]==='CrGpuMain')sum.gpu+=t;if(/CrRendererMain|Compositor$/.test(names[k])&&names[k.split('/')[0]]==='Renderer')sum.page+=t}
  const frames=events.filter(e=>e.ph==='X'&&e.name.endsWith('::BeginMainFrame')).map(e=>e.dur/1000)
  table[size+' '+act+' '+version]={'page ms/s':Math.round(sum.page/1800),'gpu process ms/s':Math.round(sum.gpu/1800),'worst main frame ms':+Math.max(0,...frames).toFixed(1)}
  await p.done()
 }
 console.table(table);save('cost',table)
}
// The same gestures on a phone with a CPU six times slower. Late means over 1.5 frames.
async function slowcpu(b){
 const table={}
 for(const version of ['before','after']){
  const p=await open(b,phone,version==='before'&&original),cd=await p.context().newCDPSession(p)
  await cd.send('Emulation.setCPUThrottlingRate',{rate:6});await p.waitForTimeout(500)
  for(const act of ['rest','title','hold']){
   await p.evaluate(()=>{const list=window.T=[];const t=n=>{if(T!==list)return;list.push(n);requestAnimationFrame(t)};requestAnimationFrame(t)})
   if(act==='title')await p.touchscreen.tap(200,475)
   if(act==='hold')await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:280}]})
   await p.waitForTimeout(2500)
   const gaps=await p.evaluate(()=>{const g=T.slice(1).map((v,i)=>v-T[i]);window.T=null;return g})
   table[act+' '+version]={frames:gaps.length,late:gaps.filter(g=>g>25).length,'longest ms':Math.round(Math.max(...gaps))}
   if(act==='hold')await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  await p.done()
 }
 console.table(table);save('slow-phone',table)
}
const parts={physics,desktop,limits,phone:touch,cost,slowcpu}
if(only&&!parts[only])throw Error('Unknown part '+only)
for(const [name,part] of Object.entries(parts)){
 if(only&&only!==name)continue
 const b=name==='physics'?null:await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
 try{await part(b)}finally{await b?.close()}
}
