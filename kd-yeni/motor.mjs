// KIRMIZI DÜĞME · yeni çizim motoru (sıfırdan). Kontursuz, ışıkla boyanan 2D.
// Her şekil düz bir 2D çizimdir; hacim, şeklin İÇİNE düşen ışık/gölge bantlarından gelir.
import {createRequire} from 'module';
const rq=createRequire(import.meta.url);
export const {createCanvas,Path2D,PathOp,GlobalFonts}=rq('@napi-rs/canvas');
const F=new URL('./node_modules/@fontsource/',import.meta.url).pathname;
for(const [a,n] of [['barlow-condensed/files/barlow-condensed',700],['oswald/files/oswald',700]])
 for(const s of ['latin-ext','latin']) GlobalFonts.registerFromPath(`${F}${a}-${s}-${n}-normal.woff2`,(a[0]=='b'?'Barlow':'Oswald')+(s=='latin'?'':'X'));
export const FONT='Barlow, BarlowX', FONT2='Oswald, OswaldX';
export const W=1080,H=1920,FPS=30;
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const noise=(x,s=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i+s*57),hash(i+1+s*57),u)*2-1};
const E={
 lin:t=>t, io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, out:t=>1-Math.pow(1-t,3), in:t=>t*t*t, soft:t=>t*t*(3-2*t),
 back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
 snap:t=>1-Math.pow(1-t,6),
 ant:t=>{const c=1.9;return t<.5?(Math.pow(2*t,2)*((c+1)*2*t-c))/2:(Math.pow(2*t-2,2)*((c+1)*(t*2-2)+c)+2)/2},
 hold:()=>0};
const mix=(a,b,t)=>{ if(a===undefined)return b; if(b===undefined)return a;
 if(typeof a=='number')return lerp(a,b,t);
 if(Array.isArray(a))return a.map((v,i)=>mix(v,b[i],t));
 if(typeof a=='object'){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o[k]=mix(a[k],b[k],t);return o}
 return t<.5?a:b};
// anahtarlar: [[t,değer,ease],...]; her poz yalnız DEĞİŞEN alanları yazar, gerisi öncekinden taşınır
export const derin=(a,b)=>{ if(b===undefined)return a; if(a===undefined||typeof b!='object'||Array.isArray(b)||b===null)return b; const o={...a};for(const k in b)o[k]=derin(a[k],b[k]);return o};
export const pozlar=ks=>{const r=[];let p={};for(const [t,v,e] of ks){p=derin(p,v);r.push([t,p,e])}return r};
export const K=(t,ks)=>{ if(t<=ks[0][0])return ks[0][1]; for(let i=1;i<ks.length;i++) if(t<ks[i][0]){const a=ks[i-1],b=ks[i];return mix(a[1],b[1],(E[b[2]||'io'])((t-a[0])/(b[0]-a[0])))} return ks[ks.length-1][1]};
// yay: f(t) hedefini gecikmeli ve taşarak izler (durumsuz: her karede geçmişten yeniden hesaplanır)
export const yay=(f,t,hz=3,z=.35,sure=1.3)=>{const n=Math.ceil(sure*90),h=sure/n,w=hz*6.2832;let x=f(t-sure),v=0;for(let i=1;i<=n;i++){const g=f(t-sure+i*h);v+=(w*w*(g-x)-2*z*w*v)*h;x+=v*h}return x};
// ---- geometri
export const blob=(pts,kapali=true,g=.5)=>{const p=new Path2D(),n=pts.length;p.moveTo(pts[0][0],pts[0][1]);const at=i=>kapali?pts[(i+n)%n]:pts[clamp(i,0,n-1)];
 for(let i=0;i<(kapali?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),k=g/3*2;p.bezierCurveTo(b[0]+(c[0]-a[0])*k/2,b[1]+(c[1]-a[1])*k/2,c[0]-(d[0]-b[0])*k/2,c[1]-(d[1]-b[1])*k/2,c[0],c[1])}
 if(kapali)p.closePath();return p};
export const simet=(yari)=>[...yari,...yari.filter(p=>Math.abs(p[0])>.01).reverse().map(p=>[-p[0],p[1]])];
export const elips=(x,y,rx,ry=rx,r=0)=>{const p=new Path2D();p.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),r,0,6.29);p.closePath();return p};
export const kutu=(x,y,w,h,r=0)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p};
export const egri=(p0,c,p1,n=18)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return [u*u*p0[0]+2*u*t*c[0]+t*t*p1[0],u*u*p0[1]+2*u*t*c[1]+t*t*p1[1]]});
export const egri3=(a,b,c,d,n=22)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t,k=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];return [0,1].map(j=>k[0]*a[j]+k[1]*b[j]+k[2]*c[j]+k[3]*d[j])});
// merkez çizgisi + yarıçap fonksiyonundan uzuv/tutam (eklem kopması imkânsız: tek parça)
export const serit=(pts,r,uc=[1,1])=>{const n=pts.length,L=[],R=[];const rf=typeof r=='function'?r:(u)=>lerp(r[0],r[r.length-1],u);
 let a0=0;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const q=rf(i/(n-1));L.push([pts[i][0]+dy*q,pts[i][1]-dx*q]);R.push([pts[i][0]-dy*q,pts[i][1]+dx*q])}
 const p=new Path2D();p.moveTo(...L[0]);for(let i=1;i<n;i++)p.lineTo(...L[i]);
 const yon=(i,j)=>Math.atan2(pts[j][1]-pts[i][1],pts[j][0]-pts[i][0]);
 if(uc[1]){const a=yon(n-2,n-1);p.arc(pts[n-1][0],pts[n-1][1],rf(1),a-1.5708,a+1.5708)}else p.lineTo(...R[n-1]);
 for(let i=n-1;i>=0;i--)p.lineTo(...R[i]);
 if(uc[0]){const a=yon(0,1);p.arc(pts[0][0],pts[0][1],rf(0),a+1.5708,a+4.7124)}
 p.closePath();p.simplify();return p};
// iki kemikli kol/bacak: hedefe uzanır, dirsek yumuşak eğri
export const uzuv=(o,h,a,b,yon=1)=>{let dx=h[0]-o[0],dy=h[1]-o[1],d=Math.hypot(dx,dy);const m=(a+b)*.998;if(d>m){dx*=m/d;dy*=m/d;d=m}
 const c=clamp((a*a+d*d-b*b)/(2*a*d),-1,1),t=Math.atan2(dy,dx)+yon*Math.acos(c),e=[o[0]+Math.cos(t)*a,o[1]+Math.sin(t)*a],w=[o[0]+dx,o[1]+dy];
 const k=.62,q0=[lerp(o[0],e[0],k),lerp(o[1],e[1],k)],q1=[lerp(w[0],e[0],k),lerp(w[1],e[1],k)];
 const n=8,p=[];for(let i=0;i<n;i++)p.push([lerp(o[0],q0[0],i/n),lerp(o[1],q0[1],i/n)]);p.push(...egri(q0,e,q1,12));for(let i=1;i<=n;i++)p.push([lerp(q1[0],w[0],i/n),lerp(q1[1],w[1],i/n)]);
 return {pts:p,dirsek:e,el:w,aci:Math.atan2(w[1]-e[1],w[0]-e[0])}};
// ---- boya
export const R={ctx:null,mod:'boya',t:0,
 isik:{yon:[-.55,-.83],golge:'62,44,120',ga:.5,parlak:'255,244,222',pa:.75,sek:'255,120,90',sa:0,sekYon:[.8,.2]}};
export const isikla=(i,f)=>{const e=R.isik;R.isik={...e,...i};f();R.isik=e};
const ters=(p,z)=>{const o=new Path2D(),b=p.getBounds(),m=2600/z;o.rect(b[0]-m,b[1]-m,b[2]-b[0]+2*m,b[3]-b[1]+2*m);o.addPath(p);return o};
const olcek=c=>{const m=c.getTransform();return Math.hypot(m.a,m.b)};
const ic=(c,o,renk,dx,dy,b,z,op)=>{c.save();const m=c.getTransform();c.setTransform(m.a,m.b,m.c,m.d,m.e-30000,m.f);dx+=30000/z;if(op)c.globalCompositeOperation=op;c.shadowColor=renk;c.shadowOffsetX=dx*z;c.shadowOffsetY=dy*z;c.shadowBlur=b*z;c.fillStyle='#000';c.fill(o,'evenodd');c.restore()};
// part: p şekli, renk; o.r = formun kalınlığı (gölge bandı genişliği), o.dus = alttakine düşen gölge
export const part=(p,renk,o={})=>{const c=R.ctx,L=R.isik;
 if(R.mod=='eskiz'){c.save();c.strokeStyle=R.kalem||'#3a3550';c.lineWidth=o.ince?2:3.2;c.lineJoin='round';const j=Math.floor(R.t*9);
  c.fillStyle=R.kagit||'rgba(240,234,224,.0)';if(R.kagit)c.fill(p);
  for(let i=0;i<2;i++){c.globalAlpha=(R.eskizA??1)*(i?.4:.9);c.save();c.translate((hash(j+i*9)-.5)*4,(hash(j+3+i*7)-.5)*4);c.stroke(p);c.restore()}c.restore();return}
 if(R.mod=='eski'){c.fillStyle=renk;c.fill(p);if(o.ust&&!o.isikUst){c.save();c.clip(p);o.ust(c);c.restore()}c.strokeStyle=R.kontur||'#1c1a22';c.lineJoin='round';c.lineWidth=(o.ince?3:6.5)/olcek(c);c.stroke(p);return}
 const z=olcek(c),b=p.getBounds(),r=o.r||Math.min(b[2]-b[0],b[3]-b[1])*.5;
 if(o.dus){c.save();c.globalCompositeOperation='source-atop';c.shadowColor=`rgba(${o.dusR||L.golge},${o.dusA??.5})`;c.shadowOffsetX=-L.yon[0]*o.dus*z;c.shadowOffsetY=(-L.yon[1]*o.dus)*z;c.shadowBlur=o.dus*1.6*z;c.fillStyle=renk;c.fill(p);c.restore()}
 c.fillStyle=renk;c.fill(p);
 if(o.duz)return;
 c.save();c.clip(p);const T=ters(p,z),[lx,ly]=L.yon,g=(o.g??1)*L.ga;
 if(o.icine)o.icine(c);
 ic(c,T,`rgba(${o.golge||L.golge},${g*.85})`,lx*r*.55,ly*r*.55,r*.95,z,'multiply');
 ic(c,T,`rgba(${o.golge||L.golge},${g*.55})`,lx*r*.2,ly*r*.2,r*.07,z,'multiply');
 const pa=(o.pa??1)*L.pa;
 if(pa>0){ic(c,T,`rgba(${L.parlak},${pa*.5})`,-lx*r*.22,-ly*r*.22,r*.5,z,'soft-light');ic(c,T,`rgba(${L.parlak},${pa*.62})`,-lx*r*.055,-ly*r*.055,r*.05,z,'screen')}
 if(L.sa>0){ic(c,T,`rgba(${L.sek},${L.sa})`,-L.sekYon[0]*r*.16,-L.sekYon[1]*r*.16,r*.28,z,'screen')}
 if(o.ust)o.ust(c);
 c.restore()};
export const cizgi=(pts,renk,w,o={})=>{const c=R.ctx;const p=serit(pts,u=>Math.max(.3,w/2*(o.sabit?1:Math.pow(Math.sin(Math.PI*clamp(u*.86+.07)),.6))));if(R.mod=='eskiz'){c.save();c.globalAlpha=(R.eskizA??1)*.8;c.fillStyle=R.kalem||'#3a3550';c.fill(p);c.restore();return}c.save();c.globalAlpha=o.a??1;c.fillStyle=renk;c.fill(p);c.restore()};
export const boya=(p,renk,a=1,op)=>{const c=R.ctx;if(R.mod=='eskiz')return;c.save();c.globalAlpha=a;if(op)c.globalCompositeOperation=op;c.fillStyle=renk;c.fill(p);c.restore()};
export const grup=(x,y,rot,sx,sy,f)=>{const c=R.ctx;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(sx,sy??sx);f(c);c.restore()};
export const katman=(w=W,h=H)=>{const k=createCanvas(w,h);return [k,k.getContext('2d')]};
export const ile=(ctx,f)=>{const e=R.ctx;R.ctx=ctx;f(ctx);R.ctx=e};
export const isin=(x,y,r,renk,a=1,op='screen',ry)=>{const c=R.ctx;if(R.mod=='eski')return;c.save();c.globalCompositeOperation=op;c.globalAlpha=a;c.translate(x,y);if(ry)c.scale(1,ry/r);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${renk},1)`);g.addColorStop(.35,`rgba(${renk},.45)`);g.addColorStop(1,`rgba(${renk},0)`);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};
