// The bead styles and background scenes for the Tasbeeh tab. Every stone has
// its own tassel (thread colour, metal, length and knot stone change, not only
// the colour), and its own tap-button colours.
//
// Tassel pictures are drawn with the threads up and the imam bead at the
// bottom; imam is the imam bead's centre in the picture, in pixels, and the
// imam bead is IMAM_PX across.
export const IMAM_PX = 95;
import { FIXED } from "../weather";
import { NEXT_BEADS, NEXT_ON, NEXT_SCENES } from "../next";
export { BEAD_IDS, SCENE_IDS, DEFAULT_BEAD, DEFAULT_SCENE } from "./beadIds";

const B = (id, name, bead, tassel, w, h, ix, iy, tone) => ({ id, name, bead, tassel, size: [w, h], imam: [ix, iy], ...tone });

// top / bottom: the tap button's gradient; ink: the words on it; glow: its ring of light.
const ALL_BEADS = [
  B("amber", "Amber", require("../../assets/beads/b_amber.webp"), require("../../assets/beads/t_amber.webp"), 230, 394, 114.7, 348.0,
    { top: "#E9A23B", bottom: "#8E4E0E", ink: "#FFF4DC", glow: "#F3C46B" }),
  B("aqeeq", "Aqeeq", require("../../assets/beads/b_aqeeq.webp"), require("../../assets/beads/t_aqeeq.webp"), 230, 448, 114.7, 401.3,
    { top: "#C9472F", bottom: "#62160E", ink: "#FFEDE3", glow: "#EE8A6E" }),
  B("jade", "Jade", require("../../assets/beads/b_jade.webp"), require("../../assets/beads/t_jade.webp"), 253, 361, 126.7, 314.7,
    { top: "#5E9C72", bottom: "#1F4A34", ink: "#EEF8EF", glow: "#9FD3AE" }),
  B("feroza", "Feroza", require("../../assets/beads/b_feroza.webp"), require("../../assets/beads/t_feroza.webp"), 230, 448, 114.7, 401.3,
    { top: "#3FB3AE", bottom: "#135C61", ink: "#EAFBFA", glow: "#8FE0DA" }),
  B("olivewood", "Olive wood", require("../../assets/beads/b_olivewood.webp"), require("../../assets/beads/t_olivewood.webp"), 253, 361, 126.7, 314.7,
    { top: "#AD7F51", bottom: "#563820", ink: "#FFF2E2", glow: "#D9B07F" }),
  B("diamond", "Diamond", require("../../assets/beads/b_diamond.webp"), require("../../assets/beads/t_diamond.webp"), 230, 414, 114.7, 368.0,
    { top: "#F4F7FB", bottom: "#8E9BB0", ink: "#1C2556", glow: "#FFFFFF" }),
  B("marble", "Marble", require("../../assets/beads/b_marble.webp"), require("../../assets/beads/t_marble.webp"), 253, 361, 126.7, 314.7,
    { top: "#E6E3DD", bottom: "#86817A", ink: "#1C2556", glow: "#F4F1EA" }),
  B("pearl", "Pearl", require("../../assets/beads/b_pearl.webp"), require("../../assets/beads/t_pearl.webp"), 230, 394, 114.7, 348.0,
    { top: "#FBF6EC", bottom: "#B7A88C", ink: "#1C2556", glow: "#FFF8E8" }),
  B("ruby", "Ruby", require("../../assets/beads/b_ruby.webp"), require("../../assets/beads/t_ruby.webp"), 230, 414, 114.7, 368.0,
    { top: "#D2244A", bottom: "#640820", ink: "#FFE9EE", glow: "#F27B96" }),
  B("topaz", "Topaz", require("../../assets/beads/b_topaz.webp"), require("../../assets/beads/t_topaz.webp"), 230, 448, 114.7, 401.3,
    { top: "#F2B946", bottom: "#9E5E14", ink: "#2A1A05", glow: "#FFD883" }),
  B("crystal", "Crystal", require("../../assets/beads/b_crystal.webp"), require("../../assets/beads/t_crystal.webp"), 230, 394, 114.7, 348.0,
    { top: "#E4F1FA", bottom: "#7F9FBA", ink: "#1C2556", glow: "#F2FAFF" }),
  B("murano", "Murano glass", require("../../assets/beads/b_murano.webp"), require("../../assets/beads/t_murano.webp"), 253, 361, 126.7, 314.7,
    { top: "#4C78D6", bottom: "#6A237E", ink: "#F6EEFF", glow: "#B79AF0" }),
  // the next release's (design/beads)
  B("neelam", "Neelam", require("../../assets/beads/b_neelam.webp"), require("../../assets/beads/t_neelam.webp"), 230, 414, 114.7, 368.0,
    { top: "#2F63C9", bottom: "#0B1F63", ink: "#EAF1FF", glow: "#8FB4FF" }),
  B("rosegold", "Rose gold", require("../../assets/beads/b_rosegold.webp"), require("../../assets/beads/t_rosegold.webp"), 230, 414, 114.7, 368.0,
    { top: "#F0B09A", bottom: "#A65A49", ink: "#3A1410", glow: "#FFD2C2" }),
  B("oud", "Oud", require("../../assets/beads/b_oud.webp"), require("../../assets/beads/t_oud.webp"), 253, 361, 126.7, 314.7,
    { top: "#6B4226", bottom: "#24120A", ink: "#FBE9CF", glow: "#D9A860" }),
];
export const BEAD_STYLES = ALL_BEADS.filter((b) => NEXT_ON || !NEXT_BEADS.includes(b.id));
// Shown in the picker as "Coming soon" until then.
export const SOON_BEADS = NEXT_ON ? [] : ALL_BEADS.filter((b) => NEXT_BEADS.includes(b.id));

// "auto" follows the day: Pearl by day, Amber by night.
export const AUTO_BEADS = { day: "pearl", night: "amber" };
const findBead = (id) => BEAD_STYLES.find((b) => b.id === id) || BEAD_STYLES[0];
export const beadById = (id, night = false) => findBead(id === "auto" ? AUTO_BEADS[night ? "night" : "day"] : id);

// Every stone belongs to a family of colours, and each family has a real,
// calm scene for the day and one for the night ("Your beads" scene).
export const BEAD_FAMILY = {
  amber: "warm", topaz: "gold", olivewood: "wood", oud: "wood",
  aqeeq: "red", ruby: "red",
  jade: "green", feroza: "blue", neelam: "blue", rosegold: "rose",
  diamond: "white", marble: "white", pearl: "white", crystal: "white",
  murano: "violet",
};
export const PHOTO_SCENES = {
  warm_day: { photo: require("../../assets/scenes/warm_day.jpg"), tile: ["#F2D3A2", "#B9814A"], topDark: false },
  warm_night: { photo: require("../../assets/scenes/warm_night.jpg"), tile: ["#141836", "#5A4128"], topDark: true },
  red_day: { photo: require("../../assets/scenes/red_day.jpg"), tile: ["#F0C9C0", "#6E4A3F"], topDark: false },
  red_night: { photo: require("../../assets/scenes/red_night.jpg"), tile: ["#1E0F22", "#4A1E1E"], topDark: true },
  green_day: { photo: require("../../assets/scenes/green_day.jpg"), tile: ["#D7EBE2", "#2E5747"], topDark: false },
  green_night: { photo: require("../../assets/scenes/green_night.jpg"), tile: ["#0B2A2E", "#14302C"], topDark: true },
  white_day: { photo: require("../../assets/scenes/white_day.jpg"), tile: ["#CFE0F0", "#B9BCC2"], topDark: false },
  white_night: { photo: require("../../assets/scenes/white_night.jpg"), tile: ["#0C1636", "#1E2A44"], topDark: true },
  violet_day: { photo: require("../../assets/scenes/violet_day.jpg"), tile: ["#B9AEE6", "#3E3570"], topDark: false },
  violet_night: { photo: require("../../assets/scenes/violet_night.jpg"), tile: ["#1A1650", "#1A1D3C"], topDark: true },
  blue_day: { photo: require("../../assets/scenes/blue_day.jpg"), tile: ["#A9CBEE", "#3D8792"], topDark: false },
  blue_night: { photo: require("../../assets/scenes/blue_night.jpg"), tile: ["#0A1A40", "#0B1C33"], topDark: true },
  rose_day: { photo: require("../../assets/scenes/rose_day.jpg"), tile: ["#F3D3DC", "#B98A97"], topDark: false },
  rose_night: { photo: require("../../assets/scenes/rose_night.jpg"), tile: ["#3A2350", "#2A1626"], topDark: true },
  wood_day: { photo: require("../../assets/scenes/wood_day.jpg"), tile: ["#3A2012", "#5A2E17"], topDark: true },
  wood_night: { photo: require("../../assets/scenes/wood_night.jpg"), tile: ["#160C07", "#2B170C"], topDark: true },
  gold_day: { photo: require("../../assets/scenes/gold_day.jpg"), tile: ["#F4DDB4", "#8E8A7E"], topDark: false },
  gold_night: { photo: require("../../assets/scenes/gold_night.jpg"), tile: ["#101B30", "#0D1A2A"], topDark: true },
};
// The real scene for a stone at this time of day.
export function photoSceneId(beadId, night) {
  return `${BEAD_FAMILY[beadId] || "warm"}_${night ? "night" : "day"}`;
}

// Background scenes, in the order of the picker. "auto" follows the time of
// day. Every scene is our own drawing (see sceneArt.js). topDark / lowDark:
// the sky behind the top bars / the bottom buttons is dark, so text there is
// light. tile: the colours of its button in the picker.
const ALL_SCENES = [
  // the stone's own scene under a clear sky; rain, snow and birds pass by themselves (weather.js)
  { id: "weather", name: "Auto", sub: "Weather changes", tile: ["#9FB9D6", "#33465F"] },
  { id: "beads", name: NEXT_ON ? "Your beads" : "Auto", sub: "Day & night", tile: ["#F2D3A2", "#141836"] },
  { id: "falls", name: "Waterfall", sub: "Clear sky", tile: ["#BFD3E6", "#2E5747"] },
  { id: "rainfall", name: "Rainfall", sub: "Waterfall", tile: ["#6F7F92", "#24333A"] },
  { id: "snowfall", name: "Snowfall", sub: "Snow valley", tile: ["#C9D6E6", "#8CA0BC"] },
  { id: "heart", next: "heart", name: "Heart and cloud", sub: "Day & night", tile: ["#BCD3E8", "#E2C79E"] },
  { id: "rose", next: "rose", name: "Rose and rain", sub: "Day & night", tile: ["#DCE6EC", "#2E5B2B"] },
  // the real scenes of the stones, for any stone; each has its day and its night
  { id: "p_white", family: "white", name: "White masjid", sub: "Day & night", tile: ["#CFE0F0", "#0C1636"] },
  { id: "p_violet", family: "violet", name: "Lake masjid", sub: "Day & night", tile: ["#B9AEE6", "#1A1650"] },
  { id: "p_green", family: "green", name: "Green courtyard", sub: "Day & night", tile: ["#D7EBE2", "#0B2A2E"] },
  { id: "p_red", family: "red", name: "Red courtyard", sub: "Day & night", tile: ["#F0C9C0", "#1E0F22"] },
  { id: "p_warm", family: "warm", name: "Sand dunes", sub: "Day & night", tile: ["#F2D3A2", "#141836"] },
  { id: "p_blue", family: "blue", name: "Blue domes", sub: "Day & night", tile: ["#A9CBEE", "#0A1A40"] },
  { id: "p_rose", family: "rose", name: "Blossom garden", sub: "Day & night", tile: ["#F3D3DC", "#3A2350"] },
  { id: "p_wood", family: "wood", name: "Wooden hall", sub: "Day & night", tile: ["#5A2E17", "#160C07"] },
  { id: "p_gold", family: "gold", name: "Golden lake", sub: "Day & night", tile: ["#F4DDB4", "#101B30"] },
  // Dhuhr, Asr and Isha looked too much like the others: kept for whoever chose one, no longer offered.
  { id: "auto", hidden: true, name: "Auto", sub: "By time", tile: ["#1F2350", "#C2557A", "#F3C47C"] },
  { id: "fajr", name: "Fajr", sub: "Dawn", tile: ["#4A4986", "#EFB6A4"], topDark: true, lowDark: false },
  { id: "dhuhr", hidden: true, name: "Dhuhr", sub: "Noon", tile: ["#76B4E0", "#FFF8EA"], topDark: false, lowDark: false },
  { id: "asr", hidden: true, name: "Asr", sub: "Afternoon", tile: ["#E7A257", "#FDEFD2"], topDark: false, lowDark: false },
  { id: "maghrib", name: "Maghrib", sub: "Sunset", tile: ["#673266", "#F08A5D"], topDark: true, lowDark: true },
  { id: "isha", hidden: true, name: "Isha", sub: "Night", tile: ["#0A1131", "#22306A"], topDark: true, lowDark: true },
  { id: "garden", name: "Garden", sub: "Fountain", tile: ["#A9D9D2", "#FFF6E2"], topDark: false, lowDark: false },
  { id: "rain", name: "Rain", sub: "Gentle", tile: ["#9FB1C3", "#DCE3E8"], topDark: false, lowDark: false },
  { id: "desert", name: "Desert", sub: "Caravan", tile: ["#F1B774", "#FBE6C0"], topDark: false, lowDark: false },
  { id: "lanterns", name: "Lanterns", sub: "Ramadan", tile: ["#170D36", "#55306E"], topDark: true, lowDark: true },
  { id: "fireflies", name: "Fireflies", sub: "Night", tile: ["#04121F", "#12434A"], topDark: true, lowDark: true },
];
// What can be chosen now, and what the picker shows as "Coming soon" until the next release.
export const SCENES = ALL_SCENES.filter((s) => NEXT_ON || !NEXT_SCENES.includes(s.id));
export const SOON = NEXT_ON ? [] : ["heart", "rose", "falls", "rainfall", "snowfall"].map((id) => ALL_SCENES.find((s) => s.id === id));
export const NEXT_PICS = { heart: require("../../assets/tiles/next_heart.jpg"), rose: require("../../assets/tiles/next_rose.jpg") };

// Auto: the scene of the prayer time we are in, by the clock.
export function autoScene(date = new Date()) {
  const m = date.getHours() * 60 + date.getMinutes();
  if (m >= 4 * 60 && m < 7 * 60) return "fajr";
  if (m >= 7 * 60 && m < 15 * 60) return "dhuhr";
  if (m >= 15 * 60 && m < 17 * 60 + 30) return "asr";
  if (m >= 17 * 60 + 30 && m < 19 * 60 + 30) return "maghrib";
  return "isha";
}

// look: { bead, night } for the "Your beads" scene: the stone's family and
// the time of day pick a real photo; the bottom always sits on a soft dark
// shade, so the buttons there wear light words.
export const sceneById = (id, date, look) => {
  const own = SCENES.find((s) => s.id === id && s.family); // a real scene chosen by itself
  if (own || id === "weather" || id === "auto" || !id || FIXED[id]) {
    const night = !!(look && look.night);
    const pid = own ? `${own.family}_${night ? "night" : "day"}` : photoSceneId(look && look.bead, night);
    return { id: pid, name: "Your beads", sub: "Day & night", photo: PHOTO_SCENES[pid].photo, tile: PHOTO_SCENES[pid].tile, topDark: PHOTO_SCENES[pid].topDark, lowDark: true, night, indoor: pid.startsWith("wood"), weather: own ? "beads" : FIXED[id] ? id : NEXT_ON ? "auto" : "beads" };
  }
  const next = SCENES.find((s) => s.id === id && s.next);
  if (next) {
    const night = !!(look && look.night);
    return { ...next, night, topDark: night, lowDark: night || id === "rose", tile: night ? ["#15143A", "#2B1320"] : next.tile };
  }
  const real = id === "auto" ? autoScene(date) : id;
  return SCENES.find((s) => s.id === real) || SCENES.find((s) => s.id === "isha");
};
