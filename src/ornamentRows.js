// How strong each row of background flowers is: the lightest at the top, every
// row down a touch stronger, up to `DEEP` times at the foot of the screen.
export const DEEP = 2.1;
export const rowsFor = (height, size) => Math.max(1, Math.ceil(height / size));
export const rowStrength = (i, rows) => (rows < 2 ? 1 / DEEP : (1 + (DEEP - 1) * (i / (rows - 1))) / DEEP);
