import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const results=[]
try{
 for(const width of [1440,390]){
  const p=await b.newPage({viewport:{width,height:width===1440?900:844}})
  const client=await p.context().newCDPSession(p)
  await client.send('Network.enable')
  await client.send('Network.emulateNetworkConditions',{offline:false,latency:110,downloadThroughput:500000,uploadThroughput:170000})
  await p.addInitScript(()=>{
   window.shifts=[]
   new PerformanceObserver(list=>list.getEntries().forEach(e=>shifts.push({ms:Math.round(e.startTime),score:e.value,targets:e.sources.map(s=>[s.node?.localName,s.node?.className,s.previousRect.y,s.currentRect.y,s.previousRect.x,s.currentRect.x])}))).observe({type:'layout-shift',buffered:true})
  })
  await p.goto((process.env.SITE_URL || 'http://localhost:4972')+'/')
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(1200)
  const report=await p.evaluate(()=>{
   const res=performance.getEntriesByType('resource')
   return {width:innerWidth,shifts,files:res.length,heavy:res.filter(r=>/film\.mp4|agents\.webp|opening\.webp/.test(r.name)).map(r=>r.name),rendered:document.querySelector('.art').classList.contains('active')}
  })
  console.log(JSON.stringify(report))
  results.push(report)
  assert(report.rendered)
  assert.equal(report.heavy.length,0)
  assert.equal(report.shifts.length,0,JSON.stringify(report.shifts))
  await p.close()
 }
 mkdirSync('review',{recursive:true})
 writeFileSync('review/cold-'+(process.argv[2]||'current')+'.json',JSON.stringify(results,null,2))
}finally{await b.close()}
