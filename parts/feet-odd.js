// Shoes nobody expects. rows: pixels as text, toe on the LEFT, the last row on the floor.
// a b c d: light to dark of the shoe's ramp. H W white, S w grey, e maroon, and y r g p k n o v: yellow red green pink black blue orange violet.
import { def } from './kit.js';
const shoe = (id, words, tags, rows, o = {}) => def('feet', id, { words, tags, rows: rows.trim().split('\n').map(t => t.trim()), ...o });
shoe('ballet', 'ballet shoes, ballet slippers, pointe shoes, ballerina shoes', 'elegant stage music', `
..p.bc..
..bpbc..
..p.bc..
.aabbc..
aabbbbc.
.dd..d..`, { ramp: 'pink' });
shoe('bunnyslippers', 'bunny slippers, rabbit slippers, fluffy slippers', 'cute sleepy home', `
.WW.WW....
.WpWWp....
.WWWWWSS..
WkWWkWWSS.
pWWWWWWWSS
.SWWWWSSSS`, { fixed: true });
shoe('duckslippers', 'duck slippers, rubber duck shoes, ducky slippers', 'cute home funny water', `
..aaa.....
.akabb.bb.
ooaabbbbbc
.oabbbbbcc
..bbbbbcc.`, { ramp: 'yellow' });
shoe('clownshoes', 'clown shoes, giant shoes, big shoes, oversized shoes', 'circus funny', `
.......abbc..
......rabbcr.
..aabbbWbbcc.
.aHabbbbWbccc
aaabbbbbbbccc
WWWWWWWWWWWWW`, { ramp: 'red' });
shoe('cowboyboots', 'cowboy boots, riding boots, spurs, western boots', 'west desert', `
..aybbcc..
..abybbcc.
..abbyccc.
.aabbbccc.
aabbbbbccy
ddd..ddddy`);
shoe('wellies', 'wellies, wellington boots, rubber boots, rain boots, gumboots, galoshes', 'farm water garden sea', `
.WWWWWWWW.
..aHbbbcc.
..aHbbbcc.
..aabbbcc.
.aabbbbccc
aHbbbbbccc
SSSSSSSSS.`, { ramp: 'yellow' });
shoe('platforms', 'platform boots, platform shoes, disco shoes, platforms', 'stage retro street music', `
..aabbbcc.
.aabbbbcc.
aHabbbbccc
WWWWWWWWWW
rrrrrrrrrr
WWWWWWWWWW
kk.k.kk.kk`);
shoe('rocketboots', 'rocket boots, jet boots, hover boots', 'space future hero science', `
..aHbbcc..
..abbbccr.
.aabbbccrr
aHabbbbccr
SwSwSwSwS.
.oyo..oyo.
..y....y..`, { ramp: 'steel' });
shoe('springs', 'spring shoes, springs, bouncy shoes, spring boots', 'toy funny science steam', `
..abbbcc..
.aabbbbcc.
aabbbbbccc
ddddddddd.
.wSSSSw...
..SwwwS...
.wSSSSw...`);
shoe('frogboots', 'frog boots, frog shoes, frog wellies', 'cute water nature young', `
.WkWWk.....
.abbbbcc...
.abbabbbcc.
aabbbbbbccc
arrrbbbbccc
.ddddddddd.`, { ramp: 'green' });
shoe('dinofeet', 'dinosaur feet, dino feet, monster feet, clawed feet', 'animal beast prehistoric monster', `
..aabbbc..
.aaabbbcc.
aaabbbbbcc
WbbWbbWccc
W..W..W...`, { skin: true });
shoe('treads', 'tank treads, treads, caterpillar tracks, robot feet', 'robot science future war', `
...aHbbc...
..aabbbcc..
.ddddddddd.
dSkSkSkSkSd
dkwwwwwwwkd
.ddddddddd.`, { ramp: 'steel' });
shoe('cloudslippers', 'cloud slippers, clouds for shoes, cloud shoes', 'weather dream holy sleepy magic', `
...WWW....
.WWWWWWS..
WWWWWWWWS.
WWWWWWSWSS
.SSWSSSSn.`, { fixed: true });
shoe('snowshoes', 'snowshoes, snow shoes, tennis racket shoes', 'winter cold explorer', `
...abbc.....
..aabbcc....
.aabbbccc...
oeoeoeoeoeoe
.eeeeeeeeee.`);
shoe('spats', 'spats, dress shoes, tap shoes, gentleman shoes, smart shoes', 'elegant rich city stage', `
..WWSSSw..
..WkWSSw..
.WWkWSSww.
aHbWWSSwcc
Hbbbbbbbcc
dddddddddd`, { ramp: 'black' });
shoe('maryjanes', 'mary janes, school shoes, buckle shoes, socks and shoes', 'school young elegant', `
...WWSS..
...rWSr..
...WWSS..
.abbWSbc.
aHbbbbccc
dddd..ddd`, { ramp: 'black' });
shoe('witchboots', 'witch boots, striped stockings, stripy stockings, witch shoes', 'magic spooky witch', `
...vvv...
...kkk...
...vvv...
..abbbc..
a.abbbcc.
aabbbbbcc
.ddd...dd`, { ramp: 'black' });
shoe('socks', 'socks, stripy socks, striped socks, just socks, odd socks', 'home sleepy young', `
..rWrWr..
..WrWrW..
..rWrWr..
.aabbbcc.
aabbbbbcc`, { ramp: 'red' });
shoe('paperboats', 'paper boats, paper boat shoes, boats for shoes', 'sea water toy dream', `
.....WS.....
....WWSS....
.W.WWWSSS.S.
.WWWWWWSSSS.
..WWWWWSSS..
n.n..n..n.nn`, { fixed: true });
shoe('cleats', 'football boots, cleats, studded shoes, soccer shoes', 'sport', `
....abc...
..aWbbbc..
.aabWbbbc.
aHbWWbbbcc
yyyyyyyyyy
k.k.kk.k.k`);
shoe('moonboots', 'moon boots, astronaut boots, space boots, ski boots', 'space winter cold', `
.SSSSSSS..
.aHbbbbcc.
.WWWWWWWW.
.aHbbbbcc.
aaHbbbbbcc
wwwwwwwwww
kwkwkwkwkw`, { ramp: 'silver' });
shoe('hiking', 'hiking boots, walking boots, work boots, laced boots', 'explorer nature work mountain', `
..rabrcc..
..arbbccc.
.aabrbbcc.
aHbbbbbccc
kkkkkkkkkk
k.kk.kk.kk`);
shoe('toycars', 'toy cars, car shoes, cars for shoes, race car shoes', 'toy sport funny street', `
....abbc....
..aaaabbc...
.anHaanHbbc.
aaabbbbbbbcc
yabbbbbbbbcr
.kSk....kSk.`, { ramp: 'red' });
shoe('roots', 'root feet, roots, tree roots', 'nature forest plant', `
..abbbc...
..abbbcc..
.aabbbbcc.
aabcbbcbcc
a.bb.bc..c`, { ramp: 'wood' });
shoe('flameboots', 'flaming boots, fire boots, burning boots, lava boots', 'fire hero magic', `
...y...y..
..oyo.oyo.
..oabbbco.
.yoabbbcoo
.oabbbccoo
aabbbbbcco
dddddddddd`, { ramp: 'wine' });
shoe('crystalboots', 'crystal boots, ice boots, glass slippers, glass shoes', 'ice magic winter royal', `
....W.....
..HabW.W..
..Habbcn..
.HabbbccW.
HabHbbbccc
nnnnnnnnnn`, { ramp: 'ice' });
shoe('flowerboots', 'flower boots, flowery boots, flowerpot shoes', 'nature garden spring cute', `
...pyp....
..appbcg..
..aabbcc..
.agbbbpcc.
aabbbbpypc
ddddddddd.`, { ramp: 'forest' });
shoe('slippers', 'slippers, house shoes', 'home sleepy old', `
.WWSSS....
aWSWSSbc..
aabbbbbcc.
dddddddddd`);
shoe('wingedsandals', 'winged sandals, winged shoes, winged boots, flying shoes', 'holy hero magic sky', `
..abbc.WW.
.yabbcWWSW
..abbcWSW.
.yyabbcc..
aayybbbbcc
yyyyyyyyyy`, { skin: true });
