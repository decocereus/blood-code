import { chromium } from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const base=(process.env.SITE_URL || 'http://localhost:4972')
const errors=[]
const report=(p,label)=>{p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push([label,e.message]));p.on('response',r=>{if(r.status()>=400)errors.push([label,r.status(),r.url()])})}
try{
for(const width of [1440,390,768,320,375,570,674,840,1024,1120,1280,1920]){
 const p=await browser.newPage({viewport:{width,height:width<600?800:900},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce'})
 report(p,width)
 if([1440,390].includes(width))await p.context().grantPermissions(['clipboard-read','clipboard-write'])
 for(const path of ['/','/mono/','/icons/']){
  await p.goto(base+path)
  await p.evaluate(()=>document.fonts.ready)
  const [doc,canonical,h1,graph]=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('[rel=canonical]').href,document.querySelectorAll('h1').length,JSON.parse(document.querySelector('[type="application/ld+json"]').textContent)['@graph'].length])
  if(doc!==width)errors.push([width,path,doc])
  assert.equal(canonical,'https://bloodcode.dev'+path);assert.equal(h1,1);assert(graph>=2)
  const landing=path==='/'
  assert.equal(await p.locator('footer').count(),landing?1:0)
  assert.equal(await p.locator('footer .swarm').count(),landing?1:0)
  assert.equal(await p.locator('script[src="/motion/scenes.js"],link[href="/motion/scenes.css"]').count(),landing?2:0)
  if(width===1440){
   const favicons=await p.locator('link[rel="icon"]').evaluateAll(links=>Promise.all(links.map(async link=>{
    const image=new Image()
    image.src=link.href
    await image.decode()
    return [new URL(link.href).pathname,image.naturalWidth,image.naturalHeight]
   })))
   assert.deepEqual(favicons,[['/favicon.ico',48,48],['/favicon.png',96,96],['/favicon.svg',96,96]])
  }
  if(![390,1440].includes(width))continue
  if(path==='/'){
   for(const state of ['mode','usage','agents']){
    await p.click('[data-view="'+state+'"]')
    await p.locator('.screen img').evaluate(i=>{i.loading='eager';return i.decode()})
    assert((await p.locator('.screen img').evaluate(i=>i.currentSrc)).endsWith((width<600?'phone':'wide')+'-'+state+'.webp'))
    await p.click('.screen');await p.waitForSelector('#viewer[open]');await p.keyboard.press('Escape')
    assert(await p.locator('.screen').evaluate(el=>document.activeElement===el))
   }
   assert.equal(await p.locator('.art.active').count(),0)
   for(let i=0;i<4;i++){
    await p.click('[data-stat="'+i+'"]')
    assert.equal(await p.locator('.measure:not([inert]) tbody tr').count(),[2,3,5,2][i])
   }
   await p.click('.sound')
   assert.equal(await p.getAttribute('.sound','aria-pressed'),'false')
   await p.click('.ts-button');await p.click('#copy')
   await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('copied'))
   for(const tab of await p.getByRole('tab').all()){
    await tab.click()
    assert.equal(await p.getByRole('tabpanel').getAttribute('id'),await tab.getAttribute('aria-controls'))
   }
   const media=await p.evaluate(async()=>{
    const v=document.querySelector('video');v.muted=true;v.currentTime=46.3;await v.play()
    await new Promise(res=>setTimeout(res,200));v.pause();return [v.duration,v.videoWidth,v.currentTime]
   })
   assert(media[0]===52.5&&media[1]===1920&&media[2]>46.3)
  }else if(path==='/mono/'){
   await p.fill('#sample','abc -> 0O.')
   await p.locator('#weight').press('End')
   assert.equal(await p.locator('#sample').evaluate(el=>getComputedStyle(el).fontWeight),'700')
   await p.click('#liga');assert.equal(await p.locator('#sample').evaluate(el=>el.style.fontVariantLigatures),'none')
   await p.click('#reset');assert.equal(await p.locator('#weight').inputValue(),'500')
   for(const ext of ['ttf','woff2']){
    const dl=p.waitForEvent('download')
    await p.click('[href$=".'+ext+'"][download]');assert(!(await (await dl).failure()))
   }
  }else{
   await p.waitForSelector('#total:not(:empty)')
   await p.fill('#search','no-such-icon');await p.waitForSelector('#library p')
   await p.fill('#search','rocket');await p.waitForSelector('#library [data-icon="rocket"]')
   await p.click('[data-icon="rocket"]');await p.click('#copy-svg')
   await p.waitForFunction(()=>document.querySelector('#iconstatus').textContent.includes('copied'))
   const dl=p.waitForEvent('download');await p.click('#save-svg')
   const downloaded=readFileSync(await (await dl).path(),'utf8')
   assert(downloaded.includes('bi-launch')&&downloaded.includes('MIT License'))
   assert(await p.evaluate(xml=>!new DOMParser().parseFromString(xml,'image/svg+xml').querySelector('parsererror'),downloaded))
   await p.fill('#search','');await p.waitForFunction(()=>!document.querySelector('#next').disabled)
   await p.click('#next');await p.waitForFunction(()=>document.querySelector('#total').textContent.startsWith('13'))
   await p.click('#prev')
  }
 }
 console.log('Checked all pages at',width)
 await p.close()
}
console.log('Errors',JSON.stringify(errors))
assert.equal(errors.length,0)
}finally{await browser.close()}
