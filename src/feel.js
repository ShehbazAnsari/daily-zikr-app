// Tasbeeh feedback: vibration and bead sounds, as chosen in the Tasbeeh tab.
// Sounds follow the phone's silent switch and mix with other audio.
import * as Haptics from "expo-haptics";

const FILES = {
  bead: require("../assets/sounds/bead.wav"),
  soft: require("../assets/sounds/soft.wav"),
  chime: require("../assets/sounds/chime.wav"),
};
const POOL = 3; // a few players per sound, so quick taps never cut each other off
let audio; // the expo-audio module, loaded on first use
const players = {};
const next = {};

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

export function playSound(kind) {
  if (!FILES[kind]) return;
  const a = load();
  if (!a) return;
  try {
    if (!players[kind]) {
      players[kind] = Array.from({ length: kind === "chime" ? 1 : POOL }, () => a.createAudioPlayer(FILES[kind]));
      next[kind] = 0;
    }
    const p = players[kind][next[kind]];
    next[kind] = (next[kind] + 1) % players[kind].length;
    p.volume = kind === "chime" ? 0.7 : 0.9;
    p.seekTo(0).catch?.(() => {});
    p.play();
  } catch {
    // a sound is a nicety: never let it break counting
  }
}

// One tap on the counter.
export function tapFeel(feel) {
  if (feel.haptic !== "off") {
    Haptics.impactAsync(feel.haptic === "strong" ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
  if (feel.sound !== "off") playSound(feel.sound);
}

// A loop of 33, a phase or a whole round finished.
export function doneFeel(feel, big = false) {
  if (feel.haptic !== "off") {
    (big ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)).catch(() => {});
  }
  if (feel.sound !== "off" && big) playSound("chime");
}

// Let the sheet play a sample when an option is picked.
export function sampleFeel(feel) {
  tapFeel(feel);
}
