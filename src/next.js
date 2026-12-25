// What is ready but waits for the next release: the heart and the rose garden of the Tasbeeh.
// Until then the picker shows them as "Coming soon" and nobody can choose them. To let them in,
// build with EXPO_PUBLIC_NEXT=1; nothing else has to change.
export const NEXT_ON = process.env.EXPO_PUBLIC_NEXT === "1";
export const NEXT_SCENES = ["heart", "rose"];
