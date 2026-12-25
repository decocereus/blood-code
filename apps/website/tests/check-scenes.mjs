// Motion checks for the vessels and footer drop.
// node check-scenes.mjs                    tests the site
// ONLY=reduced node check-scenes.mjs       runs matching checks without the timing pass
// node check-scenes.mjs <old scenes.js>    runs the same checks against another script
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
const other=process.argv[2]&&readFileSync(process.argv[2],'utf8'),out='review/scenes'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const report={},failed=[],SCENES=['.vessel','.swarm']
async function open(options={},path='/'){
 const context=await b.newContext({viewport:{width:1440,height:900},...options}),p=await context.newPage()
 p.errors=[];p.on('pageerror',e=>p.errors.push(e.message))
 if(other)await p.route('**/motion/scenes.js',r=>r.fulfill({contentType:'text/javascript',body:other}))
 await p.addInitScript(()=>{
  window.sounds=0;const start=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(...a){window.sounds++;return start.apply(this,a)}
  const clear=CanvasRenderingContext2D.prototype.clearRect
  CanvasRenderingContext2D.prototype.clearRect=function(...a){this.canvas.paints=(this.canvas.paints||0)+1;return clear.apply(this,a)}
  // Shape of a canvas on a 16 by 12 grid, as shares of its total ink. Halving averages every pixel.
  const steps=[[512,384],[256,192],[128,96],[64,48],[32,24],[16,12]].map(([width,height])=>Object.assign(document.createElement('canvas'),{width,height}).getContext('2d',{willReadFrequently:width<513}))
  window.shape=sel=>{
   let from=document.querySelector(sel+' canvas')
   for(const g of steps){g.globalCompositeOperation='copy';g.drawImage(from,0,0,g.canvas.width,g.canvas.height);from=g.canvas}
   const d=steps.at(-1).getImageData(0,0,16,12).data,a=[];let sum=0
   for(let i=3;i<d.length;i+=4){a.push(d[i]);sum+=d[i]}
   return a.map(v=>v/(sum||1))
  }
  window.apart=(a,b)=>a.reduce((n,v,i)=>n+Math.abs(v-b[i]),0)/2
  window.record=(sel,ms)=>new Promise(done=>{
   const steps=[],t=performance.now();let last=shape(sel)
   requestAnimationFrame(function f(){const now=shape(sel);steps.push(+apart(last,now).toFixed(3));last=now
    performance.now()-t<ms?requestAnimationFrame(f):done(steps)})
  })
  window.paints=(sel,ms)=>new Promise(done=>{
   const c=document.querySelector(sel+' canvas'),from=c.paints||0,t=performance.now();let frames=0
   requestAnimationFrame(function f(){frames++;performance.now()-t<ms?requestAnimationFrame(f):done({paints:(c.paints||0)-from,frames})})
  })
 })
 await p.goto((process.env.SITE_URL || 'http://localhost:4972')+path);await p.evaluate(()=>document.fonts.ready)
 return p
}
const show=async(p,sel)=>{
 await p.locator(sel).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(350)
 return p.locator(sel).boundingBox()
}
const wait=(p,ms)=>p.waitForTimeout(ms),shape=(p,sel)=>p.evaluate(s=>shape(s),sel)
const apart=(a,b)=>a.reduce((n,v,i)=>n+Math.abs(v-b[i]),0)/2
const mirror=a=>a.map((_,i)=>a[i-i%16+15-i%16])
async function test(name,fn){
 try{await fn();console.log('ok  ',name)}catch(e){failed.push(name);console.log('FAIL',name,'\n    ',e.message.split('\n')[0])}
}

const suite={
 'offscreen canvases stop':async()=>{
  const p=await open();await show(p,'.swarm');await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await wait(p,400)
  for(const s of SCENES)assert.equal((await p.evaluate(s=>paints(s,400),s)).paints,0,s+' painted offscreen')
 },
 'footer: rapid presses never jump':async()=>{
  const p=await open(),r=await show(p,'.swarm')
  const drop=await shape(p,'.swarm'),run=p.evaluate(()=>record('.swarm',5200))
  await p.mouse.move(r.x+r.width*.55,r.y+r.height*.6)
  for(const gap of [700,180,90,240,60,1100]){await p.mouse.down();await wait(p,25);await p.mouse.up();await wait(p,gap)}
  await p.mouse.move(5,5)
  const steps=await run;report.footerLargestStep=Math.max(...steps)
  assert(Math.max(...steps)<.4,'one frame moved '+Math.max(...steps)+' of the ink')
  await wait(p,1800);assert(apart(drop,await shape(p,'.swarm'))<.13,'did not settle back into the drop')
 },
 'footer: brackets form, then the drop returns':async()=>{
  const p=await open(),box=await show(p,'.swarm'),drop=await shape(p,'.swarm')
  await p.locator('.swarm').focus();await p.keyboard.press('Space');await wait(p,1300)
  const fork=await shape(p,'.swarm'),middle=fork.filter((_,i)=>i%16>6&&i%16<9).reduce((n,v)=>n+v,0)
  assert(apart(drop,fork)>.6&&middle<.02,'no open centre between the brackets: '+middle)
  assert(apart(fork,mirror(fork))<.2,'brackets are not symmetrical')
  await p.locator('.swarm').screenshot({path:out+'/brackets.png'})
  await wait(p,2400);assert(apart(drop,await shape(p,'.swarm'))<.13)
  assert.deepEqual(await p.locator('.swarm').boundingBox(),box)
 },
 'footer: touch releases the ink':async()=>{
  const p=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),r=await show(p,'.swarm')
  await p.touchscreen.tap(r.x+r.width*.68,r.y+r.height*.6);await wait(p,1400)
  const fork=await shape(p,'.swarm');report.touchAsymmetry=+apart(fork,mirror(fork)).toFixed(3)
  assert(report.touchAsymmetry<.2,'the finger still bends the brackets after release: '+report.touchAsymmetry)
  await p.locator('.swarm').screenshot({path:out+'/brackets-390.png'})
 },
 'pause holds mid-motion, press switches, resume continues':async()=>{
  const p=await open();await show(p,'.swarm')
  const drop=await shape(p,'.swarm')
  await p.locator('.swarm').press('Enter');await wait(p,170)
  // The real button is in the page header; its handler is called here so the scene stays in view.
  const jump=await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{const a=shape('.swarm');document.querySelector('#pause').click()
   requestAnimationFrame(()=>requestAnimationFrame(()=>done(apart(a,shape('.swarm')))))})))
  report.pauseStep=+jump.toFixed(3);assert(jump<.2,'pausing moved '+jump)
  const held=await shape(p,'.swarm');await wait(p,400);assert.equal(apart(held,await shape(p,'.swarm')),0)
  await p.setViewportSize({width:1300,height:900});await wait(p,150);assert(apart(held,await shape(p,'.swarm'))<.2,'resizing while paused reset the ink')
  await p.setViewportSize({width:1440,height:900});await wait(p,150)
  await p.locator('.swarm').press('Enter');await wait(p,80);const one=await shape(p,'.swarm')
  await p.locator('.swarm').press('Enter');await wait(p,80);const two=await shape(p,'.swarm')
  assert(apart(one,two)>.6,'paused press did not switch shape');assert(Math.min(apart(drop,one),apart(drop,two))<.13)
  await p.locator('.swarm').press('Enter')
  const steps=await p.evaluate(()=>{const r=record('.swarm',3200);document.querySelector('#pause').click();return r})
  report.resumeLargestStep=Math.max(...steps);assert(Math.max(...steps)<.4,'resume jumped '+Math.max(...steps))
 },
 'pause button in the header stops every scene':async()=>{
  const p=await open();await p.click('#pause')
  for(const s of SCENES){await show(p,s);const n=await p.evaluate(s=>paints(s,350),s);assert(n.paints<=2,s+' still painting');assert((await shape(p,s)).some(v=>v>0),s+' is blank')}
  await p.reload();for(const s of SCENES){await show(p,s);assert((await shape(p,s)).some(v=>v>0),s+' is blank after reload')}
 },
 'reduced motion: composed stills, instant feedback':async()=>{
  const p=await open({reducedMotion:'reduce'})
  for(const s of SCENES){
   const r=await show(p,s);assert((await shape(p,s)).some(v=>v>0),s+' is blank')
   const n=(await p.evaluate(s=>paints(s,300),s)).paints;assert(n<=1,s+' painted '+n+' frames at rest')
   await p.mouse.move(r.x+r.width*.6,r.y+r.height*.4);await wait(p,150)
  }
  await show(p,'.swarm');const a=await shape(p,'.swarm');await p.locator('.swarm').press('Enter');await wait(p,60)
  assert(apart(a,await shape(p,'.swarm'))>.6,'press did not switch the shape')
  await show(p,'.vessel');await p.locator('.vessel').press('Enter')
  assert(await p.locator('.vessel').evaluate(e=>e.classList.contains('clicked')&&getComputedStyle(e.firstElementChild).filter!=='none'),'vessel press has no feedback')
  // Switching the system preference mid-visit.
  await p.emulateMedia({reducedMotion:'no-preference'});{const n=await p.evaluate(()=>paints('.vessel',500));assert(n.paints>0&&n.paints>=n.frames*.6,'motion did not start: '+JSON.stringify(n))}
  await p.locator('.vessel').press('Enter');await wait(p,200);await p.emulateMedia({reducedMotion:'reduce'});await wait(p,100)
  {const n=await p.evaluate(()=>paints('.vessel',300));assert(n.paints<=1,'motion did not stop: '+n.paints)}
 },
 'vessels: waves keep their origin and overlap':async()=>{
  const p=await open(),r=await show(p,'.vessel')
  const run=p.evaluate(()=>record('.vessel',2600))
  for(const [x,y] of [[.75,.5],[.9,.2],[.6,.75],[.85,.6]]){await p.mouse.click(r.x+r.width*x,r.y+r.height*y);await p.mouse.move(r.x+r.width*.5,r.y+r.height*.5);await wait(p,140)}
  const steps=await run;report.vesselLargestStep=Math.max(...steps);assert(Math.max(...steps)<.14,'one frame moved '+Math.max(...steps))
  for(const key of ['Enter','Space']){const n=await p.evaluate(()=>sounds);await p.locator('.vessel').press(key);assert(await p.evaluate(()=>sounds)>n)}
  await p.evaluate(()=>document.querySelector('.sound').click());const n=await p.evaluate(()=>sounds)
  await p.locator('.vessel').press('Enter');assert.equal(await p.evaluate(()=>sounds),n,'muted press made a sound')
 },
 'touch scrolling passes through':async()=>{
  const p=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),cd=await p.context().newCDPSession(p)
  for(const s of SCENES){
   const r=await show(p,s),y=await p.evaluate(()=>scrollY)
   await cd.send('Input.synthesizeScrollGesture',{x:Math.round(r.x+r.width*.8),y:Math.round(r.y+r.height*.7),yDistance:s==='.swarm'?160:-160,speed:900,gestureSourceType:'touch'})
   assert(Math.abs(await p.evaluate(()=>scrollY)-y)>90,s+' blocked scrolling')
  }
 },
 'layout holds at every width':async()=>{
  const p=await open()
  for(const width of [320,390,768,1080,1440]){
   await p.setViewportSize({width,height:900});await wait(p,120)
   for(const s of SCENES){
    await p.locator(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await wait(p,120)
    const d=await p.evaluate(s=>{const e=document.querySelector(s),c=e.querySelector('canvas');return[document.documentElement.scrollWidth,e.clientWidth/e.clientHeight,c.width/c.height]},s)
    assert.equal(d[0],width);assert(Math.abs(d[1]-d[2])<.02,s+' bitmap is stretched at '+width);assert((await shape(p,s)).some(v=>v>0))
   }
  }
  assert.deepEqual(p.errors,[])
 },
 'other pages load':async()=>{for(const path of ['/icons/','/mono/']){const p=await open({},path);await wait(p,300);assert.deepEqual(p.errors,[]);await p.close()}},
}
const only=process.env.ONLY
if(only)for(const name of Object.keys(suite))if(!name.includes(only))delete suite[name]
try{
 // Timing runs alone so the other pages cannot distort it.
 if(!only)await test('full frame rate, including a 4x slower CPU',async()=>{
  const p=await open({deviceScaleFactor:2}),cd=await p.context().newCDPSession(p);report.rate={}
  for(const slow of [1,4]){
   await cd.send('Emulation.setCPUThrottlingRate',{rate:slow})
   for(const s of SCENES){
    const r=await show(p,s);await p.mouse.move(r.x+r.width*.2,r.y+r.height*.5)
    await p.mouse.click(r.x+r.width*.7,r.y+r.height*.5)
    const n=await p.evaluate(s=>paints(s,1200),s);report.rate[s+' '+slow+'x']={paintsPerSecond:Math.round(n.paints/1.2),framesPerSecond:Math.round(n.frames/1.2)}
   }
  }
  for(const [name,n] of Object.entries(report.rate)){assert(n.paintsPerSecond>=n.framesPerSecond*.9,name+' skips frames: '+JSON.stringify(n));assert(n.paintsPerSecond>45,name+' '+n.paintsPerSecond)}
  assert.deepEqual(p.errors,[])
 })
 const queue=Object.entries(suite)
 await Promise.all(Array.from({length:6},async()=>{for(let next;next=queue.shift();)await test(...next)}))
}finally{await b.close()}
console.log(JSON.stringify(report,null,1))
writeFileSync(out+(other?'/before':'')+'/report.json',JSON.stringify({failed,...report},null,1))
if(failed.length){console.log(failed.length+' failed');process.exitCode=1}
