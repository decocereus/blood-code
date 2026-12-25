import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
try{
const p=await b.newPage({viewport:{width:1300,height:820}})
p.on('console',e=>{if(e.type()==='warning')console.log(e.text().slice(0,140))})
p.on('pageerror',e=>console.log('Error',e.message))
await p.goto((process.env.SITE_URL || 'http://localhost:4972')+'/')
await p.waitForSelector('.art.active',{timeout:3000})
const snap=async name=>p.screenshot({path:'review/'+name+'.jpg',quality:95})
await snap('rest')
const fps=await p.evaluate(async()=>{
 let start=performance.now(),count=0
 while(performance.now()-start<1200){await new Promise(requestAnimationFrame);count++}
 return count*1000/(performance.now()-start)
})
console.log('Frames per second',fps)
await snap('flow')
await p.mouse.move(930,330);await p.waitForTimeout(150)
await p.mouse.down();await p.mouse.move(845,450,{steps:10})
await p.waitForTimeout(460);await snap('press')
await p.mouse.up();await p.mouse.move(910,420);await p.waitForTimeout(200);await snap('after')
await p.click('#pause')
await p.waitForTimeout(100)
const first=await snap('still1')
await p.waitForTimeout(430)
const second=await snap('still2')
console.log('Pause stable:',first.equals(second))
await p.click('#pause')
await p.click('[data-stat="2"]')
console.log('Audio:',await p.evaluate(()=>[audio.state,audio.currentTime]))
await p.waitForTimeout(500);await snap('charts')
await p.locator('.samples [data-icon=rocket]').scrollIntoViewIfNeeded()
await p.locator('.samples [data-icon=rocket]').hover()
await p.waitForTimeout(180)
console.log('Active icon animations:',await p.locator('.samples [data-icon=rocket]').evaluate(b=>b.getAnimations({subtree:true}).map(a=>a.animationName)))
await snap('examples')
}finally{await b.close()}
