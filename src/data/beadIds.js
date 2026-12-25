// The ids of the Tasbeeh bead styles and scenes, without their pictures, so
// the saved-data checks can use them. The pictures are in beads.js.
export const BEAD_IDS = ["auto", "amber", "aqeeq", "jade", "feroza", "olivewood", "diamond", "marble", "pearl", "ruby", "topaz", "crystal", "murano"];
import { NEXT_ON, NEXT_SCENES } from "../next";
export const SCENE_IDS = ["weather", "beads", "falls", "rainfall", "snowfall", "auto", "fajr", "dhuhr", "asr", "maghrib", "isha", "garden", "rain", "desert", "lanterns", "fireflies", ...(NEXT_ON ? NEXT_SCENES : [])];
export const DEFAULT_BEAD = "auto";
export const DEFAULT_SCENE = "weather";
