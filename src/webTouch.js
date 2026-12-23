// Only for the browser preview. A browser treats a long or quick double press as
// "select this word" or "zoom in"; the app on a phone never does. Switch both off,
// except where the user really types.
import { Platform } from "react-native";

export const WEB_TOUCH_CSS = `
*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
input,textarea,[contenteditable=true]{-webkit-user-select:text;user-select:text}
html{touch-action:manipulation}`;

if (Platform.OS === "web" && typeof document !== "undefined" && !document.getElementById("zahra-touch")) {
  const el = document.createElement("style");
  el.id = "zahra-touch";
  el.textContent = WEB_TOUCH_CSS;
  document.head.appendChild(el);
}
