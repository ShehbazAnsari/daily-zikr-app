// Which pages of the full Quran have really been read, and how much of a para, a
// surah and the whole Quran that is. Opening para 30 is not reading the 29 before
// it: only a page that was read counts, wherever it stands.
//
// Kept as a short list of stretches, [[first, last], ...], in order and apart.
import { FIRST_READ_PAGE, JUZ_START, MUSHAF_TOTAL, SURAH_AT_TOP, SURAH_START, juzRange } from "./data/mushaf";

export const LAST_PAGE = MUSHAF_TOTAL - 1;
export const READ_PAGES = LAST_PAGE - FIRST_READ_PAGE + 1; // without the two pages of the colour guide

const inside = (p) => Number.isInteger(p) && p >= FIRST_READ_PAGE && p <= LAST_PAGE;

// Anything saved, made safe: in order, apart, inside the Quran.
export function cleanRead(raw) {
  if (!Array.isArray(raw)) return [];
  const ok = raw
    .filter((r) => Array.isArray(r) && Number.isInteger(r[0]) && Number.isInteger(r[1]) && r[0] <= r[1])
    .map(([a, b]) => [Math.max(FIRST_READ_PAGE, a), Math.min(LAST_PAGE, b)])
    .filter(([a, b]) => a <= b)
    .sort((x, y) => x[0] - y[0]);
  const out = [];
  for (const [a, b] of ok) {
    const last = out[out.length - 1];
    if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

export const hasRead = (read, p) => read.some(([a, b]) => a <= p && p <= b);
export const countRead = (read, from = FIRST_READ_PAGE, to = LAST_PAGE) =>
  read.reduce((n, [a, b]) => n + Math.max(0, Math.min(b, to) - Math.max(a, from) + 1), 0);

export function addRead(read, from, to = from) {
  if (!inside(from) || !inside(to) || from > to || countRead(read, from, to) === to - from + 1) return read;
  return cleanRead([...read, [from, to]]);
}
export function dropRead(read, from, to) {
  if (!countRead(read, from, to)) return read;
  return cleanRead(read.flatMap(([a, b]) => [[a, Math.min(b, from - 1)], [Math.max(a, to + 1), b]]));
}

// First and last page of a para and of a surah. Two surahs can share a page: it
// counts for both.
export const paraPages = (n) => [Math.max(FIRST_READ_PAGE, juzRange(n)[0]), juzRange(n)[1]];
export const surahPages = (n) => [SURAH_START[n - 1], n < 114 ? SURAH_START[n] - (SURAH_AT_TOP[n] ? 1 : 0) : LAST_PAGE];

const part = (read, [a, b]) => {
  const done = countRead(read, a, b);
  const of = b - a + 1;
  return { done, of, share: done / of };
};
export const paraPart = (read, n) => part(read, paraPages(n));
export const surahPart = (read, n) => part(read, surahPages(n));

// The whole Quran: pages read, the percent, and each of the 30 paras. The percent
// is never 0 once a page is read, and 100 only when every page is.
export function readProgress(read) {
  const done = countRead(read);
  const raw = (done / READ_PAGES) * 100;
  const percent = done === READ_PAGES ? 100 : raw < 10 ? Math.round(raw * 10) / 10 : Math.min(99, Math.round(raw));
  return { done, of: READ_PAGES, percent, complete: done === READ_PAGES, paras: JUZ_START.map((_, i) => paraPart(read, i + 1).share) };
}

// When does a page count? When you swipe on to the next one: the page you leave is
// read. Going back, or jumping to a para or surah, counts nothing. The page you stop
// on counts too once you have stayed on it this long.
export const STAY_MS = 8000;
export const turnedOn = (from, to) => to === from + 1;
