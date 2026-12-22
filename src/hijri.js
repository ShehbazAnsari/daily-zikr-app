import { t } from "./i18n";
import { FIRST_DAY, FIRST_YEAR, YEARS } from "./data/ummalqura";

// Hijri date, worked out on the phone. The base is the Umm al-Qura calendar
// (Saudi Arabia and the Gulf). Countries that go by their own moon sighting,
// such as India, Pakistan and Bangladesh, are usually one day behind it, so
// their date is moved by that day (see moonShiftFor). No calculation can know
// a sighting before it happens, so the user can still move it by up to two
// days in Settings.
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

// The country's own day, set once from the app's state before anything draws.
let shift = 0;
export const setMoonCountry = (country) => {
  shift = moonShiftFor(country);
};
export const moonShift = () => shift;

export function toHijri(date = new Date(), offset = 0) {
  const jd = julianDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) + shift + offset;
  let left = jd - FIRST_DAY;
  if (left >= 0) {
    for (let i = 0; i < YEARS.length; i++) {
      for (let m = 0; m < 12; m++) {
        const len = 29 + ((YEARS[i] >> m) & 1);
        if (left < len) return { day: left + 1, month: m + 1, year: FIRST_YEAR + i, monthName: HIJRI_MONTHS[m] };
        left -= len;
      }
    }
  }
  return tabular(jd);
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
