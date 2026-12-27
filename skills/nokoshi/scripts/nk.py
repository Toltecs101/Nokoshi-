"""Nokoshi drawing kit: layered parts, volume shading, overlap shadows, smears, effects, feet, export and checks.
Materials, faces, hands, capes, wings and cords live in parts.py.
Needs numpy and Pillow. Colours are always given as Resurrect 64 hex strings, so an off-palette colour raises KeyError."""
import json, math, os, random
import numpy as np
from PIL import Image
R64="2e222f 3e3546 625565 966c6c ab947a 694f62 7f708a 9babb2 c7dcd0 ffffff 6e2727 b33831 ea4f36 f57d4a ae2334 e83b3b fb6b1d f79617 f9c22b 7a3045 9e4539 cd683d e6904e fbb954 4c3e24 676633 a2a947 d5e04b fbff86 165a4c 239063 1ebc73 91db69 cddf6c 313638 374e4a 547e64 92a984 b2ba90 0b5e65 0b8a8f 0eaf9b 30e1b9 8ff8e2 323353 484a77 4d65b4 4d9be6 8fd3ff 45293f 6b3e75 905ea9 a884f3 eaaded 753c54 a24b6f cf657f ed8099 831c5d c32454 f04f78 f68181 fca790 fdcbb0".split()
C={h:i+1 for i,h in enumerate(R64)}
LUT=np.zeros((65,4),np.uint8)
for h,i in C.items(): LUT[i]=[int(h[k:k+2],16) for k in (0,2,4)]+[255]
ALPHA='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+*'      # one letter per palette colour, used by Part.grid and study.py
def c(x): return x if isinstance(x,(int,np.integer)) else (C[x] if len(x)==6 else ALPHA.index(x)+1)
# light to dark. DOWN[colour] is the next darker one, used for overlap shadows
RAMPS=["fdcbb0 fca790 f68181 cf657f a24b6f 753c54 45293f 2e222f","fbff86 f9c22b f79617 cd683d 9e4539 7a3045 45293f","fbb954 e6904e cd683d",
"ffffff c7dcd0 9babb2 7f708a 625565 3e3546 2e222f","8fd3ff 4d9be6 4d65b4 484a77 323353 2e222f","cddf6c 91db69 1ebc73 239063 165a4c 313638 2e222f",
"d5e04b a2a947 676633 4c3e24 2e222f","8ff8e2 30e1b9 0eaf9b 0b8a8f 0b5e65 323353","f57d4a ea4f36 b33831 6e2727 45293f","e83b3b ae2334 6e2727","fb6b1d ea4f36",
"f04f78 c32454 831c5d 45293f","ed8099 cf657f","eaaded a884f3 905ea9 6b3e75 45293f","966c6c 694f62 45293f","ab947a 966c6c"]
DOWN=np.arange(65)
for r in RAMPS:
    r=r.split()
    for a,b in zip(r,r[1:]): DOWN[C[a]]=C[b]
def sh(m,dx,dy):
    """Shift a mask by whole pixels."""
    o=np.zeros_like(m); h,w=m.shape; ys,xs=np.nonzero(m); ys=ys+dy; xs=xs+dx
    k=(ys>=0)&(ys<h)&(xs>=0)&(xs<w); o[ys[k],xs[k]]=1; return o
def er(m): return m&sh(m,1,0)&sh(m,-1,0)&sh(m,0,1)&sh(m,0,-1)
def di(m): return m|sh(m,1,0)|sh(m,-1,0)|sh(m,0,1)|sh(m,0,-1)
class Cv:
    """Canvas size and mask makers. Every maker returns a boolean mask."""
    def __init__(s,w,h): s.w,s.h=w,h; s.X,s.Y=np.meshgrid(np.arange(w).astype(float),np.arange(h).astype(float))
    def ell(s,cx,cy,rx,ry=None,rot=0):
        ry=rx if ry is None else ry; x,y=s.X-cx,s.Y-cy; rx,ry=rx+.15,ry+.15      # +.15 keeps single pixels off the tips
        if rot: co,si=math.cos(rot),math.sin(rot); x,y=x*co+y*si,-x*si+y*co
        return (x/rx)**2+(y/ry)**2<=1.0
    def cap(s,p,q,r0,r1=None):
        """Capsule, tapering from r0 to r1: limbs."""
        r1=r0 if r1 is None else r1; px,py=p; dx,dy=q[0]-px,q[1]-py; L=dx*dx+dy*dy or 1e-9
        t=np.clip(((s.X-px)*dx+(s.Y-py)*dy)/L,0,1); return np.hypot(s.X-px-t*dx,s.Y-py-t*dy)<=r0+(r1-r0)*t
    def poly(s,pts):
        ins=np.zeros((s.h,s.w),bool); n=len(pts); x,y=s.X+1e-4,s.Y+1e-4
        for i in range(n):
            (x0,y0),(x1,y1)=pts[i],pts[(i+1)%n]
            if y0!=y1: ins^=((y0>y)!=(y1>y))&(x<(x1-x0)*(y-y0)/(y1-y0)+x0)
        return ins
    def rect(s,x0,y0,x1,y1): return (s.X>=x0)&(s.X<=x1)&(s.Y>=y0)&(s.Y<=y1)
    def rows(s,cx,y,ws,shift=None):
        """Hand-set silhouette: the width of every row, centred on cx. The best tool for hats, heads and boots."""
        m=np.zeros((s.h,s.w),bool)
        for k,wd in enumerate(ws):
            yy=int(round(y))+k; wd=int(round(wd))
            if wd<=0 or not 0<=yy<s.h: continue
            x0=int(math.floor(cx-(wd-1)/2+.5+(shift[k] if shift else 0))); m[yy,max(0,x0):max(0,x0+wd)]=True
        return m
    def path(s,pts,r0,r1=None):
        r1=r0 if r1 is None else r1; m=np.zeros((s.h,s.w),bool); n=len(pts)-1
        for i in range(n): m|=s.cap(pts[i],pts[i+1],r0+(r1-r0)*i/n,r0+(r1-r0)*(i+1)/n)
        return m
    def curve(s,pts):
        """Clean 1 px line with no doubled corners."""
        P=[]
        for a,b in zip(pts,pts[1:]):
            k=max(2,int(math.hypot(b[0]-a[0],b[1]-a[1])*4))
            for i in range(k+1):
                q=(int(round(a[0]+(b[0]-a[0])*i/k)),int(round(a[1]+(b[1]-a[1])*i/k)))
                if not P or P[-1]!=q: P.append(q)
        i=1
        while i<len(P)-1:
            (x0,y0),(x1,y1),(x2,y2)=P[i-1:i+2]
            if (x0==x1 or y0==y1) and (x1==x2 or y1==y2) and x0!=x2 and y0!=y2: P.pop(i)
            else: i+=1
        m=np.zeros((s.h,s.w),bool)
        for x,y in P:
            if 0<=x<s.w and 0<=y<s.h: m[y,x]=True
        return m
    def part(s): return Part(s)
class Part:
    """One layer: a limb, a hat, a prop. Methods chain."""
    def __init__(s,cv): s.cv=cv; s.a=np.zeros((cv.h,cv.w),np.uint8)
    @property
    def m(s): return s.a>0
    def fill(s,m,col): s.a[m]=c(col); return s
    def on(s,m,col): s.a[m&s.m]=c(col); return s            # shade: only inside what is already there
    def only(s,m,old,col): s.a[m&(s.a==c(old))]=c(col); return s
    def cut(s,m): s.a[m]=0; return s
    def px(s,col,*pts):
        for x,y in pts:
            x,y=int(round(x)),int(round(y))
            if 0<=x<s.cv.w and 0<=y<s.cv.h: s.a[y,x]=c(col)
        return s
    def stamp(s,rows,key,x,y,clip=False):
        """Pixels typed as text: rows of characters, key maps a character to a colour."""
        x,y=int(round(x)),int(round(y))
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch not in ' .' and 0<=x+i<s.cv.w and 0<=y+j<s.cv.h and (not clip or s.a[y+j,x+i]): s.a[y+j,x+i]=c(key[ch])
        return s
    def grid(s,rows,x,y,swap=None,flip=False,clip=False):
        """Pixels typed as text, one letter per palette colour (ALPHA). '.' and ' ' are empty. swap: {letter or hex: hex}. This is how
        faces, hands, badges and tools are drawn. study.py grid prints real cast pixels in the same letters."""
        if isinstance(rows,str): rows=[t for t in rows.split('\n') if t.strip()]
        w=max(len(t) for t in rows); x,y=int(round(x)),int(round(y)); sw={c(k):c(v) for k,v in (swap or {}).items()}
        for j,t in enumerate(rows):
            t=t.ljust(w,'.'); t=t[::-1] if flip else t
            for i,ch in enumerate(t):
                if ch not in ' .' and 0<=x+i<s.cv.w and 0<=y+j<s.cv.h and (not clip or s.a[y+j,x+i]): k=ALPHA.index(ch)+1; s.a[y+j,x+i]=sw.get(k,k)
        return s
    def recolor(s,mp): t=np.arange(65); [t.__setitem__(c(k),c(v)) for k,v in mp.items()]; s.a=t[s.a].astype(np.uint8); return s
    def rimdown(s,sides='rd'):
        """Soft coloured edge: the edge pixels go one step darker."""
        m=s.m; e=np.zeros_like(m)
        for ch,d in dict(l=(1,0),r=(-1,0),u=(0,1),d=(0,-1)).items():
            if ch in sides: e|=m&~sh(m,*d)
        s.a[e]=DOWN[s.a[e]]; return s
class Frame:
    def __init__(s,cv): s.cv=cv; s.a=np.zeros((cv.h,cv.w),np.uint8); s.owner=np.zeros((cv.h,cv.w),np.uint8); s.names=['rest']
    def _own(s,m,layer):
        if layer not in s.names: s.names.append(layer)
        s.owner[m]=s.names.index(layer)
    def add(s,p,contact='',layer='rest'):
        """Lay a part on top. contact='d','r','l','u': sides where it drops a 1 px shadow on the parts below.
        layer: an optional name ('hat', 'cape'), so split() can hand the sprite to an editor in separate layers."""
        m=p.m; s._own(m,layer)
        for ch in contact:
            e=sh(m,*{'d':(0,1),'r':(1,0),'l':(-1,0),'u':(0,-1)}[ch])&~m&(s.a>0); s.a[e]=DOWN[s.a[e]]
        s.a[m]=p.a[m]; return s
    def under(s,p,layer='rest'): m=p.m&(s.a==0); s._own(m,layer); s.a[m]=p.a[m]; return s
    def split(s):
        """Visible pixels per named layer, bottom to top. Stacked again they give exactly this frame."""
        return {n:np.where(s.owner==i,s.a,0).astype(np.uint8) for i,n in enumerate(s.names) if (s.owner[s.a>0]==i).any()}
    def outline(s,col='2e222f'): m=s.a>0; s.a[di(m)&~m]=c(col); return s
    def rgba(s): return LUT[s.a]
def ik(a,b,l1,l2,bend):
    """Two-bone limb: returns (elbow or knee, reachable end point)."""
    dx,dy=b[0]-a[0],b[1]-a[1]; d=math.hypot(dx,dy) or 1e-6; m=min(d,l1+l2-.01)
    if d>m: b=(a[0]+dx*m/d,a[1]+dy*m/d); dx,dy=b[0]-a[0],b[1]-a[1]; d=m
    d=max(d,abs(l1-l2)+.01); k=(l1*l1-l2*l2+d*d)/(2*d); h=math.sqrt(max(0,l1*l1-k*k)); ux,uy=dx/d,dy/d
    return (a[0]+ux*k-uy*h*bend,a[1]+uy*k+ux*h*bend),b
def shear(p,cy,k):
    """Tilt a part about row cy by sliding rows whole pixels. Never use rotation with resampling."""
    a=p.a; o=np.zeros_like(a); w=a.shape[1]
    for y in np.nonzero(a.any(1))[0]:
        xs=np.nonzero(a[y])[0]; X=xs+int(round((y-cy)*k)); m=(X>=0)&(X<w); o[y,X[m]]=a[y,xs[m]]
    p.a=o; return p
def shadow(cv,cx,y,w,col='3e3546'):
    """The cast's floor shadow: four rows with thin tips, widest in the second. Call with y=G+1."""
    w=max(3,int(round(w))); return cv.part().fill(cv.rows(int(round(cx)),y-1,[int(w*.83),w,int(w*.875),int(w*.66)]),col)
def smooth(pts,k=6):
    """Catmull-Rom curve through the points."""
    if len(pts)<3: return list(pts)
    P=[pts[0]]+list(pts)+[pts[-1]]; o=[]
    for i in range(1,len(P)-2):
        a,b,c_,d=P[i-1:i+3]
        for j in range(k): t=j/k; o.append(tuple(.5*((2*b[q])+(-a[q]+c_[q])*t+(2*a[q]-5*b[q]+4*c_[q]-d[q])*t*t+(-a[q]+3*b[q]-3*c_[q]+d[q])*t**3) for q in(0,1)))
    return o+[pts[-1]]
def _box(a): p=np.pad(a,1,mode='edge'); return sum(p[1+i:p.shape[0]-1+i,1+j:p.shape[1]-1+j] for i in(-1,0,1) for j in(-1,0,1))/9
def tidy(ix,m,n=2):
    """Remove lonely pixels from a band map, so shade planes stay clean shapes."""
    for _ in range(n):
        for y,x in zip(*np.nonzero(m)):
            nb=[ix[y+i,x+j] for i,j in((1,0),(-1,0),(0,1),(0,-1)) if 0<=y+i<m.shape[0] and 0<=x+j<m.shape[1] and m[y+i,x+j]]
            if nb and nb.count(ix[y,x])<2 and max(nb.count(v) for v in nb)>=2: ix[y,x]=max(set(nb),key=nb.count)
    return ix
def volume(q,m,ramp,r=7,light=(-.55,-.68),cut=(1.13,.84,.34,.06),tilt=0.0,clip=False):
    """Shade any silhouette as if it were puffed up, lit from the upper left, in flat bands. This is the workhorse for heads, hats, sleeves,
    boots and bellies. ramp: five colours, highlight, light, base, shade, deep. r: how far in from the edge the surface keeps curving, so
    r = half the width gives a ball and r = 3 a slab with rounded edges. tilt > 0 leans the whole form toward the shade side."""
    if clip: m=m&q.m
    if not m.any(): return q
    d=np.zeros(m.shape); e=m.copy(); k=0
    while e.any() and k<r: d[e]+=1; e=er(e) if k%2 else e&sh(e,1,0)&sh(e,-1,0)&sh(e,0,1)&sh(e,0,-1)&sh(e,1,1)&sh(e,-1,-1)&sh(e,1,-1)&sh(e,-1,1); k+=1
    h=np.sqrt(np.clip(1-(1-np.clip(d/r,0,1))**2,0,1))*r
    for _ in range(2): h=_box(h)
    gy,gx=np.gradient(h); n=np.sqrt(gx*gx+gy*gy+1); lz=math.sqrt(max(.05,1-light[0]**2-light[1]**2)); lam=(-gx*light[0]-gy*light[1]+lz)/n
    ys,xs=np.nonzero(m); lam=lam-tilt*((q.cv.X-xs.mean())/max(4,np.ptp(xs)/2)+.6*(q.cv.Y-ys.mean())/max(4,np.ptp(ys)/2))
    lam=lam/lz*.6; ix=np.full(m.shape,4); 
    for i in(3,2,1,0): ix[lam>cut[i]]=i
    ix=tidy(ix,m); 
    for i,k in enumerate(ramp): q.a[m&(ix==i)]=c(k)
    return q
def cloth(cv,ax,ay,L,w0,w1,phase,n=1.4,amp=1.6,droop=0,cut=2.2):
    """Scarf or tail streaming to +x: a flat band, with round guides rolling root to tip and cutting it where they touch."""
    m=np.zeros((cv.h,cv.w),bool); lam=L/n
    for i in range(int(L)+1):
        t=i/L; mid=ay+droop*t*t; hw=(w0+(w1-w0)*t)/2; off=amp*min(1,t*2.2)*math.sin(2*math.pi*(i/lam-phase)); x=int(round(ax+i))
        ys=np.arange(cv.h)
        if 0<=x<cv.w: m[(ys>=round(mid-hw+off))&(ys<round(mid+hw+off)),x]=True
    for k in range(-1,int(n)+2):
        for side,sg in ((.25,1),(.75,-1)):
            s=(phase%1+k+side)*lam
            if 2<s<L*.96: t=s/L; m&=~cv.ell(ax+s,ay+droop*t*t-sg*((w0+(w1-w0)*t)/2+cut*.55),cut)
    return m
# ---------- smears and effects
def crescent(cv,cx,cy,r,w,a0,a1,cols,sq=1.0):
    """Path smear: a whole swing as one crescent for one 40-45 ms frame. cols run outer to inner: use the weapon's own colours."""
    p=cv.part(); X=cv.X-cx; Y=(cv.Y-cy)/sq; R=np.hypot(X,Y); A=np.arctan2(Y,X); lo,hi=min(a0,a1),max(a0,a1)
    A=np.where(A<lo-.05,A+2*math.pi,A); A=np.where(A>hi+.05,A-2*math.pi,A); u=(A-a0)/(a1-a0); ok=(u>=0)&(u<=1)
    th=w*np.sin(np.pi*np.clip(u,0,1)**1.5)**.75; d=r-R; m=ok&(d>=0)&(d<th); n=len(cols)
    for i,k in enumerate(cols): p.fill(m&(d>=th*i/n)&(d<th*(i+1)/n),k)
    return p
def spike(cv,x0,y0,x1,y1,w0,w1,cols):
    """Stretch smear: thin at the last position, full at the new one, flat stripes along it."""
    p=cv.part(); dx,dy=x1-x0,y1-y0; L=math.hypot(dx,dy) or 1; ux,uy=dx/L,dy/L; t=((cv.X-x0)*ux+(cv.Y-y0)*uy)/L; v=(-(cv.X-x0)*uy+(cv.Y-y0)*ux)*(1 if ux>=0 else -1)      # cols run top to bottom whichever way it flies
    half=w0+(w1-w0)*np.clip(t,0,1)**.7; m=((t>=0)&(t<=1)&(np.abs(v)<=half))|(np.hypot(cv.X-x1,cv.Y-y1)<=w1); f=np.clip((v+half)/(2*half+1e-6),0,.999); n=len(cols)
    for i,k in enumerate(cols): p.fill(m&(f>=i/n)&(f<(i+1)/n),k)
    return p
def sparks(cv,x,y,a,k,n=3,step=4.0):
    """Tiny white squares left on the path after a smear. k = frames since the smear."""
    p=cv.part(); s=[2,2,1][min(2,k)]
    for i in range(n): X,Y=round(x+math.cos(a)*step*i),round(y+math.sin(a)*step*i); p.fill(cv.rect(X,Y,X+s-1,Y+s-1),'ffffff')
    return p
def pop(cv,x,y,r,t,cols=('ffffff','fbff86','f79617','9e4539')):
    """Impact flash, t 0..1: a disc eaten into a crescent while it darkens. Start 2-3 of different sizes a frame apart."""
    if t>=1: return cv.part()
    m=cv.ell(x,y,r*(.8+.35*t))
    if t>.25: m&=~cv.ell(x+r*(1-t)*.6,y+r*(1-t)*.5,r*(.55+.65*t))
    return cv.part().fill(m,cols[min(len(cols)-1,int(t*len(cols)))])
def dust(cv,x,y,k,s=1.0,d=1):
    """Foot dust, k = age in frames 0..3: balls, smaller balls, plus shapes, dots. d = direction it drifts."""
    p=cv.part()
    for i in range(3):
        X=x+d*(i*4+k*2.5)*s; Y=y-1-(k*.8+(i==1))*s
        if k<2: r=max(.8,(2.4-.7*k-.4*i)*s); p.fill(cv.ell(X,Y,r),'c7dcd0').on(cv.ell(X-.5,Y-.6,r*.8),'ffffff')
        elif k==2: X,Y=round(X),round(Y); p.fill(cv.rect(X-1,Y,X+1,Y)|cv.rect(X,Y-1,X,Y+1),'c7dcd0')
        elif k==3: p.px('c7dcd0',(X,Y))
    return p
def ring(cv,x,y,r,t,cols=('ffffff','fbff86','f9c22b','cd683d'),sq=1.0,gaps=0):
    """Shock or sound ring, t 0..1: grows fast then slowly, thins, breaks into dashes (gaps) and darkens."""
    R=r*(1-(1-t)**2); w=max(.8,2.6*(1-t)); d=np.hypot(cv.X-x,(cv.Y-y)/sq); m=(d<=R)&(d>R-w); A=np.arctan2(cv.Y-y,cv.X-x)
    if gaps and t>.45: m&=np.sin(A*gaps)>(t-.45)*1.6-.5
    return cv.part().fill(m,cols[min(len(cols)-1,int(t*len(cols)))])
def puff(cv,x,y,r,t,cols=('ffffff','c7dcd0','9babb2')):
    """One ball of smoke, t 0..1: grows, opens a hole, breaks into pieces. Use 4 to 8 with different sizes and start times. For soot
    pass ('7f708a','625565','3e3546')."""
    p=cv.part()
    if t>=1: return p
    R=r*(.7+.5*min(1,t*2)); m=cv.ell(x,y,R,R*.92)
    if t<.45: p.fill(m,cols[1]); p.on(cv.ell(x-R*.25,y-R*.3,R*.78,R*.72),cols[0]); p.on(m&~sh(m,-1,-1),cols[2]); return p
    k=(t-.45)/.55; m&=~cv.ell(x+R*.12,y+R*.1,R*(.35+.62*k)); A=np.arctan2(cv.Y-y,cv.X-x); m&=np.sin(A*3+x)>k*1.9-1.1
    p.fill(m,cols[1]); p.on(m&(cv.Y<y-R*.1)&(k<.5),cols[0]); p.on(m&(cv.Y>y+R*.3),cols[2]); return p
def cloud(cv,x,y,s=1.0,ramp=('ffffff','c7dcd0','9babb2','7f708a'),t=0):
    """A cloud with a flat belly. Storm ramp: ('9babb2','7f708a','625565','3e3546'). t makes it breathe."""
    q=cv.part(); B=[(-20,3,8),(-10,-3,10),(3,-6,11),(15,-1,9),(23,4,6.5),(0,4,10),(-12,5,8),(12,5,8)]
    for d,k,g in((0,3,0),(1.4,2,1.2),(2.8,1,3.0),(4.6,0,5.4)):
        for i,(a,b,r) in enumerate(B):
            if r-g>1: q.fill(cv.ell(x+a*s-d*.6*s,y+b*s-d*s,(r-g+.7*math.sin(t+i))*s)&(cv.Y<y+9*s),ramp[k])
    return q
def bolt(cv,pts,w=2.2,seed=0,cols=('4d9be6','8fd3ff','ffffff'),amp=4,forks=1):
    """Lightning through the points. Change the seed every frame: it must never repeat a shape. Show for 3 to 4 frames."""
    r=random.Random(seed); q=cv.part(); P=[pts[0]]
    for a,b in zip(pts,pts[1:]):
        L=math.dist(a,b) or 1; n=max(3,int(L/6)); nx,ny=-(b[1]-a[1])/L,(b[0]-a[0])/L
        for i in range(1,n+1): k=(1 if (i+seed)%2 else -1)*r.uniform(.35,1)*amp if i<n else 0; P.append((a[0]+(b[0]-a[0])*i/n+nx*k,a[1]+(b[1]-a[1])*i/n+ny*k))
    F=[]
    for _ in range(forks): i=r.randrange(1,max(2,len(P)-1)); a=r.uniform(-1,1)+math.atan2(P[-1][1]-P[0][1],P[-1][0]-P[0][0]); F.append([P[i],(P[i][0]+math.cos(a)*6,P[i][1]+math.sin(a)*6),(P[i][0]+math.cos(a+.6)*11,P[i][1]+math.sin(a+.6)*11)])
    for k,g in((0,.9),(1,.1),(2,-.8)):
        if w+g>0: q.fill(cv.path(P,(w+g)/1.9,(w+g)/3),cols[k]); [q.fill(cv.path(f,max(.5,(w+g)/3)),cols[k]) for f in F if k<2]
    return q
def flame(cv,x,y,h,seed=0,w=.42,cols=('ea4f36','fb6b1d','f9c22b','fbff86'),lean=0):
    """Fire standing on (x,y). Same base, new tongues every frame (seed = frame number). lean pushes the tips sideways."""
    r=random.Random(seed*7+1); q=cv.part(); T=[(-.55,.55+.2*r.random()),(.5,.5+.25*r.random()),(-.15,.85+.15*r.random()),(.2,.7+.25*r.random())]
    for k,c_ in enumerate(cols):
        z=(1,.76,.54,.3)[k]
        q.fill(cv.ell(x,y-h*w*z*.8,h*w*z,h*w*z*.8),c_)
        for u,v in T: q.fill(cv.poly(smooth([(x+(u-.5)*h*w*z,y-h*w*z*.8),(x+u*h*w*z+lean*.4*z,y-h*v*z*.6),(x+u*h*w*.7*z+lean*z,y-h*v*z),(x+(u+.55)*h*w*z+lean*.3*z,y-h*v*z*.5),(x+(u+.5)*h*w*z,y-h*w*z*.7),(x+(u-.5)*h*w*z,y-h*w*z*.8)],3)),c_)
    if seed%2: q.px(cols[2],(x+r.uniform(-.4,.4)*h,y-h*1.1))
    return q
def splash(cv,x,y,k,n=7,s=1.0,cols=('ffffff','8fd3ff','4d9be6')):
    """Water hit, k = frame 0..6: ripple first, crown of drops up, each drop on its own arc, ripple thins last. (x,y) on the surface."""
    q=cv.part(); w=(7+5*k)*s; m=cv.ell(x,y,w,w*.22)&~cv.ell(x,y,w-1.6,max(.5,w*.22-1)); k<6 and q.fill(m if k<4 else m&(np.sin(cv.X*1.3)>0),cols[1 if k<3 else 2])
    if k==0: q.fill(cv.ell(x,y-1,5*s,2.4*s),cols[0])
    if 0<k<3: q.fill(cv.poly(smooth([(x-5*s,y),(x-2*s,y-7*s*k),(x,y-9*s*k),(x+2*s,y-7*s*k),(x+5*s,y),(x-5*s,y)],4)),cols[1]).on(cv.rect(x-9,0,x-1,cv.h),cols[0])
    if k: 
        for i in range(n): a=-math.pi*(i+.5)/n; v=(4+(i*5%3)*1.3)*s; X,Y=x+math.cos(a)*v*k*1.1,y+math.sin(a)*v*k*1.35+.95*k*k*s; Y<y and q.fill(cv.ell(X,Y,max(.6,(1.9-k*.22)*s)),cols[i%2])
    return q
def sparkle(cv,x,y,k,col='ffffff'):
    """Glint, k 0..3: dot, plus, open cross, four dots."""
    x,y=round(x),round(y); q=cv.part(); L=[[(0,0)],[(0,0),(1,0),(-1,0),(0,1),(0,-1),(2,0),(-2,0),(0,2),(0,-2)],[(2,0),(-2,0),(0,2),(0,-2),(3,0),(-3,0),(0,3),(0,-3)],[(3,3),(-3,3),(3,-3),(-3,-3)]][min(3,k)]; return q.px(col,*[(x+a,y+b) for a,b in L])
def melt(p,dx,dy,t,seed=1):
    """Dissolve a part into streaks along (dx,dy), t 0..1. For a dash, a teleport or an after-image."""
    a=p.a; o=np.zeros_like(a); h,w=a.shape; ys,xs=np.nonzero(a); r=random.Random(seed); y=ys.min() if len(ys) else 0
    while len(ys) and y<=ys.max():
        th=r.choice((1,1,2)); lag=r.uniform(.3,1); keep=r.random()>t*1.05-.25
        for yy in range(y,min(y+th,h)):
            X=np.nonzero(a[yy])[0]; g=r.random()
            if keep and len(X): k=(np.random.RandomState(yy+seed).rand(len(X))>t*.55) if t>.5 else np.ones(len(X),bool); X2=X[k]+int(round(dx*t*lag)); Y2=yy+int(round(dy*t*lag)); ok=(X2>=0)&(X2<w); 0<=Y2<h and o.__setitem__((Y2,X2[ok]),a[yy,X[k][ok]])
        y+=th
    q=Part(p.cv); q.a=o; return q
def ghost(cv,f,cols=('f68181','cf657f'),dx=0,dy=0,line=False):
    """After-image: a whole frame flattened to one colour with a darker edge, or only its contour (line). Add it with f.under()."""
    a=f.a if hasattr(f,'a') else f; m=(a>0)&(a!=C['3e3546']); q=Part(cv); m=sh(m,int(dx),int(dy)); e=m&~er(m); line or q.fill(m,cols[0]); return q.fill(e,cols[1])
def bubble(cv,x,y,w,h,tx,ty,shout=0,t=0):
    """Speech bubble centred on (x,y) with its tail at (tx,ty). shout > 0 gives spikes that flicker with t."""
    q=cv.part(); m=cv.poly([(x-4,y+h*.5),(x+5,y+h*.5),(tx,ty)])
    if shout: m|=cv.poly([(x+(w+(shout if i%2 else -1)+(1.5 if (i+t)%4==1 else 0))*math.cos(i*math.pi/13),y+(h+(shout if i%2 else -1))*math.sin(i*math.pi/13)) for i in range(26)])
    else: m|=cv.rect(x-w+3,y-h,x+w-3,y+h)|cv.rect(x-w,y-h+3,x+w,y+h-3)|cv.rect(x-w+1,y-h+1,x+w-1,y+h-1)
    q.fill(m,'ffffff'); return q.on(m&~sh(m,0,-2)&(cv.Y>y),'c7dcd0')
def pull(p,dx,dy=0,rows=2):
    """Whole-body smear for one 40 ms frame: every pair of rows trails out in its own colour, longest in the middle."""
    a=p.a; o=a.copy(); ys=np.nonzero(a.any(1))[0]
    if not len(ys): return p
    y0,y1=ys.min(),ys.max(); W=a.shape[1]
    for y in ys:
        X=np.nonzero(a[y])[0]; u=(y-y0)/max(1,y1-y0); L=int(abs(dx)*max(.15,1-abs(u-.45)*1.7)*(1 if (y//rows)%2 else .82))
        for i in range(1,L+1):
            if dx>0 and X[-1]+i<W: o[y,X[-1]+i]=a[y,max(X[0],X[-1]-1)]
            if dx<0 and X[0]-i>=0: o[y,X[0]-i]=a[y,min(X[-1],X[0]+1)]
    p.a=o; return p
# ---------- legs. Characters face LEFT: front is -x. Each entry is (x, lift, toe): toe 1 = heel strike, -1 = pushing off
WALK_BODY=[1,2,0,-1]          # px down: contact, sink, pass, rise. Index with i%4
RUN_BODY=[-4,-6,3]            # jump, jump, land. Index with i%3
def walk_feet(i,step=3):
    """Eight-frame walk. Returns (near, far). A planted foot moves back exactly `step` px a frame, so nothing slides."""
    s=step; T=[(-2*s,0,1),(-s,0,0),(0,0,0),(s,0,0),(2*s,0,-1),(1.6*s,4,-1),(-.2*s,4,0),(-1.9*s,3,1)]; return T[i%8],T[(i+4)%8]
def run_feet(i,reach=10):
    """Six-frame run: jump, jump, land, then the other leg leads. Returns (near, far) relative to the raised body."""
    r=reach; A=[((-r,3,1),(r,1,-1)),((-.8*r,1,0),(.9*r,4,-1)),((-.5*r,0,0),(.5*r,0,-1))][i%3]; return A if (i//3)%2==0 else A[::-1]
def trot_feet(i,step=3):
    """Four legs, eight frames. Returns (near front, near back, far front, far back); diagonal pairs move together."""
    a,b=walk_feet(i,step); return a,b,b,a
def gallop(i):
    """Four legs, six frames at 60 to 65 ms. Returns (body length factor, body lift, pitch, near front, near back) with feet as (x, lift).
    Gather, push, stretch, stretch, land on the front feet, fold the back under."""
    return [(.82,2,0,(-2,4),(3,3)),(.95,0,.18,(-9,8),(2,0)),(1.25,7,.10,(-16,7),(15,5)),(1.28,8,0,(-17,4),(16,6)),(1.05,5,-.14,(-9,0),(13,9)),(.86,1,-.10,(-4,0),(6,5))][i%6]
def wheel_feet(i,r=6,n=4,step=.55):
    """Legs too fast to see: n boots on one turning wheel, as (x, lift). Never the same set twice in a row."""
    return [(r*1.35*math.cos(i*step*2.2+k*2*math.pi/n),max(0,r+r*math.sin(i*step*2.2+k*2*math.pi/n))) for k in range(n)]
# ---------- preview, export, checks
def stats(a):
    """Detail numbers of an index array: pixels, separate colour shapes, pixels per shape, colours, single-pixel shapes."""
    a=np.asarray(a); h,w=a.shape; seen=a==0; sizes=[]
    for y,x in zip(*np.nonzero(a)):
        if seen[y,x]: continue
        st=[(y,x)]; seen[y,x]=True; k=a[y,x]; n=0
        while st:
            i,j=st.pop(); n+=1
            for u,v in((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
                if 0<=u<h and 0<=v<w and not seen[u,v] and a[u,v]==k: seen[u,v]=True; st.append((u,v))
        sizes.append(n)
    n=sum(sizes); return dict(pixels=n,shapes=len(sizes),px_per_shape=round(n/max(1,len(sizes)),1),colours=len(np.unique(a[a>0])),singles=sum(q==1 for q in sizes))
def _img(f): return Image.fromarray(f.rgba(),'RGBA')
def sheet(frames,path,scale=6,cols=6,bg=(134,134,134)):
    """Contact sheet for looking at your own work."""
    n=len(frames); w,h=frames[0].cv.w+2,frames[0].cv.h+2; im=Image.new('RGB',(min(cols,n)*w,-(-n//cols)*h),(88,75,90))
    for i,f in enumerate(frames): x,y=i%cols*w,i//cols*h; im.paste(bg,(x,y,x+w-2,y+h-2)); q=_img(f); im.paste(q,(x,y),q)
    im.resize((im.width*scale,im.height*scale),0).save(path); return path
def gif(frames,ms,path,scale=5,bg=(134,134,134)):
    o=[]
    for f in frames: b=Image.new('RGB',(f.cv.w,f.cv.h),bg); q=_img(f); b.paste(q,(0,0),q); o.append(b.resize((b.width*scale,b.height*scale),0).quantize(64,dither=0))
    # GIF time runs in 10 ms steps, so the JSON is the exact timing
    o[0].save(path,save_all=True,append_images=o[1:],duration=[max(20,round(m/10)*10) for m in ms],loop=0,disposal=1); return path
def review(anims,cx,ground,rich=True):
    """The honest look: compares your character with what was measured over 52 characters and 238 moves. Returns printable lines.
    ok means inside the cast's range. A miss is a question, not an error: tiny, flat or object characters break some on purpose."""
    L=[]; say=lambda ok,t:L.append(('ok    ' if ok else 'LOOK  ')+t); A0=next(iter(anims.values())); a=A0['fr'][0].a; b=a.copy(); b[(a==C['3e3546'])&(np.arange(a.shape[0])[:,None]>=ground)]=0; ys,xs=np.nonzero(b); h=ys.max()-ys.min()+1; z=stats(b)
    if rich:
        say(30<=h<=95,f"height {h} px (cast: people 66 to 88, animals and small ones 31 to 68)"); say(30<=z['colours']<=50,f"{z['colours']} colours in one frame (people in the cast: 32 to 48)"); say(z['shapes']>=min(260,z['pixels']/9.5),f"{z['shapes']} separate colour shapes (people in the cast: 270 to 690, middle 455). Low means bare surfaces: add gear, seams, a patch, finger lines"); say(z['px_per_shape']<=10,f"{z['px_per_shape']} pixels per shape (people in the cast: 5 to 11, middle 6.7). High means big empty planes")
    say(z['singles']<=.45*z['shapes'],f"{z['singles']} single-pixel shapes (up to 40 percent of shapes is normal; more is noise)")
    ink=(b==C['2e222f']).sum()/z['pixels']; say(ink<.10,f"{100*ink:.0f} percent darkest ink (cast: 1 to 5). High means outlines are doing the work that value should do")
    lum=LUT[:,:3]@np.array([.3,.59,.11]); v=lum[b[b>0]]; say(np.percentile(v,90)-np.percentile(v,10)>110,f"value range {np.percentile(v,10):.0f} to {np.percentile(v,90):.0f} (needs real lights and real darks)")
    base=A0['fr'][0].a
    for n,A in anims.items():
        f,ms=A['fr'],A['ms']; go=A.get('go',0); d=[int((f[i].a!=f[i-1].a).sum()) for i in range(len(f))]
        if len(f)>2: say(d[0]<=1.6*max(d[1:]),f"{n}: last frame to first changes {d[0]} px, others {min(d[1:])} to {max(d[1:])}")
        if n!=next(iter(anims)) and not go:
            sm=[i for i,m in enumerate(ms) if m<=50]; hold=max([m for i,m in enumerate(ms) if any(0<j-i<=3 for j in sm)] or [0]); say(hold>=130,f"{n}: longest wait just before a fast frame is {hold} ms (cast: 140 to 270, middle 210)"); say(len(set(ms))>=5,f"{n}: {len(set(ms))} different frame times (equal frames feel mechanical)")
            for w,g in(('starts',f[0]),('ends',f[-1])): k=int((g.a!=base).sum()); say(k<.35*z['pixels'],f"{n}: {w} {k} px away from the resting pose")
        if n==next(iter(anims)): t=[int(np.nonzero(g.a.any(1))[0][0]) for g in f]; say(1<=max(t)-min(t)<=8,f"{n}: top edge moves {max(t)-min(t)} px (a standing breath is 1 px, held for half the cycle)")
    return L
def check(anims,cx,ground,max_colors=48):
    """anims: {name:{'fr':[Frame],'ms':[int],'go':px floor speed}}. Returns a list of problems; empty is good."""
    bad=[]; used=set()
    for n,A in anims.items():
        if len(A['fr'])!=len(A['ms']): bad.append(f"{n}: {len(A['fr'])} frames but {len(A['ms'])} timings")
        for i,f in enumerate(A['fr']):
            m=f.a>0; used|=set(np.unique(f.a))-{0}
            if m[0].any() or m[-1].any() or m[:,0].any() or m[:,-1].any(): bad.append(f"{n} frame {i}: touches the canvas edge")
            if not m.any(): bad.append(f"{n} frame {i}: empty")
        for i in range(len(A['fr'])-1):
            if (A['fr'][i].a==A['fr'][i+1].a).all(): bad.append(f"{n}: frames {i} and {i+1} are identical, merge them into one longer frame")
    if len(used)>max_colors: bad.append(f"{len(used)} colours, more than {max_colors}")
    return bad
def export(name,anims,cx,ground,out):
    """One transparent PNG with a row per move, a JSON with timing and anchor, and a GIF per move."""
    os.makedirs(out,exist_ok=True); cv=next(iter(anims.values()))['fr'][0].cv; cols=max(len(A['fr']) for A in anims.values())
    im=Image.new('RGBA',(cols*cv.w,len(anims)*cv.h)); meta=dict(name=name,frame=[cv.w,cv.h],anchor=[cx,ground],faces='left',moves={})
    for r,(n,A) in enumerate(anims.items()):
        for i,f in enumerate(A['fr']): im.paste(_img(f),(i*cv.w,r*cv.h))
        meta['moves'][n]=dict(row=r,frames=len(A['fr']),ms=A['ms'],floor_px_per_frame=A.get('go',0)); gif(A['fr'],A['ms'],f"{out}/{name}-{n.lower().replace(' ','-')}.gif")
    im.save(f'{out}/{name}.png'); json.dump(meta,open(f'{out}/{name}.json','w'),indent=1); return meta
