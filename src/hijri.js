import { t } from "./i18n";
import { FIRST_DAY, FIRST_YEAR, YEARS } from "./data/ummalqura";

// Hijri date, worked out on the phone. The base is the Umm al-Qura calendar
// (Saudi Arabia and the Gulf). Countries that go by their own moon sighting,
// such as India, Pakistan and Bangladesh, are usually one day behind it, so
// their date is moved by that day (see moonShiftFor). No calculation can know
// a sighting before it happens: announced months come from a short list (see
// moonList.js), and the user can still move the date by up to two days.
export const HIJRI_MONTHS = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Akhir",
  "Jumada al-Ula",
  "Jumada al-Akhirah",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qa'dah",
  "Dhu al-Hijjah",
];

const julianDay = (y, m, d) => {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
};

// Checked against the announced starts of Ramadan and Eid 1447 and Rajab 1448.
const DAY_BEHIND = ["IN", "PK", "BD", "NP", "LK", "MY", "SG", "BN", "ID", "OM", "IR", "MA"];
export const moonShiftFor = (country) => (DAY_BEHIND.includes(country) ? -1 : 0);

// The first day (Julian day number) of every month in the table, for one
// country: the calculated day, corrected by the announced ones. Months next to
// an announced one keep to 29 or 30 days.
const CALC = [];
YEARS.reduce((first, bits) => {
  for (let m = 0; m < 12; m++) {
    CALC.push(first);
    first += 29 + ((bits >> m) & 1);
  }
  return first;
}, FIRST_DAY);

const MAX_OFF = 2; // an announced day further than this from the calculation is a mistake
export function monthStarts(country, announced = {}) {
  const out = CALC.map((d) => d - moonShiftFor(country));
  const known = Object.entries((announced && announced[country]) || {})
    .map(([k, v]) => {
      const [y, m] = k.split("-").map(Number);
      return [(y - FIRST_YEAR) * 12 + m - 1, julianDay(...v.split("-").map(Number))];
    })
    .filter(([i, d]) => i >= 0 && i < out.length && Math.abs(d - out[i]) <= MAX_OFF)
    .sort((a, b) => a[0] - b[0])
    // Two announced days must leave room for whole months between them.
    .filter(([i, d], n, all) => n === 0 || (d - all[n - 1][1] >= 29 * (i - all[n - 1][0]) && d - all[n - 1][1] <= 30 * (i - all[n - 1][0])));
  if (!known.length) return out;
  const keep = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  known.forEach(([i, d], n) => {
    out[i] = d;
    const next = known[n + 1];
    for (let k = i + 1; k < (next ? next[0] : out.length); k++) {
      let lo = out[k - 1] + 29;
      let hi = out[k - 1] + 30;
      if (next) {
        lo = Math.max(lo, next[1] - 30 * (next[0] - k));
        hi = Math.min(hi, next[1] - 29 * (next[0] - k));
      }
      out[k] = keep(out[k], lo, hi);
    }
  });
  for (let k = known[0][0] - 1; k >= 0; k--) out[k] = keep(out[k], out[k + 1] - 30, out[k + 1] - 29);
  return out;
}

// Set by the app's state before anything draws: the country, whose moon the
// date follows, and the list of announced months.
let country = "";
let list = {};
let starts = monthStarts("");
let version = 0;
export function setMoon(nextCountry, nextList = list) {
  if (nextCountry === country && nextList === list) return;
  country = nextCountry;
  list = nextList;
  starts = monthStarts(country, list);
  version += 1;
}
export const setMoonCountry = (c) => setMoon(c);
// Changes whenever dates may have changed, for anything that remembers them.
export const moonVersion = () => version;

export function toHijri(date = new Date(), offset = 0) {
  const jd = julianDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) + offset;
  let lo = 0;
  let hi = starts.length - 1;
  if (jd < starts[0] || jd >= starts[hi] + 29) return tabular(jd + moonShiftFor(country));
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= jd) lo = mid;
    else hi = mid - 1;
  }
  const m = lo % 12;
  return { day: jd - starts[lo] + 1, month: m + 1, year: FIRST_YEAR + Math.floor(lo / 12), monthName: HIJRI_MONTHS[m] };
}

// Outside the years of the table: the standard arithmetic calendar.
function tabular(jd) {
  const days = jd - 1948440 + 10632;
  const n = Math.floor((days - 1) / 10631);
  const rem = days - 10631 * n + 354;
  const j =
    Math.floor((10985 - rem) / 5316) * Math.floor((50 * rem) / 17719) +
    Math.floor(rem / 5670) * Math.floor((43 * rem) / 15238);
  const left = rem - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * left) / 709);
  const day = left - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month, year, monthName: HIJRI_MONTHS[month - 1] };
}

export const formatHijri = (h) => `${h.day} ${t(h.monthName)} ${h.year} ${t("AH")}`;
export const isRamadan = (h) => h.month === 9;
