// Theme CSS comes from files and agents, so nothing in it may load from the network: a url() in a rule can tell another server
// what is on the page. Lexing and declaration scanning live in src/theme_css_lex.blood; this shim runs the browser CSSOM check.
const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { ignoreBOM: true })
const wasm = () => window.bloodCode?.exports
function themeCssValueFetches(value) {
  const x = wasm(); if (!x?.blood_code_themecss_fetches) return true
  const b = enc.encode(value), n = b.length || 1
  const p = x.blood_alloc(n, 16) >>> 0
  if (!p) return true
  try {
    new Uint8Array(x.memory.buffer).set(b, p)
    return (x.blood_code_themecss_fetches(p, b.length) >>> 0) !== 1
  } finally { x.blood_free(p, n) }
}
function themeCssWithoutDeclarations(css, drop) {
  const x = wasm(); if (!x?.blood_code_themecss_scan) return ''
  const b = enc.encode(css), pSize = b.length || 1
  let p = 0, out = 0, outBytes = 0
  try {
    p = x.blood_alloc(pSize, 16) >>> 0
    if (!p) return ''
    new Uint8Array(x.memory.buffer).set(b, p)
    let cap = Math.max(64, (b.length >> 1) + 16)
    outBytes = cap * 4
    out = x.blood_alloc(outBytes, 16) >>> 0
    if (!out) return ''
    let n = x.blood_code_themecss_scan(p, b.length, out, cap) >>> 0
    if (n === 0 || n % 3 !== 0) return ''
    if (n > cap) {
      const oldOut = out, oldBytes = outBytes
      out = 0; outBytes = 0
      x.blood_free(oldOut, oldBytes)
      cap = n; outBytes = cap * 4
      out = x.blood_alloc(outBytes, 16) >>> 0
      if (!out) return ''
      n = x.blood_code_themecss_scan(p, b.length, out, cap) >>> 0
      if (n === 0 || n > cap || n % 3 !== 0) return ''
    }
    const segs = new Uint32Array(x.memory.buffer, out, n).slice()
    let kept = ''
    for (let i = 0; i + 2 < segs.length; i += 3) {
      const s = segs[i], e = segs[i + 1], cand = segs[i + 2] !== 0
      const text = dec.decode(b.subarray(s, e))
      kept += (cand && drop(text) ? '' : text) + (e < b.length ? String.fromCharCode(b[e]) : '')
    }
    return kept
  } finally {
    if (out) x.blood_free(out, outBytes)
    if (p) x.blood_free(p, pSize)
  }
}
const isRuleParent = (rule) => ("cssRules" in rule) && ("deleteRule" in rule) && !(rule instanceof CSSKeyframesRule);
function pendingLonghands(style) {
  return Array.from({ length: style.length }, (_, index) => style.item(index)).filter((property) => !property.startsWith("--") && style.getPropertyValue(property) === "");
}
function parsedStyles(text) {
  const styles = [];
  const collect = (rules) => {
    for (const rule of rules) {
      if ("style" in rule && rule.style instanceof CSSStyleDeclaration)
        styles.push(rule.style);
      if ("cssRules" in rule && rule.cssRules instanceof CSSRuleList)
        collect(rule.cssRules);
    }
  };
  const sheet = new CSSStyleSheet;
  sheet.replaceSync(text);
  collect(sheet.cssRules);
  return styles;
}
function pendingShorthandFetches(style, hiddenFetches) {
  const pending = pendingLonghands(style);
  if (pending.length === 0)
    return false;
  const text = style.cssText;
  if (themeCssValueFetches(text))
    return true;
  if (!hiddenFetches)
    return false;
  const shown = new Set(parsedStyles(`x{${text}}`).flatMap(pendingLonghands));
  return pending.some((longhand) => !shown.has(longhand));
}
function withoutFetchingShorthands(css) {
  return themeCssWithoutDeclarations(css, (candidate) => [...parsedStyles(candidate), ...parsedStyles(`x{${candidate}}`)].some((style) => pendingShorthandFetches(style, true)));
}
function stripDeclarations(rule) {
  if (!("style" in rule) || !(rule.style instanceof CSSStyleDeclaration))
    return false;
  for (let item = rule.style.length - 1; item >= 0; item--) {
    const property = rule.style.item(item);
    if (themeCssValueFetches(rule.style.getPropertyValue(property))) {
      rule.style.removeProperty(property);
    }
  }
  if (pendingShorthandFetches(rule.style, false)) {
    for (const longhand of pendingLonghands(rule.style))
      rule.style.removeProperty(longhand);
  }
  return true;
}
function stripFetches(parent) {
  for (let index = parent.cssRules.length - 1; index >= 0; index--) {
    const rule = parent.cssRules[index];
    if (!rule)
      continue;
    const hasStyle = stripDeclarations(rule);
    if (rule instanceof CSSKeyframesRule) {
      for (const frame of rule.cssRules)
        stripDeclarations(frame);
    } else if (isRuleParent(rule)) {
      stripFetches(rule);
    } else if (rule instanceof CSSPropertyRule) {
      if (themeCssValueFetches(rule.initialValue ?? ""))
        parent.deleteRule(index);
    } else if (!hasStyle && !(rule instanceof CSSLayerStatementRule) && !(rule instanceof CSSNamespaceRule)) {
      parent.deleteRule(index);
    }
  }
}

/** Puts a theme's rules into this sheet, without those that would load something. */
export function wearCss(sheet, css) { try { sheet.replaceSync(withoutFetchingShorthands(css)); stripFetches(sheet) } catch (e) { sheet.replaceSync(''); console.warn('blood-code', e) } }
