// Where the 33 beads sit around the Tasbeeh ring, as shares of the ring's size.
// The lit bead and its glow reach past the ring's edge, so the beads are drawn
// on a canvas a little bigger than the ring (PAD on every side): no bead is ever
// cut off at the top.
export const BEAD = { orbit: 0.485, on: 0.019, off: 0.016, glow: 0.045 };
export const BEAD_PAD = 0.05;

// The furthest any bead or its glow reaches from the ring's centre.
export const beadReach = () => BEAD.orbit + Math.max(BEAD.on, BEAD.off, BEAD.glow);
