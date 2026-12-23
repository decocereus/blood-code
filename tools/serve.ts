// Serves dist/ with the desktop app's own CSP (ElectronProtocol.ts) and mints sockets for a lab server.
// LAB is a folder with a `token` file for the server at 127.0.0.1:3899.
const dist = (process.env.OUT ?? import.meta.dir + "/../dist") + "/", lab = process.env.LAB + "/", csp = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://challenges.cloudflare.com; connect-src 'self' blob: http: https: ws: wss:; img-src 'self' blob: data: http: https:; media-src 'self' blob: http: https:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; worker-src 'self' blob:; frame-src 'self' blob: http: https:; object-src 'self' blob: http: https:; form-action 'self'"
Bun.serve({ port: +(process.env.PORT ?? 3898), hostname: "127.0.0.1", async fetch(r) {
  const p = new URL(r.url).pathname, h = { "Content-Security-Policy": csp, "cache-control": "no-store" }
  if (p === "/lab-socket") { const t = (await Bun.file(lab + "token").text()).trim(), k = await (await fetch("http://127.0.0.1:3899/api/auth/websocket-ticket", { method: "POST", headers: { authorization: "Bearer " + t } })).json(); return new Response(`ws://127.0.0.1:3899/ws?orchestrationProtocol=2&wsTicket=${encodeURIComponent(k.ticket)}`, { headers: h }) }
  const f = Bun.file(dist + (p === "/" || p === "/new" ? "index.html" : p.slice(1).replaceAll("..", ""))); return await f.exists() ? new Response(f, { headers: h }) : new Response(null, { status: 404 })
} })
