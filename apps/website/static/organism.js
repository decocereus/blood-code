// The engraving supplies the surface detail. Blood owns the simulation state and transport.
const art=document.querySelector('.art')
const paths=[
 [43,37,82,79,98,92,165,106],[15,83,68,37,88,126,160,112],
 [148,9,177,74,239,50,224,166],[101,160,174,174,118,247,212,204],
 [260,5,303,80,257,120,319,197],[438,15,444,130,331,99,292,191],
 [598,26,495,52,546,154,399,166],[558,80,457,66,552,215,392,199],
 [634,238,571,300,562,217,458,288],[611,380,534,333,519,218,426,290],
 [623,275,546,368,554,237,473,296],[570,449,494,395,463,390,363,369],
 [614,564,579,462,499,570,423,464],[543,618,519,566,463,499,388,456],
 [386,618,382,565,375,492,310,499],[313,608,227,547,292,508,231,464],
 [78,556,132,497,191,559,199,453],[9,492,93,438,56,371,157,401],
 [5,320,76,346,101,266,204,311],[16,260,85,146,160,209,198,221],
 [575,163,451,145,376,203,298,223],[53,360,162,324,193,518,322,418],
 [152,559,290,474,327,432,421,477],[228,44,321,117,190,236,118,222]
]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const still=()=>motion.matches||document.documentElement.dataset.paused==='true'
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const grid=49, stride=10, rows=65, count=paths.length, cellCount=count*3
// Canvas units cover the 640 unit print plus the 8% bleed on each side.
const span=742.4, ribbonStride=6, cellStride=5
function link(gl,vertex,fragment){
 const program=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const unit=gl.createShader(type)
  gl.shaderSource(unit,'#version 300 es\n'+source)
  gl.compileShader(unit)
  gl.attachShader(program,unit)
 }
 gl.linkProgram(program)
 return program
}
async function surface(canvas,img){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
 if(!gl||gl.isContextLost())return null
 const skin=link(gl,`layout(location=0) in vec4 tissue;
 out vec2 uv; out vec3 pos; out float flow;
 void main(){
  uv=vec2(gl_VertexID%49,gl_VertexID/49)/48.;
  vec2 p=tissue.xy;
  pos=vec3(p,tissue.z);
  flow=tissue.w;
  gl_Position=vec4((p-.5)*vec2(2.,-2.)/1.16,tissue.z*.35,1.);
 }`,`precision highp float;
 in vec2 uv; in vec3 pos; in float flow;
 uniform sampler2D etch;
 uniform float time,wake;
 out vec4 color;
 void main(){
  vec3 rgb=texture(etch,uv).rgb;
  vec3 normal=normalize(cross(dFdy(pos),dFdx(pos)));
  float relief=dot(normal,normalize(vec3(-.38,-.22,1.)));
  float r=length((uv-vec2(.475,.52))*vec2(1.,.91));
  float pigment=textureLod(etch,uv,3.7).r;
  float wave=sin(r*53.+time*6.78+3.4*pigment+3.*uv.y);
  float current=wake*pow(max(0.,wave),5.)*min(1.,pigment*2.);
  float sheen=pow(max(0.,relief),10.)*flow;
  vec3 ink=rgb*(.81+relief*.18+flow*.19)+rgb.r*vec3(.34,.15,.09)*(current+sheen*.65);
  ink+=vec3(.085,.002,.007)*pigment*(current+flow);
  color=vec4(ink,clamp(ink.r,0.,1.));
 }`)
 // Each vessel is one continuous strip with its own edge smoothing.
 const vessel=link(gl,`layout(location=0) in vec2 at; layout(location=1) in vec2 side; layout(location=2) in vec2 body;
 uniform float unit;
 out float edge; out float half_width; out float heat; out float cover;
 void main(){
  float w=body.x*unit*.5;
  cover=min(1.,w*2.);half_width=max(.5,w);heat=body.y;
  float reach=half_width+1.;
  edge=length(side)>0.?reach*sign(float(gl_VertexID%2)-.5):0.;
  vec2 p=at+side*reach/unit;
  gl_Position=vec4((p-320.)*vec2(2.,-2.)/${span},0.,1.);
 }`,`precision highp float;
 in float edge; in float half_width; in float heat; in float cover;
 uniform float wake;
 out vec4 color;
 void main(){
  float a=wake*cover*clamp(half_width+.5-abs(edge),0.,1.)*(.4+.5*heat);
  color=vec4(mix(vec3(.808,.043,.141),vec3(.98,.22,.275),smoothstep(.35,.75,heat))*a,a);
 }`)
 const cell=link(gl,`layout(location=0) in vec2 at; layout(location=1) in vec3 body;
 uniform float unit;
 out float radius; out float energy; out float alpha;
 void main(){
  radius=body.x*unit;energy=body.y;alpha=body.z;
  gl_PointSize=2.*radius+3.;
  gl_Position=vec4((at-320.)*vec2(2.,-2.)/${span},0.,1.);
 }`,`precision highp float;
 in float radius; in float energy; in float alpha;
 uniform float unit,wake;
 out vec4 color;
 void main(){
  vec2 p=(gl_PointCoord-.5)*(2.*radius+3.);
  float body=clamp(radius+.5-length(p),0.,1.)*.82;
  float glint=clamp(.8*energy*unit+.5-length(p+vec2(.55,.5)*unit),0.,1.)*.72*clamp(energy,0.,1.);
  vec4 c=vec4(1.,.106,.212,1.)*body;
  color=(vec4(1.,.725,.604,1.)*glint+c*(1.-glint))*alpha*wake;
 }`)
 // Queue all three shaders before asking for link status. Keep the engraving
 // visible while the GPU works, without blocking scrolling or the first click.
 const programs=[skin,vessel,cell]
 const parallel=gl.getExtension('KHR_parallel_shader_compile')
 if(parallel){
  while(!gl.isContextLost()&&programs.some(p=>!gl.getProgramParameter(p,parallel.COMPLETION_STATUS_KHR))){
   await new Promise(requestAnimationFrame)
  }
 }else await new Promise(requestAnimationFrame)
 if(gl.isContextLost())return null
 for(const p of programs){
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'Shader link failed')
 }
 const at=(program,names)=>Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,n)]))
 const u={skin:at(skin,['time','wake']),vessel:at(vessel,['unit','wake']),cell:at(cell,['unit','wake'])}
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,edge,gl.CLAMP_TO_EDGE)
 function mesh(size,parts,indices){
  const vao=gl.createVertexArray(),buffer=gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  let offset=0
  parts.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,size*4,offset*4);offset+=n})
  if(indices){
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
  }
  return data=>{gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW)}
 }
 const sheetIndex=[],stripIndex=[]
 for(let y=0;y<48;y++)for(let x=0;x<48;x++){
  const a=y*grid+x
  sheetIndex.push(a,a+1,a+grid,a+grid,a+1,a+grid+1)
 }
 for(let i=0;i<count;i++)for(let j=0;j<rows-1;j++){
  const a=(i*rows+j)*2
  stripIndex.push(a,a+1,a+2,a+2,a+1,a+3)
 }
 const sheet=mesh(stride,[4],sheetIndex),strips=mesh(ribbonStride,[2,2,2],stripIndex),dots=mesh(cellStride,[2,3])
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 return (state,ribbons,cells,time,wake)=>{
  const unit=canvas.width/span
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.disable(gl.BLEND)
  gl.useProgram(skin);gl.uniform1f(u.skin.time,time);gl.uniform1f(u.skin.wake,wake)
  sheet(state);gl.drawElements(gl.TRIANGLES,sheetIndex.length,gl.UNSIGNED_SHORT,0)
  gl.enable(gl.BLEND)
  gl.useProgram(vessel);gl.uniform1f(u.vessel.unit,unit);gl.uniform1f(u.vessel.wake,wake)
  strips(ribbons);gl.drawElements(gl.TRIANGLES,stripIndex.length,gl.UNSIGNED_SHORT,0)
  gl.useProgram(cell);gl.uniform1f(u.cell.unit,unit);gl.uniform1f(u.cell.wake,wake)
  dots(cells);gl.drawArrays(gl.POINTS,0,cellCount)
 }
}
// Without WebGL the print stays up and the same vessels are stroked over it.
function overlay(canvas){
 const ctx=canvas.getContext('2d')
 return (state,ribbons,cells,time,wake)=>{
  const unit=canvas.width/span
  ctx.setTransform(unit,0,0,unit,canvas.width/2-320*unit,canvas.height/2-320*unit)
  ctx.clearRect(-52,-52,744,744)
  ctx.lineCap='round'
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<count;i++)for(let j=2;j<rows;j+=2){
   const a=(i*rows+j)*2*ribbonStride,b=a-4*ribbonStride,heat=ribbons[a+5]
   ctx.lineWidth=Math.max(.2,ribbons[a+4])
   ctx.globalAlpha=wake*(.32+.46*heat)
   ctx.strokeStyle=heat>.55?'#fa3846':'#ce0b24'
   ctx.beginPath();ctx.moveTo(ribbons[b],ribbons[b+1]);ctx.lineTo(ribbons[a],ribbons[a+1]);ctx.stroke()
  }
  for(let i=0;i<cellCount;i++){
   const [x,y,r,energy,alpha]=cells.subarray(i*cellStride,(i+1)*cellStride)
   ctx.fillStyle='#ff1b36';ctx.globalAlpha=.82*alpha*wake
   ctx.beginPath();ctx.arc(x,y,r,0,6.2832);ctx.fill()
   ctx.globalAlpha=.72*alpha*wake*Math.min(1,energy);ctx.fillStyle='#ffb99a'
   ctx.beginPath();ctx.arc(x-.55,y-.5,.8*energy,0,6.2832);ctx.fill()
  }
 }
}
async function mount(photo){
 const [bytes,bitmap]=await Promise.all([
  fetch('/circulation.wasm').then(r=>r.arrayBuffer()),
  createImageBitmap(photo).catch(()=>photo)
 ])
 const {instance:{exports:w}}=await WebAssembly.instantiate(bytes)
 const sizes=[grid*grid*stride,count*8,count*rows*4,cellCount*3,8]
 const ptr=sizes.map(n=>w.blood_alloc(n*4,16))
 const [state,curves,veins,cells,hand]=sizes.map((n,i)=>new Float32Array(w.memory.buffer,ptr[i],n))
 state.fill(0);hand.fill(0)
 curves.set(paths.flat())
 const ribbons=new Float32Array(count*rows*2*ribbonStride),dots=new Float32Array(cellCount*cellStride)
 const points=new Float32Array(count*rows*2)
 const canvas=()=>{const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');return c}
 let view=canvas(),paint
 try{paint=await surface(view,bitmap)}catch(err){console.warn('WebGL unavailable',err.message)}
 let webgl=!!paint
 function fallback(){
  view=canvas();paint=overlay(view);webgl=false
  art.classList.remove('active');art.dataset.renderer='blood-canvas'
 }
 if(webgl){
  art.dataset.renderer='blood-webgl'
  const skin=view
  skin.addEventListener('webglcontextlost',e=>{
   e.preventDefault();skin.remove();fallback();art.append(view);size()
  })
  skin.addEventListener('webglcontextrestored',async()=>{
   try{const again=await surface(skin,photo);if(!again)return
    view.remove();view=skin;paint=again;webgl=true;art.append(skin);art.dataset.renderer='blood-webgl';size();wake()
   }catch{}
  })
 }else fallback()
 art.append(view)

 let quality=1,drawn=false,box=null,angle=0
 function size(){
  const side=Math.round(Math.min(1600,art.offsetWidth*1.16*Math.min(devicePixelRatio,2))*quality)
  box=null
  angle=Number(getComputedStyle(art).getPropertyValue('--angle'))*Math.PI/180
  if(!side||view.width===side)return
  // Resizing clears the canvas, so repaint before the browser shows it.
  view.width=view.height=side
  if(drawn)render()
 }
 new ResizeObserver(size).observe(art)
 addEventListener('resize',size)
 addEventListener('scroll',()=>{box=null},{passive:true})

 let tx=.5,ty=.5,near=0,grip=0,holding=0
 function cursor(e){
  box??=art.getBoundingClientRect()
  const x=(e.clientX-box.left-box.width/2)/art.offsetWidth,y=(e.clientY-box.top-box.height/2)/art.offsetHeight
  tx=clamp(.5+x*Math.cos(angle)+y*Math.sin(angle),-.3,1.3)
  ty=clamp(.5+y*Math.cos(angle)-x*Math.sin(angle),-.3,1.3)
  near=1
 }
 function release(){clearTimeout(holding);grip=0}
 function leave(){release();near=0}
 art.addEventListener('pointerenter',cursor)
 art.addEventListener('pointermove',cursor)
 art.addEventListener('pointerdown',e=>{
  if(e.button)return
  cursor(e)
  if(e.pointerType==='touch'){
   // A swipe that starts here is probably a scroll. Grip once the finger stays.
   clearTimeout(holding);holding=setTimeout(()=>{grip=1},110)
   return
  }
  grip=1
  art.setPointerCapture(e.pointerId)
 })
 art.addEventListener('pointerup',e=>{release();if(e.pointerType==='touch')near=0})
 art.addEventListener('lostpointercapture',release)
 for(const type of ['pointerleave','pointercancel'])art.addEventListener(type,leave)
 addEventListener('blur',leave)

 function shape(){
  for(let i=0;i<count*rows;i++){
   const a=i*4, x=veins[a]*48,y=veins[a+1]*48
   const col=clamp(Math.floor(x),0,47),row=clamp(Math.floor(y),0,47)
   const k=(col+grid*row)*stride,dx=x-col,dy=y-row
   for(let j=0;j<2;j++){
    const p=k+j,q=p+grid*stride
    points[2*i+j]=640*((state[p]*(1-dx)+state[p+stride]*dx)*(1-dy)+(state[q]*(1-dx)+state[q+stride]*dx)*dy)
   }
  }
  for(let i=0;i<count*rows;i++){
   const j=i%rows,a=2*(j?i-1:i),b=2*(j<rows-1?i+1:i)
   const dx=points[b]-points[a],dy=points[b+1]-points[a+1],n=Math.hypot(dx,dy)||1
   // The stream sinks into the membrane instead of stopping at a cut end.
   const width=veins[i*4+2]*.87*Math.min(1,(rows-1-j)/5)
   for(let s=0;s<2;s++){
    const k=(i*2+s)*ribbonStride,sign=s?1:-1
    ribbons[k]=points[2*i];ribbons[k+1]=points[2*i+1]
    ribbons[k+2]=-dy/n*sign;ribbons[k+3]=dx/n*sign
    ribbons[k+4]=width;ribbons[k+5]=veins[i*4+3]
   }
  }
  for(let i=0;i<cellCount;i++){
   const j=i*3, root=i%count, age=cells[j], energy=cells[j+2], swirl=cells[j+1]
   const f=Math.max(0,(age-.18)/.82)*63.999,seg=Math.floor(f),k=2*(root*rows+seg),s=f-seg
   const reach=Math.max(0,.18-age)*4.1,o=i*cellStride
   dots[o]=points[k]+s*(points[k+2]-points[k])+reach*(points[k]-320)*.27+swirl*(3+reach*35)
   dots[o+1]=points[k+1]+s*(points[k+3]-points[k+1])+reach*(points[k+1]-320)*.27+swirl*(4+reach*30)
   dots[o+2]=(.65+energy*2.1)*(i%3===0?1.45:1)
   dots[o+3]=energy
   dots[o+4]=Math.min(1,age*16,(1-age)*16)
  }
 }

 let visible=false,raf=0,prev=0,time=0,age=0
 function step(dt){
  // Gripping the sheet quickens the pulse. The clock never jumps, only its rate changes.
  const rate=1+.45*hand[5]*hand[4],n=Math.ceil(dt*120-.01)
  age=Math.min(1,age+dt/1.4)
  const rise=age*age*(3-2*age)
  for(let i=0;i<n;i++){
   time+=dt/n*rate
   w.tissue(time,dt/n,rise,tx,ty,near,grip,ptr[4],sizes[4],ptr[0],sizes[0])
  }
  w.vessels(time,ptr[1],sizes[1],ptr[2],sizes[2])
  w.intake(time,cellCount,ptr[3],sizes[3])
  shape()
 }
 function render(){
  paint(state,ribbons,dots,time,age*age*(3-2*age))
  drawn=true
  if(webgl)art.classList.add('active')
 }

 // Only step the resolution down when the browser is measurably struggling. A steady 30 Hz
 // power saver looks slow too, but fewer pixels do not help it, so that case is put back.
 const slow=22,frames=[]
 let before=0,settled=false,locked=false
 function govern(gap){
  if(locked||gap>400||age<1)return
  frames.push(gap)
  if(frames.length<50)return
  const median=frames.sort((a,b)=>a-b)[25]
  frames.length=0
  if(!before){
   if(median>slow){before=median;quality=.7;size()}
   return
  }
  if(median<before*.85){
   if(median>slow&&quality>.5){before=median;quality=.5;size()}
   else locked=true
  }else if(median<38){quality=1;locked=true;size()}
  else{settled=true;art.classList.remove('active')}
 }
 function loop(now){
  raf=0
  if(!visible||settled||document.hidden||still()){prev=0;frames.length=0;return}
  const gap=prev?now-prev:0
  prev=now
  step(clamp(gap/1000||1/60,1/500,.05))
  render()
  if(gap)govern(gap)
  raf=requestAnimationFrame(loop)
 }
 function wake(){
  if(!raf&&visible&&!settled&&!document.hidden&&!still())raf=requestAnimationFrame(loop)
 }
 new IntersectionObserver(entries=>{
  visible=entries.at(-1).isIntersecting
  if(!visible){
   leave()
   if(settled){settled=false;before=0;quality=.5;size()}
  }
  wake()
 },{rootMargin:'48px'}).observe(art)
 motion.addEventListener('change',wake)
 document.addEventListener('visibilitychange',wake)
 document.addEventListener('motionchange',wake)
}
async function start(){
 const photo=art.querySelector('img')
 await photo.decode()
 document.querySelector('#blood').style.setProperty('--grain-root','url('+photo.currentSrc+')')
 // Nothing is fetched or compiled until motion is wanted.
 let mounting=false
 const begin=()=>{
  if(mounting||still())return
  mounting=true
  mount(photo).catch(err=>console.warn('Static artwork active',err.message))
 }
 begin()
 motion.addEventListener('change',begin)
 document.addEventListener('motionchange',begin)
}
if(art)start().catch(err=>console.warn('Static artwork active',err.message))
