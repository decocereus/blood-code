// Opens the original T3 web app on the lab server and saves a picture and the DOM of a screen.
import { chrome } from "./cdp"
const out=import.meta.dir+"/orig";await Bun.$`mkdir -p ${out}`
const text=await Bun.$`${process.env.HOME}/.t3/bin/t3 pair --base-dir ${import.meta.dir}/home`.env(Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.startsWith("T3"))) as any).nothrow().text()
const tok=text.match(/token(?:%3D|=)([A-Z0-9]+)/)?.[1]??text.match(/Token:\s*(\S+)/)?.[1]; if(!tok)throw Error("no pairing token in: "+text.replace(/[^\x20-\x7e\n]/g,"").slice(0,600))
const c=await chrome("about:blank");await c.cmd("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:2,mobile:false});await c.cmd("Emulation.setEmulatedMedia",{features:[{name:"prefers-color-scheme",value:"dark"},{name:"prefers-reduced-motion",value:"reduce"}]})
await c.cmd("Page.navigate",{url:`http://127.0.0.1:3899/pair#token=${tok}`});await Bun.sleep(5000)
console.log(await c.run("return location.href.replace(/token=.*/,'token')+' | '+document.title+' | '+document.body.innerText.slice(0,500)"))
export { c, out }
if(import.meta.main){await c.shot(out+"/home.png");await Bun.write(out+"/home.html",await c.run("return document.documentElement.outerHTML"));await c.close();process.exit(0)}
