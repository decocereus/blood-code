import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await b.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'})
 for(const [path,file,css] of [
 ['','media/social.jpg','.poster{padding:65px 0 0 44px;height:630px;width:1100px}.work h1{font-size:193px}.intro{margin-top:28px}.intro p{font-size:24px}.art{width:560px;top:50%;right:8px}.action{display:none}'],
 ['mono/','mono/social.jpg','.typepage{padding-top:66px}.typepage p,.controls,.downloads{display:none}.typepage h1{font-size:145px}.tester{margin:44px 0}#sample{padding:32px 44px;height:284px;font-size:38px!important;font-weight:550!important;color:#10090b;background:#ed283e;resize:none}'],
 ['icons/','icons/social.jpg','.iconpage{padding-top:73px}.iconpage h1{font-size:154px}.iconpage p,.chosen,.pages,#search{display:none}.iconlab{display:block}.picker .strip{grid-template-columns:repeat(6,1fr);gap:22px;min-height:0}.picker .sample svg{width:100px}.sample span{display:none}.sample[aria-pressed=true]{background:none}']
 ]){
  await p.goto((process.env.SITE_URL || 'http://localhost:4972')+'/'+path)
  await p.addStyleTag({content:'html,body{overflow:hidden}.menu,footer,.ts-flow{display:none!important}'+css})
  await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.src).map(i=>{i.loading='eager';return i.decode()}))})
  await p.screenshot({path:'static/'+file,quality:95})
 }
}finally{await b.close()}
