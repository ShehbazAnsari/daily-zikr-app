// The address of a bundled file, whichever way the bundler hands it over.
export function uriOf(source) {
  if (!source) return null;
  return typeof source === "string" ? source : source.uri || source.default || null;
}
