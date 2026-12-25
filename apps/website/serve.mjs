import {resolve,extname} from 'node:path'
const root=resolve(import.meta.dir,'dist')
export const server=Bun.serve({hostname:'127.0.0.1',port:Number(process.env.PORT ?? 4972),async fetch(req){
 let path=new URL(req.url).pathname
 if(!/^\/[\w\/.\-]*$/.test(path) || path.includes('..'))return new Response('Not found',{status:404})
 if(['/mono','/icons'].includes(path))return Response.redirect(new URL(path+'/',req.url),301)
 if(path.endsWith('/'))path+='index.html'
 const f=Bun.file(root+path)
 if(!await f.exists())return new Response('Not found',{status:404})
 const size=f.size
 const headers={'Content-Type':({'.blood':'text/plain; charset=utf-8','.wasm':'application/wasm'})[extname(path)]||f.type,'Accept-Ranges':'bytes','Cache-Control':'no-cache'}
 const tag='W/"'+size+'-'+f.lastModified+'"'
 headers.ETag=tag
 const compress=/\.(css|html|js|json|txt|svg|xml|blood|wasm)$/.test(path)&&size>900
 if(compress)headers.Vary='Accept-Encoding'
 if(req.headers.get('if-none-match')===tag)return new Response(null,{status:304,headers})
 const r=req.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/)
 if(r){
 const a=Number(r[1]),b=Math.min(size-1,r[2]?+r[2]:size-1)
 if(a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(f.slice(a,b+1),{status:206,headers:{...headers,'Content-Range':'bytes '+a+'-'+b+'/'+size}})
 }
 if(compress&&req.headers.get('accept-encoding')?.includes('gzip')){
  headers['Content-Encoding']='gzip'
  return new Response(Bun.gzipSync(await f.arrayBuffer(),{level:5}),{headers})
 }
 return new Response(f,{headers})
}})
if(import.meta.main) console.log(server.url.href)
