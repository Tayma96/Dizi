// Yüz: tüm hatlar bir küre üstünde durur (yaw/pitch), çizim düz 2D kalır.
import {R,part,cizgi,boya,blob,elips,serit,egri,egri3,grup,isin,Path2D,lerp,clamp,noise,hash} from './motor.mjs';
export const NOTR={yaw:0,pitch:0,roll:0,goz:{x:0,y:0,o:1,alt:0},kasL:[0,0],kasR:[0,0],agiz:{w:1,o:0,s:0,yuv:0,x:0}};
export const izd=(ch,q)=>{const Y=q.yaw*.95,P=q.pitch*.55;return (u,v)=>({x:ch.rx*Math.sin(u+Y)*Math.cos(v*.8),y:ch.ry*Math.sin(v+P),k:Math.max(.12,Math.cos(u+Y))})};
// göz kırpma: tohumlu, doğal aralıklı
export const kirp=(t,s=0)=>{let a=1;for(let i=0;i<40;i++){const b=i*2.7+hash(i+s*13)*2.1+.4;const d=t-b;if(d>0&&d<.24)a=Math.min(a,d<.07?1-d/.07:d<.1?0:(d-.1)/.14)}return a};
const goz=(ch,q,yan,pr)=>{const c=R.ctx,e=ch.goz,p=pr(yan*e.u,e.v),kx=Math.min(1,p.k*1.08),rx=e.rx*kx,ry=e.ry,g=q.goz,o=(yan<0?g.oL??g.o:g.oR??g.o),alt=g.alt||0;
 const uy=lerp(ry*.42,-ry,o),al=lerp(ry*.95,ry*.3,alt),kapal=o<.08;
 const eg=(e.eg||0)*yan;
 c.save();c.translate(p.x,p.y);c.rotate(eg);
 const L=[-rx,ry*.12],S=[rx,ry*.12];
 const ustC=()=>egri3(L,[-rx*.8,uy*1.18],[rx*.8,uy*1.18],S,16),altC=()=>egri3(S,[rx*.75,al*1.2],[-rx*.75,al*1.2],L,16);
 const y=new Path2D();ustC().forEach((a,i)=>i?y.lineTo(...a):y.moveTo(...a));if(!kapal)altC().forEach(a=>y.lineTo(...a));y.closePath();
 if(R.mod=='eskiz'){part(y,'#fff',{ince:1});part(elips(g.x*rx*.42,g.y*ry*.4,e.ir*.8),'#000',{ince:1});if(!kapal&&o>.4){c.save();c.globalAlpha=R.eskizA??1;c.fillStyle=R.kalem||'#3a3550';c.beginPath();c.arc(g.x*rx*.42,g.y*ry*.4,e.ir*.42,0,7);c.fill();c.restore()}cizgi(ustC().map(([a,b])=>[a*1.05,b]),'#000',e.kalin*1.6);c.restore();return}
 // göz çukuru
 isin(0,-ry*.1,rx*1.75,e.cukur||'120,60,70',.32,'multiply',ry*1.7);
 if(!kapal){c.save();c.clip(y);c.fillStyle='#fffaf2';c.fillRect(-99,-99,198,198);
  const ix=g.x*rx*.5,iy=g.y*ry*.42+ry*.04,ir=e.ir*(q.goz.kucuk||1);
  c.save();c.translate(ix,iy);c.scale(Math.max(.72,kx),1);
  let gr=c.createRadialGradient(0,ir*.35,ir*.1,0,0,ir);gr.addColorStop(0,e.renk[0]);gr.addColorStop(1,e.renk[1]);c.fillStyle=gr;c.beginPath();c.arc(0,0,ir,0,7);c.fill();
  c.fillStyle='#17111d';c.beginPath();c.arc(0,0,ir*(q.goz.bebek||.56),0,7);c.fill();
  if(q.goz.yansi){q.goz.yansi(c,ir)}else{c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-ir*.34,-ir*.38,ir*.27,ir*.33,.4,0,7);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(ir*.34,ir*.4,ir*.13,0,7);c.fill()}
  c.restore();
  // üst kapağın göz akına düşen gölgesi
  c.save();c.translate(0,ry*.36);c.globalCompositeOperation='multiply';c.strokeStyle='rgba(90,70,130,.42)';c.lineWidth=ry*.62;c.beginPath();ustC().forEach((a,i)=>i?c.lineTo(a[0],a[1]-ry*.42):c.moveTo(a[0],a[1]-ry*.42));c.stroke();c.restore();
  c.restore()}
 // kapak kıvrımı, kirpik çizgisi, alt kapak
 const u=ustC();
 cizgi(u.map(([a,b])=>[a*1.02,b-ry*(.26+.1*(1-o))]),e.kivrim||'rgba(110,50,60,.55)',e.kalin*.55);
 cizgi(u.map(([a,b])=>[a*1.05,b]),e.kirpik||'#241722',e.kalin*1.55);
 if(e.kanat){const uc=yan>0?u[15]:u[1];cizgi([[uc[0]*.7,uc[1]-ry*.2*o],[uc[0]*1.02,uc[1]-2],[uc[0]*1.22,uc[1]-ry*.2]],e.kirpik||'#241722',e.kalin*1.7)}
 if(!kapal)cizgi(altC().slice(3,14),e.kivrim||'rgba(110,50,60,.6)',e.kalin*.6,{a:.75});
 if(q.yas>0&&!kapal){const al2=altC();cizgi(al2.slice(2,15).map(([a,b])=>[a,b-3]),'rgba(214,240,255,.95)',7);if(yan>0){const d=clamp((q.yas-.35)/.65);if(d>0){const y0=al*.9,yy=y0+d*d*ch.ry*.62;cizgi([[rx*.1,y0],[rx*.16,(y0+yy)/2],[rx*.12,yy]],'rgba(214,240,255,.6)',6);part(blob([[rx*.12,yy-17],[rx*.12+8,yy+2],[rx*.12,yy+10],[rx*.12-8,yy+2]]),'#cfeaf8',{r:6,pa:1.4,g:.4})}}}
 if(e.torba){const T=egri3([-rx*.95,ry*.75],[-rx*.5,ry*1.75],[rx*.5,ry*1.75],[rx*.95,ry*.75],14);cizgi(T,'rgba(120,60,80,.5)',4)}
 c.restore()};
const kas=(ch,q,yan,pr)=>{const e=ch.kas,k=yan<0?q.kasL:q.kasR,p=pr(yan*(e.u),e.v),kx=Math.min(1,p.k*1.1),h=k[0]*ch.ry*.16,a=(k[1]+(e.egim||0))*yan;
 const w=e.w*kx,ey=k[2]||0;grup(p.x,p.y-h,a,1,1,()=>{const L=egri([-w,e.dus*(yan<0?1:.35)],[-w*.05*yan,-e.kavis*(1+ey)],[w,e.dus*(yan>0?1:.35)],14);
  const s=serit(L,u=>{const v=yan>0?u:1-u;return e.kalin*(.55+.75*Math.sin(Math.PI*clamp(.25+v*.72)))*.5*(1.1-v*.35)});part(s,e.renk,{r:e.kalin*.4,pa:.5})})};
export const agizYol=(w,o,s,yuv,h)=>{const W2=w*(1-yuv*.5),cy=-s*h*.36,H=o*h*(1+yuv*.25);const ust=egri3([-W2,cy],[-W2*.5,cy*-.35-H*.22-yuv*H*.25],[W2*.5,cy*-.35-H*.22-yuv*H*.25],[W2,cy],16),alt=egri3([W2,cy],[W2*.78,H*1.12+s*h*.28],[-W2*.78,H*1.12+s*h*.28],[-W2,cy],16);return {ust,alt,W2,H}};
const agiz=(ch,q,pr)=>{const m=q.agiz,c=R.ctx,e=ch.agiz;if(e.yok>=1)return;const p=pr((m.x||0)*.2,e.v+(m.o||0)*.05),kx=Math.min(1,p.k*1.05);
 c.save();c.translate(p.x,p.y);c.scale(kx,1);if(m.eg)c.rotate(m.eg);
 const A=agizYol(e.w*m.w,m.o,m.s,m.yuv||0,e.h);
 if(m.o<.05){const L=A.ust.map(([x,y],i)=>[x,y*.5+A.alt[16-i][1]*.5]);if(e.dudak){cizgi(L.map(([x,y])=>[x*.8,y+e.h*.06]),e.dudak,e.h*.16);cizgi(L.map(([x,y])=>[x*.7,y-e.h*.04]),e.dudak,e.h*.11)}cizgi(L,e.cizgi||'#7a2f38',5.5);
  if(Math.abs(m.s)>.35){for(const d of [-1,1])cizgi(egri([d*A.W2*1.02,A.ust[0][1]-7],[d*A.W2*1.12,A.ust[0][1]],[d*A.W2*1.03,A.ust[0][1]+8],8),'rgba(120,45,55,.6)',4)}c.restore();return}
 const y=new Path2D();A.ust.forEach((a,i)=>i?y.lineTo(...a):y.moveTo(...a));A.alt.forEach(a=>y.lineTo(...a));y.closePath();
 if(R.mod=='eskiz'){part(y,'#fff');c.restore();return}
 if(e.dudak){c.strokeStyle=e.dudak;c.lineJoin='round';c.lineWidth=e.h*.2;c.stroke(y)}
 c.save();c.clip(y);const g=c.createLinearGradient(0,-A.H*.3,0,A.H);g.addColorStop(0,'#2b0d18');g.addColorStop(1,'#6d1d2c');c.fillStyle=g;c.fillRect(-200,-200,400,400);
 c.fillStyle='#d9606a';c.beginPath();c.ellipse(0,A.H*1.02,A.W2*.62,A.H*.42,0,0,7);c.fill();c.fillStyle='rgba(255,190,190,.35)';c.beginPath();c.ellipse(-A.W2*.12,A.H*.8,A.W2*.3,A.H*.1,0,0,7);c.fill();
 if(!(m.dissiz)){c.fillStyle='#fdf6ec';c.beginPath();A.ust.forEach(([x,v],i)=>i?c.lineTo(x,v-2):c.moveTo(x,v-2));const dh=Math.min(A.H*.34,e.h*.24);A.ust.slice().reverse().forEach(([x,v])=>c.lineTo(x,v+dh*(1-Math.pow(x/A.W2,2)*.55)));c.fill()}
 c.restore();cizgi(A.ust,'#5a1c28',3.4);cizgi(A.alt.slice(2,15),'rgba(90,28,40,.7)',2.6);
 c.restore()};
// ch.yuzArka(q,pr) saç arkası; ch.burun; ch.sac; ch.ustu (gözlük vb.)
export const bas=(ch,q,t,sal)=>{const pr=izd(ch,q),Y=q.yaw,P=q.pitch,c=R.ctx;
 ch.arka?.(q,pr,t,sal);
 for(const d of [-1,1]){const p=pr(d*1.42,.08);if(Math.sin(d*1.42+Y*.95)*d>.45){const kk=ch.kulak||24;grup(p.x+d*kk*.25,p.y,d*.12,1,1,()=>{part(blob([[0,-kk*1.1],[d*kk*.8,-kk*1.0],[d*kk*.95,-kk*.1],[d*kk*.45,kk*.95],[0,kk*.8]]),ch.ten,{r:kk*.6});cizgi(egri([d*kk*.25,-kk*.6],[d*kk*.85,-kk*.5],[d*kk*.35,kk*.35],10),'rgba(130,50,55,.55)',4);ch.kupe?.(d)})}}
 const yz=blob(ch.yuz.map(([x,y])=>{const a=clamp(y/ch.ry,-1,1);return [x+Y*ch.rx*(.1+.16*Math.max(0,a))-(x*Y<0?0:x*Math.abs(Y)*.05),y+P*ch.ry*.05*(1+a)]}));
 part(yz,ch.ten,{r:ch.rx*.62,dus:16,icine:()=>{ch.yanakRenk&&[-1,1].forEach(d=>{const p=pr(d*.62,.36);isin(p.x,p.y,ch.rx*.42*Math.max(.4,p.k),ch.yanakRenk,.75,'multiply')});ch.yuzIci?.(q,pr)}});
 if(!q.yuzsuz){goz(ch,q,-1,pr);goz(ch,q,1,pr)}
 ch.agizAlti?.(q,pr,t);agiz(ch,q,pr);ch.burun(q,pr,t);ch.sac(q,pr,t,sal);kas(ch,q,-1,pr);kas(ch,q,1,pr);ch.ustu?.(q,pr,t)};
