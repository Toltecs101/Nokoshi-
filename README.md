# Nokoshi

Describe a character in plain words. Get a detailed, animated pixel-art sprite.

![Twelve characters made from twelve sentences](docs/pictures/described.gif)

> *a grumpy old fox wizard in a purple robe with a birthday cake for a hat and an owl on his shoulder*
>
> *an angry teapot with a pirate hat and a sword*
>
> *a penguin sumo with a drum*
>
> *a snail with a toaster for a shell*
>
> *a little girl with a dragon for a shadow*

Nokoshi (残し) is the animator's word for drag: loose parts arriving late. Big hats, tiny companions, dense detail, and everything keeps moving a little after the body has stopped.

- **More than 2,000 hand-coded parts**: people, animals, objects, monsters, hats, hair, clothes, props, companions and more, in 52 color ramps.
- **Three looks**: *detailed* people and creatures with a lot on them, *bold and simple* figures built on one idea (a sumo under a mushroom, a penguin with a drum), and *living objects*, an animal and a thing in one body (a crab with a gramophone for a shell). The words decide, or you do.
- **31 superpowers** that change how somebody is drawn: a wolf for a shadow, living on a postage stamp, hanging on strings, made of stained glass.
- **Nine moves each**: idle, walk, run, attack, power, jump, hurt, cheer and fall.
- **Change anything** by typing (“make the hat red, add an owl”) or by tapping a part.
- **Draw what isn't there.** An AI chat can write new hats, props and creatures as data. The app gives you the prompt and draws the answer.
- **Take it with you**: sprite sheet with timing, GIF, picture, separate layers, or a link.
- **The Nokoshi Fifty** are here too: 52 characters made by hand with 238 moves, in two sizes, with frame timing and notes. They set the style.

Every pixel is drawn by code on your device. There is no image generation, no account and no server.

## The app
It is a plain web page without a build step.

```
node tools/serve.mjs        then open http://localhost:8080
```

To put it online, turn on GitHub Pages in the repository's settings: *Deploy from a branch*, the main branch, folder `/ (root)`.

## Command line
Needs Node 18 or newer. There is nothing to install.

```
node bin/nokoshi.mjs "a frog in a yellow raincoat holding an umbrella"
node bin/nokoshi.mjs out/NAME.recipe.json --change "make the raincoat red"
node bin/nokoshi.mjs --surprise --takes 5
node bin/nokoshi.mjs "a baker" --look early
node bin/nokoshi.mjs --list hat
```

`--help` shows the rest.

## With Claude Code
```
/plugin marketplace add Toltecs101/Nokoshi-
/plugin install nokoshi@nokoshi
```

Two skills come with it. **nokoshi-maker** turns descriptions into characters and draws missing parts. **nokoshi** draws and animates a showpiece completely by hand in Python (it needs numpy and Pillow).

## How it fits together
| Folder | What is in it |
|---|---|
| `words/` | From a sentence to a recipe: vocabulary, roles, colors, the parser |
| `parts/` | Every part, one function each |
| `rigs/` | Bodies and moves |
| `engine/` | Shapes, light, materials, palette, GIF and sheet export |
| `app/` | The page |
| `cast/` | The Nokoshi Fifty |
| `skills/` | The Claude skills |

A character is a small JSON file: [docs/RECIPE.md](docs/RECIPE.md). To add a part: [docs/PARTS.md](docs/PARTS.md), and for the other looks [docs/LOOKS-early.md](docs/LOOKS-early.md) and [docs/LOOKS-living.md](docs/LOOKS-living.md).

```
npm test            words, recipes, moves and exports
npm run check       every part, on every kind of body
```

Colors: [Resurrect 64](https://lospec.com/palette-list/resurrect-64) by Kerrie Lake. The animation follows lessons by [ドット絵の学校](https://www.youtube.com/@pixelart_school_den).

## Credits and license
Nokoshi and the Nokoshi Fifty were created by [Toltecs101](https://github.com/Toltecs101). Code and art are under the [MIT license](LICENSE): use them, change them and share them, and keep the copyright notice.
