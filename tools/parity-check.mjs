#!/usr/bin/env node
// Strict Blood Code <-> T3 Code parity auditor (prod-only: excludes *_tests.blood, comments, and vendored JS bundles).
// Usage: node parity-check.mjs <t3code_dir> <blood_code_dir> [--json]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const [T, O, flag] = process.argv.slice(2);
if (!T || !O) {
  console.error('Usage: node parity-check.mjs <t3code_dir> <blood_code_dir> [--json]');
  process.exit(2);
}

const require = createRequire(import.meta.url);
const tsPath = path.join(T, 'node_modules/.pnpm/typescript@6.0.3/node_modules/typescript/lib/typescript.js');
const ts = require(tsPath);

const VENDORED = new Set([
  'heic.js', 'panel_pdfjs_worker.js', 'diagram.js', 'comp_pen.js', 'device_view.js',
  'panel_pdfjs.js', 'diagram_math.js', 'panel_locks.js', 'panel_pics.js', 'panel_dmg.js', 'clip.js',
]);

const WINDOWS_ONLY_IPC = new Set([
  'getWslState', 'setWslBackendEnabled', 'setWslDistro', 'setWslOnly', 'toLocalBackendPath', 'takeWslImagePaste',
]);

const NON_GOAL_ORCH = new Set([
  'checkpoint.rollback', 'checkpoint.rollback-requested', // user explicitly excluded rewind
]);

function walkTs(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!/__|\/i18n$|\/test/.test(p)) walkTs(p, out);
    } else if (/\.tsx?$/.test(e.name) && !/\.(test|spec|browser|stories)\.|\.d\.ts$/.test(e.name)) {
      out.push(p);
    }
  }
  return out;
}

// Load Blood Code production code (strict: no tests, no comments in .blood, no vendored JS)
let prodBlood = '';
let prodJs = '';
let prodBloodLines = 0;
let prodJsLines = 0;
let testFiles = 0;
let testBlocks = 0;

for (const f of fs.readdirSync(path.join(O, 'src'))) {
  if (!f.endsWith('.blood')) continue;
  const s = fs.readFileSync(path.join(O, 'src', f), 'utf8');
  if (f.endsWith('_tests.blood') || f.endsWith('_test.blood')) {
    testFiles++;
    testBlocks += (s.match(/^\s*test\s+"/gm) || []).length;
    continue;
  }
  prodBloodLines += s.split('\n').length - 1;
  prodBlood += '\n' + s.replace(/\/\/.*/g, '');
}

for (const f of fs.readdirSync(path.join(O, 'shell'))) {
  if (!/\.(js|html)$/.test(f) || VENDORED.has(f)) continue;
  const s = fs.readFileSync(path.join(O, 'shell', f), 'utf8');
  if (f.endsWith('.js')) prodJsLines += s.split('\n').length - 1;
  prodJs += '\n' + s;
}

const prodAll = (prodBlood + '\n' + prodJs).replace(/\\"/g, '"');
const prodNorm = prodAll
  .replace(/\\"/g, '"')
  .replace(/\\n/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&#39;|&apos;|’/g, "'")
  .replace(/&quot;/g, '"')
  .replace(/\s+/g, ' ')
  .toLowerCase();

// Load T3 web + client-runtime sources
const webFiles = [
  ...walkTs(path.join(T, 'apps/web/src')),
  ...walkTs(path.join(T, 'packages/client-runtime/src')),
];
const webSources = webFiles.map(f => [f, fs.readFileSync(f, 'utf8')]);
const webJoined = webSources.map(([, s]) => s).join('\n');

// 1. Client-used RPCs from contracts/rpc.ts
const rpcSrc = fs.readFileSync(path.join(T, 'packages/contracts/src/rpc.ts'), 'utf8');
const rpcPairs = [...rpcSrc.matchAll(/(\w+):\s*["']([a-zA-Z0-9_]+\.[a-zA-Z0-9_.]+)["']/g)];
const rpcUsed = new Set();
for (const [, k, v] of rpcPairs) {
  if (webJoined.includes(k) || webJoined.includes(`"${v}"`) || webJoined.includes(`'${v}'`)) {
    rpcUsed.add(v);
  }
}
const rpcMissing = [...rpcUsed].filter(v => !prodAll.includes(`"${v}"`) && !prodAll.includes(`'${v}'`)).sort();

// 2. Client-used orchestration command/event literals
const orchDir = path.join(T, 'packages/contracts/src');
const orchLiterals = new Set();
for (const f of fs.readdirSync(orchDir)) {
  if (!/^orchestration.*\.ts$/.test(f) || f.endsWith('.test.ts')) continue;
  const s = fs.readFileSync(path.join(orchDir, f), 'utf8');
  for (const [, lit] of s.matchAll(/type:\s*Schema\.Literal\(["']([^"']+)["']\)/g)) {
    if (lit.includes('.')) orchLiterals.add(lit);
  }
}
const orchClientUsed = [...orchLiterals].filter(v => webJoined.includes(`"${v}"`) || webJoined.includes(`'${v}'`));
const orchMissingAll = orchClientUsed.filter(v => !prodAll.includes(`"${v}"`) && !prodAll.includes(`'${v}'`)).sort();
const orchMissingScoped = orchMissingAll.filter(v => !NON_GOAL_ORCH.has(v));

// 3. Electron desktopBridge methods (scoped: excluding Windows/WSL)
const ipcSrc = fs.readFileSync(path.join(T, 'packages/contracts/src/ipc.ts'), 'utf8');
const dbMatch = ipcSrc.match(/export interface DesktopBridge\s*\{([\s\S]*?)\n\}/);
const dbMethods = dbMatch
  ? [...dbMatch[1].matchAll(/^\s*(\w+)\s*(?:\??\s*[:(])/gm)]
      .map(m => m[1])
      .filter(n => !['readonly', 'listener', 'threadPopoutName', 'minimumVersion'].includes(n))
  : [];
const dbScoped = dbMethods.filter(m => !WINDOWS_ONLY_IPC.has(m));
const dbMissingScoped = dbScoped.filter(m => !prodAll.includes(m)).sort();

// 4. Strict UI phrase coverage (>=15 chars to filter false matches on short words)
const norm = s => s.replace(/&apos;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const attrs = new Set(['aria-label', 'title', 'placeholder', 'label', 'description', 'tooltip', 'alt', 'heading']);
let totalTexts = 0, missTexts = 0, longTexts = 0, longMiss = 0;

for (const [f, content] of webSources) {
  const sf = ts.createSourceFile(f, content, ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out = new Set();
  const add = parts => { parts = parts.map(norm).filter(p => /[a-zA-Z]{2}/.test(p)); if (parts.length) out.add(parts.join(' … ')); };
  const tpl = t => ts.isNoSubstitutionTemplateLiteral(t) || ts.isStringLiteral(t) ? [t.text] : ts.isTemplateExpression(t) ? [t.head.text, ...t.templateSpans.map(s => s.literal.text)] : [];
  const fn = n => { while (ts.isCallExpression(n)) n = n.expression; return ts.isIdentifier(n) ? n.text : ''; };
  const visit = n => {
    if (ts.isTaggedTemplateExpression(n) && /^(gt|msg|m|t|gtPart)$/i.test(fn(n.tag))) add(tpl(n.template));
    else if (ts.isCallExpression(n) && /^(gt|msg)$/.test(fn(n.expression)) && n.arguments[0]) add(tpl(n.arguments[0]));
    else if (ts.isJsxText(n)) add([n.text]);
    else if (ts.isJsxAttribute(n) && attrs.has(n.name.getText()) && n.initializer && ts.isStringLiteral(n.initializer)) add([n.initializer.text]);
    else if (ts.isPropertyAssignment(n) && ['one', 'other'].includes(n.name.getText()) && ts.isStringLiteral(n.initializer)) add([n.initializer.text]);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  const has = t => t.split(' … ').every(p => {
    p = p.toLowerCase().replace(/^[\s.,:;()'"·]+|[\s.,:;()'"·]+$/g, '');
    return p.length < 3 || prodNorm.includes(p);
  });
  for (const t of out) {
    totalTexts++;
    const m = !has(t);
    if (m) missTexts++;
    if (t.length >= 15) { longTexts++; if (m) longMiss++; }
  }
}

const report = {
  footprint: { prodBloodLines, prodJsLines, testFiles, testBlocks },
  rpcs: { total: rpcUsed.size, present: rpcUsed.size - rpcMissing.length, missing: rpcMissing },
  orchestrationScoped: { total: orchClientUsed.length - NON_GOAL_ORCH.size, present: orchClientUsed.length - orchMissingAll.length, missing: orchMissingScoped },
  desktopBridgeScoped: { total: dbScoped.length, present: dbScoped.length - dbMissingScoped.length, missing: dbMissingScoped },
  textsStrict: {
    all: { total: totalTexts, present: totalTexts - missTexts, pct: +((1 - missTexts / totalTexts) * 100).toFixed(1) },
    phrases15: { total: longTexts, present: longTexts - longMiss, pct: +((1 - longMiss / longTexts) * 100).toFixed(1) },
  },
};

if (flag === '--json') {
  console.log(JSON.stringify(report, null, 2));
} else {
  const pct = (a, b) => `${a}/${b} (${((a / Math.max(b, 1)) * 100).toFixed(1)}%)`;
  console.log(`Blood prod: ${prodBloodLines}L | Handwritten shell JS: ${prodJsLines}L | Tests: ${testBlocks} blocks in ${testFiles} files`);
  console.log(`RPCs (client-used):          ${pct(report.rpcs.present, report.rpcs.total)}  missing(${rpcMissing.length}): ${rpcMissing.join(', ')}`);
  console.log(`Orchestration (scoped):      ${pct(report.orchestrationScoped.present, report.orchestrationScoped.total)}  missing(${orchMissingScoped.length}): ${orchMissingScoped.join(', ')}`);
  console.log(`DesktopBridge (non-WSL):     ${pct(report.desktopBridgeScoped.present, report.desktopBridgeScoped.total)}  missing(${dbMissingScoped.length}): ${dbMissingScoped.join(', ')}`);
  console.log(`UI texts (strict all):       ${pct(report.textsStrict.all.present, report.textsStrict.all.total)}`);
  console.log(`UI phrases (>=15 chars):     ${pct(report.textsStrict.phrases15.present, report.textsStrict.phrases15.total)}`);
}
