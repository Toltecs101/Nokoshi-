import { def } from './kit.js';
// boot: a shape from engine/draw.js BOOT. ramp fixes the colour, skin: true uses the skin.
def('feet', 'boots', { words: 'boots, leather boots, shoes', tags: 'plain', boot: 'boot' });
def('feet', 'sneakers', { words: 'sneakers, trainers, running shoes, high tops', tags: 'street sport young', boot: 'sneaker', ramp: 'red' });
def('feet', 'clogs', { words: 'clogs, wooden shoes', tags: 'farm craft', boot: 'clog', ramp: 'wood' });
def('feet', 'barefoot', { words: 'barefoot, bare feet, no shoes', tags: 'wild beach', boot: 'bare', skin: true });
def('feet', 'pointed', { words: 'pointed shoes, curly shoes, elf shoes, jester shoes, curled shoes', tags: 'fantasy circus royal', boot: 'pointed' });
def('feet', 'heels', { words: 'heels, high heels, heeled boots', tags: 'elegant stage', boot: 'heel' });
def('feet', 'paws', { words: 'paws, paw feet', tags: 'animal', boot: 'paw', skin: true });
def('feet', 'hooves', { words: 'hooves, hoofs, goat feet', tags: 'animal farm', boot: 'hoof' });
def('feet', 'iceskates', { words: 'ice skates, skates', tags: 'winter sport ice', boot: 'skate', ramp: 'white' });
def('feet', 'sandals', { words: 'sandals, flip flops, geta', tags: 'desert beach summer', boot: 'sandal', skin: true });
def('feet', 'talons', { words: 'talons, bird feet, claws for feet', tags: 'animal bird', boot: 'talon', ramp: 'orange' });
def('feet', 'flippers', { words: 'flippers, fins, swim fins', tags: 'sea water', boot: 'flipper' });
def('feet', 'sabatons', { words: 'armored boots, armoured boots, iron boots, metal boots, sabatons', tags: 'knight robot war', boot: 'iron', ramp: 'steel' });
def('feet', 'furboots', { words: 'fur boots, fluffy boots, snow boots, warm boots', tags: 'winter cold', boot: 'fluffy' });
def('feet', 'bones', { words: 'bone feet, skeleton feet', tags: 'undead spooky', boot: 'boneFoot', skin: true });
def('feet', 'peglegs', { words: 'peg legs, wooden legs, stilts', tags: 'pirate toy', boot: 'peg', ramp: 'wood' });
def('feet', 'rollerskates', { words: 'roller skates, rollerskates, skate shoes', tags: 'street sport retro', boot: 'roller' });
