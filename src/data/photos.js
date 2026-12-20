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
export const quranHeader = (night) => (night ? H.quranNight : H.quranDay);
export const duasHeader = (night) => (night ? H.duasNight : H.duasDay);

export const TILE = {
  wudu: { day: require("../../assets/tiles/wudu_day.jpg"), night: require("../../assets/tiles/wudu_night.jpg") },
  names: { day: require("../../assets/tiles/names_day.jpg"), night: require("../../assets/tiles/names_night.jpg") },
  kids: { day: require("../../assets/tiles/kids_day.jpg"), night: require("../../assets/tiles/kids_night.jpg") },
  family: { day: require("../../assets/tiles/family_day.jpg"), night: require("../../assets/tiles/family_night.jpg") },
  relief: { day: require("../../assets/tiles/relief_day.jpg"), night: require("../../assets/tiles/relief_night.jpg") },
  namaz: { day: require("../../assets/tiles/namaz_day.jpg"), night: require("../../assets/tiles/namaz_night.jpg") },
  zakat: { day: require("../../assets/tiles/zakat_day.jpg"), night: require("../../assets/tiles/zakat_night.jpg") },
  morning: { day: require("../../assets/tiles/morning_day.jpg") },
  evening: { night: require("../../assets/tiles/evening_night.jpg") },
  sleep: { night: require("../../assets/tiles/sleep.jpg") },
  ramadan: { night: require("../../assets/tiles/ramadan.jpg") },
  quran: { day: require("../../assets/tiles/quran.jpg") },
  mulk: { night: require("../../assets/tiles/mulk.jpg") },
  waqiah: { night: require("../../assets/tiles/waqiah.jpg") },
  kahf: { day: require("../../assets/tiles/kahf.jpg") },
  sehri: { night: require("../../assets/tiles/sehri.jpg") },
  iftar: { day: require("../../assets/tiles/iftar.jpg") },
  m_practices: { day: require("../../assets/tiles/m_practices_day.jpg"), night: require("../../assets/tiles/m_practices_night.jpg") },
  m_calm: { day: require("../../assets/tiles/m_calm_day.jpg"), night: require("../../assets/tiles/m_calm_night.jpg") },
  m_letters: { day: require("../../assets/tiles/m_letters_day.jpg"), night: require("../../assets/tiles/m_letters_night.jpg") },
  m_names: { day: require("../../assets/tiles/m_names_day.jpg"), night: require("../../assets/tiles/m_names_night.jpg") },
  m_bag: { day: require("../../assets/tiles/m_bag_day.jpg"), night: require("../../assets/tiles/m_bag_night.jpg") },
  m_after: { day: require("../../assets/tiles/m_after_day.jpg"), night: require("../../assets/tiles/m_after_night.jpg") },
};
// The picture for a tile at this time of day; one that has only a day or a
// night picture uses it all the time.
export function tilePhoto(key, night = false) {
  const t = TILE[key];
  if (!t) return null;
  return (night ? t.night || t.day : t.day || t.night) || null;
}
