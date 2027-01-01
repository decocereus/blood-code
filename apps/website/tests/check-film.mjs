import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const origin=(process.env.SITE_URL || 'http://localhost:4972')
const errors=[]
try{
 for(const scenario of ['delayed','blocked','late-post','normal-post','network-error']){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  let requests=0,widgets=0
  const embed=['blocked','late-post','normal-post'].includes(scenario)
  await p.route('**/*',async route=>{
   const u=new URL(route.request().url())
   if(embed&&u.pathname==='/config.js'){
    const response=await route.fetch()
    return route.fulfill({response,body:await response.text()+'\nwindow.BLOOD_CODE.embedAnnouncement=true'})
   }
   if(u.hostname==='platform.twitter.com'){
    widgets++
    if(scenario!=='normal-post'&&scenario!=='late-post')return route.abort()
    return route.fulfill({contentType:'text/javascript',body:`window.twttr={widgets:{createTweet:async (id,target)=>{
     const post=document.createElement('iframe');post.dataset.id=id;target.append(post)
     if('${scenario}'==='late-post')await new Promise(r=>window.completePost=r)
     return post
    }}}`})
   }
   if(u.pathname==='/media/film.mp4'){
    requests++
    if(scenario==='network-error')return route.abort()
    if(scenario==='delayed')await new Promise(r=>setTimeout(r,700))
   }
   if(u.origin!==origin)return route.abort()
   return route.continue()
  })
  await p.goto(origin)
  await p.evaluate(()=>document.fonts.ready)
  assert.equal(requests,0)
  await p.locator('#launch').evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}))
  await p.waitForSelector('#launch')
  assert(await p.locator('#post-link').isVisible())
  assert.equal(await p.getAttribute('#post-link','href'),'https://x.com/decocereus/status/2136454793405341790')
  if(scenario==='normal-post'){
   await p.waitForSelector('#post iframe')
   assert.equal(await p.getAttribute('#post iframe','data-id'),'2136454793405341790')
   assert(await p.locator('#fallback').isHidden())
   assert.equal(requests,0)
  }else{
   if(scenario==='late-post')await p.waitForFunction(()=>typeof window.completePost==='function')
   const initial=await p.locator('#install').evaluate(el=>el.offsetTop)
   await p.tap('#start-film')
   if(scenario==='network-error'){
    await p.waitForSelector('#play-error')
    assert.equal(await p.getAttribute('#play-error a','href'),'/media/film.mp4')
   }else{
    if(scenario==='delayed')assert.equal(await p.getAttribute('#start-film','aria-busy'),'true')
    await p.waitForFunction(()=>document.querySelector('video').currentTime>.1)
    if(scenario==='late-post')await p.evaluate(()=>completePost())
    await p.waitForFunction(()=>!document.querySelector('#post iframe'))
    assert(await p.locator('video').isVisible())
    await p.evaluate(()=>document.querySelector('video').pause())
   }
   assert.equal(await p.locator('#install').evaluate(el=>el.offsetTop),initial)
  }
  assert.equal(widgets,embed?1:0)
  console.log(scenario,'passed')
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
