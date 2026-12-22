// 7. SERVİS · ODA 24 ve koridor (B20 ölçüleri: 3 × 3,6 × 2,8 m). Çevre yeni motorda boyandı.
import {R,W,H,part,cizgi,boya,blob,elips,kutu,serit,egri,egri3,grup,isin,ile,Path2D,lerp,clamp,noise,hash,FONT} from '../motor.mjs';
import {doku,duvar3,zemin3,yer,P3,kpart,kutu3,KNT} from './perspektif.mjs';
export const O={x1:-1.5,x2:1.5,z1:0,z2:3.6,H:2.8,LB:1.1,kx0:.55,kx1:1.45,kh:2.08,px0:-.65,px1:.65,py0:1,py1:2.2};
const leke=(c,x,y,r,a,renk='60,66,50')=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${renk},${a})`);g.addColorStop(1,`rgba(${renk},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
const cz=(c,L,renk,w)=>{c.strokeStyle=renk;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();L.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()};
// ortak hastane duvarı: üst krem, alt yağlı boya yeşil, tırabzan, süpürgelik
const duvarDoku=(w,h,tohum,ek)=>doku(w,h,(c)=>{const L=h-O.LB;let g=c.createLinearGradient(0,0,0,L);g.addColorStop(0,'#c9ccbf');g.addColorStop(.25,'#dfe1d5');g.addColorStop(1,'#d7dacd');c.fillStyle=g;c.fillRect(0,0,w,L);
 g=c.createLinearGradient(0,L,0,h);g.addColorStop(0,'#9fbaab');g.addColorStop(1,'#86a394');c.fillStyle=g;c.fillRect(0,L,w,O.LB);
 for(let i=0;i<w*9;i++)leke(c,hash(i+tohum)*w,hash(i*3+tohum)*h,.08+hash(i+9)*.4,.05+hash(i+2)*.06,hash(i)>.5?'70,76,58':'250,250,240');
 // rutubet, akıntı, boya kabarması
 for(let i=0;i<w*3;i++){const x=hash(i*7+tohum)*w;const b=.25+hash(i+tohum)*.7,gg=c.createLinearGradient(0,0,0,b);gg.addColorStop(0,'rgba(120,108,72,.26)');gg.addColorStop(1,'rgba(120,108,72,0)');c.fillStyle=gg;c.fillRect(x,0,.02+hash(i+1)*.06,b)}
 for(let i=0;i<w*4;i++){const x=hash(i*5+tohum+3)*w,y=L+.1+hash(i+tohum)*.85,r=.012+hash(i)*.03;c.fillStyle='#c9cdbf';c.beginPath();for(let k=0;k<7;k++){const a=k*.9,q=r*(.6+hash(i*7+k)*.8);k?c.lineTo(x+Math.cos(a)*q*1.5,y+Math.sin(a)*q):c.moveTo(x+Math.cos(a)*q*1.5,y+Math.sin(a)*q)}c.closePath();c.fill();c.strokeStyle='rgba(40,60,50,.5)';c.lineWidth=.004;c.stroke()}
 for(let i=0;i<w*1.6;i++){let x=hash(i*11+tohum)*w,y=hash(i*13+tohum)*L*.8;const P=[[x,y]];for(let k=0;k<7;k++){x+=(hash(i*9+k)-.4)*.07;y+=.03+hash(i+k*5)*.06;P.push([x,y])}cz(c,P,'rgba(70,72,60,.4)',.005)}
 c.fillStyle='rgba(30,50,42,.55)';c.fillRect(0,L-.012,w,.014);c.fillStyle='#7f978a';c.fillRect(0,h-.12,w,.12);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,h-.12,w,.008);c.fillStyle='rgba(10,20,16,.45)';c.fillRect(0,h-.018,w,.018);
 const go=c.createLinearGradient(0,0,0,.35);go.addColorStop(0,'rgba(20,24,30,.42)');go.addColorStop(1,'rgba(20,24,30,0)');c.fillStyle=go;c.fillRect(0,0,w,.35);const g3=c.createLinearGradient(0,h,0,h-.4);g3.addColorStop(0,'rgba(10,20,22,.4)');g3.addColorStop(1,'rgba(10,20,22,0)');c.fillStyle=g3;c.fillRect(0,h-.4,w,.4);
 for(const s of[0,1]){const gg=c.createLinearGradient(s*w,0,s?w-.35:.35,0);gg.addColorStop(0,'rgba(14,20,26,.38)');gg.addColorStop(1,'rgba(14,20,26,0)');c.fillStyle=gg;c.fillRect(s?w-.35:0,0,.35,h)}
 ek?.(c,w,h,L)});
const kapiDoku=(no,ic)=>doku(O.kx1-O.kx0,O.kh,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#a9b6ae');g.addColorStop(1,'#8c9b94');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<30;i++)leke(c,hash(i)*w,hash(i+5)*h,.1+hash(i+3)*.25,.06);
 c.strokeStyle='rgba(30,40,40,.6)';c.lineWidth=.012;c.strokeRect(.006,.006,w-.012,h-.012);c.strokeStyle='rgba(30,44,42,.35)';c.lineWidth=.008;c.strokeRect(.09,1.18,w-.18,.62);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(.095,1.185,w-.19,.01);
 // telli cam (arkası karanlık)
 const cx=ic?.14:.14,cy=.3,cw=w-.28,ch=.56;c.fillStyle='#5d6965';c.fillRect(cx-.035,cy-.035,cw+.07,ch+.07);c.fillStyle='#10171d';c.fillRect(cx,cy,cw,ch);c.save();c.beginPath();c.rect(cx,cy,cw,ch);c.clip();c.strokeStyle='rgba(150,170,175,.28)';c.lineWidth=.004;for(let i=-10;i<24;i++){c.beginPath();c.moveTo(cx+i*.06,cy);c.lineTo(cx+i*.06+ch,cy+ch);c.stroke();c.beginPath();c.moveTo(cx+i*.06,cy+ch);c.lineTo(cx+i*.06+ch,cy);c.stroke()}const gg=c.createLinearGradient(cx,cy,cx+cw,cy+ch);gg.addColorStop(0,'rgba(190,215,225,.22)');gg.addColorStop(.35,'rgba(190,215,225,.02)');gg.addColorStop(.6,'rgba(190,215,225,.14)');c.fillStyle=gg;c.fillRect(cx,cy,cw,ch);c.restore();
 // tekme sacı + kol
 c.fillStyle='#93a19d';c.fillRect(.04,h-.36,w-.08,.3);c.strokeStyle='rgba(30,40,40,.5)';c.lineWidth=.006;c.strokeRect(.04,h-.36,w-.08,.3);for(const [x,y]of[[.07,h-.33],[w-.07,h-.33],[.07,h-.09],[w-.07,h-.09]]){c.fillStyle='#5d6965';c.beginPath();c.arc(x,y,.009,0,7);c.fill()}
 for(let i=0;i<9;i++)cz(c,[[.1+hash(i)*.6,h-.3+hash(i+2)*.2],[.2+hash(i+4)*.6,h-.3+hash(i+7)*.2]],'rgba(40,50,50,.3)',.004);
 const kx=ic?w-.09:.09;c.fillStyle='#6d7875';c.fillRect(kx-.03,1.0,.06,.2);c.strokeStyle='rgba(20,30,30,.6)';c.strokeRect(kx-.03,1.0,.06,.2);
 if(no){c.fillStyle='#f0f1ea';c.fillRect(w/2-.13,.1,.26,.13);c.strokeRect(w/2-.13,.1,.26,.13);c.fillStyle='#23303a';c.font=`700 .1px ${FONT}`;}
},520);
let D;const dokular=()=>D||(D={
 z1:duvarDoku(O.x2-O.x1,O.H,3,(c,w,h,L)=>{ // kapı duvarı (içeriden bakınca x2 solda): doku a=x2 → b=x1
   const k0=O.x2-O.kx1,k1=O.x2-O.kx0,ky=h-O.kh;c.fillStyle='#77857f';c.fillRect(k0-.09,ky-.09,k1-k0+.18,O.kh+.09);c.strokeStyle='rgba(24,34,34,.7)';c.lineWidth=.01;c.strokeRect(k0-.09,ky-.09,k1-k0+.18,O.kh+.1);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(k0-.085,ky-.085,k1-k0+.17,.012);c.clearRect(k0,ky,k1-k0,O.kh);
   c.fillStyle='#e9ebe2';c.fillRect(k0+.26,ky-.3,.38,.17);c.strokeRect(k0+.26,ky-.3,.38,.17);c.fillStyle='#24323c';c.save();c.scale(.01,.01);c.font=`700 13px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('ODA 24',(k0+.45)*100,(ky-.212)*100);c.restore();
   // kart okuyucu gövdesi + ışık anahtarı + zil kablosu + resim
   const o=k1+.2;c.fillStyle='#2c3238';c.beginPath();c.roundRect(o,h-1.34,.11,.18,.012);c.fill();c.strokeStyle='#14181b';c.stroke();c.fillStyle='#4a525a';c.fillRect(o+.02,h-1.27,.07,.085);
   c.fillStyle='#ecece2';c.fillRect(o+.2,h-1.32,.09,.13);c.strokeStyle='rgba(40,50,50,.6)';c.lineWidth=.005;c.strokeRect(o+.2,h-1.32,.09,.13);c.fillStyle='#d5d6ca';c.fillRect(o+.22,h-1.29,.05,.07);
   // askıda hırka gibi duran bornoz yerine Ece'nin çizdiği resimler
   const rs=(x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#f6f3e6';c.fillRect(-.16,-.21,.32,.42);c.strokeStyle='rgba(60,60,50,.45)';c.lineWidth=.004;c.strokeRect(-.16,-.21,.32,.42);f();c.fillStyle='rgba(230,220,160,.75)';c.fillRect(-.04,-.235,.08,.04);c.restore()};
   rs(k1+.88,h-1.72,.05,()=>{for(const [x,y]of[[-.07,-.08],[.07,-.08],[0,.02]]){c.strokeStyle='#2a3a8a';c.lineWidth=.008;c.beginPath();c.arc(x,y,.05,0,7);c.stroke()}for(let i=0;i<5;i++)cz(c,[[-.11,.09+i*.018],[.11,.092+i*.018]],'#2a3a8a',.006)});
   rs(k1+.5,h-1.86,-.07,()=>{ // çöp adam, uzun boylu biri ve bir anne
     cz(c,[[-.06,-.02],[-.06,.1],[-.09,.17]],'#c0392b',.008);cz(c,[[-.06,.1],[-.03,.17]],'#c0392b',.008);c.strokeStyle='#c0392b';c.lineWidth=.008;c.beginPath();c.arc(-.06,-.05,.03,0,7);c.stroke();cz(c,[[.06,-.1],[.06,.08],[.02,.17]],'#222',.009);cz(c,[[.06,.08],[.1,.17]],'#222',.009);cz(c,[[.06,-.06],[-.05,.03]],'#222',.007);c.strokeStyle='#222';c.beginPath();c.ellipse(.06,-.145,.025,.045,0,0,7);c.stroke();cz(c,[[.06,-.18],[.06,-.11]],'#222',.005)});
 }),
 z2:duvarDoku(O.x2-O.x1,O.H,17,(c,w,h)=>{const a=O.px0-O.x1,b=O.px1-O.x1,y0=h-O.py1,y1=h-O.py0;c.fillStyle='#c3c7ba';c.fillRect(a-.08,y0-.08,b-a+.16,y1-y0+.16);c.strokeStyle='rgba(30,40,40,.55)';c.lineWidth=.01;c.strokeRect(a-.08,y0-.08,b-a+.16,y1-y0+.16);c.fillStyle='#e2e4d8';c.fillRect(a-.13,y1+.07,b-a+.26,.06);c.strokeRect(a-.13,y1+.07,b-a+.26,.06);
   // gece + ay
   const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#7f9cc4');g.addColorStop(1,'#b9cfe6');c.fillStyle=g;c.fillRect(a,y0,b-a,y1-y0);leke(c,a+(b-a)*.7,y0+.3,.5,1,'240,248,255');
   // panjur lamelleri (yarı açık)
   for(let i=0;i<17;i++){const y=y0+i*(y1-y0)/17;const gg=c.createLinearGradient(0,y,0,y+.055);gg.addColorStop(0,'#2b3645');gg.addColorStop(.5,'#46566b');gg.addColorStop(1,'#1e2733');c.fillStyle=gg;c.fillRect(a,y,b-a,.047)}for(const x of[a+.22,b-.22])cz(c,[[x,y0],[x,y1]],'#121820',.006);
   c.strokeStyle='#39444c';c.lineWidth=.02;c.strokeRect(a,y0,b-a,y1-y0)}),
 x1:duvarDoku(O.z2-O.z1,O.H,29,(c,w,h)=>{ // yatağın yanı: zil paneli, okuma lambası, çentikler
   c.fillStyle='#d9dccf';c.beginPath();c.roundRect(2.55,h-1.5,.5,.12,.02);c.fill();c.strokeStyle='rgba(30,40,40,.6)';c.lineWidth=.006;c.stroke();c.fillStyle='#b53a33';c.beginPath();c.arc(2.63,h-1.44,.025,0,7);c.fill();for(const x of[2.76,2.86,2.96]){c.fillStyle='#5c666b';c.beginPath();c.arc(x,h-1.44,.016,0,7);c.fill()}
   for(let i=0;i<11;i++){const x=1.95+(i%5)*.03+Math.floor(i/5)*.2;if(i%5==4)cz(c,[[1.93+Math.floor(i/5)*.2,h-1.08],[2.06+Math.floor(i/5)*.2,h-1.0]],'rgba(40,52,46,.7)',.007);else cz(c,[[x,h-1.09],[x+.006,h-.99]],'rgba(40,52,46,.7)',.007)}}),
 x2:duvarDoku(O.z2-O.z1,O.H,41,(c,w,h)=>{}),
 ze:doku(3,3.6,(c,w,h)=>{c.fillStyle='#a3a89c';c.fillRect(0,0,w,h);for(let i=0;i<9;i++)for(let j=0;j<10;j++){c.fillStyle=`rgba(${hash(i*3+j)>.5?'255,255,245':'60,70,62'},${.03+hash(i+j*7)*.07})`;c.fillRect(i*.4,j*.4,.4,.4)}c.strokeStyle='rgba(40,50,44,.3)';c.lineWidth=.006;for(let i=0;i<9;i++){c.beginPath();c.moveTo(i*.4,0);c.lineTo(i*.4,h);c.stroke();c.beginPath();c.moveTo(0,i*.4);c.lineTo(w,i*.4);c.stroke()}for(let i=0;i<46;i++)leke(c,hash(i)*w,hash(i+30)*h,.1+hash(i+3)*.4,.07);for(let i=0;i<14;i++){const x=hash(i+2)*w,y=hash(i+60)*h;cz(c,[[x,y],[x+.2*(hash(i)-.5),y+.35*(hash(i+1)-.2)]],'rgba(30,34,32,.2)',.008)}
   for(const [x,y,ww,hh]of[[0,0,.3,h],[w,0,-.3,h]]){const g=c.createLinearGradient(x,0,x+ww,0);g.addColorStop(0,'rgba(10,18,20,.5)');g.addColorStop(1,'rgba(10,18,20,0)');c.fillStyle=g;c.fillRect(Math.min(x,x+ww),0,.3,h)}},260),
 ta:doku(3,3.6,(c,w,h)=>{c.fillStyle='#d3d5ca';c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,66,60,.4)';c.lineWidth=.012;for(let i=0;i<7;i++){c.beginPath();c.moveTo(i*.6,0);c.lineTo(i*.6,h);c.stroke();c.beginPath();c.moveTo(0,i*.6);c.lineTo(w,i*.6);c.stroke()}leke(c,2.3,.8,.5,.35,'130,104,60');leke(c,2.3,.8,.3,.2,'130,104,60');c.fillStyle='#8f9791';c.fillRect(1.2,1.0,.6,1.2);c.fillStyle='#aab2ad';c.fillRect(1.24,1.04,.52,1.12)},220),
 kapI:kapiDoku(0,1),kapD:kapiDoku(1,0),
 // koridor
 kd1:duvarDoku(16,2.6,51,(c,w,h)=>{for(let i=0;i<5;i++){const x=1.2+i*3.1;c.fillStyle='#77857f';c.fillRect(x-.08,h-2.14,1.06,2.14);c.fillStyle='#93a29b';c.fillRect(x,h-2.06,.9,2.06);c.fillStyle='#10171d';c.fillRect(x+.25,h-1.78,.4,.5);c.strokeStyle='rgba(20,30,30,.6)';c.lineWidth=.012;c.strokeRect(x,h-2.06,.9,2.06);c.strokeRect(x+.25,h-1.78,.4,.5)}c.fillStyle='#8a7a5c';c.fillRect(0,h-.98,w,.1);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(0,h-.98,w,.015);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,h-.89,w,.015)}),
 kdS:duvarDoku(1.9,2.6,61,(c,w,h)=>{c.fillStyle='#5f6d69';c.fillRect(.3,h-2.1,1.3,2.1);c.strokeStyle='#26302f';c.lineWidth=.02;c.strokeRect(.3,h-2.1,1.3,2.1);c.beginPath();c.moveTo(.95,h-2.1);c.lineTo(.95,h);c.stroke();c.fillStyle='#0e1418';c.fillRect(.45,h-1.8,.35,.5);c.fillRect(1.1,h-1.8,.35,.5);c.fillStyle='#2fae6c';c.fillRect(.68,h-2.4,.54,.2)}),
 kdZ:doku(1.9,16,(c,w,h)=>{c.fillStyle='#8f958a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(30,40,34,.35)';c.lineWidth=.012;for(let i=0;i<41;i++){c.beginPath();c.moveTo(0,i*.4);c.lineTo(w,i*.4);c.stroke()}for(let i=0;i<5;i++){c.beginPath();c.moveTo(i*.475,0);c.lineTo(i*.475,h);c.stroke()}for(let i=0;i<90;i++)leke(c,hash(i)*w,hash(i+30)*h,.2+hash(i+3)*.4,.1)},120),
 kdT:doku(1.9,16,(c,w,h)=>{c.fillStyle='#bfc2b7';c.fillRect(0,0,w,h);c.strokeStyle='rgba(40,46,44,.45)';c.lineWidth=.014;for(let i=0;i<27;i++){c.beginPath();c.moveTo(0,i*.6);c.lineTo(w,i*.6);c.stroke()}},120),
});
export const KX=[.05,1.95],KZ=-16; // koridor
export const LAMBA=[-1.6,-4.6,-7.6,-10.6,-13.6];
// koridoru yalnız kapı boşluğundan görünen kısmıyla çiz. lam[i]: 0..1 yanma
export const koridor=(c,cam,lam,o={})=>{const d=dokular();const bz=o.bz??-.12;zemin3(c,cam,0,KX[0],KZ,d.kdZ);zemin3(c,cam,2.6,KX[0],KZ,d.kdT);duvar3(c,cam,[KX[1],KZ],[KX[1],bz],0,2.6,d.kd1);duvar3(c,cam,[KX[0],bz],[KX[0],KZ],0,2.6,d.kd1);duvar3(c,cam,[KX[1],KZ],[KX[0],KZ],0,2.6,d.kdS);
 for(let i=0;i<5;i++){const z=LAMBA[i],y=2.58;const e=yer(cam,1,y,z);if(e.d<.3)continue;ile(c,()=>{boya(P3(cam,[[.7,y,z-.6],[1.3,y,z-.6],[1.3,y,z+.6],[.7,y,z+.6]]),lam[i]>.05?'#ffffff':'#767d78',lam[i]>.05?.35+.65*lam[i]:1)})}};
// odanın kabuğu; o: {ac: kapı 0..1 (0 kapalı), lam: koridor lambaları, disari:(c)=>{} koridordaki karakter}
export const kabuk=(c,cam,o={})=>{const d=dokular(),ac=(o.ac||0)*1.62;
 zemin3(c,cam,0,O.x1,0,d.ze);zemin3(c,cam,O.H,O.x1,0,d.ta);
 if(cam.x<O.x2)duvar3(c,cam,[O.x2,O.z2],[O.x2,0],0,O.H,d.x2);if(cam.x>O.x1)duvar3(c,cam,[O.x1,0],[O.x1,O.z2],0,O.H,d.x1);if(cam.z<O.z2)duvar3(c,cam,[O.x1,O.z2],[O.x2,O.z2],0,O.H,d.z2);
 if(cam.z>0){const A=yer(cam,O.kx1,O.kh,0),B=yer(cam,O.kx0,0,0);if(A.d>.05&&B.d>.05&&ac>.003){c.save();c.clip(P3(cam,[[O.kx0,0,0],[O.kx1,0,0],[O.kx1,O.kh,0],[O.kx0,O.kh,0]]));koridor(c,cam,o.lam||[0,0,0,0,0]);if(o.korIsik)o.korIsik(c);o.disari?.(c);c.restore()}
  duvar3(c,cam,[O.x2,0],[O.x1,0],0,O.H,d.z1);
  const kapi=()=>{const L=O.kx1-O.kx0,b=[O.kx1-L*Math.cos(ac),L*Math.sin(ac)];const n=[-Math.sin(ac)*-1,0];const yon=(cam.x-O.kx1)*(b[1]-0)-(cam.z-0)*(b[0]-O.kx1);yon<0?duvar3(c,cam,b,[O.kx1,0],0,O.kh,kapiAyna(d.kapI)):duvar3(c,cam,[O.kx1,0],b,0,O.kh,d.kapI);
   const e1=yer(cam,b[0],0,b[1]),e2=yer(cam,b[0],O.kh,b[1]);if(e1.d>.05&&ac>.02)ile(c,()=>boya(P3(cam,[[b[0],0,b[1]],[b[0],O.kh,b[1]],[b[0]-.04*Math.sin(ac),O.kh,b[1]-.04*Math.cos(ac)],[b[0]-.04*Math.sin(ac),0,b[1]-.04*Math.cos(ac)]]),'#5d6965'))};
  o.kapiSonra?o.kapiSonra(kapi):kapi();
  {const L=O.kx1-O.kx0,q=L-.09,ka=(o.kol||0)*.62,dx=-Math.cos(ac),dz=Math.sin(ac),nx=Math.sin(ac),nz=Math.cos(ac),N=(u,v,n=.035)=>[O.kx1+dx*u+nx*n*(ac>1.2?1:1),v,dz*u+nz*n];const uc=[q-.125*Math.cos(ka),1.06-.125*Math.sin(ka)];const e0=yer(cam,...N(q,1.06)),e1=yer(cam,...N(...uc)),eg=yer(cam,...N(q,1.06,0));if(e0.d>.15&&e1.d>.15)ile(c,()=>{const s=e0.s;boya(elips(eg.x+.006*s,eg.y+.012*s,.03*s),'rgba(10,20,22,.45)');cizgi([[e0.x+.012*s,e0.y+.03*s],[e1.x+.012*s,e1.y+.03*s]],'rgba(10,20,22,.4)',.03*s,{sabit:1});kpart(elips(eg.x,eg.y,.026*s),'#b9c2bf',{kw:3.4,r:.02*s});kpart(serit([[e0.x,e0.y],[(e0.x+e1.x)/2,(e0.y+e1.y)/2],[e1.x,e1.y]],[.014*s,.0125*e1.s]),'#d3dad6',{kw:3.4,r:.014*s,pa:1.6})})}
  // kart okuyucu ışığı
  ile(c,()=>{const e=yer(cam,O.kx0-.255,1.3,.02);if(e.d>.1){boya(elips(e.x,e.y,e.s*.011),o.led||'#ff3b30');isin(e.x,e.y,e.s*.09,o.ledR||'255,50,40',.9)}})}};
let KA;const kapiAyna=d=>{if(KA)return KA;const q=doku(d.w,d.h,c=>{c.translate(d.w,0);c.scale(-1,1);c.drawImage(d.k,0,0,d.w,d.h)},d.ppm);return KA=q};
export const lekeCiz=leke;
