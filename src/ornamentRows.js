// How strong each row of background flowers is: a touch softer under the header,
// growing to full strength at the foot of the screen.
export const TOP = 0.75;
export const rowsFor = (height, size) => Math.max(1, Math.ceil(height / size));
export const rowStrength = (i, rows) => (rows < 2 ? 1 : TOP + (1 - TOP) * (i / (rows - 1)));
