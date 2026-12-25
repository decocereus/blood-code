/* setup */
;(()=>{
const settles=[]
const show=(el,on)=>{el.inert=!on;on?el.removeAttribute('aria-hidden'):el.setAttribute('aria-hidden','true')}
const decoration=(className,parent)=>{
 const el=document.createElement('span')
 el.className=className;el.setAttribute('aria-hidden','true')
 parent.append(el)
 return el
}
/* One moving edge both removes the old layer and reveals the new one. Each layer keeps
   the slice [start,end] it currently shows, so a reversal carries on from that slice. */
function wiper(layers,{axis,soft,onstart,onsettle}){
 const horizontal=axis==='x'
 let slices=new Map([[layers.find(els=>!els[0].inert),null]])
 let frame
 function settle(){
  if(!frame)return
  cancelAnimationFrame(frame);frame=0
  const shown=layers.find(els=>!els[0].inert)
  for(const el of layers.flat()){
   delete el.dataset.wipe
   el.style.removeProperty('--start');el.style.removeProperty('--end')
  }
  slices=new Map([[shown,null]])
  onsettle?.()
 }
 settles.push(settle)
 const paint=()=>{
  for(const [els,[start,end]] of slices)for(const el of els){
   el.style.setProperty('--start',start+'px');el.style.setProperty('--end',end+'px')
  }
 }
 return function wipe(next,forward,duration){
  if(calm()||!duration){settle();slices=new Map([[next,null]]);return}
  if(frame)cancelAnimationFrame(frame)
  else onstart?.()
  const involved=new Set([...slices.keys(),next])
  const size=Math.max(...[...involved].map(els=>horizontal?els[0].offsetWidth:els[0].offsetHeight))
  const first=-soft
  const routes=[...involved].map(els=>{
   const edge=forward?first:size
   const from=slices.has(els)?(slices.get(els)||[first,size]).map(v=>Math.min(v,size)):[edge,edge]
   const to=els===next?[first,size]:forward?[size,from[1]]:[from[0],first]
   return [els,from,to]
  })
  slices=new Map(routes.map(([els,from])=>[els,from]))
  for(const els of involved)for(const el of els)el.dataset.wipe=axis
  paint()
  const began=performance.now()
  const step=now=>{
   const t=Math.min(1,Math.max(0,(now-began)/duration))
   if(t===1){settle();return}
   const eased=1-(1-t)**2
   for(const [els,from,to] of routes)slices.set(els,from.map((v,i)=>v+(to[i]-v)*eased))
   paint()
   frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
}
document.addEventListener('motionchange',()=>settles.forEach(settle=>settle()))

/* Runs once now, then whenever a control changes size. Neither should animate. */
function keepPlaced(indicator,controls,place){
 const snap=()=>{
  indicator.style.transition='none'
  place();indicator.getBoundingClientRect()
  indicator.style.transition=''
 }
 snap()
 const observer=new ResizeObserver(snap)
 controls.forEach(control=>observer.observe(control))
}

const tabs=all('.questions [role="tab"]')
if(tabs.length){
 const list=$('.questions')
 const layers=tabs.map(tab=>[document.getElementById(tab.getAttribute('aria-controls'))])
 const wipe=wiper(layers,{axis:'y',soft:18})
 const drop=decoration('question-drop',list)
 const liquid=decoration('',drop)
 let selected=Math.max(0,tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true'))
 let falling
 const place=()=>{
  const row=tabs[selected].getBoundingClientRect()
  drop.style.transform=`translateY(${row.top-list.getBoundingClientRect().top+(row.height-1)/2}px)`
 }
 layers.forEach(([panel],i)=>show(panel,i===selected))
 list.classList.add('inked')
 keepPlaced(drop,tabs,place)
 settles.push(()=>falling?.cancel())

 function selectQuestion(next,duration=260){
  if(next===selected)return
  const forward=next>selected
  const rows=Math.abs(next-selected)
  selected=next
  tabs.forEach((tab,i)=>{
   tab.setAttribute('aria-selected',i===next)
   tab.tabIndex=i===next?0:-1
   show(layers[i][0],i===next)
  })
  wipe(layers[next],forward,duration)
  const travel=240+rows*30
  drop.style.setProperty('--travel',travel+'ms')
  place()
  if(!calm()){
   const now=getComputedStyle(liquid).transform
   falling?.cancel()
   falling=liquid.animate([
    {transform:now==='none'?'scale(1)':now,easing:'ease-out'},
    {transform:`scale(${.86-rows*.05},${1.3+rows*.16})`,offset:.25,easing:'ease-in-out'},
    {transform:'scale(1.14,.86)',offset:.68,easing:'ease-out'},
    {transform:'scale(1)'}
   ],{duration:travel+120})
  }
 }
 tabs.forEach((tab,i)=>{
  tab.onclick=()=>{if(i!==selected){selectQuestion(i);effect(.95)}}
  tab.onkeydown=e=>{
   const next={ArrowDown:(i+1)%tabs.length,ArrowUp:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key]
   if(next===undefined||e.altKey||e.ctrlKey||e.metaKey)return
   e.preventDefault()
   tabs[next].focus()
   if(next===selected)return
   selectQuestion(next,e.repeat?0:160)
   if(!e.repeat)effect(.95)
  }
 })
}

if($('#install')){
 const setup=$('.setup'),copy=$('#copy'),status=$('#status'),finish=$('#finish-path')
 const methods=all('[data-method]')
 const endings={terminal:'Paste the path',manual:'Select the extracted folder'}
 const initial=location.hash==='#manual-install'?'manual':'terminal'
 for(const method of methods){
  method.setAttribute('role','button')
  method.setAttribute('aria-pressed',String(method.dataset.method===initial))
 }
 finish.querySelector('.plain-manual')?.remove()
 finish.querySelector('span').textContent=endings[initial]
 setup.classList.toggle('manual',initial==='manual')
 const chosen=()=>methods.find(btn=>btn.getAttribute('aria-pressed')==='true')

 /* Both endings are drawn over the live sentence only while the edge crosses it. */
 const connect=finish.parentElement
 const ghosts=methods.map(btn=>{
  const ghost=finish.cloneNode(true)
  ghost.removeAttribute('id');ghost.removeAttribute('aria-live')
  ghost.setAttribute('aria-hidden','true')
  ghost.className='finish-ghost';ghost.hidden=true
  ghost.querySelector('span').textContent=endings[btn.dataset.method]
  return ghost
 })
 connect.prepend(...ghosts)
 const layers=methods.map((btn,i)=>[document.getElementById(btn.getAttribute('aria-controls')),ghosts[i]])
 layers.forEach(([panel],i)=>show(panel,methods[i]===chosen()))
 const drawEndings=on=>{
  for(const ghost of ghosts){ghost.hidden=!on;ghost.style.top=on?finish.offsetTop+'px':''}
  connect.classList.toggle('wiping',on)
 }
 const wipe=wiper(layers,{axis:'x',soft:40,onstart:()=>drawEndings(true),onsettle:()=>drawEndings(false)})

 const group=$('.methods')
 const rule=decoration('method-rule',group)
 const place=()=>{
  const btn=chosen()
  rule.style.clipPath=`inset(0 ${group.offsetWidth-btn.offsetLeft-btn.offsetWidth}px 0 ${btn.offsetLeft}px)`
 }
 group.classList.add('inked')
 keepPlaced(rule,[group,...methods],place)

 const idle=document.createElement('span')
 idle.className='copy-face'
 idle.append(...copy.childNodes)
 copy.append(idle)
 const done=decoration('copy-face done',copy)
 done.innerHTML='<svg viewBox="0 0 24 24"><path pathLength="1" d="m4 13 5 5L20 6"/></svg><span>Copied</span>'

 let attempt=0,timeout,clearing
 function feedback(state='',message=''){
  clearTimeout(timeout);clearTimeout(clearing)
  setup.classList.toggle('copied',state==='copied')
  status.classList.toggle('failed',state==='failed')
  if(message){
   status.textContent=message
   timeout=setTimeout(feedback,state==='failed'?6000:2600)
  }else clearing=setTimeout(()=>{status.textContent=''},180)
 }
 function switchMethod(btn,i,animate=true){
  const before=methods.indexOf(chosen())
  if(i===before)return
  attempt++;feedback()
  methods.forEach((option,n)=>{
   option.setAttribute('aria-pressed',n===i)
   show(layers[n][0],n===i)
  })
  wipe(layers[i],i>before,animate?300:0)
  finish.querySelector('span').textContent=endings[btn.dataset.method]
  setup.classList.toggle('manual',btn.dataset.method==='manual')
  place()
  if(animate){
   effect(btn.dataset.method==='manual'?.81:1.18)
   track('install_method',{method:btn.dataset.method})
  }
 }
 methods.forEach((btn,i)=>{
  btn.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
   switchMethod(btn,i)
   e.preventDefault()
   if(location.hash!==btn.hash)history.replaceState(history.state,'',btn.hash)
  }
  btn.onkeydown=e=>{
   if(e.key!==' ')return
   e.preventDefault()
   if(!e.repeat)btn.click()
  }
 })
 window.addEventListener('hashchange',()=>{
  const index=methods.findIndex(btn=>btn.hash===location.hash)
  if(index>=0)switchMethod(methods[index],index,false)
 })
 setup.classList.add('enhanced')
 copy.onclick=async()=>{
  const code=$('.command code'),mine=++attempt
  try{
   await navigator.clipboard.writeText(code.textContent)
   if(mine!==attempt)return
   feedback('copied','Install command copied.')
   track('install_copy');effect(1.15,true)
  }catch{
   if(mine!==attempt)return
   getSelection().selectAllChildren(code)
   feedback('failed','Command selected. Use Copy on your device.')
  }
 }
}
})()
