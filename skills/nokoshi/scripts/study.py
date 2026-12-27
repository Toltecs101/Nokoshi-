"""Look closely at the real Nokoshi cast, and hold your own drawing up against it.
  study.py list                              names and one-line roles
  study.py zoom karbo out.png [x0 y0 x1 y1]  enlarge a character, or a region of it, with a pixel ruler
  study.py grid karbo x0 y0 x1 y1            print a region as text rows that Part.grid() can draw
  study.py strip karbo Strike out.png        every frame of a move with its milliseconds (no move name: list them)
  study.py compare mine.png out.png          your 1x sprite beside cast members of similar size, plus the numbers
Coordinates count from the top left of the character's own box. Regions are half open."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from nk import LUT, ALPHA, R64, stats
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets'); D=json.load(open(A+'/cast.json')); BG=(134,134,134)
def sprite(id):
    x,y,w,h=D['cast'][id]['box']; return np.array(Image.open(A+'/cast.png'))[y:y+h,x:x+w]
def rgb(a): i=Image.new('RGB',(a.shape[1],a.shape[0]),BG); q=Image.fromarray(LUT[a],'RGBA'); i.paste(q,(0,0),q); return i
def zoom(a,out,x0=0,y0=0,s=None):
    h,w=a.shape; s=s or max(4,min(16,1100//max(w,h))); i=rgb(a).resize((w*s,h*s),0); o=Image.new('RGB',(w*s+26,h*s+16),(46,34,47)); o.paste(i,(26,16)); d=ImageDraw.Draw(o)
    for x in range(0,w,5): d.text((26+x*s,2),str(x+x0),fill=(200,200,200)); d.line((26+x*s,13,26+x*s,16),fill=(200,200,200))
    for y in range(0,h,5): d.text((2,12+y*s),str(y+y0),fill=(200,200,200))
    o.save(out); return out
def load_indexed(p):
    a=np.array(Image.open(p).convert('RGBA')); o=np.zeros(a.shape[:2],np.uint8); m=a[...,3]>0
    for c in np.unique(a[m][:,:3],axis=0): o[m&(a[...,:3]==c).all(2)]=1+int(np.abs(LUT[1:,:3].astype(int)-c).sum(1).argmin())
    return o
def main(v):
    if not v: return print(__doc__)
    c=v[0]
    if c=='list': [print(f"{k:8} {len_(k):9} {x['role']}"+('   [moves]' if k in D['moves'] else '')) for k,x in D['cast'].items()]
    elif c=='zoom': a=sprite(v[1]); r=[int(t) for t in v[3:7]] or [0,0,a.shape[1],a.shape[0]]; print(zoom(a[r[1]:r[3],r[0]:r[2]],v[2],r[0],r[1]))
    elif c=='grid':
        x0,y0,x1,y1=[int(t) for t in v[2:6]]; a=sprite(v[1])[y0:y1,x0:x1]; [print(''.join('.' if t==0 else ALPHA[t-1] for t in r)) for r in a]; print('colours:',' '.join(f'{ALPHA[t-1]}={R64[t-1]}' for t in np.unique(a) if t))
    elif c=='strip':
        m=D['moves'][v[1]]; q=[t for t in m['moves'] if len(v)>2 and t['move']==v[2]]
        if not q: return [print(f"{t['move']}: {len(t['ms'])} frames, {sum(t['ms'])} ms, floor {t['floor']} px a frame") for t in m['moves']]
        q=q[0]; w,h=m['cell']; im=np.array(Image.open(A+f'/moves/{v[1]}.png')); n=len(q['ms']); cols=min(8,n) if w<130 else 5; s=2; o=Image.new('RGB',(cols*(w*s+4),-(-n//cols)*(h*s+16)),(46,34,47)); d=ImageDraw.Draw(o)
        for i in range(n): r,k=divmod(i,m['cols']); y=(q['row']+r)*h; f=rgb(im[y:y+h,k*w:k*w+w]).resize((w*s,h*s),0); X,Y=i%cols*(w*s+4),i//cols*(h*s+16); o.paste(f,(X,Y)); d.text((X+3,Y+h*s+2),f"{i}: {q['ms'][i]} ms",fill=(255,255,255))
        o.save(v[3]); print(v[3]); [print('-',t) for t in q['notes']]
    elif c=='compare':
        a=load_indexed(v[1]); ys,xs=np.nonzero(a); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]; me=stats(a); near=sorted(D['cast'],key=lambda k:abs(sprite(k).shape[0]-a.shape[0])+2*abs(stats(sprite(k))['colours']-38))[:4]; L=[a]+[sprite(k) for k in near]; H=max(t.shape[0] for t in L); s=max(3,min(8,1500//sum(t.shape[1]+6 for t in L))); o=Image.new('RGB',(sum(t.shape[1]+6 for t in L)*s,(H+4)*s),BG); x=3
        for t in L: q=rgb(t).resize((t.shape[1]*s,t.shape[0]*s),0); o.paste(q,(x*s,(H+2-t.shape[0])*s)); x+=t.shape[1]+6
        o.save(v[2]); print(v[2]); print(f"{'':8} {'height':>6} {'pixels':>6} {'shapes':>6} {'px/shape':>8} {'colours':>7}")
        for n,t in zip(['YOURS']+near,L): z=stats(t); print(f"{n:8} {t.shape[0]:6} {z['pixels']:6} {z['shapes']:6} {z['px_per_shape']:8} {z['colours']:7}")
def len_(k): b=D['cast'][k]['box']; return f"{b[2]}x{b[3]}"
if __name__=='__main__': main(sys.argv[1:])
