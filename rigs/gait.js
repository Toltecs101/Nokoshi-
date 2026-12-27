// Feet that never slide. Measured on the cast. Each foot is [x, lift, toe].
export const WALK_BODY = [1, 2, 0, -1];
/** Eight-frame walk: [near, far]. A planted foot moves back exactly `step` px a frame. */
export const walkFeet = (i, s = 3) => { const T = [[-2 * s, 0, 1], [-s, 0, 0], [0, 0, 0], [s, 0, 0], [2 * s, 0, -1], [1.6 * s, 4, -1], [-.2 * s, 4, 0], [-1.9 * s, 3, 1]]; return [T[i % 8], T[(i + 4) % 8]]; };
/** Six-frame run: jump, jump, land, then the other leg leads. */
export const runFeet = (i, r = 10) => { const A = [[[-r, 3, 1], [r, 1, -1]], [[-.8 * r, 1, 0], [.9 * r, 4, -1]], [[-.5 * r, 0, 0], [.5 * r, 0, -1]]][i % 3]; return (i / 3 | 0) % 2 ? [A[1], A[0]] : A; };
/** Four legs, eight frames: [near front, near back, far front, far back]. Diagonal pairs move together. */
export const trotFeet = (i, s = 3) => { const [a, b] = walkFeet(i, s); return [a, b, b, a]; };
/** Four legs, six frames: body length, lift, pitch, near front foot, near back foot. */
export const gallop = i => [[.82, 2, 0, [-2, 4], [3, 3]], [.95, 0, .18, [-9, 8], [2, 0]], [1.25, 7, .1, [-16, 7], [15, 5]], [1.28, 8, 0, [-17, 4], [16, 6]], [1.05, 5, -.14, [-9, 0], [13, 9]], [.86, 1, -.1, [-4, 0], [6, 5]]][i % 6];
