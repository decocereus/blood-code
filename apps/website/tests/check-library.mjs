import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
const base=(process.env.SITE_URL || 'http://localhost:4972'),out='review/library/'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const errors=[],report={},failed=[]
let checks=0
const started=performance.now(),only=process.argv[2]
// Every section has its own page in the same browser.
async function section(name,run){
 if(only&&!new RegExp(only).test(name))return
 const t=performance.now()
 try{await run();console.log('ok  ',name,Math.round(performance.now()-t)+'ms')}
 catch(e){failed.push(name);console.log('FAIL',name,e.message.slice(0,700),(e.stack.match(/check-library.mjs:\d+/g)||[]).slice(-3).join(' '))}
}
const ok=(value,message)=>{assert(value,message);checks++}
const same=(a,b,message='')=>{assert.deepEqual(a,b,message+' got '+JSON.stringify(a)?.slice(0,300)+' want '+JSON.stringify(b)?.slice(0,300));checks++}
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function open(path,{width=1440,touch=false,reduced=false,before=false,routes}={}){
 const context=await browser.newContext({viewport:{width,height:900},hasTouch:touch,isMobile:touch,reducedMotion:reduced?'reduce':'no-preference',permissions:['clipboard-read','clipboard-write']})
 const p=await context.newPage()
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push([path,width,e.message]))
 if(before)for(const type of ['js','css'])await p.route('**/motion/library.'+type,r=>r.fulfill({path:'tests/fixtures/library/library.'+type}))
 if(routes)await routes(p)
 await p.addInitScript(()=>{
  window.sounds=0;window.direct=0
  // Playwright's own evaluate calls count as gestures, so only real input activates the page here.
  let acted=false
  for(const type of ['pointerdown','keydown'])addEventListener(type,()=>{acted=true},true)
  Object.defineProperty(navigator,'userActivation',{value:{get hasBeenActive(){return acted}}})
  for(const proto of [OscillatorNode.prototype,AudioBufferSourceNode.prototype]){
   const start=proto.start
   proto.start=function(...args){window.sounds++;return start.apply(this,args)}
  }
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(to,...rest){if(to===this.context.destination)window.direct++;return connect.call(this,to,...rest)}
  // Position, turn and size of every moving part, in icon units.
  window.parts=svg=>[...svg.querySelectorAll('.bi-body,.bi-part,.bi-blood')].map(el=>{const t=getComputedStyle(el).transform;return t==='none'?[1,0,0,1,0,0]:t.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number)})
  window.distance=(a,b)=>Math.max(0,...a.map((m,i)=>Math.hypot(...m.map((v,j)=>(v-b[i][j])*(j<4?12:1)))))
  window.record=svg=>{
   const log=[],t0=performance.now();let on=true
   ;(function frame(){log.push([performance.now()-t0,parts(svg)]);if(on)requestAnimationFrame(frame)})()
   return ()=>{on=false;const steps=[];for(let i=1;i<log.length;i++)steps.push([log[i][0],log[i][0]-log[i-1][0],distance(log[i][1],log[i-1][1])]);return steps}
  }
 })
 await p.goto(base+path)
 await p.evaluate(()=>document.fonts.ready)
 if(path==='/icons/')await p.waitForSelector('#total:not(:empty)')
 return p
}
const close=p=>p.context().close()
const heard=p=>p.evaluate(()=>window.sounds)
const icon=name=>`.strip [data-icon="${name}"]`
const middle=async(p,selector)=>{
 await p.locator(selector).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
 const b=await p.locator(selector).boundingBox();return [b.x+b.width/2,b.y+b.height/2]
}
const still=(p,selector)=>p.locator(selector+' svg').first().evaluate(s=>!s.classList.contains('blood-icon-go')&&!s.getAnimations({subtree:true}).length&&distance(parts(s),parts(s).map(()=>[1,0,0,1,0,0]))<.01)

try{
/* Leaving, repeating and re-entering a gesture must continue from the pose on screen. */
await section('continuity',async()=>{
const jumps={}
await Promise.all([true,false].map(async before=>{
 const p=await open('/icons/',{before}),side=jumps[before?'before':'after']={}
 for(const name of ['bell','rocket','flame','audio-lines','folder-open','git-branch']){
  side[name]={}
  for(const gesture of ['leave','press']){
   const [x,y]=await middle(p,icon(name))
   await p.mouse.move(3,400);await sleep(650)
   await p.locator(icon(name)+' svg').evaluate(s=>{window.stop=record(s);window.act=0})
   await p.mouse.move(x,y);await sleep(290)
   await p.evaluate(g=>{const t=performance.now();window.t0=t;document.addEventListener(g==='leave'?'pointerout':'click',()=>{window.act=performance.now()-t},{once:true,capture:true})},gesture)
   const start=await p.evaluate(()=>performance.now())
   if(gesture==='leave')await p.mouse.move(3,400)
   else{await p.mouse.down();await p.mouse.up()}
   await sleep(420)
   // The largest change between two frames around the turn, scaled to one 60Hz frame.
   side[name][gesture]=await p.evaluate(()=>{const s=stop();const base=s.at(-1)[0]-(performance.now()-window.t0);return Math.max(...s.filter(r=>r[0]>base+act-20&&r[0]<base+act+70).map(r=>r[2]/Math.max(1,r[1]/16.7)))}).then(v=>+v.toFixed(2))
  }
 }
 if(!before){
  await p.mouse.move(3,400)
  await sleep(1500)
  for(const name of Object.keys(side))ok(await still(p,icon(name)),name+' did not come to rest')
 }
 await close(p)
}))
report.jumps=jumps
console.log('Largest step at the turn, icon units per frame');console.table(Object.fromEntries(Object.keys(jumps.after).map(n=>[n,{leaveBefore:jumps.before[n].leave,leaveAfter:jumps.after[n].leave,pressBefore:jumps.before[n].press,pressAfter:jumps.after[n].press}])))
for(const name in jumps.after)for(const g of ['leave','press'])ok(jumps.after[name][g]<3.2,`${name} ${g} jumped ${jumps.after[name][g]}`)
})
const rest=[]

/* Pointer, keyboard and sound on both pages with icons. */
for(const path of ['/','/icons/'])rest.push(()=>section('input '+path,async()=>{
 const p=await open(path)
 const [x,y]=await middle(p,icon('bell'))
 await p.mouse.move(x,y);await sleep(100)
 same(await heard(p),0,'hover before a gesture is silent')
 await p.mouse.move(3,y);await p.keyboard.press('Shift');await p.mouse.click(3,y)
 let n=await heard(p)
 const makes=async(count,label,act)=>{const a=await heard(p);await act();await sleep(120);same(await heard(p)-a,count,path+' '+label)}
 await makes(3,'hover once',()=>p.mouse.move(x,y,{steps:4}))
 await makes(0,'move inside',()=>p.mouse.move(x+9,y+7,{steps:5}))
 await makes(3,'click once',()=>p.mouse.click(x+9,y+7))
 await makes(0,'leave',()=>p.mouse.move(3,y))
 await p.locator(icon('rocket')).focus();await sleep(150)
 await makes(3,'focus once',async()=>{await p.keyboard.press('Shift+Tab')})
 await makes(3,'Enter once',()=>p.keyboard.press('Enter'))
 await makes(3,'Space once',()=>p.keyboard.press('Space'))
 await makes(3,'held Enter',async()=>{for(let i=0;i<6;i++)await p.keyboard.down('Enter');await p.keyboard.up('Enter')})
 await p.keyboard.press('ArrowRight')
 same(await p.evaluate(()=>document.activeElement.dataset.icon),'rocket')
 await p.keyboard.press('End');await p.keyboard.press('ArrowRight')
 ok(await p.evaluate(()=>document.activeElement===[...document.querySelectorAll('.strip [data-icon]')].at(-1)))
 await p.keyboard.press('Home')
 same(await p.evaluate(()=>document.activeElement.dataset.icon),'bell')
 await p.evaluate(()=>document.activeElement.blur());await sleep(1600)
 ok(await still(p,icon('bell')),'blur settles')
 // A fast sweep and a burst of clicks end at rest with nothing left over.
 for(let i=0;i<5;i++)for(const name of ['bell','rocket','bug','terminal']){const [a,b]=await middle(p,icon(name));await p.mouse.move(a,b)}
 for(let i=0;i<12;i++)await p.mouse.click(x,y,{delay:4})
 await p.mouse.move(3,y);await sleep(1700)
 for(const name of ['bell','rocket','bug','terminal'])ok(await still(p,icon(name)),name+' after a sweep')
 same(await p.evaluate(()=>window.direct),1,'only the shared output reaches the speakers')
 await p.locator('.sound').click();n=await heard(p)
 await p.mouse.click(x,y);await p.mouse.move(3,y);await p.mouse.move(x,y);await sleep(100)
 same(await heard(p),n,'muted')
 await p.locator('.sound').click()
 // Pausing clears a gesture in flight.
 await p.mouse.click(x,y);await sleep(200)
 await p.evaluate(()=>document.querySelector('#pause').click())
 ok(await still(p,icon('bell')),'pause stops at once')
 await p.mouse.move(3,y);await p.mouse.click(x,y);await sleep(60)
 ok(await still(p,icon('bell')),'paused click stays still')
 if(path==='/'){
  await p.locator('.glyphs button').first().click()
  same(await p.locator('.glyphs').evaluate(g=>g.getAnimations({subtree:true}).length),0)
  same(await p.locator('.glyphs button').first().textContent(),'O')
 }
 await p.evaluate(()=>document.querySelector('#pause').click())
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.mouse.move(3,y);await p.mouse.click(x,y);await sleep(60)
 ok(await still(p,icon('bell')),'reduced motion stays still')
 await p.emulateMedia({reducedMotion:'no-preference'})
 // Bug, terminal, rocket with a mouse, then with keys.
 for(const mode of ['mouse','keys']){
  await sleep(1500)
  for(const name of ['bug','terminal','rocket'])mode==='mouse'?await p.locator(icon(name)).click():await p.locator(icon(name)).press('Enter')
  await sleep(250)
  const jumping=await p.evaluate(()=>[...document.querySelectorAll('.strip .blood-icon')].filter(s=>new DOMMatrix(getComputedStyle(s).transform).f<-7).length)
  ok(jumping>=2,mode+' easter egg '+jumping)
 }
 await close(p)
}))

/* Touch plays once, returns by itself and leaves no hover behind. */
for(const width of [320,390])rest.push(()=>section('touch '+width,async()=>{
 const p=await open('/',{width,touch:true})
 await p.locator(icon('bell')).scrollIntoViewIfNeeded()
 await p.locator(icon('bell')).tap();await sleep(80)
 same(await heard(p),3,'tap once')
 ok(await p.locator(icon('bell')+' svg').evaluate(s=>s.classList.contains('blood-icon-go')))
 await sleep(1700)
 ok(await still(p,icon('bell')),'tap settles')
 same(await p.locator(icon('bell')).evaluate(e=>[getComputedStyle(e.querySelector('svg')).transform,getComputedStyle(e.querySelector('span')).color]),['none',await p.locator(icon('flame')+' span').evaluate(e=>getComputedStyle(e).color)],'no sticky hover')
 for(const name of ['bug','terminal','rocket'])await p.locator(icon(name)).tap()
 await sleep(250)
 ok(await p.evaluate(()=>[...document.querySelectorAll('.strip svg')].some(s=>new DOMMatrix(getComputedStyle(s).transform).f<-7)),'touch easter egg')
 const boxes=()=>p.locator('.glyphs').evaluate(g=>[g,...g.children].map(e=>{const r=e.getBoundingClientRect();return [e.offsetLeft,r.width,r.height].map(v=>+v.toFixed(1))}))
 const first=await boxes()
 for(const key of await p.locator('.glyphs button').all())await key.tap()
 await p.locator('.quick-weight input').evaluate(i=>{i.value=700;i.dispatchEvent(new Event('input',{bubbles:true}))});await sleep(400)
 same(await boxes(),first,'pairs and weights keep their boxes')
 await close(p)
}))

/* Type on the home page. */
rest.push(()=>section('type home',async()=>{
 const p=await open('/'),key=p.locator('.glyphs button').first()
 await middle(p,'.glyphs')
 const look=()=>key.evaluate(k=>['::before','::after'].map(s=>+getComputedStyle(k,s).opacity))
 same(await look(),[1,0])
 await key.click();same(await key.textContent(),'O');same(await key.getAttribute('aria-pressed'),'true')
 await sleep(400);same(await look(),[0,1])
 await p.locator('.glyphs').screenshot({path:out+'glyphs.png'})
 const turn=await key.evaluate(async k=>{
  const read=()=>+getComputedStyle(k,'::before').opacity,frame=()=>new Promise(requestAnimationFrame)
  k.click();const steps=[];let last=read()
  for(let i=0;i<24;i++){await frame();if(i===4)k.click();const now=read();steps.push(Math.abs(now-last));last=now}
  return [Math.max(...steps),steps.length]
 })
 ok(turn[0]<.6,'pair reverses midway '+turn)
 for(let i=0;i<15;i++)await key.click({delay:1})
 same(await key.textContent(),await key.getAttribute('aria-pressed')==='true'?'O':'0')
 const slider=p.locator('.quick-weight input')
 await slider.press('Home');await slider.press('End')
 same(await p.locator('.glyphs').evaluate(e=>getComputedStyle(e).fontWeight),'700')
 const mid=await key.evaluate(e=>+getComputedStyle(e).fontWeight)
 ok(mid<700,'the drawn weight follows '+mid);await sleep(300)
 same(await key.evaluate(e=>getComputedStyle(e).fontWeight),'700')
 let n=await heard(p)
 await slider.evaluate(e=>e.focus());await sleep(200)
 for(let i=0;i<20;i++)await p.keyboard.down('ArrowLeft')
 await p.keyboard.up('ArrowLeft');await sleep(50)
 same(await heard(p)-n,2,'a held arrow key makes one sound')
 const box=await slider.boundingBox();n=await heard(p);await sleep(200)
 await p.mouse.move(box.x+2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x+box.width-2,box.y+box.height/2,{steps:30});await p.mouse.up()
 const drag=await heard(p)-n
 ok(drag>=5&&drag<=8,'drag ticks at weights '+drag)
 // Leave for another page and come back.
 await p.locator('.samples .textlink').click();await p.waitForURL('**/icons/');await p.goBack();await sleep(400)
 same(await p.evaluate(()=>[document.querySelector('.quick-weight input').value,document.querySelector('.quick-weight output').value,getComputedStyle(document.querySelector('.glyphs')).fontWeight].map(Number)).then(v=>new Set(v).size),1,'slider and type agree after Back')
 await close(p)
}))

/* The library. Its frame does not move at any width, whatever it contains. */
for(const width of [1440,1080,801,768,601,390,320])rest.push(()=>section('frame '+width,async()=>{
 const p=await open('/icons/',{width,touch:width<600})
 const frame=()=>p.evaluate(()=>['#library','#prev','#next','.chosen','#display','#iconname','#copy-svg','#save-svg','.install-icons'].map(s=>{const r=document.querySelector(s).getBoundingClientRect(),v=[r.y+scrollY,r.height];if(s!=='#iconname')v.push(r.x,r.width);return [s,...v.map(Math.round)]}))
 const first=await frame()
 same(await p.locator('#display').evaluate(e=>e.getAnimations({subtree:true}).length),0,'the first drawing does not flash')
 if([1440,390].includes(width))await p.screenshot({path:out+'after-icons-'+width+'.png'})
 for(const q of ['chevrons-from-axis-dashed','no-such','square-arrow','bell','circle','']){
  await p.fill('#search',q);await sleep(q==='circle'?280:60)
  same(await frame(),first,width+' moved for '+q)
  same(await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#iconname').scrollWidth<=document.querySelector('.chosen').clientWidth]),[width,true])
  const cut=await p.evaluate(()=>[...document.querySelectorAll('#library span')].filter(s=>s.scrollHeight>s.clientHeight+1).map(s=>s.textContent))
  // Only the longest names run past three lines on the narrowest tiles. They read in full beside the drawing.
  ok(cut.every(n=>n.length>26),width+' cuts '+cut)
 }
 await p.fill('#search','chevrons-from-axis-dashed');await sleep(300)
 if([1440,390].includes(width))await p.locator('.iconlab').screenshot({path:out+'long-names-'+width+'.png'})
 await close(p)
}))
rest.push(()=>section('library',async()=>{
 const p=await open('/icons/')
 const names=JSON.parse(readFileSync('dist/icons/names.json'))
 const svgOf=name=>{const i=names.indexOf(name);return JSON.parse(readFileSync('dist/icons/set-'+Math.floor(i/64)+'.json'))[i%64]}
 const shown=()=>p.evaluate(()=>[...document.querySelectorAll('#library [data-icon]')].map(e=>e.dataset.icon))
 const parsed=(p,s)=>p.evaluate(s=>{const t=document.createElement('template');t.innerHTML=s;return t.innerHTML},s)
 // Copy and Download hand over the original drawing.
 for(const name of ['bell','rocket','git-branch']){
  await p.locator(icon(name)).click();await p.click('#copy-svg');await p.waitForFunction(()=>document.querySelector('#iconstatus').textContent==='SVG copied')
  const copied=await p.evaluate(()=>navigator.clipboard.readText())
  same(copied,await parsed(p,svgOf(name)),name+' copied')
  const wait=p.waitForEvent('download');await p.click('#save-svg')
  const d=await wait;same(d.suggestedFilename(),name+'.svg')
  const text=readFileSync(await d.path(),'utf8')
  same(text.replace(/<metadata>[\s\S]*?<\/style>/,''),copied);ok(text.includes('MIT License')&&text.includes('@keyframes bi-swing'))
 }
 // Selection changes rapidly and ends with one drawing.
 for(let i=0;i<4;i++)for(const name of ['bell','flame','zap','cpu'])await p.locator(icon(name)).click({delay:1})
 await sleep(60);await p.screenshot({path:out+'selection-midway.png'});await sleep(500)
 same(await p.evaluate(()=>[document.querySelectorAll('#display svg').length,document.querySelector('#iconname').textContent,document.querySelectorAll('#library [aria-pressed=true]').length]),[1,'cpu',1])
 // The large drawing replays with one sound by pointer and by key.
 await sleep(1200)
 await p.locator(icon('bell')).click();await p.mouse.move(3,400);await sleep(1600)
 let n=await heard(p)
 await p.click('#display');await sleep(80)
 same(await heard(p)-n,3,'replay once');ok(await p.locator('#display svg').evaluate(s=>s.classList.contains('blood-icon-go')))
 await p.mouse.move(3,400);await sleep(1500);n=await heard(p)
 await p.locator('#display').focus();await p.keyboard.press('Space');await sleep(80)
 same(await heard(p)-n,3,'replay by key');same(await p.getAttribute('#display','aria-label'),'Replay bell')
 // Search keeps matching buttons and never shows an empty frame.
 await p.fill('#search','b');await sleep(300)
 await p.fill('#search','');await sleep(300)
 await p.evaluate(()=>{
  window.bellNode=document.querySelector('#library [data-icon=bell]');window.emptyFrames=0;window.watching=true
  ;(function f(){
   const seen=[...document.querySelectorAll('.picker .sample')].reduce((sum,e)=>sum+getComputedStyle(e).opacity*(e.closest('.strip-ghost')?getComputedStyle(e.closest('.strip-ghost')).opacity:1),0)
   if(seen<.5)window.emptyFrames++
   if(watching)requestAnimationFrame(f)
  })()
 })
 await p.locator('#search').pressSequentially('bell',{delay:25});await sleep(300)
 ok(await p.evaluate(()=>window.bellNode===document.querySelector('#library [data-icon=bell]')),'the bell is the same button')
 same((await shown())[0],'bell');same(await p.textContent('#iconname'),'bell')
 for(let i=0;i<4;i++)await p.keyboard.press('Backspace')
 await sleep(300);same((await shown()).slice(0,3),['bell','rocket','bug'])
 // Rapid paging, both ways.
 for(let i=0;i<9;i++)await p.click('#next',{delay:1})
 await p.waitForFunction(()=>document.querySelector('#total').textContent.startsWith('109'))
 same(await shown(),names.slice(108,120))
 for(let i=0;i<4;i++)await p.click('#prev',{delay:1})
 await sleep(60);await p.screenshot({path:out+'paging-midway.png'})
 await sleep(400);same(await shown(),names.slice(60,72));same(await p.locator('.strip-ghost').count(),0)
 same(await p.evaluate(()=>{watching=false;return emptyFrames}),0,'no empty frames')
 // The final page is reachable and the focus moves off a button that turns off.
 await p.fill('#search','git');await sleep(300)
 const bells=names.filter(x=>x.includes('git')),pages=Math.ceil(bells.length/12)
 ok(pages>1,'needs two pages')
 await p.locator('#next').focus();for(let i=1;i<pages;i++){await p.keyboard.press('Enter');await sleep(150)}
 same(await p.evaluate(()=>document.activeElement.id),'prev');same((await shown()).length,bells.length-(pages-1)*12)
 await p.locator('#search').focus();await p.keyboard.press('ArrowDown')
 ok(await p.evaluate(()=>document.activeElement.matches('#library [data-icon]:first-child')))
 // A tile that turns up under a resting pointer stays quiet.
 await p.fill('#search','');await sleep(300)
 const [x,y]=await middle(p,'#library [data-icon="cpu"]');await p.mouse.move(x,y);await sleep(200);n=await heard(p)
 await p.evaluate(()=>{const s=document.querySelector('#search');s.value='arrow';s.dispatchEvent(new Event('input'))});await sleep(400)
 same(await heard(p),n,'no sound from a changed page');await p.mouse.move(x+3,y+2);await sleep(60);ok(await heard(p)>n,'a real move speaks')
 await close(p)
}))
/* Late and failed files. */
rest.push(()=>section('network',async()=>{
 let fail=true
 const p=await open('/icons/',{routes:p=>p.route('**/icons/set-*.json',async r=>{
  const key=+r.request().url().match(/set-(\d+)/)[1]
  if(key===1&&fail){fail=false;return r.abort()}
  await sleep(key===0?500:key%3*60);return r.continue()
 })})
 await p.fill('#search','rocket');await p.fill('#search','zoom');await sleep(1300)
 ok((await p.evaluate(()=>[...document.querySelectorAll('#library [data-icon]')].every(e=>e.dataset.icon.includes('zoom')))),'the last search wins')
 await p.fill('#search','');await sleep(700)
 for(let i=0;i<6;i++){await p.click('#next');await sleep(90)}
 await sleep(400)
 await p.click('#prev');await sleep(700);await p.click('#next');await sleep(700)
 ok(/^\d+–\d+ of 2234$/.test(await p.textContent('#total')),'a failed file is asked for again')
 same(await p.getAttribute('#library','aria-busy'),null)
 await close(p)
}))

/* Mono. */
for(const width of [1440,390,320])rest.push(()=>section('mono '+width,async()=>{
 const p=await open('/mono/',{width,touch:width<600}),sample=p.locator('#sample')
 const frame=()=>p.evaluate(()=>['#wt','#weight','#size','#liga','#reset','.downloads','#sample'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y+scrollY,r.height].map(Math.round)}))
 const first=await frame(),initial=await sample.evaluate(e=>getComputedStyle(e).fontSize)
 await p.fill('#sample','a -> b\n0O')
 await p.locator('#weight').press('End');await p.locator('#size').press('End')
 same(await sample.evaluate(e=>[getComputedStyle(e).fontWeight,getComputedStyle(e).fontSize]),['700','116px'])
 same(await frame(),first,'sliders keep the controls in place')
 await p.click('#liga');same(await sample.evaluate(e=>e.style.fontVariantLigatures),'none')
 const mid=await sample.evaluate(e=>{document.querySelector('#reset').click();return +getComputedStyle(e).fontWeight})
 ok(mid>500,'reset travels '+mid)
 same(await p.inputValue('#weight'),'500');ok(await p.isChecked('#liga'))
 await p.locator('#weight').press('ArrowRight')
 same(await sample.evaluate(e=>getComputedStyle(e).fontWeight),'501','input interrupts reset')
 await p.click('#reset');await sleep(350)
 same(await sample.evaluate(e=>[getComputedStyle(e).fontSize,e.value===e.defaultValue]),[initial,true])
 same(await p.evaluate(()=>document.documentElement.scrollWidth),width)
 if(width!==320)await p.screenshot({path:out+'mono-'+width+'.png'})
 await close(p)
}))
rest.push(()=>section('reduced',async()=>{
 const p=await open('/icons/',{reduced:true})
 await p.locator(icon('bell')).click();await p.click('#next');await p.fill('#search','git');await sleep(100)
 same(await p.evaluate(()=>document.getAnimations().filter(a=>document.querySelector('.iconlab').contains(a.effect.target)).length),0,'no reduced motion animations')
 same(await p.locator('#display svg').count(),1);same(await p.locator('.strip-ghost').count(),0)
 await close(p)
}))
/* Render one icon from every motion family without speakers. */
rest.push(()=>section('voices',async()=>{
 const p=await open('/icons/')
 await p.keyboard.press('Shift')
 const names=JSON.parse(readFileSync('dist/icons/names.json')),picked=new Map()
 let set
 for(let i=0;i<names.length;i++){
  if(i%64===0)set=JSON.parse(readFileSync('dist/icons/set-'+i/64+'.json'))
  const motion=set[i%64].match(/\bbi-(?!body|part|blood|ink|dry|wet)([a-z]{3,})/)?.[1]
  if(motion&&!picked.has(motion)&&i>11)picked.set(motion,[names[i],set[i%64]])
 }
 const levels=await p.evaluate(async icons=>{
  const result={}
  for(const [motion,[name,svg]] of icons){
   const ctx=new OfflineAudioContext(1,48000,48000)
   window.getAudio=()=>ctx;window.audioOutput=()=>ctx.destination
   const b=document.createElement('button');b.dataset.icon=name;b.innerHTML=svg
   document.querySelector('#library').append(b);b.click();b.remove()
   const data=(await ctx.startRendering()).getChannelData(0)
   let peak=0,power=0,crossings=0
   for(let i=1;i<data.length;i++){peak=Math.max(peak,Math.abs(data[i]));power+=data[i]**2;if(data[i]*data[i-1]<0)crossings++}
   result[motion]={name,peak:+peak.toFixed(3),energy:+(power/480).toFixed(4),crossings}
  }
  return result
 },[...picked])
 report.voices=levels
 if(only)console.table(levels)
 const list=Object.values(levels)
 same(list.length,22,'every family that leads an icon')
 for(const v of list)ok(v.peak>.015&&v.peak<.35,JSON.stringify(v))
 ok(new Set(list.map(v=>v.crossings)).size>list.length*.8,'families sound different')
 await close(p)
}))
await Promise.all(Array.from({length:4},async()=>{while(rest.length)await rest.shift()()}))
same(errors,[])
assert(!failed.length,failed.length+' sections failed')
report.checks=checks
if(!only)writeFileSync(out+'results.json',JSON.stringify(report,null,1))
console.log(checks+' checks passed in '+Math.round((performance.now()-started)/1000)+'s')
}finally{await browser.close();if(errors.length)console.log(errors)}
