// Where every part of every character is registered. docs/PARTS.md explains how to write one.
/** The kinds of part, in the order the app shows them. */
export const KINDS = {
  body: 'Body', head: 'Head', hat: 'Hat', deco: 'On the hat', hair: 'Hair', beard: 'Beard', extra: 'On the face', neck: 'Around the neck', outfit: 'Outfit', feet: 'Feet', prop: 'In the hand', near: 'In the other hand', back: 'On the back', hang: 'On the belt', companion: 'Companion', aura: 'Around them', element: 'Power',
};
export const PARTS = Object.fromEntries(Object.keys(KINDS).map(k => [k, new Map()]));
/** Register a part.
 *  words: names people might use for it, separated by commas, best first (the first is its label).
 *  tags: themes it belongs to, separated by spaces, used to choose parts that fit a description.
 *  Everything else in meta depends on the kind. */
export function def(kind, id, meta, draw) {
  const map = PARTS[kind]; if (!map) throw new Error(`no kind of part called "${kind}"`); if (map.has(id)) throw new Error(`${kind} "${id}" is defined twice`);
  const words = (meta.words || id).split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  map.set(id, { ...meta, kind, id, label: meta.label || words[0], words, tags: (meta.tags || '').split(/\s+/).filter(Boolean), draw });
}
export const get = (kind, id) => id == null ? null : PARTS[kind].get(id) || (() => { throw new Error(`no ${kind} called "${id}"`); })();
export const has = (kind, id) => PARTS[kind]?.has(id);
export const count = () => Object.values(PARTS).reduce((n, m) => n + m.size, 0);
