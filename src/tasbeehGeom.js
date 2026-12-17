// Where the 33 beads sit around the Tasbeeh ring, as shares of the ring's size.
// The lit bead and its glow reach past the ring's edge, so the beads are drawn
// on a canvas a little bigger than the ring (PAD on every side): no bead is ever
// cut off at the top.
export const BEAD = { orbit: 0.485, on: 0.019, off: 0.016, glow: 0.045 };
export const BEAD_PAD = 0.05;

// The furthest any bead or its glow reaches from the ring's centre.
export const beadReach = () => BEAD.orbit + Math.max(BEAD.on, BEAD.off, BEAD.glow);

// Tasbeeh-e-Fatima's gemstone mala: 33 beads on an orbit just outside the tap
// circle (shares of the ring's size), with the gold imam bead and tassel at
// the upper left (imamAt, degrees) in a gap of `gap` degrees. At that angle
// the tassel ends at the ring's top-left corner, clear of the words above.
export const MALA = { beads: 33, orbit: 0.47, bead: 0.082, imam: 0.26, imamAt: -135, gap: 22 };

// The simple counter's bead string: `slots` beads in a column, one bead every
// `pitch` bead-widths, with beads below `split` (share of the column) counted.
// `bead` is the bead's size as a share of the full ring; `ring` is how much the
// tap circle shrinks to make room for the column beside it.
export const STRING = { slots: 9, pitch: 1.04, split: 0.4, at: 0.34, bead: 0.2, ring: 0.72 };
