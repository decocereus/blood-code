import { mkdirSync, readdirSync } from 'node:fs'

// Use a private port so a developer's running preview cannot be mistaken for this build.
process.env.PORT = '0'
const { server } = await import('../serve.mjs')
const env = { ...process.env, SITE_URL: server.url.origin }
mkdirSync('review', { recursive: true })
const checks = readdirSync('tests').filter(name => /^check-[a-z-]+\.mjs$/.test(name)).sort()
const suite = ['verify.mjs', ...checks, 'test-interactions.mjs', 'motion.mjs']
const failed = []
try {
  for (const file of suite) {
    console.log('Running ' + file)
    const proc = Bun.spawn(['node', 'tests/' + file], { env, stdout: 'inherit', stderr: 'inherit' })
    if (await proc.exited !== 0) failed.push(file)
  }
} finally {
  server.stop(true)
}
if (failed.length) {
  console.error('Failed tests:', failed.join(', '))
  process.exitCode = 1
}
