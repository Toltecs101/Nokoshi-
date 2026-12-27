// Living objects: an animal and an object that are one body. docs/LOOKS-living.md explains how to write one.
/** carrier: the animal half. thing: the object half. whole: a fusion that can't be split. */
export const LKINDS = { carrier: 'Animal', thing: 'Object', whole: 'Animal and object' };
/** The sockets a carrier can offer, and what each one means. */
export const SOCKETS = { shell: 'stands on the back', trunk: 'is the torso, between neck, legs and tail', head: 'is the top of the head', segment: 'is the middle, between a front end and a back end', belly: 'is the abdomen, held behind the shoulders' };
export const LIVING = Object.fromEntries(Object.keys(LKINDS).map(k => [k, new Map()]));
/** Register a half. words: names people type, best first. tags: 2 to 5 themes. The rest depends on the kind. */
export function defL(kind, id, meta, draw) {
  const map = LIVING[kind]; if (!map) throw new Error(`living: no kind called "${kind}"`); if (map.has(id)) throw new Error(`living: ${kind} "${id}" is defined twice`);
  if (kind === 'carrier' && !SOCKETS[meta.socket]) throw new Error(`living: carrier "${id}" needs a socket: ${Object.keys(SOCKETS).join(', ')}`);
  const words = (meta.words || id).split(',').map(s => s.trim().toLowerCase()).filter(Boolean), fits = kind === 'thing' ? (meta.fits === 'all' || !meta.fits ? Object.keys(SOCKETS) : meta.fits.split(/\s+/)) : null;
  if (fits?.some(s => !SOCKETS[s])) throw new Error(`living: thing "${id}" fits an unknown socket`);
  map.set(id, { ...meta, kind, id, label: meta.label || words[0], words, tags: (meta.tags || '').split(/\s+/).filter(Boolean), ...(fits ? { fits } : {}), draw });
}
export const getL = (kind, id) => LIVING[kind].get(id) || (() => { throw new Error(`living: no ${kind} called "${id}"`); })();
/** Can this animal carry this thing? */
export const fitsL = (carrier, thing) => getL('thing', thing).fits.includes(getL('carrier', carrier).socket);
