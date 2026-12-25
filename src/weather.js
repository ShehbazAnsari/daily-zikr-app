// The living weather behind the tasbeeh, and where each weather belongs: a clear sky is the
// stone's own scene, rain falls at the waterfall, snow in the snow valley. The place changes
// only under cloud, before the rain or the snow begins, so nothing jumps. Pure, so it is tested.
//
// [weather, place, seconds]
export const STAGES = [
  ["clear", "home", 26], ["cloud", "home", 9],
  ["cloud", "fall", 5], ["rain", "fall", 40], ["cloud", "fall", 5], ["clear", "fall", 28], ["cloud", "fall", 8],
  ["cloud", "snow", 5], ["snow", "snow", 40], ["clear", "snow", 22], ["cloud", "snow", 6],
  ["cloud", "home", 6],
].map(([sky, place, secs]) => ({ sky, place, secs }));

// Scenes of the picker that stay as they are, instead of changing by themselves.
export const FIXED = {
  beads: { sky: "clear", place: "home" },
  falls: { sky: "clear", place: "fall" },
  rainfall: { sky: "rain", place: "fall" },
  snowfall: { sky: "snow", place: "snow" },
};
export const nextStage = (i) => (i + 1) % STAGES.length;

// How much there is of each thing: fair cloud, dark cloud, rain, snow. Only one kind of cloud
// at a time, so that never more than two banks have to move.
export const AMOUNT = {
  clear: { cloud: 0, dark: 0, rain: 0, snow: 0 },
  cloud: { cloud: 0.9, dark: 0, rain: 0, snow: 0 },
  rain: { cloud: 0, dark: 0.9, rain: 1, snow: 0 },
  snow: { cloud: 0.95, dark: 0, rain: 0, snow: 1 },
};
// A dark sky by day: the words on it turn light, as at night.
export const darkSky = (sky) => sky === "rain";
// Birds fly and stars fall only when it neither rains nor snows.
export const openSky = (sky) => sky === "clear" || sky === "cloud";

// Seconds until a bird comes to the tassel: soon after the page opens, then now and then.
export const perchWait = (first, r = Math.random) => (first ? 4 + 3 * r() : 12 + 14 * r());
// The bird of the heart and the rose: by night the white one (0), by day the two bright ones in turn.
export const goalBird = (night, last) => (night ? 0 : last === 1 ? 2 : 1);
export const COME = 1.75; // seconds of flying in
export const DOWN = 0.62; // then of settling
const AWAY = 1.8; // a small bird covers more ground for its size than the one filmed
export const STAY = 16; // it leaves by itself after this

// Which cell of the sheet to show, and where its perch point goes (sheet pixels from the perch;
// to the right is ahead). mode: 1 coming, 2 sitting, 3 leaving. Runs on the UI thread.
export function birdAt(mode, t, b) {
  "worklet";
  if (mode === 1 && t < COME) {
    const u = Math.max(0, t / COME);
    const e = 1 - Math.pow(1 - u, 1.7);
    return {
      m: b.n - 14 + (Math.floor(t * 22) % 7),
      x: -880 * (1 - e),
      y: -31 - (1 - e) * 300 + Math.sin(u * 3.14) * 36,
      ax: 128, ay: b.h * 0.56,
      rot: 0.24 * Math.sin(u * 3.14) - 0.3 * Math.max(0, (u - 0.72) / 0.28),
    };
  }
  if (mode === 1) {
    // the take-off played backwards: it settles on its feet and folds its wings
    const v = Math.min(1, (t - COME) / DOWN);
    const m = Math.round(b.up * (1 - v));
    return { m, x: 0, y: -(1 - v) * (1 - v) * 11, ax: b.at[m][0], ay: b.at[m][1], rot: 0 };
  }
  if (mode === 2) {
    // looks about for a moment every few seconds
    const q = (t + 2.6) % 4.4;
    const k = q < 1.55 ? Math.min(18, Math.floor(q * 12)) : 18;
    return { m: b.n + k, x: 0, y: 0, ax: b.sit[0], ay: b.sit[1], rot: 0 };
  }
  // away: past the last frame the last wing beat (7 frames) goes round and it keeps its speed
  const last = b.n - 1;
  const n = b.go + Math.floor(t * 30);
  const turns = n > last ? Math.ceil((n - last) / 7) : 0;
  const m = n - 7 * turns;
  const p = b.at[m];
  return {
    m,
    x: AWAY * (b.at[0][0] - p[0] + turns * (b.at[last - 7][0] - b.at[last][0])),
    y: AWAY * (b.at[0][1] - p[1] + turns * (b.at[last - 7][1] - b.at[last][1])),
    ax: p[0], ay: p[1], rot: 0,
  };
}
