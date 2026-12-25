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
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const grid=49, stride=10, rows=65, count=paths.length
function surface(canvas,img){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
  const unit=gl.createShader(type)
  gl.shaderSource(unit,'#version 300 es\n'+source)
  gl.compileShader(unit)
  if(!gl.getShaderParameter(unit,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(unit))
  gl.attachShader(program,unit)
 }
 shader(gl.VERTEX_SHADER,`layout(location=0) in vec4 tissue;
 out vec2 uv; out vec3 pos; out float flow;
 void main(){
  uv=vec2(gl_VertexID%49,gl_VertexID/49)/48.;
  vec2 p=tissue.xy;
  pos=vec3(p,tissue.z);
  flow=tissue.w;
  gl_Position=vec4((p-.5)*vec2(2.,-2.)/1.16,tissue.z*.35,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 in vec2 uv; in vec3 pos; in float flow;
 uniform sampler2D etch;
 uniform float time;
 out vec4 color;
 void main(){
  vec3 rgb=texture(etch,uv).rgb;
  vec3 normal=normalize(cross(dFdy(pos),dFdx(pos)));
  float relief=dot(normal,normalize(vec3(-.38,-.22,1.)));
  float r=length((uv-vec2(.475,.52))*vec2(1.,.91));
  float pigment=textureLod(etch,uv,3.7).r;
  float wave=sin(r*53.+time*6.78+3.4*pigment+3.*uv.y);
  float current=pow(max(0.,wave),5.)*min(1.,pigment*2.);
  float sheen=pow(max(0.,relief),10.)*flow;
  vec3 ink=rgb*(.81+relief*.18+flow*.19)+rgb.r*vec3(.34,.15,.09)*(current+sheen*.65);
  ink+=vec3(.085,.002,.007)*pigment*(current+flow);
  color=vec4(ink,clamp(ink.r,0.,1.));
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const t=gl.getUniformLocation(program,'time')
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,edge,gl.CLAMP_TO_EDGE)
 const indices=[]
 for(let y=0;y<48;y++)for(let x=0;x<48;x++){
  const a=y*grid+x
  indices.push(a,a+1,a+grid,a+grid,a+1,a+grid+1)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.enableVertexAttribArray(0)
 gl.vertexAttribPointer(0,4,gl.FLOAT,false,stride*4,0)
 return (data,time)=>{
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform1f(t,time)
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW)
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 }
}
async function mount(){
 const photo=art.querySelector('img')
 const [bytes]=await Promise.all([fetch('/circulation.wasm').then(r=>r.arrayBuffer()),photo.decode()])
 const {instance:{exports:w}}=await WebAssembly.instantiate(bytes)
 const sizes=[grid*grid*stride,count*8,count*rows*4,count*3*3]
 const ptr=sizes.map(n=>w.blood_alloc(n*4,16))
 const [state,curves,veins,cells]=sizes.map((n,i)=>new Float32Array(w.memory.buffer,ptr[i],n))
 state.fill(0)
 curves.set(paths.flat())
 const skin=document.createElement('canvas'),rivers=document.createElement('canvas')
 document.querySelector('#blood').style.setProperty('--grain-root','url('+photo.currentSrc+')')
 const paint=surface(skin,photo),ctx=rivers.getContext('2d')
 for(const c of [skin,rivers])c.setAttribute('aria-hidden','true')
 if(paint)art.append(skin)
 art.append(rivers)
 art.dataset.renderer=paint?'blood-webgl':'blood-canvas'
 skin.addEventListener('webglcontextlost',()=>{skin.hidden=true;photo.style.opacity=1})
 const size=()=>{
  const side=Math.min(1600,Math.ceil(art.offsetWidth*1.16*Math.min(devicePixelRatio,2)))
  for(const c of [skin,rivers]){c.width=side;c.height=side}
  ctx.setTransform(side/742.4,0,0,side/742.4,side/2,side/2)
  ctx.translate(-320,-320)
 }
 new ResizeObserver(size).observe(art)
 size()
 let mx=-4,my=-4,vx=0,vy=0,force=0,lastMove=0
 function cursor(e){
  const r=art.getBoundingClientRect(),a=Number(getComputedStyle(art).getPropertyValue('--angle'))*Math.PI/180
  const x=(e.clientX-r.left-r.width/2)/art.offsetWidth,y=(e.clientY-r.top-r.height/2)/art.offsetHeight
  const px=.5+x*Math.cos(a)+y*Math.sin(a),py=.5+y*Math.cos(a)-x*Math.sin(a)
  const dt=Math.max(12,e.timeStamp-lastMove)/1000
  vx=clamp((px-mx)/dt,-2.2,2.2);vy=clamp((py-my)/dt,-2.2,2.2)
  mx=px;my=py;lastMove=e.timeStamp
 }
 art.onpointermove=cursor
 art.onpointerdown=e=>{cursor(e);force=1}
 art.onpointerleave=art.onpointercancel=()=>{mx=my=-4;vx=vy=force=0}
 window.addEventListener('pointerup',e=>{force=0;if(e.pointerType!=='mouse')art.onpointerleave()})
 const points=new Float32Array(count*rows*2)
 function drawFlow(){
  ctx.clearRect(-52,-52,744,744)
  ctx.lineCap='round'
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<count*rows;i++){
   const a=i*4, x=veins[a]*48,y=veins[a+1]*48
   const col=clamp(Math.floor(x),0,47),row=clamp(Math.floor(y),0,47)
   const k=(col+grid*row)*stride,dx=x-col,dy=y-row
   for(let j=0;j<2;j++){
    const u=k+j,v=u+grid*stride
    points[2*i+j]=640*((state[u]*(1-dx)+state[u+stride]*dx)*(1-dy)+(state[v]*(1-dx)+state[v+stride]*dx)*dy)
   }
   if(i%rows===0)continue
   const hot=veins[a+3]
   ctx.lineWidth=veins[a+2]*.87
   ctx.globalAlpha=.32+.46*hot
   ctx.strokeStyle=hot>.55?'#fa3846':'#ce0b24'
   ctx.beginPath();ctx.moveTo(points[i*2-2],points[i*2-1]);ctx.lineTo(points[i*2],points[i*2+1]);ctx.stroke()
  }
  for(let i=0;i<cells.length/3;i++){
   const j=i*3, root=i%count, age=cells[j], energy=cells[j+2]
   const f=Math.max(0,(age-.18)/.82)*63.999,seg=Math.floor(f),k=2*(root*rows+seg),s=f-seg
   const reach=Math.max(0,.18-age)*4.1, swirl=cells[j+1]
   const x=points[k]+s*(points[k+2]-points[k])+reach*(points[k]-320)*.27+swirl*(3+reach*35)
   const y=points[k+1]+s*(points[k+3]-points[k+1])+reach*(points[k+1]-320)*.27+swirl*(4+reach*30)
   ctx.fillStyle='#ff1b36';ctx.globalAlpha=.82
   ctx.beginPath();ctx.arc(x,y,(.65+energy*2.1)*(i%3===0?1.45:1),0,6.2832);ctx.fill()
   ctx.globalAlpha=.72*energy;ctx.fillStyle='#ffb99a'
   ctx.beginPath();ctx.arc(x-.55,y-.5,.8*energy,0,6.2832);ctx.fill()
  }
 }
 let visible=false,raf=0,prev=0,time=0
 function loop(now){
  raf=0
  if(!visible||motion.matches||document.hidden||document.documentElement.dataset.paused==='true'){prev=0;return}
  const elapsed=Math.min(.05,(now-prev)/1000||1/60)
  if(prev&&elapsed<1/65){raf=requestAnimationFrame(loop);return}
  prev=now
  const n=Math.ceil(elapsed*90)
  for(let i=0;i<n;i++){
   time+=elapsed/n
   w.tissue(time,elapsed/n,mx,my,vx,vy,force,ptr[0],sizes[0])
  }
  vx*=.75;vy*=.75
  w.vessels(time,ptr[1],sizes[1],ptr[2],sizes[2])
  w.intake(time,cells.length/3,ptr[3],sizes[3])
  paint?.(state,time)
  if(paint)art.classList.add('active')
  drawFlow()
  raf=requestAnimationFrame(loop)
 }
 function wake(){
  if(!raf)raf=requestAnimationFrame(loop)
 }
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;wake()}).observe(art)
 motion.addEventListener('change',wake)
 document.addEventListener('visibilitychange',wake)
 document.addEventListener('motionchange',wake)
}
if(art)mount().catch(err=>console.warn('Static artwork active',err.message))
