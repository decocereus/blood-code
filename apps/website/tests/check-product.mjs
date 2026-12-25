import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const dir='review/product/'
mkdirSync(dir,{recursive:true})
const base=(process.env.SITE_URL || 'http://localhost:4972')+'/'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const errors=[]
// Run everything, or only some parts: node check-product.mjs 1440 390 network calm
const parts=process.argv.slice(2),wants=part=>!parts.length||parts.includes(String(part))
const near=(x,y,by=1)=>Math.abs(x-y)<=by
async function open(width,options={}){
 const touch=width<700
 const p=await b.newPage({viewport:{width,height:touch?844:900},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,...options})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push([width,e.message]))
 p.requested=[]
 p.on('request',r=>{const name=r.url().match(/(?:phone|tablet|wide)-\w+\.webp/);if(name)p.requested.push(name[0])})
 return p
}
const settle=p=>p.evaluate(()=>document.fonts.ready)
const center=(p,s)=>p.locator(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
const ready=p=>p.waitForFunction(()=>document.querySelector('.screen').dataset.state==='ready'&&document.querySelector('.screen canvas').hidden)
// Sampled every frame: nothing around the changing content may move.
const watch=(p,selectors)=>p.evaluate(list=>{
 const els=list.flatMap(s=>[...document.querySelectorAll(s)])
 const read=()=>els.flatMap(el=>[el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight]).concat(document.documentElement.scrollHeight)
 const start=read();window.drift=0;window.frames=0
 const step=()=>{window.drift=Math.max(window.drift,...read().map((v,i)=>Math.abs(v-start[i])));window.frames++;window.watching=requestAnimationFrame(step)}
 step()
},selectors)
const drift=p=>p.evaluate(()=>{cancelAnimationFrame(window.watching);return [window.drift,window.frames]})
// Mean colour of the picture area as painted, used to detect blank frames.
async function brightness(p,clip){
 const png=(await p.screenshot({clip})).toString('base64')
 return p.evaluate(async data=>{
  const image=new Image();image.src='data:image/png;base64,'+data;await image.decode()
  const c=document.createElement('canvas');c.width=image.width;c.height=image.height
  const x=c.getContext('2d');x.drawImage(image,0,0)
  const d=x.getImageData(0,0,c.width,c.height).data;let bright=0
  for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>420)bright++
  return bright
 },png)
}
try{
for(const width of [1440,390,320,768,1080,1280].filter(wants)){
 const p=await open(width)
 await p.goto(base);await settle(p);await p.waitForTimeout(300)
 const gap=await p.evaluate(()=>document.querySelector('.screen').getBoundingClientRect().top-innerHeight)
 if(gap>96)assert.deepEqual(p.requested,[],'no captures before the gallery is near')
 else console.log(width,'gallery starts',Math.round(gap),'px below the first screen')
 await center(p,'.screen');await ready(p)
 const kind=width<=670?'phone':width<=1080?'tablet':'wide'
 assert.deepEqual([...new Set(p.requested)],[kind+'-agents.webp'],'only the visible capture')

 // Rapid changes land on the last one, with fixed layout
 await watch(p,['.gallery','.gallery .heading','.themes','[data-view]','figure','.screen','.screen img','#blood'])
 for(const v of ['mode','usage','agents','usage','mode','agents','mode'])await p.evaluate(v=>document.querySelector(`[data-view=${v}]`).click(),v)
 assert.equal(await p.getAttribute('[data-view=mode]','aria-pressed'),'true')
 await ready(p)
 assert((await p.locator('.screen img').evaluate(i=>i.currentSrc)).endsWith(kind+'-mode.webp'))
 for(const v of ['usage','agents','usage','mode']){await p.click(`[data-view=${v}]`);await p.waitForTimeout(90)}
 await ready(p)
 assert((await p.locator('.screen img').evaluate(i=>i.currentSrc)).endsWith(kind+'-mode.webp'))
 const [moved,frames]=await drift(p)
 console.log(width,'gallery drift',moved,'px over',frames,'frames')
 assert.equal(moved,0)

 // Benchmarks: geometry, exact end lengths, continuity on reversal
 await center(p,'.bench');await p.waitForTimeout(800)
 await watch(p,['#speed','.metrics','[data-stat]','.measure .stat','.measure strong','.measure p','.measure table','.measure tr','.measure th','.measure td','#speed .note','.samples'])
 for(const i of [1,2,3,0,2,0,3,1,2])await p.evaluate(i=>document.querySelector(`[data-stat="${i}"]`).click(),i)
 for(const i of [0,3,2,1,2,0,1]){
  await p.click(`[data-stat="${i}"]`);await p.waitForTimeout(70)
  assert.equal(await p.locator('.measure:not([inert])').getAttribute('id'),'measure-'+i)
 }
 await p.waitForTimeout(520)
 const [shift,count]=await drift(p)
 console.log(width,'benchmark drift',shift,'px over',count,'frames')
 assert.equal(shift,0)
 const lengths=()=>p.evaluate(()=>[...document.querySelectorAll('.measure:not([inert]) td i')].flatMap(el=>['::before','::after'].map(k=>{
  const clip=getComputedStyle(el,k).clipPath,inset=clip.match(/inset\((.*)\)/)[1].split(/ (?![^(]*\))/)[1]??'0%'
  return 100-(inset.startsWith('calc')?100-parseFloat(inset.match(/- ([\d.]+)/)[1]):parseFloat(inset))
 })))
 const wanted=await p.evaluate(()=>[...document.querySelectorAll('.measure:not([inert]) td i')].flatMap(el=>['--a','--b'].map(k=>parseFloat(el.style.getPropertyValue(k)))))
 const drawn=await lengths()
 wanted.forEach((v,i)=>assert(near(v,drawn[i],.2),`${width} bar ${i}: ${drawn[i]} for ${v}`))
 await p.click('[data-stat="0"]');await p.waitForTimeout(600)
 const jump=await p.evaluate(async()=>{
  const at=()=>{const m=document.querySelector('.measure:not([inert]) td i'),v=getComputedStyle(m,'::before').clipPath.match(/inset\((.*)\)/)[1];const t=v.match(/([\d.]+)%/);return 100-Number(t[1])}
  document.querySelector('[data-stat="1"]').click()
  await new Promise(r=>setTimeout(r,60))
  const before=at();document.querySelector('[data-stat="0"]').click();return [before,at()]
 })
 assert(near(...jump,.2),'reversal continues from '+jump)
 assert(await p.evaluate(()=>document.querySelectorAll('.measure[inert] td i').length>0&&[...document.querySelectorAll('.measure[inert]')].every(m=>!m.getAnimations({subtree:true}).length)),'hidden panels are idle')

 // Viewer: layout, zoom anchor, interruption, focus
 await center(p,'.screen');await ready(p)
 await p.click('.screen');await p.waitForSelector('#viewer[open]')
 await p.waitForTimeout(420)
 const fit=await p.locator('#viewer img').boundingBox(),ratio=await p.locator('#viewer img').evaluate(i=>i.naturalWidth/i.naturalHeight)
 const {width:W,height:H}=p.viewportSize()
 assert(near(fit.width/fit.height,ratio,.01)&&fit.x>=-.5&&fit.x+fit.width<=W+.5&&fit.y>=62&&fit.y+fit.height<=H-62,'fits '+JSON.stringify(fit))
 assert(near(fit.x+fit.width/2,W/2)&&near(fit.y+fit.height/2,H/2),'centred')
 if([1440,390].includes(width))await p.screenshot({path:dir+`after-${width}-viewer.png`})
 const point={x:fit.x+fit.width*.5,y:fit.y+fit.height*.5},press=()=>p.mouse.click(point.x,point.y)
 await press();await p.waitForTimeout(400)
 let r=await p.locator('#viewer img').boundingBox()
 assert(r.width>fit.width*1.4,'zoomed')
 assert(near((point.x-r.x)/r.width,.5,.004)&&near((point.y-r.y)/r.height,.5,.004),'point stays under the pointer '+JSON.stringify(r))
 if([1440,390].includes(width))await p.screenshot({path:dir+`after-${width}-zoom.png`})
 await press();await p.waitForTimeout(80);await press();await p.waitForTimeout(80);await press();await p.waitForTimeout(400)
 r=await p.locator('#viewer img').boundingBox()
 for(const k of ['x','y','width','height'])assert(near(r[k],fit[k],1),'returns to fit '+k)
 // keyboard zoom and pan
 await p.keyboard.press('Tab')
 if(await p.evaluate(()=>document.activeElement!==document.querySelector('#viewer img')))await p.locator('#viewer img').focus()
 await p.keyboard.press('Enter');await p.waitForTimeout(400)
 assert(await p.locator('#viewer img').evaluate(i=>i.classList.contains('full')))
 const top=await p.locator('#viewer').evaluate(v=>v.scrollTop)
 await p.keyboard.press('ArrowDown');await p.waitForTimeout(350)
 assert(await p.locator('#viewer').evaluate(v=>v.scrollTop)>top,'arrows pan')
 const scroll=await p.evaluate(()=>scrollY)
 await p.keyboard.press('Escape')
 assert(await p.evaluate(()=>!document.querySelector('#viewer').open&&document.activeElement===document.querySelector('.screen')),'focus returns at once')
 assert.equal(await p.evaluate(()=>scrollY),scroll)
 // reopen while it is still closing
 await p.waitForTimeout(70)
 await p.evaluate(()=>document.querySelector('.screen').click())
 assert(await p.locator('#viewer').evaluate(v=>v.open))
 await p.waitForTimeout(420)
 r=await p.locator('#viewer img').boundingBox()
 assert(near(r.width,fit.width)&&near(r.y,fit.y),'reopen restores fit')
 await p.click('#viewer [aria-label=Close]')
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#viewer')).display==='none')
 if([1440,390].includes(width)){
  await center(p,'.gallery');await p.mouse.move(2,300);await p.waitForTimeout(400);await p.screenshot({path:dir+`after-${width}-gallery.png`})
  await center(p,'#speed');await p.click('[data-stat="2"]');await p.waitForTimeout(600);await p.screenshot({path:dir+`after-${width}-speed.png`})
 }
 await p.close()
}
// Slow network: old frame recedes, late response for an abandoned view is never shown, retry after failure
for(const width of wants('network')?[1440,390]:[]){
 const p=await open(width),gates={}
 let fail=new Set()
 await p.route(/(phone|wide)-(mode|usage)\.webp/,async route=>{
  const v=route.request().url().match(/-(\w+)\.webp/)[1]
  if(fail.has(v))return route.abort()
  await new Promise(r=>{(gates[v]??=[]).push(r)})
  await route.continue().catch(()=>{})
 })
 const go=v=>gates[v]?.splice(0).forEach(r=>r())
 await p.goto(base);await settle(p);await center(p,'.screen');await ready(p)
 const box=await p.locator('.screen').boundingBox()
 const H=p.viewportSize().height,y=Math.max(0,box.y),clip={x:box.x+4,y:y+4,width:box.width-8,height:Math.min(H,box.y+box.height)-y-8}
 await p.waitForTimeout(300) // first image fades in
 const full=await brightness(p,clip)
 await p.evaluate(()=>document.querySelector('[data-view=mode]').click())
 assert(await p.evaluate(()=>document.querySelector('.screen canvas').width>=document.querySelector('.screen').clientWidth),'held frame is full resolution')
 const early=await brightness(p,clip)
 assert(early>full*.9||await p.evaluate(()=>document.querySelector('.screen canvas').hasAttribute('data-dim')),`no blank frame ${early}/${full}`)
 await p.waitForTimeout(450)
 assert.equal(await p.textContent('.shot-note'),'Loading')
 assert.equal(await p.getAttribute('.screen','aria-busy'),'true')
 await p.screenshot({path:dir+`slow-${width}.png`})
 // press the picture while loading, then change your mind
 await p.click('.screen')
 assert(!await p.locator('#viewer').evaluate(v=>v.open))
 await p.click('[data-view=usage]');go('mode');await p.waitForTimeout(300)
 assert(!await p.locator('#viewer').evaluate(v=>v.open),'stale open is dropped')
 assert.equal(await p.getAttribute('.screen','data-state'),'loading','late mode response is ignored')
 // back to the held view
 await p.click('[data-view=agents]');await ready(p);await center(p,'.screen')
 assert(near(await brightness(p,clip),full,full*.03),'original returns intact')
 // queued open
 await p.click('[data-view=usage]');await p.click('.screen');await p.waitForTimeout(100);go('usage')
 await p.waitForSelector('#viewer[open]')
 assert((await p.locator('#viewer img').evaluate(i=>i.src)).endsWith('usage.webp'))
 await p.keyboard.press('Escape');await p.waitForTimeout(350)
 await p.close()

 const q=await open(width);let broken=true
 await q.route(/-(usage)\.webp/,route=>broken?route.abort():route.continue())
 await q.goto(base);await settle(q);await center(q,'.screen');await ready(q)
 await q.click('[data-view=usage]')
 await q.waitForFunction(()=>document.querySelector('.screen').dataset.state==='error')
 assert.match(await q.textContent('.shot-note'),/try again/)
 assert.match(await q.getAttribute('.screen','aria-label'),/^Try again/)
 await q.waitForTimeout(250);await q.screenshot({path:dir+`error-${width}.png`})
 await q.click('.screen');await q.waitForTimeout(200)
 assert(!await q.locator('#viewer').evaluate(v=>v.open))
 broken=false
 await q.click('.screen');await q.waitForSelector('#viewer[open]')
 assert.equal(await q.textContent('.shot-note'),'')
 await q.close()
 console.log(width,'slow and failed captures passed')
}
// Feedback, analytics, first press and hover loading
if(wants('feedback')){
 const p=await open(1440)
 await p.addInitScript(()=>{window.sounds=0;const start=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){window.sounds++;return start.apply(this,a)}})
 await p.goto(base);await settle(p);await center(p,'.gallery');await ready(p)
 const sounds=()=>p.evaluate(()=>window.sounds)
 const cost=await p.evaluate(()=>{const s=performance.now();document.querySelector('[data-view=mode]').click();return performance.now()-s})
 assert(cost<30,'first press blocks for '+cost)
 await p.waitForFunction(()=>window.sounds>0);await ready(p)
 let n=await sounds()
 await p.click('[data-view=usage]');assert(await sounds()>n);n=await sounds()
 await p.click('[data-stat="1"]');assert(await sounds()>n);n=await sounds()
 await p.click('[data-stat="1"]');assert.equal(await sounds(),n,'pressing the selected tab does nothing')
 await p.click('.sound');n=await sounds()
 await p.click('[data-stat="2"]');await p.waitForTimeout(100);assert.equal(await sounds(),n,'muted')
 // the viewer reuses the loaded capture
 await center(p,'.screen');await ready(p);const before=p.requested.length
 await p.click('.screen');await p.waitForTimeout(400)
 assert.equal(p.requested.length,before,'no second download')
 await p.close()
 console.log('feedback passed, first press',cost.toFixed(1),'ms')
}
// Reduced motion and pause
for(const mode of wants('calm')?['reduce','pause']:[]){
 const p=await open(1440,mode==='reduce'?{reducedMotion:'reduce'}:{})
 await p.goto(base);await settle(p);await center(p,'.screen');await ready(p)
 if(mode==='pause'){
  // pausing in the middle completes everything
  await p.evaluate(async()=>{
   document.querySelector('[data-view=mode]').click();document.querySelector('[data-stat="1"]').click()
   while(document.querySelector('.screen').dataset.state!=='ready')await new Promise(requestAnimationFrame)
   document.querySelector('#pause').click()
  })
  assert(await p.evaluate(()=>document.querySelector('.screen canvas').hidden))
 }
 const running=()=>p.evaluate(()=>[document.querySelector('.gallery'),document.querySelector('#speed'),document.querySelector('#viewer')].flatMap(e=>e.getAnimations({subtree:true})).filter(a=>a.playState==='running').length)
 for(const v of ['usage','agents','mode']){await p.click(`[data-view=${v}]`);await p.waitForFunction(()=>document.querySelector('.screen').dataset.state==='ready');assert.equal(await running(),0)}
 for(const i of [2,3,0]){await p.click(`[data-stat="${i}"]`);assert.equal(await running(),0)}
 await center(p,'.screen');await p.click('.screen');assert.equal(await running(),0)
 await p.locator('#viewer img').click();assert.equal(await running(),0)
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#viewer')).display==='none'&&document.activeElement===document.querySelector('.screen'))
 console.log(mode,'passed');await p.close()
}
assert.deepEqual(errors,[])
}finally{await b.close()}
