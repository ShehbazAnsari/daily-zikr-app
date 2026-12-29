// Which pages are made ready behind the tabs (see components/Ready.js): exactly those that a tile
// opens, those of the tab in front first. The parameters are the ones the tile itself passes on.
import { ADHKAR } from "./data/adhkar";
import { MOTHER_IDS } from "./data/surahs";
import { homeSurahNow, isFriday } from "./homeTiles";

// A page is known by its name and what it was opened with.
export const idOf = (params) => JSON.stringify(params || {});

const SETS = ["morning", "evening", "sleep", "kids", "family", "relief"].filter((k) => ADHKAR[k]);
const TOOL_KEYS = ["practices", "calm", "letters", "names", "bag", "after"];

// `lean`: an old Android phone has little memory, so there the pages of Duas or those of Mothers
// are kept, whichever was opened last, never both. `has` says whether a page is there already.
export function pagesFor(tab, { state, now }, lean = false, has = () => false) {
  const home = [["Reader", { surah: homeSurahNow(state, now) }], ["Prayer"], ["Settings"]];
  if (isFriday(now)) home.push(["Adhkar", { set: "friday" }]);
  const duas = [...SETS.map((set) => ["Adhkar", { set }]), ["Sunnah"], ["Names"], ["NamazGuide"], ["Ramadan"], ["Zakat"], ["Deeds"]];
  const mothers = [...TOOL_KEYS.map((tool) => ["MotherTool", { tool }]), ...MOTHER_IDS.map((surah) => ["Reader", { surah }])];
  if (lean) {
    const m = tab === "Mothers" || (tab !== "Duas" && has("MotherTool"));
    return tab === "Home" ? [...home, ...(m ? mothers : duas)] : [...(m ? mothers : duas), ...home];
  }
  if (tab === "Duas") return [...duas, ...home, ...mothers];
  if (tab === "Mothers") return [...mothers, ...home, ...duas];
  return [...home, ...duas, ...mothers];
}
