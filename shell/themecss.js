// Theme CSS comes from files and agents, so nothing in it may load from the network: a url() in a rule can tell another server
// what is on the page. The browser parses it first, so the checks see what it will do. T3 Code's rules (themeCss.ts, MIT), unchanged.
const FETCHES_BY_STRING = /image-set\(|\bsrc\(/i;
const URL_NOT_LOCAL = /url\((?![ \t\n\f\r]*["']?(?:data:|#))/i;
const ESCAPE = String.raw`\\(?:(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{1,5}(?![0-9a-fA-F]))(?:\r\n|[\n\r\f])?|\r\n|[^0-9a-fA-F])`;
const STRING = String.raw`"(?:${ESCAPE}|[^"\\\n\r\f])*"|'(?:${ESCAPE}|[^'\\\n\r\f])*'`;
const URL_OR_STRING = String.raw`url\((?![ \t\n\f\r]*["'])([^)]*)|url\([ \t\n\f\r]*(${STRING})|${STRING}|${ESCAPE}`;
const CSS_TOKENS = new RegExp(String.raw`\/\*[\s\S]*?\*\/|${URL_OR_STRING}`, "gi");
function withoutStrings(code, stylesheet) {
  return code.replace(CSS_TOKENS, (token, address, urlString) => {
    const url = stylesheet ? address ?? urlString : urlString;
    if (url !== undefined) {
      return /^[ \t\n\f\r]*["']?(?:data:|#)/i.test(url) ? "" : "url(";
    }
    if (token.startsWith("/*")) {
      if (stylesheet)
        return "";
      return token.includes("\\") ? token : " ";
    }
    return /^["']/.test(token) ? "" : token;
  });
}
function fetchesOutsideStrings(code) {
  return FETCHES_BY_STRING.test(code) || URL_NOT_LOCAL.test(code);
}
function themeCssValueFetches(value) {
  const code = withoutStrings(value, false);
  return code.includes("\\") || fetchesOutsideStrings(code);
}
const WHITESPACE = String.raw`[ \t\n\f\r]`;
const NAME_ESCAPE = String.raw`\\(?:[0-9a-fA-F]{1,6}(?:\r\n|${WHITESPACE})?|[^\n\r\f0-9a-fA-F])`;
const NAME = String.raw`(?:${NAME_ESCAPE}|[-\w\u0080-\uffff])+`;
const BLOCK_TOKENS = new RegExp(String.raw`\/\*[\s\S]*?(?:\*\/|$)|${STRING}|(${NAME})(\()?|[()[\]{};]`, "g");
const UNQUOTED_URL = new RegExp(String.raw`(?!${WHITESPACE}*["'])(?:${NAME_ESCAPE}|[^)])*\)?`, "y");
const NAME_ESCAPES = new RegExp(String.raw`\\(?:([0-9a-fA-F]{1,6})(?:\r\n|${WHITESPACE})?|([^]))`, "g");
const CLOSERS = { "(": ")", "[": "]", "{": "}" };
const isUrlFunction = (name) => name.replace(NAME_ESCAPES, (_, hex, char) => hex ? String.fromCodePoint(Math.min(Number.parseInt(hex, 16), 1114111)) : char ?? "").toLowerCase() === "url";
function themeCssWithoutDeclarations(css, drop) {
  let kept = "";
  const open = [];
  let start = 0;
  const cut = (end) => {
    const text = css.slice(start, end);
    const candidate = text.includes("\\") || fetchesOutsideStrings(text);
    kept += (candidate && drop(text) ? "" : text) + css.slice(end, end + 1);
    start = end + 1;
  };
  BLOCK_TOKENS.lastIndex = 0;
  for (let match = BLOCK_TOKENS.exec(css);match; match = BLOCK_TOKENS.exec(css)) {
    const [token, name, paren] = match;
    if (name !== undefined) {
      if (!paren)
        continue;
      UNQUOTED_URL.lastIndex = BLOCK_TOKENS.lastIndex;
      const url = isUrlFunction(name) && UNQUOTED_URL.test(css);
      if (url)
        BLOCK_TOKENS.lastIndex = UNQUOTED_URL.lastIndex;
      else
        open.push(")");
    } else if (token in CLOSERS && (token !== "{" || open.length > 0)) {
      open.push(CLOSERS[token] ?? "");
    } else if (token === open.at(-1)) {
      open.pop();
    } else if (open.length === 0 && (token === ";" || token === "{" || token === "}")) {
      cut(match.index);
    }
  }
  cut(css.length);
  return kept;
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
  for (let item = rule.style.length - 1;item >= 0; item--) {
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
  for (let index = parent.cssRules.length - 1;index >= 0; index--) {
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
export function wearCss(sheet, css) { try { sheet.replaceSync(withoutFetchingShorthands(css)); stripFetches(sheet) } catch (e) { sheet.replaceSync(''); console.warn('hemo', e) } }
