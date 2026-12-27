// Use the maker in your own code:
//   import { describe, buildMoves } from './index.js';
//   const { recipe } = describe('a frog in a yellow raincoat'), moves = buildMoves(recipe);
//   moves.Walk.frame(0).a   one byte for each pixel: 0 is empty, n is color n of the palette R64 (counting from 1)
import './parts/index.js';
export { PARTS, KINDS, count, def } from './parts/registry.js';
export { describe, change, parse, compose } from './words/index.js';
export { tidy, pack, unpack } from './words/recipe.js';
export { LOOKS, EARLY, LIVING, TRICKS, relook } from './words/looks.js';
export { idea, EXAMPLES } from './words/ideas.js';
export { promptFor, readAnswer } from './words/prompt.js';
export { buildMoves, drawFrame, rigOf } from './rigs/index.js';
export { sheetOf, layersOf, boxOf, crop } from './engine/sheet.js';
export { gif } from './engine/gif.js';
export { R64, RGB, MAT } from './engine/palette.js';
