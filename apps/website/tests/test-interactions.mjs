import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('review',{recursive:true})
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const errors=[]
try{
for(const w of [1440,390,320,768,1080,1280]){
 const p=await b.newPage({viewport:{width:w,height:900},hasTouch:w<600,isMobile:w<600})
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.soundCount=0
  for(const proto of [OscillatorNode.prototype,AudioBufferSourceNode.prototype]){
   const start=proto.start
   proto.start=function(...args){window.soundCount++;return start.apply(this,args)}
  }
 })
 await p.goto((process.env.SITE_URL || 'http://localhost:4972')+'/')
 await p.evaluate(()=>document.fonts.ready)
 assert(!await p.locator('figcaption,.byline,.footerlinks,.modules').count())
 const bounds=[]
 for(const i of [0,2,1,3,0]){
  await p.click('[data-stat="'+i+'"]')
  const stats=await p.evaluate(()=>['.metrics','#speed .note','.samples'].map(s=>document.querySelector(s).offsetTop).concat(document.querySelector('#speed').offsetHeight))
  bounds.push(stats)
 }
 console.log('Benchmark',w,bounds)
 for(const r of bounds)assert.deepEqual(r,bounds[0])
 if([1440,390].includes(w)){
  const shot=async(sel,name)=>{
   const el=p.locator(sel)
   await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
   await p.waitForTimeout(600)
   await el.screenshot({path:'review/'+w+'-'+name+'.jpg',quality:94})
  }
  await shot('#speed','speed')
  await p.click('[data-stat="2"]')
  await shot('#speed','list')
  await p.locator('.vessel').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
  const c=p.locator('.vessel canvas')
  await p.waitForTimeout(400)
  const hash=()=>c.evaluate(e=>e.toDataURL().slice(-50000))
  const first=await hash()
  await p.locator('.vessel').press('Enter');await p.waitForTimeout(350)
  assert((await hash())!==first)
  await shot('#blood','wasm')
  const count=()=>p.evaluate(()=>window.soundCount)
  for(const name of ['bell','rocket','bug','terminal','flame','folder-open']){
   const button=p.locator('[data-icon="'+name+'"]')
   const start=await count()
   if(w===1440){await button.hover();assert((await count())>start);await button.click()}
   else await button.tap()
   assert((await count())>start)
  }
  await p.click('.sound');const muted=await count()
  await p.click('[data-icon="bell"]')
  assert.equal(await count(),muted)
  await p.locator('.quick-weight input').press('End')
  assert.equal(await p.locator('.glyphs').evaluate(el=>getComputedStyle(el).fontWeight),'700')
  await p.click('.glyphs button:first-child')
  assert.equal(await p.locator('.glyphs button:first-child').textContent(),'O')
  await shot('footer','footer');await p.locator('.swarm').press('Enter');await p.waitForTimeout(560)
  await p.locator('footer').screenshot({path:'review/'+w+'-fork.jpg',quality:94})
  await p.click('#pause')
  await p.locator('.swarm').scrollIntoViewIfNeeded()
  await p.waitForTimeout(250)
  const swarm=()=>p.locator('.swarm canvas').evaluate(e=>e.toDataURL().slice(-8000))
  const frozen=await swarm()
  await p.waitForTimeout(300)
  assert.equal((await swarm())===frozen,true)
 }
 await p.close()
}
assert.equal(errors.length,0,errors.join(', '))
}finally{await b.close()}
