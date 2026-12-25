;(()=>{
const title=$('#title')
if(title){
 for(const s of title.children)s.dataset.word=s.innerText
 const drops=document.createElement('div');drops.className='ooze';drops.setAttribute('aria-hidden','true')
 for(const [x,h,w,d] of [[4,.135,.028,.09],[13,.08,.015,.03],[29,.19,.02,.18],[49,.12,.032,.12],[66,.19,.018,.05],[78,.135,.026,.19]]){
  const drop=document.createElement('i')
  drop.style.cssText='left:'+x+'%;--h:'+h+'em;--w:'+w+'em;--d:'+d+'s'
  drops.append(drop)
 }
 title.append(drops)
 let drain
 function wet(){
  if(reduced.matches||root.dataset.paused==='true'||title.classList.contains('wet'))return
  title.classList.add('wet');clearTimeout(drain)
  drain=setTimeout(()=>title.classList.remove('wet'),2500)
 }
 title.onpointerenter=wet;title.onpointerdown=wet
 $('.menu .drop').addEventListener('pointerenter',wet)
 const art=$('.art')
 art.addEventListener('pointerdown',()=>{effect(.83,true);wet();track('disturb_organism')})
}
})()
