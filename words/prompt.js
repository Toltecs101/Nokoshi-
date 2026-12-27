// For everything the library doesn't have: a prompt that teaches any AI chat to write a recipe, drawings of its own included.
// The answer goes back through tidy(), so a wrong name or a strange number can't break anything.
import { PARTS, KINDS } from '../parts/registry.js';
import { MAT, SKIN } from '../engine/palette.js';
import { MOODS, MOUTHS, NOSES, PATTERNS } from '../engine/draw.js';
import { isRecipe } from './recipe.js';
export const CUSTOM = `"custom" draws things the lists don't have. It is a list of {"at": place, "ops": [shapes]}. Shapes are painted in order, later ones on top.
Places and what (0,0) means there: "hat" the middle of the hat's mouth, just above the face: a hat goes UP from there, y -1 to -40, x -22 to 22, and must not go below y 1 (leave "hat": null when you draw the whole hat). "hand" the hand that holds things, drawn as if lying down: x runs from the hand to the tip (0 to 35, a little below 0 is the handle's end), y is the thickness (-8 to 8), negative y is the front edge (leave "prop" out). "body" the chest just under the collar, x -14 to 14, y 0 to 14 (only shows on the clothes already there). "face" the middle of the face, 28 wide and 20 high, eyes at x -11 and x -1, y -5. "back" behind the body, from the collar: only what goes beyond x 14 or above y -10 can be seen. "front" in front of the body. "ground" beside them on the floor, y is up to -20, a small friend. "air" floating beside the head. "shoulder" and "top" (on top of the hat): something small, up from y 0.
Units are pixels; the whole person is about 60 high, the face looks LEFT, light comes from the upper left. x to the right, y DOWN, so up is negative.
Shapes: {"d":"ell","x":0,"y":-10,"rx":8,"ry":6} · {"d":"rect","x":-5,"y":-20,"w":10,"h":8} · {"d":"poly","pts":[[x,y],...]} straight outline · {"d":"blob","pts":[...]} the same, rounded · {"d":"rows","x":0,"y":-24,"ws":[6,10,14,18,20]} one width for each row downward, best for hats and pots · {"d":"cap","pts":[[x,y],[x,y]],"r":2,"r1":1} a stick · {"d":"path","pts":[...],"r":2,"r1":1} a bent tube · {"d":"curve","pts":[...]} a 1 px line · {"d":"px","pts":[...],"fill":"ffffff"} single pixels · {"d":"grid","x":-4,"y":-8,"rows":["..a..",".aba."],"key":{"a":"red","b":"gold"}} pixels typed as text, best for small faces, badges and animals · {"d":"text","x":0,"y":0,"text":"NO 5"} · {"d":"flame","h":9} · {"d":"glyph","kind":"star"} · {"d":"tuft","rot":-90,"len":8,"w":4} hair or feathers · {"d":"wing","len":16,"rot":-130} · {"d":"rope"|"chain"|"coil"|"plait","pts":[...],"r":2} · {"d":"eyes","iris":"brown"} · {"d":"mouth","kind":"smile"}.
Every shape takes "fill": a colour name from the list (it is shaded for you) or, for px, grid and text, also a hex from the palette. More options: "round" 3 flat slab to 14 ball, "mat": a surface or list of surfaces (rivets wood bricks thatch knit curls scales glass gloss seam stitch rim, or a pattern name with "fill2"), "on": true only paints where something is already, "cut": true erases, "dark": 1 or "light": 1 shades what is there, "flat": true no shading, "sway": 1.5 or "bob": 1.5 moves it gently.
A good custom drawing has 8 to 25 shapes: first the big form, then rims, bands, seams and surfaces, then one hard white glint and one small surprising detail.`;
/** text: what the person wants. recipe: what they have now, if it should be changed instead of started again. */
export function promptFor(text, recipe = null) {
  const list = k => [...PARTS[k].values()].filter(p => !p.hidden).map(p => p.id === p.label.replace(/ /g, '') || p.id === p.label ? p.id : `${p.id} (${p.label})`).join(', ');
  const strip = r => { const { line, text: t, ...o } = r; void line; void t; return o; };
  return `You design pixel-art characters by writing a recipe in JSON. A program draws and animates it.
${recipe ? `Here is the character so far:\n${JSON.stringify(strip(recipe))}\n\nChange it like this: ` : 'The character: '}${text}

Answer with ONE JSON object in a code block and nothing else. Use only names from the lists. Pick parts that fit, and draw whatever is missing yourself under "custom". Follow the description exactly; where it says nothing, choose something specific and a little surprising.

{"name":"Karbo","body":"person","build":"regular","colors":{"skin":"tan","hair":"copper","a":"teal","b":"mustard","d":"red","m":"gold","pants":"navy","boots":"leather","iris":"brown"},"head":"human","nose":"ball","mood":"calm","brow":"up","mouth":"smile","hair":"short","outfit":"coat","feet":"boots","hat":"cowboy","prop":"axe","companions":[{"id":"owl","at":"hat"}],"element":"fire","paint":{"hat":{"a":"red","b":"cream"}},"custom":[]}

Fields. "body": "person", or one of the bodies below for an animal, object or monster (those have no outfit, hair or feet of their own, but do wear hats, extras, a neck part and a beard). "build": regular child elder stout lanky hero brute giant. "colors": a main clothes colour, b second, d accent, m metal. "paint": other colours for one part, with a, b, d and m, by the part's field name; also "gloves", "legs", "beard". One id each: head hair beard outfit neck feet hat prop near aura element. Lists of ids: deco extra back hang. "companions": up to 4, "at" is hat, shoulder, ground or air, "color" recolours one. "mood" (the eyes): ${MOODS.join(' ')}. "brow": calm up angry sad flat. "mouth": ${MOUTHS.join(' ')}. "nose": ${NOSES.join(' ')}. "pattern" on the clothes and "hatPattern": ${PATTERNS.join(' ')}. "lettering": up to 4 capitals on the shirt. "lashes", "freckles": true.
Colours: ${Object.keys(MAT).join(' ')}. Skin also takes: ${Object.keys(SKIN).join(' ')}. Eyes ("iris"): blue teal brown amber green olive violet red grey pink black ice.

${CUSTOM}

The parts:
${Object.keys(KINDS).map(k => `${k}: ${list(k)}`).join('\n')}`;
}
/** The JSON object that starts at t[from], up to its own closing brace, in one pass: {end, raw, clean}. clean is what a chat may have done to it
 * put right: comments and trailing commas are gone, curly quotes around a text are straight and line breaks inside one are escaped. */
function objectAt(t, from) {
  let depth = 0, open = ''; const out = []; for (let i = from; i < t.length; i++) { const ch = t[i];
    if (open) { if (ch === '\\') { out.push(ch, t[++i] ?? ''); } else if (ch === '"' || (open === '“' && ch === '”')) { open = ''; out.push('"'); } else out.push(ch === '\n' ? '\\n' : ch === '\t' ? ' ' : ch === '\r' ? '' : ch); continue; }
    if (ch === '"' || ch === '“' || ch === '”') { open = ch === '"' ? '"' : '“'; out.push('"'); continue; } if (ch === '/' && t[i + 1] === '/') { while (i + 1 < t.length && t[i + 1] !== '\n') i++; continue; } if (ch === '/' && t[i + 1] === '*') { const e = t.indexOf('*/', i + 2); if (e < 0) return null; i = e + 1; continue; }
    if (ch === '}' || ch === ']') { let k = out.length; while (k && /\s/.test(out[k - 1])) k--; if (out[k - 1] === ',') out.length = k - 1; depth--; } else if (ch === '{' || ch === '[') depth++;
    out.push(ch); if (!depth) return { end: i, raw: t.slice(from, i + 1), clean: out.join('') }; }
  return null;
}
/** Finds the recipe in an answer, whatever is written around it. If there is only other JSON, that comes back: isRecipe() tells them apart. */
export function readAnswer(s) {
  const text = String(s); let other = null; if (text.length > 2e5) return null; const blocks = [...text.matchAll(/```[^\n{]*([^]*?)(?:```|$)/g)].slice(0, 5).map(m => m[1]);
  for (const t of [...blocks, text]) for (let from = t.indexOf('{'), n = 0; from >= 0 && n < 20; n++) { const o = objectAt(t, from); if (o) for (const p of [o.raw, o.clean]) try { const v = JSON.parse(p), r = isRecipe(v?.recipe) ? v.recipe : v; if (isRecipe(r)) return r; other ||= r; break; } catch { /* try it cleaned, then the next brace */ } from = t.indexOf('{', from + 1); }
  return other;
}
