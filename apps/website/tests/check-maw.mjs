import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('review/maw',{recursive:true})
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const target={
 '.star-link':'https://github.com/decocereus/blood-code',
 '.mail':'mailto:amartya@decocereus.com',
 '.author':'https://x.com/decocereus'
}
try{
 for(const width of [1440,320,390,700,701,768,1024,1920]){
  const touch=width<=700
  const p=await b.newPage({viewport:{width,height:900},hasTouch:touch,isMobile:touch})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.goto((process.env.SITE_URL || 'http://localhost:4972')+'/#end')
  await p.evaluate(async()=>{
   await document.fonts.ready
   document.querySelector('footer').scrollIntoView({block:'end',behavior:'instant'})
   window.destinations=[]
   // Inspect the actual click target without launching Mail or leaving the preview.
   document.querySelector('footer').addEventListener('click',e=>{
    const a=e.target.closest('a')
    if(a){e.preventDefault();destinations.push(a.href)}
   })
  })
  await p.waitForSelector('.jaw-base')
  assert.equal(await p.locator('footer [href*="agents.decocereus.com"]').count(),0)
  assert.equal(await p.locator('#launch-link').count(),0)
  assert.equal(await p.getByRole('link',{name:/star us on github/i}).count(),1)
  assert.equal(await p.getByRole('link',{name:'@decocereus on X'}).count(),1)
  const box=()=>p.evaluate(()=>[document.body.scrollWidth,document.querySelector('footer').offsetHeight,document.querySelector('.work-with').offsetTop])
  const before=await box()
  assert.equal(before[0],width)
  for(const css of Object.keys(target)){
   const a=p.locator('footer '+css)
   const r=await a.boundingBox()
   assert(r.x>0&&r.x+r.width<width&&r.width>=44&&r.height>=44,css+JSON.stringify(r))
   if(touch)await a.tap()
   else await a.click()
  }
  assert.deepEqual(await p.evaluate(()=>destinations),Object.values(target))
  const gaze=()=>p.locator('.pupil').first().getAttribute('transform')
  if(width===1440){
   await p.mouse.move(30,310);await p.waitForTimeout(360)
   const left=await gaze()
   await p.mouse.move(1300,310);await p.waitForTimeout(360)
   assert.notEqual(await gaze(),left)
   await p.locator('.swarm').focus()
   for(const css of Object.keys(target)){
    await p.keyboard.press('Tab')
    assert.equal(await p.locator(css).evaluate(a=>a.matches(':focus-visible')),true)
    await p.keyboard.press('Enter')
   }
   assert.deepEqual(await p.evaluate(()=>destinations.slice(3)),Object.values(target))
   await p.waitForTimeout(500)
   assert.notEqual(await p.locator('.x-wave').evaluate(a=>getComputedStyle(a).transform),'none')
   await p.locator('.work-with').screenshot({path:'review/maw/x-focus.png'})
  }
  if(width===390||width===1440){
   await p.locator('.swarm')[touch?'tap':'click']()
   await p.waitForTimeout(380)
   const offset=await p.locator('.jaw-top').evaluate(g=>g.transform.baseVal.getItem(0).matrix.f)
   assert(offset < -8,'jaw did not open')
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.waitForTimeout(90)
   const fixed=await gaze()
   await p.mouse.move(12,300)
   await p.waitForTimeout(230)
   assert.equal(await gaze(),fixed)
  }
  assert.deepEqual(await box(),before)
  assert.deepEqual(errors,[])
  console.log(width,'footer layout, targets and interaction passed')
  await p.close()
 }
}finally{await b.close()}
