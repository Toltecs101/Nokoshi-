// node tools/roles.mjs   lists every choice in words/roles.js that no part answers to
import { broken } from './load.mjs'; import { ROLES } from '../words/roles.js'; import { refresh, find } from '../words/vocab.js'; import { PARTS, count } from '../parts/registry.js';
refresh?.(); const miss = {}; let n = 0, bad = 0;
for (const R of ROLES) for (const [slot, S] of Object.entries(R.slots)) for (const p of S.pick) { n++; if (!PARTS[slot]) continue; if (!find(slot, p)) { bad++; ((miss[slot] ||= {})[p] ||= []).push(R.names[0]); } }
for (const k in miss) console.log(`${k}: ${Object.entries(miss[k]).map(([p, r]) => `${p} [${r.slice(0, 3).join(', ')}${r.length > 3 ? ' +' + (r.length - 3) : ''}]`).join(' · ')}\n`); console.log(`${count()} parts, ${n} choices, ${bad} without a part`); if (broken?.length) console.log('broken files:', broken);
