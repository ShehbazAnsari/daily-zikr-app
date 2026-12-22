// Tasbeeh feedback: vibration and bead sounds, as chosen in the Tasbeeh tab.
// Sounds follow the phone's silent switch and mix with other audio.
import { Platform, Vibration } from "react-native";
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
  water: [require("../assets/sounds/water1.wav"), require("../assets/sounds/water2.wav"), require("../assets/sounds/water3.wav")],
};
const POOL = 3; // a few players per sound, so quick taps never cut each other off
let audio; // the expo-audio module, loaded on first use
const players = {};
const next = {};
const webNext = {};

function load() {
  if (audio !== undefined) return audio;
  try {
    audio = require("expo-audio");
    audio.setAudioModeAsync({ playsInSilentMode: false, interruptionMode: "mixWithOthers", shouldPlayInBackground: false }).catch(() => {});
  } catch {
    audio = null;
  }
  return audio;
}

const takes = (kind) => (Array.isArray(FILES[kind]) ? FILES[kind] : [FILES[kind]]);
const volumeOf = (kind) => (kind === "chime" ? 0.7 : 0.9);
const web = Platform.OS === "web";

function makePlayers(kind) {
  const a = load();
  if (!a || players[kind]) return a;
  // Few status messages, and the phone's sound session stays open: opening it
  // again for every bead is what makes quick taps stutter.
  const options = { updateInterval: 5000, keepAudioSessionActive: true };
  players[kind] = Array.from({ length: kind === "chime" ? 1 : POOL }, (_, i) => {
    const p = a.createAudioPlayer(takes(kind)[i % takes(kind).length], options);
    p.volume = volumeOf(kind);
    return p;
  });
  next[kind] = 0;
  return a;
}

// Get the chosen sound ready before the first tap.
export function readySound(kind) {
  if (!FILES[kind]) return;
  try {
    if (web) [...takes(kind), FILES.chime].forEach((f) => loadWebSound(uriOf(f)));
    else {
      makePlayers(kind);
      makePlayers("chime");
    }
  } catch {}
}

export function playSound(kind) {
  if (!FILES[kind]) return;
  if (web) {
    const all = takes(kind);
    const i = (webNext[kind] = ((webNext[kind] ?? -1) + 1) % all.length);
    if (playWebSound(uriOf(all[i]), volumeOf(kind))) return;
  }
  if (!makePlayers(kind)) return;
  try {
    const p = players[kind][next[kind]];
    next[kind] = (next[kind] + 1) % players[kind].length;
    p.seekTo(0).catch?.(() => {});
    p.play();
  } catch {
    // a sound is a nicety: never let it break counting
  }
}

// One tap on the counter.
export function tapFeel(feel) {
  if (feel.haptic !== "off") {
    if (android) buzz(feel.haptic === "strong" ? PULSE.strong : PULSE.light);
    else Haptics.impactAsync(feel.haptic === "strong" ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
  if (feel.sound !== "off") playSound(feel.sound);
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
