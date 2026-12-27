// The Qibla, worked out on the phone: the great-circle direction and distance
// to the Kaaba, where the sun stands (to check the compass against the real
// sky), and the small sums a turning dial needs. Pure, so it can be tested.
export const KAABA = { lat: 21.4225, lon: 39.8262 };
const R = Math.PI / 180;
export const norm = (a) => ((a % 360) + 360) % 360;
// The short way from a to b: -180 (left) to 180 (right).
export const turnTo = (a, b) => {
  const d = norm(b - a);
  return d > 180 ? d - 360 : d;
};
export const hasPlace = (p) => !!p && typeof p.lat === "number" && typeof p.lon === "number";

// Degrees from true north, clockwise.
export function qiblaBearing(lat, lon) {
  const dl = (KAABA.lon - lon) * R;
  return norm(Math.atan2(Math.sin(dl), Math.cos(lat * R) * Math.tan(KAABA.lat * R) - Math.sin(lat * R) * Math.cos(dl)) / R);
}

export function qiblaKm(lat, lon) {
  const s = Math.sin(((KAABA.lat - lat) * R) / 2) ** 2 + Math.cos(lat * R) * Math.cos(KAABA.lat * R) * Math.sin(((KAABA.lon - lon) * R) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.min(1, Math.sqrt(s))));
}

// The sun's direction and height at a time and place, good to about a degree.
export function sunAt(lat, lon, date = new Date()) {
  const n = date.getTime() / 86400000 - 10957.5; // days since noon, 1 Jan 2000 UTC
  const g = (357.529 + 0.98560028 * n) * R;
  const q = 280.459 + 0.98564736 * n;
  const l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R;
  const e = (23.439 - 0.00000036 * n) * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / R;
  const dec = Math.asin(Math.sin(e) * Math.sin(l));
  const ha = (norm(280.46061837 + 360.98564736629 * n + lon) - ra) * R;
  const alt = Math.asin(Math.sin(lat * R) * Math.sin(dec) + Math.cos(lat * R) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha) * Math.cos(dec), Math.sin(dec) * Math.cos(lat * R) - Math.cos(dec) * Math.sin(lat * R) * Math.cos(ha));
  return { az: norm(az / R), alt: alt / R };
}
// Low enough to point at, high enough to see over the houses.
export const sunUseful = (sun) => sun.alt > 4 && sun.alt < 75;

export const WINDS = ["North", "North-east", "East", "South-east", "South", "South-west", "West", "North-west"];
export const windOf = (deg) => WINDS[Math.round(norm(deg) / 45) % 8];

// True heading from a sensor reading; null when it has none. Phones that know
// only magnetic north are corrected with the place's own declination.
export function headingOf(h, declinationHere = 0) {
  if (!h) return null;
  if (typeof h.trueHeading === "number" && h.trueHeading >= 0) return norm(h.trueHeading);
  if (typeof h.magHeading === "number" && h.magHeading >= 0) return norm(h.magHeading + declinationHere);
  return null;
}

// Facing it: close, and not lost again by a trembling hand. (It was once 4 and 7: at
// 7 the page said "facing" while the Kaaba stood plainly to one side.)
export const FACING_IN = 2;
export const FACING_OUT = 3;
export const isFacing = (turn, was) => Math.abs(turn) <= (was ? FACING_OUT : FACING_IN);

// How sure the phone is of its compass. 3 is the best it says; on an iPhone that
// only means "within 20 degrees", so anything less already needs the figure 8.
export const isWeak = (accuracy, ios) => accuracy < (ios ? 3 : 2);

// Where to measure from: the phone's own spot when it is far from the chosen city
// (a trip, or another city picked for its prayer times), else the chosen city.
export const FAR_KM = 25;
export function qiblaFrom(saved, spot) {
  if (!hasPlace(saved) || !hasPlace(spot)) return { ...saved, own: false };
  const s = Math.sin(((spot.lat - saved.lat) * R) / 2) ** 2 + Math.cos(spot.lat * R) * Math.cos(saved.lat * R) * Math.sin(((spot.lon - saved.lon) * R) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(s))) > FAR_KM ? { lat: spot.lat, lon: spot.lon, own: true } : { ...saved, own: false };
}

// One small step of the needle towards the newest reading: big turns are
// followed at once, the trembling of a still hand is averaged away. It always
// arrives, so a phone that stops sending (it sends only on change) ends right.
export function easeHeading(cur, target) {
  if (cur === null) return target;
  const d = turnTo(cur, target);
  if (Math.abs(d) < 0.3) return target;
  return norm(cur + d * (Math.abs(d) > 25 ? 0.6 : 0.28));
}
// The same angle written so the dial never spins the long way round (359 to 1).
export const unwrap = (last, angle) => last + turnTo(norm(last), angle);

// Which letters fit beside the sun and the Kaaba badge. North always stays.
export function letters(bearing, sunAz = null) {
  const near = (a, b, room) => b !== null && Math.abs(turnTo(a, b)) < room;
  return [[0, "N"], [90, "E"], [180, "S"], [270, "W"]].filter(([a]) => a === 0 || (!near(a, bearing, 14) && !near(a, sunAz, 14)));
}
