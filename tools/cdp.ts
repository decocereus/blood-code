import { spawn } from "bun"
export async function chrome(url:string){const dir=(await Bun.$`mktemp -d`.text()).trim(),port=9300+Math.floor(Math.random()*500)
 const p=spawn(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome","--headless=new",`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,"--no-first-run","--use-mock-keychain","--enable-unsafe-webgpu","--window-size=1500,900",url],{stdout:"ignore",stderr:"ignore"})
 let t:any;for(let i=0;i<60&&!t;i++){await Bun.sleep(200);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x:any)=>x.type==="page")}catch{}}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let n=0;const w=new Map();ws.onmessage=e=>{const m=JSON.parse(String(e.data));w.get(m.id)?.(m)}
 const cmd=(method:string,params:any={})=>new Promise<any>(r=>{w.set(++n,r);ws.send(JSON.stringify({id:n,method,params}))})
 const run=async(f:string)=>{const r=await cmd("Runtime.evaluate",{expression:`(async()=>{${f}})()`,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw Error(JSON.stringify(r.result.exceptionDetails).slice(0,900));return r.result.result.value}
 return{pid:p.pid,cmd,run,shot:async(f:string)=>{const r=await cmd("Page.captureScreenshot",{format:"png"});await Bun.write(f,Buffer.from(r.result.data,"base64"))},close:async()=>{p.kill();await p.exited;await Bun.$`rm -rf ${dir}`.quiet()}}}
