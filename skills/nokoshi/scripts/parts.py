"""Nokoshi parts: faces, hands, boots, materials, capes, wings, cords. Measured from the real cast.
Everything takes a Part (q) or a canvas (cv) from nk.py and uses Resurrect 64 only. Characters face LEFT.
Run this file to print a swatch sheet: python3 parts.py swatches.png"""
from nk import *
INK='2e222f'
# five tones each: highlight, light, base, shade, deep. Notice that every ramp changes hue on the way down
SKIN=dict(peach=['fdcbb0','fdcbb0','fca790','f68181','cf657f'],tan=['fbb954','fbb954','e6904e','cd683d','9e4539'],brown=['e6904e','e6904e','cd683d','9e4539','7a3045'],deep=['cd683d','cd683d','9e4539','7a3045','45293f'],green=['cddf6c','91db69','1ebc73','239063','165a4c'],grey=['ffffff','c7dcd0','9babb2','7f708a','625565'])
MAT=dict(gold=['ffffff','fbff86','f9c22b','cd683d','7a3045'],brass=['fbff86','f9c22b','e6904e','9e4539','7a3045'],copper=['fdcbb0','f57d4a','cd683d','9e4539','6e2727'],steel=['ffffff','c7dcd0','9babb2','7f708a','484a77'],iron=['c7dcd0','7f708a','625565','3e3546','2e222f'],
 blue=['ffffff','8fd3ff','4d9be6','4d65b4','484a77'],navy=['4d9be6','4d65b4','484a77','323353','2e222f'],teal=['8ff8e2','30e1b9','0eaf9b','0b8a8f','0b5e65'],green=['cddf6c','91db69','1ebc73','239063','165a4c'],moss=['fbff86','d5e04b','a2a947','676633','4c3e24'],
 red=['fca790','f57d4a','e83b3b','ae2334','6e2727'],raspberry=['fca790','f68181','f04f78','c32454','831c5d'],violet=['ffffff','eaaded','a884f3','905ea9','6b3e75'],plum=['a884f3','905ea9','6b3e75','45293f','2e222f'],orange=['fbff86','fbb954','f79617','cd683d','9e4539'],
 white=['ffffff','ffffff','c7dcd0','9babb2','7f708a'],cream=['ffffff','fdcbb0','ab947a','966c6c','694f62'],wood=['fbb954','e6904e','cd683d','9e4539','7a3045'],leather=['e6904e','cd683d','9e4539','7a3045','45293f'],straw=['fbff86','f9c22b','e6904e','cd683d','9e4539'],wool=['ffffff','ffffff','eaaded','a884f3','905ea9'],khaki=['b2ba90','92a984','547e64','374e4a','313638'])
IRIS=dict(blue=('323353','484a77','4d9be6'),teal=('165a4c','0b8a8f','30e1b9'),brown=('45293f','6e2727','cd683d'),amber=('6e2727','f79617','f9c22b'),green=('165a4c','239063','91db69'),olive=('4c3e24','676633','a2a947'),violet=('45293f','6b3e75','a884f3'),red=('6e2727','ae2334','f57d4a'))
UP=np.arange(65)
for _r in RAMPS:
    _r=_r.split()
    for _a,_b in zip(_r,_r[1:]):
        if UP[C[_b]]==C[_b]: UP[C[_b]]=C[_a]
def etch(q,m,k=1):
    """Darken what is there by k steps along its own ramp: seams, creases, grain. Works on any colour."""
    m=m&q.m
    for _ in range(k): q.a[m]=DOWN[q.a[m]]
    return q
def lift(q,m,k=1):
    m=m&q.m
    for _ in range(k): q.a[m]=UP[q.a[m]]
    return q
def _roles(rows,mp):
    """Turn a drawing in role letters into palette letters."""
    return [''.join('.' if ch in '. ' else ALPHA[c(mp[ch])-1] for ch in t) for t in rows]
# ---------- the face
NEAR=dict(calm=('LLLLLLL.','WDGDDWL.','WDDDMWW.','WMMMMWW.','SSBBSSS.'),keen=('LLLLLLLL','.LLDGDWL','.WDDDMWW','.WMMMMWW','..SBBSS.'),wide=('.LLLLLL.','LWWWWWWL','WWDGDWWL','WWDDMWWW','WWMMMWWW','.SSBBSS.'),half=('LLLLLLL.','LLLLLLLL','WDDDMWW.','SMMMMSS.'),
 shut=('........','........','L.....L.','LLLLLLL.'),happy=('........','..LLLL..','.L....L.','L......L'),squeeze=('L.......','LLLL....','....LLL.','LLLL....','L.......'),angry=('......LL','...LLLLL','LLLLLWWL','WDGDMWWL','WMMMMWW.','.SBBSS..'),scared=('.LLLLLL.','LWWWWWWL','WWWWWWWL','WWWDWWWW','WWWWWWWW','.SSSSSS.'))
FAR=dict(calm=('LLLL','WDDW','DGMW','MMMW','.BS.'),keen=('LLLL','LDGW','DDMW','MMMW'),wide=('.LLL','LWWW','WDGW','WDMW','WMMW','.BS.'),half=('LLLL','LLLL','DDMW','MMSS'),shut=('....','....','....','LLLL'),happy=('....','.LL.','L..L'),squeeze=('...L','.LLL','L...','.LLL','...L'),angry=('L...','LLL.','LLLL','DGMW','MMMW'),scared=('.LLL','LWWW','WWWW','WDWW','WWWW','.SS.'))
def eyes(q,x,y,iris='blue',mood='calm',lid=INK,look=0,white='ffffff',gap=9):
    """Both eyes. (x,y) is the left end of the near eye's lid; the far eye sits `gap` px to the left and is narrower.
    Lid line, dark upper iris with a white glint, lighter lower iris, white on the right, a grey lower rim. mood: calm keen wide half shut
    happy squeeze angry scared. look: -1 or 1 slides both pupils a pixel."""
    D,M,B=IRIS[iris] if isinstance(iris,str) else iris; mp=dict(L=lid,D=D,M=M,B=B,W=white,G='ffffff',S='c7dcd0')
    def sl(rows):
        if not look: return rows
        o=[]
        for t in rows:
            k=[i for i,ch in enumerate(t) if ch in 'DMBG']
            if k:
                a,b=min(k),max(k); core=t[a:b+1]; t=list(t)
                if look<0 and a>0 and t[a-1] in 'WS': t[b]=t[a-1]; t[a-1:b]=core
                if look>0 and b+1<len(t) and t[b+1] in 'WS': t[a]=t[b+1]; t[a+1:b+2]=core
                t=''.join(t)
            o.append(t)
        return o
    q.grid(_roles(sl(NEAR[mood]),mp),x,y); q.grid(_roles(sl(FAR[mood]),mp),x-gap,y); return q
def brows(q,x,y,col='45293f',mood='calm',thick=1,gap=9):
    """(x,y) as in eyes(); drawn 3 to 5 px above the lids. Brows carry more expression than the eyes do."""
    N=dict(calm=[(0,-3),(3,-4),(8,-4),(9,-3)],up=[(0,-5),(3,-6),(7,-6),(9,-4)],angry=[(-1,-2),(3,-3),(9,-5)],sad=[(0,-5),(4,-4),(9,-2)],flat=[(0,-3),(9,-3)])[mood]; F=dict(calm=[(0,-3),(3,-4)],up=[(0,-6),(3,-6)],angry=[(0,-4),(4,-2)],sad=[(0,-2),(4,-5)],flat=[(0,-3),(4,-3)])[mood]
    for P,dx in((N,0),(F,-gap)):
        m=q.cv.curve([(x+dx+a,y+b) for a,b in P]); q.fill(m,col)
        for k in range(1,thick+(dx==0)): q.fill(sh(m,0,-k),col)
    return q
def face(q,hx,hy,skin='peach',w=28,h=20,jaw=.72,cheek=True,contact=True):
    """The head below the hat: a soft block, light in front, planes stepping back and down in diagonals. (hx,hy) is its centre.
    contact: the shadow line the hat throws on the forehead. Draw nose, eyes, mouth and ear on the same part."""
    R=SKIN[skin] if isinstance(skin,str) else skin; cv=q.cv; hw=w/2; T,B=hy-h/2,hy+h/2; ws=[]
    for i in range(h): t=i/(h-1); ws.append(w*(1 if t<.45 else 1-(1-jaw)*((t-.45)/.55)**1.7)-(2 if i==0 else 0))
    m=cv.rows(hx,T,ws,[-(w-v)*.22 for v in ws]); v=(cv.X-(hx-hw))/w+.62*(cv.Y-T)/h; ix=np.where(v<.66,1,np.where(v<1.04,2,np.where(v<1.32,3,4))); ix[(cv.Y>B-2.5)&(ix<3)]+=1; ix=tidy(ix,m)
    for i in(1,2,3,4): q.a[m&(ix==i)]=c(R[i])
    if contact: q.on(m&(cv.Y<T+1),R[4])
    if cheek: q.on(cv.ell(hx+4,hy+4,2.6,1.3)&m,R[3])
    return q
NOSE=dict(ball=('..aaab..','.aHaabbc','aHaabbcc','aaabbbcd','.bbbccd.','..cdd...'),long=('...aab','..aaab','.aabbc','aaabbc','bbbbcd','.ddd..'),button=('.ab.','aabc','bbcd','.dd.'),wedge=('....ab','..HHab','.Haaab','aaabbc','dccccc','.ddddd'),snub=('.aab','aabb','bbcc'))
def nose(q,x,y,kind='ball',skin='peach'):
    """(x,y) is the top left. It should stick out 2 to 4 px in front of the face. ball: comic. long: sly. button: young. wedge: dashing."""
    R=SKIN[skin] if isinstance(skin,str) else skin; return q.grid(_roles(NOSE[kind],dict(H='ffffff' if kind in('ball','wedge') else R[0],a=R[1],b=R[2],c=R[3],d=R[4])),x,y)
def ear(q,x,y,skin='peach'):
    R=SKIN[skin] if isinstance(skin,str) else skin; return q.grid(_roles(('.bbc.','bbccd','bddcd','bcdcd','.bcd.','..dd.'),dict(b=R[1],c=R[2],d=R[4])),x,y)
MOUTH=dict(smile=('L.....L','.L...L.','..LLL..'),smirk=('......L.','.....LL.','LLLLL...'),flat=('LLLLLL',),frown=('.LLLL.','L....L'),grin=('LLLLLLLLLL..L','LWWWWWWWWWLLL','LWWLWWLWWSL..','.LSSSSSSLL...','..LLLLLL.....'),open=('LLLLLLLLLLLL','LDWWWDWWWWDL','.LDDDTTTDDL.','..LDTTTTDL..','...LLLLLL...'),o=('.LL.','LDDL','LDDL','.LL.'),shout=('.LLLLLLLLL.','LWWWWWWWWWL','LDDDDDDDDDL','LDDDDDDDDDL','LDDTTTTTDDL','.LDTTTTTDL.','..LLLLLLL..'),grit=('LLLLLLLLLL','LWWLWWLWWL','LSSLSSLSSL','.LLLLLLLL.'),small=('LLL',))
def mouth(q,x,y,kind='smile',line='7a3045'):
    """(x,y) is the top left. Sits left of centre, under the nose."""
    return q.grid(_roles(MOUTH[kind],dict(L=line,W='ffffff',S='c7dcd0',D='45293f',T='f04f78')),x,y)
# ---------- hands and feet
HAND=dict(rest=('.aabb...','aaaabbb.','aaaaabbc','aaaabbbc','aaabbbcc','adbdbbcc','bdbdbcc.','..bbccd.'),grip=('..bbbb...','.bbbbbbcc','dbbbbbbbd','dddddbbcd','dbbbbbbdd','dddddbbcd','.bbbbbcd.','..dddcc..'),fist=('..aabb.','.aaabbb','aaabbbc','addabbc','aaabbcc','addbbcd','.bbccd.'),open=('a..a..b.','a.aa.ab.','aaaabab.','aaaabbbb','.aaabbbb','..abbbc.','...bbc..'),point=('.....aabb.','aaaaaaabbb','bbbbaaabbb','...addbbcc','...aabbcc.','...addbcc.','....bbcc..'),mitt=('..aabb.','.aaabbb','aaabbbc','aaabbbc','aabbbcc','.bbbcd.'))
def hand(q,x,y,kind='rest',ramp='peach',flip=False,far=False):
    """(x,y) is the centre of the hand. rest: hanging, three finger lines. grip: far hand round a pole. fist, open, point, mitt (gloves)."""
    R=(SKIN.get(ramp) or MAT.get(ramp)) if isinstance(ramp,str) else ramp; R=R[1:]+R[-1:] if far else R; rows=HAND[kind]; return q.grid(_roles(rows,dict(a=R[1],b=R[2],c=R[3],d=R[4])),x-max(map(len,rows))/2+.5,y-len(rows)/2+.5,flip=flip)
BOOT=dict(boot=('..abbbccc.','..abbbccc.','.aabbbccc.','.abbbbbccc','abbbbbbccc','ddddddddd.'),sneaker=('...abbc...','..aWbbbc..','..bbWWbbc.','.WabbbbbcW','WabbWWbbbW','WabbbbbbcW','WWWWWWWWWW'),clog=('...abbbcc.','..aabbbccc','.aHabbbbcc','aabbbbbccc','ddddddddd.'),bare=('..abbc..','..abbc..','.aabbcc.','abbbbccd'))
def boot(q,x,y,ramp='leather',kind='boot',far=False,toe=0):
    """(x,y): centre of the sole, on the floor line. toe 1 lifts the tip (heel strike), -1 lifts the heel (pushing off)."""
    R=MAT.get(ramp) or SKIN.get(ramp) if isinstance(ramp,str) else ramp; R=R[1:]+R[-1:] if far else R; rows=BOOT[kind]; p=q.cv.part(); w=len(rows[0]); p.grid(_roles(rows,dict(H='ffffff',W='c7dcd0' if far else 'ffffff',a=R[1],b=R[2],c=R[3],d=R[4])),x-w/2+.5,y-len(rows)+1)
    if toe:
        a=p.a; o=np.zeros_like(a)
        for X in np.nonzero(a.any(0))[0]: up=int(round(max(0,(x-1-X) if toe>0 else (X-x))*.42)); o[:a.shape[0]-up,X]=a[up:,X]
        p.a=o
    q.a[p.m]=p.a[p.m]; return q
def sleeve(q,pts,r0,r1,ramp,cuff=None,puff=0):
    """An arm from shoulder to wrist: volume shaded, puff for a round shoulder, cuff for a band at the wrist (a ramp)."""
    R=MAT.get(ramp) or SKIN.get(ramp) if isinstance(ramp,str) else ramp; cv=q.cv; m=cv.path(smooth(pts,5),r0,r1)
    if puff: m|=cv.ell(pts[0][0],pts[0][1],puff,puff*.92)
    volume(q,m,R,r=max(3,int(max(r0,puff))))
    if cuff:
        K=MAT[cuff] if isinstance(cuff,str) else cuff; (a,b),(d,e)=pts[-2],pts[-1]; L=math.hypot(d-a,e-b) or 1; ux,uy=(d-a)/L,(e-b)/L; volume(q,cv.cap((d-ux*1.6-uy*r1,e-uy*1.6+ux*r1),(d-ux*1.6+uy*r1,e-uy*1.6-ux*r1),1.5),K,r=2)
    return q
# ---------- materials: lay volume() first, then one of these
def rivets(q,pts,ramp='gold'):
    R=MAT[ramp] if isinstance(ramp,str) else ramp
    for x,y in pts: q.px(R[1],(x,y)); q.px(R[3],(x+1,y),(x,y+1)); q.px(R[4],(x+1,y+1))
    return q
def stitch(q,pts,col=None,on=2,off=1):
    """A dashed seam along a line. col None: darker than whatever it crosses."""
    P=[]; 
    for a,b in zip(pts,pts[1:]):
        n=max(1,int(max(abs(b[0]-a[0]),abs(b[1]-a[1]))))
        for i in range(n): P.append((round(a[0]+(b[0]-a[0])*i/n),round(a[1]+(b[1]-a[1])*i/n)))
    m=np.zeros_like(q.m)
    for i,(x,y) in enumerate(P):
        if i%(on+off)<on and 0<=x<q.cv.w and 0<=y<q.cv.h: m[y,x]=True
    return q.on(m,col) if col else etch(q,m,2)
def seam(q,pts): m=q.cv.curve(smooth(pts,6)); etch(q,m,2); return lift(q,sh(m,-1,0)&~m)
def belt(q,y,x0,x1,ramp='leather',h=3,buckle=None,bow=0):
    """A band across what is there, light along the top. buckle: x of a gold buckle with a dark hole."""
    R=MAT[ramp] if isinstance(ramp,str) else ramp; cv=q.cv; yy=y+bow*(1-((cv.X-(x0+x1)/2)/((x1-x0)/2))**2); m=(cv.X>=x0)&(cv.X<=x1)&(cv.Y>=np.round(yy))&(cv.Y<np.round(yy)+h); q.on(m,R[2]); q.on(m&(cv.X<x0+(x1-x0)*.45)&(cv.Y<np.round(yy)+1),R[1]); q.on(m&(cv.X>x0+(x1-x0)*.7),R[3]); q.on(m&(cv.Y>=np.round(yy)+h-1),R[3])
    if buckle is not None: Y=round(y+bow)-1; X=round(buckle); g=MAT['gold']; q.fill(cv.rect(X-2,Y,X+2,Y+h+1),g[2]).fill(cv.rect(X-2,Y,X+1,Y),g[1]).fill(cv.rect(X+2,Y,X+2,Y+h+1)|cv.rect(X-2,Y+h+1,X+2,Y+h+1),g[3]).fill(cv.rect(X-1,Y+1,X,Y+h),'7a3045')
    return q
def patch(q,x,y,w,h,ramp,skew=1):
    """A sewn-on patch with crooked stitches: the cheapest way to give cloth a history."""
    R=MAT[ramp] if isinstance(ramp,str) else ramp; m=q.cv.poly([(x,y+skew),(x+w-1,y),(x+w,y+h-skew),(x+1,y+h)])&q.m; q.fill(m,R[2]); q.on(m&~sh(m,1,1),R[1]); q.on(m&~sh(m,-1,-1),R[3])
    for a,b in((x+w*.3,y-1),(x+w*.7,y-1),(x-1,y+h*.5),(x+w,y+h*.5),(x+w*.4,y+h),(x+w*.8,y+h)): etch(q,q.cv.rect(round(a),round(b),round(a),round(b)+1),2)
    return q
def wood(q,m,seed=1,n=3):
    """Long grain lines that split round a knot."""
    r=random.Random(seed); ys,xs=np.nonzero(m&q.m); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); L=(x1-x0)>=(y1-y0)
    for i in range(n):
        t=(i+.6)/n; P=[(x0+(x1-x0)*u,y0+(y1-y0)*t+r.uniform(-1,1)) if L else (x0+(x1-x0)*t+r.uniform(-1,1),y0+(y1-y0)*u) for u in(r.uniform(0,.2),.35,.65,r.uniform(.8,1))]; etch(q,q.cv.curve(smooth(P,5))&m)
    return q
def bricks(q,m,w=6,h=4): X,Y=q.cv.X.astype(int),q.cv.Y.astype(int); k=m&((Y%h==h-1)|((X+(Y//h%2)*(w//2))%w==0)); etch(q,k,2); return lift(q,m&~k&(Y%h==0)&((X+(Y//h%2)*(w//2))%w<3))
def thatch(q,m,row=7,seed=3):
    """Straw in overlapping courses, each ending in uneven tips with a shadow under them."""
    r=random.Random(seed); X,Y=q.cv.X.astype(int),q.cv.Y.astype(int); ys=np.nonzero(m)[0]; T=ys.min(); tip=[r.choice((0,0,1,2)) for _ in range(q.cv.w)]; tone=[r.choice((0,0,1,1,2)) for _ in range(q.cv.w)]
    t=np.array(tip)[X]; e=(Y-T+t)%row; k=(Y-T+t)//row; s=np.array(tone)[(X+k*5)%q.cv.w]; etch(q,m&(e==row-1),2); etch(q,m&(s==2)&(e<row-1)); lift(q,m&(s==0)&(e>0)&(e<3)); return q
def knit(q,m,col=7,cable=True):
    """Ribs and twisted cables, for hats and jumpers."""
    X,Y=q.cv.X.astype(int),q.cv.Y.astype(int); u=(X-np.nonzero(m)[1].min())%col; etch(q,m&(u==0),2)
    if cable: k=(Y+u)%5; etch(q,m&(u>0)&(k==0)); lift(q,m&(u>0)&(u<col-1)&(k==2))
    else: etch(q,m&(u==col//2)&(Y%2==0))
    return q
def curls(q,m,ramp='wool',r=4.2,seed=2,line=None):
    """Fleece or curly hair: overlapping balls, each lit from the upper left with a one-pixel spiral in it."""
    R=MAT[ramp] if isinstance(ramp,str) else ramp; rn=random.Random(seed); cv=q.cv; ys,xs=np.nonzero(m); P=[]; y=ys.max()-r*.4; row=0
    while y>ys.min()-r*.3:
        x=xs.min()+(row%2)*r*.9
        while x<xs.max()+r: P.append((x+rn.uniform(-.6,.6),y+rn.uniform(-.6,.6))); x+=r*1.75
        y-=r*1.35; row+=1
    q.fill(m,R[3]); out=np.zeros_like(m)
    for x,y in reversed(P):
        if not m[min(cv.h-1,max(0,round(y))),min(cv.w-1,max(0,round(x)))]: continue
        b=cv.ell(x,y,r,r*.94); q.fill(b,R[3]); q.fill(b&cv.ell(x-.9,y-.9,r,r*.94),R[2]); q.fill(b&cv.ell(x-1.3,y-1.4,r*.8,r*.74),R[1]); S=[(x+math.cos(a)*r*(.62-.085*a),y+math.sin(a)*r*(.58-.08*a)) for a in [i*.55 for i in range(11)]]; q.on(cv.curve(S)&b,line or R[2])
    return q
def scales(q,m,w=6,h=4): X,Y=q.cv.X,q.cv.Y; r=np.floor(Y/h); u=(X+(r%2)*w/2)%w-w/2; v=Y-r*h; k=m&(np.abs(np.hypot(u,v*1.15)-w/2)<.62); etch(q,k,2); return lift(q,m&sh(k,1,1)&~k&(u<0))
def strands(q,pts_list,dark=True):
    """Hair, fur or beard: a few long curves following the form. Pass 3 to 6, not 20."""
    for P in pts_list: k=q.cv.curve(smooth(P,6)); (etch if dark else lift)(q,k)
    return q
def tuft(q,x,y,a,L,w,ramp):
    """A pointed lock of hair, fur or flame: root (x,y), direction a, length L, root width w."""
    R=MAT.get(ramp) or SKIN.get(ramp) if isinstance(ramp,str) else ramp; co,si=math.cos(a),math.sin(a); F=lambda u,v:(x+u*co-v*si,y+u*si+v*co); m=q.cv.poly(smooth([F(0,-w/2),F(L*.5,-w*.42),F(L,w*.1),F(L*.45,w*.5),F(0,w/2),F(0,-w/2)],4)); q.fill(m,R[2]); q.on(m&~sh(m,1,1),R[1]); q.on(m&~sh(m,-1,-1),R[3]); return q
# ---------- big loose things
def cape(cv,x,y,L,top=12,hem=30,wind=.35,phase=0.0,folds=2.5,ramp='red',lining=None,flare=.0):
    """A hanging or streaming cape. (x,y): the front end of the collar; it spreads to +x. wind 0 hangs straight, 1 streams level.
    phase: advance by a whole number over a loop. Folds are narrow at the collar and widen to the hem; the hem is scalloped to match."""
    R=MAT[ramp] if isinstance(ramp,str) else ramp; LN=MAT[lining or ramp] if isinstance(lining or ramp,str) else lining; q=cv.part(); ang=math.radians(90-78*min(1,max(0,wind))); nu,nv=int(hem*4),int(L*4); buf=np.full((cv.h,cv.w),-9.0); V=np.zeros((cv.h,cv.w)); 
    for j in range(nv+1):
        v=j/nv; bend=ang+(1-v)*(math.pi/2-ang)*.55; cx=x+L*v*math.cos(bend); cy=y+L*v*math.sin(bend)
        wv=math.sin(2*math.pi*(v*1.15-phase))*2.6*v*(.35+wind); nx,ny=math.sin(bend),-math.cos(bend)          # across the cape
        W=top+(hem-top)*v**.8
        for i in range(nu+1):
            u=i/nu; sc=.045*math.cos(2*math.pi*folds*u)*v*v
            px=cx+W*u*nx+sc*L*math.cos(bend)+wv*math.cos(bend+1.57)+flare*v*v*u; py=cy+W*u*ny*1.0+sc*L*math.sin(bend)+wv*math.sin(bend+1.57); X,Y=int(round(px)),int(round(py))
            if 0<=X<cv.w and 0<=Y<cv.h: s=math.sin(2*math.pi*folds*u+.9*v-1.1+math.sin(2*math.pi*(phase-v))*.35*wind); buf[Y,X]=s-.55*(u-.45); V[Y,X]=v
    m=buf>-8; m=m|(sh(m,1,0)&sh(m,-1,0)); buf=np.where((buf<-8)&m,0,buf); d=.35+.65*V        # folds fade out toward the collar
    ix=np.where(buf*d>.62,1,np.where(buf*d>-.18,2,np.where(buf*d>-.62,3,4))); ix=tidy(ix,m)
    for i in(1,2,3,4): q.a[m&(ix==i)]=c(R[i])
    e=m&~sh(m,0,-1)&(V>.8); q.a[e&(ix<3)]=c(R[3] if lining is None else LN[2]); q.a[e&(ix>=3)]=c(R[4] if lining is None else LN[3]); return q
def wing(cv,x,y,L=22,a=-2.3,spread=1.0,n=6,ramp='white',tip=None):
    """A bird wing seen from the side. (x,y): shoulder; a: angle of the arm; spread 1 is a full fan, .15 is folded along the body.
    Long feathers first from the back to the front, then a round row of short ones, then the arm. That order is what makes it a wing."""
    R=MAT[ramp] if isinstance(ramp,str) else ramp; q=cv.part(); w=(x+math.cos(a)*L*.42,y+math.sin(a)*L*.42); g=1.5*spread
    for i in range(n):
        t=i/(n-1); b=a+(1-t)*g; l=L*(.5+.36*math.sin(math.pi*(.22+.62*t))); o=(x+(w[0]-x)*(.2+.8*t),y+(w[1]-y)*(.2+.8*t)); e=(o[0]+math.cos(b)*l,o[1]+math.sin(b)*l); m=cv.cap(o,e,L*.1,L*.115); q.fill(m,R[2]); q.on(m&~sh(m,1,1),R[1]); q.on(m&~sh(m,-1,-1),R[3])
        if tip: q.on(m&(np.hypot(cv.X-e[0],cv.Y-e[1])<l*.3),tip)
    for i in range(n-1): t=(i+.5)/(n-1); b=a+(1-t)*g; o=(x+(w[0]-x)*(.1+.85*t),y+(w[1]-y)*(.1+.85*t)); e=(o[0]+math.cos(b)*L*.24,o[1]+math.sin(b)*L*.24); m=cv.cap(o,e,L*.1,L*.1); q.fill(m,R[1]); q.on(m&~sh(m,-1,-1),R[2])
    volume(q,cv.cap((x,y),w,L*.11,L*.08),R,r=3); return q
def _along(pts,k=14):
    """Even walker along a smooth curve: returns total length and f(s) -> (x, y, tangent x, tangent y)."""
    P=smooth(pts,k); D=[0]
    for a,b in zip(P,P[1:]): D.append(D[-1]+math.dist(a,b))
    def f(s):
        s=min(max(s,0),D[-1]); j=max(1,next((j for j,v in enumerate(D) if v>=s-1e-9),len(D)-1)); a,b=P[j-1],P[j]; L=math.dist(a,b) or 1; u=(s-D[j-1])/max(1e-6,D[j]-D[j-1]); return a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,(b[0]-a[0])/L,(b[1]-a[1])/L
    return D[-1],f
def coil(cv,pts,r=2.4,step=4.0,ramp='iron'):
    """Spring or curly phone cord: dark strokes behind, one slanted light stroke per turn in front. Move the points to stretch it."""
    R=MAT[ramp] if isinstance(ramp,str) else ramp; q=cv.part(); T,f=_along(pts); n=max(2,round(T/step)); step=T/n; F=[]
    for i in range(n+1):
        x,y,tx,ty=f(i*step); k=step*.3; F.append(((x+ty*r-tx*k,y-tx*r-ty*k),(x-ty*r+tx*k,y+tx*r+ty*k)))
    for a,b in zip(F,F[1:]): q.fill(cv.curve([a[1],b[0]]),R[4])
    for a,b in F: m=cv.curve([a,b]); q.fill(sh(m,1,0),R[3]); q.fill(m,R[2]); q.px(R[1],a,((a[0]*2+b[0])/3,(a[1]*2+b[1])/3))
    return q
def rope(cv,pts,r=1.3,ramp='cream'):
    """Rope, plait or striped hose: slanted light and dark bites along a path."""
    R=MAT[ramp] if isinstance(ramp,str) else ramp; q=cv.part(); P=smooth(pts,10); m=cv.path(P,r); q.fill(m,R[2]); q.on(m&~sh(m,-1,-1),R[3]); s=0
    for a,b in zip(P,P[1:]):
        s+=math.dist(a,b)
        if int(s/3.2)!=int((s-math.dist(a,b))/3.2): q.on(cv.cap((b[0]-r,b[1]+r),(b[0]+r,b[1]-r),.45),R[4])
        elif int(s/3.2+.5)!=int((s-math.dist(a,b))/3.2+.5): q.on(cv.cap((b[0]-r*.6,b[1]+r*.4),(b[0]+r*.2,b[1]-r*.8),.4),R[1])
    return q
def plait(cv,pts,r=3,ramp='leather',tie='red'):
    """A braid: alternating lobes left and right of the path, shrinking to a tied end."""
    R=MAT[ramp] if isinstance(ramp,str) else ramp; q=cv.part(); T,f=_along(pts); s=0; i=0
    while s<T-1:
        k=r*(1-.45*s/T); x,y,tx,ty=f(s); d=1 if i%2 else -1; x-=ty*d*k*.45; y+=tx*d*k*.45; m=cv.ell(x,y,k,k*.86); q.fill(m,R[4]); q.fill(m&cv.ell(x-.9,y-.9,k,k*.86),R[2]); q.fill(m&cv.ell(x-k*.35,y-k*.4,k*.45,k*.35),R[1]); s+=k*.95; i+=1
    e=f(T); volume(q,cv.rect(round(e[0])-1,round(e[1])-1,round(e[0])+1,round(e[1])),MAT[tie],r=2); tuft(q,e[0],e[1]+1,math.atan2(e[3],e[2]),r*1.6,r*.9,R); return q
def glass(q,m,tint='8fd3ff',edge='4d9be6'):
    """A window or bubble over what is inside: pale rim, two slanted glints, everything else left alone."""
    ys,xs=np.nonzero(m); w=np.ptp(xs)+1; cx=xs.min(); cy=ys.min(); q.fill(m&~er(m),edge); g=m&er(er(m))&((np.abs((q.cv.X-cx)+(q.cv.Y-cy)-w*.55)<1.3)|(np.abs((q.cv.X-cx)+(q.cv.Y-cy)-w*.78)<.6)); q.fill(g&(q.cv.Y<cy+w*.55),'ffffff'); return q
if __name__=='__main__':
    import sys
    cv=Cv(330,190); f=Frame(cv); A=lambda q,k='':f.add(q,k)
    for i,(sk,ir,mo,ns,mt) in enumerate((('peach','blue','calm','ball','smile'),('tan','brown','keen','long','smirk'),('brown','teal','wide','button','open'),('deep','amber','happy','snub','grin'),('peach','green','angry','wedge','grit'),('tan','violet','scared','ball','o'),('brown','olive','squeeze','long','shout'),('peach','red','half','button','flat'))):
        x=22+i*40; q=cv.part(); face(q,x,18,sk); ear(q,x+9,15,sk); nose(q,x-17,17,ns,sk); eyes(q,x-3,12,ir,mo); brows(q,x-3,12,'45293f',{'angry':'angry','scared':'sad','happy':'up','wide':'up'}.get(mo,'calm')); mouth(q,x-8,23,mt); A(q)
    for i,k in enumerate(HAND): q=cv.part(); hand(q,12+i*17,40,k,'peach'); A(q); q=cv.part(); hand(q,12+i*17,52,k,'brown',far=True); A(q)
    for i,k in enumerate(BOOT): q=cv.part(); boot(q,118+i*15,44,['leather','red','teal','peach'][i],k); A(q); q=cv.part(); boot(q,118+i*15,56,['leather','red','teal','peach'][i],k,far=True,toe=1 if i%2 else -1); A(q)
    q=cv.part(); sleeve(q,[(190,38),(186,48),(196,54)],4,3,'blue','white',puff=6); A(q)
    def sw(i,j,ramp,fn,shape=0):
        x,y=8+i*46,64+j*34; q=cv.part(); m=cv.rows(x+18,y,[20,26,30,32,34]+[36]*17+[38,38,38,36]) if shape==0 else cv.ell(x+18,y+13,18,13); volume(q,m,MAT[ramp],r=9); fn(q,m,x,y); A(q)
    sw(0,0,'brass',lambda q,m,x,y:(belt(q,y+18,x-2,x+40,'leather',4),rivets(q,[(x+4+k*8,y+20) for k in range(5)])))
    sw(1,0,'steel',lambda q,m,x,y:(seam(q,[(x+18,y),(x+20,y+12),(x+18,y+25)]),rivets(q,[(x+6,y+8),(x+6,y+16),(x+28,y+8),(x+28,y+16)],'steel')))
    sw(2,0,'orange',lambda q,m,x,y:thatch(q,m)); sw(3,0,'green',lambda q,m,x,y:knit(q,m)); sw(4,0,'red',lambda q,m,x,y:bricks(q,m)); sw(5,0,'wool',lambda q,m,x,y:curls(q,m),1); sw(6,0,'teal',lambda q,m,x,y:scales(q,m),1)
    sw(0,1,'wood',lambda q,m,x,y:wood(q,m)); sw(1,1,'violet',lambda q,m,x,y:(patch(q,x+8,y+8,11,9,'orange'),stitch(q,[(x+24,y+3),(x+26,y+22)],'ffffff'))); sw(2,1,'leather',lambda q,m,x,y:(belt(q,y+12,x,x+38,'leather',4,buckle=x+14),stitch(q,[(x+3,y+20),(x+34,y+20)],'fbb954')))
    sw(3,1,'copper',lambda q,m,x,y:strands(q,[[(x+6+k*6,y+2),(x+4+k*7,y+12),(x+8+k*6,y+24)] for k in range(5)])); sw(4,1,'blue',lambda q,m,x,y:glass(q,m),1); sw(5,1,'iron',lambda q,m,x,y:None,1); sw(6,1,'moss',lambda q,m,x,y:scales(q,m,8,5))
    A(cape(cv,14,140,38,12,30,.12,.1)); A(cape(cv,62,142,40,12,28,.75,.3,ramp='violet',lining='gold')); A(wing(cv,140,172,26,-2.2,1.0)); A(wing(cv,168,160,24,-.3,.18,ramp='steel')); A(coil(cv,[(200,138),(206,160),(222,168),(236,156)],2.6,4,'red')); A(rope(cv,[(244,140),(250,158),(270,164),(286,150)],1.8)); A(plait(cv,[(296,136),(302,152),(298,172)],4,'plum'))
    q=cv.part(); [tuft(q,306+k*5,150,-1.9+k*.25,14,6,'orange') for k in range(4)]; A(q)
    print(sheet([f],sys.argv[1] if len(sys.argv)>1 else 'swatches.png',5,1))
