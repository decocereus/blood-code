import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const base=(process.env.SITE_URL || 'http://localhost:4972')+'/'
try{
for(const width of [1280,390]){
 for(const mode of ['normal','blocked','delayed','no-js']){
  const p=await b.newPage({viewport:{width,height:840},hasTouch:width===390,isMobile:width===390,javaScriptEnabled:mode!=='no-js'})
  p.setDefaultTimeout(6000)
  let resume
  const gate=new Promise(r=>resume=r)
  if(mode==='blocked')await p.route('**/motion/setup.js',route=>route.abort())
  if(mode==='delayed')await p.route('**/motion/setup.js',async route=>{await gate;await route.continue()})
  const tap=selector=>width===390?p.tap(selector):p.click(selector)
  await p.goto(base,{waitUntil:mode==='delayed'?'commit':'load'})
  await tap('.ts-button')
  await p.waitForURL('**/#install',{waitUntil:'commit'})
  const manual=p.locator('#manual-install'),terminal=p.locator('#terminal-install')
  const check=async()=>{
   await p.waitForURL('**/#manual-install',{waitUntil:'commit'})
   await p.waitForSelector('#manual-install .release-link')
   await terminal.waitFor({state:'hidden'})
   assert.match(await p.locator('#finish-path').innerText(),/Select the extracted folder/)
   assert(!(await p.locator('#finish-path').innerText()).includes('Paste the path'))
   assert.equal(await p.getAttribute('.release-link','href'),'https://github.com/decocereus/blood-code/releases/latest/download/blood-code.tar.gz')
  }
  await tap('[data-method=manual]')
  await check()
  resume()
  if(mode==='delayed'){await p.waitForSelector('.setup.enhanced');await check()}
  await tap('[data-method=terminal]')
  await terminal.waitFor({state:'visible'});await manual.waitFor({state:'hidden'})
  assert.match(await p.locator('#finish-path').innerText(),/Paste the path/)
  await p.goto(base+'#manual-install')
  await check()
  await p.reload()
  await check()
  console.log(width,mode,'switch, direct URL and reload passed')
  await p.close()
 }
}
}finally{await b.close()}
