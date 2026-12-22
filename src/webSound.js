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

// true when played (or still loading); false when this browser cannot.
export function playWebSound(uri, volume = 1) {
  const c = webContext();
  if (!c || !uri) return false;
  if (c.state !== "running") c.resume?.().catch?.(() => {});
  if (!buffers.has(uri)) loadWebSound(uri);
  const b = buffers.get(uri);
  if (b === false) return false;
  if (b) {
    const s = c.createBufferSource();
    const g = c.createGain();
    s.buffer = b;
    g.gain.value = volume;
    s.connect(g);
    g.connect(c.destination);
    s.start(0);
  }
  return true;
}
