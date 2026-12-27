"""LETTRO, post-box hound. A second worked example with a different body: four legs, no hands, no hat. His mouth is the slot, a letter is his
tongue, the red flag is his tail, and a snail (snail mail) rides on top. Shows: trot_feet, gallop, a face built from an object, whole-body squash.
Run: python3 example_lettro.py OUTDIR"""
import sys
from parts import *
W,H=170,104; cv=Cv(W,H); CX,G=88,92
RED=['fca790','f57d4a','e83b3b','ae2334','6e2727']; DOG=['ffffff','fdcbb0','ab947a','966c6c','694f62']
BASE=dict(x=0,y=0,sq=0,st=1.0,pitch=0.0,feet=((-12,0,0),(11,0,0),(-7,0,0),(16,0,0)),head=(0,0),ear=0.0,flag=0.0,flagup=0,mood='half',slot=1,tongue=6,wag=0.0,snail=(0,0),peek=1,shw=58,look=0)
def draw(**k):
    p={**BASE,**k}; f=Frame(cv); x=CX+p['x']; y=G-p['y']; sq=p['sq']; st=p['st']; f.add(shadow(cv,x,G+1,p['shw']),'','shadow')
    bw,bh=20*st,max(14,24-sq); top=y-10-bh+sq*.35; pit=lambda u:-u*p['pitch']                                            # half width, height of the box; pitch lifts the front
    def leg(d,back,far):
        hx=x+(12 if back else -12)*st+(3 if far else 0); fx,fy=x+d[0],y-d[1]; hy=y-13+pit(hx-x); R=DOG if not far else DOG[2:]+DOG[-1:]*2
        kn=((hx+fx)/2+(2.4 if back else -1.6),(hy+fy)/2-.6); q=cv.part(); volume(q,cv.path(smooth([(hx,hy),kn,(fx+1,fy-3)],4),4.2 if back else 3.6,2.8),R,r=4); m=cv.rows(fx-1,fy-4,[7,9,10,9]); volume(q,m,R,r=3); far or etch(q,cv.rect(round(fx)-4,round(fy)-2,round(fx)-4,round(fy)-1)|cv.rect(round(fx)-1,round(fy)-2,round(fx)-1,round(fy)-1),2); f.add(q,'','legs')
    F=p['feet']; leg(F[3],1,1); leg(F[2],0,1)
    # tail: the flag of the box, hinged on its side
    q=cv.part(); a=-1.1+p['wag'] if not p['flagup'] else -1.57+p['wag']*.3; o=(x+bw-2,top+9+pit(bw)); L=15; e_=(o[0]+math.cos(a)*L,o[1]+math.sin(a)*L); q.fill(cv.cap(o,e_,1.1),'9babb2').on(cv.curve([o,e_]),'ffffff'); nx,ny=-math.sin(a),math.cos(a)
    m=cv.poly([(e_[0]+nx*u+math.cos(a)*v,e_[1]+ny*u+math.sin(a)*v) for u,v in((0,-7),(10,-6),(8,-2.5),(10,1),(0,1))]); volume(q,m,MAT['gold'],r=3); f.add(q,'','flag')
    leg(F[1],1,0); leg(F[0],0,0)
    # the box
    q=cv.part(); n=int(round(bh)); ws=[bw*2-14,bw*2-7,bw*2-4,bw*2-2]+[bw*2]*(n-4); m=cv.rows(x,top,ws); m2=np.zeros_like(m)
    for X in np.nonzero(m.any(0))[0]: d=int(round(pit(X-x))); m2[:,X]=np.roll(m[:,X],d)
    m=m2; volume(q,m,RED,r=9,cut=(1.22,.93,.30,.05)); Y=cv.Y-np.round(pit(cv.X-x)); lid=m&(np.abs(Y-(top+7))<.5); etch(q,lid,2); lift(q,sh(lid,0,1)&(cv.X<x+4)); q.on(m&(Y>=top+n-3),'6e2727').on(m&(Y>=top+n-3)&(cv.X<x-2),'ae2334')
    q.on(cv.poly([(x-bw+5,top+3),(x-bw+9,top+2),(x-bw+7,top+5),(x-bw+4,top+6)]),'ffffff')
    dy=pit(8); q.grid('''
.sssssss.
sfffffffj
sf9f9f9fj
sfffffffj
.jjjjjjj.''',x+3,top+n-10+dy,swap={'s':'fbff86','f':'f9c22b','9':'9e4539'})                                            # collection-times plate
    q.on(cv.poly([(x+12,top+10+dy),(x+16,top+10+dy),(x+15,top+14+dy),(x+11,top+15+dy)]),'9babb2').on(cv.poly([(x+12,top+10+dy),(x+13,top+10+dy),(x+12,top+15+dy)]),'c7dcd0'); rivets(q,[(x+bw-5,top+3+pit(bw)),(x+bw-5,top+n-6+pit(bw))],'steel')     # paint gone, bare metal
    # what has happened to him: a poster half torn off, a stamp nobody postmarked, scratches, a second seam
    q.on(cv.poly([(x-8,top+9+pit(-6)),(x+1,top+9+pit(-1)),(x+1,top+20+pit(-1)),(x-3,top+18+pit(-3)),(x-8,top+21+pit(-6))]),'fdcbb0').on(cv.poly([(x-3,top+18+pit(-3)),(x+1,top+20+pit(-1)),(x+1,top+16+pit(-1))]),'ab947a'); q.grid('''
.ggg...
ga9gg..
ggggd.d
dddddd.''',x-7,top+11+pit(-5),swap={'g':'a884f3','a':'6b3e75','9':'ffffff','d':'a2a947'}); q.on(cv.rect(x-7,top+16+round(pit(-5)),x-4,top+16+round(pit(-5))),'9e4539')
    etch(q,cv.curve([(x+3,top+11+pit(3)),(x+8,top+9+pit(8))])|cv.curve([(x+4,top+13+pit(4)),(x+7,top+12+pit(7))])|cv.rect(round(x+bw-9),top+8,round(x+bw-9),top+n-4),1); rivets(q,[(x+4,top+3+pit(4)),(x-6,top+3+pit(-6))],'gold')
    f.add(q,'','box')
    # head: the front of the box pushes out into a muzzle, with the slot for a mouth
    hx,hy=x-bw-3+p['head'][0],top+12+p['head'][1]+pit(-bw)
    if p['tongue']:                                                                                                       # a letter, a little past its delivery date
        T=p['tongue']; q=cv.part(); m=cv.poly([(hx-6,hy+7),(hx+3,hy+7),(hx+2,hy+8+T),(hx-7,hy+8+T)]); q.fill(m,'ffffff').on(m&~sh(m,-1,0),'c7dcd0').on(m&~sh(m,0,-1),'c7dcd0')
        if T>6: q.on(cv.curve([(hx-6,hy+T+7),(hx-2,hy+T+3),(hx+2,hy+T+7)]),'9babb2')
        q.on(cv.rect(hx-3,hy+T+2,hx-2,hy+T+3),'e83b3b'); under=q
    else: under=None
    q=cv.part(); m=cv.rows(hx+1,hy-10,[13,18,21,23,24,25,26,27,28,29,29,29,28,27,25,22,17]); volume(q,m,RED,r=7); s=cv.rows(hx-1,hy+4,[19,20,19] if p['slot']==1 else [19,21,21,21,20,17]); q.on(s,'45293f').on(sh(s,0,-1)&~s,'f57d4a').on(s&(cv.Y>hy+5.5)&(p['slot']>1),'2e222f'); q.on(sh(s,0,1)&~s,'6e2727')
    nose_=cv.rows(hx-13,hy-3,[5,7,7,6,4]); volume(q,nose_,['ffffff','7f708a','3e3546','2e222f','2e222f'],r=3)
    eyes(q,hx-1,hy-8+(0 if p['mood'] in('half','calm') else -1),'brown',p['mood'],look=p['look'],gap=8); brows(q,hx-1,hy-6,'6e2727',{'wide':'up','happy':'up'}.get(p['mood'],'sad'),2,8); q.px('fca790',(hx+8,hy+1),(hx+10,hy+2),(hx+8,hy+3))
    f.add(q,'dr','head')
    if under: f.add(under,'','letter')
    q=cv.part(); volume(q,cv.path([(hx+13,hy-6),(hx+14,hy+3),(hx+11,hy+11)],2.3),MAT['blue'],r=3); q.fill(cv.ell(hx+10,hy+14,3.4),'f9c22b').on(cv.ell(hx+9,hy+13,2),'fbff86').on(cv.rect(hx+9,hy+14,hx+11,hy+14),'9e4539').px('cd683d',(hx+12,hy+16),(hx+11,hy+17)); f.add(q,'','collar')
    # ears: canvas mail flaps, soft and heavy, two frames behind everything
    for far in(0,):
        a=1.75+p['ear']; o=(hx+9,hy-9); P=[o,(o[0]+math.cos(a-.5)*9,o[1]+math.sin(a-.5)*9),(o[0]+math.cos(a)*18,o[1]+math.sin(a)*18)]; q=cv.part(); m=cv.path(smooth(P,6),3.4,5.6); volume(q,m,MAT['leather'],r=5); stitch(q,[(u-2.6,v) for u,v in smooth(P,6)][3:],'fbb954'); f.add(q,'dr','ear')
    # companion: snail mail, with a stamp on the shell
    if p['snail'] is not None:
        sx,sy=x+6+p['snail'][0],top-1-p['snail'][1]+pit(6); q=cv.part(); m=cv.rows(sx-1,sy-3,[17,20,21,20],[0,0,0,1]); volume(q,m,MAT['moss'],r=3); volume(q,cv.ell(sx+3,sy-8,6.6,6.2),MAT['violet'],r=6); q.on(cv.curve([(sx+3+math.cos(t*.62)*(5.2-t*.42),sy-8+math.sin(t*.62)*(4.8-t*.4)) for t in range(12)]),'6b3e75'); q.grid(('9f9f9','f999f','99e99','f999f','9f9f9'),sx+3,sy-11,swap={'f':'c7dcd0'})
        if p['peek']: volume(q,cv.path([(sx-9,sy-3),(sx-10,sy-9)],2.6,2.8),MAT['moss'],r=3); q.fill(cv.curve([(sx-11,sy-11),(sx-13,sy-15)])|cv.curve([(sx-9,sy-11),(sx-8,sy-15)]),'a2a947').fill(cv.ell(sx-13,sy-16,1)|cv.ell(sx-8,sy-16,1),'ffffff').px(INK,(sx-14,sy-16),(sx-9,sy-16)).px('676633',(sx-11,sy-7))
        f.add(q,'d','snail')
    return f
def moves():
    o={}; S=lambda i,n,d=0:math.sin(2*math.pi*(i/n-d)); br=lambda i:1 if 2<=i%12<=8 else 0
    o['Idle']=dict(ms=[80]*24,go=0,fr=[draw(sq=br(i),head=(0,br(i-1)-br(i)),ear=.10*S(i,24,.15),wag=.16*S(i,12),tongue=6+br(i-2),snail=([0,0,-1,-1,-2,-2,-2,-1,-1,0,0,0][i//2],0),peek=i not in(20,21),mood='shut' if i in(12,13) else 'half') for i in range(24)])
    K=[]
    for i in range(8): nf,nb,ff,fb=trot_feet(i,3); d=WALK_BODY[i%4]*.6; K.append(draw(y=0,sq=d,feet=((nf[0]-12,)+nf[1:],(nb[0]+11,)+nb[1:],(ff[0]-7,)+ff[1:],(fb[0]+16,)+fb[1:]),head=(0,round(.9*S(i,4,.3))),ear=.20*S(i,4,.45),wag=.35*S(i,8),tongue=6+(i%4 in(2,3)),snail=(0,1 if i%4==0 else 0),pitch=.02*S(i,8)))
    o['Trot']=dict(ms=[65]*8,go=3,fr=K)
    R=[]
    for i in range(6):
        L,y,pi,a,b=gallop(i); f=draw(y=y,st=L,sq=[3,1,0,0,0,3][i],pitch=pi*.8,feet=((a[0]-9,max(0,a[1]-y),0),(b[0]+9,max(0,b[1]-y),0),(a[0]-5,max(0,a[1]-y+2),0),(b[0]+13,max(0,b[1]-y+2),0)),head=([1,0,-2,-2,0,1][i],[1,-1,-1,0,1,2][i]),ear=[-.5,-.9,-1.25,-1.35,-1.0,-.6][i],wag=[.5,.8,1.0,1.1,.9,.6][i],tongue=[7,8,9,9,8,7][i],slot=2,mood='wide',snail=([4,5,7,8,7,5][i],[0,1,3,5,4,1][i]),peek=0,shw=[50,54,46,44,56,52][i])
        if i in(1,2): f.under(dust(cv,CX+16+(i-1)*9,G,i-1,1.1,1),'dust')
        if i in(4,5): f.under(dust(cv,CX-14+(i-4)*9,G,i-4,1,1),'dust')
        R.append(f)
    o['Gallop']=dict(ms=[62]*6,go=8,fr=R); return o
if __name__=='__main__':
    out=sys.argv[1] if len(sys.argv)>1 else 'out'; os.makedirs(out,exist_ok=True); M=moves(); print('problems:',check(M,CX,G) or 'none'); print('\n'.join(review(M,CX,G))); export('lettro',M,CX,G,out)
    Image.fromarray(M['Idle']['fr'][0].rgba(),'RGBA').save(out+'/still.png'); sheet([M['Idle']['fr'][0],M['Idle']['fr'][12]],out+'/one.png',6,2); sheet(M['Trot']['fr']+M['Gallop']['fr'],out+'/look-go.png',3,5)
