// The vocabulary that isn't a part: colours, materials, moods, sizes, patterns and the little words that say where a thing goes.
// Everything is a plain table on purpose, so that adding a word is a one-line change.
const table = s => { const o = {}; for (const line of s.trim().split('\n')) { const i = line.indexOf(':'), v = line.slice(0, i).trim(); for (const w of line.slice(i + 1).split(',')) if (w.trim()) o[w.trim()] = v; } return o; };

/** word: ramp */
export const COLORS = table(`
red: red, crimson, scarlet, blood red, bright red, fire engine red, tomato red
raspberry: ruby, ruby red, magenta, fuchsia, hot pink, dark pink, cerise, raspberry, neon pink
wine: maroon, burgundy, dark red, deep red, wine red, oxblood
brick: brick red, brick coloured
rust: rust, rust coloured, auburn
coral: coral, salmon, salmon pink
orange: orange, tangerine, bright orange, dark orange, burnt orange
mustard: amber
yellow: yellow, lemon yellow, bright yellow, neon yellow, canary yellow
gold: gold, golden, dark yellow, light gold
mustard: mustard, mustard yellow, ochre
cream: cream, ivory, off white, eggshell, light yellow, pale yellow, vanilla
sand: beige, sandy, sand coloured, light brown, fawn
straw: straw coloured, blond, blonde, light blonde
khaki: khaki
leather: brown, warm brown, tan, caramel, chestnut
chocolate: dark brown, deep brown, chocolate brown, coffee brown
olive: olive, olive green, army green
green: green, bright green, emerald, emerald green, grass green
lime: lime, lime green, neon green, light green, acid green
mint: mint, mint green, jade, pale green, seafoam, pastel green
forest: forest green, dark green, bottle green, pine green, deep green
moss: moss green, mossy green
sage: sage, sage green, grey green, gray green
teal: teal, turquoise, blue green, dark teal
aqua: aqua, cyan, aquamarine, bright blue
sky: sky blue, light blue, baby blue, pale blue, pastel blue, powder blue
blue: blue, azure, cobalt, cobalt blue, royal blue
navy: navy, navy blue, dark blue, midnight blue, deep blue
indigo: indigo, blue violet
violet: purple, violet, bright purple, amethyst
plum: plum, dark purple, deep purple, aubergine, eggplant
lilac: lilac, lavender, light purple, pale purple, pastel purple
mauve: mauve, dusty pink, dusty purple
pink: pink, bubblegum pink
rose: light pink, pale pink, baby pink, pastel pink, blush pink, rose pink, rosy
peach: peach, peachy, apricot, nude
white: white, snow white, snowy white, pure white, bright white
black: black, jet black, pitch black, ebony, inky black
slate: charcoal, dark grey, dark gray, slate grey, slate gray, slate
ash: grey, gray, ash grey, ashen, mouse grey
silver: silver, silvery, light grey, light gray, chrome
steel: steel grey, steel blue, gunmetal
copper: copper, coppery, bronze, ginger
brass: brass, brassy
toxic: radioactive green, toxic green, slime green
ice: ice blue, icy blue, frosty blue
night: night blue, starry blue
`);
/** What something is made of: word: ramp, and a texture for some of them. */
export const MATERIALS = table(`
wood: wood, wooden, oak, timber
slate: stone, rock, rocky, granite, marble grey
white: marble, porcelain, snow, snowy, sugar
gold: solid gold, pure gold, gilded, gold plated
silver: solid silver, silver plated
steel: metal, metallic, steel, iron, tin, aluminium, aluminum
copper: rusty copper, polished copper, bronze metal
brass: clockwork, steampunk
rust: rusty, rusted, rusting
ice: ice, icy, frozen, frost, frosty, glass, diamond
lava: lava, magma, molten, volcanic
aqua: crystal, crystalline, gem, gemstone
cream: paper, papery, parchment, origami, wax, waxen
khaki: cardboard, burlap, sackcloth
leather: leather, leathery
wool: wool, woollen, woolen, knitted, yarn, cotton, felt
bone: bone, bony, skeletal
lime: jelly, slimy, goo, gooey, gelatin
pink: bubblegum, candy, marshmallow, candy floss
chocolate: chocolate, mud, muddy
moss: moss, mossy
forest: leaves, leafy, grass, vines
sand: sand, clay, terracotta
night: shadow, shadowy, darkness, starlight, night sky
sky: cloud, water, watery
`);
export const TEXTURE = { wood: 'bands', wooden: 'bands', oak: 'bands', timber: 'bands', leaves: 'leafs', leafy: 'leafs', crystal: 'diamonds', crystalline: 'diamonds', starlight: 'stars', 'night sky': 'stars', knitted: 'bands' };
/** word: pattern of the kit */
export const PATTERNS = table(`
stripes: striped, stripes, stripy, stripey, stripe, with stripes
pinstripes: pinstripe, pinstriped, pinstripes
bands: hooped, banded, hoops
diagonal: diagonal stripes, candy cane, candy striped, barber pole
dots: spotted, dotted, spots, dots, speckled, freckled pattern
polka: polka dot, polka dots, polka dotted, polkadot, big dots
checks: checked, checkered, chequered, checkerboard, checks, gingham
plaid: plaid, tartan, flannel, lumberjack pattern
argyle: argyle, harlequin
zigzag: zigzag, zig zag, chevron, zigzags
waves: wavy lines, waves pattern, wave pattern, wavy pattern
camo: camo, camouflage, camouflaged
leopard: leopard print, leopard spots, leopard spotted, cheetah print, animal print
tiger: tiger stripes, tiger striped, tiger print, zebra stripes, zebra striped, zebra print
cow: cow print, cow spots, cow pattern, patches of black
lace: lace, lacy
sprinkles: sprinkles, confetti pattern, speckles
scales: scaly, scaled, scales, fish scales
quilted: quilted, padded
patchwork: patchwork, patched, patchy, patched up
circuit: circuits, circuit board, circuitry, circuit
rainbow: rainbow, rainbow coloured, rainbow colored, multicoloured, multicolored, multi coloured, multi colored, colourful, colorful, tie dye, tie dyed
hearts: heart pattern, hearts pattern, covered in hearts, heart print
stars: starry, star pattern, star spangled, covered in stars, star print, stars pattern
flowers: flowery, floral, flower print, flower pattern, covered in flowers, daisy print
moons: moon pattern, crescent moons, moons and stars
pluss: plus signs, cross pattern
diamonds: diamond pattern, diamonds pattern
skulls: skull pattern, skull print, covered in skulls
paws: paw print, paw prints
leafs: leaf pattern, leaf print, leafy pattern
drops: raindrop pattern, droplets, teardrop pattern
notes: music note pattern, covered in music notes, music notes pattern
fishs: fish print, fish pattern
bolts: lightning pattern, lightning print, bolt pattern
eyes: covered in eyes, eye pattern
bones: bone pattern, bone print
`);
/** Expressions. mood is the eyes, brow the eyebrows. */
const MOOD = s => { const o = {}; for (const l of s.trim().split('\n')) { const [v, w] = l.split(':'), [mood, brow, mouth, nap] = v.trim().split(/\s+/); for (const x of w.split(',')) o[x.trim()] = { mood, brow, mouth, tags: nap ? [nap] : [] }; } return o; };
export const MOODS = MOOD(`
calm up grin: happy, cheerful, smiling, smile, big smile, smiley, laugh, giggling, happier, jolly, merry, joyful, friendly, kind, cheery, sunny, optimistic, nice, sweet natured, warm hearted, proud, welcoming, laughing, grinning, glad
happy up smile: blissful, content, peaceful, serene, gentle, eyes closed, closed eyes, meditating, zen, relaxed, chill
angry angry frown: angry, grumpy, frown, frowning, scowl, angrier, furious, cross, mean, enraged, bad tempered, cranky, raging, annoyed, stern, strict, surly, hot headed, short tempered, scowling, irritable
half sad frown: sad, gloomy, melancholy, depressed, miserable, lonely, heartbroken, unhappy, moody, mournful, crying, weeping, cry, pouting, sadder, feeling down, down in the dumps
half calm flat: sleepy, tired, lazy, exhausted, drowsy, bored, dozy, weary, unimpressed, yawning, half asleep, deadpan
scared sad wavy: scared, frightened, nervous, anxious, terrified, afraid, worried, shy, timid, cowardly, panicking, awkward, clumsy, skittish
wide up open: surprised, shocked, amazed, excited, curious, astonished, hyper, energetic, wide eyed, enthusiastic, eager, startled
star up open: starry eyed, starstruck, dazzled, overjoyed, ecstatic, star struck
love up smile: in love, lovestruck, romantic, love sick, adoring, lovesick
keen flat flat: serious, brave, determined, fearless, heroic, focused, courageous, confident, cool, bold, stoic, tough, fierce, noble, loyal, silent, intense
keen angry smirk: evil, wicked, sinister, villainous, menacing, scheming, cunning, devious, ruthless, creepy, cruel, sly, plotting, nasty
half up smirk: smug, cocky, arrogant, sarcastic, vain, snobby, posh, fancy pants, haughty, suave, flirty, charming, cheeky
calm up tongue: silly, goofy, playful, mischievous, naughty, funny, joking, daft, cheeky grin, sticking tongue out, tongue out, whimsical, quirky
dizzy sad wavy: dizzy, confused, drunk, dazed, bewildered, seasick, sick, ill, poisoned, woozy
wide angry grit: crazy, insane, mad, manic, deranged, unhinged, wild eyed, stressed, bonkers, eccentric
calm calm smile: calm, wise, patient, thoughtful, clever, smart, quiet, intelligent
`);
/** Sizes and ages: word: build of the body */
export const BUILDS = table(`
child: child, kid, small, little, tiny, short, young, baby, toddler, miniature, mini, teeny, smaller, younger, shorter, pint sized, petite, boy, girl, little boy, little girl, little kid, schoolboy, schoolgirl, orphan, youngster, wee
elder: old, older, elderly, ancient, aged, grandma, grandpa, grandmother, grandfather, granny, gran, grandad, granddad, nana, hunched, senior, old man, old woman, old lady, pensioner, crone, elder, wrinkly, wizened, retired
stout: fat, chubby, plump, fatter, chubbier, rounder, heavier, chonky, thicc, round, big bellied, stout, tubby, chunky, heavy, portly, stocky, wide, rotund, pot bellied, overweight, squat, pudgy
lanky: tall, thin, taller, thinner, skinnier, slimmer, skinny, slim, lanky, slender, long legged, gangly, scrawny, bony figure, lean, willowy, stick thin
hero: muscular, strong, stronger, more muscular, swole, ripped, athletic, buff, broad shouldered, sporty, fit, well built, toned, mighty
brute: huge, hulking, bigger, larger, huger, burly, beefy, massive, big, large, bulky, enormous shoulders, brawny
giant: giant, gigantic, enormous, colossal, towering, titanic, humongous, mountain sized, building sized
`);
/** People words that say nothing about a job: what they hint at. */
export const PEOPLE = { man: { m: 1 }, male: { m: 1 }, female: { f: 1 }, bro: { m: 1 }, gurl: { f: 1, build: 'child' }, 'soccer mom': { f: 1, tags: ['sport'] }, guy: { m: 1 }, gentleman: { m: 1, tags: ['gentleman'] }, dude: { m: 1 }, bloke: { m: 1 }, fella: { m: 1 }, lad: { m: 1, build: 'child' }, boy: { m: 1, build: 'child' }, woman: { f: 1 }, lady: { f: 1, tags: ['elegant'] }, gal: { f: 1 }, lass: { f: 1 }, girl: { f: 1, build: 'child' }, person: {}, human: {}, someone: {}, somebody: {}, character: {}, hero: { tags: ['hero'] }, heroine: { f: 1, tags: ['hero'] }, individual: {}, figure: {}, fellow: { m: 1 }, chap: { m: 1 }, dad: { m: 1, tags: ['home'] }, father: { m: 1, tags: ['home'] }, mum: { f: 1, tags: ['home'] }, mom: { f: 1, tags: ['home'] }, mother: { f: 1, tags: ['home'] }, uncle: { m: 1 }, aunt: { f: 1 }, auntie: { f: 1 }, teenager: { tags: ['young', 'street'] }, teen: { tags: ['young', 'street'] }, adult: {}, brother: { m: 1 }, sister: { f: 1 }, being: {}, adventurer: { tags: ['adventure', 'travel'] }, grandma: { f: 1, build: 'elder' }, granny: { f: 1, build: 'elder' }, grandmother: { f: 1, build: 'elder' }, nana: { f: 1, build: 'elder' }, gran: { f: 1, build: 'elder' }, crone: { f: 1, build: 'elder' }, grandpa: { m: 1, build: 'elder' }, grandfather: { m: 1, build: 'elder' }, grandad: { m: 1, build: 'elder' }, granddad: { m: 1, build: 'elder' }, 'old man': { m: 1, build: 'elder' }, 'old woman': { f: 1, build: 'elder' }, 'old lady': { f: 1, build: 'elder' }, kid: { build: 'child' }, child: { build: 'child' }, toddler: { build: 'child' }, baby: { build: 'child' }, 'little boy': { m: 1, build: 'child' }, 'little girl': { f: 1, build: 'child' }, schoolboy: { m: 1, build: 'child', tags: ['school'] }, schoolgirl: { f: 1, build: 'child', tags: ['school'] }, orphan: { build: 'child', tags: ['poor'] }, youngster: { build: 'child' }, elder: { build: 'elder', tags: ['wise'] }, pensioner: { build: 'elder' }, senior: { build: 'elder' } };
/** Colours of people. "a woman with dark skin", "a pale boy". Skin words are the ones the kit has tones for. */
export const SKINS = table(`
porcelain: pale skin, pale, very pale, porcelain skin, ghostly pale
peach: light skin, fair skin, light skinned, fair skinned, white skin, pink skin tone
tan: tan skin, tanned, tanned skin, olive skin, olive skinned, golden skin tone, sun tanned, sunburnt
brown: brown skin, brown skinned, medium skin, brown
deep: dark skin, dark skinned, deep brown skin, black skin, very dark skin
`);
export const HUMAN = ['porcelain', 'peach', 'peach', 'tan', 'tan', 'brown', 'brown', 'deep', 'deep'];
/** Where somebody comes from: the skin tones to choose from when none was named. */
export const FROM = table(`
brown deep deep: african, somali, nigerian, kenyan, ghanaian, ethiopian, senegalese, zulu, maasai, ugandan, sudanese, congolese, jamaican, haitian
peach peach tan: japanese, korean, chinese, mongolian, taiwanese, asian, inuit, tibetan
tan tan brown: indian, pakistani, bangladeshi, sri lankan, nepali, mexican, peruvian, colombian, arab, egyptian, moroccan, turkish, persian, iranian, native american, polynesian, maori, samoan, hawaiian islander, indonesian, thai, vietnamese, filipino, filipina, spanish, greek
porcelain peach peach: scottish, irish, norwegian, swedish, danish, finnish, icelandic, german, polish, russian, ukrainian, dutch
peach tan brown deep: american, brazilian, cuban, french, british, english, italian, australian, canadian, muslim, jewish, hindu, buddhist, christian
`);
export const HAIR = table(`
straw: blond, blonde, fair haired, fair, golden
copper: ginger, redhead, red headed, red haired, auburn, strawberry blonde
chocolate: brunette, dark haired, brown
silver: silver haired, gray, grey, silver, salt and pepper
white: white haired, white
black: black haired, raven, raven black
`);
export const HAIRS = ['black', 'black', 'chocolate', 'chocolate', 'leather', 'copper', 'straw', 'rust', 'slate', 'white'];
/** Places, times, moods of a world: word: tags. These steer whatever wasn't described. */
/** Words that are understood and change nothing: 'down syndrome' says nothing about the clothes or the mood. */
const NEUTRAL = ['down syndrome', 'downs syndrome', 'trisomy 21', 'non binary', 'nonbinary', 'enby'];
export const THEMES = (() => { const o = {}; for (const w of NEUTRAL) o[w] = []; for (const l of `
sea water beach: ocean, sea, underwater, nautical, marine, seaside, coastal, aquatic, deep sea
beach summer: beach, tropical, summer, holiday, vacation, hawaii, hawaiian, island
forest nature: forest, woods, woodland, jungle, nature, wilderness, rainforest
mountain adventure cold: mountain, mountains, alpine
desert hot: desert, dunes, sahara
winter cold cosy: winter, snow, arctic, polar, christmas, xmas, antarctic, holidays, festive
spooky night undead: halloween, spooky, haunted, gothic, goth, graveyard, creepy place, horror
night dark: night, midnight, nighttime, moonlit, nocturnal, dark
space sky: space, outer space, galaxy, cosmic, galactic, sci fi, scifi, science fiction, futuristic, future, interstellar, astral, celestial
machine steam: steampunk, victorian machine, mechanical, industrial, factory
robot machine space: cyberpunk, cyber, high tech, hi tech, digital, techno, neon, virtual
medieval fantasy: medieval, middle ages, fantasy, fairytale, fairy tale, storybook, dungeon, rpg, mythical, legendary
magic fantasy: magical, magic, enchanted, mystical, mystic, arcane, bewitched, cursed
west desert: wild west, western, old west, frontier
city street: city, urban, street, downtown, town, new york, tokyo, london, paris
farm nature: farm, countryside, village, rural, country, barn
school young: school, college, university, classroom
retro party: retro, seventies, eighties, nineties, 80s, 70s, 90s, disco era, vintage, old fashioned, 1920s, 20s, victorian
circus party: circus, carnival, fairground, funfair
party cute: party, birthday, celebration
food kitchen: kitchen, restaurant, cafe, food, diner, bakery
garden spring: garden, spring, springtime, gardening
autumn forest: autumn, fall, harvest
elegant rich: elegant, fancy, posh clothes, classy, glamorous, rich, wealthy, luxurious, stylish, fashionable, chic, sophisticated
poor travel: poor, homeless, ragged, scruffy, shabby, tattered, messy, dirty, ragtag, scrappy
cute sweet: cute, adorable, kawaii, sweet, lovely, pretty, beautiful, fluffy, cuddly, dainty
war strong: warrior like, battle, battle worn, battle hardened, war, scarred, armored, armoured, combat, tough looking
stealth night: stealthy, sneaky, secret, undercover, mysterious, hidden, masked figure
nature flower: nature loving, natural, organic, earthy, hippie, hippy, bohemian, boho
punk street music: punk, grunge, emo, metalhead, heavy metal, rebellious, edgy, alternative
sport strong: sports, sporty type, gym, fitness, olympic
holy light: holy, heavenly, divine, sacred, angelic, blessed
science school: science, scientific, nerdy, geeky, nerd, geek, bookish, brainy
travel adventure: travelling, traveling, wandering, wanderer, nomadic, nomad, exploring, roaming, on a journey, adventurous
royal rich: royal, regal, imperial, noble born, majestic
plain: simple, plain, minimal, basic, ordinary, normal, everyday, casual, average
rich detail: detailed, elaborate, intricate, ornate, extravagant, over the top, crazy detailed, complex, extra, decorated
music stage: musical, singing, dancing, performing
sweet candy food: sugary, candy land, dessert`.trim().split('\n')) { const [t, w] = l.split(':'); for (const x of w.split(',')) o[x.trim()] = t.trim().split(' '); } return o; })();
/** Words that only hold a sentence together. */
export const FILL = new Set(`cord cluster a an the of and or & to for by at is are was were be been being am it its it's this that these those there here he she they them him her his hers their theirs who whose whom which what where when while as so but if then than too also very really quite rather pretty super extremely just only some any every each all both either lot lots bit little bunch kind sort type style like looks look looking looked seems seem appears make makes made create creates draw design generate give gives show please want wants i'd i i'm me my we our you your can could would should will must may might do does did done have has had having get gets got one ones thing things something stuff around about into onto out up down over under off from through across along between behind before after inside outside near next always never sometimes often usually maybe perhaps not character sprite guy pixel art nokoshi cool nice awesome great good best amazing epic badass sick lovely new own another other more most many much few several extra bright shiny sparkly glowing glittering glittery worn weathered battered homemade handmade loose tight open closed beautiful handsome gorgeous vibrant matching single double triple pair set full empty hidden actually basically literally totally completely covered decorated filled dressed wearing holding carrying wields wielding uses using used with without in on no who's he's she's they're lives live living loves love likes loving works working worked walks walking runs running stands standing sits sitting goes going comes coming named called name turned turn body head face hand hands arm arms leg legs shoulder shoulders back front side top left right end part parts way ever once day time place world home land kingdom planet earth from born raised trying tries try thinks think thinking knows know believes wishes dreams dreaming hopes sells selling sell travels fights fighting fight protects protecting guards guarding eats eating drinks drinking plays playing sings dances collects collecting hunts hunting hunt catches catching steals stealing keeps keeping brings bringing hides hiding flies flying swims swimming rides riding floats floating follows following followed accompanied by together friend friends best pet pets buddy sidekick partner companion coloured colored colour color colours colors dark light deep pale big small tiny huge long short thick thin`.split(/\s+/));
/** Complementary partners: for every ramp, the ones that look good beside it. First ones are the safest. */
export const PARTNERS = {
  red: 'cream navy teal gold', raspberry: 'teal cream indigo yellow', wine: 'gold sage cream sky', brick: 'teal cream sky mustard', rust: 'teal navy cream mint', coral: 'teal navy cream indigo', orange: 'navy teal violet cream', yellow: 'violet blue plum teal', gold: 'indigo wine navy violet', mustard: 'navy teal plum wine', cream: 'red teal rust indigo', sand: 'navy rust teal plum', straw: 'blue forest red violet', khaki: 'rust orange navy raspberry', leather: 'sky teal mustard cream', chocolate: 'mint pink gold sky', wood: 'mint sky mustard red', olive: 'orange cream raspberry sky', green: 'yellow plum cream red', lime: 'plum indigo raspberry navy', mint: 'coral plum chocolate rust', forest: 'gold coral cream orange', moss: 'rust cream lilac mustard', sage: 'wine rust plum cream', toxic: 'plum black violet night', teal: 'orange coral cream mustard', aqua: 'coral plum yellow raspberry', sky: 'rust yellow brick wine', blue: 'orange yellow cream coral', navy: 'orange gold coral cream', indigo: 'gold orange mint pink', violet: 'yellow lime mint gold', plum: 'mint gold lime aqua', lilac: 'forest indigo gold wine', mauve: 'teal gold navy cream', pink: 'teal navy chocolate forest', rose: 'teal wine indigo forest', peach: 'teal navy plum rust', white: 'red blue teal raspberry', black: 'red gold lime raspberry', slate: 'orange yellow aqua coral', ash: 'raspberry yellow teal orange', silver: 'blue raspberry violet teal', steel: 'red orange yellow teal', iron: 'orange gold lava lime', copper: 'teal indigo mint cream', brass: 'wine navy forest plum', bone: 'plum wine teal black', ice: 'indigo coral plum navy', night: 'gold ice lilac yellow', lava: 'slate black gold cream', wool: 'rust forest navy wine',
};
/** Ramps that look alike. Two neighbours on a body should not come from the same family. */
export const FAMILY = (() => { const o = {}; 'red raspberry wine brick lava coral|orange rust copper|yellow gold mustard brass straw|cream sand bone wool white peach|leather chocolate wood khaki|olive moss sage|green lime forest toxic mint|teal aqua|sky blue ice|navy indigo night|violet plum lilac mauve|pink rose|black slate iron|ash silver steel'.split('|').forEach((l, i) => l.split(' ').forEach(k => { o[k] = i; })); return o; })();
/** Whole outfits of colour: main, second, accent, metal, trousers, boots, and what they suit. */
export const PLANS = `
teal mustard red gold navy leather | adventure travel sea
rust cream teal brass navy leather | forest work farm autumn
navy orange cream gold slate chocolate | sea city work
indigo gold raspberry gold plum black | magic night royal
violet lime yellow gold indigo black | magic party mischief
red cream navy gold navy black | royal circus hero
forest gold coral brass leather chocolate | forest nature medieval
plum mint gold silver night black | spooky night villain elegant
sky yellow red silver blue rust | sky young summer cute
coral teal cream gold indigo leather | beach summer sweet
mustard plum teal brass chocolate leather | craft retro cosy
black red gold gold slate black | villain vampire punk music
white blue red silver sky slate | science space sport
pink teal cream gold raspberry chocolate | cute sweet party romance
olive orange cream brass khaki leather | desert travel war garden
steel orange aqua steel slate iron | robot machine space
sage wine cream brass olive leather | old garden farm wise
blue yellow red gold navy leather | school young hero street
wine sage gold gold black chocolate | elegant rich vampire old
mint rust raspberry copper forest chocolate | spring garden food sweet
cream red teal gold leather rust | kitchen food home
khaki red sky steel olive leather | war work desert
lilac indigo yellow silver violet plum | magic sweet night star
slate yellow teal steel black iron | city work stealth
ice indigo coral silver navy slate | winter cold sky
lava slate gold gold black iron | hot fantasy monster war
brick sky cream brass chocolate leather | work city craft
aqua raspberry yellow silver indigo navy | beach music party space
night ice gold silver indigo black | night space stealth magic
chocolate pink cream gold leather rust | sweet food cosy`.trim().split('\n').map(l => { const [p, t] = l.split('|'), [a, b, d, m, pants, boots] = p.trim().split(' '); return { a, b, d, m, pants, boots, tags: t.trim().split(' ') }; });
/** What people wear and carry on an ordinary day, by part id. any: everybody; grown, kid, old: by age; m and f: clothes that go with that word.
 * whim is the one big odd hat this style is known for. compose() picks from here when no job, creature or costume was asked for. */
const DAY = s => { const o = {}; for (const l of s.trim().split('\n')) { const [k, v] = l.split(':'); o[k.trim()] = v.trim().split(/\s+/); } return o; };
export const EVERYDAY = {
  outfit: DAY(`
any: tshirt hoodie jumper sweater bomber raincoat denimjacket coat flannel dungarees tracksuit puffer polo
grown: biker trench waistcoat cardigan sweatervest poncho hawaiian apron dashiki tiedye
m: suit tanktop
f: sundress blouse sundress sundress blouse gown
kid: school sailor onesie pyjamas
old: cardigan sweater sweatervest waistcoat trench dressinggown`),
  hat: DAY(`
any: beanie baseball backwardscap newsboy fisherman garden headphones sunglasseshead bandana scout ushanka farmer
grown: bowler fedora beret tophat boater visor explorer deerstalker
f: widehat flowercrown hairbow beret garden
kid: propeller partyhat catears bunnyears bearhood froghood foxhood pandahood dinohood
old: bowler newsboy fedora beret`),
  whim: DAY(`
any: teapot teacup birdsnest pottedplant books birthdaycake cupcake pancakes fishbowl bonsai cottage umbrella yarn giantflower mushroom fruitbasket hotairballoon sailingship railway crescentmoon sunface stormcloud donut icecream pineapple watermelon lighthouse windmill flowergarden openbook cuckooclock leafhat acorn snowglobe carousel treehouse burger ramen beehive`),
  hair: DAY(`
any: short`),
  neck: DAY(`
any: scarf bandana heroscarf neckheadphones camera
grown: ascot binoculars turtleneck
m: necktie bowtie
f: bigbow pearls amulet
kid: bigbow hooddown whistlecord
old: scarf bowtie`),
  feet: DAY(`
any: boots sneakers hiking wellies
grown: clogs sandals cowboyboots
m: spats
f: maryjanes heels platforms
kid: rollerskates bunnyslippers socks maryjanes
old: slippers spats`),
  prop: DAY(`
any: umbrella book camera map balloon flag sunflower bouquet ice-cream apple watermelon lantern letter fishingrod guitar ukulele kite wateringcan
grown: coffee tea newspaper shopping-bag briefcase suitcase baguette phone laptop croissant broom closed-umbrella
f: parasol handbag rose fan
kid: lollipop balloons pinwheel yoyo teddy paper-plane skateboard toy-sword bubble-wand candy-floss butterflynet slingshot crayon
old: cane cane newspaper tea yarn`),
  near: DAY(`
any: flower-basket book-arm balloons notebook apple teddy donut
grown: mug groceries suitcase birdcage guitar-case soda-can
f: handbag
kid: teddy skateboard lunch-box soda-can
old: mug book-stack`),
  back: DAY(`
any: backpack backguitar catpack
grown: hugepack vegbasket
kid: balloons`),
  extra: DAY(`
any: glasses freckles blush squareglasses earbuds
grown: sunglasses beautymark hoopearring
f: lipstick dangleearring
kid: plaster cheekplaster lollipop bubblegum
old: halfmoon hearingaid`),
  hang: DAY(`
any: keys pouch canteen tinmug luckycharm
grown: pocketwatch foldingfan cassette
kid: yoyo teddy carrots`),
  deco: DAY(`
any: feather daisy rose pins hatticket sprig clover tinyflag cherries bouquet`),
  companion: DAY(`
any: duckling owl canary chick pigeon cat blackcat puppy rabbit hamster mouse guineapig hedgehog turtle goldfish frog snail squirrel foxcub piglet lamb butterfly ladybird caterpillar sparrow corgi tinydog ferret redpanda otter sprout rubberduck papercrane teacup`),
};
/** Clothes that go with "she": not picked by chance for a man, although anybody can ask for them. */
export const HERS = new Set('sundress gown blouse tutu wedding princess petaldress nurse sari mermaid showdancer witch tiara hennin hairbow heels ballet maryjanes lipstick eyeshadow pearls handbag parasol featherboa pigtails puffs updo'.split(' '));
/** Animals and things whose own top says what they are: they get no hat unless somebody asks. */
export const TOPS = new Set('pineapple alarmclock cupcake icecream popsicle tree flower carrot cactus onion strawberry tomato pumpkin mushroom crown candle bulb lamp streetlamp lighthouse house tower umbrella sprout sun moon star cloud snowman unicorn rooster peacock triceratops chess'.split(' '));
