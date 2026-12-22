// The announced starts of Hijri months in India, Pakistan and Bangladesh.
// A short list on the app's website says on which day a month began, after the
// moon was sighted. The app only reads it: nothing about the user is sent. The
// last list is kept on the phone, and without one the calculation is used.
import AsyncStorage from "@react-native-async-storage/async-storage";
import FIRST from "../website/moon.json";

export const MOON_URL = "https://zahra-privacy.netlify.app/moon.json";
const KEY = "dailyzikr:moon:v1";
export const MOON_COUNTRIES = ["IN", "PK", "BD"];
export const MOON_EVERY = 6 * 3600000; // asked at most every six hours
const WAIT = 8000;

// Keeps only what is certainly a list of month starts; anything else is dropped.
export function cleanMoon(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || raw.v !== 1) return out;
  for (const c of MOON_COUNTRIES) {
    const rows = raw[c];
    if (!rows || typeof rows !== "object" || Array.isArray(rows)) continue;
    const good = {};
    for (const [k, v] of Object.entries(rows).slice(-60)) {
      if (!/^14\d\d-(0[1-9]|1[0-2])$/.test(k) || typeof v !== "string" || !/^20\d\d-\d\d-\d\d$/.test(v)) continue;
      const d = new Date(`${v}T12:00:00Z`);
      if (!Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v) good[k] = v;
    }
    out[c] = good;
  }
  return out;
}

const parse = (text) => {
  try {
    const raw = typeof text === "string" && text.length < 20000 ? JSON.parse(text) : null;
    return raw && raw.v === 1 ? { v: 1, ...cleanMoon(raw) } : null;
  } catch {
    return null;
  }
};

// The list the app came with; then the one saved on the phone.
export const FIRST_MOON = cleanMoon(FIRST);
export async function savedMoon() {
  try {
    const got = parse(await AsyncStorage.getItem(KEY));
    return got ? cleanMoon(got) : null;
  } catch {
    return null;
  }
}

let asked = 0;
export const forgetAsked = () => { asked = 0; };
// The newest list from the website, or null (no internet, asked not long ago,
// or an answer that is not a list). Never throws.
export async function newestMoon(now = Date.now()) {
  if (now - asked < MOON_EVERY && now >= asked) return null;
  asked = now;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), WAIT);
  try {
    const res = await fetch(MOON_URL, { signal: stop.signal, credentials: "omit", cache: "no-cache" });
    const got = res.ok ? parse(await res.text()) : null;
    if (!got) return null;
    AsyncStorage.setItem(KEY, JSON.stringify(got)).catch(() => {});
    return cleanMoon(got);
  } catch {
    asked = 0; // no internet: try again next time the app is opened
    return null;
  } finally {
    clearTimeout(timer);
  }
}
