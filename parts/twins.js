// "Two swords": things that fit in one hand can be held in the other hand as well.
import './props-arms-tools.js'; import './props-magic-life.js'; import './props-music-food.js'; import './props-tools.js';
import { def, PARTS } from './registry.js';
const ONE = `axe hook sword shortsword katana cutlass brokensword energyblade mace flail whip hammer wrench giantkey boneclub sickle trowel ladle spatula frying-pan cleaver baguette rapier dagger screwdriver scissors carrot
kebab blunderbuss raygun watergun handcannon corn boomerang throwingstar bomb apple banana croissant cookie maracas handbell toy-sword paddle star-wand wand magician-wand torch baton paintbrush lollipop candy-floss popsicle tankard goblet bottle coffee tea lantern pinwheel rose feather-duster`.split(/\s+/);
for (const id of ONE) {
  const p = PARTS.prop.get(id); if (!p || PARTS.near.has('second-' + id)) continue;
  def('near', 'second-' + id, { words: p.words.slice(0, 4).map(w => 'second ' + w).join(', '), tags: p.tags.join(' '), ramp: p.ramp, ramp2: p.ramp2, twin: id, rest: p.carry === 'hold' ? -Math.PI / 2 : -1.05, hand: [18, 9] }, p.draw);
}
