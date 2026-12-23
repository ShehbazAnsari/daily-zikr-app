// When something passes across the sky behind the tasbeeh, and which way: by night a
// shooting star now and then, by day a flock of birds. Rare and never twice the same,
// so it stays a small surprise. Pure (chance is passed in), so it can be tested.
const between = (r, a, b) => a + (b - a) * r();

// Seconds until the next one. The first comes soon after the page is opened.
export const starWait = (first, r = Math.random) => (first ? between(r, 2.5, 5) : between(r, 14, 32));
// Birds are out most in the morning.
export const isMorning = (hour) => hour >= 5 && hour < 11;
export const birdWait = (first, hour, r = Math.random) => (first ? between(r, 1.5, 3.5) : isMorning(hour) ? between(r, 9, 20) : between(r, 26, 50));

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

// The wings: 1 raised, 0 level, -1 down. Birds beat for a while, then glide.
export function wingAt(t, bird) {
  "worklet";
  const glide = Math.sin(6.283 * (t * 0.17 + bird.from));
  const force = glide > 0.35 ? Math.max(0, 1 - (glide - 0.35) * 4) : 1;
  return 0.28 * (1 - force) + force * Math.sin(6.283 * (t * bird.beat + bird.from));
}
