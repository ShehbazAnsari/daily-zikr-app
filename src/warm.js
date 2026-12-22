import { Platform } from "react-native";
import { photosFor } from "./data/photos";

// In the browser a picture was only asked for when its screen opened, and
// arrived up to half a second after it. So once Home is up, the rest are
// fetched quietly, a few at a time, and kept. On a phone the pictures are
// inside the app itself and there is nothing to fetch.
const kept = new Map();
export const AT_ONCE = 4;

export function uriOf(source) {
  if (!source) return null;
  return typeof source === "string" ? source : source.uri || source.default || null;
}

export async function warmAll(sources, load, atOnce = AT_ONCE) {
  const todo = [...new Set(sources.map(uriOf).filter(Boolean))].filter((u) => !kept.has(u));
  const worker = async () => {
    while (todo.length) {
      const u = todo.shift();
      kept.set(u, null);
      try {
        kept.set(u, await load(u));
      } catch {
        kept.delete(u); // it will load the usual way
      }
    }
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
  return kept.size;
}

const loadInBrowser = (u) => {
  const img = new window.Image();
  img.src = u;
  return img.decode().then(() => img);
};

export const inBrowser = Platform.OS === "web" && typeof window !== "undefined" && !!window.Image;
export const HOME_WAIT_MS = 2500; // on a very slow line, Home opens without waiting longer

// Home's own pictures, all at once.
export const warmHome = (sources) => (inBrowser ? warmAll(sources, loadInBrowser, sources.length) : Promise.resolve());

export function warmPictures(night) {
  if (!inBrowser) return;
  warmAll(photosFor(night), loadInBrowser).then(() => warmAll(photosFor(!night), loadInBrowser)).catch(() => {});
}
