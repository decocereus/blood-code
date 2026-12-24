#!/usr/bin/env bun
// Strictly READ-ONLY local replay server for real-thread corpus sweeps (`e2e/corpus-sweep.mjs --corpus <file>`).
// Replays a corpus JSON (assembled from sanctioned read-only t3_thread_list / t3_thread_read outputs)
// over T3 Code's Orchestration v2 WebSocket protocol, and explicitly refuses & logs ANY mutating RPC.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'

const args = process.argv.slice(2)
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }
const distDir = resolve(arg('--dist', join(import.meta.dir, '..', 'dist')))
const corpusFile = resolve(arg('--corpus', ''))
const reqPort = Number(arg('--port', '0'))

if (!existsSync(join(distDir, 'blood-code.wasm'))) {
  console.error(`Missing ${join(distDir, 'blood-code.wasm')}. Build dist first with tools/build.sh.`)
  process.exit(1)
}
if (!corpusFile || !existsSync(corpusFile)) {
  console.error(`Missing --corpus JSON file: ${corpusFile}`)
  process.exit(1)
}

const corpus = JSON.parse(readFileSync(corpusFile, 'utf8'))
const envId = corpus.envId || 'env-corpus-readonly'
const label = corpus.label || 'Corpus Replay (Read-Only)'
const wasmSize = statSync(join(distDir, 'blood-code.wasm')).size

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

const NOW = new Date().toISOString()

// Build Projects list from corpus threads
const projectMap = new Map()
for (const p of corpus.projects ?? []) {
  projectMap.set(p.id, p)
}
for (const t of corpus.threads ?? []) {
  const pid = t.projectId || 'proj-corpus'
  if (!projectMap.has(pid)) {
    projectMap.set(pid, {
      id: pid,
      title: `project-${pid.slice(0, 8)}`,
      workspaceRoot: t.worktreePath || `/tmp/corpus/${pid.slice(0, 8)}`,
      createdAt: t.createdAt || NOW,
      updatedAt: t.updatedAt || NOW,
      isScratch: false,
    })
  }
}
const PROJECTS = [...projectMap.values()]

// Normalize real T3 thread summaries into Orchestration v2 shell thread objects
const THREADS = (corpus.threads ?? []).map(t => ({
  id: t.threadId || t.id,
  projectId: t.projectId || 'proj-corpus',
  title: t.title || 'Untitled Thread',
  providerInstanceId: t.providerInstanceId || 'claudeAgent',
  modelSelection: t.modelSelection || { instanceId: t.providerInstanceId || 'claudeAgent', model: t.model || 'claude-opus-5-6' },
  runtimeMode: t.runtimeMode || 'full-access',
  interactionMode: t.interactionMode || 'default',
  branch: t.branch ?? null,
  worktreePath: t.worktreePath ?? null,
  status: t.status || 'completed',
  latestRunId: t.latestRunId ?? null,
  activeRunId: t.activeRunId ?? (t.status === 'running' ? t.latestRunId : null),
  pinned: Boolean(t.pinned),
  settled: Boolean(t.settled),
  settledAt: t.settledAt ?? (t.settled ? (t.updatedAt || NOW) : null),
  snoozed: Boolean(t.snoozed),
  snoozedUntil: t.snoozedUntil ?? null,
  archivedAt: t.archived ? (t.updatedAt || NOW) : null,
  group: t.group ?? null,
  pullRequests: t.pullRequests ?? [],
  pullRequestCount: t.pullRequestCount ?? (t.pullRequests?.length ?? 0),
  openPullRequestCount: t.openPullRequestCount ?? 0,
  pendingBackgroundTasks: t.pendingBackgroundTasks ?? [],
  lineage: t.parentThreadId ? { parentThreadId: t.parentThreadId, relationshipToParent: t.relationshipToParent || 'subagent', rootThreadId: t.parentThreadId } : undefined,
  createdAt: t.createdAt || NOW,
  updatedAt: t.updatedAt || NOW,
  lastVisitedAt: t.updatedAt || NOW,
}))

const THREAD_BY_ID = new Map(THREADS.map(t => [t.id, t]))
const DETAIL_BY_ID = new Map()
const ITEM_BY_ID = new Map()

for (const [tid, detail] of Object.entries(corpus.details ?? {})) {
  const thread = THREAD_BY_ID.get(tid) || {
    id: tid,
    projectId: detail.thread?.projectId || 'proj-corpus',
    title: detail.thread?.title || tid,
    providerInstanceId: detail.thread?.providerInstanceId || 'claudeAgent',
    modelSelection: { instanceId: detail.thread?.providerInstanceId || 'claudeAgent', model: detail.thread?.model || 'claude-opus-5-6' },
    runtimeMode: detail.thread?.runtimeMode || 'full-access',
    interactionMode: detail.thread?.interactionMode || 'default',
    branch: detail.thread?.branch ?? null,
    worktreePath: detail.thread?.worktreePath ?? null,
    createdAt: detail.thread?.createdAt || NOW,
    updatedAt: detail.thread?.updatedAt || NOW,
    lastVisitedAt: detail.thread?.updatedAt || NOW,
    archivedAt: null,
    settledAt: detail.thread?.settledAt ?? null,
  }
  const runs = (detail.recentRuns ?? []).map(r => ({
    id: r.runId || r.id,
    threadId: tid,
    ordinal: r.ordinal ?? 1,
    providerInstanceId: r.providerInstanceId || thread.providerInstanceId,
    modelSelection: { instanceId: r.providerInstanceId || thread.providerInstanceId, model: r.model || 'claude-opus-5-6' },
    status: r.status || 'completed',
    requestedAt: r.requestedAt || NOW,
    startedAt: r.startedAt || NOW,
    completedAt: r.completedAt ?? null,
  }))
  const turnItems = (detail.items ?? []).map((it, idx) => {
    const id = it.itemId || it.id || `item-${idx}`
    let toolName = it.toolName ?? undefined
    let input = it.commandInput ?? it.input ?? undefined
    let output = it.commandOutput ?? it.output ?? undefined
    let text = it.text ?? ''
    if (it.type === 'dynamic_tool' && !toolName && typeof text === 'string' && text.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(text)
        if (parsed.toolName) toolName = parsed.toolName
        if (parsed.input !== undefined && input === undefined) input = parsed.input
        if (parsed.output !== undefined && output === undefined) output = parsed.output
      } catch {
        const m = text.match(/"toolName"\s*:\s*"([^"]+)"/)
        if (m) toolName = m[1]
      }
    }
    const ts = it.updatedAt || NOW
    const full = {
      id,
      threadId: tid,
      runId: it.runId || runs[0]?.id || 'run-1',
      ordinal: it.position ?? (idx + 1),
      messageId: it.messageId ?? null,
      type: it.type || 'assistant_message',
      status: it.status || 'completed',
      title: it.title ?? it.commandDescription ?? toolName ?? null,
      toolName,
      text,
      input,
      output,
      startedAt: it.startedAt || ts,
      completedAt: it.completedAt || ts,
      createdAt: it.createdAt || ts,
      updatedAt: ts,
    }
    ITEM_BY_ID.set(id, full)
    return full
  })
  DETAIL_BY_ID.set(tid, { thread, runs, turnItems })
}

function makeProjection(tid, compactBodies) {
  const d = DETAIL_BY_ID.get(tid)
  const t = d?.thread || THREAD_BY_ID.get(tid) || THREADS[0]
  const rawItems = d?.turnItems ?? [
    { id: `synth-${tid}`, threadId: tid, runId: 'run-1', ordinal: 1, type: 'assistant_message', status: 'completed', text: `Thread ${t?.title ?? tid}`, createdAt: NOW, updatedAt: NOW },
  ]
  const turnItems = compactBodies
    ? rawItems.map(it => {
        if ((it.type === 'command_execution' || it.type === 'dynamic_tool') && (it.output || '').length > 240) {
          return { ...it, output: undefined, outputOmitted: true }
        }
        if (it.type === 'reasoning' && (it.text || '').length > 240) {
          return { ...it, text: it.text.slice(0, 140) + '…', textOmitted: true }
        }
        return it
      })
    : rawItems
  return {
    thread: t,
    runs: d?.runs ?? [{ id: 'run-1', threadId: t.id, ordinal: 1, providerInstanceId: t.providerInstanceId, modelSelection: t.modelSelection, status: t.status || 'completed', requestedAt: NOW, startedAt: NOW }],
    attempts: [], nodes: [], subagents: [], providerSessions: [], providerThreads: [], providerTurns: [],
    runtimeRequests: [], messages: [], plans: [], checkpoints: [],
    turnItems,
  }
}

// Strict fail-closed read-only allowlist (mirrors e2e/corpus-sweep.mjs browser firewall).
const READ_ONLY_ALLOW = new Set([
  'assets.createUrl',
  'orchestration.subscribeShell',
  'orchestration.subscribeThread',
  'orchestration.getTurnItem',
  'orchestration.getThreadFamily',
  'orchestration.getThreadLinkMetadata',
  'orchestration.getWorkflowScript',
  'orchestration.listOlderSettledThreads',
  'orchestration.getOlderSettledThreads',
  'orchestration.subscribePromptSuggestion',
  'peerLinks.names',
  'peerLinks.subscribeThread',
  'peerLinks.threadItem',
  'peerLinks.threadHistoryPage',
  'preview.list',
  'review.getDiffPreview',
  'server.getConfig',
  'subscribeServerConfig',
  'server.subscribeConfig',
  'server.getStorageCleanupReport',
  'server.getProviderRuntimeModeLimits',
  'server.reportClientActivity',
  'server.probe',
  'server.subscribeUsageLimits',
  'server.subscribeBackgroundActivity',
  'server.getProjectFile',
  'homeWidgets.subscribe',
  'subscribeVcsStatus',
  'subscribeProjectClones',
  'subscribeServerLifecycle',
  'subscribeDiscoveredLocalServers',
  'subscribeWorktreeSetup',
  'subscribePreviewEvents',
  'subscribeTerminalMetadata',
  'scheduledTasks.subscribe',
  'pullRequests.list',
  'pullRequests.summary',
  'pullRequests.detail',
  'pullRequests.checks',
  'pullRequests.activity',
  'pullRequests.linkedThreads',
  'pullRequests.filesViewed',
  'pullRequests.subscribeRefreshes',
  'pullRequests.subscribeLinkedThreadRefreshes',
  'issues.list',
  'issues.templates',
  'issues.summaries',
  'issues.linkedThreads',
  'workflows.counts',
  'workflows.list',
  'tools.list',
  'sourceControl.starred',
  'projects.listEntries',
  'projects.searchEntries',
  'scheduledTasks.list',
  'git.status',
  'git.listBranches',
  'vcs.status',
  'vcs.diff',
  'vcs.listRefs',
])
const WS_CONTROL_ALLOW = new Set(['Ping', 'Pong', 'Ack', 'Interrupt'])
const rpcLog = []
const writeAttempts = []

function sendJson(ws, obj) { ws.send(JSON.stringify(obj)) }
function okExit(id, value) { return { _tag: 'Exit', requestId: id, exit: { _tag: 'Success', value } } }
function failExit(id, message) { return { _tag: 'Exit', requestId: id, exit: { _tag: 'Failure', cause: [{ _tag: 'Fail', error: { _tag: 'Error', message } }] } } }
function chunk(id, values) { return { _tag: 'Chunk', requestId: id, values } }

const server = Bun.serve({
  hostname: '127.0.0.1',
  port: reqPort,
  fetch(req, srv) {
    const u = new URL(req.url)
    if (u.pathname === '/ws' || u.pathname === '/rpc') {
      if (srv.upgrade(req)) return undefined
      return new Response('upgrade failed', { status: 400 })
    }
    if (u.pathname === '/e2e/health') {
      return Response.json({ ok: true, readOnly: true, pid: process.pid, envId, label, dist: distDir, wasmBytes: wasmSize, threadCount: THREADS.length, detailCount: DETAIL_BY_ID.size })
    }
    if (u.pathname === '/e2e/log') {
      return Response.json({ rpcLog, writeAttempts })
    }
    if (u.pathname === '/.well-known/t3/environment') {
      return Response.json({
        environmentId: envId, label, orchestrationProtocolVersion: 2,
        httpBaseUrl: u.origin, wsBaseUrl: u.origin.replace(/^http/, 'ws'),
        capabilities: { storageCleanupRun: false, attachmentUploads: false, threadSettlement: true, threadSnooze: true, threadGroups: true, threadPullRequests: true, serverVersion: '0.0.0-corpus-readonly' },
      })
    }
    if (u.pathname === '/api/auth/session' && (req.method === 'GET' || req.method === 'HEAD' || req.method === 'POST')) {
      return Response.json({ authenticated: true, role: 'owner', auth: { policy: 'local', bootstrapMethods: [] } })
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      writeAttempts.push({ kind: 'http', method: req.method, path: u.pathname, at: Date.now() })
      return Response.json({ error: 'Read-only corpus replay server refuses writes' }, { status: 403 })
    }

    let rel = u.pathname === '/' ? 'index.html' : u.pathname.replace(/^\/+/, '')
    let filePath = join(distDir, rel)
    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      const baseName = rel.split('/').pop() ?? ''
      const baseFile = baseName ? join(distDir, baseName) : ''
      if (baseFile && existsSync(baseFile) && !statSync(baseFile).isDirectory()) filePath = baseFile
      else filePath = join(distDir, 'index.html')
    }
    const ext = extname(filePath)
    return new Response(Bun.file(filePath), { headers: { 'content-type': MIME[ext] ?? 'application/octet-stream', 'cache-control': 'no-store' } })
  },
  websocket: {
    message(ws, raw) {
      if (typeof raw !== 'string') {
        writeAttempts.push({ kind: 'ws', tag: '(binary-frame)', at: Date.now() })
        return
      }
      let msg
      try { msg = JSON.parse(raw) } catch {
        writeAttempts.push({ kind: 'ws', tag: '(malformed-json)', at: Date.now() })
        return
      }
      if (!msg || typeof msg !== 'object') {
        writeAttempts.push({ kind: 'ws', tag: '(invalid-frame)', at: Date.now() })
        return
      }
      if (msg._tag === 'Ping') { sendJson(ws, { _tag: 'Pong' }); return }
      if (WS_CONTROL_ALLOW.has(msg._tag)) return
      if (msg._tag !== 'Request') {
        writeAttempts.push({ kind: 'ws', tag: String(msg._tag || '(unknown-tag)'), at: Date.now() })
        return
      }
      const { id, tag, payload } = msg
      rpcLog.push({ id, tag, at: Date.now() })

      if (!READ_ONLY_ALLOW.has(String(tag))) {
        writeAttempts.push({ kind: 'ws', tag: String(tag), at: Date.now() })
        sendJson(ws, failExit(id, `Read-only corpus replay server blocked non-allowlisted RPC: ${tag}`))
        return
      }

      switch (tag) {
        case 'orchestration.subscribeShell':
          sendJson(ws, chunk(id, [{ kind: 'snapshot', snapshot: { projects: PROJECTS, threads: THREADS } }]))
          return
        case 'orchestration.subscribeThread': {
          const tid = payload?.threadId
          sendJson(ws, chunk(id, [{ kind: 'snapshot', snapshotSequence: 1, projection: makeProjection(tid, payload?.acceptCompactItemBodies === true) }]))
          return
        }
        case 'orchestration.getTurnItem': {
          const it = ITEM_BY_ID.get(payload?.itemId)
          sendJson(ws, okExit(id, { item: it ?? { id: payload?.itemId, threadId: payload?.threadId, type: 'reasoning', status: 'completed', text: '' } }))
          return
        }
        case 'orchestration.getThreadLinkMetadata': {
          const out = {}
          for (const tid of payload?.threadIds ?? []) {
            const t = THREAD_BY_ID.get(tid)
            if (t) out[tid] = { title: t.title, projectId: t.projectId }
          }
          sendJson(ws, okExit(id, out))
          return
        }
        case 'server.getConfig':
        case 'subscribeServerConfig':
        case 'server.subscribeConfig': {
          const cfg = {
            version: '0.0.0-corpus-readonly',
            environmentId: envId,
            label,
            environment: { environmentId: envId, label, capabilities: { threadSettlement: true, threadSnooze: true, threadGroups: true } },
            providers: [
              { id: 'claudeAgent', instanceId: 'claudeAgent', driver: 'claudeAgent', name: 'Claude', enabled: true, status: 'ready', models: [{ id: 'claude-opus-5-6', name: 'Opus 5.6', default: true }] },
              { id: 'codex', instanceId: 'codex', driver: 'codex', name: 'Codex', enabled: true, status: 'ready', models: [{ id: 'gpt-6.3-astra', name: 'GPT-6.3 Astra' }] },
              { id: 'antigravity', instanceId: 'antigravity', driver: 'antigravity', name: 'Antigravity', enabled: true, status: 'ready', models: [{ id: 'gemini-4-neon', name: 'Gemini 4 Neon' }] },
            ],
            settings: { defaultModelSelection: { instanceId: 'claudeAgent', model: 'claude-opus-5-6' }, theme: 'system' },
            capabilities: { threadSettlement: true, threadSnooze: true, threadGroups: true },
          }
          sendJson(ws, tag === 'server.getConfig' ? okExit(id, cfg) : chunk(id, [{ type: 'snapshot', config: cfg }]))
          return
        }
        case 'homeWidgets.subscribe':
          sendJson(ws, chunk(id, [{ kind: 'snapshot', widgets: [] }]))
          return
        case 'server.probe':
          sendJson(ws, okExit(id, { serverTimeMs: Date.now() }))
          return
        case 'subscribeVcsStatus':
          sendJson(ws, chunk(id, [{ local: { isRepo: true, refName: 'main', workingTree: { insertions: 0, deletions: 0, files: [] } } }]))
          return
        case 'subscribeProjectClones':
          sendJson(ws, chunk(id, [[]]))
          return
        case 'pullRequests.list':
          sendJson(ws, okExit(id, { viewers: {}, providers: [], entries: [], errors: [], truncated: false, nextCursors: {} }))
          return
        case 'pullRequests.summary':
          sendJson(ws, okExit(id, {
            title: `PR #${payload?.number ?? 1} (${payload?.repository ?? 'repo'})`,
            state: 'open',
            isDraft: false,
            updatedAt: NOW,
            checksState: 'pending',
          }))
          return
        case 'pullRequests.detail':
          sendJson(ws, okExit(id, {
            provider: 'github',
            capabilities: { diff: true, comment: false, actions: [], mergeMethods: [], review: { inlineComment: false, reply: false, resolve: false, verdicts: [] }, reviewers: { request: false, listCandidates: false } },
            viewerPermissions: { actions: [], comment: false, resolve: false, verdicts: [], requestReviewers: false },
            projectId: payload?.projectId ?? 'proj-corpus',
            projectTitle: 'Corpus Project',
            workspaceRoot: '/tmp/corpus',
            repository: payload?.repository ?? 'owner/repo',
            number: payload?.number ?? 1,
            title: `PR #${payload?.number ?? 1}`,
            body: '',
            url: `https://github.com/${payload?.repository ?? 'owner/repo'}/pull/${payload?.number ?? 1}`,
            state: 'open',
            isDraft: false,
            mergeability: 'unknown',
            additions: 0,
            deletions: 0,
            changedFiles: 0,
            headBranch: 'main',
            baseBranch: 'main',
            createdAt: NOW,
            updatedAt: NOW,
            reviewers: [],
            labels: [],
            checks: [],
            mergeCapabilities: { merge: false, squash: false, rebase: false },
          }))
          return
        case 'pullRequests.checks':
          sendJson(ws, okExit(id, { state: 'open', checks: [] }))
          return
        case 'pullRequests.subscribeRefreshes':
          sendJson(ws, chunk(id, []))
          return
        case 'issues.list':
          sendJson(ws, okExit(id, { viewers: {}, trackers: [], entries: [], errors: [], truncated: false, nextCursors: {} }))
          return
        case 'workflows.counts':
          sendJson(ws, chunk(id, [{ running: 0, waiting: 0, completed: 0, failed: 0 }]))
          return
        case 'assets.createUrl':
          sendJson(ws, okExit(id, { relativeUrl: '' }))
          return
        case 'orchestration.getThreadFamily': {
          const tid = payload?.threadId
          const t = THREAD_BY_ID.get(tid)
          const rootId = t?.lineage?.rootThreadId || tid
          const family = THREADS.filter(x => x.id === rootId || x.lineage?.parentThreadId === rootId || x.lineage?.rootThreadId === rootId)
          sendJson(ws, okExit(id, { rootThreadId: rootId, threads: family }))
          return
        }
        case 'git.listBranches':
          sendJson(ws, okExit(id, { branches: [] }))
          return
        case 'server.getProviderRuntimeModeLimits':
          sendJson(ws, okExit(id, { limits: [] }))
          return
        case 'tools.list':
          sendJson(ws, okExit(id, { tools: [] }))
          return
        default:
          sendJson(ws, okExit(id, {}))
      }
    },
  },
})

console.log(`READY ${JSON.stringify({ url: `http://127.0.0.1:${server.port}`, port: server.port, pid: process.pid, envId, dist: distDir, threadCount: THREADS.length })}`)
process.on('SIGTERM', () => { server.stop(true); process.exit(0) })
process.on('SIGINT', () => { server.stop(true); process.exit(0) })
