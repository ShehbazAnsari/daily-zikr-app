// Share a card as a picture (falls back to text if that is not possible).
import { Share } from "react-native";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";

// opts.size: export a square card at this many pixels (sharp on any phone).
export async function shareCard(ref, text, opts = {}) {
  try {
    if (ref && ref.current && (await Sharing.isAvailableAsync())) {
      const size = opts.size ? { width: opts.size, height: opts.size } : {};
      const uri = await captureRef(ref, { format: "png", quality: 1, result: "tmpfile", ...size });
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
