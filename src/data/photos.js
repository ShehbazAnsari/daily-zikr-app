// Real pictures for headers and tiles. Each is a small JPEG (about 20-60 KB),
// loaded once and kept in memory by expo-image, so the app stays light.
import { toHijri } from "../hijri";

const H = {
  day: require("../../assets/headers/hdr_day.jpg"),
  night: require("../../assets/headers/hdr_night.jpg"),
  friday: require("../../assets/headers/hdr_friday.jpg"),
  ram1: require("../../assets/headers/hdr_ram1.jpg"),
  ram2: require("../../assets/headers/hdr_ram2.jpg"),
  ram3: require("../../assets/headers/hdr_ram3.jpg"),
  eid: require("../../assets/headers/hdr_eid.jpg"),
  quranDay: require("../../assets/headers/hdr_quran_day.jpg"),
  quranNight: require("../../assets/headers/hdr_quran_night.jpg"),
  duasDay: require("../../assets/headers/hdr_duas_day.jpg"),
  duasNight: require("../../assets/headers/hdr_duas_night.jpg"),
  motherDay: require("../../assets/headers/hdr_mother_day.jpg"),
  motherNight: require("../../assets/headers/hdr_mother_night.jpg"),
  weekDay: require("../../assets/headers/hdr_week_day.jpg"),
  weekNight: require("../../assets/headers/hdr_week_night.jpg"),
  prayerDay: require("../../assets/headers/hdr_prayer_day.jpg"),
  prayerNight: require("../../assets/headers/hdr_prayer_night.jpg"),
};

// Which Home header picture shows: Eid on the two Eid days, Ramadan's three
// pictures by its ten-day parts, a calm courtyard on Friday, otherwise one
// for the day and one for the night.
export function homeHeaderKey(now = new Date(), night = false, offset = 0) {
  const h = toHijri(now, offset);
  if ((h.month === 10 && h.day === 1) || (h.month === 12 && h.day === 10)) return "eid";
  if (h.month === 9) return h.day <= 10 ? "ram1" : h.day <= 20 ? "ram2" : "ram3";
  if (now.getDay() === 5) return "friday";
  return night ? "night" : "day";
}
export const homeHeader = (now, night, offset) => H[homeHeaderKey(now, night, offset)];
export const greenHeader = (night) => (night ? H.night : H.day); // the Good Deeds page
export const quranHeader = (night) => (night ? H.quranNight : H.quranDay);
export const duasHeader = (night) => (night ? H.duasNight : H.duasDay);
export const motherHeader = (night) => (night ? H.motherNight : H.motherDay);
export const prayerHeader = (night) => (night ? H.prayerNight : H.prayerDay);

// The day and night pictures, cropped so the whole masjid shows, on the Appearance choices in Settings.
export const THEME_PHOTO = { day: require("../../assets/tiles/theme_day.jpg"), night: require("../../assets/tiles/theme_night.jpg") };

export const weekHeader = (night) => (night ? H.weekNight : H.weekDay);

export const TILE = {
  m_dua: { day: require("../../assets/tiles/m_dua_day.jpg"), night: require("../../assets/tiles/m_dua_night.jpg") },
  m_week: { day: require("../../assets/tiles/m_week_day.jpg"), night: require("../../assets/tiles/m_week_night.jpg") },
  qgoal: { day: require("../../assets/tiles/qgoal_day.jpg"), night: require("../../assets/tiles/qgoal_night.jpg") },
  qcont: { day: require("../../assets/tiles/qcont_day.jpg"), night: require("../../assets/tiles/qcont_night.jpg") },
  namaz_rug: { day: require("../../assets/tiles/namaz_rug_day.jpg"), night: require("../../assets/tiles/namaz_rug_night.jpg") },
  evening: { day: require("../../assets/tiles/evening_day.jpg"), night: require("../../assets/tiles/evening_night.jpg") },
  family: { day: require("../../assets/tiles/family_day.jpg"), night: require("../../assets/tiles/family_night.jpg") },
  guide: { day: require("../../assets/tiles/guide_day.jpg"), night: require("../../assets/tiles/guide_night.jpg") },
  kahf: { day: require("../../assets/tiles/kahf_day.jpg"), night: require("../../assets/tiles/kahf_night.jpg") },
  kids: { day: require("../../assets/tiles/kids_day.jpg"), night: require("../../assets/tiles/kids_night.jpg") },
  m_after: { day: require("../../assets/tiles/m_after_day.jpg"), night: require("../../assets/tiles/m_after_night.jpg") },
  m_bag: { day: require("../../assets/tiles/m_bag_day.jpg"), night: require("../../assets/tiles/m_bag_night.jpg") },
  m_calm: { day: require("../../assets/tiles/m_calm_day.jpg"), night: require("../../assets/tiles/m_calm_night.jpg") },
  m_letters: { day: require("../../assets/tiles/m_letters_day.jpg"), night: require("../../assets/tiles/m_letters_night.jpg") },
  m_names: { day: require("../../assets/tiles/m_names_day.jpg"), night: require("../../assets/tiles/m_names_night.jpg") },
  m_practices: { day: require("../../assets/tiles/m_practices_day.jpg"), night: require("../../assets/tiles/m_practices_night.jpg") },
  morning: { day: require("../../assets/tiles/morning_day.jpg"), night: require("../../assets/tiles/morning_night.jpg") },
  mulk: { day: require("../../assets/tiles/mulk_day.jpg"), night: require("../../assets/tiles/mulk_night.jpg") },
  namaz: { day: require("../../assets/tiles/namaz_day.jpg"), night: require("../../assets/tiles/namaz_night.jpg") },
  names: { day: require("../../assets/tiles/names_day.jpg"), night: require("../../assets/tiles/names_night.jpg") },
  pray_land: { day: require("../../assets/tiles/pray_land_day.jpg"), night: require("../../assets/tiles/pray_land_night.jpg") },
  quran: { day: require("../../assets/tiles/quran_day.jpg"), night: require("../../assets/tiles/quran_night.jpg") },
  ramadan: { day: require("../../assets/tiles/ramadan_day.jpg"), night: require("../../assets/tiles/ramadan_night.jpg") },
  relief: { day: require("../../assets/tiles/relief_day.jpg"), night: require("../../assets/tiles/relief_night.jpg") },
  sleep: { day: require("../../assets/tiles/sleep_day.jpg"), night: require("../../assets/tiles/sleep_night.jpg") },
  waqiah: { day: require("../../assets/tiles/waqiah_day.jpg"), night: require("../../assets/tiles/waqiah_night.jpg") },
  wudu: { day: require("../../assets/tiles/wudu_day.jpg"), night: require("../../assets/tiles/wudu_night.jpg") },
  zakat: { day: require("../../assets/tiles/zakat_day.jpg"), night: require("../../assets/tiles/zakat_night.jpg") },
  sehri: { night: require("../../assets/tiles/sehri.jpg") },
  s_eat: { day: require("../../assets/tiles/s_eat.jpg") },
  s_dawat: { day: require("../../assets/tiles/s_dawat.jpg") },
  s_toilet: { day: require("../../assets/tiles/s_toilet.jpg") },
  s_clothes: { day: require("../../assets/tiles/s_clothes.jpg") },
  s_travel: { day: require("../../assets/tiles/s_travel.jpg") },
  s_sneeze: { day: require("../../assets/tiles/s_sneeze.jpg") },
  s_salam: { day: require("../../assets/tiles/s_salam.jpg") },
  s_masjid: { day: require("../../assets/tiles/s_masjid.jpg") },
  iftar: { day: require("../../assets/tiles/iftar.jpg") },
};
// The Ramadan and Eid cards on Home, by day and at night.
export const CARD_PHOTO = {
  ramadan: { day: require("../../assets/tiles/card_ramadan_day.jpg"), night: require("../../assets/tiles/card_ramadan_night.jpg") },
  eid: { day: require("../../assets/tiles/card_eid_day.jpg"), night: require("../../assets/tiles/card_eid_night.jpg") },
};

// The Tasbeeh sounds, each with its own picture.
export const SOUND_PHOTO = {
  misbaha: require("../../assets/tiles/snd_misbaha.jpg"),
  wood: require("../../assets/tiles/snd_wood.jpg"),
  stone: require("../../assets/tiles/snd_stone.jpg"),
  water: require("../../assets/tiles/snd_water.jpg"),
  bead: require("../../assets/tiles/snd_bead.jpg"),
  soft: require("../../assets/tiles/snd_soft.jpg"),
  steel: require("../../assets/tiles/snd_steel.jpg"),
  crystal: require("../../assets/tiles/snd_crystal.jpg"),
};
// The picture for a tile at this time of day; one that has only a day or a
// night picture uses it all the time.
export function tilePhoto(key, night = false) {
  const t = TILE[key];
  if (!t) return null;
  return (night ? t.night || t.day : t.day || t.night) || null;
}

// What a phone keeps ready (src/held.js): the headers of the tabs and the tiles of Duas and Mothers.
export const heldHeaders = (night) => [quranHeader(night), duasHeader(night), motherHeader(night), prayerHeader(night)];
export const heldTiles = (night) => ["morning", "evening", "sleep", "wudu", "names", "kids", "family", "relief", "namaz", "ramadan", "zakat", "quran", "m_dua", "m_week", "m_practices", "m_names", "m_letters", "m_calm", "m_bag", "m_after"].map((k) => tilePhoto(k, night));

// Every picture of the app for one time of day, headers first: the list the web
// preview fetches ahead (src/warm.js), so a tab never opens before its photos.
export function photosFor(night = false) {
  const other = new Set(night ? ["day", "quranDay", "duasDay", "motherDay", "weekDay", "prayerDay"] : ["night", "quranNight", "duasNight", "motherNight", "weekNight", "prayerNight"]);
  return [...new Set([
    ...Object.keys(H).filter((k) => !other.has(k) && !/^(ram|eid|friday)/.test(k)).map((k) => H[k]),
    ...Object.keys(TILE).map((k) => tilePhoto(k, night)),
    THEME_PHOTO.day, THEME_PHOTO.night,
    ...Object.values(SOUND_PHOTO),
  ])];
}
