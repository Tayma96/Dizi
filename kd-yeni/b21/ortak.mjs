// B21 ortak: replik/dudak, kamera, sahne çatısı
import {R,W,H,FPS,K,clamp,lerp,ss,noise,hash,katman,ile,createCanvas,isin,boya,kutu} from '../motor.mjs';import {altyazi,son} from '../mekan.mjs';import {kam} from './perspektif.mjs';import fs from 'fs';
const oku=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url)));export const RP=oku('./replik.json');const ZRF=oku('./ses/zarf.json'),KEL=oku('./ses/kelimeler.json');
const HV={a:'A',ı:'E',e:'E',i:'I',o:'O',ö:'O',u:'U',ü:'U',m:'M',b:'M',p:'M',f:'F',v:'F'};const AC={X:0,M:0,F:.15,L:.35,E:.6,A:1,I:.4,O:.75,U:.45};
const VIS={};for(const a in KEL){const L=[];for(const [w,b,e]of KEL[a]){const h=[...w.toLocaleLowerCase('tr')].filter(c=>/\p{L}/u.test(c)),ag=h.map(c=>'aıeiouöü'.includes(c)?2.2:1),T=ag.reduce((x,y)=>x+y,0);let q=0;h.forEach((c,i)=>{L.push([b+(e-b)*q/T,HV[c]||'L']);q+=ag[i]})}VIS[a]=L}
export const zarf=(a,t)=>{const z=ZRF[a],i=t*50;if(!z||i<0||i>=z.length-1)return 0;const k=Math.floor(i);return z[k]+(z[k+1]-z[k])*(i-k)};
const bul=(kim,u)=>RP.replik.find(r=>r[3]==R.cek&&r[5]==kim&&u>=r[4]-.03&&u<=r[4]+r[2]-r[1]+.05);
// rig'e (Türkçe vizem) konuşma: poz alanı olarak döner
export const sozlu=(kim,p,u)=>{const r=bul(kim,u);if(!r)return p;const t=r[1]+u-r[4],e=zarf(r[0],t+.02);let v='X';if(e>.05)for(const q of VIS[r[0]]){if(q[0]<=t+.03)v=q[1];else break}return {...p,agizAmp:.55+.75*Math.min(1,e*1.15),speech:{cues:[{t:0,v}],from:0,t:.05}}};
// canavarın dikey ağzı: 0..1 açıklık
export const agizli=(kim,u)=>{let o=0;for(let k=-2;k<=2;k++){const x=u+k*.02,r=bul(kim,x);if(!r)continue;const t=r[1]+x-r[4],e=zarf(r[0],t+.02);let v='X';for(const q of VIS[r[0]]){if(q[0]<=t)v=q[1];else break}o+=AC[v]*(.2+.9*e)*ss(.03,.15,e)}return o/5};
export const CEKIM=[];let top=0;export const cek=(ad,f)=>{const d=RP.sure[ad];CEKIM.push({ad,b:top,d,f});top+=d};export const sure=()=>top;
// el kamerası: 2B küçük salınım (statik kabuk önbellekte kalsın diye)
export const elde=(c,u,s=0,g=1)=>{const k=1.012+.004*g;c.translate(W/2+noise(u*.6,s)*7*g,H/2+noise(u*.5,s+4)*8*g);c.rotate(noise(u*.35,s+9)*.0035*g);c.scale(k,k);c.translate(-W/2,-H/2)};
export const kamK=(u,ks,ek={})=>kam({...K(u,ks),...ek});
const ON=new Map();export const onbellek=(ad,f)=>{let k=ON.get(ad);if(!k){k=katman();f(k[1]);ON.set(ad,k);if(ON.size>6)ON.delete(ON.keys().next().value)}return k[0]};
const VN=(()=>{const [k,c]=katman(270,480);const g=c.createRadialGradient(135,225,120,135,235,330);g.addColorStop(0,'rgba(4,8,16,0)');g.addColorStop(1,'rgba(4,8,16,.62)');c.fillStyle=g;c.fillRect(0,0,270,480);return k})();
const GR=[0,1,2,3].map(n=>{const k=createCanvas(360,640),c=k.getContext('2d'),d=c.createImageData(360,640);for(let i=0;i<360*640;i++){const v=128+(hash(i*1.7+n*991)-.5)*46;d.data.set([v,v,v,255],i*4)}c.putImageData(d,0,0);return k});
export const bitir=(c,k,o={})=>{ // parlama + vinyet + gren
 const s=createCanvas(216,384),y=s.getContext('2d');y.drawImage(k,0,0,216,384);y.globalCompositeOperation='multiply';y.drawImage(s,0,0);y.drawImage(s,0,0);const z=createCanvas(216,384),q=z.getContext('2d');q.filter='blur(6px)';q.drawImage(s,0,0);
 c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='screen';c.globalAlpha=o.parla??.55;c.imageSmoothingQuality='high';c.drawImage(z,0,0,W,H);c.globalCompositeOperation='source-over';c.globalAlpha=o.vin??1;c.drawImage(VN,0,0,W,H);c.globalCompositeOperation='overlay';c.globalAlpha=o.gren??.11;c.drawImage(GR[Math.floor(R.t*15)%4],0,0,W,H);c.restore()};
export const kare=t=>{const s=CEKIM.find(s=>t<s.b+s.d-1e-6)||CEKIM[CEKIM.length-1],u=t-s.b;R.t=t;R.cek=s.ad;const [k,c]=katman();ile(c,()=>{c.fillStyle='#05070c';c.fillRect(0,0,W,H);s.f(c,u,s.d,k);if(!s.ham)bitir(c,k,s.f.son||{});const r=RP.replik.find(r=>r[3]==s.ad&&u>=r[4]-.05&&u<=r[4]+r[2]-r[1]+.22);if(r&&r[6]){const x=u-r[4]+.05;c.save();c.translate(0,90);altyazi(r[6],Math.min(1,x*9,(r[4]+r[2]-r[1]+.22-u)*7));c.restore()}});return k};
