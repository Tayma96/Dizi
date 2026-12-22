// Film ışığı: karakteri kendi katmanında çizer, şekle göre anahtar/kenar ışığı verir (çizim aynı kalır). + panjur gölgesi, dünya ışığı
import {R,W,H,createCanvas,katman,ile,Path2D,clamp,ss,lerp} from '../motor.mjs';import {P3,yer} from './perspektif.mjs';
const Q=3,w=W/Q,h=H/Q;const kk=()=>{const k=createCanvas(w,h);return [k,k.getContext('2d')]};
// o:{ortam:'#rrggbb', L:[{yon:[x,y] (ışığın geldiği yön, ekran), renk:'r,g,b', g, en: sarma genişliği px, yum}], kenar:[{yon,renk,g,en}], taban:[y0,y1,g] alta doğru kararma}
export const lit=(ciz,o)=>{const c=R.ctx,[k,y]=katman();y.setTransform(c.getTransform());ile(y,ciz);y.setTransform(1,0,0,1,0,0);
 const [s,sc]=kk();sc.imageSmoothingQuality='high';sc.drawImage(k,0,0,w,h);const [m,mc]=kk();mc.fillStyle=o.ortam||'#444c66';mc.fillRect(0,0,w,h);
 const yan=(l,b)=>{const [q,qc]=kk();qc.drawImage(s,0,0);qc.globalCompositeOperation='source-in';qc.fillStyle=`rgb(${l.renk})`;qc.fillRect(0,0,w,h);qc.globalCompositeOperation='destination-out';const n=Math.hypot(...l.yon),e=l.en/Q;const [z,zc]=kk();zc.filter=`blur(${b/Q}px)`;zc.drawImage(s,-l.yon[0]/n*e,-l.yon[1]/n*e);qc.globalAlpha=l.sert??1;qc.drawImage(z,0,0);return q};
 for(const l of o.L||[]){mc.save();mc.globalCompositeOperation='lighter';mc.globalAlpha=l.g;if(l.nokta){const [x,yy,r]=l.nokta,g=mc.createRadialGradient(x/Q,yy/Q,0,x/Q,yy/Q,r/Q);g.addColorStop(0,`rgba(${l.renk},1)`);g.addColorStop(.5,`rgba(${l.renk},.45)`);g.addColorStop(1,`rgba(${l.renk},0)`);mc.fillStyle=g;mc.fillRect(0,0,w,h)}else mc.drawImage(yan(l,l.yum??l.en*.8),0,0);mc.restore()}
 if(o.taban){const [a,b,g]=o.taban,gr=mc.createLinearGradient(0,a/Q,0,b/Q);gr.addColorStop(0,'rgba(0,0,8,0)');gr.addColorStop(1,`rgba(0,0,8,${g})`);mc.fillStyle=gr;mc.fillRect(0,0,w,h)}
 const [k2,y2]=katman();y2.drawImage(k,0,0);y2.imageSmoothingQuality='high';y2.globalCompositeOperation='multiply';y2.drawImage(m,0,0,W,H);
 for(const l of o.kenar||[]){const kn=yan(l,l.yum??l.en*.7);y2.save();y2.globalCompositeOperation='color-dodge';y2.globalAlpha=l.g*.62;y2.drawImage(kn,0,0,W,H);if(o.siyah){y2.globalCompositeOperation='screen';y2.globalAlpha=l.g*o.siyah;y2.drawImage(kn,0,0,W,H)}y2.restore()}
 y2.globalCompositeOperation='destination-in';y2.drawImage(k,0,0);c.save();c.setTransform(1,0,0,1,0,0);if(o.filtre)c.filter=o.filtre;c.drawImage(k2,0,0);c.restore()};
// ay: pencereden (z=3.6, x −.65…,65, y 1…2,2) içeri; panjur aralıkları çizgi çizgi
export const AYD=[-.1,-.62,-.78],PN=9;
export const panjurIsik=(x,y,z)=>{const t=(3.6-z)/-AYD[2],X=x-AYD[0]*t,Y=y-AYD[1]*t;if(X<-.7||X>.7||Y<.95||Y>2.25)return 0;const f=((Y-1)/1.2*PN)%1;return ss(.38,.5,f)*(1-ss(.9,1,f))*ss(-.7,-.62,X)*(1-ss(.62,.7,X))};
const serid=(i,g=.42)=>{const a=1+1.2*(i+g)/PN,b=1+1.2*(i+.96)/PN;return [a,b]};
const dus=(X,Y,y0)=>{const t=(Y-y0)/-AYD[1];return [X+AYD[0]*t,y0,3.6+AYD[2]*t]};
export const zeminSerit=()=>[...Array(PN)].map((_,i)=>{const [a,b]=serid(i);return [dus(-.65,a,.004),dus(.65,a,.004),dus(.65,b,.004),dus(-.65,b,.004)]});
export const huzme=(c,cam,g=1,renk='150,186,240')=>{c.save();c.globalCompositeOperation='screen';c.filter='blur(12px)';for(let i=0;i<PN;i+=1){const [a,b]=serid(i);for(const [p,q]of[[[-.65,a,3.58],[-.65,b,3.58]],[[.65,a,3.58],[.65,b,3.58]],[[0,a,3.58],[0,b,3.58]]]){const A=dus(p[0],a,.0),B=dus(p[0],b,.0);const L=[p,q,B,A];if(L.some(v=>yer(cam,...v).d<.15))continue;c.globalAlpha=.055*g;c.fillStyle=`rgb(${renk})`;c.fill(P3(cam,L))}}c.restore()};
