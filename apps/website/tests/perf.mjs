import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
const tag=process.argv[2]||"measured",out=[]
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
try{
for(const [width,slow] of [[1440,false],[390,true],[1440,true]]){
 const p=await b.newPage({viewport:{width,height:width===390?844:900}})
 const cd=await p.context().newCDPSession(p)
 await cd.send('Network.enable')
 if(slow)await cd.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:4e6/8,uploadThroughput:1.5e6/8})
 await p.addInitScript(()=>{
 window.lcp=0;window.cls=0;window.long=[]
 new PerformanceObserver(e=>{for(const a of e.getEntries())window.lcp=Math.round(a.startTime)}).observe({type:'largest-contentful-paint',buffered:true})
 new PerformanceObserver(e=>{for(const a of e.getEntries())if(!a.hadRecentInput)window.cls+=a.value}).observe({type:'layout-shift',buffered:true})
 new PerformanceObserver(e=>e.getEntries().forEach(a=>window.long.push(Math.round(a.duration)))).observe({type:'longtask',buffered:true})
 })
 await p.goto((process.env.SITE_URL || 'http://localhost:4972')+'/')
 await p.waitForTimeout(slow?2800:1200)
 let stats=await p.evaluate(()=>{
 const nav=performance.getEntriesByType('navigation')[0],all=[nav,...performance.getEntriesByType('resource')]
 return {ttfb:Math.round(nav.responseStart),load:Math.round(nav.loadEventEnd),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),lcp,cls,long,bytes:all.reduce((s,v)=>s+v.transferSize,0),files:all.map(i=>[i.name.split('/').at(-1),i.transferSize,Math.round(i.responseEnd)])}
 })
 const tabs=[]
 for(const k of [0,1,2,3,0]){
 await p.locator('[data-stat="'+k+'"]').click()
 tabs.push(await p.evaluate(()=>['#speed','.samples'].map(s=>document.querySelector(s).offsetTop).concat(document.querySelector('#speed').offsetHeight)))
 }
 console.log(width,slow,JSON.stringify({...stats,files:width===1440&&slow?stats.files:undefined,tabs}))
 out.push({width,slow,...stats,tabs})
 await p.close()
}
}finally{await b.close()}
writeFileSync('review/'+tag+'-perf.json',JSON.stringify(out,null,2))
