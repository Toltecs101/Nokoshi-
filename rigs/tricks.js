// Superpowers. A trick takes the finished frames of any character, whatever rig drew them, and changes what they are made of or what happens around them.
import * as B from './tricks-beasts.js';
import * as Q from './tricks-pictures.js';
import * as T from './tricks-things.js';
import * as S from './tricks-bodies.js';
/** id → {label, words, tags, note, wrap(moves, recipe, {G, CX}) → moves} */
export const TRICKS = new Map();
const add = (id, label, words, tags, note, wrap) => TRICKS.set(id, { id, label, words, tags, note, wrap });
// words: what people type for it (no word belongs to two tricks); note: one sentence for the app
add('shadow-wolf', 'wolf shadow', 'wolf shadow, shadow of a wolf, wolf for a shadow, shadow wolf', 'night wild villain animal',
  "The shadow behind is a wolf twice his size: it yawns, pours along the floor, rears up and bites.", B.wolf);
add('shadow-dragon', 'dragon shadow', 'dragon shadow, shadow of a dragon, dragon for a shadow, shadow dragon', 'dragon fantasy night monster',
  "A horned, winged shadow that opens when he strikes and goes flat with its tongue out when he falls.", B.dragon);
add('shadow-bear', 'bear shadow', 'bear shadow, shadow of a bear, bear for a shadow, shadow bear', 'forest strong night animal',
  "A heavy round shadow with pale claws. It hits for him and he takes the bow.", B.bear);
add('shadow-octopus', 'octopus shadow', 'octopus shadow, shadow of an octopus, octopus for a shadow, shadow octopus, tentacle shadow, shadow tentacles', 'sea night monster',
  "A shadow with eight arms that never agree. Two of them do the hitting.", B.octopus);
add('onion', 'onion skin', 'onion skin, onion skins, onion skinned, ghost frames, sees his next move, sees her next move, sees the future', 'craft art magic',
  "An animator's paper: red is where he was, blue is where he will be. The blue line strikes first.", S.onion);
add('echo', 'time echoes', 'time echo, time echoes, time travel, time traveller, time traveler, past selves, his past self, her past self, controls time, time magic', 'travel magic science',
  "Brass memories of himself trail behind a pocket watch, a few frames late, and catch up all at once.", S.echo);
add('outline', 'runaway outline', 'runaway outline, outline that walks away, outline walks off, empty outline, his outline is alive, her outline is alive, living outline', 'art mischief ghost',
  "His outline is a thin line with two eyes. It walks one step ahead and does the fighting.", S.outline);
add('twins', 'three of him', 'three copies, three of him, three of her, body double, body doubles, copies himself, copies herself, copies of himself, copies of herself, duplicates, clones himself, clones herself, multiplies', 'magic party mischief',
  "Two more step out from behind him, each in other clothes, each half a beat late.", S.twins);
add('minis', 'little copies', 'little copies, tiny copies, small copies, mini mes, tiny versions of himself, tiny versions of herself, small versions of himself, small versions of herself', 'cute mischief party',
  "Three half-size copies who copy him badly, then pile on whoever he points at.", S.minis);
add('night', 'clothes of night sky', 'night sky in his clothes, night sky in her clothes, clothes of night sky, starry clothes, clothes full of stars, made of night sky, wears the night, made of stars, made of space', 'night space magic',
  "His clothes are a window on the night. The stars stay still while he moves. In a fall the sun comes up.", S.night);
add('loose', 'loose pixels', 'loose pixels, made of pixels, falling into pixels, dissolving into pixels, half pixels, pixelated, glitching, glitchy, falls apart', 'retro machine science',
  "His back half has not finished arriving. The spare pixels close into a fist when he needs one.", S.loose);
add('sketch', 'unfinished sketch', 'unfinished sketch, unfinished drawing, half drawn, half finished, pencil sketch, sketch of himself, sketch of herself, not finished yet, still being drawn', 'art craft school',
  "Coloured to the waist, blue pencil below, and a pencil that is still working on it.", S.sketch);
add('xray', 'x-ray', 'x ray, x rays, xray, x ray vision, x ray machine, see through skin, shows his bones, shows her bones', 'science machine spooky',
  "A plate on wheels rolls in front of him and shows what is under there.", S.xray);
add('glass', 'stained glass', 'stained glass, stained glass window, made of glass, church window, leaded glass', 'holy art elegant',
  "Leaded panes in his own colours, with coloured light on the floor. He breaks into pieces and sets again.", S.glass);
add('weight', 'changes his weight', 'changes his weight, changes her weight, changes weight, light as a feather, light as a balloon, heavy as an anvil, heavy as iron, turns to iron, turns into iron, weight shifting, controls weight, swaps weight', 'strong circus mischief',
  "Light as a balloon until it matters, solid iron when he lands.", S.weight);
add('upside', 'upside down', 'upside down, walks on the ceiling, upside down gravity, gravity upside down, reversed gravity, reverse gravity, controls gravity, gravity magic, walks upside down', 'space magic mischief',
  "He walks along the underside of a strip of lawn. Attacking brings him down to earth.", S.upside);
add('strings', 'on strings', 'on strings, held by strings, pulled by strings, marionette strings, stringed puppet', 'circus craft spooky',
  "A wooden cross above him, a thread to each hand, and a pause before every idea. Threads go slack in a fall.", S.strings);
add('puddle', 'only a reflection', 'only a reflection, reflection in a puddle, reflection in water, reflection in a pond, lives in a puddle, lives in a pond, water reflection, just a reflection', 'water nature magic',
  "Nobody stands on the pond, but somebody hangs in it upside down. To attack it climbs out, made of water.", Q.puddle);
add('mirror', 'mirror image', 'mirror image, lives in a mirror, trapped in a mirror, inside a mirror, only in the mirror, mirror world, evil reflection', 'magic spooky elegant',
  "A tall mirror with him in it and nobody before it. The reflection leans out to hit.", Q.mirror);
add('stamp', 'postage stamp', 'postage stamp, postage stamps, lives on a stamp, on a stamp, inside a stamp, printed on a stamp, stamp', 'travel old art',
  "Printed in one ink with a toothed edge. He leaves a white hole when he steps off, and is postmarked when he loses.", Q.stamp);
add('painting', 'living painting', 'living painting, painting that is alive, oil painting, lives in a painting, inside a painting, trapped in a painting, in a gold frame, portrait in a frame, lives in a picture', 'art rich old elegant',
  "Oil on canvas on an easel that walks. The canvas shows bare where he left it.", Q.painting);
add('card', 'lives on a playing card', 'lives on a playing card, king of spades, jack of diamonds, queen of spades, on a card, court card, face card', 'luck royal mischief',
  "Both ends of a court card. It spins, deals the rest of the suit at you, and falls face down.", Q.card);
add('tv', 'on television', 'on television, on tv, inside a tv, inside a television, lives in a tv, lives in a television, trapped in a tv, tv show, comes out of the tv', 'retro home spooky',
  "A wooden set with knobs and rabbit ears. He reaches out through the snow; in a fall somebody pulls the plug.", Q.tv);
add('paper', 'cut out on a stick', 'cut out on a stick, paper cut out, paper cutout, cardboard cut out, cardboard cutout, made of paper, made of cardboard, paper puppet, shadow puppet on a stick, flat as paper, stick puppet', 'craft art stage',
  "Flat card with a white edge, on a stick held from below. He turns round by being turned over.", Q.paper);
add('marks', 'punctuation marks', 'punctuation, punctuation marks, exclamation mark, exclamation marks, exclamation point, exclamation points, question mark, question marks, full stops, asterisks, solid punctuation', 'school wise mischief',
  "Enamel punctuation that follows him about. The big one lands on people; the question mark lands on him.", T.marks);
add('sounds', 'solid sounds', 'solid sounds, sound effects, comic sounds, comic book sounds, noises you can see, onomatopoeia, solid noise, his voice is solid, her voice is solid, words come out solid, solid words, speaks in letters', 'music party mischief',
  "Every noise comes out as cast letters: TAP behind each step, WHAM in front, THUD on top.", T.sounds);
add('weather', 'his own weather', 'his own weather, her own weather, its own weather, own weather, walking weather, personal rain cloud, rain cloud above, rain cloud follows, rain cloud following, cloud follows, cloud over his head, cloud over her head, controls the weather, controls weather, weather magic', 'water sky spooky magic',
  "One small cloud with a face. It rains on him, throws lightning for him, and snows him in when he falls.", T.weather);
add('garden', 'flowers where he steps', 'flowers grow where he steps, flowers grow where she steps, flowers grow where it steps, flowers where he walks, flowers where she walks, flowers in his footsteps, flowers in her footsteps, grows plants with each step, plants grow where he steps, plants grow where she steps, flowers grow, grows flowers, controls plants, plant magic', 'spring garden nature',
  "Something comes up at every step. One of them is much bigger, and is on his side.", T.garden);
add('magnet', 'magnet powers', 'magnetism, magnet powers, attracts metal, controls metal, metal sticks to him, metal sticks to her, spoons fly around, metal orbits, things orbit him, things orbit her, orbiting tools', 'science kitchen machine',
  "Everything iron in the house has followed him: pan, spanner, padlock, key, spoon. He points, it goes.", T.magnet);
add('tide', 'carries the sea', 'carries the sea, carries the ocean, carries the sea around, brings the sea, sea around his legs, sea around her legs, controls water, controls the sea, controls the ocean, tides, walking sea', 'sea water beach',
  "A piece of sea goes where he goes, with a boat and a fish in it. It rears up to attack and runs out when he falls.", T.tide);
add('sun', 'small sun of his own', 'his own sun, her own sun, own sun, small sun, pet sun, tiny sun, sun follows, sun orbits, controls the sun, sun magic, controls light', 'summer sky hot',
  "A pocket-size sun goes round him and really lights him. It is the size of a cartwheel when angry, and sets when he falls.", T.sun);
export const trickOf = id => TRICKS.get(id) || null;
/** What a rig door needs: applyTrick(moves, recipe, rig) → moves. Without recipe.trick the moves come back untouched. */
export function applyTrick(M, r, rig = {}) {
  if (!r.trick) return M; const T = TRICKS.get(r.trick); if (!T) throw new Error(`no trick called "${r.trick}"`);
  return T.wrap(M, r, { G: rig.G, CX: rig.CX, W: rig.W, H: rig.H });
}
