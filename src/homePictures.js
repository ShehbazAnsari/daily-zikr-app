import { beadById, PHOTO_SCENES, photoSceneId } from "./data/beads";
import { homeHeader, tilePhoto } from "./data/photos";
import { homeSurahNow } from "./homeTiles";

// The two pictures of Home's Duas tile.
export const DUA_DAY = require("../assets/scenes/dua_day.jpg");
export const DUA_NIGHT = require("../assets/scenes/dua_night.jpg");

// Every picture Home shows at this moment: they come before all others, and
// in the browser the start screen waits for them.
export function homePictures(state, night, now = new Date()) {
  const bead = beadById(state.tasbeeh.bead, night);
  const surah = homeSurahNow(state, now);
  return [
    homeHeader(now, night, state.hijriOffset),
    tilePhoto("qcont", night),
    tilePhoto(["kahf", "waqiah", "mulk"].includes(surah) ? surah : "quran", night),
    tilePhoto("namaz_rug", night),
    PHOTO_SCENES[photoSceneId(bead.id, night)].photo,
    bead.bead,
    bead.tassel,
    night ? DUA_NIGHT : DUA_DAY,
  ];
}
