// Tasbeeh feedback: vibration and bead sounds, as chosen in the Tasbeeh tab.
// Sounds are off until chosen, so once chosen they are heard, with the iPhone's silent switch on
// too. They mix with other audio.
import { Image, Platform, Vibration } from "react-native";
import * as Haptics from "expo-haptics";
import { loadWebSound, playWebSound } from "./webSound";
import { uriOf } from "./uri";

// Android: the "haptic feedback" call is silenced on many phones when the
// phone's own touch-vibration setting is off, and a light one is barely felt.
// The vibration motor itself always works (VIBRATE permission), so Android
// uses it directly, with short pulses that feel like a bead.
export const PULSE = { light: 22, strong: 45, step: 60 };
export const DONE_PATTERN = [0, 70, 90, 70, 90, 110];
const android = Platform.OS === "android" || Platform.OS === "web";
function buzz(ms) {
  try {
    Vibration.vibrate(ms);
  } catch {}
}

const FILES = {
  bead: require("../assets/sounds/bead.wav"),
  soft: require("../assets/sounds/soft.wav"),
  chime: require("../assets/sounds/chime.wav"),
  // Three takes of each, played in turn: real beads never land twice the same
  // way. Made by design/sounds.py.
  misbaha: [require("../assets/sounds/misbaha1.wav"), require("../assets/sounds/misbaha2.wav"), require("../assets/sounds/misbaha3.wav")],
  wood: [require("../assets/sounds/wood1.wav"), require("../assets/sounds/wood2.wav"), require("../assets/sounds/wood3.wav")],
  stone: [require("../assets/sounds/stone1.wav"), require("../assets/sounds/stone2.wav"), require("../assets/sounds/stone3.wav")],
  steel: [require("../assets/sounds/steel1.wav"), require("../assets/sounds/steel2.wav"), require("../assets/sounds/steel3.wav")],
  crystal: [require("../assets/sounds/crystal1.wav"), require("../assets/sounds/crystal2.wav"), require("../assets/sounds/crystal3.wav")],
  water: [require("../assets/sounds/water1.wav"), require("../assets/sounds/water2.wav"), require("../assets/sounds/water3.wav")],
};
// How long each sound rings, in ms (the length of its files). A player is busy for that
// long, so a sound that rings longer needs more players for quick taps.
export const RINGS = { bead: 60, soft: 70, chime: 900, misbaha: 170, wood: 150, stone: 260, steel: 600, crystal: 550, water: 240 };
const QUICK = 100; // taps can come this close together, two fingers or more
const REST_MS = 120; // after its sound a player goes back to the start; this long after, it surely has
export const poolOf = (kind) => (kind === "chime" ? 1 : Math.max(3, Math.ceil((RINGS[kind] + REST_MS) / QUICK) + 1));

// Android: our own small player (modules/bead-sound), see there why. Where it is missing
// (Expo Go) or does not know a file, the usual player below does it.
const pool = Platform.OS === "android" ? require("expo").requireOptionalNativeModule("BeadSound") : null;
const nameOf = (file) => Image.resolveAssetSource(file)?.uri || "";
const poolNext = {}; // kind -> which take came last
const inPool = {}; // kind -> does it know all its files?
function loadPool(kind) {
  if (!pool) return false;
  if (inPool[kind] === undefined) {
    try {
      inPool[kind] = takes(kind).map((f) => pool.load(nameOf(f))).every(Boolean);
    } catch {
      inPool[kind] = false;
    }
  }
  return inPool[kind];
}
function playPool(kind) {
  if (!loadPool(kind)) return false;
  const all = takes(kind);
  const i = (poolNext[kind] = ((poolNext[kind] ?? -1) + 1) % all.length);
  try {
    pool.play(nameOf(all[i]), volumeOf(kind));
  } catch {
    // a sound is a nicety: never let it break counting
  }
  return true;
}

let audio; // the expo-audio module, loaded on first use
const players = {}; // kind -> [{ p, ready }]
const webNext = {};

function load() {
  if (audio !== undefined) return audio;
  try {
    audio = require("expo-audio");
    audio.setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers", shouldPlayInBackground: false }).catch(() => {});
  } catch {
    audio = null;
  }
  return audio;
}

const takes = (kind) => (Array.isArray(FILES[kind]) ? FILES[kind] : [FILES[kind]]);
const volumeOf = (kind) => (kind === "chime" ? 0.7 : 0.9);
const web = Platform.OS === "web";

// Android builds a player's sound line the first time it plays, and on an older
// phone that takes longer than a bead's sound lasts: the first play of each
// player was silent, so the first two or three taps after a change were too.
// So every player is played once, unheard, before a finger needs it, one after
// the other.
const LOAD_WAIT = 4000;
const WARM_MS = 260;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const LATE_MS = 700; // a tap that found no player ready is still heard, if this soon
const lines = { pick: Promise.resolve(), sample: Promise.resolve() };

async function warm(entry, kind) {
  const { p } = entry;
  try {
    for (let w = 0; !p.isLoaded && w < LOAD_WAIT && !entry.gone; w += 40) await pause(40);
    if (entry.gone) return;
    p.volume = 0;
    p.play();
    await pause(WARM_MS);
    if (entry.gone) return;
    p.pause();
    await p.seekTo(0, 0, 0);
    entry.free = true;
  } catch {
  } finally {
    try {
      if (!entry.gone) p.volume = volumeOf(kind);
    } catch {}
    entry.ready = true;
    if (!entry.gone && Date.now() - entry.wanted < LATE_MS) start(entry);
  }
}

// A player waits at the very start of its sound, so a tap only has to say "play" and is
// heard at once. When the sound is over it is taken back there, out of the way of the
// taps. (Going back and playing in one go lost taps: going back takes a moment, and a
// player still at its end, or still ringing, plays nothing. Steel rings the longest.)
async function start(entry) {
  const turn = (entry.turn = (entry.turn || 0) + 1);
  entry.at = Date.now();
  try {
    if (!entry.free) {
      // Every player is ringing: the one that began first starts over.
      entry.p.pause();
      await entry.p.seekTo(0, 0, 0);
      if (entry.gone || entry.turn !== turn) return;
    }
    entry.free = false;
    entry.p.play();
    clearTimeout(entry.back);
    entry.back = setTimeout(() => goBack(entry, turn), RINGS[entry.kind] + REST_MS);
  } catch {
    // a sound is a nicety: never let it break counting
  }
}
async function goBack(entry, turn) {
  try {
    if (entry.gone || entry.turn !== turn) return;
    entry.p.pause(); // first, or Android plays it again from the start
    await entry.p.seekTo(0, 0, 0);
    if (entry.turn === turn) entry.free = true;
  } catch {}
}

function makePlayers(kind, size = poolOf(kind), row = "pick") {
  const a = load();
  if (!a) return a;
  const list = (players[kind] = players[kind] || []);
  // Few status messages, and the phone's sound session stays open: opening it
  // again for every bead is what makes quick taps stutter.
  const options = { updateInterval: 5000, keepAudioSessionActive: true };
  while (list.length < size) {
    const p = a.createAudioPlayer(takes(kind)[list.length % takes(kind).length], options);
    p.volume = volumeOf(kind);
    const entry = { p, kind, ready: false, free: false, gone: false, wanted: 0, at: 0 };
    list.push(entry);
    lines[row] = lines[row].then(() => warm(entry, kind));
  }
  return a;
}

// Get the chosen sound ready before the first tap.
export function readySound(kind) {
  if (!FILES[kind]) return;
  try {
    if (web) [...takes(kind), FILES.chime].forEach((f) => loadWebSound(uriOf(f)));
    else [kind, "chime"].forEach((k) => loadPool(k) || makePlayers(k));
  } catch {}
}

// The sound panel is open: one player of every sound is made ready, so each is
// heard the moment it is picked.
export function readySamples(kinds) {
  try {
    if (web) kinds.forEach((k) => takes(k).forEach((f) => loadWebSound(uriOf(f))));
    else kinds.forEach((k) => loadPool(k) || makePlayers(k, 1, "sample"));
  } catch {}
}

// The panel closed: keep the chosen sound, give the others back to the phone.
export function keepOnly(kind) {
  Object.keys(players).forEach((k) => {
    if (k === kind || k === "chime") return;
    players[k].forEach((e) => {
      e.gone = true;
      clearTimeout(e.back);
      try {
        e.p.remove();
      } catch {}
    });
    delete players[k];
  });
}

export function playSound(kind) {
  if (!FILES[kind]) return;
  if (web) {
    const all = takes(kind);
    const i = (webNext[kind] = ((webNext[kind] ?? -1) + 1) % all.length);
    if (playWebSound(uriOf(all[i]), volumeOf(kind))) return;
  }
  if (playPool(kind)) return;
  if (!makePlayers(kind)) return;
  // Only players that are ready take a turn, so no tap lands on a silent one.
  const ready = players[kind].filter((e) => e.ready);
  if (!ready.length) {
    players[kind][0].wanted = Date.now();
    return;
  }
  // The one that has rested longest; if all are ringing, the one that began first.
  const free = ready.filter((e) => e.free);
  start((free.length ? free : ready).reduce((a, b) => (b.at < a.at ? b : a)));
}

// One tap on the counter.
export function tapFeel(feel) {
  if (feel.sound !== "off") playSound(feel.sound); // first: the ear notices a late sound most
  if (feel.haptic !== "off") {
    if (android) buzz(feel.haptic === "strong" ? PULSE.strong : PULSE.light);
    else Haptics.impactAsync(feel.haptic === "strong" ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

// A loop of 33, a phase or a whole round finished.
export function doneFeel(feel, big = false) {
  if (feel.haptic !== "off") {
    if (android) buzz(big ? DONE_PATTERN : PULSE.step);
    else (big ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)).catch(() => {});
  }
  if (feel.sound !== "off" && big) playSound("chime");
}

// Let the sheet play a sample when an option is picked.
export function sampleFeel(feel) {
  tapFeel(feel);
}

// A count on an adhkar card: the same pulse as the tasbeeh, a longer one on
// the last count.
export function countPulse(last = false) {
  if (android) buzz(last ? PULSE.step : PULSE.light);
  else Haptics.impactAsync(last ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
