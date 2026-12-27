// What is ready but waits for the next release: the heart, the rose garden and the weather
// (waterfall, rain, snow, and the "Auto" that goes through them) of the Tasbeeh.
// Until then the picker shows them as "Coming soon": a tap plays a short demo (SceneDemo.js)
// and nobody can choose them. To let them in,
// build with EXPO_PUBLIC_NEXT=1; nothing else has to change.
export const NEXT_ON = process.env.EXPO_PUBLIC_NEXT === "1";
export const NEXT_BEADS = ["neelam", "rosegold", "oud"];
export const NEXT_SCENES = ["weather", "falls", "rainfall", "snowfall", "heart", "rose"];
