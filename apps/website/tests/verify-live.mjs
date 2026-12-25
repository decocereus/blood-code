// Read-only checks against the public build. Run from apps/website after deploying.
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
const base='https://bloodcode.dev'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
try{
 const p=await b.newPage({javaScriptEnabled:false})
 const ids=new Map(),links=[],titles=new Set(),cards=new Set()
 for(const path of ['/','/icons/','/mono/']){
  const url=base+path
  const r=await p.goto(url)
  assert.equal(r.status(),200)
  assert.equal(p.url(),url)
  assert(!r.headers()['x-robots-tag']?.includes('noindex'))
  assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),url)
  const meta=s=>p.locator('meta[name="'+s+'"],meta[property="'+s+'"]').getAttribute('content')
  const title=await p.title(),desc=await meta('description'),card=await meta('og:image')
  assert.equal(await meta('og:url'),url)
  assert.equal(await meta('og:title'),title)
  assert.equal(await meta('twitter:title'),title)
  assert.equal(await meta('og:description'),desc)
  assert.equal(await meta('twitter:description'),desc)
  assert.equal(await meta('twitter:image'),card)
  assert.equal(await meta('twitter:image:alt'),await meta('og:image:alt'))
  assert(!(await meta('robots')).includes('noindex'))
  titles.add(title);cards.add(card)
  const graph=JSON.parse(await p.locator('script[type="application/ld+json"]').textContent())['@graph']
  const byId=new Map(graph.map(x=>[x['@id'],x]))
  const page=byId.get(url+'#page'),item=byId.get(page.mainEntity['@id'])
  assert.equal(item.url,url);assert.equal(page.name,title)
  assert.equal(byId.get(page.primaryImageOfPage['@id']).url,card)
  if(path==='/'){
   assert.equal(byId.get(item.video['@id']).contentUrl,base+'/media/film.mp4')
   assert.equal(byId.get(url+'#help').mainEntity.length,await p.locator('#help [role=tab]').count())
  }else assert.equal(byId.get(page.breadcrumb['@id']).itemListElement[1].item,url)
  ids.set(path,new Set(await p.locator('[id]').evaluateAll(nodes=>nodes.map(n=>n.id))))
  links.push(...await p.locator('a[href]').evaluateAll(nodes=>nodes.map(n=>n.href)))
  console.log(title,'metadata and JSON-LD passed')
 }
 assert.equal(cards.size,3);assert.equal(titles.size,3)
 const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()&&!f.name.startsWith('.')).map(f=>(f.parentPath+'/'+f.name).slice('dist'.length))
 for(const l of links){
  const {origin,pathname,hash}=new URL(l)
  if(origin!==base)continue
  assert(ids.has(pathname)||files.includes(pathname),l)
  if(hash)assert(ids.get(pathname)?.has(hash.slice(1)),l)
 }
 const sitemap=await (await p.request.get(base+'/sitemap.xml')).text()
 assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).sort(),[...ids.keys()].map(s=>base+s).sort())
 const robots=await (await p.request.get(base+'/robots.txt')).text()
 assert(robots.includes('Sitemap: '+base+'/sitemap.xml')&&!robots.includes('Disallow: /'))
 const www=await p.request.get('https://www.bloodcode.dev/icons/?a=1',{maxRedirects:0})
 assert.equal(www.status(),308);assert.equal(www.headers().location,base+'/icons/?a=1')
 console.log('Internal links, sitemap, robots, www redirect passed')
 const queue=files.slice()
 await Promise.all(Array.from({length:4},async()=>{
  while(queue.length){
   const f=queue.pop()
   const r=await p.request.get(base+f.replace(/index\.html$/,''),{timeout:45000,maxRedirects:0})
   assert.equal(r.status(),200,f)
   const bytes=await r.body(),expected=readFileSync('dist'+f)
   if(f==='/config.js'){
    const [base,analytics]=bytes.toString().split('// Production analytics')
    assert.equal(base.trim(),expected.toString().trim())
    assert(analytics?.includes('location.hostname==="bloodcode.dev"'))
    assert(analytics?.includes('https://eu.i.posthog.com')&&analytics?.includes('"token":"phc_'))
   }else assert(bytes.equals(expected),f+' differs on production')
   if(f.endsWith('.wasm'))assert.match(r.headers()['content-type'],/^application\/wasm/)
   await r.dispose()
  }
 }))
 console.log('Verified',files.length,'live files against the build')
}finally{await b.close()}
