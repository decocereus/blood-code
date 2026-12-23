// Made by tools/device_stream.ts from T3 Code's device stream client (MIT, see T3-LICENSE). Do not edit.
function createDuoControl(options) {
  let nextId = 1;
  let active = null;
  let queued = null;
  let timer = null;
  const publish = (error = null) => options.onChange({ pending: !!active, requested: queued ?? active?.command ?? null, error });
  const clear = (error = null) => {
    if (timer)
      clearTimeout(timer);
    timer = null;
    active = null;
    queued = null;
    publish(error);
  };
  const drain = () => {
    if (active || !queued)
      return;
    active = { requestId: nextId++, command: queued };
    queued = null;
    const id = active.requestId;
    timer = setTimeout(() => {
      if (active?.requestId === id)
        clear("Device control timed out. Its position is unknown.");
    }, options.timeoutMs ?? 5000);
    publish();
    if (!options.send(active))
      clear("Device is disconnected.");
  };
  return {
    enqueue(command) {
      if (command.control === "angle" && (!Number.isFinite(command.value) || command.value < 0 || command.value > 180))
        return;
      queued = command;
      if (active)
        publish();
      else
        drain();
    },
    receive(reply) {
      if (!active || reply.requestId !== active.requestId)
        return;
      if (timer)
        clearTimeout(timer);
      timer = null;
      active = null;
      if (!reply.ok) {
        clear(reply.error ?? "Device control failed. Its position is unknown.");
        return;
      }
      if (queued)
        drain();
      else
        publish();
    },
    clear
  };
}
// stand:effect/Schema
var no = () => {
  throw 0;
};
var is = (f, g) => Object.assign((v) => f(v) ? v : no(), { check: (...c) => is((v) => f(v) && c.every((x) => x(v))), opt: g });
var Unknown = is(() => true);
var Boolean = is((v) => typeof v === "boolean");
var String = is((v) => typeof v === "string");
var Number2 = is((v) => typeof v === "number");
var Finite = is((v) => globalThis.Number.isFinite(v));
var Int = is((v) => globalThis.Number.isSafeInteger(v));
var Literals = (all) => is((v) => all.includes(v));
var Literal = (one) => Literals([one]);
var isGreaterThan = (n) => (v) => v > n;
var isBetween = ({ minimum, maximum }) => (v) => v >= minimum && v <= maximum;
var fits = (c, v) => {
  try {
    c(v);
    return true;
  } catch {
    return false;
  }
};
var Union = (all) => is((v) => all.some((c) => fits(c, v)));
var NullOr = (c) => is((v) => v === null || fits(c, v));
var Array2 = (c) => is((v) => globalThis.Array.isArray(v) && v.every((x) => fits(c, x)));
var optionalKey = (c) => is((v) => fits(c, v), true);
var Struct = (fields) => (v) => {
  if (typeof v !== "object" || v === null)
    no();
  const out = {};
  for (const k in fields)
    if (k in v)
      out[k] = fields[k](v[k]);
    else if (!fields[k].opt)
      no();
  return out;
};
var fromJsonString = (c) => (v) => c(JSON.parse(v));
var decodeUnknownOption = (c) => (v) => {
  try {
    return { ok: true, value: c(v) };
  } catch {
    return { ok: false };
  }
};
// stand:effect/Option
var isSome = (o) => o.ok;
var isNone = (o) => !o.ok;
function createCanvasFrameSink(canvas, onFrame) {
  return {
    present(source, width, height) {
      const context = canvas.getContext("2d");
      if (!context)
        return false;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.drawImage(source, 0, 0, width, height);
      onFrame?.(width, height);
      return true;
    }
  };
}
var withDeviceHubQuery = (url, access) => {
  const entries = Object.entries(access.query);
  if (entries.length === 0)
    return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}${new URLSearchParams(entries).toString()}`;
};
// stand:gt-i18n
var msg = (t, ...v) => typeof t === "string" ? t : t.raw ? t.reduce((s, p, i) => s + p + (i < v.length ? Object.values(v[i])[0] : ""), "") : msg;
var mSource = (t) => t;
var screenConfigSchema = Struct({
  width: Finite.check(isGreaterThan(0)),
  height: Finite.check(isGreaterThan(0)),
  orientation: Literals([
    "portrait",
    "portrait_upside_down",
    "landscape_left",
    "landscape_right"
  ]),
  inputUnavailable: optionalKey(Boolean),
  screenId: optionalKey(Number2),
  supportsHingeAngle: optionalKey(Boolean),
  supportsPhysicalOrientation: optionalKey(Boolean),
  hingeAngle: optionalKey(Finite.check(isBetween({ minimum: 0, maximum: 180 }))),
  hingePose: optionalKey(NullOr(Literals(["closed", "book", "open", "laptop", "tent"]))),
  tableMode: optionalKey(Boolean),
  tableModeAvailable: optionalKey(Boolean)
});
var controlReplySchema = Struct({
  requestId: Int,
  ok: Boolean,
  error: optionalKey(String)
});
var decodeScreenConfig = decodeUnknownOption(screenConfigSchema);
var decodeControlReply = decodeUnknownOption(controlReplySchema);
var iceServerSchema = Struct({
  urls: Union([String, Array2(String)]),
  username: optionalKey(String),
  credential: optionalKey(String)
});
var webRtcSettingsSchema = Struct({
  transport: optionalKey(Unknown),
  iceServers: optionalKey(Array2(iceServerSchema)),
  iceTransportPolicy: optionalKey(Literals(["all", "relay"]))
});
var serveSimApiSchema = Struct({
  streamSettings: optionalKey(Unknown),
  stream: optionalKey(Unknown)
});
var decodeServeSimApi = decodeUnknownOption(serveSimApiSchema);
var decodeWebRtcSettings = decodeUnknownOption(webRtcSettingsSchema);
var decodeLeaseEnd = decodeUnknownOption(fromJsonString(Struct({ reason: String })));
var leaseEnded = (reason, resolve) => resolve(msg`Device lease ended: ${{ reason }}`);
var decodeTransportLocked = decodeUnknownOption(Struct({
  error: Literal("stream_transport_locked"),
  transport: Literal("webrtc")
}));
var decodeWebRtcAnswer = decodeUnknownOption(Struct({ type: Literal("answer"), sdp: String }));
var RETRY_DELAY_MS = 1000;
var FIRST_FRAME_TIMEOUT_MS = 15000;
var WEBRTC_STALL_TIMEOUT_MS = FIRST_FRAME_TIMEOUT_MS;
var WEBRTC_STALL_CHECK_MS = 5000;
var IOS_WEBRTC_TRIAL_TIMEOUT_MS = 8000;
var TRANSPORT_PROBE_TIMEOUT_MS = 5000;
var ICE_GATHERING_TIMEOUT_MS = 2000;
var ICE_GATHERING_MAX_TIMEOUT_MS = 4000;
var MJPEG_FRAME_CHECK_MS = 250;
var FRAME_DURATION_US = 16667;
var SEMU_MAGIC = 1397050709;
var SEMU_HEADER_BYTES = 16;
var SEMU_FLAG_KEY = 1;
var SOFT_DECODE_QUEUE = 8;
var ANDROID_MAX_TEXT_BYTES = 300;
var ANDROID_MAX_TEXT_CHUNKS = 64;
var HOME_DOUBLE_TAP_MS = 400;
var IOS_MSG_TOUCH = 3;
var IOS_MSG_BUTTON = 4;
var IOS_MSG_KEY = 6;
var IOS_MSG_ORIENTATION = 7;
var IOS_TAG_SCREEN_CONFIG = 130;
var IOS_TAG_INPUT_ADMITTED = 131;
var encoder = new TextEncoder;
var decoder = new TextDecoder;
function webRtcSessionId() {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = bytes[6] & 15 | 64;
  bytes[8] = bytes[8] & 63 | 128;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
var isWebCodecsSupported = () => typeof globalThis !== "undefined" && ("VideoDecoder" in globalThis) && ("EncodedVideoChunk" in globalThis);
function utf8ByteLength(codePoint) {
  if (codePoint <= 127)
    return 1;
  if (codePoint <= 2047)
    return 2;
  if (codePoint <= 65535)
    return 3;
  return 4;
}
function taggedJson(tag, payload) {
  const json = encoder.encode(JSON.stringify(payload));
  const out = new Uint8Array(1 + json.length);
  out[0] = tag;
  out.set(json, 1);
  return out;
}
function avcCodecString(bytes) {
  if (bytes.length < 4)
    return "avc1.42E01E";
  const hex = (byte) => byte.toString(16).padStart(2, "0");
  return `avc1.${hex(bytes[1])}${hex(bytes[2])}${hex(bytes[3])}`;
}
function parseSemuPacket(raw) {
  const bytes = new Uint8Array(raw);
  if (bytes.byteLength > SEMU_HEADER_BYTES) {
    const view = new DataView(raw, 0, SEMU_HEADER_BYTES);
    if (view.getUint32(0, false) === SEMU_MAGIC && view.getUint8(4) === 1) {
      const pts = view.getBigUint64(8, false);
      return {
        data: bytes.subarray(SEMU_HEADER_BYTES),
        isKey: (view.getUint8(5) & SEMU_FLAG_KEY) !== 0,
        timestamp: pts <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(pts) : null
      };
    }
  }
  return { data: bytes, isKey: null, timestamp: null };
}
var isVideoSessionMessage = (text) => {
  try {
    const message = JSON.parse(text);
    return message.type === "video-session";
  } catch {
    return false;
  }
};
function scanAccessUnit(buf) {
  let isKey = false;
  let sps = null;
  const len = buf.length;
  let i = 0;
  while (i + 2 < len) {
    if (buf[i] === 0 && buf[i + 1] === 0) {
      let codeLen = 0;
      if (buf[i + 2] === 1)
        codeLen = 3;
      else if (i + 3 < len && buf[i + 2] === 0 && buf[i + 3] === 1)
        codeLen = 4;
      if (codeLen) {
        const nalType = buf[i + codeLen] & 31;
        if (nalType === 7 && !sps)
          sps = buf.subarray(i + codeLen);
        if (nalType === 5)
          isKey = true;
        i += codeLen + 1;
        continue;
      }
    }
    i++;
  }
  return { isKey, sps };
}
var AVCC_TAGS = {
  1: "description",
  2: "keyframe",
  3: "delta",
  4: "seed",
  7: "end"
};
class AvccDemuxer {
  buffer = new Uint8Array(64 * 1024);
  length = 0;
  push(bytes) {
    if (this.length + bytes.length > this.buffer.length) {
      let capacity = this.buffer.length;
      while (capacity < this.length + bytes.length)
        capacity *= 2;
      const grown = new Uint8Array(capacity);
      grown.set(this.buffer.subarray(0, this.length));
      this.buffer = grown;
    }
    this.buffer.set(bytes, this.length);
    this.length += bytes.length;
    const chunks = [];
    let offset = 0;
    while (this.length - offset >= 4) {
      const view = new DataView(this.buffer.buffer, this.buffer.byteOffset + offset, 4);
      const frameLength = view.getUint32(0, false);
      if (this.length - offset - 4 < frameLength)
        break;
      if (frameLength >= 1) {
        const type = AVCC_TAGS[this.buffer[offset + 4]];
        if (type) {
          chunks.push({ type, payload: this.buffer.slice(offset + 5, offset + 4 + frameLength) });
        }
      }
      offset += 4 + frameLength;
    }
    if (offset > 0) {
      this.buffer.copyWithin(0, offset, this.length);
      this.length -= offset;
    }
    return chunks;
  }
  reset() {
    this.length = 0;
  }
}
var HID_USAGE_BY_CODE = {
  Enter: 40,
  Escape: 41,
  Backspace: 42,
  Tab: 43,
  Space: 44,
  Minus: 45,
  Equal: 46,
  BracketLeft: 47,
  BracketRight: 48,
  Backslash: 49,
  Semicolon: 51,
  Quote: 52,
  Backquote: 53,
  Comma: 54,
  Period: 55,
  Slash: 56,
  Delete: 76,
  ArrowRight: 79,
  ArrowLeft: 80,
  ArrowDown: 81,
  ArrowUp: 82,
  NumpadDivide: 84,
  NumpadMultiply: 85,
  NumpadSubtract: 86,
  NumpadAdd: 87,
  NumpadEnter: 88,
  Numpad1: 89,
  Numpad2: 90,
  Numpad3: 91,
  Numpad4: 92,
  Numpad5: 93,
  Numpad6: 94,
  Numpad7: 95,
  Numpad8: 96,
  Numpad9: 97,
  Numpad0: 98,
  NumpadDecimal: 99,
  NumpadEqual: 103,
  ControlLeft: 224,
  ShiftLeft: 225,
  AltLeft: 226,
  MetaLeft: 227,
  ControlRight: 228,
  ShiftRight: 229,
  AltRight: 230,
  MetaRight: 231
};
function hidUsageForCode(code) {
  if (/^Key[A-Z]$/.test(code))
    return 4 + (code.charCodeAt(3) - 65);
  if (/^Digit[1-9]$/.test(code))
    return 30 + (code.charCodeAt(5) - 49);
  if (code === "Digit0")
    return 39;
  return HID_USAGE_BY_CODE[code] ?? null;
}
var ANDROID_KEYCODE_BY_KEY = {
  ArrowUp: 19,
  ArrowDown: 20,
  ArrowLeft: 21,
  ArrowRight: 22,
  Tab: 61,
  Enter: 66,
  Backspace: 67,
  Delete: 112,
  Home: 122,
  End: 123,
  PageUp: 92,
  PageDown: 93
};
var IOS_ORIENTATIONS = [
  "portrait",
  "landscape_left",
  "portrait_upside_down",
  "landscape_right"
];
function createDeviceStreamClient(target, output, events, resolve = mSource) {
  const { access, platform, deviceId } = target;
  const sink = "present" in output ? output : createCanvasFrameSink(output);
  const serveSimOnly = target.serveSimOnly === true;
  const avcc = platform === "ios" || serveSimOnly;
  const vendor = avcc ? "/vendor/serve-sim" : "/vendor/serve-emu";
  const device = encodeURIComponent(deviceId);
  const httpUrl = (path) => withDeviceHubQuery(`${access.httpBase}${vendor}${path}`, access);
  const wsUrl = (path) => withDeviceHubQuery(`${access.wsBase}${vendor}${path}`, access);
  const useWebCodecs = isWebCodecsSupported() && !(platform === "ios" && target.preferMjpeg && !serveSimOnly);
  let stopped = true;
  let lastHomePress = -Infinity;
  let socket = null;
  let controller = null;
  const retryTimers = new Map;
  let primeController = null;
  let videoDecoder = null;
  let decodedVideoGeneration = null;
  let iosInputAdmitted = false;
  let iosInputUnavailable = false;
  let timestamp = 0;
  let awaitingKeyframe = true;
  let screen = null;
  let firstFrame = false;
  let configuring = false;
  let mjpeg = false;
  let mjpegIfWebRtcStalls = false;
  let generation = 0;
  let decoderEpoch = 0;
  let frameTimer = null;
  let videoReadTimer = null;
  let mjpegImage = null;
  let releaseImage = null;
  let videoGeneration = 0;
  let panelClients = [];
  let panelSinks = null;
  let rotationCursor = null;
  let pendingOrientation = null;
  let iceGatheringDeadlineMs = ICE_GATHERING_TIMEOUT_MS;
  let peer = null;
  const duoControl = createDuoControl({
    send(request) {
      if (!iosInputAdmitted || iosInputUnavailable || socket?.readyState !== WebSocket.OPEN || !screen?.supportsHingeAngle)
        return false;
      if (request.command.control === "physical" && !screen.supportsPhysicalOrientation)
        return false;
      try {
        pendingOrientation = null;
        if (request.command.control === "orientation") {
          const value = request.command.value;
          pendingOrientation = { requestId: request.requestId };
          rotationCursor = value;
          socket.send(taggedJson(IOS_MSG_ORIENTATION, { orientation: value }));
        } else
          socket.send(taggedJson(16, request));
        return true;
      } catch {
        return false;
      }
    },
    onChange(state) {
      if (!state.pending)
        pendingOrientation = null;
      events.onDuoControl?.(state);
    }
  });
  const videoPath = `/helper/${device}${target.panelId ? `/panel/${target.panelId}` : ""}/stream.avcc`;
  const mjpegUrl = () => httpUrl(`/helper/${device}/stream.mjpeg`);
  const setStatus = (status, detail) => {
    if (!stopped)
      events.onStatus(status, detail);
  };
  const clearFrameTimer = () => {
    if (frameTimer !== null)
      clearTimeout(frameTimer);
    frameTimer = null;
  };
  const fail = (detail) => {
    if (stopped)
      return;
    stop();
    events.onInputConnected(false, detail);
    events.onStatus("error", detail);
  };
  const connecting = (detail) => {
    firstFrame = false;
    if (frameTimer === null) {
      frameTimer = setTimeout(() => mjpegIfWebRtcStalls ? webRtcToMjpeg() : fail(resolve(msg("No video received from the device. Reconnect to try again."))), mjpegIfWebRtcStalls ? IOS_WEBRTC_TRIAL_TIMEOUT_MS : FIRST_FRAME_TIMEOUT_MS);
    }
    setStatus("connecting", detail);
  };
  const frameReceived = () => {
    if (firstFrame)
      return;
    firstFrame = true;
    clearFrameTimer();
    setStatus("streaming");
  };
  const observeMjpegImage = () => {
    releaseImage?.();
    releaseImage = null;
    const image = mjpegImage;
    if (!image || stopped || !mjpeg)
      return;
    let timer = null;
    let released = false;
    const check = () => {
      if (released || stopped)
        return;
      if (timer !== null)
        clearTimeout(timer);
      timer = null;
      if (image.naturalWidth > 0 && image.naturalHeight > 0)
        frameReceived();
      else {
        timer = setTimeout(check, MJPEG_FRAME_CHECK_MS);
      }
    };
    const error = () => {
      if (released)
        return;
      const failure = resolve(msg("Could not receive the device stream. Reconnect to try again."));
      if (typeof RTCPeerConnection === "undefined")
        fail(failure);
      else
        switchToWebRtc(failure, false);
    };
    image.addEventListener("load", check);
    image.addEventListener("error", error);
    releaseImage = () => {
      released = true;
      if (timer !== null)
        clearTimeout(timer);
      image.removeEventListener("load", check);
      image.removeEventListener("error", error);
      image.removeAttribute("src");
    };
    image.src = mjpegUrl();
    check();
  };
  const setMjpegImage = (image) => {
    if (mjpegImage === image)
      return;
    releaseImage?.();
    releaseImage = null;
    mjpegImage = image;
    observeMjpegImage();
  };
  const fallBackToMjpeg = () => {
    if (stopped || mjpeg)
      return;
    mjpeg = true;
    controller?.abort();
    controller = null;
    closeDecoder();
    connecting();
    events.onMjpegFallback(mjpegUrl());
    if (!releaseImage)
      observeMjpegImage();
  };
  const paint = (source, width, height) => {
    if (stopped)
      return;
    if (!avcc && (screen?.width !== width || screen.height !== height)) {
      screen = { width, height, orientation: width > height ? "landscape_left" : "portrait" };
      events.onScreen(screen);
    }
    if (!sink.present(source, width, height)) {
      fail(resolve(msg("Could not display the device stream. Reconnect to try again.")));
      return;
    }
    frameReceived();
  };
  const closeDecoder = () => {
    decoderEpoch++;
    try {
      videoDecoder?.close();
    } catch {}
    videoDecoder = null;
    awaitingKeyframe = true;
  };
  const recoverDecoder = () => {
    if (serveSimOnly) {
      closeDecoder();
      controller?.abort();
    } else if (platform === "ios")
      fallBackToMjpeg();
    else {
      closeDecoder();
      connecting(resolve(msg("Video decoder restarted.")));
      requestKeyframe();
    }
  };
  const makeDecoder = () => {
    const feedGeneration = videoGeneration;
    const decoder2 = new VideoDecoder({
      output: (frame) => {
        try {
          if (videoDecoder === decoder2 && (!avcc || feedGeneration === videoGeneration)) {
            decodedVideoGeneration = feedGeneration;
            paint(frame, frame.displayWidth, frame.displayHeight);
          }
        } finally {
          frame.close();
        }
      },
      error: () => {
        if (stopped || videoDecoder !== decoder2 || avcc && feedGeneration !== videoGeneration)
          return;
        recoverDecoder();
      }
    });
    return decoder2;
  };
  const configureDecoder = async (config, isCurrent = () => !stopped) => {
    const epoch = decoderEpoch;
    const full = { ...config, optimizeForLatency: true };
    const support = await VideoDecoder.isConfigSupported(full).catch(() => ({ supported: false }));
    if (!isCurrent() || epoch !== decoderEpoch)
      return false;
    if (!support.supported) {
      if (platform === "android")
        fail(resolve(msg`This browser cannot decode ${{ codec: config.codec }}.`));
      return false;
    }
    try {
      if (!videoDecoder || videoDecoder.state === "closed")
        videoDecoder = makeDecoder();
      videoDecoder.configure(full);
      return true;
    } catch (cause) {
      if (platform === "android")
        fail(resolve(msg`Video decoder: ${{ message: cause.message }}`));
      return false;
    }
  };
  const decode = (isKey, data, pts) => {
    if (!videoDecoder || videoDecoder.state !== "configured")
      return;
    if (awaitingKeyframe) {
      if (!isKey)
        return;
      awaitingKeyframe = false;
    }
    if (videoDecoder.decodeQueueSize > SOFT_DECODE_QUEUE) {
      if (!avcc) {
        recoverDecoder();
        return;
      }
      controller?.abort();
      closeDecoder();
      return;
    }
    try {
      videoDecoder.decode(new EncodedVideoChunk({
        type: isKey ? "key" : "delta",
        timestamp: pts ?? timestamp,
        data
      }));
      timestamp += FRAME_DURATION_US;
    } catch {
      recoverDecoder();
    }
  };
  const requestKeyframe = () => {
    if (platform === "android" && socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: "reset-video", ack: false }));
    }
  };
  const scheduleRetry = (channel, run) => {
    if (stopped || retryTimers.has(channel))
      return;
    retryTimers.set(channel, setTimeout(() => {
      retryTimers.delete(channel);
      run();
    }, RETRY_DELAY_MS));
  };
  const handleUnauthorized = () => {
    stop();
    events.onInputConnected(false);
    events.onUnauthorized();
  };
  const readIosVideo = async () => {
    const lifecycle = generation;
    const feedGeneration = ++videoGeneration;
    const demuxer = new AvccDemuxer;
    const videoController = new AbortController;
    controller = videoController;
    const isCurrent = () => !stopped && generation === lifecycle && videoGeneration === feedGeneration && controller === videoController;
    let retryDetail;
    let leaseEnd;
    try {
      const response = await fetch(httpUrl(videoPath), {
        signal: videoController.signal,
        credentials: access.credentials ? "include" : "same-origin"
      });
      if (!isCurrent()) {
        await response.body?.cancel();
        return;
      }
      if (response.status === 401 || response.status === 403)
        return handleUnauthorized();
      if (response.status === 409 && !target.panelId) {
        const locked = decodeTransportLocked(await response.json().catch(() => null));
        if (isSome(locked)) {
          if (!isCurrent())
            return;
          controller = null;
          switchToWebRtc(resolve(msg("This browser cannot play this device's WebRTC stream.")), true);
          return;
        }
      }
      if (serveSimOnly && response.status === 404) {
        await response.body?.cancel();
        return fail(resolve(msg("This device is no longer available. Open it again to continue.")));
      }
      if (target.panelId && [400, 404, 405, 410].includes(response.status)) {
        await response.body?.cancel();
        setStatus("error", resolve(msg("This Device Hub does not provide fixed Duo display feeds.")));
        return;
      }
      if (!response.ok || !response.body)
        throw new Error(`stream ${response.status}`);
      const reader = response.body.getReader();
      for (;; ) {
        const timer = setTimeout(() => {
          if (!isCurrent())
            return;
          retryDetail = resolve(msg("Device stream stopped receiving video. Reconnecting…"));
          videoController.abort();
        }, FIRST_FRAME_TIMEOUT_MS);
        videoReadTimer = timer;
        let result;
        try {
          result = await reader.read();
        } finally {
          clearTimeout(timer);
          if (videoReadTimer === timer)
            videoReadTimer = null;
        }
        const { done, value } = result;
        if (!isCurrent())
          return;
        if (done)
          break;
        for (const chunk of demuxer.push(value)) {
          if (videoController.signal.aborted)
            break;
          switch (chunk.type) {
            case "seed":
              createImageBitmap(new Blob([chunk.payload], { type: "image/jpeg" })).then((bitmap) => {
                try {
                  if (isCurrent() && decodedVideoGeneration !== feedGeneration)
                    paint(bitmap, bitmap.width, bitmap.height);
                } finally {
                  bitmap.close();
                }
              }).catch(() => {});
              break;
            case "description": {
              awaitingKeyframe = true;
              const configured = await configureDecoder({
                codec: avcCodecString(chunk.payload),
                description: chunk.payload
              }, isCurrent);
              if (!isCurrent())
                return;
              if (!configured) {
                await reader.cancel().catch(() => {});
                if (!isCurrent())
                  return;
                if (serveSimOnly)
                  setStatus("error", resolve(msg`This browser cannot decode this device's ${{ codec: avcCodecString(chunk.payload) }} stream.`));
                else if (target.videoOnly)
                  setStatus("error", resolve(msg`This browser cannot decode the Duo panel's ${{ codec: avcCodecString(chunk.payload) }} stream.`));
                else
                  fallBackToMjpeg();
                return;
              }
              break;
            }
            case "keyframe":
            case "delta":
              decode(chunk.type === "keyframe", chunk.payload);
              break;
            case "end": {
              const end = decodeLeaseEnd(decoder.decode(chunk.payload));
              leaseEnd = isSome(end) ? end.value.reason : "ended";
              break;
            }
          }
        }
      }
    } catch (cause) {
      if (!isCurrent())
        return;
      retryDetail ??= videoController.signal.aborted ? resolve(msg("Video decoder fell behind. Reconnecting…")) : cause.message;
    }
    if (isCurrent()) {
      if (leaseEnd !== undefined)
        return fail(leaseEnded(leaseEnd, resolve));
      controller = null;
      videoController.abort();
      closeDecoder();
      connecting(retryDetail);
      scheduleRetry("video", () => void readIosVideo());
    }
  };
  const primeIosHelper = async (session) => {
    const controller2 = new AbortController;
    primeController = controller2;
    const timeout = setTimeout(() => controller2.abort(), 2000);
    try {
      const response = await fetch(httpUrl(`/helper/${device}/stream.mjpeg`), {
        signal: controller2.signal,
        credentials: access.credentials ? "include" : "same-origin"
      });
      if (stopped || generation !== session)
        return;
      if (response.status === 401 || response.status === 403)
        return handleUnauthorized();
      await response.body?.getReader().read();
    } catch {} finally {
      clearTimeout(timeout);
      controller2.abort();
      if (primeController === controller2)
        primeController = null;
    }
  };
  const probeStreamSettings = async () => {
    const probe = new AbortController;
    const timeout = setTimeout(() => probe.abort(), TRANSPORT_PROBE_TIMEOUT_MS);
    try {
      const response = await fetch(httpUrl(`/api?device=${device}`), {
        signal: probe.signal,
        credentials: access.credentials ? "include" : "same-origin"
      });
      if (!response.ok)
        return null;
      const api = decodeServeSimApi(await response.json());
      if (isNone(api))
        return null;
      const settings = decodeWebRtcSettings(api.value.streamSettings ?? api.value.stream);
      return isSome(settings) ? settings.value : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  };
  const probeWebRtc = async () => {
    const settings = await probeStreamSettings();
    return settings?.transport === "webrtc" ? settings : null;
  };
  const webRtcUrl = (action) => httpUrl(avcc ? `/helper/${device}/webrtc/${action}` : `/webrtc/${action}?device=${device}`);
  const closePeer = () => {
    const current = peer;
    if (!current)
      return;
    peer = null;
    current.connection.close();
    current.video.srcObject = null;
    current.video.remove();
    fetch(webRtcUrl("close"), {
      method: "POST",
      keepalive: true,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId: current.sessionId }),
      credentials: access.credentials ? "include" : "same-origin"
    }).catch(() => {});
  };
  const readWebRtc = async (settings) => {
    const lifecycle = generation;
    const feedGeneration = ++videoGeneration;
    closePeer();
    const connection = new RTCPeerConnection({
      ...settings.iceServers ? {
        iceServers: settings.iceServers.map((server) => ({
          ...server,
          urls: typeof server.urls === "string" ? server.urls : [...server.urls]
        }))
      } : {},
      iceTransportPolicy: settings.iceTransportPolicy ?? "all"
    });
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("aria-hidden", "true");
    video.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:0;top:0";
    document.body.append(video);
    const current = { connection, sessionId: webRtcSessionId(), video };
    peer = current;
    const isCurrent = () => !stopped && generation === lifecycle && videoGeneration === feedGeneration && peer === current;
    let checksWithoutFrame = 0;
    let watchdog = null;
    const clearWatchdog = () => {
      if (watchdog !== null)
        clearInterval(watchdog);
      watchdog = null;
    };
    const retry = (detail) => {
      clearWatchdog();
      if (!isCurrent())
        return;
      closePeer();
      connecting(detail);
      scheduleRetry("video", () => void readWebRtc(settings));
    };
    const presentFrame = () => {
      if (!isCurrent()) {
        clearWatchdog();
        return;
      }
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        paint(video, video.videoWidth, video.videoHeight);
        checksWithoutFrame = 0;
        watchdog ??= setInterval(() => {
          if (!isCurrent())
            return clearWatchdog();
          checksWithoutFrame++;
          if (checksWithoutFrame * WEBRTC_STALL_CHECK_MS >= WEBRTC_STALL_TIMEOUT_MS) {
            retry(resolve(msg("Device stream stalled. Reconnecting…")));
          }
        }, WEBRTC_STALL_CHECK_MS);
      }
      video.requestVideoFrameCallback(presentFrame);
    };
    const transceiver = connection.addTransceiver("video", { direction: "recvonly" });
    const codecs = RTCRtpReceiver.getCapabilities("video")?.codecs ?? [];
    if (codecs.length > 0) {
      transceiver.setCodecPreferences([
        ...codecs.filter((codec) => codec.mimeType.toLowerCase() === "video/h264"),
        ...codecs.filter((codec) => codec.mimeType.toLowerCase() !== "video/h264")
      ]);
    }
    connection.ontrack = (event) => {
      if (!isCurrent())
        return;
      iceGatheringDeadlineMs = ICE_GATHERING_TIMEOUT_MS;
      video.srcObject = event.streams[0] ?? new MediaStream([event.track]);
      video.play().catch(() => {});
      video.requestVideoFrameCallback(presentFrame);
    };
    connection.onconnectionstatechange = () => {
      if (connection.connectionState === "failed")
        retry(resolve(msg("Device stream connection failed. Reconnecting…")));
    };
    try {
      await connection.setLocalDescription(await connection.createOffer());
      const gathered = await new Promise((resolve2) => {
        if (connection.iceGatheringState === "complete")
          return resolve2(true);
        const timer = setTimeout(() => done(false), iceGatheringDeadlineMs);
        function done(complete) {
          clearTimeout(timer);
          connection.removeEventListener("icegatheringstatechange", changed);
          resolve2(complete);
        }
        function changed() {
          if (connection.iceGatheringState === "complete")
            done(true);
        }
        connection.addEventListener("icegatheringstatechange", changed);
      });
      if (!isCurrent())
        return;
      const sdp = connection.localDescription?.sdp ?? "";
      if (!gathered && !/^a=candidate:.* typ (?:srflx|relay)\b/m.test(sdp) && iceGatheringDeadlineMs < ICE_GATHERING_MAX_TIMEOUT_MS) {
        iceGatheringDeadlineMs = Math.min(iceGatheringDeadlineMs * 2, ICE_GATHERING_MAX_TIMEOUT_MS);
        return retry(resolve(msg("Device stream found no network candidates yet. Retrying…")));
      }
      const response = await fetch(webRtcUrl("offer"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: "offer",
          sdp: connection.localDescription?.sdp,
          sessionId: current.sessionId,
          codec: "h264"
        }),
        credentials: access.credentials ? "include" : "same-origin"
      });
      if (!isCurrent()) {
        await response.body?.cancel();
        return;
      }
      if (response.status === 401 || response.status === 403)
        return handleUnauthorized();
      if (!response.ok) {
        if (mjpegIfWebRtcStalls && response.status !== 409)
          return webRtcToMjpeg();
        return retry(resolve(msg`Device stream offer failed (${{ status: response.status }}). Retrying…`));
      }
      const answer = decodeWebRtcAnswer(await response.json());
      if (!isCurrent())
        return;
      if (isNone(answer))
        return retry(resolve(msg("Device stream returned an invalid answer. Retrying…")));
      await connection.setRemoteDescription(answer.value);
    } catch (cause) {
      retry(cause.message);
    }
  };
  const webRtcToMjpeg = () => {
    mjpegIfWebRtcStalls = false;
    videoGeneration++;
    closePeer();
    clearTimeout(retryTimers.get("video"));
    retryTimers.delete("video");
    clearFrameTimer();
    fallBackToMjpeg();
  };
  const startIosWithoutWebCodecs = async () => {
    const session = generation;
    const feedGeneration = videoGeneration;
    if (typeof RTCPeerConnection === "undefined" || target.preferMjpeg || target.panelId)
      return fallBackToMjpeg();
    const settings = await probeStreamSettings() ?? {};
    if (stopped || generation !== session || videoGeneration !== feedGeneration)
      return;
    mjpegIfWebRtcStalls = settings.transport !== "webrtc";
    clearFrameTimer();
    connecting();
    if (mjpeg) {
      mjpeg = false;
      releaseImage?.();
      releaseImage = null;
    }
    events.onCanvasVideo?.();
    readWebRtc(settings);
  };
  const switchToWebRtc = async (failure, locked) => {
    const session = generation;
    if (typeof RTCPeerConnection === "undefined")
      return fail(failure);
    const settings = await probeWebRtc() ?? (locked ? { transport: "webrtc" } : null);
    if (stopped || generation !== session)
      return;
    if (!settings)
      return fail(failure);
    if (mjpeg) {
      mjpeg = false;
      releaseImage?.();
      releaseImage = null;
      events.onCanvasVideo?.();
    }
    connecting(resolve(msg("Switching to WebRTC.")));
    readWebRtc(settings);
  };
  const startDuoVideo = (panels) => {
    for (const panel of panelClients)
      panel.stop();
    const ids = screen?.supportsPhysicalOrientation ? [null] : [1, 3];
    panelClients = ids.map((id) => {
      const output2 = id === 1 ? panels.cover : panels.inner;
      return createDeviceStreamClient({ ...target, ...id === null ? {} : { panelId: id }, videoOnly: true }, {
        present(source, width, height) {
          if (id === null) {
            return sink.present(source, width, height);
          }
          if (screen?.screenId !== id)
            return true;
          const retained = output2.present(source, width, height);
          const primary = sink.present(source, width, height);
          return retained && primary;
        }
      }, {
        onStatus: (status, detail) => {
          if (status === "error")
            events.onDuoUnavailable?.(detail);
          else if (status === "streaming")
            frameReceived();
        },
        onScreen: () => {},
        onInputConnected: () => {},
        onMjpegFallback: () => {},
        onUnauthorized: handleUnauthorized
      });
    });
    for (const panel of panelClients)
      panel.start();
  };
  const connectIosInput = async () => {
    if (stopped)
      return;
    const session = generation;
    if (!serveSimOnly)
      await primeIosHelper(session);
    if (stopped || generation !== session)
      return;
    const ws = new WebSocket(wsUrl(`/helper/ws?device=${device}`));
    let opened = false;
    ws.binaryType = "arraybuffer";
    socket = ws;
    iosInputAdmitted = false;
    iosInputUnavailable = false;
    ws.onopen = () => {
      opened = true;
    };
    ws.onmessage = (event) => {
      if (stopped || socket !== ws)
        return;
      if (!(event.data instanceof ArrayBuffer))
        return;
      const bytes = new Uint8Array(event.data);
      if (socket !== ws || stopped || bytes.length < 1)
        return;
      if (bytes[0] === IOS_TAG_INPUT_ADMITTED) {
        iosInputAdmitted = true;
        events.onInputConnected(!iosInputUnavailable);
        return;
      }
      try {
        const payload = JSON.parse(decoder.decode(bytes.subarray(1)));
        if (bytes[0] === 144) {
          const reply = decodeControlReply(payload);
          if (isSome(reply))
            duoControl.receive(reply.value);
        } else if (bytes[0] === IOS_TAG_SCREEN_CONFIG) {
          const config = decodeScreenConfig(payload);
          if (isSome(config)) {
            iosInputUnavailable = config.value.inputUnavailable === true;
            events.onInputConnected(iosInputAdmitted && !iosInputUnavailable, iosInputUnavailable ? resolve(msg("Simulator input is unavailable")) : undefined);
            const previous = screen;
            screen = config.value;
            if (screen.hingePose && screen.hingePose !== previous?.hingePose)
              rotationCursor = screen.hingePose === "laptop" ? "landscape_left" : "portrait";
            else if (screen.orientation !== previous?.orientation)
              rotationCursor = screen.orientation;
            panelSinks?.onScreen?.(screen);
            events.onScreen(screen);
            if (panelSinks && screen.supportsPhysicalOrientation && previous && screen.screenId !== previous.screenId)
              startDuoVideo(panelSinks);
            if (pendingOrientation) {
              const receipt = pendingOrientation;
              pendingOrientation = null;
              duoControl.receive({
                requestId: receipt.requestId,
                ok: true
              });
            }
          }
        }
      } catch {}
    };
    ws.onclose = (event) => {
      if (socket !== ws)
        return;
      socket = null;
      iosInputAdmitted = false;
      duoControl.clear();
      rotationCursor = null;
      if (stopped)
        return;
      if (event.code === 4001)
        return fail(leaseEnded(event.reason || resolve(msg({ context: "device lease end reason" })`ended`), resolve));
      events.onInputConnected(false, event.reason || (event.code === 1006 ? "input socket refused" : `closed ${event.code}`));
      if (event.code === 1008 || event.code === 4401 || event.code === 1006 && !opened && access.query.wsTicket)
        return handleUnauthorized();
      scheduleRetry("input", () => void connectIosInput());
    };
    ws.onerror = () => ws.close();
  };
  const connectAndroid = (inputOnly = false) => {
    if (stopped)
      return;
    const ws = new WebSocket(wsUrl(`/ws?device=${device}&${inputOnly ? "video=0" : "frame-meta=1"}`));
    let opened = false;
    ws.binaryType = "arraybuffer";
    socket = ws;
    ws.onopen = () => {
      if (stopped || socket !== ws)
        return;
      opened = true;
      if (!inputOnly)
        connecting();
      events.onInputConnected(true);
    };
    ws.onmessage = (event) => {
      if (stopped || socket !== ws || inputOnly)
        return;
      if (typeof event.data === "string") {
        if (isVideoSessionMessage(event.data)) {
          closeDecoder();
          configuring = false;
          connecting();
          requestKeyframe();
        }
        return;
      }
      if (!(event.data instanceof ArrayBuffer))
        return;
      const packet = parseSemuPacket(event.data);
      const needsScan = packet.isKey === null || packet.isKey && (!videoDecoder || videoDecoder.state !== "configured");
      const scanned = needsScan ? scanAccessUnit(packet.data) : null;
      const isKey = packet.isKey ?? scanned?.isKey ?? false;
      if (scanned?.sps && (!videoDecoder || videoDecoder.state !== "configured")) {
        if (configuring)
          return;
        configuring = true;
        const epoch = decoderEpoch;
        const isCurrent = () => !stopped && socket === ws;
        configureDecoder({ codec: avcCodecString(scanned.sps) }, isCurrent).then((configured) => {
          if (!isCurrent() || epoch !== decoderEpoch)
            return;
          configuring = false;
          awaitingKeyframe = true;
          if (configured)
            requestKeyframe();
        });
        return;
      }
      if (!videoDecoder || videoDecoder.state !== "configured") {
        if (!isKey)
          requestKeyframe();
        return;
      }
      decode(isKey, packet.data, packet.timestamp);
    };
    ws.onclose = (event) => {
      if (socket !== ws)
        return;
      socket = null;
      closeDecoder();
      if (stopped)
        return;
      events.onInputConnected(false, event.reason || `closed ${event.code}`);
      if (event.code === 1008 || event.code === 4401 || event.code === 1006 && !opened && access.query.wsTicket)
        return handleUnauthorized();
      if (!inputOnly) {
        configuring = false;
        connecting(event.reason || undefined);
      }
      scheduleRetry("input", () => inputOnly ? connectAndroid(true) : void startAndroid());
    };
    ws.onerror = () => ws.close();
  };
  const startAndroid = async () => {
    const session = generation;
    const settings = await probeWebRtc();
    if (stopped || generation !== session)
      return;
    if (settings) {
      if (typeof RTCPeerConnection === "undefined")
        return fail(resolve(msg("This browser cannot receive the device's WebRTC stream.")));
      if (!target.videoOnly)
        connectAndroid(true);
      readWebRtc(settings);
    } else if (useWebCodecs)
      connectAndroid();
    else
      fail(resolve(msg("This browser cannot decode the Android stream (WebCodecs unavailable).")));
  };
  const start = () => {
    if (!stopped)
      return;
    stopped = false;
    generation++;
    configuring = false;
    iosInputAdmitted = false;
    iosInputUnavailable = false;
    connecting();
    if (serveSimOnly) {
      if (!target.videoOnly)
        connectIosInput();
      if (useWebCodecs)
        readIosVideo();
      else
        fail(resolve(msg("This browser cannot decode this device's stream (WebCodecs unavailable).")));
    } else if (platform === "ios") {
      if (!target.videoOnly)
        connectIosInput();
      if (useWebCodecs)
        readIosVideo();
      else
        startIosWithoutWebCodecs();
    } else
      startAndroid();
  };
  const stop = () => {
    if (stopped)
      return;
    stopped = true;
    generation++;
    videoGeneration++;
    duoControl.clear();
    rotationCursor = null;
    for (const panel of panelClients)
      panel.stop();
    panelClients = [];
    panelSinks = null;
    mjpeg = false;
    mjpegIfWebRtcStalls = false;
    clearFrameTimer();
    if (videoReadTimer !== null)
      clearTimeout(videoReadTimer);
    videoReadTimer = null;
    releaseImage?.();
    releaseImage = null;
    mjpegImage = null;
    for (const timer of retryTimers.values())
      clearTimeout(timer);
    retryTimers.clear();
    primeController?.abort();
    primeController = null;
    controller?.abort();
    controller = null;
    closePeer();
    const discarded = socket;
    socket = null;
    discarded?.close();
    closeDecoder();
  };
  const send = (payload) => {
    if (!stopped && (!avcc || iosInputAdmitted && !iosInputUnavailable) && socket?.readyState === WebSocket.OPEN)
      socket.send(payload);
  };
  const rawPoint = (x, y) => {
    if (platform !== "ios" || !screen || screen.width > screen.height)
      return { x, y };
    switch (screen.orientation) {
      case "landscape_left":
        return { x: y, y: 1 - x };
      case "landscape_right":
        return { x: 1 - y, y: x };
      case "portrait_upside_down":
        return { x: 1 - x, y: 1 - y };
      default:
        return { x, y };
    }
  };
  return {
    start,
    stop,
    setMjpegImage,
    controlDuo: duoControl.enqueue,
    sendRawTouch: (phase, x, y) => {
      if (platform === "ios")
        send(taggedJson(IOS_MSG_TOUCH, { type: phase, x, y }));
    },
    setDuoPanels(panels) {
      if (platform !== "ios" || target.videoOnly || stopped || panelSinks === panels)
        return;
      if (panels && !screen?.supportsHingeAngle)
        return;
      panelSinks = panels;
      videoGeneration++;
      controller?.abort();
      controller = null;
      closePeer();
      mjpegIfWebRtcStalls = false;
      clearFrameTimer();
      closeDecoder();
      const retry = retryTimers.get("video");
      if (retry)
        clearTimeout(retry);
      retryTimers.delete("video");
      for (const panel of panelClients)
        panel.stop();
      panelClients = [];
      if (!panels) {
        connecting();
        if (useWebCodecs)
          readIosVideo();
        else
          startIosWithoutWebCodecs();
        return;
      }
      startDuoVideo(panels);
    },
    sendTouch: (phase, x, y) => {
      if (avcc) {
        send(taggedJson(IOS_MSG_TOUCH, { type: phase, ...rawPoint(x, y) }));
        return;
      }
      const action = phase === "begin" ? "down" : phase === "move" ? "move" : "up";
      send(JSON.stringify({ type: "touch", action, x, y }));
    },
    sendKey: (event, phase) => {
      if (avcc) {
        const usage = hidUsageForCode(event.code);
        if (usage !== null)
          send(taggedJson(IOS_MSG_KEY, { type: phase, usage }));
        return;
      }
      if (phase !== "down")
        return;
      if (event.key === "Escape")
        return send(JSON.stringify({ type: "back" }));
      const keycode = ANDROID_KEYCODE_BY_KEY[event.key];
      if (keycode !== undefined)
        return send(JSON.stringify({ type: "key", keycode }));
      if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
        send(JSON.stringify({ type: "text", text: event.key }));
      }
    },
    sendText: (text) => {
      if (avcc)
        return;
      let chunk = "";
      let chunkBytes = 0;
      let sentChunks = 0;
      for (const character of text) {
        const characterBytes = utf8ByteLength(character.codePointAt(0));
        if (chunkBytes + characterBytes > ANDROID_MAX_TEXT_BYTES) {
          send(JSON.stringify({ type: "text", text: chunk }));
          if (++sentChunks >= ANDROID_MAX_TEXT_CHUNKS)
            return;
          chunk = "";
          chunkBytes = 0;
        }
        chunk += character;
        chunkBytes += characterBytes;
      }
      if (chunk.length > 0)
        send(JSON.stringify({ type: "text", text: chunk }));
    },
    pressButton: (pressed) => {
      const now = Date.now();
      const doubleHome = pressed === "home" && now - lastHomePress < HOME_DOUBLE_TAP_MS;
      lastHomePress = pressed === "home" && !doubleHome ? now : -Infinity;
      const button = doubleHome ? "appSwitcher" : pressed;
      if (avcc) {
        const name = button === "home" ? "home" : button === "appSwitcher" || button === "recents" ? "app_switcher" : button === "power" ? "lock" : button === "back" && platform === "android" ? "back" : null;
        if (name)
          send(taggedJson(IOS_MSG_BUTTON, { button: name }));
        return;
      }
      const type = button === "appSwitcher" ? "recents" : button;
      if (type === "home" || type === "back" || type === "recents" || type === "power") {
        send(JSON.stringify({ type }));
      }
    },
    rotate: () => {
      if (platform !== "ios")
        return;
      const current = screen?.supportsHingeAngle ? rotationCursor ?? screen.orientation : screen?.orientation ?? "portrait";
      const next = IOS_ORIENTATIONS[(IOS_ORIENTATIONS.indexOf(current) + 1) % IOS_ORIENTATIONS.length];
      if (screen?.supportsHingeAngle) {
        rotationCursor = next;
        duoControl.enqueue({ control: "orientation", value: next });
      } else
        send(taggedJson(IOS_MSG_ORIENTATION, { orientation: next }));
    },
    setOrientation: (orientation) => {
      if (platform === "ios")
        send(taggedJson(IOS_MSG_ORIENTATION, { orientation }));
    }
  };
}
export {
  scanAccessUnit,
  parseSemuPacket,
  createDeviceStreamClient,
  avcCodecString,
  AvccDemuxer
};
