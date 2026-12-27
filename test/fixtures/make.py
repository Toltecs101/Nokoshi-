"""Draws reference scenes with the original Python kit, so test/parity.test.js can prove the JavaScript port puts every pixel in the same place.
Run: python3 make.py KIT_DIR > python-kit.json      (KIT_DIR holds nk.py and parts.py: skills/nokoshi/scripts)"""
import sys, json, itertools
sys.path.insert(0, sys.argv[1])
from parts import *
S={}; W,H=90,80
def scene(n):
    def d(fn): cv=Cv(W,H); q=cv.part(); r=fn(cv,q); a=(r if r is not None else q).a; S[n]=' '.join(f'{len(list(g))}{k}' for k,g in itertools.groupby('.' if v==0 else ALPHA[v-1] for v in a.ravel())); return fn
    return d
scene('ell')(lambda cv,q:q.fill(cv.ell(30.3,25.7,14,9),'e83b3b').fill(cv.ell(60,50,12,5,.6),'4d9be6') and None)
scene('cap')(lambda cv,q:q.fill(cv.cap((10,10),(60,40.5),6,2),'e83b3b') and None)
scene('poly')(lambda cv,q:q.fill(cv.poly(smooth([(10,10),(50,6),(70,40),(30,70),(10,10)],6)),'e83b3b') and None)
scene('rows')(lambda cv,q:q.fill(cv.rows(40.5,10.5,[5,8,11,14,15.5,18,22],[0,0,1,1.5,2,-2,-3]),'e83b3b') and None)
scene('path')(lambda cv,q:q.fill(cv.path(smooth([(10,10),(40,20),(30,50),(70,60)]),5,2),'e83b3b') and None)
scene('curve')(lambda cv,q:q.fill(cv.curve(smooth([(5,5),(40,12),(30,50),(80,70)])),'e83b3b') and None)
for i,(k,r,cut,t) in enumerate((('red',7,(1.13,.84,.34,.06),0),('gold',13,(1.21,.95,.40,.10),0),('teal',3,(1.13,.84,.34,.06),.2),('white',20,(1.13,.84,.34,.06),0))):
    scene(f'volume{i}')(lambda cv,q:volume(q,cv.rows(45,10,[9,14,18,21,23,24,25,26,26,27,27,28,28,29,30,31,32,34,37,40,43,45,45,43])|cv.ell(45,45,22,18),MAT[k],r=r,cut=cut,tilt=t) and None)
scene('cloth')(lambda cv,q:[q.fill(cloth(cv,10,15+i*20,55,8,11,i/3,droop=8),'e83b3b') for i in range(3)] and None)
for i,sk in enumerate(('peach','tan','brown','deep','green','grey')):
    scene(f'face-{sk}')(lambda cv,q:[face(q,40,30,sk,28,19+i%3),ear(q,49,27,sk),nose(q,23,29,list(NOSE)[i%5],sk),eyes(q,37,24,list(IRIS)[i],list(NEAR)[i],look=(i%3)-1),brows(q,37,24,'45293f',['calm','up','angry','sad','flat'][i%5],1+i%2),mouth(q,32,35,list(MOUTH)[i])] and None)
scene('moods')(lambda cv,q:[eyes(q,14+(i%4)*20,8+i//4*12,'teal',m) for i,m in enumerate(NEAR)] and None)
scene('mouths')(lambda cv,q:[mouth(q,4+(i%5)*16,8+i//5*12,m) for i,m in enumerate(MOUTH)] and None)
scene('hands')(lambda cv,q:[hand(q,10+i*13,12+j*18,k,'peach',flip=j>1,far=j%2==1) for i,k in enumerate(HAND) for j in range(4)] and None)
scene('boots')(lambda cv,q:[boot(q,12+i*18,14+j*18,'teal',k,j%2==1,[0,1,-1,1][j]) for i,k in enumerate(BOOT) for j in range(4)] and None)
scene('sleeve')(lambda cv,q:[sleeve(q,[(20,15),(16,28),(28,36)],4,3,'blue','white',puff=6),sleeve(q,[(60,15),(70,28),(58,40)],5,3,'red')] and None)
def mats(cv,q):
    for i,(k,fn) in enumerate((('brass',lambda m,x,y:(belt(q,y+14,x-2,x+30,'leather',4,bow=2),rivets(q,[(x+4+j*7,y+4) for j in range(3)]))),('steel',lambda m,x,y:seam(q,[(x+12,y),(x+14,y+12),(x+12,y+22)])),('green',lambda m,x,y:knit(q,m)),('red',lambda m,x,y:bricks(q,m)),('teal',lambda m,x,y:scales(q,m)),('violet',lambda m,x,y:(patch(q,x+6,y+6,11,9,'orange'),stitch(q,[(x+20,y+3),(x+22,y+18)],'ffffff'))),('blue',lambda m,x,y:glass(q,m)),('copper',lambda m,x,y:strands(q,[[(x+4+j*6,y+2),(x+2+j*7,y+12),(x+6+j*6,y+20)] for j in range(4)])),('wool',lambda m,x,y:belt(q,y+8,x,x+28,'leather',4,buckle=x+12)))):
        x,y=2+i%3*29,2+i//3*26; m=cv.rows(x+13,y,[16,20,22,24,24]+[26]*12+[27,27,28,26]); volume(q,m,MAT[k],r=9); fn(m,x,y)
scene('materials')(lambda cv,q:mats(cv,q))
scene('cape0')(lambda cv,q:cape(cv,20,10,38,12,30,.12,.1)); scene('cape1')(lambda cv,q:cape(cv,15,12,40,12,28,.75,.3,ramp='violet',lining='gold'))
scene('wing')(lambda cv,q:wing(cv,45,50,26,-2.2,1.0)); scene('wing-folded')(lambda cv,q:wing(cv,30,40,24,-.3,.18,ramp='steel',tip='2e222f'))
scene('coil')(lambda cv,q:coil(cv,[(10,10),(20,40),(50,50),(75,30)],2.6,4,'red')); scene('rope')(lambda cv,q:rope(cv,[(10,10),(20,40),(50,50),(75,30)],1.8)); scene('plait')(lambda cv,q:plait(cv,[(20,10),(30,40),(26,65)],4,'plum'))
scene('tuft')(lambda cv,q:[tuft(q,20+k*8,50,-1.9+k*.25,20,7,'orange') for k in range(5)] and None)
scene('crescent')(lambda cv,q:crescent(cv,45,40,31,13,2.55,4.0,['ffffff','fdcbb0','ab947a','966c6c'])); scene('crescent2')(lambda cv,q:crescent(cv,45,40,31,13,1.2,-2.0,['ffffff','fdcbb0','ab947a'],.7)); scene('spike')(lambda cv,q:spike(cv,75,20,20,50,1,6,['ffffff','fdcbb0','ab947a','966c6c']))
for t in(0,.3,.6,.8): scene(f'pop{t}')(lambda cv,q:pop(cv,45,40,14,t)); scene(f'ring{t}')(lambda cv,q:ring(cv,45,40,30,t,gaps=9)); scene(f'puff{t}')(lambda cv,q:puff(cv,45,40,14,t))
for k in range(4): scene(f'dust{k}')(lambda cv,q:dust(cv,40,40,k,1.1)); scene(f'splash{k}')(lambda cv,q:splash(cv,45,50,k)); scene(f'sparkle{k}')(lambda cv,q:sparkle(cv,45,50,k))
scene('cloud')(lambda cv,q:cloud(cv,45,40,1,t=2)); scene('bubble')(lambda cv,q:bubble(cv,45,30,20,10,20,60)); scene('shout')(lambda cv,q:bubble(cv,45,30,20,10,20,60,5,2)); scene('shadow')(lambda cv,q:shadow(cv,45,40,47))
scene('shear')(lambda cv,q:shear(q.fill(cv.rect(30,10,50,60),'e83b3b').on(cv.rect(36,10,38,60),'ffffff'),60,.17))
scene('rimdown')(lambda cv,q:q.fill(cv.ell(40,40,20,14),'f9c22b').rimdown('rdlu') and None)
def ov(cv,q): f=Frame(cv); f.add(volume(cv.part(),cv.ell(40,40,24,20),MAT['teal'],9)); f.add(volume(cv.part(),cv.ell(34,30,12,8),MAT['red'],5),'drl'); return f.outline()
scene('overlap')(ov)
json.dump(S,sys.stdout,separators=(',',':'))
