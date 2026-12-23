// Writes shell/device_view.js: T3 Code's own 3D views of a device with three.js inside. Only shell/device_solid.js loads it, and only once a 3D view is opened.
// T3=<folder of T3 Code's source, its packages installed> bun tools/device_view.ts
const t3 = process.env.T3!, device = t3 + "/packages/client-runtime/src/device/"
const entry = `
export { createPhoneViewer } from "${device}phoneViewer.ts"
export { createDuoViewer } from "${device}duoViewer.ts"
export { createDuoPinch } from "${device}duoControl.ts"
export { createCanvasFrameSink } from "${device}frame.ts"
export { resolveDeviceShape } from "${device}shapeProfile.ts"
export { mountDeviceViewer } from "${t3}/apps/web/src/components/device/mountDeviceViewer.ts"`
const inside: Record<string, string> = { "@t3tools/client-runtime/device/phone-interaction": "phoneInteraction.ts" }
const made = await Bun.build({ entrypoints: ["entry"], target: "browser", format: "esm", minify: true, plugins: [{ name: "parts", setup(b) {
  b.onResolve({ filter: /^entry$/ }, a => ({ path: a.path, namespace: "in" }))
  b.onLoad({ filter: /.*/, namespace: "in" }, () => ({ contents: entry, loader: "ts" }))
  b.onResolve({ filter: /^@t3tools\// }, a => inside[a.path] ? { path: device + inside[a.path] } : { path: a.path, namespace: "none" })
  // T3 paints a new size at once through React. Here nothing waits for a render.
  b.onResolve({ filter: /^react-dom$/ }, a => ({ path: a.path, namespace: "none" }))
  b.onLoad({ filter: /.*/, namespace: "none" }, () => ({ contents: "export const flushSync = f => f()", loader: "js" }))
} }] })
if (!made.success) throw Error(made.logs.join("\n"))
const code = await made.outputs[0].text()
await Bun.write(import.meta.dir + "/../shell/device_view.js", "// Made by tools/device_view.ts from T3 Code's 3D device views (MIT, see T3-LICENSE) and three.js 0.180 (MIT, Copyright 2010-2025 Three.js Authors). Do not edit.\n" + code.trimStart())
console.log(code.length)
