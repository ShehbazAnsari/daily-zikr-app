// How things arrive on a screen: one quick, soft rise for the whole app. Parts
// further down follow a moment later, but the last is in place in under a
// third of a second, so nothing keeps a finger waiting.
import { Easing, FadeIn, FadeInDown } from "react-native-reanimated";

const OUT = Easing.out(Easing.cubic);
export const STEP = 18; // ms between one part and the next
export const RISE = 200;
export const rise = (i = 0) => FadeInDown.delay(Math.min(i, 5) * STEP).duration(RISE).easing(OUT);
export const appear = (ms = 180) => FadeIn.duration(ms);
