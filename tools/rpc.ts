// A raw T3 socket for lab scripts.
export const base="http://127.0.0.1:3899"
export async function rpc(){const tok=(await Bun.file(import.meta.dir+"/token").text()).trim(),H={authorization:`Bearer ${tok}`,"content-type":"application/json"}
 const post=async(p:string,b?:any)=>{const r=await fetch(base+p,{method:"POST",headers:H,body:b?JSON.stringify(b):undefined});const t=await r.text();if(!r.ok)throw Error(`${p} ${r.status} ${t.slice(0,600)}`);return JSON.parse(t)}
 const {ticket}=await post("/api/auth/websocket-ticket"),ws=new WebSocket(`ws://127.0.0.1:3899/ws?orchestrationProtocol=2&wsTicket=${encodeURIComponent(ticket)}`),waits=new Map<string,any>();let n=0
 ws.onmessage=e=>{for(const m of [JSON.parse(String(e.data))].flat()){const w=waits.get(String(m.requestId));if(m._tag==="Chunk"){ws.send(JSON.stringify({_tag:"Ack",requestId:m.requestId}));w?.each?.(m.values)}else if(m._tag==="Exit")m.exit._tag==="Success"?w?.ok(m.exit.value):w?.no(Error(w.tag+" "+JSON.stringify(m.exit).slice(0,1200)))}}
 await new Promise((r,x)=>{ws.onopen=r;ws.onerror=()=>x(Error("ws failed"))})
 return{post,close:()=>ws.close(),call:(tag:string,payload:any={},each?:any)=>{const i=String(++n);ws.send(JSON.stringify({_tag:"Request",id:i,tag,payload,headers:[]}));return new Promise<any>((ok,no)=>waits.set(i,{ok,no,tag,each}))}}}
