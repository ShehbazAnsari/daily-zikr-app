// One source of truth for the launch: cream by day, emerald at night. The app's
// start loader goes by the app itself (the clock, or Day/Night if chosen in
// Settings). The phone's own first picture can only know the phone's light/dark
// setting; it melts into the loader.
export const WELCOME = {
  day: { bg: "#FFF2D5", name: "#0F3D33", line: "#5C5A4F", spinner: "#B8892F" },
  night: { bg: "#0B2A23", name: "#F3E3B4", line: "#BFD8CC", spinner: "#E9C877" },
  markWidth: 200, // dp: app.json expo-splash-screen imageWidth
  minMs: 1000, // every loader stays at least this long, so it can be read
  nativeFadeMs: 350, // native splash fades onto the start loader
  outMs: 300, // start loader fades into the app
};

export function welcomeColors(night) {
  return night ? WELCOME.night : WELCOME.day;
}

// Every loader in the app (start, surah reader) waits this long at least.
export const LOADER_MIN_MS = WELCOME.minMs;

// The start loader leaves once the app is ready and it has been seen long enough.
export function welcomeDone({ ready, elapsed }) {
  return !!ready && elapsed >= WELCOME.minMs;
}
