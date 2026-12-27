// The parts of the "early" look: one bold idea, a clean silhouette, few details. docs/LOOKS-early.md explains how to write one.
/** The kinds of part, in the order an app should show them. */
export const KINDS_E = { body: 'Physique', head: 'Head', hat: 'On the head', prop: 'In the hand', pal: 'Little friend' };
export const EARLY = Object.fromEntries(Object.keys(KINDS_E).map(k => [k, new Map()]));
/** Register a part. words: what people might call it, best first (the first is its label). tags: themes. Everything else in meta depends on the kind. */
export function defE(kind, id, meta, draw) {
  const map = EARLY[kind]; if (!map) throw new Error(`early: no kind of part called "${kind}"`); if (map.has(id)) throw new Error(`early: ${kind} "${id}" is defined twice`);
  const words = (meta.words || id).split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  map.set(id, { ...meta, kind, id, label: meta.label || words[0], words, tags: (meta.tags || '').split(/\s+/).filter(Boolean), draw });
}
let borrowed = () => undefined; /** Where parts come from that this look doesn't have itself: borrow.js. */
export const lend = f => { borrowed = f; };
export const getE = (kind, id) => id == null || id === 'none' ? null : EARLY[kind].get(id) || borrowed(kind, id) || (() => { throw new Error(`early: no ${kind} called "${id}"`); })();
export const hasE = (kind, id) => EARLY[kind]?.has(id) || !!borrowed(kind, id);
export const idsE = kind => [...EARLY[kind].keys()];
