// What real conversations hold and the short one of mock-server.mjs does not, by name: POST /e2e/scene?is=<name> puts one in its place.
// `end` is a word that only the last message has, so whoever sees it sees all of it.
const words = `Done. **All 14 tests pass**, *nothing* else changed, and ***both* at once** hold. The __old *way* of it__ is ~~gone~~ kept, see \`src/a.ts:42\`, [notes](https://example.com/a?b=1&c=2 "Notes"), <https://example.com>, mail@example.com, www.example.com and ![a picture](https://example.com/p.png).

1. First, \`src/a.ts:42\`
2. Then [\`b.ts\`](src/b.ts)
   - nested **bold with \`code\` and *more***
     1. deeper
   - a line\\
     that goes on
3. Last

- [x] done
- [ ] not yet

Heading of its own
---

> A quote with a [link](https://example.com).
>
> > and one inside

| File | What | Lines |
| :--- | :---: | ---: |
| \`a.ts\` | **new** \\| old | 12 |
| [b](src/b.ts) | *x* & y | 3 |
| c | |

***

Some <b>marks</b>, <kbd>K</kbd>, <!-- a remark --> &amp; &copy; &#169; signs, a \\* star, $x^2$ and "quotes" — with a dash…

<details><summary>More</summary>

Hidden **words**.

</details>

> [!WARNING]
> Mind this one.`
const code = {
  ts: 'import { x } from "./x"\nexport const f = async <T,>(a: T, b = /[a-z]+\\/"/gi): Promise<string> => {\n  // keeps order\n  for (const e of a as any[]) if (e.at <= 1e3 && !e.done) return `at ${e.at + `${b}`}`\n  switch (typeof a) { case "string": return a ?? null; default: throw new Error(\'no\') }\n}\n/** @param a one */\nclass A extends B { #p = 0x1f; static get q() { return this.#p } }',
  tsx: 'export function Row({ name, on }: Props) {\n  return <li className="row" key={name} onClick={() => on(name)}>{name ? <b>{name}</b> : "none"}</li>\n}',
  python: 'from os import path\n@cached\ndef f(x: int, *a, **k) -> str:\n    """Says\n    more."""\n    if x is None or not a: raise ValueError(f"{x!r} {k[\'a\']}")\n    return r"\\d" + \'\'\'three\'\'\'  # why\nclass A(B):\n    n = 0xff + 1_000.5e3',
  rust: "use std::fmt;\n#[derive(Debug)]\npub struct A<'a> { b: &'a str }\nimpl<'a> A<'a> { fn c(&self) -> Option<Vec<u8>> { let r = r#\"raw \"x\"\"#; println!(\"{r:?}\"); Some(vec![b'\\n', 0xff]) } } /* a /* nested */ one */",
  blood: 'pub fn App.rows(s: App) -> Vec<Row> fails { Bad } {\n    let n: u64 = 0\n    // counts\n    for r in s.all { if r.kind is .Reply { n += 1 } else { try s.say("at ${r.id}") } }\n    match n { 0 => [], _ => s.all.clone() }\n}',
  go: 'package main\nimport "fmt"\nfunc main() { ch := make(chan int); go func() { ch <- 1 }(); fmt.Printf("%d\\n", <-ch); s := `raw` }',
  bash: '#!/bin/bash\nset -e\nfor f in *.ts; do echo "$f: ${f%.ts}" | sed \'s/a/b/g\' >> out.txt; done # comment\nif [ -z "$A" ]; then export A=$(cat <<EOF\nx $B\nEOF\n); fi',
  json: '{"a": [1, true, null, -2.5e3], "b": {"c": "d\\n\\u00e9"}}',
  yaml: 'on:\n  push: { branches: [main] }\njobs:\n  - name: "a" # one\n    run: |\n      npm test\n    if: true',
  html: '<!doctype html>\n<div class="a" data-b=\'c\' hidden><!-- a remark -->b &amp; c<script>let a = 1 < 2</script><style>.a { color: red }</style></div>',
  css: '@media (min-width: 40rem) { .a:hover > #b::before { color: #ff0000; width: calc(100% - 2px); content: "x"; --v: 1 !important } } /* why */',
  sql: "SELECT a.id, count(*) AS n FROM users a LEFT JOIN b ON a.id = b.user_id WHERE a.name LIKE '%x''y%' AND n > 10 GROUP BY 1; -- why",
  diff: 'diff --git a/x.ts b/x.ts\nindex 1a2b3c..4d5e6f 100644\n--- a/x.ts\n+++ b/x.ts\n@@ -1,2 +1,2 @@ function f()\n-old\n+new\n same',
  c: '#include <stdio.h>\n#define N 10\nint main(void) { char *s = "a\\n"; for (int i = 0; i < N; i++) printf("%s%c", s, \'x\'); return 0; }',
  java: 'package a;\npublic final class A<T extends B> implements C { @Override public String toString() { return """\n  text\n  """ + 1L; } }',
  swift: 'struct V: View { @State var n = 0\n  var body: some View { Text("n \\(n)").onTapGesture { n += 1 } } }',
  ruby: "class A < B\n  attr_reader :a\n  def b(x) = x.map { |y| \"#{y} #{:c}\" } unless nil # why\nend",
  toml: '[package]\nname = "a" # one\nn = 1\non = true\nat = 2026-01-01',
  '': 'no language\n  at all',
  mystery: 'a language nobody knows { "x" }',
}
const commands = ['git status --short', `cat package.json | jq '.scripts'`, 'rg -n "useEffect\\(" src | head -20', 'cd app && npm run build 2>&1 | tail -30', `python3 - <<'EOF'\nimport json\nprint(json.dumps({'a': 1}))\nEOF`, `sed -n '1,120p' src/main.ts`, `/bin/zsh -lc 'git diff --stat "HEAD~1" && ls -la'`, 'for f in *.ts; do echo "$f"; done', 'FOO=1 bun test --filter "a \'b\' c"', 'curl -s "http://localhost:3000/$(cat port)?a=1"; echo $?', `node -e "console.log(\`a \${1 + 1}\`)" > out.txt`, `bash -c "cd 'a b' && (npm ci || exit 1)"`, 'sudo env A="${B:-c}" timeout 5 make -j8', 'gh pr view 12 --json title', 'echo "never closed']

export const SCENES = {
  talk: { end: 'Closing words', items: at => [
    at('user_message', { text: 'Look at `src/a.ts` and **say** what is wrong:\n\n```ts\nconst a = "b"\n```\n\n- one\n- two' }),
    ...commands.map((input, i) => at('command_execution', { input, exitCode: i % 5 === 3 ? 1 : 0, outputOmitted: true, ...(i % 4 === 1 ? { title: 'Look at part ' + i } : {}) })),
    at('assistant_message', { text: words }), at('user_message', { text: 'And in other languages?' }),
    at('assistant_message', { text: Object.entries(code).map(([k, v]) => '```' + k + '\n' + v + '\n```').join('\n\n') + '\n\n~~~js title="a.js"\nlet a = 1\n~~~\n\n    an indented one\n\nКод, 代码, コード, العربية, שלום, 👩‍💻 é.\n\nClosing words.' }),
  ] },
  work: { end: 'All of it is in place', items: at => [
    at('user_message', { text: 'Change it, and plan the rest.', attachments: [{ type: 'image', id: 'i1', name: 'a.png', mimeType: 'image/png', sizeBytes: 2048 }, { type: 'file', id: 'f1', name: 'b.pdf', mimeType: 'application/pdf', sizeBytes: 4096 }] }),
    at('reasoning', { text: '**Reading the parts**\n\nHow do they fit together?' }),
    at('file_change', { changes: [{ path: '/tmp/e2e/one/src/a.ts', operation: 'update', additions: 3, deletions: 1, diff: '--- a/src/a.ts\n+++ b/src/a.ts\n@@ -1,3 +1,5 @@\n one\n-two\n+2\n+3\n+4\n end' }] }),
    at('file_change', { fileName: 'src/new.ts', operation: 'create' }), at('file_change', { changes: [{ path: 'a.ts', operation: 'update' }, { path: 'b.ts', operation: 'delete' }, { path: 'c.ts', oldPath: 'd.ts', operation: 'update' }] }),
    at('file_change', { status: 'failed', changes: [{ path: 'src/x.py', operation: 'update' }] }),
    at('file_search', { pattern: 'use.*', title: '' }), at('file_search', { pattern: '**/*.ts', title: 'Searched files **/*.ts' }), at('web_search', { patterns: ['blood language', 'wasm split'] }),
    at('dynamic_tool', { toolName: 'Read', input: { file_path: '/tmp/e2e/one/src/a.ts' } }), at('dynamic_tool', { toolName: 'Grep', input: { pattern: 'x', path: 'src' } }), at('dynamic_tool', { toolName: 'Skill', input: { skill: 'verify' } }),
    at('dynamic_tool', { toolName: 'mcp__github__create_issue', input: { title: 'a' }, toolSource: { kind: 'mcp', name: 'github' } }), at('dynamic_tool', { toolName: 'mcp__t3-code__delegate_task', input: { task: 'Look', title: 'Look' } }), at('dynamic_tool', { toolName: 'js', input: { code: 'sky.click()' }, toolSurface: 'computer', status: 'failed' }),
    at('subagent', { title: 'Independent audit', subagentId: 'sa-1', childThreadId: 'thread:delegated-task:command%3Amcp%3Ae2e-subagent', prompt: 'Audit', result: 'Fine' }),
    at('todo_list', { steps: [{ text: 'One', status: 'completed' }, { text: 'Two', status: 'running' }, { text: 'Three', status: 'pending' }] }),
    at('proposed_plan', { markdown: '# The rest\n\n1. **First** this\n2. Then `that`\n\n```ts\nconst a = 1\n```\n\n| a | b |\n| - | - |\n| 1 | 2 |' }),
    at('notification', { summary: 'Background command finished', outcome: 'completed', source: { kind: 'command', taskIds: ['t1'] }, detail: 'exit 0' }), at('system_notice', { level: 'warning', message: 'The context is nearly full' }), at('compaction', {}),
    at('user_input_request', { questions: [{ id: 'q', question: 'Which one?', options: [{ label: 'A' }, { label: 'B' }] }], questionAnswer: { answers: { q: ['A'] } } }), at('checkpoint', {}),
    at('handoff_request', { status: 'waiting', handoffStatus: 'pending', requestId: 'h' }), at('link_request', { status: 'waiting', linkStatus: 'pending', requestId: 'l' }), at('feedback_request', { status: 'waiting', feedbackStatus: 'pending', requestId: 'f', preview: { title: 'It broke' } }), at('something_new', { title: 'A kind of its own' }),
    at('user_message', { text: 'Every morning', scheduledTaskId: 'task-1' }), at('user_message', { text: 'From another thread', createdBy: 'agent', senderThreadId: 'far-thread' }),
    at('assistant_message', { text: 'All of it is in place.' }),
  ], more: () => ({ runtimeRequests: [{ id: 'rq-1', status: 'resolved', responseCapability: { type: 'live', supportsFeedback: true }, answers: { 'This session is 3 days old and 40k tokens long': "Don't ask again" } }], plans: [{ id: 'plan-1', kind: 'todo_list', runId: 'run-1', status: 'active', steps: [{ id: 's1', text: 'One', status: 'completed' }, { id: 's2', text: 'Two', status: 'running' }] }], checkpoints: [{ id: 'cp-0', status: 'ready', ordinalWithinScope: 0, files: [] }, { id: 'cp-1', runId: 'run-1', appRunOrdinal: 1, status: 'ready', ordinalWithinScope: 1, files: [{ path: 'src/a.ts', additions: 3, deletions: 1 }, { path: 'src/new.ts', additions: 9, deletions: 0 }] }] }) },
}
SCENES.long = { end: 'Answer 59', items: at => Array.from({ length: 60 }, (_, i) => [at('user_message', { text: 'Question ' + i }), ...Array.from({ length: 8 }, (_, k) => k % 3 ? at('command_execution', { input: commands[(i + k) % commands.length], exitCode: 0, outputOmitted: true }) : at('reasoning', { text: 'Checking part ' + k, textOmitted: true })), at('assistant_message', { text: `Answer ${i}, with **more *in* it**.\n\n| a | b |\n| - | - |\n| ${i} | \`x\` |` })]).flat() }

// Beside a short conversation, threads in every state the sidebar tells apart.
const day = 864e5, iso = ms => new Date(ms).toISOString()
const threads = (one, now = Date.now()) => [
  { status: 'running', activeRunId: 'r', latestRunStartedAt: iso(now - 9e4) }, { status: 'running', blockedOnThreadWait: true, latestRunStartedAt: iso(now - 9e4) }, { status: 'queued' }, { status: 'preparing' },
  { pendingRuntimeRequest: { id: 'a', kind: 'command', createdAt: iso(now - 6e4) }, status: 'running' }, { pendingRuntimeRequest: { id: 'b', kind: 'user_input', createdAt: iso(now - 6e4) }, status: 'running' }, { pendingRuntimeRequest: { id: 'c', kind: 'command', userOnly: true, createdAt: iso(now - 6e4) }, status: 'running' },
  { status: 'failed', lastError: 'It broke', lastErrorClass: 'provider', latestRunCompletedAt: iso(now - 5e4), lastVisitedAt: iso(now - day) }, { status: 'failed', lastError: 'Limit', lastErrorClass: 'usage_limit', usageLimitResetAt: iso(now + day), latestRunCompletedAt: iso(now - 5e4), lastVisitedAt: iso(now - day) },
  { status: 'completed', latestRunCompletedAt: iso(now - 5e4), lastVisitedAt: iso(now - day) }, { status: 'completed', hasActionableProposedPlan: true }, { status: 'completed', pendingBackgroundTasks: [{ kind: 'background_task', awaited: true }] }, { status: 'completed', pendingBackgroundTasks: [{ kind: 'sign_in', needsUserAction: true, needsUserActionAt: iso(now - 6e4) }] },
  { pinnedAt: iso(now - day), pinOrderKey: 'a' }, { pinnedAt: iso(now - day), group: { id: 'g1', name: 'Release', icon: { kind: 'emoji', emoji: '🚀' } } }, { group: { id: 'g1', name: 'Release', icon: { kind: 'emoji', emoji: '🚀' } } }, { group: { id: 'g2', name: 'Later', icon: { kind: 'monogram', text: 'LA', color: 'blue' } }, status: 'running' }, { group: { id: 'g2', name: 'Later' } },
  { snoozedUntil: iso(now + day), snoozedAt: iso(now - day) }, { snoozedUntil: iso(now - 6e4), snoozedAt: iso(now - day) }, { settledAt: iso(now - day), settledOverride: 'settled' }, { settledAt: iso(now - 9 * day), settledOverride: 'settled', group: { id: 'g1', name: 'Release' } },
  { branch: 'feature/x', worktreePath: '/tmp/e2e/wt/x' }, { titleRegeneration: { requestId: 'r' } }, { projectId: 'proj-beta', interactionMode: 'plan', runtimeMode: 'full-access' }, { projectId: null }, { pendingGuestMessageCount: 2 }, { goal: { text: 'Ship it', status: 'active' } }, { handoff: { status: 'running' } }, { delegatedFrom: { environmentId: 'far', threadId: 't' } },
  { lineage: { parentThreadId: one.id, relationshipToParent: 'fork', rootThreadId: one.id } }, { lineage: { parentThreadId: one.id, relationshipToParent: 'subagent', rootThreadId: one.id }, status: 'running' }, { lineage: { parentThreadId: one.id, relationshipToParent: 'subagent', rootThreadId: one.id }, status: 'running', pendingRuntimeRequest: { id: 'd', kind: 'command', createdAt: iso(now - 6e4) } }, { modelSelection: { instanceId: 'codex', model: 'gpt-6.3', options: [{ id: 'reasoningEffort', value: 'high' }] }, providerInstanceId: 'codex' },
].map((more, i) => ({ ...one, id: 'scene-' + i, title: 'Thread in state ' + i, createdAt: iso(now - day - i * 1000), updatedAt: iso(now - i * 1000), latestVisibleMessage: { text: 'Said **last** ' + i }, ...more }))
SCENES.list = { end: 'Nothing more', items: at => [at('user_message', { text: 'What is left?' }), at('assistant_message', { text: 'Nothing more.' })], threads }

/** The projection of the mock with a scene in place of its items. */
export function inScene(name, projection) {
  const { items, more } = SCENES[name], threadId = projection.thread.id, run = projection.runs[0]
  let n = 0; const at = (type, about) => { const when = new Date(Date.parse(run.startedAt) + ++n * 1000).toISOString(), id = `${name}-${n}`; return { id, threadId, runId: run.id, ordinal: n, type, status: 'completed', ...(type === 'assistant_message' ? { messageId: id + '-m' } : {}), startedAt: when, completedAt: when, createdAt: when, updatedAt: when, ...about } }
  return Object.assign(projection, { turnItems: items(at) }, more?.())
}
