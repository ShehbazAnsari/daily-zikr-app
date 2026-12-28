// The box the five tab pages lie in, and whether a page lifted in it really comes to the front.
import { Platform, View } from "react-native";

const own = Platform.OS === "android" && require("expo").requireOptionalNativeModule("TabStage");
export const Stage = own ? require("expo").requireNativeView("TabStage") : View;
export const lifts = Platform.OS !== "android" || !!own;
