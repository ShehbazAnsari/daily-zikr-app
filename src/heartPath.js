// The way of one drop: it gathers under the cloud, falls on the heart, runs down over it and
// drips off at its tip. Pure, so it is tested. Points are in the heart picture's own pixels.
export const DROPS = { ms: 1900, gap: 640 };
const PATH = [[232, 146], [220, 182], [216, 232], [228, 292], [246, 362], [256, 432], [248, 497], [245, 546]];

// u: 0 to 1; side: -1 to 1, a little to the left or right; from: under the cloud; left, top, k:
// where the heart lies and how big it is; end: where the drop is gone.
export function dropAt(u, side, from, top, left, k, end) {
  "worklet";
  const x0 = left + PATH[0][0] * k;
  if (u <= 0 || u >= 1) return { x: x0, y: from, o: 0, w: 0.3, h: 0.3 };
  if (u < 0.14) {
    const e = u / 0.14;
    return { x: x0, y: from + 5 * e * e, o: e, w: 0.35 + 0.65 * e, h: 0.3 + 0.7 * e };
  }
  const land = top + PATH[0][1] * k;
  if (u < 0.4) {
    const e = (u - 0.14) / 0.26;
    return { x: x0, y: from + 5 + (land - from - 5) * e * e, o: 1, w: 1 - 0.12 * e, h: 1 + 0.15 * e };
  }
  if (u < 0.84) {
    const g = (u - 0.4) / 0.44;
    const e = g * g * (3 - 2 * g);
    const s = e * (PATH.length - 1);
    const i = Math.min(PATH.length - 2, Math.floor(s));
    const f = s - i;
    const x = PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * f + side * 34 * Math.sin(Math.PI * e);
    const y = PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * f;
    return { x: left + x * k, y: top + y * k, o: 0.95, w: 0.95, h: 0.8 };
  }
  const e = (u - 0.84) / 0.16;
  const tip = top + PATH[PATH.length - 1][1] * k;
  return { x: left + PATH[PATH.length - 1][0] * k, y: tip + (end - tip) * e * e, o: 1 - Math.max(0, (e - 0.7) / 0.3), w: 0.9, h: 1 + 0.15 * e };
}

// A little rain for one tap, in three groups that take turns: [x, how far down, length, later].
const streak = (i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12543.123;
  return [a - Math.floor(a), 0.55 + 0.4 * (b - Math.floor(b)), 18 + ((i * 7) % 16), ((i * 5) % 9) / 18];
};
export const RAIN = { ms: 950, gap: 260, streaks: [0, 1, 2].map((g) => Array.from({ length: 9 }, (_, i) => streak(g * 9 + i + 1))) };

// Tasbeeh-e-Fatima is one heart, not three: how far of its whole 100 it is.
export const fatimaPart = (phase, count, limits) => {
  const all = limits.reduce((a, n) => a + n, 0);
  return (limits.slice(0, phase).reduce((a, n) => a + n, 0) + count) / all;
};
// A bird comes when nine tenths of the goal are done: 30 of 33, 90 of 100, 270 of 300.
export const nearGoal = (part, limit) => limit > 0 && Math.round(part * limit) >= Math.ceil(limit * 0.9 - 1e-9);
// Where it sits: on the rim of the heart's left vessel (in the heart picture's pixels).
export const HEART_PERCH = [106, 98];

// A tap in the heart: lub, dub, rest. And the flowers: over, back, a little over, still. [to, ms]
export const PUMP = [[1, 90], [0.12, 110], [0.55, 90], [0, 250]];
export const SWAY = [[1, 120], [-0.75, 190], [0.4, 200], [-0.15, 180], [0, 200]];
