import { chrome } from "./cdp"
const c=await chrome("http://127.0.0.1:3898/");for(let i=0;i<60&&!await c.run("return !!window.ready&&!!document.querySelector('.thread')");i++)await Bun.sleep(100)
await c.run("document.querySelector('.thread').click()");await Bun.sleep(800)
console.log("history rows",await c.run("return document.querySelectorAll('.row').length"))
await c.run("const t=document.getElementById('text');t.focus()")
await c.cmd("Input.insertText",{text:process.argv[2]});await c.cmd("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13})
const n0=await c.run("return document.querySelectorAll('.assistant_message').length"),t0=Date.now();let last="",still=0,mid=false
while(Date.now()-t0<75000){await Bun.sleep(400);const s=await c.run("return JSON.stringify([document.querySelectorAll('.assistant_message').length,canvasLive.counts,document.getElementById('rows').innerText.length,document.querySelector('.dot').className,labErrors])");const [n,g,,dot]=JSON.parse(s)
 if(s!==last)console.log(((Date.now()-t0)/1000).toFixed(1)+"s",s);still=s===last?still+1:0;last=s
 if(!mid&&g.good>=2&&/running/.test(dot)){mid=true;await c.shot("live-mid.png")}
 if(n>n0&&!/running|starting/.test(dot)&&still>3)break}
await c.run("const s=document.getElementById('scroll');s.scrollTop=s.scrollHeight");await Bun.sleep(300);await c.shot("live-end.png");console.log("stats",await c.run("return app.stats"));await c.close()
