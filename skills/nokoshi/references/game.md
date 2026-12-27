# Delivering and using the sprites

## What export() writes
`name.png`: one row per move, transparent. `name.json`:
```json
{"name":"bim","frame":[176,134],"anchor":[92,122],"faces":"left",
 "moves":{"Walk":{"row":1,"frames":8,"ms":[65,65,65,65,65,65,65,65],"floor_px_per_frame":3}}}
```
`anchor` is the middle of the feet on the floor line. GIFs are previews only: GIF time runs in 10 ms steps, so use the JSON for exact timing.

## In a canvas game
```js
function drawChar(g, img, d, move, t, x, y, scale, faceRight) {      // t: ms since the move began
  const m = d.moves[move], total = m.ms.reduce((a, b) => a + b, 0); let u = t % total, f = 0;
  while (u >= m.ms[f]) u -= m.ms[f++];
  const [w, h] = d.frame, [ax, ay] = d.anchor;
  g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(faceRight ? -scale : scale, scale);
  g.drawImage(img, f * w, m.row * h, w, h, -ax, -ay, w, h); g.restore(); return f;
}
```
- Whole-number scales. Round the position after the camera, or edges shimmer.
- Walk speed: `floor_px_per_frame * scale / 0.065` px per second. Any other speed makes the feet slide. To go faster, shorten the frame time, don't change the speed alone.
- Hit frame: the first one after the smear. Hitbox: about 60 percent of the width and 80 percent of the height without the hat.
- Hats and props reach far outside the body, so sort by the anchor's y, not by the cell.
- Mirrored characters are lit from the right and lettering reads backward. For a star, export a second sheet with the letters flipped back.

Unity: Point filter, no compression, pivot = anchor. Godot: texture filter Nearest, per-frame durations from `ms`. Phaser: `pixelArt: true`, origin = anchor / frame. These three are standard settings that haven't been tested with these sheets.

## For an editor such as Dotmate
Name layers while drawing, `f.add(part,'d','hat')`, then:
```python
for name, a in frame.split().items(): ...     # index arrays, bottom to top; 0 is empty, k is R64[k-1]
```
Stacked again, the layers give exactly the original frame. Pixels hidden behind another part aren't included. For text rows use `''.join('.' if v==0 else ALPHA[v-1] for v in row)`.

## A page to show them
```
python3 viewer.py page.html "Title" out/bim out/lettro
```
One file, nothing loaded from the network. Publish it as an artifact when somebody wants to see or share the characters. When there already is a cast page, add the new character there and keep everyone who is on it.

## A GIF for posting
Two or three characters, each on its own flat coloured panel from the palette, actions staggered by about 0.7 s, all returning to idle before the loop point. 1200 to 1500 px wide, whole-number scale, 5 to 6 seconds.
