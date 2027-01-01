#!/usr/bin/env bun
// Zero-upstream-write local HTTP + WebSocket mock T3 server for Blood Code E2E & verification.
// Serves dist/ + deterministic T3 Code RPC fixtures + read-only /e2e/health and /e2e/log endpoints.
// Never touches :3773 or ~/.t3/userdata.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { inScene, SCENES } from './scenes.mjs'
import { PAPERS, TEXTS } from './papers.mjs'
import { chunk, failExit, okExit, sendJson, serveDist } from './serve.mjs'

const args = process.argv.slice(2)
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }
const distDir = resolve(arg('--dist', join(import.meta.dir, '..', 'dist')))
const reqPort = Number(arg('--port', '0'))
const envId = arg('--env-id', 'env-e2e-local')
const label = arg('--label', 'E2E Local')
// Shortcuts beside the few every suite has, as JSON.
const moreKeys = JSON.parse(arg('--keys', '[]'))
// A machine beside the one that serves the page: it has one project of its own and no threads, and pages of other addresses may ask it.
const second = args.includes('--second')
const CORS = second ? { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } : {}

if (!existsSync(join(distDir, 'blood-code.wasm'))) {
  console.error(`Missing ${join(distDir, 'blood-code.wasm')}. Build dist first with tools/build.sh.`)
  process.exit(1)
}
let rest = ''; const kept = []
// What the t3.json of every project says, once a test gave it a text.
let t3json = ''
const wasmSize = statSync(join(distDir, 'blood-code.wasm')).size

let rpcLog = []
let serverSettings = {
  threadGroupsEnabled: true,
  defaultModelSelection: { instanceId: 'claudeAgent', model: 'claude-opus-5-6' },
  defaultRuntimeMode: 'auto-accept-edits',
  theme: 'system',
}
let widgets = [
  {
    id: 'w-e2e-1', title: 'Launch checklist', version: 1, pinned: true,
    updatedAt: '2026-12-24T04:00:00.000Z',
    elements: [
      { id: 'e1', kind: 'text', text: 'Verify Blood Code parity' },
      { id: 'e2', kind: 'counter', label: 'Suites green', value: 4, min: 0, max: 10, step: 1 },
    ],
  },
]

const NOW = '2026-12-24T04:00:00.000Z'
const THREAD_MAIN = 'e2e-thread-main'
// Every file of the project.
const EIGHT = [1, 2, 3, 4, 5, 6, 7, 8].map(n => 'line ' + n).join('\n') + '\n'
const THREAD_SUB = 'thread:delegated-task:command%3Amcp%3Ae2e-subagent'
const MSG_ASSIST_ID = 'item-assist-1'

const PROJECTS = [
  { id: 'proj-alpha', title: 'alpha', workspaceRoot: '/tmp/e2e/one', createdAt: NOW, updatedAt: NOW, isScratch: false, repository: { provider: 'github', host: 'github.com', nameWithOwner: 'decocereus/blood-code', url: 'https://github.com/decocereus/blood-code' } },
  { id: 'proj-beta', title: 'beta', workspaceRoot: '/tmp/e2e/beta', createdAt: NOW, updatedAt: NOW, isScratch: false },
]

const THREADS = [
  {
    id: THREAD_MAIN, projectId: 'proj-alpha', title: 'Highlight and cite test thread',
    providerInstanceId: 'claudeAgent', modelSelection: { instanceId: 'claudeAgent', model: 'claude-opus-5-6' },
    runtimeMode: 'auto-accept-edits', interactionMode: 'default', branch: 'main', worktreePath: null,
    createdAt: NOW, updatedAt: NOW, lastVisitedAt: NOW, archivedAt: null, settledAt: null,
  },
  {
    id: THREAD_SUB, projectId: 'proj-alpha', title: 'Subagent: Independent Perf Audit (Opus 5.6)',
    providerInstanceId: 'claudeAgent', modelSelection: { instanceId: 'claudeAgent', model: 'claude-opus-5-6' },
    runtimeMode: 'auto-accept-edits', interactionMode: 'default', branch: 'main', worktreePath: null,
    lineage: { parentThreadId: THREAD_MAIN, relationshipToParent: 'subagent', rootThreadId: THREAD_MAIN },
    createdAt: NOW, updatedAt: NOW, lastVisitedAt: NOW, archivedAt: null, settledAt: null,
  },
]

// A list that is longer than its place, a turn that failed, and files on the first message, each asked for by the suite that needs it.
let crowd = 0, low = false, busy = false, fault = null, files = []
// One of the conversations of scenes.mjs in place of the short one.
let scene = ''
// Groups by thread, for the suite that asks for them. They stay through a reload, as on a real server.
let groups = null
const grouped = t => groups && t.id in groups ? { ...t, group: groups[t.id] } : t
const sockets = new Set()
// The list as a real server keeps it, for the suite that asks for it: each change has a number, and a client that says how far it heard gets only the rest.
// `as` is how the next lists are asked for: '' as a real server, 'refuse' does not know the number, 'old' ignores it, 'torn' goes away in the middle.
let ledger = null
function change(e) {
  const l = ledger, into = (all, one) => { const i = all.findIndex(x => x.id === one.id); if (i < 0) all.push(one); else all[i] = one }
  if (e.kind === 'project.updated') into(l.projects, e.project); else if (e.kind === 'project.removed') l.projects = l.projects.filter(p => p.id !== e.projectId)
  else if (e.kind === 'thread.updated') into(l.threads, e.thread); else if (e.kind === 'thread.removed') l.threads = l.threads.filter(t => t.id !== e.threadId)
  l.log.push({ ...e, sequence: ++l.seq })
}
function sayList(ws, id, ask) {
  const l = ledger, from = ask.afterSequence, whole = [{ kind: 'snapshot', snapshot: { projects: l.projects, threads: l.threads, snapshotSequence: l.seq, eventLogId: l.run } }]
  if (from === undefined || l.as === 'old') return sendJson(ws, chunk(id, whole))
  if (l.as === 'refuse') return sendJson(ws, failExit(id, 'Expected no afterSequence'))
  const end = { kind: 'synchronized', throughSequence: l.seq }
  if (ask.eventLogId !== l.run || from > l.seq) return sendJson(ws, chunk(id, [...whole, end]))
  const rest = l.log.filter(e => e.sequence > from)
  if (l.as === 'torn') { l.as = ''; sendJson(ws, chunk(id, rest.slice(0, 1))); setTimeout(() => ws.close(), 60); return }
  sendJson(ws, chunk(id, [...rest, end]))
  // Which repository each project is comes behind every list.
  sendJson(ws, chunk(id, [{ kind: 'snapshot', resolvedRepositoryIdentityRoots: [], snapshot: { projects: l.projects, threads: [], snapshotSequence: l.seq, eventLogId: l.run } }]))
}
// Methods that get no answer, as when the connection goes while one is on its way.
let mute = [], reads = false, writes = false
// While the list is held back, nothing behind it on that socket arrives either, as on a slow line.
let hold = false
// The pull requests of this machine, and the answers that wait while its host is slow.
let pulls = { entries: [], slow: false }, pullsWait = []
// Whether Codex is signed in here with a ChatGPT plan that is shared.
let plan = false
// Whether the server looks into problems with T3 Code itself, has a skill in a file, and takes files that are no pictures.
let helps = false
// Whether the project has files: the ones of papers.mjs, and a folder.
let shelf = false
// For the suite `folderTabs`: what the folders of the machine hold, in the project and outside of it. Any other path in one of them is a file.
const FOLDERS = { '/tmp/e2e/one': ['src/', 'notes.txt'], '/tmp/e2e/one/src': ['tide/', 'main.txt'], '/tmp/e2e/one/src/tide': ['low.txt'], '/srv': ['charts/'], '/srv/charts': ['north/', 'key.txt'], '/srv/charts/north': ['fjord.txt'] }
let folders = false, listed = []
const folderAt = (cwd, path) => [path?.startsWith('/') ? '' : cwd, path].filter(Boolean).join('/').replace(/\/+$/, '')
// The first message of the thread while its worktree is made, "running" until the page cancels it: then "cancelled", and told a moment after the answer, as a real server does.
let setup = ''
const setupSaid = () => ({ threadId: THREAD_MAIN, phase: setup, startedAt: NOW, endedAt: setup === 'running' ? null : new Date().toISOString(), sequence: setup === 'running' ? 1 : 2, stages: [{ id: 'checkout', status: setup, startedAt: NOW, endedAt: null, tail: [] }] })
const setupThread = () => ({ ...THREADS[0], status: setup === 'running' ? 'preparing' : 'idle', activeRunId: setup === 'running' ? 'run-1' : null, latestRunId: 'run-1' })
const crowdThreads = () => Array.from({ length: crowd }, (_, i) => ({ ...THREADS[0], id: `e2e-crowd-${i}`, title: `Crowd thread ${i}`, updatedAt: '2026-12-23T04:00:00.000Z', createdAt: '2026-12-23T04:00:00.000Z', ...(busy ? { status: 'running', activeRunId: `run-crowd-${i}`, latestRunStartedAt: new Date(Date.now() - 90000 * (i + 1)).toISOString() } : {}) }))
// Threads that a first message made: the turn runs until /e2e/finish.
const launched = new Map()
function launchedProjection({ thread, text }) {
  const live = thread.status === 'running', at = thread.createdAt, run = { id: thread.runId, threadId: thread.id, ordinal: 1, providerInstanceId: 'claudeAgent', status: live ? 'running' : 'completed', requestedAt: at, startedAt: at, completedAt: live ? null : new Date().toISOString() }
  return { ...makeMainProjection(), thread, subagents: [], runs: [run], turnItems: [
    { id: thread.id + '-u', threadId: thread.id, runId: run.id, ordinal: 1, type: 'user_message', status: 'completed', text, createdAt: at, updatedAt: at },
    ...(live ? [] : [{ id: thread.id + '-a', threadId: thread.id, runId: run.id, ordinal: 2, messageId: thread.id + '-m', type: 'assistant_message', status: 'completed', text: 'Done.', createdAt: at, updatedAt: at }]),
  ] }
}
// Says a thread again to whoever has it open, and to every list.
function tellThread(id) {
  const one = launched.get(id)
  for (const ws of sockets) {
    if (one && ws.data.shellId) sendJson(ws, chunk(ws.data.shellId, [{ kind: 'thread.updated', thread: one.thread }]))
    if (ws.data.threads?.has(id)) sendJson(ws, chunk(ws.data.threads.get(id), [{ kind: 'snapshot', snapshotSequence: ++said, projection: one ? launchedProjection(one) : activitySnapshot() }]))
  }
}
let said = 1

// Scoped to the isolated mock. Always restore the ordinary thread after this suite.
let activity = ''
// A code this machine waits for: until it was given, a browser is not signed in. It is good for one time.
let lock = '', locked = false
function activitySnapshot() {
  const projection = scene ? inScene(scene, makeMainProjection()) : makeMainProjection()
  if (setup) return Object.assign(projection, { thread: setupThread(), subagents: [], providerSessions: [], turnItems: projection.turnItems.slice(0, 1), runs: [{ ...projection.runs[0], status: setup === 'running' ? 'preparing' : 'cancelled', startedAt: null, completedAt: null, workspacePreparation: { type: 'worktree' } }] })
  if (files.length) projection.turnItems[0].attachments = files.map((name, i) => ({ type: 'file', id: `file-${i}`, name, mimeType: 'application/octet-stream', sizeBytes: 2048 }))
  if (fault) {
    Object.assign(projection.runs[0], { id: fault.run, status: 'failed' })
    projection.thread = { ...THREADS[0], status: 'failed', latestRunId: fault.run }
    for (const item of projection.turnItems) item.runId = fault.run
    projection.turnItems.push({ id: 'item-error-' + fault.run, threadId: THREAD_MAIN, runId: fault.run, ordinal: 1000, type: 'error', status: 'failed', completedAt: NOW, createdAt: NOW, updatedAt: NOW, failure: { class: fault.class, code: fault.code, message: fault.message } })
  }
  if (activity === 'branch') {
    projection.thread = {...THREADS[0], branch:'feature/a-long-branch-name-that-will-not-fit-in-the-pill'}
    return projection
  }
  if (!activity) return projection
  const startedAt = new Date(Date.now() - 76000).toISOString()
  const thread = {...THREADS[0], status:'running', activeRunId:'run-1', latestRunStartedAt:startedAt}
  projection.thread = thread
  projection.subagents = []
  Object.assign(projection.runs[0], {startedAt, completedAt:null, status:'running'})
  const next = {id:'request-1', ordinal:1000, threadId:thread.id, runId:thread.activeRunId, startedAt}
  if (activity === 'working') {
    projection.turnItems.push({...next, type:'command_execution', input:'bun test --filter login', status:'running'})
    return projection
  }
  const approval = activity === 'approval'
  thread.pendingRuntimeRequest = {id:'request-id', kind:approval?'command':'user_input', createdAt:startedAt}
  const item = {...next, requestId:'request-id', status:'waiting'}
  const request = approval ? {type:'approval_request', requestKind:'command', prompt:'bun test', command:'bun test'} :
    activity === 'secret' ? {type:'secret_request', label:'Test credential', reason:'Check the masked field', delivery:'file', secretStatus:'pending'} :
    {type:'user_input_request', responseMode:'message', questions:[{id:'chart',question:'Which chart?',options:[{label:'Line'},{label:'Bar'}]}]}
  projection.turnItems.push({...item,...request})
  return projection
}

/** The same conversation as thread `id`: a page takes no answer that names another one. */
const named = (projection, id) => ({ ...projection, thread: { ...projection.thread, id } })

function makeMainProjection() {
  return {
    thread: THREADS[0],
    runs: [{ id: 'run-1', threadId: THREAD_MAIN, ordinal: 1, providerInstanceId: 'claudeAgent', modelSelection: { instanceId: 'claudeAgent', model: 'claude-opus-5-6' }, status: 'completed', requestedAt: NOW, startedAt: NOW, completedAt: NOW }],
    attempts: [], nodes: [],
    subagents: [{ id: 'sa-1', threadId: THREAD_MAIN, runId: 'run-1', origin: 't3', driver: 'claudeAgent', providerInstanceId: 'claudeAgent', childThreadId: THREAD_SUB, title: 'Independent Perf Audit (Opus 5.6)', prompt: 'Audit Blood Code', status: 'completed', result: 'Audit complete', startedAt: NOW, completedAt: NOW, updatedAt: NOW }],
    providerSessions: [{ id: 'ps-1', providerInstanceId: 'claudeAgent', status: 'idle', capabilities: { turns: { supportsActiveSteering: true, supportsInterrupt: true }, threads: { canRollbackThread: true } } }],
    providerThreads: [], providerTurns: [], runtimeRequests: [], messages: [], plans: [], checkpoints: [],
    turnItems: [
      { id: 'item-user-1', threadId: THREAD_MAIN, runId: 'run-1', ordinal: 1, type: 'user_message', status: 'completed', text: `Summarize the three next steps for Blood Code. Related: https://app.t3.codes/threads/${envId}/${encodeURIComponent(THREAD_SUB)}`, startedAt: NOW, completedAt: NOW, createdAt: NOW, updatedAt: NOW },
      { id: 'item-cmd-1', threadId: THREAD_MAIN, runId: 'run-1', ordinal: 2, type: 'command_execution', status: 'completed', title: 'Check build size', input: 'ls -lh dist/blood-code.wasm', outputOmitted: true, exitCode: 0, startedAt: NOW, completedAt: NOW, createdAt: NOW, updatedAt: NOW },
      { id: 'item-reason-1', threadId: THREAD_MAIN, runId: 'run-1', ordinal: 3, type: 'reasoning', status: 'completed', text: 'Checking parity metrics and binary breakdown…', textOmitted: true, startedAt: NOW, completedAt: NOW, createdAt: NOW, updatedAt: NOW },
      { id: MSG_ASSIST_ID, threadId: THREAD_MAIN, runId: 'run-1', ordinal: 4, messageId: 'msg-assist-1', type: 'assistant_message', status: 'completed', text: `Here are the three next steps:\n\n1. Verify Highlight and Cite preserves full comments.\n2. Run automated browser parity suites.\n3. Optional perf/size pass: shrink blood-code.wasm and speed up subagent thread loading.\n\nSee [Perf Audit](t3-thread://v2/${envId}/${encodeURIComponent(THREAD_SUB)}) and https://app.t3.codes/threads/${envId}/e2e-thread-archived for details.`, startedAt: NOW, completedAt: NOW, createdAt: NOW, updatedAt: NOW },
    ],
  }
}

function makeSubagentProjection(compactBodies) {
  const items = [
    { id: 'sub-u1', threadId: THREAD_SUB, runId: 'sub-r1', ordinal: 1, type: 'user_message', status: 'completed', text: 'Run full independent perf & binary-size audit.', createdAt: NOW, updatedAt: NOW },
  ]
  for (let i = 0; i < 120; i++) {
    items.push({
      id: `sub-cmd-${i}`, threadId: THREAD_SUB, runId: 'sub-r1', ordinal: 2 + i * 2,
      type: 'command_execution', status: 'completed', title: `Inspect section ${i}`,
      input: `node audit.mjs --part ${i}`, outputOmitted: true, exitCode: 0, createdAt: NOW, updatedAt: NOW,
    })
    items.push({
      id: `sub-rsn-${i}`, threadId: THREAD_SUB, runId: 'sub-r1', ordinal: 3 + i * 2,
      type: 'reasoning', status: 'completed',
      text: compactBodies ? `Checking step ${i}…` : `Detailed reasoning for step ${i}. `.repeat(60),
      ...(compactBodies ? { textOmitted: true } : {}),
      createdAt: NOW, updatedAt: NOW,
    })
  }
  items.push({ id: 'sub-a1', threadId: THREAD_SUB, runId: 'sub-r1', ordinal: 250, messageId: 'msg-sub-a1', type: 'assistant_message', status: 'completed', text: '# Independent Audit Complete\n\nAll 120 inspection steps succeeded.', createdAt: NOW, updatedAt: NOW })
  return {
    thread: THREADS[1],
    runs: [{ id: 'sub-r1', threadId: THREAD_SUB, ordinal: 1, providerInstanceId: 'claudeAgent', modelSelection: { instanceId: 'claudeAgent', model: 'claude-opus-5-6' }, status: 'running', requestedAt: NOW, startedAt: NOW }],
    attempts: [], nodes: [], subagents: [], providerSessions: [], providerThreads: [], providerTurns: [], runtimeRequests: [], messages: [], plans: [], checkpoints: [],
    turnItems: items,
  }
}

// Who may connect to the second machine, with one link that is always there.
const MAY = ['orchestration:read', 'orchestration:operate', 'settings:write', 'environment:maintain', 'access:read', 'access:write']
const LINK = { id: 'link-e2e', label: 'Phone', scopes: MAY, subject: 'e2e', createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 3e6).toISOString() }
const server = Bun.serve({
  hostname: '127.0.0.1',
  port: reqPort,
  fetch(req, srv) {
    const u = new URL(req.url)
    if (second && req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
    if (second && u.pathname === '/api/auth/pairing-token') return Response.json({ id: 'link-e2e', credential: 'E2ECODE', expiresAt: LINK.expiresAt }, { headers: CORS })
    if (second && u.pathname === '/oauth/token' && req.method === 'POST') return Response.json({ access_token: 'e2e', token_type: 'Bearer', expires_in: 3600 }, { headers: CORS })
    if (second && u.pathname === '/api/auth/websocket-ticket') return Response.json({ ticket: 'e2e' }, { headers: CORS })
    if (u.pathname === '/ws' || u.pathname === '/rpc') {
      if (srv.upgrade(req, { data: {} })) return undefined
      return new Response('upgrade failed', { status: 400 })
    }
    if (u.pathname === '/e2e/activity' && req.method === 'POST') {
      const view = u.searchParams.get('view')
      if (!['','working','approval','secret','question','branch'].includes(view)) return new Response(null,{status:400})
      activity = view
      return Response.json({ok:true})
    }
    if (u.pathname === '/e2e/crowd' && req.method === 'POST') { crowd = Number(u.searchParams.get('n') ?? 0); low = u.searchParams.get('old') === '1'; busy = u.searchParams.get('run') === '1'; return Response.json({ ok: true }) }
    // A turn of a thread in the crowd starts, or ends, which moves its row.
    if (u.pathname === '/e2e/turn' && req.method === 'POST') {
      const at = new Date().toISOString(), on = u.searchParams.get('on') === '1', of = crowdThreads().find(t => t.id === u.searchParams.get('id')), thread = { ...of, status: on ? 'running' : 'completed', activeRunId: on ? 'run-' + of.id : null, updatedAt: at, latestRunStartedAt: at, latestRunRequestedAt: at }
      for (const ws of sockets) if (ws.data.shellId) sendJson(ws, chunk(ws.data.shellId, [{ kind: 'thread.updated', thread }]))
      return Response.json({ ok: true })
    }
    if (u.pathname === '/e2e/groups' && req.method === 'POST') return req.json().then(all => { groups = all; return Response.json({ ok: true }) })
    // Turns that list on, says how the next one is answered, and changes it without a word to anyone; null turns it off.
    if (u.pathname === '/e2e/list' && req.method === 'POST') return req.json().then(o => {
      if (!o) ledger = null
      else { ledger ??= { projects: [...PROJECTS], threads: [...THREADS, ...crowdThreads()], seq: 7, run: 'log-1', log: [], as: '' }; for (const e of o.changes ?? []) change(e); if (o.as !== undefined) ledger.as = o.as; if (o.run) { ledger.run = o.run; ledger.log = [] } }
      return Response.json({ ok: true, seq: ledger?.seq })
    })
    // Tells every list that is open what changed.
    if (u.pathname === '/e2e/tell' && req.method === 'POST') return req.json().then(changes => { for (const ws of sockets) if (ws.data.shellId) sendJson(ws, chunk(ws.data.shellId, changes)); return Response.json({ ok: true }) })
    if (u.pathname === '/e2e/mute' && req.method === 'POST') { mute = (u.searchParams.get('tags') ?? '').split(',').filter(Boolean); return Response.json({ ok: true }) }
    // The sockets that are open now stay open and nothing answers on them any more, as when the line died.
    if (u.pathname === '/e2e/pulls' && req.method === 'POST') return req.json().then(o => { pulls = { entries: [], slow: false, ...o }; if (!pulls.slow) for (const go of pullsWait.splice(0)) go(); return Response.json({ ok: true }) })
    if (u.pathname === '/e2e/hold' && req.method === 'POST') { hold = u.searchParams.get('is') === '1'; if (!hold) for (const ws of sockets) { const had = ws.data.held ?? []; ws.data.held = null; for (const o of had) sendJson(ws, o) } return Response.json({ ok: true }) }
    if (u.pathname === '/e2e/deaf' && req.method === 'POST') { for (const ws of sockets) ws.data.deaf = true; return Response.json({ ok: true }) }
    if (u.pathname === '/e2e/reads' && req.method === 'POST') { reads = u.searchParams.get('is') === '1'; writes = reads && u.searchParams.get('write') === '1'; return Response.json({ ok: true }) }
    if (u.pathname === '/e2e/setup' && req.method === 'POST') { setup = u.searchParams.get('is') ?? ''; return Response.json({ ok: true }) }
    if (u.pathname === '/e2e/plan' && req.method === 'POST') { plan = u.searchParams.get('is') === '1'; return Response.json({ ok: true }) }
    if (u.pathname === '/e2e/helps' && req.method === 'POST') { helps = u.searchParams.get('is') === '1'; return Response.json({ ok: true }) }
    if (u.pathname === '/e2e/drop' && req.method === 'POST') { for (const ws of sockets) ws.close(); return Response.json({ ok: true }) }
    if (u.pathname === '/e2e/folders') { if (req.method === 'POST') { folders = u.searchParams.get('is') === '1'; listed = [] } return Response.json(listed) }
    if (u.pathname === '/e2e/shelf' && req.method === 'POST') { shelf = u.searchParams.get('is') === '1'; return Response.json({ ok: true }) }
    if (TEXTS[decodeURIComponent(u.pathname.slice(12))] && u.pathname.startsWith('/e2e/papers/')) return new Response(TEXTS[decodeURIComponent(u.pathname.slice(12))])
    if (PAPERS[u.pathname.slice(12)] && u.pathname.startsWith('/e2e/papers/')) return new Response(PAPERS[u.pathname.slice(12)]())
    if (u.pathname === '/e2e/t3json' && req.method === 'POST') return req.json().then(said => { t3json = JSON.stringify(said); return Response.json({ ok: true }) })
    if (u.pathname === '/e2e/files' && req.method === 'POST') return req.json().then(names => { files = names; return Response.json({ ok: true }) })
    if (u.pathname === '/e2e/scene' && req.method === 'POST') { const is = u.searchParams.get('is') ?? ''; if (is && !SCENES[is]) return new Response(null, { status: 400 }); scene = is; return Response.json({ ok: true }) }
    if (u.pathname === '/e2e/fault' && req.method === 'POST') return req.json().then(one => { fault = one; tellThread(THREAD_MAIN); return Response.json({ ok: true }) })
    if (u.pathname === '/e2e/finish' && req.method === 'POST') {
      for (const [id, one] of launched) { one.thread = { ...one.thread, status: 'completed', activeRunId: null, updatedAt: low ? one.thread.updatedAt : new Date().toISOString() }; tellThread(id) }
      return Response.json({ ok: true, finished: launched.size })
    }
    // The late part of the program (tools/split.mjs): 'hold' keeps it back until it is told otherwise, 'gone' has no such file.
    if (u.pathname === '/e2e/rest' && req.method === 'POST') { rest = u.searchParams.get('is') ?? ''; for (const go of kept.splice(0)) go(); return Response.json({ ok: true }) }
    if (u.pathname === '/e2e/health') {
      return Response.json({ ok: true, pid: process.pid, envId, label, dist: distDir, wasmBytes: wasmSize, sockets: sockets.size, rpcCount: rpcLog.length })
    }
    if (u.pathname === '/e2e/log') {
      return Response.json({ rpcLog })
    }
    if (u.pathname === '/e2e/reset' && req.method === 'POST') {
      rpcLog = []
      return Response.json({ ok: true })
    }
    if (u.pathname === '/.well-known/t3/environment') {
      return Response.json({
        environmentId: envId, label, orchestrationProtocolVersion: 2,
        httpBaseUrl: u.origin, wsBaseUrl: u.origin.replace(/^http/, 'ws'),
        capabilities: { storageCleanupRun: true, storageCleanup: true, projectWorktreeCleanup: true, attachmentUploads: true, serverVersion: '0.0.0-e2e' },
      }, { headers: CORS })
    }
    // The last part of a thread for a page that does not follow it. It is newer than what the stream says.
    if (/^\/api\/orchestration\/threads\/[^/]+\/bounded$/.test(u.pathname)) return Response.json({ snapshotSequence: 2, historyCursor: null, hasMoreHistory: false, latestLocalTurnOrdinal: 1, projection: named(makeMainProjection(), decodeURIComponent(u.pathname.split('/')[4])) }, { headers: CORS })
    if (u.pathname === '/e2e/lock' && req.method === 'POST') { lock = u.searchParams.get('code') ?? ''; locked = !!lock; return Response.json({ ok: true }) }
    if (u.pathname === '/api/auth/browser-session' && req.method === 'POST') return req.json().then(o => {
      if (!lock || o.credential !== lock) return Response.json({ _tag: 'EnvironmentAuthInvalidError', code: 'auth_invalid', reason: 'invalid_credential' }, { status: 401 })
      lock = ''; return Response.json({ authenticated: true }, { headers: { 'set-cookie': 'e2e_session=1; Path=/; HttpOnly; SameSite=Lax' } })
    })
    if (u.pathname === '/api/auth/session' && locked && !req.headers.get('cookie')?.includes('e2e_session=1')) {
      return Response.json({ authenticated: false, auth: { policy: 'loopback-browser', bootstrapMethods: ['one-time-token'] } }, { headers: CORS })
    }
    if (u.pathname === '/api/auth/session') {
      return Response.json({ authenticated: true, role: 'owner', scopes: ['orchestration:read', 'orchestration:operate', 'terminal:operate', ...(activity === 'branch' ? ['source-control:write'] : []), ...(reads ? ['filesystem:read'] : []), ...(writes ? ['filesystem:write'] : [])], auth: { policy: 'local', bootstrapMethods: [] } }, { headers: CORS })
    }
    if (u.pathname === '/oauth/mcp/approval' && req.method === 'POST') {
      return Response.json({ status: 'ready', clientName: 'E2E MCP Client', redirectHost: '127.0.0.1:4444', scopes: ['orchestration:read'], csrfToken: 'csrf-e2e-1' })
    }
    if (u.pathname === '/oauth/mcp/decision' && req.method === 'POST') {
      return Response.json({ kind: 'approved', message: 'Approved in E2E mock' })
    }

    if (rest && /blood-code\.rest-/.test(u.pathname)) { if (rest === 'gone') return new Response('', { status: 404 }); return new Promise(go => kept.push(go)).then(() => serveDist(req, distDir)) }
    return serveDist(req, distDir)
  },
  websocket: {
    open(ws) { sockets.add(ws) },
    close(ws) { sockets.delete(ws) },
    message(ws, raw) {
      if (ws.data.deaf) return
      let msg
      try { msg = JSON.parse(String(raw)) } catch { return }
      if (msg._tag === 'Ping') { sendJson(ws, { _tag: 'Pong' }); return }
      if (msg._tag !== 'Request') return
      const { id, tag, payload } = msg
      rpcLog.push({ id, tag, payload, at: Date.now() })
      if (mute.includes(tag)) return

      switch (tag) {
        case 'orchestration.launchThread': {
          const thread = {...THREADS[0], id: 'e2e-draft-' + id, projectId: payload.projectId,
            title: payload.title, group: payload.group, status: 'completed'}
          // In a crowd it runs until it is told to end; the older suites get one that has ended.
          if (crowd) {
            const at = new Date().toISOString(), run = 'run-' + id
            Object.assign(thread, {title: payload.title ?? payload.initialMessage?.text, status: 'running', activeRunId: run, runId: run, latestRunStartedAt: at, createdAt: low ? '2026-12-01T00:00:00.000Z' : at, updatedAt: low ? '2026-12-01T00:00:00.000Z' : at})
            launched.set(thread.id, {thread, text: payload.initialMessage?.text ?? ''})
          }
          sendJson(ws, chunk(ws.data.shellId, [{kind:'thread.updated', thread}]))
          sendJson(ws, okExit(id, {threadId:thread.id}))
          return
        }
        case 'orchestration.subscribeShell':
          ws.data.shellId = id
          if (hold) ws.data.held ??= []
          if (ledger) return sayList(ws, id, payload)
          sendJson(ws, chunk(id, [{ kind: 'snapshot', snapshot: second ? { projects: [{ ...PROJECTS[0], id: 'proj-second' }], threads: [] } : { projects: PROJECTS, threads: activity ? [activitySnapshot().thread, ...THREADS.slice(1), ...crowdThreads().map(grouped)] : [...THREADS, ...crowdThreads(), ...(SCENES[scene]?.threads?.(THREADS[0]) ?? [])].map(grouped) } }]))
          return
        case 'orchestration.subscribeThread': {
          const tid = payload?.threadId
          if (!launched.has(tid) && tid !== THREAD_MAIN && tid !== THREAD_SUB && !String(tid).startsWith('e2e-crowd-')) {
            sendJson(ws, failExit(id, `ProjectionStoreThreadNotFoundError: ${tid}`))
            return
          }
          ;(ws.data.threads ??= new Map()).set(tid, id)
          const proj = launched.has(tid) ? launchedProjection(launched.get(tid)) : tid === THREAD_SUB ? makeSubagentProjection(payload?.acceptCompactItemBodies === true) : named(activitySnapshot(), tid)
          sendJson(ws, chunk(id, [{ kind: 'snapshot', snapshotSequence: 1, projection: proj }]))
          return
        }
        case 'orchestration.getTurnItem': {
          const iid = payload?.itemId
          if (iid === 'item-reason-1' || String(iid).startsWith('sub-rsn-')) {
            sendJson(ws, okExit(id, { item: { id: iid, threadId: payload?.threadId, type: 'reasoning', status: 'completed', text: `Expanded full reasoning text for ${iid} loaded on demand via getTurnItem.` } }))
          } else {
            sendJson(ws, okExit(id, { item: { id: iid, threadId: payload?.threadId, type: 'command_execution', status: 'completed', output: `Expanded stdout for ${iid}` } }))
          }
          return
        }
        case 'orchestration.dispatchCommand': {
          // A list that is kept takes these in as a real server does: what it says next is what the order asks for.
          const mine = ledger?.threads.find(t => t.id === payload.threadId), KEPT = { 'thread.group.set': () => ({ group: payload.group }), 'thread.active.reorder': () => ({ activeOrderKey: payload.orderKey, activeOrderAt: new Date().toISOString() }), 'thread.pin': () => ({ pinnedAt: NOW, pinOrderKey: payload.orderKey ?? null }), 'thread.pin.reorder': () => ({ pinOrderKey: payload.orderKey }), 'thread.unpin': () => ({ pinnedAt: null, pinOrderKey: null }) }
          if (mine && KEPT[payload.type]) {
            if (payload.type === 'thread.group.set' && (mine.group?.id ?? null) !== (payload.expectedGroup?.id ?? null)) return sendJson(ws, failExit(id, 'The thread group changed.'))
            const e = { kind: 'thread.updated', thread: { ...mine, ...KEPT[payload.type]() } }; change(e)
            for (const w of sockets) if (w.data.shellId) sendJson(w, chunk(w.data.shellId, [{ ...e, sequence: ledger.seq }]))
            return sendJson(ws, okExit(id, {}))
          }
          if (payload.type === 'thread.group.set') {
            const at = [...THREADS, ...crowdThreads()].find(t => t.id === payload.threadId), src = at && grouped(at)
            if (!src || JSON.stringify(src.group ?? null) !== JSON.stringify(payload.expectedGroup)) {
              sendJson(ws, failExit(id, 'The group changed'))
              return
            }
            if (groups) groups[src.id] = payload.group
            sendJson(ws, chunk(ws.data.shellId, [{kind:'thread.updated', thread:{...src,group:payload.group}}]))
            sendJson(ws, okExit(id, {}))
            return
          }
          const text = payload?.text ?? payload?.message?.text ?? ''
          if (String(text).includes('FORCE_REFUSAL')) {
            sendJson(ws, failExit(id, 'E2E simulated server refusal'))
            return
          }
          sendJson(ws, okExit(id, { ok: true, commandId: payload?.commandId ?? id }))
          return
        }
        case 'orchestration.getThreadLinkMetadata': {
          const out = {}
          for (const tid of payload?.threadIds ?? []) {
            const t = THREADS.find(x => x.id === tid)
            if (t) out[tid] = { title: t.title, projectId: t.projectId }
            else if (tid === 'e2e-thread-archived') out[tid] = { title: 'Archived Design Thread', projectId: 'proj-beta' }
          }
          sendJson(ws, okExit(id, out))
          return
        }
        case 'server.getUsageSummary': {
          const day = payload.sinceDay
          const bucket = { day, hourStart: payload.sinceTime, provider: 'claude', model: 'demo',
            costUsd: 1, totals: { uncachedInputTokens: 100, outputTokens: 25 } }
          const source = { fingerprint: { provider: 'claude', resolvedHomePath: '/demo' }, status: 'ok', distinctSessions: 1 }
          sendJson(ws, okExit(id, { contractVersion: 6, readAt: new Date().toISOString(), sources: [source], buckets: [bucket] }))
          return
        }
        case 'server.getConfig':
        case 'subscribeServerConfig': {
          const cfg = {
            version: '0.0.0-e2e',
            threadFind: true,
            environmentId: envId,
            ...(second ? { cwd: '/home/e2e', directEndpoints: [{ kind: 'lan', httpBaseUrl: 'http://192.168.7.7:3773/' }] } : {}),
            label,
            environment: { environmentId: envId, label, capabilities: { issues: true, vcsBranchStatus: true, storageCleanupRun: true, storageCleanup: true, projectWorktreeCleanup: true, attachmentUploads: true, ...(helps ? { triage: true, fileAttachments: { maxUploadBytes: 52428800 } } : {}) } },
            ...(helps ? { scratchWorkspaceRoot: '/home/e2e/scratch' } : {}),
            providers: [
              { id: 'claudeAgent', instanceId: 'claudeAgent', driver: 'claudeAgent', name: 'Claude', enabled: true, installed:true, auth:{}, status: 'ready', ...(helps ? { skills: [{ name: 'tide-check', path: '/home/e2e/skills/tide-check/SKILL.md', enabled: true, displayName: 'Tide Check' }] } : {}),
                usageLimits:{checkedAt:new Date().toISOString(),windows:[
                  {id:'five_hour',kind:'session',label:'Session',usedPercent:23,windowDurationMins:300,resetsAt:new Date(Date.now()+7200000).toISOString()},
                  {id:'seven_day',kind:'weekly',label:'Weekly',usedPercent:100,windowDurationMins:10080,resetsAt:new Date(Date.now()+172800000).toISOString()},
                ]}, models: [{ id: 'claude-opus-5-6', name: 'Opus 5.6', default: true }] },
              ...(plan ? [{ instanceId: 'codex', driver: 'codex', displayName: 'Codex', enabled: true, installed: true, status: 'ready', auth: { status: 'authenticated', type: 'chatgpt', email: 'reader@example.com', subscriptionSharing: true }, models: [] }] : []),
            ],
            settings: serverSettings,
            keybindings: [{ command: 'sidebar.toggle', shortcut: { key: 'b', modKey: true, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false } }, { command: 'chat.find', shortcut: { key: 'f', modKey: true, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false } }, ...(shelf ? [{ command: 'preview.find', shortcut: { key: 'f', modKey: true, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }, whenAst: { type: 'identifier', name: 'previewFocus' } }] : []), { command: 'view.reopenClosed', shortcut: { key: 't', modKey: true, metaKey: false, ctrlKey: false, shiftKey: true, altKey: false } }, ...moreKeys],
            capabilities: { storageCleanupRun: true, storageCleanup: true, projectWorktreeCleanup: true, attachmentUploads: true },
          }
          sendJson(ws, tag === 'server.getConfig' ? okExit(id, cfg) : chunk(id, [{ type: 'snapshot', config: cfg }]))
          return
        }
        case 'server.updateSettings':
          serverSettings = { ...serverSettings, ...(payload?.patch ?? payload ?? {}) }
          sendJson(ws, okExit(id, { ...serverSettings, settings: serverSettings }))
          return
        case 'server.getStorageCleanupReport':
          sendJson(ws, chunk(id, [{
            trigger: 'manual', startedAt: NOW, finishedAt: NOW, bytesFreed: 4096, omittedCount: 0,
            counts: { removed: 2, kept: 1, failed: 0 },
            entries: [
              { kind: 'worktree', path: '/tmp/e2e/one', outcome: 'removed', reason: '', bytes: 4096, files: 1 },
              { kind: 'logs', path: null, outcome: 'removed', reason: '', bytes: null, files: null },
              { kind: 'worktree', path: '/tmp/e2e/two', outcome: 'kept', reason: 'Has changes', bytes: null, files: null },
            ],
          }]))
          return
        // The machine: a little more or less at every question, as on a real one.
        case 'server.getHostResources': {
          const n = rpcLog.filter(r => r.tag === tag).length
          sendJson(ws, okExit(id, { sampledAt: new Date().toISOString(), cpuUtilization: .2 + .1 * (n % 4), cpuCount: 12, totalMemoryBytes: 32 * 2 ** 30, availableMemoryBytes: (14 - n % 3) * 2 ** 30, diskTotalBytes: 500 * 2 ** 30, diskFreeBytes: 120 * 2 ** 30, disks: [] }))
          return
        }
        case 'subscribeResourceTelemetry': {
          const run = (pid, name, gb) => ({ identity: { pid, startTimeMs: 1 }, name, command: name, category: 'agent', cpuPercent: 1, residentBytes: gb * 2 ** 30 })
          sendJson(ws, chunk(id, [{ readAt: NOW, sampleIntervalMs: 1000, processes: [run(1, 'node', 1), run(2, 'claude', 2), run(3, 'claude', 1.5), run(4, 'codex', .5)], groups: { allT3: { processCount: 4, currentCpuPercent: 4, currentRssBytes: 5 * 2 ** 30 } } }]))
          return
        }
        case 'subscribeDiscoveredLocalServers':
          sendJson(ws, chunk(id, [{ servers: [{ host: 'localhost', port: 5733, url: 'http://localhost:5733', processName: 'node', pid: 1, terminal: null }], scannedAt: NOW }]))
          return
        case 'subscribeAuthAccess':
          sendJson(ws, second ? chunk(id, [{ version: 1, revision: 1, type: 'snapshot', payload: { pairingLinks: [LINK], clientSessions: [{ sessionId: 'me', subject: 'e2e', scopes: MAY, method: 'bearer', client: { label: 'E2E', deviceType: 'desktop' }, issuedAt: NOW, expiresAt: LINK.expiresAt, connected: true, current: true }] } }]) : okExit(id, {}))
          return
        case 'homeWidgets.subscribe':
          sendJson(ws, chunk(id, [{ kind: 'snapshot', widgets }]))
          return
        // One project has another branch checked out than its threads began on.
        case 'subscribeVcsBranch':
          sendJson(ws, chunk(id, [{ isRepo: true, refName: String(payload?.cwd).endsWith('/tidepool') ? 'low-tide' : 'main' }]))
          return
        case 'orchestration.searchThreads':
          sendJson(ws, okExit(id, { matches: [] }))
          return
        case 'vcs.refreshBranch':
          sendJson(ws, okExit(id, null))
          return
        case 'subscribeVcsStatus':
          sendJson(ws, chunk(id, [{ local: { isRepo: true, refName: 'main', workingTree: { insertions: 12, deletions: 3, files: [] } } }]))
          return
        case 'subscribeProjectClones':
          sendJson(ws, chunk(id, [[]]))
          return
        case 'pullRequests.list':
          { const go = () => sendJson(ws, okExit(id, { viewers: {}, providers: pulls.entries.length ? [{ host: 'github.com', kind: 'github', searchesOnHost: true, configured: true, projectCount: 1 }] : [], entries: payload.involvement === 'all' ? pulls.entries : [], errors: [], truncated: false, nextCursors: {} })); if (pulls.slow) pullsWait.push(go); else go() }
          return
        case 'issues.list':
          sendJson(ws, okExit(id, { viewers: {}, trackers: [], entries: [], errors: [], truncated: false, nextCursors: {} }))
          return
        case 'issues.templates':
          sendJson(ws, okExit(id, { templates: [], externalTemplates: [], blankIssuesEnabled: true }))
          return
        case 'subscribeWorktreeSetup':
          ws.data.setupId = id
          if (setup && payload.threadId === THREAD_MAIN) sendJson(ws, chunk(id, [setupSaid()])); else sendJson(ws, okExit(id, {}))
          return
        case 'worktreeSetup.cancel':
          if (setup !== 'running') return sendJson(ws, okExit(id, { cancelled: false }))
          setup = 'cancelled'
          sendJson(ws, okExit(id, { cancelled: true }))
          setTimeout(() => { for (const w of sockets) { if (w.data.setupId) sendJson(w, chunk(w.data.setupId, [setupSaid()])); if (w.data.shellId) sendJson(w, chunk(w.data.shellId, [{ kind: 'thread.updated', thread: setupThread() }])) } tellThread(THREAD_MAIN) }, 150)
          return
        case 'server.prepareTriage':
          sendJson(ws, okExit(id, { prompt: '[triage-playbook.md](/home/e2e/triage/triage-playbook.md) ' }))
          return
        case 'projects.ensureScratch':
          if (helps) sendJson(ws, chunk(ws.data.shellId, [{ kind: 'project.updated', project: { ...PROJECTS[0], id: 'proj-scratch', title: 'No project', workspaceRoot: '/home/e2e/scratch' } }]))
          sendJson(ws, okExit(id, helps ? { projectId: 'proj-scratch' } : {}))
          return
        case 'projects.listEntries':
          if (folders) {
            const names = FOLDERS[folderAt(payload.cwd, payload.directoryPath)], under = payload.directoryPath ? payload.directoryPath + '/' : ''; listed.push(`${payload.cwd} ${payload.directoryPath}`)
            sendJson(ws, names ? okExit(id, { entries: names.map(n => ({ path: under + n.replace('/', ''), kind: n.endsWith('/') ? 'directory' : 'file' })), truncated: false }) : failExit(id, 'No such folder')); return
          }
          sendJson(ws, okExit(id, shelf ? { entries: payload.path || payload.directory ? [] : [{ path: 'docs', kind: 'directory' }, ...Object.keys({ ...TEXTS, ...PAPERS }).map(path => ({ path, kind: 'file' }))], truncated: false } : {}))
          return
        case 'projects.readFile':
          if (folders && FOLDERS[folderAt(payload.cwd, payload.relativePath)]) { sendJson(ws, { _tag: 'Exit', requestId: id, exit: { _tag: 'Failure', cause: [{ _tag: 'Fail', error: { _tag: 'ProjectReadFileError', failure: 'path_not_file', message: 'Not a file' } }] } }); return }
          if (shelf && TEXTS[payload.relativePath]) { const contents = TEXTS[payload.relativePath]; sendJson(ws, okExit(id, { relativePath: payload.relativePath, contents, byteLength: contents.length, truncated: false })); return }
          if (String(payload.relativePath).endsWith('/SKILL.md')) { const contents = '---\nname: tide-check\n---\nLook at the tide first.\n'; sendJson(ws, okExit(id, { relativePath: payload.relativePath, contents, byteLength: contents.length, truncated: false })); return }
        {
          const contents = t3json && payload.relativePath === 't3.json' ? t3json : EIGHT
          sendJson(ws, okExit(id, { relativePath: payload.relativePath, contents, byteLength: contents.length, truncated: false }))
          return
        }
        // The second machine has a folder beside its project, and a command for new worktrees that nobody allowed yet.
        case 'workspace.listFolders':
          sendJson(ws, okExit(id, { folders: second ? [{ path: '/srv/tools', name: 'Tools', state: 'git' }] : [] }))
          return
        case 'workspace.layoutCommands':
          sendJson(ws, okExit(id, { commands: second ? [{ kind: 'create', command: 'just make', approved: false }] : [] }))
          return
        case 'projects.writeFile':
          sendJson(ws, okExit(id, { relativePath: payload.relativePath }))
          return
        // A picture of the project is one that the page itself carries.
        case 'assets.createUrl':
          sendJson(ws, okExit(id, payload.resource?.path === 'picture.png' ? { relativeUrl: '/mcp-claude.png' } : PAPERS[payload.resource?.path?.split('/').pop()] || shelf && TEXTS[payload.resource?.path?.split('/').pop()] ? { relativeUrl: '/e2e/papers/' + encodeURIComponent(payload.resource.path.split('/').pop()) } : {}))
          return
        default:
          sendJson(ws, okExit(id, {}))
      }
    },
  },
})

console.log(`READY ${JSON.stringify({ url: `http://127.0.0.1:${server.port}`, port: server.port, pid: process.pid, envId, dist: distDir })}`)
process.on('SIGTERM', () => { server.stop(true); process.exit(0) })
process.on('SIGINT', () => { server.stop(true); process.exit(0) })
