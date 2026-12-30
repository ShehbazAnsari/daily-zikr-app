// Which pages are made ready behind the tabs (see components/Ready.js): exactly those that a tile
// opens, those of the tab in front first. The parameters are the ones the tile itself passes on.
import { ADHKAR } from "./data/adhkar";
import { MOTHER_IDS } from "./data/surahs";
import { duasOrder, duasPeriod, homeSurahNow, isFriday } from "./homeTiles";
import { ramadanPhase } from "./ramadan";

// A page is known by its name and what it was opened with.
export const idOf = (params) => JSON.stringify(params || {});

const SETS = ["morning", "evening", "sleep", "kids", "family", "relief"].filter((k) => ADHKAR[k]);
const TOOL_KEYS = ["practices", "calm", "letters", "names", "bag", "after"];

// `lean`, for Android: what waits unseen weighs on everything else there, and on a middling
// phone it was felt on every page. So only the few pages that are opened most wait: three of
// Home and four of Duas or of Mothers, whichever was opened last. Any other comes up at the
// tap in its own colours with its content right behind. `has`: whether a page is there already.
export const FEW = 4;
const PAGES = { sunnah: ["Sunnah"], names: ["Names"], namaz: ["NamazGuide"], ramadan: ["Ramadan"], zakat: ["Zakat"] };
// The tiles that stand first in Duas at this hour (Ramadan's own only when it opens).
function firstOfDuas(state, now) {
  const season = ramadanPhase(now, state.hijriOffset).phase !== "none";
  return duasOrder(duasPeriod(state, now), season).filter((k) => season || k !== "ramadan").slice(0, FEW - 1).map((k) => PAGES[k] || ["Adhkar", { set: k }]);
}
export function pagesFor(tab, { state, now }, lean = false, has = () => false) {
  const home = [["Reader", { surah: homeSurahNow(state, now) }], ["Prayer"], ["Settings"]];
  if (isFriday(now)) home.push(["Adhkar", { set: "friday" }]);
  const duas = [...SETS.map((set) => ["Adhkar", { set }]), ["Sunnah"], ["Names"], ["NamazGuide"], ["Ramadan"], ["Zakat"], ["Deeds"]];
  const mothers = [...TOOL_KEYS.map((tool) => ["MotherTool", { tool }]), ...MOTHER_IDS.map((surah) => ["Reader", { surah }])];
  if (lean) {
    const m = tab === "Mothers" || (tab !== "Duas" && has("MotherTool"));
    const few = m ? mothers.slice(0, FEW) : [...firstOfDuas(state, now), ["Deeds"]];
    return tab === "Home" ? [...home, ...few] : [...few, ...home];
  }
  if (tab === "Duas") return [...duas, ...home, ...mothers];
  if (tab === "Mothers") return [...mothers, ...home, ...duas];
  return [...home, ...duas, ...mothers];
}
