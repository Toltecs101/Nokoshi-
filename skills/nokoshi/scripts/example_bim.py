"""BIM, bell ringer. He wears the bell he rings: cracked, strapped and dated, with a bat asleep under the brim and cotton in his ears.
A worked example at full cast quality. Run: python3 example_bim.py OUTDIR
Read it in this order: BASE (every pose value), draw() (layers from back to front), moves() (nothing but pose values and timing)."""
import sys
from parts import *
W,H=176,134; cv=Cv(W,H); CX,G=92,122
SKINC='peach'; COAT=MAT['teal']; BRASS=['ffffff','fbff86','f9c22b','cd683d','7a3045']; WOOL=['f68181','f04f78','c32454','831c5d','45293f']; PANT=MAT['navy']
BASE=dict(x=0,y=0,sq=0,          # sq: how far the body sinks
 hat=0,ring=0,                   # hat: px it is late (above the head); ring: tilt
 bat=(0,0),wake=0,flap=0,        # companion: offset, awake, wing phase
 near=(-3,0,0),far=(7,0,0),      # feet: x, lift, toe
 an=(13,12),af=(-20,9),          # hands, from the chest
 mal=-2.2,nomal=0,              # mallet angle
 mood='calm',brow='calm',mouth='smile',look=0,
 scarf=0.0,sl=15,droop=8,key=0.0,rope=0.0,shw=46,air=0)
def bell(q,x,y,t=0):
    """The hat. (x,y): centre of the mouth of the bell. Drawn upright; tilt comes from shear()."""
    ws=[9,14,18,21,23,24,25,26,26,27,27,28,28,29,30,31,32,34,37,40,43,45,45,43]; top=y-len(ws); m=cv.rows(x,top,ws)
    loop=(cv.ell(x,top-3,4.6,4.4)&~cv.ell(x,top-3,2,1.8))|cv.rect(x-5,top-1,x+5,top); volume(q,loop,MAT['iron'],r=2); q.px('c7dcd0',(x-3,top-5),(x-4,top-4))
    volume(q,m,BRASS,r=13,cut=(1.21,.95,.40,.10))
    q.on(m&(cv.X>x+3)&(cv.X<x+10)&(cv.Y<y-4)&~cv.ell(x-6,y-14,15,16),'f79617')                                        # a warm band between light and shade
    q.on(cv.poly([(x-9,top+4),(x-6,top+3),(x-9,top+11),(x-11,top+12)]),'ffffff')                                        # one hard streak of gloss
    for j,up in((4,1),(15,1),(18,0)):                                                                                    # moulded rings follow the curve
        r=m&(np.abs(cv.Y-(top+j+1.6*(1-((cv.X-x)/22)**2)))<.5); etch(q,r); lift(q,sh(r,0,1)&(cv.X<x+2)) if up else None
    q.on(m&(cv.Y>=y-3),'9e4539').on(m&(cv.Y>=y-3)&(cv.X<x-4),'f79617').on(m&(cv.Y==y-3)&(cv.X<x+6),'fbff86').on(m&(cv.Y>=y-1),'7a3045')
    q.grid('''
c.ccc.c.c.ccc
c...c.c.c...c
c..c..ccc.ccc
c..c....c.c..
c..c....c.ccc''',x-12,top+9,swap={'c':'9e4539'}); q.grid('i.iii.i.i.iii',x-13,top+8,swap={'i':'fbff86'},clip=True)     # 1742, cut in: dark digits, light edge
    q.on(cv.curve([(x+5,y-2),(x+7,y-6),(x+5,y-9),(x+8,y-13),(x+7,y-17)]),'45293f')                                       # the crack
    s=cv.poly([(x+1,y-13),(x+13,y-11),(x+13,y-8),(x+1,y-10)]); volume(q,s&m,MAT['steel'],r=2); rivets(q,[(x+3,y-12),(x+10,y-10)],'iron')  # strap over it
    for a,b,h in((-17,0,4),(-15,0,6),(-14,0,3),(15,-1,5),(16,-1,3)): q.on(cv.rect(x+a,y+b-5,x+a,y+b-5+h),'30e1b9' if a<0 else '0b8a8f')    # green copper runs from the rim
    return m
BAT='''
.....O..O.....
....OO..OO....
...NOPPPPON...
..NOOPQQPOON..
.NNOPPQQPPONN.
.NOOPQQQQPOON.
.NOPPOQQOPPON.
.NOPPOPPOPPON.
.NOOPOPPOPOON.
..NOOOPPOOON..
...OPQQQQPO...
...PQRRQQQP...
...P00QQ00P...
...PQQZZQQP...
....PQQQQP....
...PZP..PZP...
...PP....PP...
...P......P...'''
def bat(f,x,y,wake,flap):
    """Hangs by its feet from the brim; (x,y) is where the feet hold on. Awake it lets go and beats its wings."""
    if not wake: q=cv.part(); q.grid(BAT,x-7,y-1); f.add(q,'','bat'); return
    q=cv.part(); up=math.sin(flap*2*math.pi)
    for s in(1,-1):
        P=[(x,y+5),(x+s*8,y+1-up*8),(x+s*20,y+4-up*6),(x+s*15,y+7-up*4),(x+s*14,y+13-up*3),(x+s*9,y+9-up*2),(x+s*7,y+14),(x+s*3,y+10),(x,y+12)]; m=cv.poly(P); q.fill(m,'6b3e75' if s>0 else '905ea9'); q.on(m&~sh(m,0,1),'905ea9' if s>0 else 'a884f3'); q.on(cv.curve([P[1],P[4]])|cv.curve([P[1],P[6]]),'45293f')
    q.fill(cv.ell(x,y+9,4,5),'905ea9').on(cv.ell(x-1,y+8,2.6,3.4),'a884f3').fill(cv.poly([(x-4,y+6),(x-4,y),(x-1,y+4)])|cv.poly([(x+4,y+6),(x+5,y),(x+1,y+4)]),'905ea9'); q.fill(cv.rect(x-3,y+5,x-2,y+6)|cv.rect(x+1,y+5,x+2,y+6),'fbff86').px(INK,(x-3,y+6),(x+1,y+6)).px('f68181',(x-1,y+8)); f.add(q,'','bat')
def draw(**k):
    p={**BASE,**k}; f=Frame(cv); x=CX+p['x']; y=G-p['y']; sq=p['sq']                                                      # y: the sole line
    f.add(shadow(cv,x,G+1,p['shw']),'','shadow'); by=y-21+sq; hx,hy=x-3,y-29+sq                                           # top of the chest, centre of the face
    hbx,hby=x-2,hy-10-p['hat']                                                                                             # mouth of the bell
    def leg(d,far):
        q=cv.part(); fx,fy=x+d[0],y-d[1]; hip=(x+(6 if far else -3),y-9+sq*.6); volume(q,cv.path([hip,((hip[0]+fx)/2,(hip[1]+fy)/2-1),(fx+1,fy-4)],3.6,3),PANT if not far else PANT[1:]+PANT[-1:],r=3); f.add(q,'','legs'); q=cv.part(); boot(q,fx,fy-1,'leather','boot',far,d[2]); f.add(q,'','legs')
    leg(p['far'],1)
    # far arm and mallet: behind the face, one step darker
    S=(x-9,by+5); T=(x+p['af'][0],by+p['af'][1]); e,T=ik(S,T,8,8,-1)
    def mallet():
        a=p['mal']; q=cv.part(); L=19; E=(T[0]+math.cos(a)*L,T[1]+math.sin(a)*L); B=(T[0]-math.cos(a)*6,T[1]-math.sin(a)*6); m=cv.cap(B,E,1.2); q.fill(m,'9e4539').on(m&~sh(m,1,1),'e6904e'); nx,ny=-math.sin(a),math.cos(a)
        h=cv.poly([(E[0]+nx*u+math.cos(a)*v,E[1]+ny*u+math.sin(a)*v) for u,v in((-8,-4.5),(8,-4.5),(8,4.5),(-8,4.5))]); volume(q,h,MAT['cream'],r=4); q.on(h&(np.abs((cv.X-E[0])*nx+(cv.Y-E[1])*ny)<1.6),'ae2334'); q.on(h&(np.abs((cv.X-E[0])*nx+(cv.Y-E[1])*ny)<1.6)&~sh(h,1,1),'f57d4a')
        for u in(-6,6): q.on(cv.ell(E[0]+nx*u,E[1]+ny*u,1.1),'694f62')
        f.add(q,'d','mallet'); return E
    if not p['nomal']: f.head=mallet()
    q=cv.part(); sleeve(q,[S,e,T],4,3,COAT[1:]+COAT[-1:],'white'); f.add(q,'','far arm'); q=cv.part(); hand(q,T[0],T[1],'grip',SKINC,far=True); f.add(q,'','far arm')
    # scarf tail, loose
    q=cv.part(); m=cloth(cv,x+8,by+1,p['sl'],8,9,p['scarf'],droop=p['droop']); q.fill(m,WOOL[2]).on(m&~sh(m,0,3),WOOL[1]).on(m&~sh(m,0,-2),WOOL[3]); q.on(m&(((cv.X-x).astype(int)%7)<2),'fbb954'); f.add(q,'','scarf')
    leg(p['near'],0)
    # coat: volume first, then everything that has happened to it
    q=cv.part(); n=max(9,14-max(0,sq)//2); ws=[21,24,26,27,28,28,29,29,30,30,31,32,32,31][:n]; m=cv.rows(x+.5+(0),by,[w+max(0,sq)*.6 for w in ws],[(-1 if i>8 else 0) for i in range(n)]); volume(q,m,COAT,r=9)
    b=by+n-5; q.on(m&(cv.Y>=by+n-1),'0b5e65'); q.on(cv.curve([(x-8,by+2),(x-9,by+n-1)]),'0b5e65'); q.px('fbff86',(x-6,by+3)).px('f79617',(x-5,by+4)).px('f9c22b',(x-5,by+3),(x-6,by+4))
    patch(q,x-1,by+2,7,5,'violet'); belt(q,b,x-18,x+18,'leather',3,buckle=x-7,bow=1)
    f.add(q,'','coat')
    q=cv.part(); sw=p['key']; o=(x-13,b+3)                                                                                # tower keys on a ring
    for i,l,k in((-1,5,'f9c22b'),(1,6,'c7dcd0')): a=1.57+i*.35+sw; e_=(o[0]+math.cos(a)*l,o[1]+2+math.sin(a)*l); q.fill(cv.curve([(o[0],o[1]+2),e_]),k).px(k,(e_[0]-1,e_[1]))
    q.fill(cv.ell(o[0],o[1]+1,1.6)&~cv.ell(o[0],o[1]+1,.5),'9babb2'); f.add(q,'','keys')
    # head: hair at the back, face, then the features on the same part
    q=cv.part(); volume(q,cv.rows(hx+9,hy-9,[14,15,15,15,14,14,13,12,11,9,7]),MAT['plum'],r=5); strands(q,[[(hx+13,hy-7),(hx+12,hy-2),(hx+14,hy+2)]],False)
    face(q,hx,hy,SKINC,28,19); q.fill(cv.rows(hx+9,hy-9,[8,8,7,6,5,4,3]),'6b3e75').on(cv.rows(hx+7,hy-9,[3,3,2]),'905ea9'); ear(q,hx+8,hy-3,SKINC)
    q.grid(('.99.','999.','9998','.98.'),hx+8,hy-1)                                                                      # cotton in his ear
    ex,ey=hx-3,hy-5; brows(q,ex,ey,'6b3e75',p['brow'],2); eyes(q,ex,ey,'green',p['mood'],look=p['look']); q.px('cf657f',(hx+3,hy+3),(hx+6,hy+2),(hx+5,hy+5))
    mouth(q,*{'smile':(hx-8,hy+5),'open':(hx-10,hy+4),'grit':(hx-9,hy+4),'grin':(hx-10,hy+4),'o':(hx-7,hy+4),'shout':(hx-10,hy+3),'flat':(hx-7,hy+6)}[p['mouth']],p['mouth']); nose(q,hx-18,hy-1,'ball',SKINC)
    f.add(q,'d','face')
    q=cv.part(); m=cv.rows(hx+2,hy+8,[21,24,25,22]); volume(q,m,WOOL,r=3); q.on(m&(((cv.X-x+cv.Y).astype(int)%7)<2),'fbb954'); q.on(m&(((cv.X-x+cv.Y).astype(int)%7)<2)&(cv.X>hx+6),'cd683d'); f.add(q,'d','scarf')   # knitted collar over the chin
    # companion, then hat. Both are sheared by the same tilt, so the bat swings with the bell
    bx,by_=hbx+18+p['bat'][0],hby+p['bat'][1]
    if not p['wake']: bat(f,bx,by_-1,0,0)
    q=cv.part(); inn=cv.ell(hbx,hby-1,20,3); q.fill(inn&(cv.Y>=hby),'45293f'); bell(q,hbx,hby); f.add(shear(q,hby,p['ring']),'d','bell')
    if p['wake']: bat(f,bx,by_-4,1,p['flap'])
    # near arm in front of everything, with the end of the bell rope
    S=(x+11,by+5); T=(x+p['an'][0],by+p['an'][1]); e,T=ik(S,T,6,6,-1); q=cv.part(); r=p['rope']; pts=[(T[0]+1,T[1]-1),(T[0]+4+r*3,T[1]+5),(T[0]+3+r*6,T[1]+10)]
    R=smooth(pts,6); f.add(rope(cv,pts,1.3),'','rope'); q.fill(cv.path([R[2],R[8]],2.4),'e83b3b'); q.on((((cv.Y+cv.X).astype(int)//2)%3==0),'ffffff'); q.on((((cv.Y+cv.X).astype(int)//2)%3==1),'4d65b4'); f.add(q,'','rope')   # striped grip, as on a real one
    q=cv.part(); sleeve(q,[S,e,T],4,3,COAT,'white',puff=6); patch(q,S[0]-1,S[1]+1,5,4,'orange'); f.add(q,'d','near arm'); q=cv.part(); hand(q,T[0],T[1]+1,'rest',SKINC); f.add(q,'d','near arm')
    f.bell=(hbx,hby); f.grip=T; return f
def moves():
    o={}; TAU=2*math.pi; sin=lambda i,n,d=0:math.sin(TAU*(i/n-d))
    # Idle, 24 frames. One pixel of breath, held for half the cycle. The bell answers two frames late. The bat has a dream on its own clock
    br=lambda i:1 if 2<=i%12<=8 else 0
    o['Idle']=dict(ms=[80]*24,go=0,fr=[draw(sq=br(i),hat=br(i)-br(i-2),an=(13,12+br(i-1)-br(i)),af=(-20,9+br(i-1)-br(i)),mal=-2.2+.05*sin(i,24),scarf=i/24,rope=.5*sin(i,24,.1),key=.25*sin(i,24,.3),
        bat=([0,1,1,0,-1,-1][i//4],1 if i in(14,16) else 0),mood='shut' if i in(10,11) else 'calm',look=-1 if 14<=i<=19 else 0) for i in range(24)])
    # Walk, 8 frames. Feet from the table, body low on the sink, everything loose one to three frames behind
    K=[]
    for i in range(8):
        n,r=walk_feet(i); s=math.cos(TAU*i/8); d=WALK_BODY; K.append(draw(sq=d[i%4],hat=d[i%4]-d[(i-1)%4],near=(n[0]-1,)+n[1:],far=(r[0]+3,)+r[1:],an=(12-5*s,11-abs(s)),af=(-19+3*s,9),mal=-2.2+.1*s,bat=(round(1.4*sin(i,8,.2)),0),scarf=i/8,sl=17,droop=5,key=.5*sin(i,8,.2),rope=-s))
    o['Walk']=dict(ms=[65]*8,go=3,fr=K)
    # Run, 6 frames: jump, jump, land, twice. The bell bangs down on every landing, so the bat would rather fly
    R=[]
    for i in range(6):
        k=i%3; n,r=run_feet(i,11); s=1 if i<3 else -1
        f=draw(y=[5,7,0][k],sq=[-1,0,4][k],hat=[0,2,3][k],ring=[-.04,.02,.10][k],near=n,far=(r[0]+3,)+r[1:],an=(12-8*s,[8,7,13][k]),af=(-19+3*s,[7,6,11][k]),mal=[-2.0,-1.95,-2.35][k],wake=1,flap=i/3+.1,bat=([12,14,13][k],[-9,-12,-6][k]),mood='wide' if k!=2 else 'squeeze',brow='up',mouth='open' if k!=2 else 'grit',scarf=i/3,sl=24,droop=[1,-1,-4][k],key=[.9,1.1,.2][k],rope=[1.5,2,.5][k],shw=[36,30,50][k])
        for a,z in((k+1)%3,0),((k+1)%3+3,9): a<4 and f.under(dust(cv,CX+12+z,G,a,1.1,1),'dust')
        R.append(f)
    o['Run']=dict(ms=[60]*6,go=8,fr=R)
    # Ring. He sinks, waits, and the swing itself is one frame. After the hit nobody is in charge of anything any more
    L=[]; ms=[]
    def a(t,fx=(),un=(),**k):
        f=draw(**k); [f.under(q,'effects') for q in un]; [f.add(q,'','effects') for q in fx]; L.append(f); ms.append(t)
    F0=dict(near=(-8,0,0),far=(11,0,0),shw=52); W0=dict(af=(-14,10),mal=3.0,**F0)
    a(140); a(80,look=-1,brow='up'); a(70,sq=2,af=(-20,11),mal=-2.75,brow='angry',mood='angry',**F0); a(75,sq=3,af=(-17,11),mal=-3.05,brow='angry',mood='angry',mouth='grit',**F0); a(90,sq=4,**W0,brow='angry',mood='angry',mouth='grit'); a(210,sq=5,**W0,brow='angry',mood='angry',mouth='grit',ring=-.02,rope=.5)
    HX,HY=CX-23,G-50; F1=dict(near=(-9,0,0),far=(11,0,-1),shw=52)
    a(40,[crescent(cv,CX-3,G-28,31,13,2.55,4.0,['ffffff','fdcbb0','ab947a','966c6c'])],sq=-1,af=(-19,-6),nomal=1,mood='angry',brow='angry',mouth='open',**F1)
    B=lambda f:(CX-2,G-52)
    up=dict(af=(-19,-8),mal=-2.15)
    a(50,[pop(cv,HX,HY,11,0)],sq=1,**up,ring=.20,hat=0,mood='squeeze',brow='sad',mouth='grit',**F1,wake=1,flap=.25,bat=(3,-4))
    a(50,[pop(cv,HX,HY,11,.3),pop(cv,HX-8,HY-6,6,0)],[ring(cv,CX-2,G-52,46,.25)],x=1,sq=2,**up,ring=-.17,hat=3,mood='squeeze',brow='sad',mouth='grit',**F1,wake=1,flap=0,bat=(9,-13),scarf=.1)
    a(55,[pop(cv,HX-1,HY,11,.6),pop(cv,HX-9,HY-7,6,.35)],[ring(cv,CX-2,G-52,46,.45,gaps=9)],x=-1,sq=3,af=(-20,-3),mal=-2.4,ring=.15,hat=2,mood='squeeze',brow='sad',mouth='shout',**F0,wake=1,flap=.4,bat=(15,-22),scarf=.2)
    a(55,[pop(cv,HX-1,HY,11,.8),pop(cv,HX-9,HY-8,6,.7)],[ring(cv,CX-2,G-52,46,.62,gaps=9),ring(cv,CX-2,G-52,46,.2)],x=1,sq=2,af=(-20,2),mal=-2.6,ring=-.12,hat=1,mood='squeeze',brow='sad',mouth='shout',**F0,wake=1,flap=.75,bat=(20,-28),scarf=.3)
    for i in range(7):                                                                                                    # the note dies away: smaller tilt, thinner ring, one frame apart
        t=[.10,-.08,.065,-.05,.035,-.025,.015][i]; a([60,60,65,65,70,75,80][i],(),[ring(cv,CX-2,G-52,46,min(.98,.78+.07*i),gaps=9)]+([ring(cv,CX-2,G-52,46,.4+.15*i,gaps=9)] if i<4 else []),x=[-1,1,0,0,0,0,0][i],sq=[1,1,1,0,0,0,0][i],af=(-20,[5,7,9,10,9,9,9][i]),mal=[-2.7,-2.6,-2.45,-2.3,-2.2,-2.2,-2.2][i],ring=t,mood='squeeze' if i<3 else 'shut',brow='sad' if i<4 else 'calm',mouth='grit' if i<4 else 'flat',near=(-6+i*.5,0,0),far=(9-i*.3,0,0),shw=48,wake=1,flap=.1+i*.35,bat=([22,20,14,6,0,-1,0][i],[-32,-35,-37,-38,-37,-36,-35][i]),scarf=.4+i/10)
    a(250,wake=1,flap=.55,bat=(1,-34),mood='calm',brow='up',mouth='o',look=-1,scarf=1.1)                                  # the bat hangs in the air and looks at him
    a(60,wake=1,flap=.9,bat=(6,-26),mood='calm',brow='up',mouth='o'); a(55,wake=1,flap=.25,bat=(9,-14),mood='calm',brow='up',mouth='smile'); a(60,wake=1,flap=0,bat=(4,-5),mood='calm')
    a(80,bat=(0,2),ring=.03,mood='shut'); a(110,bat=(0,0),ring=-.01,mood='shut'); a(260,mouth='smile',mood='happy',brow='up'); a(120)
    o['Ring']=dict(ms=ms,go=0,fr=L); return o
if __name__=='__main__':
    out=sys.argv[1] if len(sys.argv)>1 else 'out'; os.makedirs(out,exist_ok=True); M=moves()
    print('problems:',check(M,CX,G) or 'none'); print('\n'.join(review(M,CX,G))); export('bim',M,CX,G,out)
    Image.fromarray(M['Idle']['fr'][0].rgba(),'RGBA').save(out+'/still.png')
    for n in M: sheet(M[n]['fr'],f'{out}/look-{n.lower()}.png',2 if len(M[n]['fr'])>8 else 3,8 if len(M[n]['fr'])>8 else 4)
