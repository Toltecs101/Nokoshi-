// Resurrect 64 by Kerrie Lake, as numbers 1 to 64 (0 is empty), with the ramps every Nokoshi character is shaded with.
export const R64 = ('2e222f 3e3546 625565 966c6c ab947a 694f62 7f708a 9babb2 c7dcd0 ffffff 6e2727 b33831 ea4f36 f57d4a ae2334 e83b3b fb6b1d f79617 f9c22b 7a3045 9e4539 cd683d e6904e fbb954 ' +
  '4c3e24 676633 a2a947 d5e04b fbff86 165a4c 239063 1ebc73 91db69 cddf6c 313638 374e4a 547e64 92a984 b2ba90 0b5e65 0b8a8f 0eaf9b 30e1b9 8ff8e2 323353 484a77 4d65b4 4d9be6 8fd3ff ' +
  '45293f 6b3e75 905ea9 a884f3 eaaded 753c54 a24b6f cf657f ed8099 831c5d c32454 f04f78 f68181 fca790 fdcbb0').split(' ');

export const C = new Map(R64.map((h, i) => [h, i + 1]));
export const RGB = [[0, 0, 0], ...R64.map(h => [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)))];
/** One letter per colour. Pixel art typed as text uses these letters, '.' is empty. */
export const ALPHA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+*';
export const LETTER = new Map([...ALPHA].map((ch, i) => [ch, i + 1]));
export const INK = '2e222f', SHADOW = '3e3546';

/** Any way of naming a colour (index, hex, palette letter) to its index. Off-palette colours throw. */
export function c(x) {
  if (typeof x === 'number') return x;
  const k = x.length === 1 ? LETTER.get(x) : C.get(x[0] === '#' ? x.slice(1) : x);
  if (!k) throw new Error(`"${x}" is not in Resurrect 64`);
  return k;
}

// light to dark. DOWN[colour] is the next darker one (overlap shadows, seams), UP the next lighter one
const RAMPS = ['fdcbb0 fca790 f68181 cf657f a24b6f 753c54 45293f 2e222f', 'fbff86 f9c22b f79617 cd683d 9e4539 7a3045 45293f', 'fbb954 e6904e cd683d',
  'ffffff c7dcd0 9babb2 7f708a 625565 3e3546 2e222f', '8fd3ff 4d9be6 4d65b4 484a77 323353 2e222f', 'cddf6c 91db69 1ebc73 239063 165a4c 313638 2e222f',
  'd5e04b a2a947 676633 4c3e24 2e222f', '8ff8e2 30e1b9 0eaf9b 0b8a8f 0b5e65 323353', 'f57d4a ea4f36 b33831 6e2727 45293f', 'e83b3b ae2334 6e2727', 'fb6b1d ea4f36',
  'f04f78 c32454 831c5d 45293f', 'ed8099 cf657f', 'eaaded a884f3 905ea9 6b3e75 45293f', '966c6c 694f62 45293f', 'ab947a 966c6c'].map(r => r.split(' '));
export const DOWN = Uint8Array.from({ length: 65 }, (_, i) => i), UP = Uint8Array.from({ length: 65 }, (_, i) => i);
for (const r of RAMPS) for (let i = 0; i + 1 < r.length; i++) DOWN[C.get(r[i])] = C.get(r[i + 1]);
for (const r of RAMPS) for (let i = 0; i + 1 < r.length; i++) { const b = C.get(r[i + 1]); if (UP[b] === b) UP[b] = C.get(r[i]); }
// the kit's sage greens have no ramp of their own in the original; seams on khaki need one
for (const [a, b] of [['b2ba90', '92a984'], ['92a984', '547e64'], ['547e64', '374e4a'], ['374e4a', '313638']]) { DOWN[C.get(a)] = C.get(b); UP[C.get(b)] = C.get(a); }

const five = s => s.split(' ');
/** Skins, five tones: highlight, light, base, shade, deep. Every ramp changes hue on the way down. */
export const SKIN = {
  peach: five('fdcbb0 fdcbb0 fca790 f68181 cf657f'), tan: five('fbb954 fbb954 e6904e cd683d 9e4539'), brown: five('e6904e e6904e cd683d 9e4539 7a3045'),
  deep: five('cd683d cd683d 9e4539 7a3045 45293f'), green: five('cddf6c 91db69 1ebc73 239063 165a4c'), grey: five('ffffff c7dcd0 9babb2 7f708a 625565'),
  porcelain: five('ffffff ffffff fdcbb0 fca790 cf657f'), olive: five('fdcbb0 e6904e ab947a 966c6c 694f62'), blue: five('ffffff 8fd3ff 4d9be6 4d65b4 484a77'),
  violet: five('ffffff eaaded a884f3 905ea9 6b3e75'), red: five('fca790 f57d4a ea4f36 b33831 6e2727'), teal: five('8ff8e2 30e1b9 0eaf9b 0b8a8f 0b5e65'),
  moss: five('fbff86 d5e04b a2a947 676633 4c3e24'), pink: five('fdcbb0 ed8099 cf657f a24b6f 753c54'), ash: five('c7dcd0 9babb2 7f708a 625565 3e3546'),
  night: five('4d65b4 484a77 323353 2e222f 2e222f'), sage: five('c7dcd0 b2ba90 92a984 547e64 374e4a'), gold: five('ffffff fbff86 f9c22b cd683d 7a3045'), bone: five('ffffff ffffff c7dcd0 ab947a 966c6c'),
};
/** Materials and cloth colours, five tones each. */
export const MAT = {
  gold: five('ffffff fbff86 f9c22b cd683d 7a3045'), brass: five('fbff86 f9c22b e6904e 9e4539 7a3045'), copper: five('fdcbb0 f57d4a cd683d 9e4539 6e2727'), steel: five('ffffff c7dcd0 9babb2 7f708a 484a77'),
  iron: five('c7dcd0 7f708a 625565 3e3546 2e222f'), blue: five('ffffff 8fd3ff 4d9be6 4d65b4 484a77'), navy: five('4d9be6 4d65b4 484a77 323353 2e222f'), teal: five('8ff8e2 30e1b9 0eaf9b 0b8a8f 0b5e65'),
  green: five('cddf6c 91db69 1ebc73 239063 165a4c'), moss: five('fbff86 d5e04b a2a947 676633 4c3e24'), red: five('fca790 f57d4a e83b3b ae2334 6e2727'), raspberry: five('fca790 f68181 f04f78 c32454 831c5d'),
  violet: five('ffffff eaaded a884f3 905ea9 6b3e75'), plum: five('a884f3 905ea9 6b3e75 45293f 2e222f'), orange: five('fbff86 fbb954 f79617 cd683d 9e4539'), white: five('ffffff ffffff c7dcd0 9babb2 7f708a'),
  cream: five('ffffff fdcbb0 ab947a 966c6c 694f62'), wood: five('fbb954 e6904e cd683d 9e4539 7a3045'), leather: five('e6904e cd683d 9e4539 7a3045 45293f'), straw: five('fbff86 f9c22b e6904e cd683d 9e4539'),
  wool: five('ffffff ffffff eaaded a884f3 905ea9'), khaki: five('b2ba90 92a984 547e64 374e4a 313638'),
  // added for the maker
  yellow: five('ffffff fbff86 f9c22b f79617 9e4539'), sky: five('ffffff ffffff 8fd3ff 4d9be6 4d65b4'), indigo: five('8fd3ff 4d65b4 484a77 323353 2e222f'), mint: five('ffffff 8ff8e2 30e1b9 0b8a8f 0b5e65'),
  lime: five('fbff86 cddf6c 91db69 1ebc73 165a4c'), forest: five('91db69 1ebc73 239063 165a4c 313638'), rose: five('fdcbb0 ed8099 cf657f a24b6f 753c54'), pink: five('ffffff fdcbb0 ed8099 cf657f 831c5d'),
  coral: five('fdcbb0 fca790 f68181 cf657f a24b6f'), wine: five('f04f78 c32454 831c5d 45293f 2e222f'), rust: five('f57d4a ea4f36 b33831 6e2727 45293f'), lava: five('fbff86 f79617 fb6b1d ea4f36 6e2727'),
  black: five('9babb2 625565 3e3546 2e222f 2e222f'), slate: five('9babb2 7f708a 625565 3e3546 2e222f'), silver: five('ffffff ffffff c7dcd0 7f708a 625565'), sand: five('ffffff fbb954 e6904e ab947a 966c6c'),
  bone: five('ffffff ffffff c7dcd0 ab947a 966c6c'), chocolate: five('cd683d 9e4539 7a3045 45293f 2e222f'), olive: five('d5e04b a2a947 676633 4c3e24 2e222f'), sage: five('c7dcd0 b2ba90 92a984 547e64 374e4a'),
  lilac: five('ffffff ffffff eaaded a884f3 6b3e75'), ice: five('ffffff ffffff 8ff8e2 8fd3ff 4d9be6'), night: five('484a77 323353 2e222f 2e222f 2e222f'), aqua: five('ffffff 8ff8e2 0eaf9b 0b5e65 323353'),
  peach: five('ffffff fdcbb0 fca790 f68181 cf657f'), brick: five('fca790 ea4f36 b33831 7a3045 45293f'), mustard: five('fbff86 f9c22b cd683d 9e4539 7a3045'), mauve: five('eaaded a884f3 905ea9 753c54 45293f'),
  ash: five('c7dcd0 9babb2 7f708a 625565 3e3546'), toxic: five('ffffff fbff86 cddf6c 1ebc73 165a4c'),
};
/** dark iris, middle, light */
export const IRIS = {
  blue: ['323353', '484a77', '4d9be6'], teal: ['165a4c', '0b8a8f', '30e1b9'], brown: ['45293f', '6e2727', 'cd683d'], amber: ['6e2727', 'f79617', 'f9c22b'], green: ['165a4c', '239063', '91db69'],
  olive: ['4c3e24', '676633', 'a2a947'], violet: ['45293f', '6b3e75', 'a884f3'], red: ['6e2727', 'ae2334', 'f57d4a'], grey: ['2e222f', '625565', '9babb2'], pink: ['831c5d', 'c32454', 'ed8099'], black: ['2e222f', '2e222f', '625565'], ice: ['484a77', '4d9be6', '8ff8e2'],
};
/** A ramp by name (cloth and materials first, then skins) or as five hex strings. */
export function ramp(x) {
  if (Array.isArray(x)) return x;
  const r = MAT[x] || SKIN[x];
  if (!r) throw new Error(`no ramp called "${x}"`);
  return r;
}
/** The same ramp one step darker, for far limbs. */
export const darker = (x, k = 1) => { let r = ramp(x); for (let i = 0; i < k; i++) r = [...r.slice(1), r[4]]; return r; };
