import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('review',{recursive:true})
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const base=(process.env.SITE_URL || 'http://localhost:4972')+'/'
try{
for(const width of [1440,390,320,375,430,600,768,860,861,1024,1280,1920]){
 const touch=width<=860
 const p=await b.newPage({viewport:{width,height:touch?844:900},hasTouch:touch,isMobile:touch,reducedMotion:[320,1024].includes(width)?'reduce':'no-preference'})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'#help')
 await p.evaluate(()=>document.fonts.ready)
 const faq=p.locator('#help')
 await faq.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await p.waitForTimeout(250)
 const buttons=p.getByRole('tab')
 assert.equal(await buttons.count(),3)
 await p.evaluate(()=>{
  const targets=[document.querySelector('#help'),document.querySelector('#help h2'),...document.querySelectorAll('#help button'),document.querySelector('.answers'),document.querySelector('.answers [role=tabpanel]:not([inert]) p'),document.querySelector('footer')]
  const bounds=()=>targets.flatMap(el=>{if(el.matches('.answers p'))return [document.querySelector('.answers [role=tabpanel]:not([inert]) p').getBoundingClientRect().y];const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}).concat(scrollY,document.documentElement.scrollHeight)
  const start=bounds()
  window.largest=0
  function sample(){
   const now=bounds()
   window.largest=Math.max(window.largest,...now.map((v,i)=>Math.abs(v-start[i])))
   window.sampleFrame=requestAnimationFrame(sample)
  }
  sample()
 })
 for(const i of [0,1,2,0,2,1,1,0]){
  const button=buttons.nth(i)
  assert((await button.boundingBox()).height>=44)
  if(touch)await button.tap()
  else await button.click()
  assert.equal(await button.getAttribute('aria-selected'),'true')
  assert.equal(await p.getByRole('tabpanel').count(),1)
  assert.equal(await p.getByRole('tabpanel').getAttribute('id'),'answer-'+i)
  assert(await p.getByRole('tabpanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  if([390,1440,320].includes(width)&&i===1){
   await p.waitForTimeout(230)
   await p.mouse.move(2,4)
   await faq.screenshot({path:'review/faq-'+width+'.png'})
  }
 }
 await buttons.first().focus()
 for(const [key,index] of [['ArrowUp',2],['ArrowDown',0],['End',2],['Home',0],['ArrowDown',1],['Enter',1],['Space',1],['Home',0]]){
  await p.keyboard.press(key)
  assert.equal(await p.evaluate(()=>document.activeElement.id),'question-'+index)
  assert.equal(await p.getByRole('tabpanel').getAttribute('id'),'answer-'+index)
 }
 await p.keyboard.press('Tab')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'answer-0')
 await p.keyboard.press('Tab')
 assert.equal(await p.evaluate(()=>document.activeElement.closest('[role=tabpanel]')?.id),'answer-0')
 await p.waitForTimeout(220)
 const drift=await p.evaluate(()=>{cancelAnimationFrame(window.sampleFrame);return window.largest})
 console.log(width,'max movement',drift,'px')
 assert(drift<.1)
 assert.deepEqual(errors,[])
 await p.close()
}
}finally{await b.close()}
