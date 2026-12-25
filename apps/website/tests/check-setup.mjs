/* Installation switcher, copy confirmation and FAQ. EVIDENCE=1 also writes frame strips to review/setup. */
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const base=(process.env.SITE_URL || 'http://localhost:4972')+'/',out='review/setup/'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const errors=[]
async function open({width=1440,at='#help',motion='no-preference',paused=false,clipboard='ok',path='',clock=false}={}){
 const touch=width<=860
 const c=await b.newContext({viewport:{width,height:900},hasTouch:touch,isMobile:touch,reducedMotion:motion})
 const p=await c.newPage()
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(width+' '+e.message))
 await p.addInitScript(({paused,clipboard,clock})=>{
  if(paused)localStorage.setItem('bc-pause','true')
  window.copies=[];window.pendingCopies=[]
  const writeText=text=>{
   window.copies.push(text)
   if(clipboard==='denied')return Promise.reject(new DOMException('denied','NotAllowedError'))
   if(clipboard==='slow')return new Promise((yes,no)=>window.pendingCopies.push({yes,no}))
   return Promise.resolve()
  }
  Object.defineProperty(navigator,'clipboard',{value:clipboard==='missing'?undefined:{writeText}})
  if(!clock)return
  /* Steps rAF, CSS and WAAPI together so each captured frame is an exact time. */
  let now=0,id=0;const queue=new Map
  const realNow=performance.now.bind(performance),raf=requestAnimationFrame.bind(window),caf=cancelAnimationFrame.bind(window)
  performance.now=()=>window.stepping?now:realNow()
  window.requestAnimationFrame=f=>{if(!window.stepping)return raf(f);queue.set(--id,f);return id}
  window.cancelAnimationFrame=i=>i<0?queue.delete(i):caf(i)
  window.stepTo=t=>{now=t;const due=[...queue.values()];queue.clear();due.forEach(f=>f(t));document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})}
 },{paused,clipboard,clock})
 await p.goto(base+path)
 await p.evaluate(()=>document.fonts.ready)
 if(!path){
  await p.locator(at).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await p.waitForTimeout(250)
 }
 p.press_=async s=>touch?p.tap(s):p.click(s)
 return p
}
const watch=p=>p.evaluate(()=>{
 const targets=[...document.querySelectorAll('#install,.methods,.methods [data-method],.method-stack,.method-stack>div,.command,.command code,#copy,.release-link,.connect,.connect p:not(.finish-ghost),#help,#help h2,.questions,.questions button,.answers,.answers [role=tabpanel],.answers p,footer')]
 const read=()=>targets.map(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}).flat().concat(scrollX,scrollY,document.documentElement.scrollHeight,document.documentElement.scrollWidth)
 const start=read()
 window.drift=0;window.samples=0
 const tick=()=>{window.samples++;window.drift=Math.max(window.drift,...read().map((v,i)=>Math.abs(v-start[i])));window.watcher=requestAnimationFrame(tick)}
 tick()
})
const drift=async p=>{const r=await p.evaluate(()=>{cancelAnimationFrame(window.watcher);return [window.drift,window.samples]});assert(r[1]>20);return r[0]}
const settled=(p,panel)=>p.waitForFunction(id=>!document.querySelector('[data-wipe]')&&getComputedStyle(document.getElementById(id)).visibility==='visible',panel)
const active=p=>p.evaluate(()=>document.activeElement.id||document.activeElement.className||document.activeElement.textContent)
const dropOffset=p=>p.evaluate(()=>{const d=document.querySelector('.question-drop').getBoundingClientRect(),r=document.querySelector('[role=tab][aria-selected=true]').getBoundingClientRect();return Math.abs(d.y+d.height/2-(r.y+(r.height-1)/2))})

const checks={}
for(const width of [1440,1024,860,390,320])checks['geometry '+width]=async()=>{
 const p=await open({width})
 await watch(p)
 for(const [i,pause] of [[1,0],[0,0],[2,60],[1,20],[0,90],[2,0],[1,300],[2,0]]){
  await p.press_('#question-'+i)
  assert.equal(await p.getAttribute('#question-'+i,'aria-selected'),'true')
  assert.equal(await p.getByRole('tabpanel').count(),1)
  assert.equal(await p.getByRole('tabpanel').getAttribute('id'),'answer-'+i)
  await p.waitForTimeout(pause)
 }
 await settled(p,'answer-2');await p.waitForTimeout(450)
 assert(await dropOffset(p)<.6,'drop missed its row')
 assert(await drift(p)<.1,'FAQ moved')
 await p.locator('.setup').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await p.waitForTimeout(100);await watch(p)
 for(const [m,pause] of [['manual',0],['terminal',50],['manual',90],['terminal',0],['manual',380],['terminal',380]]){
  await p.press_(`[data-method=${m}]`)
  assert.equal(await p.getAttribute(`[data-method=${m}]`,'aria-pressed'),'true')
  assert.equal(await p.locator('.method-stack>div:not([inert])').getAttribute('id'),m+'-install')
  await p.waitForTimeout(pause)
 }
 await p.press_('#copy');await p.waitForSelector('.copied');await p.waitForTimeout(500)
 const moved=await drift(p)
 assert(moved<.1,'installer moved '+moved)
 const text=await p.textContent('#finish-path')
 assert.equal(text,'Paste the path and choose Trust and Use.')
}
checks['motion is continuous']=async()=>{
 const p=await open({clock:true})
 const r=await p.evaluate(()=>{
  const tab=i=>document.getElementById('question-'+i),panel=i=>document.getElementById('answer-'+i)
  const slice=i=>['--start','--end'].map(v=>parseFloat(panel(i).style.getPropertyValue(v)))
  const y=()=>document.querySelector('.question-drop').getBoundingClientRect().y
  window.stepping=true
  const rest=y();tab(1).click();stepTo(0)
  const first={moved:Math.abs(y()-rest),incoming:slice(1),old:slice(0)}
  const seams=[]
  for(const t of [30,60,90,120]){stepTo(t);seams.push(Math.abs(slice(1)[1]-slice(0)[0]))}
  const before=[slice(0),slice(1),y()]
  tab(0).click()
  const after=[slice(0),slice(1),y()]
  stepTo(150);const back=Math.abs(slice(1)[1]-slice(0)[0])
  tab(2).click()
  const third={count:document.querySelectorAll('.answers [data-wipe]').length,selected:document.querySelectorAll('[role=tab][aria-selected=true]').length,live:document.querySelectorAll('.answers [role=tabpanel]:not([inert]):not([aria-hidden])').length}
  stepTo(2000)
  return {first,seams,before,after,back,third,left:document.querySelectorAll('[data-wipe]').length}
 })
 assert(r.first.moved<1,'drop jumped');assert(r.first.incoming[1]<0,'answer flashed in')
 assert(Math.max(...r.seams,r.back)<.01,'gap or overlap between answers')
 assert.deepEqual(r.after.slice(0,2),r.before.slice(0,2));assert(Math.abs(r.after[2]-r.before[2])<1,'drop jumped on reversal')
 assert.deepEqual(r.third,{count:3,selected:1,live:1});assert.equal(r.left,0)
 const m=await p.evaluate(()=>{
  stepTo(0);document.querySelector('[data-method=manual]').click();stepTo(100)
  const rule=()=>getComputedStyle(document.querySelector('.method-rule')).clipPath
  const edge=()=>[...document.querySelectorAll('#install [data-wipe]')].map(e=>e.style.getPropertyValue('--start')+e.style.getPropertyValue('--end'))
  const a=[rule(),edge()];document.querySelector('[data-method=terminal]').click();const c=[rule(),edge()]
  const ids=[...document.querySelectorAll('[id]')].map(e=>e.id)
  const ghosts=document.querySelectorAll('.finish-ghost:not([hidden])').length
  stepTo(3000)
  return {a,c,dupes:ids.length-new Set(ids).size,ghosts,after:document.querySelectorAll('.finish-ghost:not([hidden]),.wiping').length}
 })
 const px=s=>s.match(/[\d.]+/g).map(Number)
 px(m.a[0]).forEach((v,i)=>assert(Math.abs(v-px(m.c[0])[i])<1,'underline jumped'))
 assert.deepEqual(m.a[1],m.c[1]);assert.deepEqual([m.dupes,m.ghosts,m.after],[0,2,0])
}
checks['keyboard']=async()=>{
 const p=await open()
 await p.focus('#question-0')
 for(const [key,i] of [['ArrowDown',1],['ArrowDown',2],['ArrowUp',1],['End',2],['ArrowDown',0],['ArrowUp',2],['Home',0],['Enter',0],['Space',0],['ArrowDown',1]]){
  await p.keyboard.press(key)
  assert.equal(await active(p),'question-'+i)
  assert.equal(await p.getByRole('tabpanel').getAttribute('id'),'answer-'+i)
 }
 /* Tab during the wipe: the leaving answer still shows its link, which must stay unreachable. */
 await p.keyboard.press('Home');await p.keyboard.press('ArrowDown')
 await p.keyboard.press('Tab');assert.equal(await active(p),'answer-1')
 await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>!!document.activeElement.closest('footer')),true)
 await p.keyboard.press('Shift+Tab');await p.keyboard.press('Shift+Tab');assert.equal(await active(p),'question-1')
 await p.keyboard.press('Home');await p.keyboard.press('Tab');await p.keyboard.press('Tab')
 assert.equal(await p.evaluate(()=>document.activeElement.textContent),'build from source')
 await p.focus('#question-0')
 for(let i=0;i<8;i++)await p.keyboard.down('ArrowDown')
 await p.keyboard.up('ArrowDown')
 assert.equal(await active(p),'question-2');await p.waitForTimeout(500);assert(await dropOffset(p)<.6)
 await p.focus('[data-method=manual]')
 await p.keyboard.press('Space');assert.equal(await active(p),'Manual')
}
checks['installer keyboard']=async()=>{
 const p=await open({at:'#install'})
 await p.focus('[data-method=manual]');await p.keyboard.press('Enter')
 assert.equal(await p.getAttribute('[data-method=manual]','aria-pressed'),'true')
 await p.keyboard.press('Tab');assert.equal(await active(p),'release-link')
 await p.focus('[data-method=terminal]');await p.keyboard.press('Space')
 assert.equal(await p.getAttribute('[data-method=terminal]','aria-pressed'),'true')
 await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.dataset.method),'manual')
 await p.keyboard.press('Tab');assert.equal(await active(p),'copy')
 await p.keyboard.press('Enter');await p.waitForSelector('.copied');assert.equal(await active(p),'copy')
}
for(const width of [1440,390])checks['copy succeeds '+width]=async()=>{
 const p=await open({width,at:'#install'})
 const size=()=>p.locator('#copy').evaluate(e=>[e.offsetWidth,e.offsetHeight,e.getAttribute('aria-label')])
 const start=await size()
 await p.press_('#copy');await p.waitForSelector('.copied')
 assert.deepEqual(await p.evaluate(()=>window.copies),['npx t3extensions install @decocereus/blood-code'])
 assert.equal(await p.textContent('#status'),'Install command copied.')
 await p.waitForTimeout(400);assert.deepEqual(await size(),start)
 const faces=()=>p.locator('.copy-face').evaluateAll(els=>els.map(e=>getComputedStyle(e).opacity))
 assert.deepEqual(await faces(),['0','1'])
 await p.locator('.setup').screenshot({path:out+'copied-'+width+'.png'})
 const held=await p.evaluate(async()=>{
  const setup=document.querySelector('.setup'),done=()=>new Promise(f=>new MutationObserver((_,o)=>{if(!setup.classList.contains('copied')){o.disconnect();f()}}).observe(setup,{attributeFilter:['class']}))
  await new Promise(f=>setTimeout(f,900))
  const again=performance.now();document.querySelector('#copy').click();await done()
  return performance.now()-again
 })
 assert(held>2550,'second copy must restart the timer, held '+held)
 await p.waitForTimeout(500);assert.deepEqual(await faces(),['1','0']);assert.equal(await p.textContent('#status'),'')
}
for(const [clipboard,width] of [['denied',320],['missing',1440]])checks['copy '+clipboard]=async()=>{
 const p=await open({width,clipboard,at:'#install'})
 await p.press_('#copy');await p.waitForSelector('#status.failed',{state:'attached'})
 assert.equal(await p.locator('.copied').count(),0)
 assert.equal(await p.evaluate(()=>getSelection().toString().trim()),'npx t3extensions install @decocereus/blood-code')
 await p.waitForTimeout(300)
 await p.locator('.setup').screenshot({path:out+'copy-'+clipboard+'.png'})
 const clear=await p.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('#status'));return document.querySelector('.connect').getBoundingClientRect().y-r.getBoundingClientRect().bottom})
 assert(clear>=6,'message is too close to the next step: '+clear)
}
for(const end of ['yes','no'])checks['late clipboard '+end]=async()=>{
 const p=await open({clipboard:'slow',at:'#install'})
 await p.click('#copy');await p.click('[data-method=manual]')
 await p.evaluate(end=>window.pendingCopies[0][end](new Error('late')),end)
 await p.waitForTimeout(80)
 assert.equal(await p.locator('.copied,.failed').count(),0);assert.equal(await p.textContent('#status'),'')
 assert.equal(await p.evaluate(()=>getSelection().toString()),'')
}
for(const mode of ['reduced','paused'])checks[mode]=async()=>{
 const p=await open(mode==='reduced'?{motion:'reduce'}:{paused:true})
 const still=()=>p.evaluate(()=>[document.querySelectorAll('[data-wipe],.wiping').length,document.getAnimations().filter(a=>a.effect.target?.closest('#help,#install')).length])
 for(const i of [2,0,1]){
  await p.evaluate(i=>document.getElementById('question-'+i).click(),i)
  assert.deepEqual(await still(),[0,0]);assert(await dropOffset(p)<.6)
 }
 for(const m of ['manual','terminal']){await p.evaluate(m=>document.querySelector(`[data-method=${m}]`).click(),m);assert.deepEqual(await still(),[0,0])}
 await p.click('#copy');await p.waitForSelector('.copied');assert.deepEqual(await still(),[0,0])
}
checks['pausing mid-wipe']=async()=>{
 const p=await open()
 const r=await p.evaluate(async()=>{
  document.getElementById('question-2').click();document.querySelector('[data-method=manual]').click()
  await new Promise(f=>setTimeout(f,60))
  const during=document.querySelectorAll('[data-wipe]').length
  document.querySelector('#pause').click()
  return [during>0,document.querySelectorAll('[data-wipe],.wiping').length,document.getAnimations().filter(a=>a.effect.target?.closest('#help,#install')).length]
 })
 assert.deepEqual(r,[true,0,0]);assert(await dropOffset(p)<.6)
}
checks['resize and semantics']=async()=>{
 const p=await open()
 await p.click('#question-2');await p.setViewportSize({width:700,height:900})
 for(let i=0;i<20&&await dropOffset(p)>=.6;i++)await p.waitForTimeout(100)
 assert(await dropOffset(p)<.6)
 assert.equal(await p.locator('[role=tablist]>:not([role=tab]):not([aria-hidden=true])').count(),0)
 assert.equal(await p.locator('#help button *:not(span,svg,path,use),#install button *:not(span,svg,path,use)').count(),0)
}
checks['other pages']=async()=>{for(const path of ['icons/','mono/']){const p=await open({path});await p.waitForTimeout(300);await p.close()}}
checks['focus rings']=async()=>{
 const p=await open()
 await p.focus('#question-0');await p.keyboard.press('ArrowDown');await p.waitForTimeout(500)
 await p.locator('#help').screenshot({path:out+'focus-question.png'})
 await p.keyboard.press('Tab');await p.locator('#help').screenshot({path:out+'focus-answer.png'})
}
if(process.env.EVIDENCE)for(const width of [1440,390])for(const [name,area,target] of [['faq','#help','#question-2'],['method','.setup','[data-method=manual]'],['copy','.setup','#copy']])checks[`evidence ${name} ${width}`]=async()=>{
 const p=await open({width,at:area,clock:true})
 await p.evaluate(async s=>{window.stepping=true;document.querySelector(s).click();await new Promise(f=>setTimeout(f));stepTo(0)},target)
 for(const t of [0,40,80,120,180,260,700]){await p.evaluate(t=>stepTo(t),t);await p.locator(area).screenshot({path:`${out}${name}-${width}-${String(t).padStart(3,'0')}ms.png`,animations:'allow'})}
}

const queue=Object.entries(checks),failed=[]
try{
 await Promise.all(Array.from({length:4},async()=>{
  for(let job;job=queue.shift();){
   try{await job[1]();console.log('ok  ',job[0])}
   catch(e){failed.push(job[0]);console.log('FAIL',job[0],e.message.slice(0,900))}
  }
 }))
}finally{await b.close()}
assert.deepEqual(errors,[]);assert.deepEqual(failed,[])
