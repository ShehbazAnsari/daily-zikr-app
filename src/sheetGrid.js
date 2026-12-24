// How many stones in a row, so all of them show without scrolling.
export const colsFor = (inner) => (inner >= 480 ? 7 : inner >= 270 ? 5 : 4);
