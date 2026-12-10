// One step of the web preview's shrink-to-fit: 4% smaller while the text
// still overflows, never below the minimum scale.
export const fitScale = (scale, over, min) => (over && scale > min ? Math.max(min, Math.round((scale - 0.04) * 100) / 100) : scale);
