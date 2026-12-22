// 2D perspektif sahne: duvar/zemin dokuları bir kez boyanır, kamera (yaw + mercek kayması) sütun/satır örneklemesiyle yerleştirir. Birim: metre, y yukarı.
import {R,W,H,createCanvas,Path2D,part,clamp,lerp} from '../motor.mjs';
export const PPM=420;
export const kam=o=>{const y=(o.yaw||0)*Math.PI/180;return {x:0,y:1.4,z:0,f:1150,sy:0,sx:0,roll:0,...o,fw:[Math.sin(y),Math.cos(y)],rt:[Math.cos(y),-Math.sin(y)]}};
export const yer=(c,x,y,z)=>{const dx=x-c.x,dz=z-c.z,d=dx*c.fw[0]+dz*c.fw[1],r=dx*c.rt[0]+dz*c.rt[1],s=c.f/Math.max(.02,d);return {x:W/2+c.sx+r*s,y:H/2+c.sy-(y-c.y)*s,s,d}};
export const P3=(c,L)=>{const p=new Path2D();L.forEach((q,i)=>{const e=yer(c,...q);i?p.lineTo(e.x,e.y):p.moveTo(e.x,e.y)});p.closePath();return p};
export const doku=(w,h,f,ppm=PPM)=>{const k=createCanvas(Math.ceil(w*ppm),Math.ceil(h*ppm)),c=k.getContext('2d');c.scale(ppm,ppm);f(c,w,h);return {k,ppm,w,h}};
// dikey düzlem: a→b (x,z), alt/ust y; doku soldan (a) sağa (b)
export const duvar3=(c,cam,a,b,y0,y1,dk,o={})=>{const N=2,ex=b[0]-a[0],ez=b[1]-a[1];let x0=0,x1=W;const A=yer(cam,a[0],0,a[1]),B=yer(cam,b[0],0,b[1]);if(A.d<=.05&&B.d<=.05)return;if(A.d>.05&&B.d>.05){x0=Math.max(0,Math.floor(Math.min(A.x,B.x)));x1=Math.min(W,Math.ceil(Math.max(A.x,B.x)))}
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
 for(let X=x0;X<x1;X+=N){const t=(X+N/2-W/2-cam.sx)/cam.f,dx=cam.fw[0]+cam.rt[0]*t,dz=cam.fw[1]+cam.rt[1]*t,det=dx*-ez- -ex*dz;if(Math.abs(det)<1e-6)continue;const px=a[0]-cam.x,pz=a[1]-cam.z,d=(px*-ez- -ex*pz)/det,u=(dx*pz-dz*px)/det;if(d<.04||u<-.002||u>1.002)continue;const s=cam.f/d,ty=H/2+cam.sy-(y1-cam.y)*s,by=H/2+cam.sy-(y0-cam.y)*s;const w2=Math.max(1,N/s*dk.ppm*Math.hypot(ex,ez)/ (Math.hypot(ex,ez)) );c.drawImage(dk.k,clamp(u,0,1)*(dk.k.width-1),0,Math.min(w2,8),dk.k.height,X,ty,N+.6,by-ty)}};
// yatay düzlem (zemin/tavan): doku (x0..x0+w, z0..z0+h)
export const zemin3=(c,cam,y,x0,z0,dk,o={})=>{const h=cam.y-y,hz=H/2+cam.sy,N=o.adim||3;const a=h>0?Math.max(0,Math.ceil(hz+cam.f*Math.abs(h)/40)):0,b=h>0?H:Math.min(H,Math.floor(hz-cam.f*Math.abs(h)/40));
 for(let Y=a;Y<b;Y+=N){const v=(Y+N/2-hz),d=cam.f*h/v;if(d<=0)continue;const s=cam.f/d,k=-cam.f*h/(d*d);c.save();c.beginPath();c.rect(0,Y,W,N+.6);c.clip();
  // dünya (wx,wz) → ekran: X=W/2+sx+s*rt·(w-cam) ; Y'=Y+N/2+k*(fw·(w-cam)-d)
  const A=s*cam.rt[0],C=s*cam.rt[1],B=k*cam.fw[0],D=k*cam.fw[1];const e=W/2+cam.sx-A*cam.x-C*cam.z,f=Y+N/2-k*d-B*cam.x-D*cam.z;c.transform(A,B,C,D,e,f);c.translate(x0,z0);c.scale(1/dk.ppm,1/dk.ppm);c.drawImage(dk.k,0,0);c.restore()}};
export const KNT='#241a1e';
export const kpart=(p,renk,o={})=>{part(p,renk,o);const c=R.ctx;if(R.mod=='eski'||o.kw===0)return;c.save();c.strokeStyle=o.k||KNT;c.lineWidth=o.kw||4;c.lineJoin='round';c.stroke(p);c.restore()};
// kutu eşya: görünen yüzler
export const kutu3=(cam,x0,x1,y0,y1,z0,z1,renk,o={})=>{const F=[];const goz=[cam.x,cam.z];const kw=o.kw??3.4;const y=(L,r)=>{if(L.some(q=>yer(cam,...q).d<.08))return;F.push(()=>kpart(P3(cam,L),r,{r:o.r||30,kw,g:.8,ust:o.ust}))};
 if(goz[1]>z1)y([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],o.on||renk);if(goz[1]<z0)y([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],o.on||renk);if(goz[0]>x1)y([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],o.yan||renk);if(goz[0]<x0)y([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],o.yan||renk);if(cam.y>y1)y([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],o.ustR||renk);F.forEach(f=>f())};
// karakter yerleştir: 1000 birim = 1,7 m
export const BR=1.7/1000;
export const kisiYer=(cam,x,y,z,f,ek=1)=>{const e=yer(cam,x,y,z),c=R.ctx;if(e.d<.1)return;c.save();c.translate(e.x,e.y);c.scale(e.s*BR*ek,e.s*BR*ek);f(e);c.restore()};
// ışık haritası: ortam rengi + noktasal/çokgen ışıklar, sahnenin üstüne çarpılır, sonra taşan ışık eklenir
export const isikHaritasi=(ctx,cam,ortam,L,o={})=>{const q=5,w=W/q,h=H/q,k=createCanvas(w,h),c=k.getContext('2d');c.fillStyle=ortam;c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter';
 for(const l of L){if(!(l.g>0))continue;c.save();c.scale(1/q,1/q);if(l.bul)c.filter=`blur(${l.bul/q}px)`;c.globalAlpha=Math.min(1,l.g);if(l.poly){c.fillStyle=`rgb(${l.renk})`;for(const y of l.poly)c.fill(Array.isArray(y)?P3(cam,y):y)}else{const e=l.ekran?{x:l.ekran[0],y:l.ekran[1],s:1}:yer(cam,...l.p);const r=l.r*(l.ekran?1:e.s);c.translate(e.x,e.y);if(l.oy)c.scale(1,l.oy);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${l.renk},1)`);g.addColorStop(.45,`rgba(${l.renk},.42)`);g.addColorStop(1,`rgba(${l.renk},0)`);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r)}c.restore()}
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingQuality='high';ctx.globalCompositeOperation='multiply';ctx.drawImage(k,0,0,W,H);ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=o.sicak??.5;ctx.drawImage(k,0,0,W,H);ctx.restore();return k};
