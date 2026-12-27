"""One self-contained HTML page that plays exported characters: pick one, pick a move, tap a frame to stop on it and read its time.
  python3 viewer.py page.html "Page title" out/bim out/lettro ...      each argument is an export() path without its extension
Publish the result as an artifact, or open it from disk. Nothing is loaded from the network."""
import base64, json, sys
def main(v):
    out,title,items=v[0],v[1],v[2:]; D=[]
    for p in items: d=json.load(open(p+'.json')); d['png']='data:image/png;base64,'+base64.b64encode(open(p+'.png','rb').read()).decode(); D.append(d)
    open(out,'w',encoding='utf-8').write(PAGE.replace('%TITLE%',title.replace('<','&lt;')).replace('%DATA%',json.dumps(D,ensure_ascii=False).replace('</','<\\/'))); print(out)
PAGE='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>%TITLE%</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#3e3546;color:#fff;font:500 16px/1.45 system-ui,sans-serif}h1{font-size:26px;margin:0;padding:14px 16px;background:#2e222f}
canvas{image-rendering:pixelated;display:block}#v{width:100%;height:min(52vh,420px);background:#868686;touch-action:manipulation}.r{display:flex;gap:8px;overflow-x:auto;padding:10px 16px}
button{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:#584b5a;color:#fff;font:inherit;font-weight:700}button[aria-pressed=true]{background:#f9c22b;color:#2e222f}
#s{background:#868686;padding:0;gap:0}#s button{border-radius:0;padding:0;background:none;color:#2e222f;font-size:13px;border-bottom:5px solid #584b5a;text-align:center}#s button[aria-current=true]{border-color:#f9c22b}:focus-visible{outline:3px solid #fff;outline-offset:-3px}</style></head><body>
<h1>%TITLE%</h1><canvas id="v" role="img" aria-label="Selected character, animated"></canvas><div class="r" id="c" role="group" aria-label="Character"></div><div class="r" id="m" role="group" aria-label="Move"></div><div class="r" id="s" aria-label="Frames"></div>
<script>{const D=%DATA%,$=i=>document.getElementById(i),V=$('v'),g=V.getContext('2d');let k=0,mv='',f=0,t=0,play=!matchMedia('(prefers-reduced-motion:reduce)').matches,last=0,walk=0;
D.forEach(d=>{d.img=new Image;d.img.onload=()=>{if(D[k]===d)pick(k)};d.img.src=d.png});
const M=()=>D[k].moves[mv];
function draw(){const d=D[k],m=M(),r=Math.min(3,devicePixelRatio||1),W=V.width=Math.round(V.clientWidth*r),H=V.height=Math.round(V.clientHeight*r),[w,h]=d.frame,s=Math.max(1,Math.floor(Math.min(W/w,(H-6*r)/(h+4)))),gy=H-Math.round((H-h*s)/2)-(h-d.anchor[1])*s,x=Math.round(W/2-w*s/2);
 g.imageSmoothingEnabled=false;g.fillStyle='#868686';g.fillRect(0,0,W,H);g.fillStyle='#584b5a';g.fillRect(0,gy-3*s,W,H);if(m.floor_px_per_frame)for(let i=-1;i<W/(46*s)+1;i++){g.fillStyle=i%2?'#7f708a':'#3e3546';g.fillRect((((i*46+walk)%(46*Math.ceil(W/(46*s)+2)))-46)*s,gy+5*s,(5+i%3*2)*s,s)}
 g.drawImage(d.img,f*w,m.row*h,w,h,x,gy-d.anchor[1]*s,w*s,h*s);[...$('s').children].forEach((b,i)=>i===f?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
function strip(){const d=D[k],m=M(),[w,h]=d.frame;$('s').replaceChildren(...m.ms.map((ms,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),q=c.getContext('2d');c.width=w;c.height=h;q.drawImage(d.img,i*w,m.row*h,w,h,0,0,w,h);b.append(c,ms+' ms');b.setAttribute('aria-label',`Frame ${i+1}, ${ms} milliseconds`);b.onclick=()=>{f=i;play=false;draw()};return b}))}
function btn(box,names,cur,fn){$(box).replaceChildren(...names.map(n=>{const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',n===cur);b.onclick=()=>fn(n);return b}))}
function pick(i,n){k=i;const N=Object.keys(D[k].moves);mv=n||N[0];f=0;t=0;btn('c',D.map(d=>d.name),D[k].name,q=>{play=true;pick(D.findIndex(d=>d.name===q))});btn('m',N,mv,q=>{play=true;pick(k,q)});strip();draw()}
V.onclick=()=>{play=!play};addEventListener('resize',draw);
function tick(n){const dt=Math.min(100,n-last);last=n;if(play&&mv){t+=dt;let c=0;while(t>=M().ms[f]){t-=M().ms[f];f=(f+1)%M().ms.length;walk+=M().floor_px_per_frame;c=1}if(c)draw()}requestAnimationFrame(tick)}
requestAnimationFrame(tick)}</script></body></html>'''
if __name__=='__main__': main(sys.argv[1:]) if len(sys.argv)>3 else print(__doc__)
