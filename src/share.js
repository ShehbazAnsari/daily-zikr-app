// Sharing on the web: text only.
import { Share } from "react-native";

export async function shareCard(_ref, text) {
  try {
    await Share.share({ message: text });
    return true;
  } catch {
    return false;
  }
}
