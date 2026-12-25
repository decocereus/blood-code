import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
try{
 for(const w of [1440,390,320,768,980,1120,1280]){
  const p=await b.newPage({viewport:{width:w,height:940},isMobile:w<600,hasTouch:w<600})
  p.on('pageerror',e=>console.error(e))
  await p.goto((process.env.SITE_URL || 'http://localhost:4972')+'/')
  await p.evaluate(()=>document.fonts.ready)
  const shot=async (s,f)=>{
   const el=p.locator(s)
   await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
   await p.waitForTimeout(400)
   if([1440,390,320,980].includes(w))await el.screenshot({path:'review/'+w+'-'+f+'.jpg',quality:95})
  }
  assert.equal(await p.locator('.profile-scene, #launch .profile').count(),0)
  assert.equal(await p.getAttribute('footer .author','href'),'https://x.com/decocereus')
  assert(await p.evaluate(()=>document.querySelector('#launch').nextElementSibling.id==='install'))
  await shot('#install','get')
  const heights=[]
  for(const method of ['terminal','manual','terminal']){
   await p.click('[data-method="'+method+'"]')
   const dims=await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('#install').offsetHeight,document.querySelector('.faq').offsetTop])
   assert.equal(dims[0],w)
   heights.push(dims)
   if(method==='manual')await shot('#install','manual')
   assert.equal(await p.locator('#'+method+'-install').isVisible(),true)
  }
  console.log(w,heights)
  assert.deepEqual(heights[0],heights[1])
  await p.close()
 }
}finally{await b.close()}
