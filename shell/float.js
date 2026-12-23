// A page or a device over the chat: where the small window is, how it is dragged and resized, and the lane the chat keeps beside it.
// What floats is decided in src/browser_float.blood and src/device_float.blood. The sums are T3 Code's own (MIT, Copyright (c) 2026 T3 Tools Inc).
import { extra } from './main.js'
export const shapes = {}, laid = []
const GAP = 12
const DEFAULT_BOX = { width: 320, height: 320 };
const MIN_SIZE = { width: 240, height: 150 };
const NO_OBSTACLES = {
  composer: null,
  detailsCard: null
};
const spanOf = (x, width) => ({ left: x, right: x + width });
const spansOverlap = (a, b) => a.left < b.right && a.right > b.left;
function floorFor(span, container, obstacles) {
  const { composer } = obstacles;
  return composer && spansOverlap(span, composer) ? container.height - Math.max(0, composer.height) : container.height;
}
function ceilingFor(span, obstacles) {
  const { detailsCard } = obstacles;
  return detailsCard && spansOverlap(span, detailsCard) ? Math.max(0, detailsCard.bottom) : 0;
}
const availableArea = (container, obstacles, span) => ({
  width: container.width - GAP * 2,
  height: (span ? floorFor(span, container, obstacles) - ceilingFor(span, obstacles) : container.height - Math.max(0, obstacles.composer?.height ?? 0)) - GAP * 2
});
const minimumPlayerWidth = (source) => MIN_SIZE.height * source.width / source.height;
function fitPlayerWidth(desiredWidth, source, max, minimumWidth = minimumPlayerWidth(source)) {
  const aspectRatio = source.width / source.height;
  const width = Math.min(Math.max(desiredWidth, minimumWidth), Math.max(1, max.width), Math.max(1, max.height * aspectRatio));
  return { width: Math.round(width), height: Math.round(width / aspectRatio) };
}
function defaultPlayerWidth(source) {
  return Math.min(DEFAULT_BOX.width, DEFAULT_BOX.height * source.width / source.height);
}
const clampToContainer = (position, container, player, minimumX = GAP) => ({
  x: Math.min(Math.max(position.x, minimumX, GAP), Math.max(GAP, container.width - player.width - GAP)),
  y: Math.min(Math.max(position.y, GAP), Math.max(GAP, container.height - player.height - GAP))
});
const overlapsObstacle = (position, player, container, obstacles) => {
  const span = spanOf(position.x, player.width);
  return position.y + player.height > floorFor(span, container, obstacles) || position.y < ceilingFor(span, obstacles);
};
function clampPlayerPosition(position, container, player, obstacles = NO_OBSTACLES, minimumX = GAP) {
  const inside = clampToContainer(position, container, player, minimumX);
  if (!overlapsObstacle(inside, player, container, obstacles))
    return inside;
  const gap = GAP;
  const fitRows = (x) => {
    const span = spanOf(x, player.width);
    return {
      x,
      y: Math.min(container.height - gap - player.height, Math.max(Math.min(inside.y, floorFor(span, container, obstacles) - gap - player.height), ceilingFor(span, obstacles) + gap, gap))
    };
  };
  const fallback = fitRows(inside.x);
  const { composer, detailsCard } = obstacles;
  const span = spanOf(inside.x, player.width);
  const beside = [composer, detailsCard].filter((obstacle) => obstacle !== null && spansOverlap(span, obstacle)).flatMap((obstacle) => [obstacle.left - gap - player.width, obstacle.right + gap]);
  let best = fallback;
  let bestDistance = overlapsObstacle(fallback, player, container, obstacles) ? Number.POSITIVE_INFINITY : Math.abs(fallback.y - inside.y);
  for (const x of beside) {
    const candidate = fitRows(x);
    if (clampToContainer(candidate, container, player, minimumX).x !== x || overlapsObstacle(candidate, player, container, obstacles)) {
      continue;
    }
    const distance = Math.abs(x - inside.x) + Math.abs(candidate.y - inside.y);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}
function resolvePlayerFrame(input) {
  const {
    width,
    position,
    source,
    container,
    obstacles = NO_OBSTACLES
  } = input;
  const size = fitPlayerWidth(width ?? defaultPlayerWidth(source), source, availableArea(container, position && width ? { composer: obstacles.composer, detailsCard: null } : obstacles, position && width ? spanOf(clampToContainer(position, container, { width, height: 0 }).x, width) : null), width ?? undefined);
  const { detailsCard } = obstacles;
  const anchor = (w) => position ?? (detailsCard ? { x: detailsCard.right - w, y: detailsCard.bottom + GAP } : {
    x: container.width - GAP - w,
    y: GAP
  });
  const place = (player) => ({
    ...clampPlayerPosition(anchor(player.width), container, player, obstacles),
    ...player
  });
  const frame = place(size);
  if (width !== null || !overlapsObstacle(frame, size, container, obstacles))
    return frame;
  const area = availableArea(container, obstacles, spanOf(frame.x, size.width));
  return area.height < MIN_SIZE.height ? frame : place(fitPlayerWidth(size.width, source, area));
}
function resizePlayer(input) {
  const {
    start,
    direction,
    delta,
    source,
    container,
    obstacles = NO_OBSTACLES
  } = input;
  const east = direction.includes("east");
  const west = direction.includes("west");
  const north = direction.includes("north");
  const south = direction.includes("south");
  const right = start.x + start.width;
  const bottom = start.y + start.height;
  const span = spanOf(start.x, start.width);
  const floor = floorFor(span, container, obstacles);
  const ceiling = ceilingFor(span, obstacles);
  const max = {
    width: west ? right - GAP : east ? container.width - GAP - start.x : container.width - GAP * 2,
    height: north ? bottom - ceiling - GAP : south ? floor - GAP - start.y : floor - ceiling - GAP * 2
  };
  const desiredWidth = start.width + (east ? delta.x : west ? -delta.x : 0);
  const desiredHeight = start.height + (south ? delta.y : north ? -delta.y : 0);
  const horizontal = east || west;
  const vertical = north || south;
  const aspectRatio = source.width / source.height;
  const desired = horizontal && vertical ? (desiredWidth + desiredHeight / aspectRatio) / (1 + 1 / aspectRatio ** 2) : horizontal ? desiredWidth : desiredHeight * aspectRatio;
  const size = fitPlayerWidth(desired, source, max, Math.min(start.width, minimumPlayerWidth(source)));
  const position = clampPlayerPosition({ x: west ? right - size.width : start.x, y: north ? bottom - size.height : start.y }, container, size, obstacles);
  return { ...position, ...size };
}
const DETAILS_CARD_CLEARANCE = 32;
function resolveChatCanvasLayout({
  container,
  preview,
  padding = 48,
  maxChatWidth = 768,
  maxHtmlPreviewWidth = maxChatWidth,
  minChatWidth = 640,
  composerHeight = 0,
  detailsCard = null,
  findBar = null
}) {
  const centeredWidth = Math.max(0, Math.min(maxChatWidth, container.width - padding * 2));
  const laneRight = detailsCard ? detailsCard.left - DETAILS_CARD_CLEARANCE : container.width - padding;
  const normalWidth = Math.max(0, Math.min(centeredWidth, laneRight - padding));
  const canvasCenterLeft = (container.width - normalWidth) / 2;
  const normalLeft = Math.max(padding, Math.min(canvasCenterLeft, laneRight - normalWidth));
  let chat = {
    left: normalLeft,
    width: normalWidth,
    insetStart: 0,
    insetEnd: Math.max(0, container.width - normalLeft * 2 - normalWidth)
  };
  let frame = null;
  let overlapsChat = false;
  if (preview && container.width > 0 && container.height > 0) {
    const explicitlySized = preview.width !== null;
    const canReflowChat = normalWidth === centeredWidth && container.width > padding + minChatWidth + MIN_SIZE.width + GAP * 2;
    frame = resolvePlayerFrame({ ...preview, container });
    const minimumPreviewX = explicitlySized || !canReflowChat || container.width <= padding + minChatWidth + frame.width + GAP * 2 ? GAP : padding + minChatWidth + GAP;
    if (preview.position === null)
      frame = { ...frame, y: container.height - frame.height - GAP };
    if (explicitlySized && composerHeight > 0) {
      const laneWidth = Math.min(normalWidth, minChatWidth);
      const transitionWidth = Math.max(GAP, normalWidth - laneWidth);
      const lift = Math.min(1, Math.max(0, (padding + normalWidth + GAP - frame.x) / transitionWidth));
      if (lift > 0) {
        frame = resolvePlayerFrame({
          width: frame.width,
          position: frame,
          source: preview.source,
          container: {
            ...container,
            height: Math.max(GAP * 2 + 1, container.height - composerHeight * lift)
          }
        });
      }
    }
    const findBarObstacles = findBar ? { detailsCard: findBar, composer: null } : undefined;
    const preferredFrame = {
      ...frame,
      ...clampPlayerPosition(frame, container, frame, findBarObstacles, minimumPreviewX)
    };
    const dragObstacle = detailsCard && findBar ? {
      left: Math.min(detailsCard.left, findBar.left),
      right: Math.max(detailsCard.right, findBar.right),
      bottom: Math.max(detailsCard.bottom, findBar.bottom)
    } : detailsCard ?? findBar;
    const cardObstacle = preview.position === null ? dragObstacle : findBar;
    frame = {
      ...frame,
      ...clampPlayerPosition(frame, container, frame, { detailsCard: cardObstacle, composer: null }, minimumPreviewX)
    };
    const laneAt = (left, width) => ({
      left,
      width,
      insetStart: left - padding,
      insetEnd: Math.max(0, container.width - padding - left - width)
    });
    const chatBeside = (player) => {
      const normalRight = normalLeft + normalWidth;
      if (player.x >= normalRight + GAP)
        return chat;
      if (!canReflowChat)
        return null;
      const width = Math.min(maxChatWidth, player.x - GAP - padding);
      if (width < minChatWidth) {
        const start = player.x + player.width + GAP;
        if (start <= normalLeft)
          return chat;
        const endWidth = Math.min(maxChatWidth, laneRight - start);
        return endWidth >= minChatWidth ? laneAt(start, endWidth) : null;
      }
      const left = Math.min(normalLeft, player.x - GAP - width);
      return {
        left,
        width,
        insetStart: 0,
        insetEnd: Math.max(0, container.width - left * 2 - width)
      };
    };
    let nextChat = chatBeside(frame);
    if (!nextChat && detailsCard) {
      nextChat = chatBeside(preferredFrame);
      if (nextChat)
        frame = preferredFrame;
    }
    if (nextChat)
      chat = nextChat;
    else
      overlapsChat = true;
    if (overlapsChat && explicitlySized && canReflowChat) {
      const width = Math.min(normalWidth, minChatWidth);
      const previewOnLeft = frame.x + frame.width / 2 < (padding + laneRight) / 2;
      chat = laneAt(previewOnLeft ? laneRight - width : padding, width);
    } else if (overlapsChat) {
      const obstacles = {
        detailsCard: cardObstacle,
        composer: { left: chat.left, right: chat.left + chat.width, height: composerHeight }
      };
      frame = resolvePlayerFrame({ ...preview, container, obstacles });
      frame = {
        ...frame,
        ...clampPlayerPosition(preview.position ?? { x: frame.x, y: container.height - frame.height - GAP }, container, frame, obstacles, minimumPreviewX)
      };
      if (frame.x < obstacles.composer.right && frame.x + frame.width > obstacles.composer.left && frame.y + frame.height > container.height - composerHeight) {
        frame = {
          ...frame,
          ...clampPlayerPosition(frame, container, frame, { composer: obstacles.composer, detailsCard: findBar }, minimumPreviewX)
        };
      }
    }
  }
  const overlapsDetailsCard = Boolean(frame && detailsCard && frame.x < detailsCard.right && frame.x + frame.width > detailsCard.left && frame.y < detailsCard.bottom);
  const playerOnLeft = frame !== null && frame.x + frame.width + GAP <= chat.left;
  const laneStart = frame && playerOnLeft ? frame.x + frame.width + GAP : padding;
  const laneEnd = frame && !playerOnLeft ? Math.min(laneRight, frame.x - GAP) : laneRight;
  const htmlPreviewWidth = overlapsChat ? 0 : Math.min(maxHtmlPreviewWidth, laneEnd - laneStart);
  const htmlPreview = htmlPreviewWidth > chat.width ? {
    left: Math.max(laneStart, Math.min(chat.left + (chat.width - htmlPreviewWidth) / 2, laneEnd - htmlPreviewWidth)),
    width: htmlPreviewWidth
  } : { left: chat.left, width: chat.width };
  return { chat, htmlPreview, frame, overlapsChat, overlapsDetailsCard };
}
const HANDLE_TAP_SLOP_PX = 6;
function stepPlayerGesture(gesture, pointer, container) {
  if (!isPressMove(gesture, pointer))
    return { kind: "ignore" };
  if ((pointer.buttons & 1) === 0)
    return { kind: "end" };
  const delta = { x: pointer.clientX - gesture.pointerX, y: pointer.clientY - gesture.pointerY };
  if (!gesture.moved && Math.hypot(delta.x, delta.y) < HANDLE_TAP_SLOP_PX) {
    return { kind: "ignore" };
  }
  if (gesture.direction === null) {
    return {
      kind: "move",
      position: clampPlayerPosition({ x: gesture.frame.x + delta.x, y: gesture.frame.y + delta.y }, container, gesture.frame)
    };
  }
  return {
    kind: "resize",
    frame: resizePlayer({
      start: gesture.frame,
      direction: gesture.direction,
      delta,
      source: gesture.source,
      container
    })
  };
}
function settlePlayerResize(input) {
  const { frame, direction, held, source, container } = input;
  if (held.width * source.height === source.width * held.height)
    return null;
  return resizePlayer({
    start: frame,
    direction,
    delta: { x: 0, y: 0 },
    source,
    container
  });
}

const sheet = new CSSStyleSheet(); document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
const probe = document.createElement('div'); probe.ariaHidden = 'true'; probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;height:0;width:var(--chat-content-max-width,768px);min-width:40rem'; document.body.append(probe)
// Its place and width by thread, for as long as it floats there.
const spots = new Map()
let grip = null, drawn = null, watched = [], text = ''
export const held = () => !!grip
const box = () => document.querySelector('[data-device-float]'), chat = e => e?.closest('[data-chat-canvas]'), key = e => e.dataset.home + '\t' + e.dataset.deviceFloat
const source = e => {
  if (e.dataset.platform === 'web') return shapes.web?.(e.dataset.page) ?? shapes.far?.(e.dataset.page) ?? { width: 1280, height: 800 }
  const w = +e.dataset.w, h = +e.dataset.h, a = Math.max(w, h), b = Math.min(w, h); if (!w) return { width: 1000, height: 1000 / (e.dataset.platform === 'ios' ? 9 / 19.5 : 9 / 20) }
  return e.dataset.turn?.startsWith('landscape') ? { width: a, height: b } : { width: b, height: a }
}
const room = c => ({ width: c.clientWidth, height: c.clientHeight })
function lay() {
  const e = box(), c = chat(e); let css = ''
  if (c && c.clientWidth) {
    const at = c.getBoundingClientRect(), part = q => { const p = [...c.querySelectorAll(q)].find(p => p.getClientRects().length)?.getBoundingClientRect(); return p?.width && p.height ? { left: p.left - at.left, right: p.right - at.left, top: p.top - at.top, bottom: p.bottom - at.top } : null }
    const low = part('[data-chat-composer-stack]') ?? part('[data-chat-composer-surface]'), kept = spots.get(e.dataset.home), size = getComputedStyle(probe), box = room(c)
    const { chat: lane, frame: f, overlapsChat } = resolveChatCanvasLayout({
      container: box, preview: { width: kept?.width ?? null, position: kept?.at ?? null, source: grip?.direction ? grip.source : source(e) }, padding: matchMedia('(min-width:40rem)').matches ? 48 : 12,
      maxChatWidth: parseFloat(size.width), minChatWidth: parseFloat(size.minWidth), composerHeight: low ? box.height - low.top : 0, detailsCard: part('[data-thread-details-card]'), findBar: part('[data-thread-find-bar]'),
    })
    if (f) {
      const r = e.dataset.platform === 'android' ? Math.max(12, Math.round(Math.min(f.width, f.height) * .14)) : 12, inset = Math.max(8, Math.round(r * .55)), under = overlapsChat && f.y + f.height / 2 >= box.height / 2 ? Math.ceil(box.height - f.y) : 0
      drawn = f; css = `[data-device-float]{left:${f.x}px;top:${f.y}px;width:${f.width}px;height:${f.height}px;border-radius:${r}px}[data-device-grip=""]{right:${inset}px;top:${inset}px}[data-chat-canvas]{--chat-lane-inset-start:${lane.insetStart}px!important;--chat-lane-inset-end:${lane.insetEnd}px!important}` + (under ? `[data-chat-canvas] [data-tail]{min-height:${under}px}` : '')
    }
  }
  if (css !== text) sheet.replaceSync(text = css)
  for (const f of laid) f()
}
const sizes = new ResizeObserver(() => lay())
const watch = () => { const c = chat(box()), now = c ? [c, probe, ...c.querySelectorAll('[data-chat-composer-stack],[data-thread-details-card],[data-thread-find-bar]')] : []; if (now.length === watched.length && now.every((e, i) => e === watched[i])) return; sizes.disconnect(); watched = now; for (const e of now) sizes.observe(e) }

// A finished pull keeps the edges it left when the picture changed its shape under it.
function end() {
  const g = grip; if (!g) return null; grip = null; const e = box()
  if (g.direction && e && key(e) === g.key && drawn) { const s = settlePlayerResize({ frame: drawn, direction: g.direction, held: g.source, source: source(e), container: room(chat(e)) }); if (s) spots.set(e.dataset.home, { width: s.width, at: { x: s.x, y: s.y } }) }
  lay(); return g
}
const WAYS = { n: 'north', s: 'south', w: 'west', e: 'east', nw: 'northwest', ne: 'northeast', sw: 'southwest', se: 'southeast' }
const isPressMove = (g, e) => g.pointerId === e.pointerId
addEventListener('pointerdown', e => {
  const h = e.target.closest?.('[data-device-grip]'); for (const p of document.querySelectorAll('[data-pill-open]')) if (!p.contains(e.target)) p.removeAttribute('data-pill-open')
  if (!h || e.button || e.target.closest('button') || !drawn) return
  end(); const b = h.closest('[data-device-float]')
  grip = { pointerId: e.pointerId, pointerType: e.pointerType, pointerX: e.clientX, pointerY: e.clientY, frame: drawn, direction: WAYS[h.dataset.deviceGrip] ?? null, source: source(b), moved: false, key: key(b), h }; try { h.setPointerCapture(e.pointerId) } catch { }
  e.preventDefault(); e.stopPropagation(); for (const f of laid) f()
}, true)
addEventListener('pointermove', e => {
  const g = grip, b = box(); if (!g || g.pointerId !== e.pointerId) return; if (!b || key(b) !== g.key) { grip = null; return lay() }
  const s = stepPlayerGesture(g, e, room(chat(b))); if (s.kind === 'ignore') return; if (s.kind === 'end') return end()
  g.moved = true; const kept = spots.get(b.dataset.home)
  spots.set(b.dataset.home, s.kind === 'move' ? { width: kept?.width ?? null, at: s.position } : { width: s.frame.width, at: { x: s.frame.x, y: s.frame.y } }); lay()
}, true)
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(k, e => { if (grip?.pointerId !== e.pointerId) return; const g = end(); if (k === 'pointerup' && !g.direction && !g.moved && e.pointerType === 'touch') setTimeout(() => g.h.toggleAttribute('data-pill-open')) }, true)
addEventListener('blur', end)
Object.assign(extra, {
  'device-place': () => requestAnimationFrame(() => { watch(); lay() }),
  // It was closed: the next one starts in the usual corner again.
  'float-forget': home => spots.delete(home),
})
