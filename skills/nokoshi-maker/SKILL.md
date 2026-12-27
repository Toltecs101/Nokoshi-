---
name: nokoshi-maker
description: Turns a plain-English description into a detailed, animated pixel-art character in seconds, using a library of over a thousand hand-coded parts, and draws whatever the library lacks. Exports sprite sheets, timing JSON, GIFs and layers. Use when somebody wants a pixel character, NPC, enemy, hero, animal or monster from a description, many characters at once, variations of one, or a recipe for the Nokoshi maker app. For a showpiece drawn completely by hand, use the nokoshi skill instead.
---
# Nokoshi maker

A character is a small JSON file, a **recipe**. A program without dependencies draws it, animates it (idle, walk, run, attack, power, jump, hurt, cheer, fall) and exports it. Node 18 or newer is all it needs. `MAKER` below stands for `../../bin/nokoshi.mjs`, seen from this file's folder.

## The quick way
```
node MAKER "a grumpy fox wizard in a purple robe with an owl on his shoulder" --out out
```
It prints what it didn't understand. Files: `NAME.png` (one row for each move), `NAME.json` (frame size, anchor, milliseconds, floor speed), `NAME-idle.gif`, `NAME-picture.png`, `NAME.recipe.json`. Other options: `--takes 4` for several versions, `--seed N`, `--gif all`, `--layers Walk`, `--change "make the hat red"` on a recipe file. `--help` lists all.

There are three looks, chosen by the words or with `--look`: `full` (detailed), `early` (one bold idea and a clean shape, such as "a mushroom sumo") and `living` (an animal and an object in one, such as "a snail with a toaster for a shell"). Any of them can have a superpower: "a knight who lives on a postage stamp", "with a wolf for a shadow" (`--list powers`). In a cast, mix them.

**Look at the picture before you hand it over**, enlarged. Then fix what is off: `--change`, or edit the recipe.

## When words aren't enough: write the recipe
This is where you beat the parser, because you understand the whole request and can draw. Do it when the program reports unknown words, when the idea is unusual, or when the first result is plain.

1. `node MAKER --prompt "the description"` prints the recipe format, every part id, every color, and the shape language for drawing new things. Read all of it once.
2. Write the recipe to `NAME.recipe.json`. Use library parts where they fit. Draw what is missing under `"custom"`: a hat, a prop, a badge, a creature on the ground.
3. `node MAKER NAME.recipe.json --out out --scale 6`, look at the picture, improve, repeat. Two or three rounds are normal. A custom drawing that floats, hides the face or looks bare isn't done.

What makes a good one:
- **One strange, specific idea** carries the character: the hat is a working ferris wheel, the knight's shield is a pot lid. Everything else supports it.
- **Big hat, tiny companion.** The silhouette has to read when it is filled in black.
- **Three color families**, not eight. The head should stand out from the hat and the clothes.
- **Custom parts need detail**: 8 to 25 shapes. Big form first, then rims, bands and seams, a surface (`"mat"`), one hard white glint, one small surprise.
- Original designs only. Never a known character, mascot or logo. If someone asks for one, make a new character with the same job or mood.

## Many at once
Write the descriptions yourself, one line each, and vary body, height, main color and finish: four wizards in a row make a boring cast. Run them in one shell loop. Put the pictures side by side and replace the weakest.

## Using the result
Timing, anchors, engine settings and a drawing function: `../nokoshi/references/game.md`. The JSON has the same shape in both skills.

## Adding a part for good
If something is missing that others will want too, add it to the library: read `../../docs/PARTS.md`, draw it in a file in `../../parts/`, run `node ../../tools/index-parts.mjs` and `node ../../tools/check.mjs parts/THEFILE.js`.
