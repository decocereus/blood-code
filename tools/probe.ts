// Talks T3's raw JSON protocol with no T3 or Effect code, and records every frame.
const base="http://127.0.0.1:3899", tok=(await Bun.file("token").text()).trim(), H={authorization:`Bearer ${tok}`,"content-type":"application/json"}
const post=async(p:string,b?:any)=>{const r=await fetch(base+p,{method:"POST",headers:H,body:b?JSON.stringify(b):undefined});const t=await r.text();if(!r.ok)throw Error(`${p} ${r.status} ${t.slice(0,600)}`);return JSON.parse(t)}
const id=()=>crypto.randomUUID(), t0=performance.now()
const {ticket}=await post("/api/auth/websocket-ticket")
const ws=new WebSocket(`ws://127.0.0.1:3899/ws?orchestrationProtocol=2&wsTicket=${encodeURIComponent(ticket)}`)
const out=Bun.file("frames.ndjson").writer(), waits=new Map<string,any>(), kinds:Record<string,number>={}
let n=0,done:any; const finished=new Promise(r=>done=r)
const send=(tag:string,payload:any)=>{const i=String(++n);ws.send(JSON.stringify({_tag:"Request",id:i,tag,payload,headers:[]}));return new Promise<any>((ok,no)=>waits.set(i,{ok,no,tag}))}
ws.onmessage=e=>{const s=String(e.data);out.write(JSON.stringify({ms:Math.round(performance.now()-t0),bytes:s.length,frame:JSON.parse(s)})+"\n")
 for(const m of [JSON.parse(s)].flat()){ if(m._tag==="Chunk"){ws.send(JSON.stringify({_tag:"Ack",requestId:m.requestId}));for(const v of m.values){const k=`${waits.get(String(m.requestId))?.tag}:${v.kind}${v.event?":"+v.event.type:""}`;kinds[k]=(kinds[k]??0)+1;const r=v.event?.type?.startsWith("run.")&&v.event.payload;if(r&&["completed","failed","cancelled","interrupted"].includes(r.status))setTimeout(done,1500)}}
 else if(m._tag==="Exit"){const w=waits.get(String(m.requestId));m.exit._tag==="Success"?w?.ok(m.exit.value):w?.no(Error(w.tag+" "+JSON.stringify(m.exit).slice(0,900)))} else if(m._tag!=="Pong")console.log("other",s.slice(0,300))}}
await new Promise((r,x)=>{ws.onopen=r;ws.onerror=()=>x(Error("ws failed"))})
send("orchestration.subscribeShell",{}).catch(e=>console.log(e.message))
const projectId=id(),threadId=id()
await post("/api/projects/mutate",{type:"project.create",commandId:id(),projectId,title:"Blood lab",workspaceRoot:process.cwd()+"/project"})
const text=process.argv[2]
const launch=send("orchestration.launchThread",{commandId:id(),threadId,projectId,title:"Blood streaming test",modelSelection:{instanceId:"claudeAgent",model:"claude-haiku-5-5"},runtimeMode:"approval-required",interactionMode:"default",workspaceStrategy:{type:"root"},initialMessage:{text,attachments:[]}})
await launch; send("orchestration.subscribeThread",{threadId,acceptTextDeltas:true}).catch(e=>console.log(e.message))
const tm=setTimeout(()=>{console.log("timeout");done()},85000); await finished; clearTimeout(tm); await out.end()
await Bun.write("thread.json",JSON.stringify({threadId,projectId})); console.log(kinds); ws.close(); process.exit(0)
