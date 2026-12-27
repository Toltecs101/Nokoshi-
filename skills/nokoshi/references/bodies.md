# Bodies that aren't people

Look at the closest cast member first with `study.py zoom` and `study.py strip`.

| Body | Cast examples | Moves to study |
|---|---|---|
| Four legs | kon, wolla, oolong, poltra | kon Trot, kon Gallop, wolla Stroll |
| Many legs or arms | takko, sandro, kuku, polka | takko Shuffle |
| Floating | linen, glitz, orbi | linen Drift |
| Winged | folio, pikka | folio Flap |
| Long | zib, polka | zib Swim |
| Object with a face | presso, dubb, klak, strobo, grabbo | |

## Four legs
`trot_feet(i,step)` returns near front, near back, far front, far back. Diagonal pairs move together. Add each leg's own x offset. Far legs use the ramp two steps down, or four legs turn into a tangle.

Gallop, 6 frames at 60 to 65 ms, from `gallop(i)`: gather, push off the back legs, stretch, stretch in the air, land on the front legs, fold the back legs under. The body really changes length: about .82 when gathered, 1.28 at full stretch. Redraw it at that length. Pitch the front up on the push and down on the landing. Head stays the calmest part; ears and tail do the opposite of the body, two frames late.

Front legs bend backward at the wrist, back legs forward at the knee and back at the heel. At this size one bend is enough: `path(smooth([hip,knee,foot]))` with the knee 2 px back for the front leg, 2 to 3 px forward for the back.

## Many legs
No two move together. Give leg k the phase `k/n` plus a small fixed offset. The step travels along the body like a wave. Keep at least three feet on the floor.

## Floating
Bob 2 to 3 px on a slow sine of 16 to 24 frames, shadow widening when low. Lower edges trail: the hem or the tentacle tips lag 3 to 4 frames. Lean into travel. There is no contact frame, so weight comes from drag alone.

## Wings
`wing(cv,x,y,L,a,spread)`. Flap in 6 to 9 frames: fast down (2 to 3 frames, spread 1), slow up (4 to 5 frames, half folded). The body rises on the downstroke. Far wing darker and one frame ahead.

## Long bodies
A chain of 8 to 14 points; each point takes the position of the one before it, 1 to 2 frames later. Draw as `path(smooth(points))` with a shrinking radius, then scales or teeth along it. The head leads and stays level.

## Objects with a face
- Start from the object and keep its real construction: hinges hinge, springs coil, glass shows what's inside.
- Find the animal in it: a slot is a mouth, a dial is an eye, a handle is a tail.
- Stiff materials don't bend. Rulo, a folding rule, only rotates at his pins. Squash belongs to soft things; give hard ones a hop, a rattle, or one frame of `ring()`.
- Its function is its attack: it staples, irons, folds, shatters and reassembles.

## Two bodies as one character
Rider and mount, puppeteer and puppet, someone and their shadow. Separate `draw` functions, separate clocks, one shared anchor point. The second follows the first by 1 to 3 frames, and disagrees with it at least once per attack.
