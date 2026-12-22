// Yeni mekân: sonsuz beyaz salon. Tek büyük duvar, yüzlerce düğme; her düğmenin üstünde çevirmeli (split-flap) tabela.
import {R,part,cizgi,boya,blob,elips,kutu,serit,egri,egri3,grup,isin,katman,ile,Path2D,createCanvas,W,H,FONT,FONT2,lerp,clamp,noise,hash,K,ss,isikla} from './motor.mjs';
export const HX=300,HY=430; // hücre
// ── tabela
const HARF=' ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
export const tabela=(cx,cy,w,ust,yazi,o={})=>{ // o.t: çevrilme süresi (sn), o.eski
 const c=R.ctx,n=o.n||8,g=w/n,h=g*1.62,tt=o.t??9,yz=(' '.repeat(Math.max(0,Math.floor((n-yazi.length)/2)))+yazi).padEnd(n),es=(o.eski!==undefined?(' '.repeat(Math.max(0,Math.floor((n-o.eski.length)/2)))+o.eski).padEnd(n):yz);
 c.save();c.translate(cx-w/2,cy-h/2);
 const pay=g*.34,uh=ust?g*.78:0;part(kutu(-pay,-pay-uh,w+2*pay,h+2*pay+uh,g*.22),'#2b2935',{r:g*.4,dus:o.dus??g*.3,g:.6});
 if(ust){c.fillStyle=o.ustRenk||'#ffb648';c.font=`700 ${g*.62}px ${FONT}`;c.textAlign='left';c.textBaseline='alphabetic';c.letterSpacing=`${g*.1}px`;c.fillText(ust,g*.06,-g*.3);c.letterSpacing='0px'}
 for(let i=0;i<n;i++){const x=i*g+g*.05,ww=g*.9,bit=.18+i*.045,ad=Math.floor(tt/.055),don=tt<bit;let a=don?(ad===0?es[i]:HARF[Math.floor(hash(ad*7+i*13)*HARF.length)]):yz[i],b=don?(ad<=1?es[i]:HARF[Math.floor(hash((ad-1)*7+i*13)*HARF.length)]):yz[i];const f=don?(tt/.055)%1:1;
  const yarim=(alt,ch,ky,kar)=>{c.save();c.translate(x,h/2);c.scale(1,ky);c.beginPath();c.roundRect(0,alt?1:-h/2,ww,h/2-1,g*.08);c.clip();const gr=c.createLinearGradient(0,-h/2,0,h/2);gr.addColorStop(0,'#3d3b4a');gr.addColorStop(.49,'#2a2834');gr.addColorStop(.51,'#383645');gr.addColorStop(1,'#25232e');c.fillStyle=gr;c.fillRect(0,-h/2,ww,h);c.fillStyle=o.renk||'#fbf3e2';c.font=`700 ${g*1.42}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(ch,ww/2,g*.09);if(kar){c.fillStyle=`rgba(0,0,0,${kar})`;c.fillRect(0,-h/2,ww,h)}c.restore()};
  yarim(0,a,1);yarim(1,b,1);if(don){if(f<.5)yarim(0,b,1-f*2,f*.6);else yarim(1,a,f*2-1,(1-f)*.6)}
  c.fillStyle='rgba(0,0,0,.75)';c.fillRect(x,h/2-1,ww,2)}
 c.restore()};
// ── düğme: önden. bas: 0..1 içe gömülme, yan: ışık 0..1
export const NOP=0;
export const dugme=(x,y,r,o={})=>{const b=o.bas||0,yn=o.yan??.5,c=R.ctx;
 part(elips(x,y,r*1.42),'#d9d2c6',{r:r*.16,dus:r*.22,dusA:.4});part(elips(x,y,r*1.2),'#35323f',{r:r*.2,g:1.2});
 isin(x,y,r*1.5,'255,30,40',.55*yn,'screen');
 const s=1-b*.09,by=y+b*r*.05;part(elips(x,by,r*s),'#e01b30',{r:r*(.62-b*.25),golge:'70,0,40',dus:r*.13*(1-b),pa:1.2});
 c.save();c.globalCompositeOperation='screen';const g=c.createRadialGradient(x-r*.1,by+r*.35,0,x,by,r);g.addColorStop(0,`rgba(255,110,80,${.55*yn+.15})`);g.addColorStop(1,'rgba(255,40,40,0)');c.fillStyle=g;c.beginPath();c.arc(x,by,r*s,0,7);c.fill();c.restore();
 boya(elips(x-r*.34*s,by-r*.42*s,r*.3,r*.15,-.6),'#fff',.82-b*.4);boya(elips(x+r*.42*s,by+r*.5*s,r*.16,r*.07,-.7),'#ffb9a8',.5)};
// ── bölme: düğmenin altındaki kapak. ac 0..1
export const bolme=(x,y,w,h,ac,ici)=>{const c=R.ctx;part(kutu(x-w/2-10,y-h/2-10,w+20,h+20,16),'#cfc7ba',{r:9,dus:6,dusA:.3});if(ac<=0){part(kutu(x-w/2,y-h/2,w,h,10),'#ece5d8',{r:12,g:.7});boya(kutu(x-22,y+h*.3,44,7,3),'rgba(70,60,90,.4)');return}
 c.save();c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,10);c.clip();const g=c.createLinearGradient(0,y-h/2,0,y+h/2);g.addColorStop(0,'#1d1626');g.addColorStop(1,'#4b2430');c.fillStyle=g;c.fillRect(x-w/2,y-h/2,w,h);isin(x,y+h*.2,w*.8,'255,150,90',.65*ac);ici?.();
 c.translate(0,-h*ac);part(kutu(x-w/2,y-h/2,w,h,10),'#ece5d8',{r:12,g:.7});c.restore();
 c.save();c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,10);c.clip();c.shadowColor='rgba(20,10,40,.7)';c.shadowBlur=26;c.lineWidth=8;c.strokeStyle='rgba(20,10,40,.5)';c.stroke();c.restore()};
// ── duvar dokusu: önceden çizilir (bir kez), sonra kamera ile kullanılır
const DV={};
export const DUVAR_ALT=0; // zemin çizgisi y=0; duvar yukarı (eksi)
export const hucre=(i,j)=>({x:i*HX,y:-330-j*HY}); // düğme merkezi
const duvarCiz=(kol,sat)=>{const w=kol*HX,h=sat*HY+120;const [k,c]=katman(w,h);ile(c,()=>{c.translate(w/2,h);
  const g=c.createLinearGradient(0,-h,0,0);g.addColorStop(0,'#cfc6c4');g.addColorStop(.6,'#e9e1d5');g.addColorStop(1,'#efe7da');c.fillStyle=g;c.fillRect(-w/2,-h,w,h);
  for(let j=0;j<sat;j++)for(let i=-Math.floor(kol/2);i<=Math.floor(kol/2);i++){const {x,y}=hucre(i,j);
   c.fillStyle=`rgba(${hash(i*7+j)>.5?'255,255,255':'120,100,130'},${.03+hash(i+j*31)*.05})`;c.fillRect(x-HX/2,y-275,HX,HY);
   c.fillStyle='rgba(90,72,110,.34)';c.fillRect(x-HX/2,y-275,3,HY);c.fillRect(x-HX/2,y-275,HX,3);c.fillStyle='rgba(255,255,255,.75)';c.fillRect(x-HX/2+3,y-275,3,HY);c.fillRect(x-HX/2,y-272,HX,3);
   tabela(x,y-165,196,'',['','BAS','','','BAS','','',''][Math.floor(hash(i*3+j*17)*8)],{dus:9});dugme(x,y,54,{yan:.35+hash(i*5+j)*.3});bolme(x,y+118,150,62,0)}
  // süpürgelik
  c.fillStyle='#d8cfc2';c.fillRect(-w/2,-34,w,34);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(-w/2,-34,w,4);c.fillStyle='rgba(70,50,90,.35)';c.fillRect(-w/2,-6,w,6);
 });return {k,w,h}};
export const duvar=(kol=9,sat=6)=>DV[kol+'x'+sat]??=duvarCiz(kol,sat);
// ── sahne: kamera {x,y,z,r}, katmanlar. on(ctx): duvar üstü eklemeler; kar: karakterler [ [z?,fn] ]
export const sahne=(cam,o)=>{const c=R.ctx;const {k,w,h}=duvar(o.kol||9,o.sat||6);const z=cam.z;
 const kur=(x=c,p=1)=>{x.translate(W/2,H/2);x.rotate(cam.r||0);x.scale(z,z);x.translate(-cam.x*p,-cam.y*p)};
 const bul=o.bulanik||0;
 // duvar
 const [dk,d]=katman(bul?W/3|0:W,bul?H/3|0:H);const q=bul?1/3:1;d.scale(q,q);d.fillStyle='#d5cbc6';d.fillRect(0,0,W,H);d.save();kur(d);d.drawImage(k,-w/2,-h);ile(d,()=>o.duvarda?.());d.restore();
 c.save();if(bul){c.filter=`blur(${bul}px)`}c.drawImage(dk,0,0,W,H);c.restore();
 // zemin: parlak, duvarın yansıması
 c.save();kur();c.beginPath();c.rect(-6000,0,12000,3000);c.clip();const g=c.createLinearGradient(0,0,0,700);g.addColorStop(0,'#cbbfb9');g.addColorStop(.25,'#ddd2c6');g.addColorStop(1,'#f1e8da');c.fillStyle=g;c.fillRect(-6000,0,12000,3000);
 c.save();c.globalAlpha=.3;c.scale(1,-.62);c.drawImage(k,0,h-900,w,900,-w/2,-900,w,900);c.restore();
 const g2=c.createLinearGradient(0,0,0,420);g2.addColorStop(0,'rgba(221,210,198,.0)');g2.addColorStop(1,'rgba(236,226,212,1)');c.fillStyle=g2;c.fillRect(-6000,0,12000,3000);
 c.fillStyle='rgba(70,48,90,.28)';c.fillRect(-6000,0,12000,10);c.restore();
 // karakterler: her biri kendi katmanında (temas gölgesi + zemin yansıması + sonradan boya işlemleri)
 for(const m of o.kar||[]){const [mk,x]=katman();x.save();kur(x);ile(x,()=>m.ciz(x));x.restore();m.isle?.(mk,x,kur);
  c.save();kur();if(m.ay!==false){const [ax,ay,aw]=m.ay||[0,0,200];c.save();c.globalCompositeOperation='multiply';c.translate(ax+aw*.22,ay+6);c.scale(1,.2);const gg=c.createRadialGradient(0,0,0,0,0,aw*1.35);gg.addColorStop(0,'rgba(62,40,96,.72)');gg.addColorStop(.5,'rgba(72,50,110,.34)');gg.addColorStop(1,'rgba(72,50,110,0)');c.fillStyle=gg;c.fillRect(-aw*2,-aw*2,aw*4,aw*4);c.restore();
   // yansıma
   c.restore();c.save();const T=new DOMMatrixS(cam);c.globalAlpha=.16;c.translate(0,2*T.y(ay+4));c.scale(1,-1);c.drawImage(mk,0,0)}
  c.restore();c.drawImage(mk,0,0)}
 if(o.onde){c.save();kur();o.onde();c.restore()}
 // ışık huzmesi + toz
 const hz=o.huzme??1;if(hz>0){c.save();c.globalCompositeOperation='soft-light';c.filter='blur(34px)';for(let i=0;i<3;i++){const x0=120+i*330+noise(R.t*.12,i)*40-(cam.x*z*.25),g3=c.createLinearGradient(x0,0,x0+520,1500);g3.addColorStop(0,`rgba(255,246,222,${.95*hz})`);g3.addColorStop(1,'rgba(255,246,222,0)');c.fillStyle=g3;c.beginPath();c.moveTo(x0-60,-20);c.lineTo(x0+110+i*30,-20);c.lineTo(x0+820,1700);c.lineTo(x0+360,1700);c.fill()}c.restore();
  c.save();c.globalCompositeOperation='screen';for(let i=0;i<46;i++){const dp=.4+hash(i)*1.2,x=((hash(i+3)*1300+R.t*(8+hash(i)*14)-cam.x*z*.4*dp)%1240+1240)%1240-80,y=((hash(i+8)*2100+R.t*(12+hash(i+1)*16)-cam.y*z*.3*dp)%2000+2000)%2000-40;c.fillStyle=`rgba(255,248,230,${(.16+.3*hash(i+5))*hz*(.6+.4*Math.sin(R.t*1.5+i))})`;c.beginPath();c.arc(x,y,1.4+dp*2.1,0,7);c.fill()}c.restore()}
};
class DOMMatrixS{constructor(c){this.c=c}y(v){return H/2+(v-this.c.y)*this.c.z}}
// ── son katman: renk, parlama, vinyet, gren
let GR;const gren=()=>{if(GR)return GR;GR=[];for(let k=0;k<5;k++){const g=createCanvas(540,960),x=g.getContext('2d'),d=x.createImageData(540,960);for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()+Math.random()+Math.random()-1.5)*70;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);GR.push(g)}return GR};
export const son=(kn,o={})=>{const c=R.ctx;const s=createCanvas(270,480),y=s.getContext('2d');y.drawImage(kn,0,0,270,480);y.globalCompositeOperation='multiply';y.drawImage(s,0,0);
 c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=o.kontrast??.55;c.drawImage(kn,0,0);c.restore();c.save();c.globalCompositeOperation='screen';c.globalAlpha=(o.parla??.2);c.filter='blur(26px)';c.drawImage(s,0,0,W,H);c.restore();
 if(o.ton){c.save();c.globalCompositeOperation=o.tonOp||'multiply';c.fillStyle=o.ton;c.fillRect(0,0,W,H);c.restore()}
 c.save();c.globalCompositeOperation='multiply';const g=c.createRadialGradient(W/2,H*.47,H*.24,W/2,H*.5,H*.66);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,`rgba(${o.vin||'142,120,160'},1)`);c.globalAlpha=o.vinA??.85;c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
 c.save();c.globalCompositeOperation='overlay';c.globalAlpha=o.gren??.13;c.drawImage(gren()[Math.floor(R.t*15)%5],0,0,W,H);c.restore()};
export const altyazi=(m,a=1)=>{const c=R.ctx;c.save();c.globalAlpha=a;c.font=`700 62px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const L=m.split('|');L.forEach((l,i)=>{const y=1430+(i-(L.length-1)/2)*70;c.strokeStyle='rgba(28,18,40,.92)';c.lineWidth=13;c.strokeText(l,W/2,y);c.fillStyle='#fffaf0';c.fillText(l,W/2,y)});c.restore()};
