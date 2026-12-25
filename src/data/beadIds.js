// The ids of the Tasbeeh bead styles and scenes, without their pictures, so
// the saved-data checks can use them. The pictures are in beads.js.
export const BEAD_IDS = ["auto", "amber", "aqeeq", "jade", "feroza", "olivewood", "diamond", "marble", "pearl", "ruby", "topaz", "crystal", "murano"];
import { NEXT_ON, NEXT_SCENES } from "../next";
export const SCENE_IDS = ["weather", "beads", "falls", "rainfall", "snowfall", "heart", "rose", "p_white", "p_violet", "p_green", "p_red", "p_warm", "auto", "fajr", "dhuhr", "asr", "maghrib", "isha", "garden", "rain", "desert", "lanterns", "fireflies"]
  .filter((id) => NEXT_ON || !NEXT_SCENES.includes(id));
export const DEFAULT_BEAD = "auto";
export const DEFAULT_SCENE = NEXT_ON ? "weather" : "beads";
