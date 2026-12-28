// A tap on a home screen widget opens the app with an address such as
// zahra://open/quran. Only these places exist; anything else opens the app as usual.
import { Linking, Platform } from "react-native";
import { StackActions, createNavigationContainerRef } from "@react-navigation/native";

export const navRef = createNavigationContainerRef();

const PLACES = {
  home: [["Main", { screen: "Home" }]], // the ayah of the day, from its notification
  prayer: [["Prayer"]],
  quran: [["Main", { screen: "Quran" }], ["Mushaf", {}]], // no page given: where the reading stands
  mothers: [["Main", { screen: "Mothers" }]],
};
export function placeOf(url) {
  const m = /^zahra:\/\/open\/([a-z]+)$/.exec(typeof url === "string" ? url : "");
  return m && Object.prototype.hasOwnProperty.call(PLACES, m[1]) ? m[1] : null;
}

// Back to the tabs first, so that going back never leads through what was open before.
export function openPlace(place) {
  if (!place || !navRef.isReady()) return false;
  const [first, ...rest] = PLACES[place];
  if (first[0] === "Main") navRef.dispatch(StackActions.popTo("Main", first[1]));
  else {
    navRef.dispatch(StackActions.popToTop());
    rest.unshift(first);
  }
  for (const [name, params] of rest) navRef.navigate(name, params);
  return true;
}

// Called once the screens are up. The address that started the app comes first.
export function watchWidgetTaps() {
  if (Platform.OS === "web") return () => {};
  Linking.getInitialURL().then((url) => openPlace(placeOf(url))).catch(() => {});
  const sub = Linking.addEventListener("url", ({ url }) => openPlace(placeOf(url)));
  return () => sub.remove();
}
