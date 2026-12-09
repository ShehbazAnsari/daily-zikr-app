// One source of truth for the launch: the native splash and the app's welcome
// screen share this background and draw the same medallion at the same size,
// so the hand-over from one to the other cannot be seen.
export const WELCOME = {
  bg: "#24123A", // deep plum, from the Duas palette
  markWidth: 200, // dp: app.json expo-splash-screen imageWidth
  minMs: 1000, // every loader stays at least this long, so it can be read
  nativeFadeMs: 350, // native splash fades onto the identical welcome
  outMs: 450, // welcome fades into the app
};

// Every loader in the app (welcome, surah reader) waits this long at least.
export const LOADER_MIN_MS = WELCOME.minMs;

// The welcome leaves once the app is ready and it has been seen long enough.
export function welcomeDone({ ready, elapsed }) {
  return !!ready && elapsed >= WELCOME.minMs;
}
