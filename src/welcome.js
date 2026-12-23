// One source of truth for the launch: cream by day, emerald at night. The app's
// start loader goes by the app itself (the clock, or Day/Night if chosen in
// Settings). The phone's own first picture can only know the phone's light/dark
// setting; it melts into the loader.
export const WELCOME = {
  day: { bg: "#FFF2D5", name: "#0F3D33", line: "#5C5A4F", spinner: "#B8892F" },
  night: { bg: "#0B2A23", name: "#F3E3B4", line: "#BFD8CC", spinner: "#E9C877" },
  markWidth: 200, // dp: app.json expo-splash-screen imageWidth
  minMs: 800, // long enough for the flower to open
  nativeFadeMs: 350, // native splash fades onto the start loader
  outMs: 300, // start loader fades into the app
};

export function welcomeColors(night) {
  return night ? WELCOME.night : WELCOME.day;
}

// The card on opening a surah or the full Quran: only a glimpse, never a wait.
export const LOADER_MIN_MS = 400;

// The start loader leaves once the app is ready and it has been seen long enough.
export function welcomeDone({ ready, elapsed }) {
  return !!ready && elapsed >= WELCOME.minMs;
}
