const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const config=window.BLOOD_CODE
const pending=[]
let analytics
function track(event,props={}){
 if(!config.posthog.token||!config.posthog.host||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return
 if(analytics)analytics.capture(event,props)
 else if(pending.length<40)pending.push([event,props])
}
if(config.posthog?.token&&config.posthog.host&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'){
 const host=config.posthog.host.replace(/\/$/,'')
 const sdk=document.createElement('script')
 sdk.src=host.replace('.i.posthog.com','-assets.i.posthog.com')+'/static/array.js'
 sdk.onload=()=>{
  window.posthog.init(config.posthog.token,{
   api_host:host,ui_host:host.replace('.i.posthog.com','.posthog.com'),
   autocapture:false,capture_pageview:true,capture_pageleave:true,
   disable_session_recording:true,person_profiles:'never',persistence:'memory',
   disable_surveys:true,disable_heatmaps:true,capture_performance:{web_vitals:true},
   before_send:event=>{
    if(event?.properties)event.properties.site='bloodcode.dev'
    return event
   },
   loaded:client=>{analytics=client;pending.splice(0).forEach(args=>track(...args))}
  })
 }
 sdk.fetchPriority='low'
 document.head.append(sdk)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a)return
 if(a.download||a.hasAttribute('download'))track('download',{asset:a.protocol==='blob:'?a.download:a.pathname})
 else if(a.protocol==='mailto:')track('contact',{channel:'email'})
 else if(a.host!==location.host)track('external_link',{host:a.hostname,path:a.pathname})
 else if(a.hash==='#install')track('install_open')
})
const viewed=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){viewed.unobserve(entry.target);track('section_view',{section:entry.target.id})}
},{threshold:.2})
all('main section[id]').forEach(s=>viewed.observe(s))
// Muting cuts already-scheduled feedback too. A new bus on unmute keeps old tails out.
let audio,output,enabled=true
function getAudio(){
 if(!enabled||!window.AudioContext||document.hidden)return null
 try{
  if(!audio||audio.state==='closed'){
   audio=new AudioContext({latencyHint:'interactive'})
   output=null
  }
  if(audio.state!=='running')audio.resume().catch(()=>{})
  return audio
 }catch{return null}
}
function audioOutput(){
 if(!output||output.context!==audio){
  output=audio.createGain()
  output.connect(audio.destination)
 }
 return output
}
function silence(){
 const bus=output
 if(!bus)return
 output=null
 const now=bus.context.currentTime
 bus.gain.cancelScheduledValues(now)
 bus.gain.setValueAtTime(bus.gain.value,now)
 bus.gain.linearRampToValueAtTime(0,now+.012)
 setTimeout(()=>bus.disconnect(),40)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
const sound=$('.sound')
try{enabled=localStorage.getItem('bc-audio')!=='false'}catch{}
function renderSound(){
 sound.setAttribute('aria-pressed',String(enabled))
 sound.title=enabled?'Mute sound effects':'Enable sound effects'
}
renderSound()
function effect(pitch=1,second=false){
 if(!getAudio())return
 function thump(offset,freq,gain,duration){
  const at=audio.currentTime+offset,node=audio.createOscillator(),level=audio.createGain()
  node.type='sine'
  node.frequency.setValueAtTime(freq*pitch,at)
  node.frequency.exponentialRampToValueAtTime(freq*pitch*.22,at+duration)
  level.gain.setValueAtTime(0,at)
  level.gain.linearRampToValueAtTime(gain,at+.005)
  level.gain.exponentialRampToValueAtTime(.00001,at+duration)
  node.connect(level).connect(audioOutput());node.start(at);node.stop(at+duration+.01)
 }
 thump(0,310,.16,.18);thump(.003,1300,.035,.055)
 if(second)thump(.112,223,.095,.13)
}
sound.onclick=()=>{
 enabled=!enabled;renderSound()
 try{localStorage.setItem('bc-audio',String(enabled))}catch{}
 if(enabled)effect(1,true)
 else silence()
 track('sound',{enabled})
}
const pause=$('#pause')
function updateMotion(){
 const stopped=root.dataset.paused==='true'
 pause.title=stopped?'Resume motion':'Pause motion'
 pause.setAttribute('aria-label',pause.title)
 pause.hidden=reduced.matches
 pause.setAttribute('aria-pressed',String(stopped))
 document.dispatchEvent(new Event('motionchange'))
}
updateMotion()
reduced.addEventListener('change',updateMotion)
pause.onclick=()=>{
 root.dataset.paused=String(root.dataset.paused!=='true')
 try{localStorage.setItem('bc-pause',root.dataset.paused)}catch{}
 updateMotion()
}
const calm=()=>reduced.matches||root.dataset.paused==='true'
function syncPreferences(){
 try{
  enabled=localStorage.getItem('bc-audio')!=='false'
  if(!enabled)silence()
  renderSound()
  const paused=localStorage.getItem('bc-pause')==='true'
  if(paused!==(root.dataset.paused==='true')){
   root.dataset.paused=String(paused)
   updateMotion()
  }
 }catch{}
}
window.addEventListener('pageshow',syncPreferences)
window.addEventListener('storage',e=>{
 if(e.key==='bc-audio'||e.key==='bc-pause'||e.key===null)syncPreferences()
})
if($('#launch')){
 const film=$('video'),start=$('#start-film'),fail=$('#play-error')
 // Show a real frame until the decoder starts. The native player takes over from here.
 let playRequested=false
 film.controls=false
 start.hidden=false
 function handoff(){
  const focus=start.matches(':focus-visible')
  film.controls=true
  start.hidden=true
  start.removeAttribute('aria-busy')
  if(focus)film.focus({preventScroll:true})
 }
 function unavailable(){
  handoff()
  fail.hidden=false
 }
 start.addEventListener('click',()=>{
  if(playRequested)return
  playRequested=true
  start.setAttribute('aria-busy','true')
  film.play().catch(()=>{if(film.paused)unavailable()})
 })
 film.addEventListener('error',unavailable)
 film.addEventListener('playing',()=>{
  playRequested=true
  fail.hidden=true
  handoff()
 },{once:true})
 const posterObserver=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return
  if(!film.poster&&!playRequested)film.poster=film.dataset.poster
  posterObserver.disconnect()
 },{rootMargin:'96px'})
 posterObserver.observe(film)
 film.addEventListener('play',()=>track('film_play'),{once:true})
 film.onended=()=>track('film_complete')
 const id=config.announcement.match(/^https:\/\/(?:www\.)?(?:x|twitter)\.com\/decocereus\/status\/(\d+)(?:[?#/].*)?$/i)?.[1]
 if(id){
  $('#post-link').href='https://x.com/decocereus/status/'+id
  $('#post-link').hidden=false
 }
 if(id&&config.embedAnnouncement){
  const embed=new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting)return
   embed.disconnect()
   const script=document.createElement('script')
   script.src='https://platform.twitter.com/widgets.js'
   script.onload=async()=>{
    try{
     const post=await window.twttr.widgets.createTweet(id,$('#post'),{theme:'dark',dnt:true,conversation:'none',width:550})
     if(post&&(!playRequested||film.error)&&film.paused&&!film.currentTime){
      const focused=start===document.activeElement
      $('#post').dataset.ready='true'
      $('#fallback').hidden=true
      $('#film-heading').textContent='Introducing Blood Code'
      if(focused)$('#post-link').focus({preventScroll:true})
     }else if(post){
      // A visitor started the local film while X loaded. Keep their place.
      $('#post').replaceChildren()
     }
    }catch{}
   }
   document.head.append(script)
  },{rootMargin:'300px'})
  embed.observe($('#launch'))
 }
}
if(root.dataset.ink){
 for(const a of all('a[href^="/"]')){
  if(!['/','/icons/','/mono/'].includes(a.pathname))continue
  const url=new URL(a.href)
  url.searchParams.set('ink',root.dataset.ink)
  a.href=url
 }
}
for(const link of all('.menu a:not(.drop)')){
 if(link.pathname===location.pathname&&!link.hash)link.setAttribute('aria-current','page')
}
