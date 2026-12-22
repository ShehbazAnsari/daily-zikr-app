// The bead sounds in a browser: read once into memory and played from there,
// so they start with the tap and quick taps cost nothing. (An audio element
// has to be rewound and restarted for every tap, which is slow on phones.)
let ctx = null;
const buffers = new Map(); // address -> decoded sound, or null while it loads

export function webContext(make) {
  if (ctx) return ctx;
  const C = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!C && !make) return null;
  ctx = make ? make() : new C();
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
  } catch {}
  return ctx;
}

export function loadWebSound(uri, get = fetch) {
  const c = webContext();
  if (!c || !uri || buffers.has(uri)) return;
  buffers.set(uri, null);
  get(uri)
    .then((r) => r.arrayBuffer())
    .then((b) => new Promise((ok, no) => c.decodeAudioData(b, ok, no)))
    .then((b) => buffers.set(uri, b))
    .catch(() => buffers.set(uri, false)); // false: fall back to the usual player
}

// An iPhone on silent mutes sounds played from memory, though not a media
// element. While one is playing (this one, of pure silence) both are heard.
let quietLoop = null;
function silence() {
  const n = 800; // a tenth of a second, 8-bit, 8 kHz
  const b = [..."RIFF"].map((c) => c.charCodeAt(0));
  const u32 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, v >>> 24];
  const text = (t) => [...t].map((c) => c.charCodeAt(0));
  const bytes = [...b, ...u32(36 + n), ...text("WAVEfmt "), ...u32(16), 1, 0, 1, 0, ...u32(8000), ...u32(8000), 1, 0, 8, 0, ...text("data"), ...u32(n), ...Array(n).fill(128)];
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...bytes))}`;
}
const isIphone = () => typeof navigator !== "undefined" && (/iP(hone|ad|od)/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
export function hearOnSilent(force) {
  if (quietLoop || typeof document === "undefined" || !(force || isIphone())) return quietLoop;
  try {
    const a = document.createElement("audio");
    a.src = silence();
    a.loop = true;
    a.setAttribute("playsinline", "");
    quietLoop = a;
    const go = () => a.play()?.catch?.(() => { quietLoop = null; });
    go();
    document.addEventListener("visibilitychange", () => (document.hidden ? a.pause() : go()));
  } catch {}
  return quietLoop;
}

// true when it was played from memory. false when it is not ready yet (still
// loading, or the browser has not opened its sound): the usual player then
// plays this one, so no tap is ever silent.
export function playWebSound(uri, volume = 1) {
  const c = webContext();
  if (!c || !uri) return false;
  hearOnSilent();
  if (!buffers.has(uri)) loadWebSound(uri);
  const b = buffers.get(uri);
  if (c.state !== "running") {
    c.resume?.().catch?.(() => {});
    return false;
  }
  if (!b) return false;
  const s = c.createBufferSource();
  const g = c.createGain();
  s.buffer = b;
  g.gain.value = volume;
  s.connect(g);
  g.connect(c.destination);
  s.start(0);
  return true;
}
