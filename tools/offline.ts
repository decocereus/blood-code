import { chrome } from "./cdp"
const c=await chrome("http://127.0.0.1:3898/?offline");for(let i=0;i<50&&!await c.run("return !!window.ready");i++)await Bun.sleep(100)
console.log("replay",await c.run(`
 const lines=(await(await fetch('/frames')).text()).trim().split('\\n').map(l=>JSON.parse(l).frame), tid=lines.flat().flatMap(m=>m.values??[]).find(v=>v.kind==='snapshot'&&v.projection).projection.thread.id
 app.connect(); app.act('open\\n'+tid); const ids={1:'1',3:'2'}; let wall=[]
 for(const f of lines){const g=[f].flat().filter(m=>ids[m.requestId]).map(m=>({...m,requestId:ids[m.requestId]})); if(g.length) wall.push(app.frame(JSON.stringify(g)).all)}
 const row=document.querySelector('.assistant_message'), full=lines.flat().flatMap(m=>m.values??[]).filter(v=>v.event?.payload?.type==='assistant_message').at(-1), streamed=row.innerText
 const text=lines.flat().flatMap(m=>m.values??[]).filter(v=>v.event?.type==='message.updated'&&v.event.payload.role==='assistant').at(-1).event.payload.text
 const deltas=lines.flat().flatMap(m=>m.values??[]).filter(v=>v.kind==='text-delta'&&(v.target==='message')).map(v=>v.chunk).join('')
 const src=text+deltas, mk=(id,t,s)=>JSON.stringify({_tag:'Chunk',requestId:'2',values:[{kind:'event',sequence:1,event:{type:'turn-item.updated',payload:{id,type:'assistant_message',title:null,text:t,streaming:s}}}]})
 app.frame(mk('whole',src,false)); const all=document.querySelectorAll('.assistant_message'), whole=all[all.length-1].innerText
 const r=document.createRange(); r.selectNodeContents(row); getSelection().removeAllRanges(); getSelection().addRange(r); const sel=getSelection().toString().length
 return {frames:wall.length,maxMs:+Math.max(...wall).toFixed(2),chars:src.length,streamedEqualsWhole:streamed===whole,selectableChars:sel,tables:row.querySelectorAll('table').length,code:row.querySelectorAll('pre').length,tasks:row.querySelectorAll('input[type=checkbox]').length,threads:document.querySelectorAll('.thread').length,errors:labErrors}`))
await c.run("scrollTo(0,0);getSelection().removeAllRanges();document.getElementById('scroll').scrollTop=0");await c.shot("replay.png")
console.log("stress",await c.run(`
 const ev=(id,t,s)=>JSON.stringify({_tag:'Chunk',requestId:'2',values:[{kind:'event',sequence:1,event:{type:'turn-item.updated',payload:{id,type:'assistant_message',title:null,text:t,streaming:s}}}]}), pct=(a,p)=>+a.sort((x,y)=>x-y)[Math.floor(a.length*p)].toFixed(3), out={}
 const para='Some **bold** text with \`code\`, a [link](https://x.y) and enough words to wrap across lines in the view.\\n\\n', doc=n=>{let s='';for(let i=0;s.length<n;i++)s+=(i%9===0?'## Part '+i+'\\n\\n':'')+(i%7===3?'\`\`\`ts\\nconst a'+i+' = '+i+'\\nconsole.log(a'+i+')\\n\`\`\`\\n\\n':para);return s}
 for(const [name,src] of [['prose 200KB',doc(200000)],['one 60KB code block','\`\`\`ts\\n'+'const value = compute(input, options)\\n'.repeat(1580)]]){ app.frame(ev(name,'',true)); let at=0,all=[],blood=[]; while(at<src.length){const chunk=src.slice(at,at+40); const t=app.frame(JSON.stringify({_tag:'Chunk',requestId:'2',values:[{kind:'text-delta',target:'turn-item',id:name,offset:at,chunk}]})); all.push(t.all);blood.push(t.blood);at+=40} out[name]={deltas:all.length,bloodP50:pct(blood,.5),bloodP99:pct(blood,.99),withDomP50:pct(all,.5),withDomP99:pct(all,.99),max:pct(all,.9999)} }
 const items=[];for(let i=0;i<2000;i++)items.push({id:'r'+i,type:i%4?'command_execution':'assistant_message',title:'Row '+i,text:i%4?'':para,input:'ls -la '+i,streaming:false}); const big=JSON.stringify({_tag:'Chunk',requestId:'2',values:[{kind:'snapshot',projection:{turnItems:items}}]}); const t=app.frame(big); out['open 2,000-row thread']={KB:big.length>>10,blood:+t.blood.toFixed(1),withDom:+t.all.toFixed(1)}; out.wasmMB=app.exports.memory.buffer.byteLength>>20; out.errors=labErrors; return out`))
console.log("gpu",await c.run(`await canvasLive.set?.('fn image(p:vec2f,r:vec2f,t:f32)->vec4f{let q=(p-.5*r)/r.y;let d=length(q);return vec4f(vec3f(.9,.25,.1)*.05/abs(d-.3),1);}');return [canvasLive.counts,document.getElementById('status').textContent]`))
await c.close()
