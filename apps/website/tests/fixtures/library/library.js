;(()=>{
// Short, interaction-triggered effects. Keep hover silent until the browser permits audio.
function playIcon(name,action){
 if(!enabled||!window.AudioContext)return
 if(action==='hover'&&!navigator.userActivation?.hasBeenActive&&!audio)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 const t=audio.currentTime,amount=action==='hover'?.46:1
 function tone(freq,to,delay,seconds,volume,type='sine'){
  const node=audio.createOscillator(),gain=audio.createGain(),start=t+delay
  node.type=type;node.frequency.setValueAtTime(freq,start);node.frequency.exponentialRampToValueAtTime(to,start+seconds)
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(amount*volume,start+.004)
  gain.gain.exponentialRampToValueAtTime(.0001,start+seconds)
  node.connect(gain).connect(audio.destination);node.start(start);node.stop(start+seconds+.01)
 }
 function friction(hz,end,delay,duration,volume){
  const start=t+delay,n=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain()
  n.buffer=audio.createBuffer(1,Math.ceil(duration*audio.sampleRate),audio.sampleRate)
  const samples=n.buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  filter.type='bandpass';filter.frequency.setValueAtTime(hz,start);filter.frequency.exponentialRampToValueAtTime(end,start+duration)
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(volume*amount,start+duration*.21);g.gain.exponentialRampToValueAtTime(.0001,start+duration)
  n.connect(filter).connect(g).connect(audio.destination);n.start(start)
 }
 switch(name){
  case 'bell': tone(1383,1377,0,.51,.068);tone(3165,3135,0,.26,.023);tone(1380,1377,.092,.24,.029);break
  case 'rocket': friction(280,4100,0,.48,.23);tone(120,560,.02,.32,.055);break
  case 'bug': for(let j=0;j<4;j++)tone(186+j*32,88,j*.052,.055,.044,'triangle');break
  case 'terminal': for(const d of [0,.096]){friction(4200,1210,d,.052,.22);tone(395,156,d,.062,.08)}break
  case 'flame': friction(760,190,0,.5,.26);for(let j=0;j<5;j++)friction(5300,1200,j*.052,.03,.087);break
  case 'folder-open':friction(1100,3000,0,.16,.14);tone(191,95,.097,.13,.103);break
  default:tone(220+name.charCodeAt(0)*4,130+name.length*22,0,.15,.085);friction(1800,360,0,.07,.09)
 }
}

const canHover=matchMedia('(hover:hover)')
document.addEventListener('pointerover',e=>{
 const b=e.target.closest('[data-icon]')
 if(b&&canHover.matches&&e.pointerType==='mouse'&&!b.contains(e.relatedTarget))playIcon(b.dataset.icon,'hover')
})
document.addEventListener('focusin',e=>{
 const b=e.target.closest('[data-icon]')
 if(b&&b.matches(':focus-visible'))playIcon(b.dataset.icon,'hover')
})
for(const b of all('.pages button,#reset,#copy-svg,#save-svg'))b.addEventListener('click',()=>effect(1.25))
const weight=$('.quick-weight input')
if(weight){
 const glyphs=$('.glyphs')
 const pairs=[['0','O'],['i','j'],[';',':'],['=>','->'],['{}','[]'],['.','!']]
 pairs.forEach(([a,b],i)=>{
  const key=document.createElement('button')
  key.type='button';key.textContent=a;key.setAttribute('aria-label','Compare '+a+' with '+b)
  key.onclick=()=>{
   key.textContent=key.textContent===a?b:a
   effect(.8+i*.12)
   if(!calm())key.animate([{transform:'translateY(4px) scale(.85,1.18)'},{transform:'translateY(-7px) scale(1.07,.94)'},{transform:'none'}],{duration:310})
  }
  glyphs.append(key)
 })
 weight.oninput=()=>{glyphs.style.setProperty('--weight',weight.value);$('.quick-weight output').value=weight.value}
 weight.onchange=()=>effect(weight.value/500)
}
let chain=''
document.addEventListener('click',e=>{
 const icon=e.target.closest('[data-icon]')
 if(!icon)return
 chain=(chain+' '+icon.dataset.icon).trim().split(' ').slice(-3).join(' ')
 if(chain!=='bug terminal rocket')return
 const strip=icon.closest('.strip')
 const keys=[...strip.querySelectorAll('svg')]
 for(const [i,svg] of keys.entries()){
  setTimeout(()=>{
   if(!strip.isConnected||!svg.isConnected||document.hidden)return
   animate(svg)
   if(!calm())svg.animate([{transform:'translateY(0)'},{transform:'translateY(-32px) rotate(-12deg)'},{transform:'translateY(0)'}],{duration:490})
  },i*95)
 }
 chain=''
})
const sample=$('#sample')
if(sample){
 const size=$('#size'),weight=$('#weight'),liga=$('#liga')
 const initial=Math.min(44,Math.floor(innerWidth*.051))
 const apply=()=>{
  $('#wt').textContent=weight.value;$('#sz').textContent=size.value+' px'
  sample.style.fontSize=size.value+'px';sample.style.fontWeight=weight.value
  sample.style.fontVariantLigatures=liga.checked?'normal':'none'
 }
 function reset(){sample.value=sample.defaultValue;size.value=initial;weight.value=500;liga.checked=true;apply()}
 for(const el of [size,weight,liga]){el.oninput=apply;el.onchange=()=>{effect(.8);track('type_setting',{setting:el.id})}}
 sample.addEventListener('input',()=>track('type_test'),{once:true})
 $('#reset').onclick=reset;reset()
}
function animate(icon){
 if(!icon)return
 icon.classList.add('blood-icon-go')
 for(const anim of icon.getAnimations({subtree:true}))if(anim.animationName?.startsWith('bi-'))anim.currentTime=0
 clearTimeout(icon.finish);icon.finish=setTimeout(()=>icon.classList.remove('blood-icon-go'),1000)
}
const library=$('#library')
let iconData=''
let packaged=library?Promise.all(['/blood-icons.css','/BLOOD-ICONS-LICENSE.txt'].map(url=>fetch(url).then(r=>r.text()))):null
function selectIcon(btn,play=true){
 const name=btn.dataset.icon,svg=btn.querySelector('svg').cloneNode(true)
 svg.classList.remove('blood-icon-go')
 $('#display').replaceChildren(svg);$('#iconname').textContent=name
 all('[data-icon]').forEach(b=>b.setAttribute('aria-pressed',btn===b))
 iconData=svg.outerHTML
 const save=$('#save-svg')
 if(save.href.startsWith('blob:'))URL.revokeObjectURL(save.href)
 save.removeAttribute('href')
 const original=iconData
 packaged.then(([css,notice])=>{
  if(original!==iconData)return
  const file=original.replace('>', '><metadata>'+notice.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</metadata><style><![CDATA['+css+']]></style>')
  save.href=URL.createObjectURL(new Blob([file],{type:'image/svg+xml'}))
 }).catch(()=>{$('#iconstatus').textContent='Styles unavailable. Try reloading.'})
 save.download=name+'.svg'
 $('#iconstatus').textContent=''
 if(play)animate(svg)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-icon]')
 if(!b)return
 if(library)selectIcon(b)
 animate(b.querySelector('svg'));playIcon(b.dataset.icon,'tap')
 track('icon_preview',{icon:b.dataset.icon})
})
if(library){
 const cache=new Map()
 let names=[],offset=0,revision=0
 const search=$('#search')
 async function update(){
  const seq=++revision, q=search.value.toLowerCase().trim().replaceAll(' ','-')
  const results=names.map((name,i)=>({name,i})).filter(r=>r.name.includes(q))
  if(q)results.sort((a,b)=>Number(b.name===q)-Number(a.name===q)||a.name.indexOf(q)-b.name.indexOf(q))
  const page=results.slice(offset,offset+12)
  const list=await Promise.all(page.map(async({name,i})=>{
   const key=Math.floor(i/64)
   if(!cache.has(key))cache.set(key,fetch('/icons/set-'+key+'.json').then(r=>r.json()))
   const svg=(await cache.get(key))[i%64]
   return '<button class="sample" data-icon="'+name+'" aria-label="Preview '+name+'">'+svg+'<span>'+name+'</span></button>'
  }))
  if(seq!==revision)return
  library.innerHTML=list.join('')||'<p>No matches. Try “bell” or “git”.</p>'
  $('#total').textContent=results.length?(offset+1)+'–'+(offset+list.length)+' of '+results.length:'0 results'
  $('#prev').disabled=offset===0;$('#next').disabled=offset+12>=results.length
  $('#library [data-icon]')&&selectIcon($('#library [data-icon]'),false)
 }
 function load(){update().catch(()=>{$('#total').textContent='Reload to retry'})}
 $('#prev').onclick=()=>{offset=Math.max(0,offset-12);load()}
 $('#next').onclick=()=>{offset+=12;load()}
 search.oninput=()=>{offset=0;load()}
 selectIcon($('[data-icon="rocket"]'),false)
 $('#copy-svg').onclick=async()=>{
  try{await navigator.clipboard.writeText(iconData);$('#iconstatus').textContent='SVG copied';track('icon_copy',{icon:$('#iconname').textContent})}
  catch{$('#iconstatus').textContent='Use Download instead.'}
 }
 fetch('/icons/names.json').then(r=>r.json()).then(data=>{
  names=data;$('#total').textContent='1–12 of '+names.length
  if(search.value)load()
 }).catch(()=>{$('#total').textContent='Library offline'})
}
})()
