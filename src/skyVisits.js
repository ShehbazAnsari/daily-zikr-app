// When something passes across the sky behind the tasbeeh, and which way: by night a
// shooting star now and then, by day a flock of birds. Rare and never twice the same,
// so it stays a small surprise. Pure (chance is passed in), so it can be tested.
const between = (r, a, b) => a + (b - a) * r();

// Seconds until the next one. The first comes soon after the page is opened.
export const starWait = (first, r = Math.random) => (first ? between(r, 2.5, 5) : between(r, 14, 32));
// Birds are out most in the morning.
export const isMorning = (hour) => hour >= 5 && hour < 11;
export const birdWait = (first, hour, r = Math.random) => (first ? between(r, 1.5, 3.5) : isMorning(hour) ? between(r, 9, 18) : between(r, 20, 36));

// The open sky lies between the bars at the top (about a fifth of the way down) and the
// beads: everything passes there, never hidden behind the bars.
export const SKY = [0.19, 0.47];

// A star: starts high at one side and falls across. Places are parts of the screen.
export function nextStar(r = Math.random) {
  const dir = r() < 0.5 ? 1 : -1; // 1: to the right
  return {
    dir,
    x: dir === 1 ? between(r, 0.02, 0.4) : between(r, 0.6, 0.98),
    y: between(r, 0.2, 0.28),
    angle: between(r, 14, 27), // degrees below level
    far: between(r, 0.6, 0.85), // how far it goes, of the width
    tail: between(r, 0.32, 0.5),
    ms: Math.round(between(r, 950, 1400)),
    bright: between(r, 0.85, 1),
  };
}

export const FLOCK = 5; // never more; 3 to 5 in the morning, 2 to 4 later
export function nextFlock(hour, r = Math.random) {
  const morning = isMorning(hour);
  const n = morning ? 3 + Math.floor(r() * 3) : 2 + Math.floor(r() * 3);
  const dir = r() < 0.5 ? 1 : -1;
  const size = between(r, 0.7, 1.15); // nearer or farther
  const birds = [];
  // A loose V: the leader in front, the rest behind it on both sides.
  for (let i = 0; i < FLOCK; i++) {
    const row = Math.ceil(i / 2);
    const side = i % 2 ? -1 : 1;
    birds.push({
      on: i < n ? 1 : 0,
      back: row * 25 + (i ? between(r, -6, 7) : 0),
      side: row * side * 12 + (i ? between(r, -5, 5) : 0),
      size: between(r, 0.82, 1.08),
      beat: between(r, 2.1, 2.9), // wing beats a second
      from: r(),
    });
  }
  return { dir, n, size, y: between(r, 0.35, 0.41), rise: between(r, -0.04, 0.01), ms: Math.round(between(r, 11, 16) * 1000 / size), birds };
}

// Two birds that sail in wide, slow rings far away, by day: where one is at a moment, in
// parts of the screen, how near it is and which way it looks.
export const GLIDERS = [
  { x: 0.7, y: 0.27, rx: 0.17, ry: 0.032, secs: 34, from: 0.1, size: 0.5, beat: 1.4 },
  { x: 0.64, y: 0.31, rx: 0.12, ry: 0.024, secs: 27, from: 0.58, size: 0.4, beat: 1.6 },
];
export function gliderAt(t, g) {
  "worklet";
  const a = 6.2832 * (t / g.secs + g.from);
  return { x: g.x + g.rx * Math.cos(a), y: g.y + g.ry * Math.sin(a), size: g.size * (1 + 0.16 * Math.sin(a)), face: Math.max(-1, Math.min(1, -2.4 * Math.sin(a))) };
}
// Stars that sparkle by night above the masjid: place, size, seconds of one breath, start.
export const SPARKLES = [
  [0.12, 0.255, 11, 5.2, 0], [0.3, 0.305, 7, 6.4, 2.1], [0.52, 0.24, 9, 7.1, 4.4],
  [0.72, 0.285, 12, 5.8, 1.3], [0.88, 0.245, 8, 6.9, 3.2], [0.42, 0.345, 6, 5.5, 5],
];

// The wings: 1 raised, 0 level, -1 down. Birds beat for a while, then glide.
export function wingAt(t, bird) {
  "worklet";
  const glide = Math.sin(6.283 * (t * 0.17 + bird.from));
  const force = glide > 0.35 ? Math.max(0, 1 - (glide - 0.35) * 4) : 1;
  return 0.28 * (1 - force) + force * Math.sin(6.283 * (t * bird.beat + bird.from));
}
