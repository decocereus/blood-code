// A WebGPU canvas that takes a new fragment shader at any time and keeps the last one that compiled.
export async function live(canvas, status) {
  const ad = await navigator.gpu?.requestAdapter(); if (!ad) { status('no WebGPU'); return { set() {} } }
  const d = await ad.requestDevice(), c = canvas.getContext('webgpu'), format = navigator.gpu.getPreferredCanvasFormat(); c.configure({ device: d, format })
  const u = d.createBuffer({ size: 16, usage: 72 }), layout = d.createBindGroupLayout({ entries: [{ binding: 0, visibility: 2, buffer: {} }] }), group = d.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer: u } }] })
  const pre = 'struct U{res:vec2f,time:f32,pad:f32} @group(0) @binding(0) var<uniform> u:U;\n@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{let p=array(vec2f(-1,-3),vec2f(-1,1),vec2f(3,1));return vec4f(p[i],0,1);}\n@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{return image(p.xy,u.res,u.time);}\n'
  let pipe, good = 0, bad = 0, turn = 0
  const draw = t => { if (!canvas.isConnected) return d.destroy(); if (pipe) { const w = canvas.clientWidth * devicePixelRatio | 0, g = canvas.clientHeight * devicePixelRatio | 0; if (canvas.width !== w || canvas.height !== g) { canvas.width = w; canvas.height = g }
    d.queue.writeBuffer(u, 0, new Float32Array([canvas.width, canvas.height, t / 1000, 0])); const e = d.createCommandEncoder(), p = e.beginRenderPass({ colorAttachments: [{ view: c.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }] }); p.setPipeline(pipe); p.setBindGroup(0, group); p.draw(3); p.end(); d.queue.submit([e.finish()]) } requestAnimationFrame(draw) }
  requestAnimationFrame(draw)
  return { get counts() { return { good, bad } }, async set(code) { const mine = ++turn, t = performance.now(); d.pushErrorScope('validation')
    try { const module = d.createShaderModule({ code: pre + code }), next = await d.createRenderPipelineAsync({ layout: d.createPipelineLayout({ bindGroupLayouts: [layout] }), vertex: { module }, fragment: { module, targets: [{ format }] } }); if (mine === turn) pipe = next; good++; status(`shader ${good} · ${(performance.now() - t).toFixed(0)} ms`) } catch { bad++ } finally { d.popErrorScope() } } }
}
