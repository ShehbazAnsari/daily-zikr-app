// Dragging a page puts the keyboard away, on a phone. The browser cannot tell a
// finger's drag from a page that moves by itself (the search field going to the top,
// or the browser showing a field above the keyboard): there it stays open.
import { Platform } from "react-native";

export const DISMISS = Platform.OS === "web" ? "none" : "on-drag";
