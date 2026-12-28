// One picture in a colour of our choosing. A phone colours it while drawing, at no cost.
// A browser would run a filter over the picture again for every frame of anything that
// moves around it: with the flowers behind a whole page, every change of tab stuttered.
// There the picture is coloured once, kept, and is from then on a plain picture.
import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import { Image } from "expo-image";
import { uriOf } from "../uri";

const WEB = Platform.OS === "web" && typeof document !== "undefined";
const done = new Map(); // "picture|colour" -> its address, or the promise of it

export function paint(uri, color) {
  const key = `${uri}|${color}`;
  if (!done.has(key)) {
    const img = new window.Image();
    img.src = uri;
    done.set(key, img.decode().then(() => new Promise((res, rej) => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = color;
      g.fillRect(0, 0, c.width, c.height);
      c.toBlob((b) => {
        if (!b) { rej(new Error("no picture")); return; }
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = rej;
        r.readAsDataURL(b);
      });
    })).then((u) => { done.set(key, u); return u; }, () => { done.set(key, false); return false; })); // false: the browser's own way
  }
  return done.get(key);
}

function OnWeb({ source, tintColor, ...rest }) {
  const uri = uriOf(source);
  const now = paint(uri, tintColor);
  const [, setReady] = useState(null);
  useEffect(() => {
    if (!now || typeof now === "string") return undefined;
    let on = true;
    now.then((u) => { if (on) setReady(u); });
    return () => { on = false; };
  }, [now]);
  if (now === false) return <Image source={source} tintColor={tintColor} {...rest} />;
  return typeof now === "string" ? <Image source={{ uri: now }} {...rest} /> : null;
}

export default WEB ? OnWeb : Image;
