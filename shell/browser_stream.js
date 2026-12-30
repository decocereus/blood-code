// Made by tools/browser_stream.ts from T3 Code's client for its server's browser (MIT, see T3-LICENSE). Do not edit.
var withDeviceHubQuery = (url, access) => {
  const entries = Object.entries(access.query);
  if (entries.length === 0)
    return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}${new URLSearchParams(entries).toString()}`;
};
var PREVIEW_STREAM_HOST_SETUP_CLOSE_CODE = 4503;
var PREVIEW_STREAM_UNAVAILABLE_CLOSE_CODE = 4500;
var msg = (t, ...v) => typeof t === "string" ? t : t.raw ? t.reduce((s, p, i) => s + p + (i < v.length ? Object.values(v[i])[0] : ""), "") : msg;
var mSource = (t) => t;
var PREVIEW_STREAM_BASE_PATH = "/api/preview-stream";
var previewStreamControlLabel = (control, resolve = mSource) => !control ? resolve(msg("Connecting...")) : !control.canOperate ? resolve(msg("Read-only")) : control.controller === "you" ? resolve(msg("You have control")) : control.controller === "agent" ? resolve(msg("Agent has control")) : control.controller === "another-viewer" ? resolve(msg("Another viewer has control")) : resolve(msg({ context: "preview stream status, viewing without control" })`Watching`);
var isPreviewStreamDialog = (value) => value === null || typeof value === "object" && ("type" in value) && typeof value.type === "string" && ("message" in value) && typeof value.message === "string" && ("defaultValue" in value) && typeof value.defaultValue === "string" && (!("dialogId" in value) || typeof value.dialogId === "string") && (!("authChallengeId" in value) || typeof value.authChallengeId === "string");
var previewStreamUploadUrl = (target, chooser) => withDeviceHubQuery(`${target.access.httpBase}/upload?${new URLSearchParams({
  threadId: target.threadId,
  tabId: target.tabId,
  chooser
}).toString()}`, target.access);
async function uploadPreviewStreamFiles(chooser, files) {
  const body = new FormData;
  for (const file of files)
    body.append("file", file, file.name ?? "file");
  const response = await fetch(chooser.uploadUrl, {
    method: "POST",
    body,
    credentials: chooser.credentials ? "include" : "omit"
  });
  if (!response.ok)
    throw new Error(await response.text() || "The upload was refused.");
}
var previewStreamDownloadUrl = (target, id) => withDeviceHubQuery(`${target.access.httpBase}/download?${new URLSearchParams({
  threadId: target.threadId,
  tabId: target.tabId,
  id
}).toString()}`, target.access);
var isSelectMenuOptions = (value) => Array.isArray(value) && value.every((option) => typeof option === "object" && option !== null && typeof option.label === "string" && typeof option.disabled === "boolean");
var previewStreamModifiers = (event) => (event.altKey ? 1 : 0) | (event.ctrlKey ? 2 : 0) | (event.metaKey ? 4 : 0) | (event.shiftKey ? 8 : 0);
var previewStreamShortcutEditsInput = (event) => (event.ctrlKey || event.metaKey) && (event.key === "Backspace" || event.key === "Delete" || event.key.toLowerCase() === "z" && event.ctrlKey !== event.metaKey && !event.altKey && !event.shiftKey);
var ACK_MESSAGE = JSON.stringify({ type: "ack" });
var PAUSE_MESSAGE = JSON.stringify({ type: "pause" });
var RESUME_MESSAGE = JSON.stringify({ type: "resume" });
function createPreviewStreamClient(target, events) {
  let paused = target.paused === true;
  let maxWidth = Math.max(1, Math.round(target.maxWidth));
  let maxHeight = Math.max(1, Math.round(target.maxHeight));
  let frameCapSupported = false;
  const streamUrl = () => {
    const query = new URLSearchParams({
      threadId: target.threadId,
      tabId: target.tabId,
      maxWidth: String(maxWidth),
      maxHeight: String(maxHeight)
    });
    if (target.interactive === false)
      query.set("interactive", "false");
    if (paused)
      query.set("paused", "true");
    return withDeviceHubQuery(`${target.access.wsBase}/ws?${query.toString()}`, target.access);
  };
  let stopped = false;
  let socket = null;
  let retryTimer = null;
  let failures = 0;
  let control = null;
  let fileChooser = null;
  let selectMenu = null;
  let pausedFrame = null;
  const withdrawFileChooser = () => {
    if (fileChooser === null)
      return;
    fileChooser = null;
    events.onFileChooser?.(null);
  };
  const withdrawSelectMenu = () => {
    if (selectMenu === null)
      return;
    selectMenu = null;
    events.onSelectMenu?.(null);
  };
  const connect = () => {
    if (stopped)
      return;
    const connectedPaused = paused;
    frameCapSupported = false;
    const ws = new WebSocket(streamUrl());
    ws.binaryType = "arraybuffer";
    socket = ws;
    let opened = false;
    let hostSetup = null;
    let unavailable = null;
    ws.addEventListener("open", () => {
      if (socket !== ws)
        return;
      opened = true;
      if (paused !== connectedPaused)
        ws.send(paused ? PAUSE_MESSAGE : RESUME_MESSAGE);
      events.onConnectedChange(true);
    });
    ws.addEventListener("message", (event) => {
      if (socket !== ws)
        return;
      if (event.data instanceof ArrayBuffer) {
        failures = 0;
        ws.send(ACK_MESSAGE);
        if (event.data.byteLength === 0)
          return;
        if (paused)
          pausedFrame = event.data;
        else
          events.onFrame(event.data);
        return;
      }
      if (typeof event.data !== "string")
        return;
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }
      if (typeof message !== "object" || message === null)
        return;
      const {
        type,
        x,
        y,
        width,
        height,
        editable,
        canOperate,
        controller,
        generation,
        dialog,
        text,
        id,
        fileName,
        sizeBytes,
        multiple,
        accept,
        phase,
        sequence,
        tabId,
        options,
        selectedIndex,
        message: reason
      } = message;
      if (type === "frameCapSupported") {
        frameCapSupported = true;
      } else if (type === "hostSetup") {
        hostSetup = decodeHostSetup(event.data);
      } else if (type === "unavailable" && typeof reason === "string") {
        unavailable = reason;
      } else if (type === "fileChooser" && typeof id === "string" && typeof multiple === "boolean" && typeof accept === "string") {
        fileChooser = id;
        events.onFileChooser?.({
          multiple,
          accept,
          uploadUrl: previewStreamUploadUrl(target, id),
          credentials: target.access.credentials
        });
      } else if (type === "selectMenu" && typeof id === "string" && isSelectMenuOptions(options) && typeof selectedIndex === "number" && typeof x === "number" && typeof y === "number" && typeof width === "number" && typeof height === "number") {
        selectMenu = id;
        events.onSelectMenu?.({ id, options, selectedIndex, x, y, width, height });
      } else if (type === "selectMenuClosed" && typeof id === "string") {
        if (selectMenu === id)
          withdrawSelectMenu();
      } else if (type === "fileChooserClosed" && typeof id === "string") {
        if (fileChooser !== id)
          return;
        fileChooser = null;
        events.onFileChooser?.(null);
      } else if (type === "pointer" && (phase === "move" || phase === "click") && typeof x === "number" && typeof y === "number" && typeof sequence === "number") {
        events.onPointer?.({ phase, x, y, sequence });
      } else if (type === "popup" && typeof tabId === "string") {
        events.onPopup?.(tabId);
      } else if (type === "clipboard" && typeof text === "string") {
        events.onClipboard?.(text);
      } else if (type === "download" && typeof id === "string" && typeof fileName === "string" && typeof sizeBytes === "number") {
        events.onDownload?.({
          fileName,
          sizeBytes,
          url: previewStreamDownloadUrl(target, id)
        });
      } else if (type === "viewport" && typeof width === "number" && typeof height === "number") {
        failures = 0;
        events.onViewport({ width, height });
      } else if (type === "probe" && typeof x === "number" && typeof y === "number" && typeof editable === "boolean") {
        events.onProbe?.({ x, y, editable });
      } else if (type === "control" && typeof canOperate === "boolean" && (controller === "agent" || controller === "you" || controller === "another-viewer" || controller === "unclaimed") && typeof generation === "number" && isPreviewStreamDialog(dialog)) {
        const nextControl = {
          canOperate,
          controller,
          generation,
          dialog
        };
        control = nextControl;
        events.onControl?.(nextControl);
      }
    });
    ws.addEventListener("close", (event) => {
      if (socket !== ws)
        return;
      socket = null;
      control = null;
      pausedFrame = null;
      withdrawFileChooser();
      withdrawSelectMenu();
      if (opened)
        events.onConnectedChange(false);
      if (stopped)
        return;
      if (event.code === 4404) {
        stopped = true;
        events.onGone?.();
        return;
      }
      if (event.code === PREVIEW_STREAM_HOST_SETUP_CLOSE_CODE) {
        stopped = true;
        events.onHostSetup?.(hostSetup ?? decodeHostSetup(event.reason));
        return;
      }
      if (event.code === PREVIEW_STREAM_UNAVAILABLE_CLOSE_CODE) {
        stopped = true;
        events.onUnavailable?.(unavailable ?? event.reason);
        return;
      }
      if (event.code === 1008 || event.code === 4401 || !opened && event.code === 1006) {
        stopped = true;
        events.onUnauthorized();
        return;
      }
      retryTimer = setTimeout(connect, Math.min(500 * 2 ** failures++, 1e4));
    });
    ws.addEventListener("error", () => ws.close());
  };
  connect();
  return {
    send: (input) => {
      if (socket?.readyState !== WebSocket.OPEN)
        return false;
      if (!control?.canOperate)
        return false;
      if (input.type !== "takeControl" && control.controller !== "you")
        return false;
      socket.send(JSON.stringify(input));
      return true;
    },
    setPaused: (nextPaused) => {
      if (stopped || paused === nextPaused)
        return;
      paused = nextPaused;
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(nextPaused ? PAUSE_MESSAGE : RESUME_MESSAGE);
      }
      const frame = pausedFrame;
      pausedFrame = null;
      if (!nextPaused && frame)
        events.onFrame(frame);
    },
    setFrameCap: (nextWidth, nextHeight) => {
      nextWidth = Math.max(1, Math.round(nextWidth));
      nextHeight = Math.max(1, Math.round(nextHeight));
      if (stopped || nextWidth === maxWidth && nextHeight === maxHeight)
        return true;
      maxWidth = nextWidth;
      maxHeight = nextHeight;
      if (socket?.readyState !== WebSocket.OPEN || !frameCapSupported)
        return false;
      socket.send(JSON.stringify({ type: "frameCap", maxWidth, maxHeight }));
      return true;
    },
    stop: () => {
      stopped = true;
      if (retryTimer !== null)
        clearTimeout(retryTimer);
      const ws = socket;
      socket = null;
      control = null;
      pausedFrame = null;
      withdrawFileChooser();
      withdrawSelectMenu();
      ws?.close();
    }
  };
}
function createPreviewFramePainter(canvas, onPainted) {
  const context = canvas.getContext("2d");
  let stopped = false;
  let decoding = false;
  let waiting = null;
  const draw = (jpeg) => {
    decoding = true;
    createImageBitmap(new Blob([jpeg], { type: "image/jpeg" })).then((bitmap) => {
      if (stopped || !context) {
        bitmap.close();
        return;
      }
      if (canvas.width !== bitmap.width || canvas.height !== bitmap.height) {
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
      }
      context.drawImage(bitmap, 0, 0);
      bitmap.close();
      onPainted?.();
    }).catch(() => {
      return;
    }).finally(() => {
      decoding = false;
      const next = waiting;
      waiting = null;
      if (next && !stopped)
        draw(next);
    });
  };
  return {
    paint: (jpeg) => {
      if (stopped)
        return;
      if (decoding)
        waiting = jpeg;
      else
        draw(jpeg);
    },
    stop: () => {
      stopped = true;
      waiting = null;
    }
  };
}
var decodeHostSetup = (reason) => {
  try {
    const value = JSON.parse(reason);
    if ((value.need === "sandbox" || value.need === "libraries") && typeof value.command === "string") {
      return { need: value.need, command: value.command };
    }
  } catch {}
  return { need: "sandbox", command: "sudo npx t3 browser setup" };
};
var previewStreamHostSetupMessage = (setup, resolve = mSource) => setup.need === "sandbox" ? resolve(msg("This server's host blocks the sandbox its browser runs in. Run this once on the host, then try again:")) : resolve(msg("This server's host is missing libraries its browser needs. Run this once on the host, then try again:"));
export {
  uploadPreviewStreamFiles,
  previewStreamShortcutEditsInput,
  previewStreamModifiers,
  previewStreamHostSetupMessage,
  previewStreamDownloadUrl,
  previewStreamControlLabel,
  createPreviewStreamClient,
  createPreviewFramePainter,
  PREVIEW_STREAM_BASE_PATH
};
