// Share a card as a picture (falls back to text if that is not possible).
import { Share } from "react-native";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";

export async function shareCard(ref, text) {
  try {
    if (ref && ref.current && (await Sharing.isAvailableAsync())) {
      const uri = await captureRef(ref, { format: "png", quality: 1, result: "tmpfile" });
      await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: "Share", UTI: "public.png" });
      return true;
    }
  } catch {
    // fall through to text
  }
  try {
    await Share.share({ message: text });
    return true;
  } catch {
    return false;
  }
}
