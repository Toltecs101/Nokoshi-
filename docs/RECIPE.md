# The recipe

A character is one JSON object. The app, the command line and the Claude plugin all read and write the same thing, so a recipe made in one works in the others. Everything is optional: what is missing gets a default, and what doesn't exist is dropped with a note.

```json
{
  "name": "Woppo",
  "body": "person",
  "build": "elder",
  "seed": 4711,
  "colors": { "skin": "orange", "hair": "rust", "a": "violet", "b": "mustard", "d": "red", "m": "gold", "pants": "navy", "boots": "leather", "iris": "green" },
  "head": "fox",
  "outfit": "robe",
  "feet": "boots",
  "hat": "wizard",
  "prop": "lantern",
  "companions": [{ "id": "owl", "at": "shoulder" }],
  "mood": "half", "brow": "angry", "mouth": "frown",
  "element": "stars",
  "paint": { "hat": { "a": "violet", "b": "gold" } },
  "custom": []
}
```

`node bin/nokoshi.mjs --list` prints every part. Ids are short (`cowboy`), and a part's everyday name (`"cowboy hat"`) works too.

## Body
| Field | Values |
|---|---|
| `body` | `person`, or the id of an animal, object or monster. Those have no `head`, `hair`, `outfit`, `feet`, `near` or `hang` of their own |
| `build` | `regular` `child` `elder` `stout` `lanky` `hero` `brute` `giant` |
| `head` | `human`, or an animal, robot, pumpkin and so on |
| `seed` | Any whole number. It decides small random things such as the direction of a tuft |

## Look
Without `look`, a recipe is a detailed person or creature, and everything below applies. Two other looks have a small recipe of their own beside it. The ordinary fields stay, so somebody can switch back.

```json
{ "look": "early", "early": { "body": "sumo", "head": "penguin", "hat": "mushroom", "prop": "drum", "pal": "frog", "paint": { "hat": "blue" } },
  "earlyColors": { "skin": "peach", "hair": "black", "a": "navy", "b": "mustard", "d": "red" } }
{ "look": "living", "living": { "carrier": "crab", "thing": "gramophone" }, "livingColors": { "skin": "teal", "a": "rose" } }
{ "look": "living", "living": { "whole": "pianohippo" } }
```

`early` is the bold and simple look. Its `head`, `hat`, `prop` and `pal` are parts drawn for it, or any ordinary head, hat, prop or companion. Not every `thing` fits every `carrier`: a pair that doesn't fit is left out.

`trick` gives anybody, in any look, a superpower: `"trick": "shadow-wolf"`. `node bin/nokoshi.mjs --list powers` shows them all.

## Wearing and carrying
One id each: `hat` `hair` `beard` `outfit` `neck` `feet` `prop` (in the hand) `near` (in the other hand) `aura` `element` (what the Power move and the attack look like).

Lists of up to four ids: `extra` (on the face) `deco` (on the hat) `back` `hang` (on the belt).

`companions`: up to four of `{ "id", "at", "color" }`. `at` is `hat`, `shoulder`, `ground` or `air`. `color` is a ramp.

`carry` changes how the prop is held: `front` `tall` `low` `aim` `up` `over` `two` `hang` `hold`.

## Face
`mood` is the eyes, `brow` the eyebrows, `mouth` and `nose` what they say. `lashes` and `freckles` are true or false. `iris` sits with the colors.

## Color
A color is the name of a **ramp**: seven shades from the palette Resurrect 64, light to dark. `colors.a` is the main one, `b` the second, `d` an accent, `m` metal. `paint` gives one part its own: `"paint": { "prop": { "a": "steel" } }`. Besides the part fields it takes `gloves`, `legs`, `beard` and `pattern`.

`pattern` puts a pattern on the clothes, `hatPattern` on the hat. `lettering` writes up to four capitals on the shirt.

## Drawing something new
`custom` is a list of `{ "at": place, "ops": [shapes] }`, for everything the library doesn't have. A pumpkin on a stick:

```json
{ "at": "hand", "ops": [
  { "d": "cap", "pts": [[-8, 0], [22, 0]], "r": 1.6, "fill": "wood" },
  { "d": "ell", "x": 28, "y": 0, "rx": 8, "ry": 7, "fill": "orange", "mat": "gloss" },
  { "d": "px", "pts": [[26, -2], [30, -2], [28, 2]], "fill": "2e222f" } ] }
```

Places, shapes and their options are described in the prompt that the maker writes for AI chats, which is also the best reference for people:

```
node bin/nokoshi.mjs --prompt "anything"
```

A name like `red` gives a shape seven shades to be lit with. `px`, `grid` and `text` are single pixels: there a name means the middle shade, and a hex from the palette works too. Any other hex becomes the closest color.

## Limits
A recipe is only data. Nothing in it is run as code, so recipes from strangers are safe to open.

- Numbers have limits, and a field of the wrong type is left out. The shape then gets the usual value.
- Up to twelve drawings with about 240 plain shapes together. Shapes with many points or several surfaces count for more.
- In the app, a character that still takes too long is stopped, and Undo brings the last one back.

## Loading one again
In the app, **Load a recipe** opens the file, and a recipe or a link can be pasted into **Change something**. On the command line, give the file instead of a description. Text around the JSON, comments, curly quotes and trailing commas are no problem, so the whole answer of an AI chat works too.

## In code
```js
import { describe, change, buildMoves, rigOf, sheetOf } from './index.js';
const { recipe, unknown } = describe('a frog in a yellow raincoat', { seed: 7 });
const red = change(recipe, 'make the raincoat red').recipe;
const moves = buildMoves(red), sheet = sheetOf(moves, red.name, rigOf(red));
moves.Walk.ms        // milliseconds of each frame
moves.Walk.frame(3)  // { a: one byte for each pixel, 0 = empty, n = palette color n }
```
