import fs from "fs";
import { AUTO_BEADS, BEAD_FAMILY, BEAD_STYLES, PHOTO_SCENES, beadById, photoSceneId, sceneById } from "../src/data/beads";

const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, "utf8");

describe("real scenes that follow the stone and the time of day (round 17)", () => {
  it("every stone has a colour family with a day and a night photo", () => {
    BEAD_STYLES.forEach((b) => {
      const fam = BEAD_FAMILY[b.id];
      expect(fam).toBeTruthy();
      ["day", "night"].forEach((n) => {
        expect(PHOTO_SCENES[`${fam}_${n}`]).toBeTruthy();
        expect(fs.existsSync(`${__dirname}/../assets/scenes/${fam}_${n}.jpg`)).toBe(true);
      });
    });
  });
  it("the Auto stone is Pearl by day and Amber by night", () => {
    expect(beadById("auto", false).id).toBe(AUTO_BEADS.day);
    expect(beadById("auto", true).id).toBe(AUTO_BEADS.night);
    expect(beadById("ruby", true).id).toBe("ruby");
  });
  it("the Your beads scene switches photo with day and night, and keeps light words at the bottom", () => {
    const d = sceneById("beads", undefined, { bead: "jade", night: false });
    const n = sceneById("beads", undefined, { bead: "jade", night: true });
    expect(d.id).toBe("green_day");
    expect(n.id).toBe("green_night");
    expect(d.photo).toBeTruthy();
    expect(n.topDark).toBe(true);
    expect(d.lowDark).toBe(true);
    expect(photoSceneId("murano", true)).toBe("violet_night");
  });
  it("Tasbeeh picks the stone and scene by the app's day/night look", () => {
    const s = read("src/screens/TasbeehScreen.js");
    expect(s).toContain("beadById(tb.bead, night)");
    expect(s).toContain("sceneById(tb.scene, undefined, { bead: bead.id, night })");
    expect(read("src/components/TasbeehSky.js")).toContain("PhotoScene");
  });
  it("the goal ring and the tap ripple wear the stone's colours, never the old gold", () => {
    const s = read("src/screens/TasbeehScreen.js");
    expect(s).not.toContain('stopColor="#FFE9A8"');
    expect(s).toContain("stopColor={scene.next ? gold.bright : bead.glow}");
    expect(read("src/components/GemButton.js")).toContain("stopColor={bead.glow}");
    expect(s).toContain("color={bead.glow} edge={bead.top}");
    expect(s).toContain("id={`rip-${id}`}");
  });
  it("Home: the Tasbeeh tile shows a round mala on the stone's scene, Duas shows a real arch picture", () => {
    const h = read("src/screens/HomeScreen.js");
    expect(h).toContain("beadById(tb.bead, night)");
    expect(h).toContain("photo={tbPhoto}");
    expect(h).toContain("PhotoTileArt photo={night ? DUA_NIGHT : DUA_DAY}");
    expect(fs.existsSync(`${__dirname}/../assets/scenes/dua_day.jpg`)).toBe(true);
    expect(read("src/components/BeadTileArt.js")).toContain("rotate: \"180deg\"");
  });
});
