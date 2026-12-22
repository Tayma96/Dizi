// KIRMIZI DÜĞME · "Verir. Alır." · 1 dakika · çekim listesi
import {R,W,H,FPS,K,pozlar,part,cizgi,boya,blob,elips,kutu,serit,egri,egri3,grup,isin,katman,ile,Path2D,createCanvas,lerp,clamp,ss,noise,hash,isikla,yay,FONT,FONT2} from './motor.mjs';
import {ciz,KAR,duruş} from './karakter.mjs';import {el} from './el.mjs';import {bas,NOTR} from './yuz.mjs';
import {sahne,son,tabela,dugme,bolme,altyazi,duvar,hucre} from './mekan.mjs';
import {cay,megafon,sise,telefon,aramaEkrani,anneBas} from './esya.mjs';
import fs from 'fs';
const oku=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url)));
// replik.json: [ses, baş, son, çekim, çekimdeki an, konuşan, altyazı, miks] — ses.py de aynı dosyayı okur
export const RP=oku('./replik.json');const ZRF=oku('./ses/zarf.json'),KEL=oku('./ses/kelimeler.json');
const VZ={X:[0,1,0],M:[0,1,0],F:[.12,1,0],L:[.3,1,0],E:[.55,1.12,0],A:[.95,1.05,0],I:[.34,1.25,0],O:[.7,.85,.8],U:[.42,.7,1]};
const HV={a:'A',ı:'E',e:'E',i:'I',o:'O',ö:'O',u:'U',ü:'U',m:'M',b:'M',p:'M',f:'F',v:'F'};
const VIS={};for(const a in KEL){const L=[];for(const [w,b,e] of KEL[a]){const h=[...w.toLocaleLowerCase('tr')].filter(c=>/\p{L}/u.test(c)),ag=h.map(c=>'aıeiouöü'.includes(c)?2.2:1),T=ag.reduce((x,y)=>x+y,0);let q=0;h.forEach((c,i)=>{L.push([b+(e-b)*q/T,HV[c]||'L']);q+=ag[i]})}VIS[a]=L}
const zrf=(a,t)=>{const z=ZRF[a],i=t*50;if(i<0||i>=z.length-1)return 0;const k=Math.floor(i);return z[k]+(z[k+1]-z[k])*(i-k)};
export const dudak=(id,t,g=1)=>{const L=VIS[id];let o=0,w=0,y=0;for(let k=-2;k<=2;k++){const u=t+k*.022;let v='A';for(const e of L){if(e[0]<=u)v=e[1];else break}const z=VZ[v];o+=z[0];w+=z[1];y+=z[2]}const e=zrf(id,t+.02);return {o:clamp(o/5*g*(.15+1.15*e),0,1.25)*ss(.04,.2,e),w:lerp(1,w/5,ss(.05,.3,e)),yuv:y/5*ss(.05,.3,e)}};
// konuşma: çekim zamanı (esnetilmiş) → gerçek an → o an konuşan karakterin ağzı
const ters_=(W,u)=>{for(let i=1;i<W.length;i++)if(u<=W[i][0]||i===W.length-1){const [a,b]=W[i-1],[c,d]=W[i];return b+(d-b)*(u-a)/(c-a)}};
const ileri=(W,t)=>{for(let i=1;i<W.length;i++)if(t<=W[i][1]||i===W.length-1){const [a,b]=W[i-1],[c,d]=W[i];return a+(c-a)*(t-b)/(d-b)}};
const gercek=(ad,u)=>RP.esnet[ad]?ters_(RP.esnet[ad],u):u;
const kon=(kim,p,u,g=1,ek={})=>{const t=gercek(R.cek,u);for(const [id,a,b,s,at,k] of RP.replik)if(s===R.cek&&k===kim&&t>=at-.02&&t<=at+b-a+.04){const d=dudak(id,a+t-at,g);return {...p,agiz:{...(p.agiz||{}),...d,...ek}}}return p};
const kamera=(t,ks,s=0,el=1)=>{const k=K(t,ks);return {x:k[0]+noise(t*.55,s)*6*el/k[2],y:k[1]+noise(t*.5,s+4)*7*el/k[2],z:k[2],r:(k[3]||0)+noise(t*.4,s+9)*.0035*el}};
const sars=(c,t,t0,g=22)=>{const u=t-t0;if(u<0||u>.6)return c;const a=g*Math.pow(1-u/.6,2);return {...c,x:c.x+Math.sin(u*78)*a/c.z,y:c.y+Math.cos(u*64)*a/c.z,r:(c.r||0)+Math.sin(u*55)*a*.0004}};
const P=(ks)=>{const p=pozlar(ks);return t=>K(t,p)};
// renk çekme: kn katmanında y<cizgi üstü renkli, altı gri (kamera uzayı)
const gri=(mk,x,sinir)=>{const [g,y]=katman();y.drawImage(mk,0,0);y.globalCompositeOperation='saturation';y.fillStyle='#808080';y.fillRect(0,0,W,H);y.globalCompositeOperation='soft-light';y.globalAlpha=.35;y.fillStyle='#39405a';y.fillRect(0,0,W,H);y.globalAlpha=1;y.globalCompositeOperation='destination-in';y.drawImage(mk,0,0);
 x.save();x.setTransform(1,0,0,1,0,0);if(sinir!==undefined){x.beginPath();x.moveTo(-10,H+10);for(let i=0;i<=40;i++){const X=i*W/40;x.lineTo(X,sinir+Math.sin(i*.55+R.t*5)*16+noise(i*.7+R.t*2,3)*24)}x.lineTo(W+10,H+10);x.clip()}x.globalCompositeOperation='source-atop';x.drawImage(g,0,0);x.restore()};
const sonra=[];const tut=f=>u=>{const m=R.ctx.getTransform();const fn=()=>{const c=R.ctx;c.save();c.setTransform(m);grup(u.el[0],u.el[1],u.aci,1,1,()=>f(u));c.restore()};sonra.push(fn)};
const bosalt=()=>{while(sonra.length)sonra.shift()()};
const CAYEL=(dol,b=1)=>tut(u=>grup(62,8,-u.aci+(u.egik||0),1.25,1.25,()=>grup(0,52,0,1,1,()=>cay(dol,b))));
const MOR='#cfc3dc',SARI='#eeb23c',TURK='#1fa79c',PEMBE='#f27ea2';
const teyzeOr=(t,hiz=1)=>({elL:[-52+Math.sin(t*9*hiz)*7,-300+Math.cos(t*9*hiz)*5],elR:[52+Math.sin(t*9*hiz+2)*7,-300+Math.cos(t*9*hiz+2)*5],orguHiz:hiz});
const grGolge=(x,y,r)=>[x,y,r];
// büyük yakın pano: tabela + altında düğme ışığı
const pano=(t,ust,yazi,eski,o={})=>{const c=R.ctx,z=1.04+t*.03;c.fillStyle='#e6ddd0';c.fillRect(0,0,W,H);c.save();c.translate(W/2,H/2);c.scale(z,z);c.rotate(noise(t*.5,3)*.006);const s=(o.sars&&t<.5)?Math.sin(t*70)*9*(1-t*2):0;c.translate(-W/2+s,-H/2);
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#f6eee1');g.addColorStop(1,'#bdb0b9');c.fillStyle=g;c.fillRect(-100,-100,W+200,H+200);
 for(const [x,y,w2,h2] of [[-60,300,1200,1290]]){part(kutu(x,y,w2,h2,30),'#ede5d8',{r:26,g:.8})}
 const kirm=o.alindi;if(kirm)isin(540,880,900,'255,50,50',.32*ss(.2,.7,t),'multiply');
 // etiket + kelime
 tabela(540,(o.y||760)-10,ust.length*82,'',ust,{n:ust.length,renk:kirm?'#ff5a5f':'#ffcf6b',t:kirm?t+.1:9,eski:o.eskiUst,dus:26});
 tabela(540,(o.y||760)+300,yazi.length%2?920:800,'',yazi,{n:yazi.length%2?7:6,t:t-.05<0?0:t-.05,eski,dus:34});
 dugme(540,1640,190,{bas:.7,yan:.9});c.restore()};
// ═════════ ÇEKİMLER ═════════
const C=[];const cek=(ad,d,f)=>{const W=RP.esnet[ad];C.push({ad,d:RP.sure[ad]||d,f:W?t=>f(ileri(W,t)):f})};
// A1 · kanca: titreyen tombul parmak, dev düğme
cek('A1',2.5,t=>{const c=R.ctx,bs=t>2.12?1:0,z=K(t,[[0,[1]],[2.1,[1.17],'soft'],[2.2,[1.24],'out'],[2.5,[1.22]]])[0],sh=t>2.12?Math.sin(t*90)*18*(1-clamp((t-2.12)/.38)):0;
 c.save();c.translate(W/2+sh,1100);c.scale(z,z);c.translate(-W/2,-1100);const g=c.createLinearGradient(0,-200,W,H);g.addColorStop(0,'#fbf4e8');g.addColorStop(1,'#b3a5b4');c.fillStyle=g;c.fillRect(-300,-300,W+600,H+600);part(kutu(-80,150,1240,1560,40),'#ede5d8',{r:30,g:.8});
 tabela(540,500,760,'','BAS',{n:5,t:t+.0,eski:'',dus:28});dugme(540,1150,300,{bas:bs,yan:bs?1:.45+.25*Math.sin(t*5)});
 // parmak: yaklaş → tereddüt, geri çekil → bastır
 const d=K(t,[[0,900],[.7,190,'out'],[1.25,120,'soft'],[1.55,250,'io'],[1.9,300,'soft'],[2.12,-14,'in'],[2.5,-14]]),tr=t<2.1?noise(t*13,2)*9:0,a=-2.28+noise(t*2,7)*.02,uz=820,tip=[555-Math.cos(a)*d+tr,1120-Math.sin(a)*d+noise(t*11,5)*8*(t<2.1?1:0)],bl=[tip[0]-Math.cos(a-.045)*uz*.93,tip[1]-Math.sin(a-.045)*uz*.93+30];
 const [k,x]=katman();const m=c.getTransform();x.setTransform(m);ile(x,()=>{part(serit([[bl[0]-Math.cos(a)*-700,bl[1]-Math.sin(a)*-700],[bl[0]+Math.cos(a)*40,bl[1]+Math.sin(a)*40]],[250,176]),KAR.gobek.ten,{r:150,ust:()=>{for(let i=0;i<14;i++){const q=[bl[0]+120+hash(i)*330,bl[1]+60+hash(i+5)*420];cizgi(egri(q,[q[0]+16,q[1]+14],[q[0]+14,q[1]+44],6),'rgba(80,45,40,.6)',6)}}});el(bl[0],bl[1],a,uz,'isaret',KAR.gobek.ten,{kalin:1.28,ayna:1})});
 c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.shadowColor='rgba(60,30,80,.5)';c.shadowBlur=30+d*.12;c.shadowOffsetX=3000+26+d*.2;c.shadowOffsetY=30+d*.26;c.drawImage(k,-3000,0);c.restore();c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(k,0,0);c.restore();
 c.restore();if(bs)isin(540,1150,1500,'255,60,50',.75*(1-clamp((t-2.12)/.36)),'screen');son(R.kn,{});});
const DORT=(t,o={})=>{const r=[];
 if(o.g)r.push({ay:grGolge(o.g(t).x,40,260),ciz:()=>ciz('gobek',o.g,t),isle:o.griG?(mk,x)=>{gri(mk,x)}:null});
 if(o.k)r.push({ay:grGolge(o.k(t).x,30,165),ciz:()=>ciz('kurye',o.k,t)});
 if(o.z)r.push({ay:grGolge(o.z(t).x,40,125),ciz:()=>ciz('kiz',o.z,t)});
 if(o.y)r.push({ay:grGolge(o.y(t).x,40,215),ciz:()=>ciz('teyze',o.y,t)});return r};
// A2 · geniş: klank. bölme açılır, çay
const G2=P([[0,{x:-400,y:40,yaw:-.5,govYaw:-.4,elL:[-235,-385],hL:{p:'isaret'},goz:{x:-.6,y:.2,o:1.1},lean:-.06}],[.12,{sq:.5,elL:[-150,-520],lean:.07,yaw:-.2,goz:{o:1.35},kasL:[1,.2],kasR:[1,.2],hL:{p:'acik'}},'snap'],[.5,{sq:-.05}],[1.0,{sq:0,yaw:-.6,pitch:.35,goz:{x:-.8,y:.7,o:1.2}},'io'],[1.6,{lean:-.09,elL:[-250,-300],hL:{p:'tutku'},agiz:{o:.35,s:.8,w:1.1},kasL:[.9,.1]},'io'],[2.2,{elL:[-270,-270]}]]);
const K2=P([[0,{x:30,y:30,yaw:-.1,goz:{x:-.5}}],[.12,{sq:.35,lean:.05,elL:[-240,-560],elR:[240,-560],hL:{p:'acik'},hR:{p:'acik'},kasL:[1,0],kasR:[1,0],goz:{o:1.3,x:-.7},yaw:-.4},'snap'],[.8,{sq:0,elL:[-246,-420],elR:[246,-420],hL:{p:'rahat'},hR:{p:'rahat'},lean:-.03,yaw:-.6,pitch:.15},'io']]);
const Z2=P([[0,{x:360,y:40,goz:{x:-.6}}],[.14,{sq:.4,lean:.06,elL:[-80,-640],elR:[70,-640],hL:{p:'yumruk'},hR:{p:'yumruk'},kasL:[1,.3],kasR:[1,.3],goz:{o:1.3},yaw:-.3},'snap'],[1,{sq:0,lean:-.04,yaw:-.6,goz:{x:-.8,y:.3}},'io']]);
const T2=t=>({x:650,y:40,yaw:-.25,goz:{y:.6},agiz:{s:.35},...teyzeOr(t),orgu:[[MOR,215]]});
cek('A2',2.6,t=>{const ac=K(t,[[.35,0],[.95,1,'out']]),kay=K(t,[[.8,0],[1.5,1,'back']]);let cm=sars(kamera(t,[[0,[20,-900,.6]],[2.6,[-10,-860,.665],'soft']],1),t,.02,34);
 sahne(cm,{huzme:1,duvarda:()=>{const {x,y}=hucre(-2,0);dugme(x,y,54,{bas:1,yan:1});bolme(x,y+118,150,96,ac,()=>grup(x,y+160+(1-kay)*70,0,.62,.62,()=>cay(1,0)));isin(x,y,260,'255,40,50',.5*(1-ss(0,1.4,t)))},
  onde:()=>{const {x,y}=hucre(-2,0);if(kay>.05)grup(x,y+164+(1-kay)*20,0,.62+.12*kay,.62+.12*kay,()=>cay(1,kay))},kar:DORT(t,{g:u=>kon('gobek',G2(u),u,1.15),k:K2,z:Z2,y:T2})});son(R.kn)});
// A3 · çay keyfi, renk aşağıdan yukarı çekilir
const G3=P([[0,{x:0,y:40,yaw:.2,elR:[120,-520],elL:[-262,-240],hR:{p:'tut',a:-.2},goz:{x:.4,y:.6,o:1},agiz:{s:.9,w:1.15,o:.3},kasL:[.7,.1],kasR:[.7,.1]}],[.55,{pitch:.18,basDy:10,elR:[105,-585],goz:{o:0},agiz:{o:0,s:.8},lean:.02},'io'],[1.05,{sq:-.12,basDy:-10,pitch:-.15,kasL:[1,.15],kasR:[1,.15]},'soft'],[1.4,{sq:0,pitch:.05,elR:[62,-618],basX:4,agiz:{o:.14,w:.5,yuv:1}},'io'],[2.15,{pitch:-.22,elR:[58,-640],kasL:[1.1,.2],kasR:[1.1,.2]},'soft'],[2.6,{pitch:-.05,elR:[150,-505],agiz:{o:.6,s:.7,yuv:0,w:1.15},goz:{o:.12},sq:.14,yaw:0},'io'],[3.6,{agiz:{o:.25,s:1},goz:{o:.55,x:.1,y:0},sq:0,yaw:.08},'soft']]);
cek('A3',3.6,t=>{const cm=kamera(t,[[0,[10,-690,1.5]],[3.6,[0,-660,1.72],'soft']],2);const sy=K(t,[[1.45,H+160],[3.1,-160,'soft']]);
 sahne(cm,{bulanik:10,kar:[{ay:false,ciz:()=>{const f=u=>({...kon('gobek',G3(u),u,1.1),esR:{on:u===t?CAYEL(K(t,[[1.5,1],[2.4,.62]]),1):null}});ciz('gobek',f,t)},isle:(mk,x)=>{if(sy<H+100)gri(mk,x,sy)}}]});ile(R.ctx,bosalt);
 if(sy>-80&&sy<H)for(let i=0;i<34;i++){const a=(t*1.1+hash(i))%1,X=120+hash(i+4)*840;boya(elips(X+noise(t*2,i)*30,sy+20+a*230,3+hash(i+2)*6),['#eeb23c','#f0b592','#79b7c9'][i%3],.85*(1-a))}
 son(R.kn)});
// omuz üstü: göbeklinin (artık gri) ensesi, önde ve bulanık
const omuz=t=>{const [k,x]=katman();ile(x,()=>grup(70+noise(t*.6,2)*8,1500+Math.sin(t*2)*5,-.06,2.5,2.5,()=>{part(blob([[-260,420],[-250,150],[-120,70],[120,70],[250,150],[290,420]]),'#b9bac3',{r:90});part(blob([[0,-150],[90,-126],[128,-30],[112,70],[0,120],[-112,70],[-128,-30],[-90,-126]]),'#c4c4cb',{r:80,dus:12});part(blob([[-126,-20],[-60,16],[60,16],[126,-20],[116,66],[0,88],[-116,66]]),'#55555f',{r:30})}));const c=R.ctx;c.save();c.filter='blur(15px)';c.drawImage(k,0,0);c.restore()};
// A4 · iki tanık
const K4=P([[0,{x:-150,y:30,yaw:-.35,goz:{x:-.7,y:.1,o:1.05},agiz:{o:0}}],[.35,{kasL:[1,.1],kasR:[.2,-.1],goz:{o:1.3}},'out'],[1.0,{agiz:{o:.16,w:.8,yuv:.3},basDy:8,pitch:.06},'io'],[1.9,{agiz:{o:.22},lean:.03}]]);
const Z4=P([[0,{x:215,y:60,yaw:-.45,goz:{x:-.75,o:1.05},agiz:{w:.8}}],[.5,{goz:{o:1.32,kucuk:.8},kasL:[1.1,.35],kasR:[1.1,.35]},'out'],[.75,{elL:[-90,-560],hL:{p:'yumruk'}},'io'],[1.2,{elL:[-352,-650],hL:{p:'isaret',a:0},lean:-.05,agiz:{o:.3,yuv:.7}},'out'],[1.9,{elL:[-356,-656]}]]);
cek('A4',1.9,t=>{sahne(kamera(t,[[0,[20,-740,1.32]],[1.9,[20,-760,1.42],'soft']],3),{bulanik:9,kar:[{ay:false,ciz:()=>ciz('kurye',K4,t)},{ay:false,ciz:()=>ciz('kiz',u=>kon('kiz',Z4(u),u,1.1),t)}]});omuz(t);son(R.kn)});
// A5 · eline bakar: gri
const G5=P([[0,{x:0,y:40,elR:[170,-470],hR:{p:'tut',a:-.2},yaw:.35,goz:{x:.8,o:.7},agiz:{s:.7}}],[.45,{kasL:[.8,-.1],kasR:[.2,.1],goz:{o:1},agiz:{s:0}},'io'],[.75,{yaw:-.5,pitch:.1,goz:{x:-.8,y:.4}},'io'],[1.05,{dL:-1,elL:[-335,-640],hL:{p:'acik',mutlak:1,a:-1.35}},'out'],[1.35,{goz:{o:1.45,kucuk:.62,x:-.6,y:.1},kasL:[1.4,.4],kasR:[1.4,.4],sq:-.18,agiz:{o:0,w:.6}},'snap'],[1.6,{sq:.05,agiz:{o:.95,w:.9,yuv:.5},basDy:-14},'snap'],[2.1,{sq:0,agiz:{o:.85}}]]);
cek('A5',2.1,t=>{sahne(sars(kamera(t,[[0,[10,-690,1.7]],[1.3,[-20,-690,1.74]],[1.5,[-60,-715,1.95,.05],'snap'],[2.1,[-60,-717,2.0,.055]]],4),t,1.38,16),{bulanik:10,kar:[{ay:false,ciz:()=>ciz('gobek',u=>({...kon('gobek',G5(u),u,1.25),esR:{on:u===t?CAYEL(.6,.6):null}}),t),isle:(mk,x)=>gri(mk,x)}]});ile(R.ctx,bosalt);son(R.kn)});
cek('A6',1.75,t=>pano2(t,'ÇAY','RENK'));
const pano2=(t,ver,al,o={})=>{const b=o.b||.72;if(t<b)pano(t+(o.a??1),'VERİLDİ',ver,'',{});else pano(t-b,'ALINDI',al,ver,{alindi:1,eskiUst:'VERİLDİ',sars:1});son(R.kn,{ton:t<b?null:`rgba(255,${Math.round(255-70*ss(b,b+.4,t))},${Math.round(255-70*ss(b,b+.4,t))},1)`})};
// BAŞLIK
cek('BASLIK',1.5,t=>{const c=R.ctx;c.fillStyle='#1c1826';c.fillRect(0,0,W,H);isin(540,980,900,'190,20,40',.55);const z=1+t*.035;c.save();c.translate(540,900);c.scale(z,z);c.translate(-540,-900);tabela(540,590,900,'','KIRMIZI',{n:7,t:t*1.25+.12,eski:'',renk:'#ff4a52'});tabela(540,905,680,'','DÜĞME',{n:5,t:t*1.25,eski:''});dugme(540,1270,122,{yan:.5+.5*Math.sin(t*8),bas:t>1.32?1:0});c.restore();son(R.kn,{vin:'60,40,80'})});
// B1 · "Telefonum yok"
const Z6=P([[0,{x:0,y:50,yaw:.25,pitch:.3,goz:{x:.3,y:.7},elL:[-70,-400],elR:[70,-400],hL:{p:'tutku'},hR:{p:'tutku'},lean:.02,kasL:[.3,.2],kasR:[.3,.2]}],[.35,{elL:[-95,-420],elR:[95,-385]},'io'],[.65,{elL:[-70,-380],elR:[60,-430]},'io'],[1.0,{yaw:-.2,elL:[-150,-440],elR:[100,-400],goz:{x:-.4}},'io'],[1.4,{yaw:0,pitch:0,goz:{x:0,y:0,o:1.25},kasL:[1,.35],kasR:[1,.35],elL:[-115,-560],elR:[115,-560],hL:{p:'acik'},hR:{p:'acik'},lean:-.02},'out'],[2.2,{yaw:.35,goz:{x:.6,y:0},elL:[-105,-545],elR:[105,-545]},'io'],[2.95,{yaw:.4,elL:[-60,-590],elR:[60,-590],hL:{p:'yumruk'},hR:{p:'yumruk'},kasL:[1.1,.5],kasR:[1.1,.5]},'io']]);
cek('B1',3.0,t=>{sahne(kamera(t,[[0,[40,-640,1.6]],[1.3,[40,-655,1.66],'soft'],[1.62,[20,-740,2.02],'io'],[3,[12,-752,2.16],'soft']],5),{bulanik:9,kar:[{ay:[330,-10,200],ciz:()=>{R.ctx.save();ciz('teyze',u=>({x:330,y:-60,s:.72,yaw:-.3,goz:{y:.6},agiz:{s:.5},...teyzeOr(u),orgu:[[SARI,62],[MOR,190]]}),t);R.ctx.restore()},isle:(mk,x)=>{const [b,y]=katman();y.filter='blur(5px)';y.drawImage(mk,0,0);x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.drawImage(b,0,0);x.restore()}},{ay:false,ciz:()=>ciz('kiz',u=>{return kon('kiz',Z6(u),u,1.1,{s:-.35})},t)}]});son(R.kn);});
// B2 · Kurye tavana bağırır, sonra düğmeye yumruk
const K7=P([[0,{x:0,y:30,yaw:.1,pitch:-.1,elL:[-190,-700],elR:[190,-700],hL:{p:'acik'},hR:{p:'acik'},kasL:[-.6,-.25],kasR:[-.6,-.25],lean:0,dL:1,dR:-1}],[.22,{pitch:-.55,elL:[-128,-912],elR:[128,-912],hL:{p:'tutku',mutlak:1,a:-1.15},hR:{p:'tutku',mutlak:1,a:-1.99},goz:{y:-.7,o:1.1},sq:-.15,lean:-.03,dL:-1,dR:1},'out'],[1.0,{pitch:-.7,sq:.05,yaw:-.12,elL:[-132,-918],elR:[126,-910]},'soft'],[1.2,{yaw:.2,pitch:-.6}],[1.9,{yaw:.25,lean:.02},'soft'],[2.35,{dL:1,dR:-1,pitch:0,yaw:.15,elL:[-240,-500],elR:[230,-620],goz:{y:0,o:.85},kasL:[-1.1,-.4],kasR:[-1.1,-.4],hL:{p:'yumruk',mutlak:0,a:0},hR:{p:'yumruk',mutlak:0,a:0},lean:-.02,agiz:{s:-.8,w:1.1}},'io'],[2.62,{elR:[300,-900],lean:-.1,sq:-.15,yaw:.4},'out']]);
cek('B2',2.8,t=>{const cm=kamera(t,[[0,[0,-860,1.4,-.03]],[.3,[0,-905,1.72,-.03],'out'],[2.1,[0,-915,1.95,.05],'soft'],[2.5,[30,-840,1.42],'io'],[2.8,[30,-840,1.44]]],6);sahne(cm,{bulanik:9,huzme:1.3,kar:[{ay:false,ciz:()=>ciz('kurye',u=>{return kon('kurye',K7(u),u,1.5,{s:-.35})},t)}]});son(R.kn);});
// B2T · teyze örgüden başını kaldırmadan uyarır; "sesin gider"de gözlüğün üstünden bakar
const T2T=P([[0,{x:0,y:40,yaw:-.12,pitch:.3,goz:{y:.8,o:.7},agiz:{s:.4}}],[1.35,{},'io'],[1.6,{pitch:.12,goz:{y:-.15,x:.25,o:.95},kasL:[.7,0],kasR:[.7,0]},'io'],[2.3,{agiz:{s:.9,w:1.2},goz:{o:.75}},'io'],[2.75,{pitch:.22,goz:{y:.6}},'io']]);
cek('B2T',2.75,t=>{sahne(kamera(t,[[0,[0,-455,1.75]],[1.5,[0,-465,1.85],'soft'],[2.75,[0,-520,2.25],'io']],22),{bulanik:10,kar:[{ay:[0,40,215],ciz:()=>ciz('teyze',u=>{const p=kon('teyze',T2T(u),u,1.05,{s:.5});return {...p,...teyzeOr(u<1.45||u>2.4?u:1.45,.9),orgu:[[SARI,70],[MOR,130]]}},t)}]});son(R.kn)});
cek('B2C',.5,t0=>{const t=t0+2.3;sahne(kamera(t,[[2.3,[30,-840,1.42]],[2.8,[40,-850,1.5]]],6),{bulanik:9,huzme:1.3,kar:[{ay:false,ciz:()=>ciz('kurye',K7,t)}]});son(R.kn)});
cek('B3',.75,t=>{const c=R.ctx,v=t>.13,z=v?1.12-.06*ss(.13,.5,t):1,s=v?Math.sin(t*85)*30*(1-clamp((t-.13)/.5)):0;c.save();c.translate(540+s,960+s*.6);c.scale(z,z);c.translate(-540,-960);const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fbf4e8');g.addColorStop(1,'#b3a5b4');c.fillStyle=g;c.fillRect(-300,-300,W+600,H+600);part(kutu(-80,120,1240,1660,40),'#ede5d8',{r:30,g:.8});tabela(540,470,760,'','BAS',{n:5,dus:28});dugme(540,1080,290,{bas:v?1.4:0,yan:v?1:.5});
 const d=K(t,[[0,900],[.13,0,'in'],[.4,14,'out'],[.75,60,'io']]),a=Math.PI+.35,bx=560+Math.cos(a+3.1416)*(d+330),by=1060+Math.sin(a+3.1416)*(d+330);
 part(serit([[bx+900,by+420],[bx+30,by+12]],[330,215]),TURK,{r:180,dus:50,ust:()=>{for(let i=0;i<4;i++)cizgi(egri([bx+200+i*190,by-190+i*70],[bx+130+i*190,by+110+i*80],[bx+90+i*190,by+400+i*80],12),'rgba(8,50,62,.5)',22)}});el(bx,by,a,620,'yumruk',KAR.kurye.ten,{kalin:1.25,dus:0,ayna:1});part(serit([[bx+70,by-170],[bx-12,by+190]],[52,52]),'#14303d',{r:46,dus:20});
 c.restore();if(v)isin(540,1080,1500,'255,70,50',.8*(1-clamp((t-.13)/.4)));son(R.kn)});
cek('B4',.95,t=>{pano(t+.12,'VERİLDİ','MEGAFON','',{});son(R.kn)});
// B5 · megafon: ses yok, ağız yok
const K8=P([[0,{x:0,y:30,yaw:.15,elR:[185,-640],hR:{p:'kavra',a:-.3},goz:{x:.5,y:.5},kasL:[.6,-.1],kasR:[-.2,-.1],ko:0,ma:0}],[.4,{goz:{x:0,y:0},kasL:[-.8,-.35],kasR:[-.8,-.35],sq:-.2,basDy:-10,ma:.35},'io'],[.75,{elR:[92,-868],yaw:.3,pitch:-.08,sq:.12,lean:.05,goz:{o:.6},ma:1},'out'],[1.75,{lean:.08,pitch:-.16,goz:{o:.35},kasL:[-1.1,-.4],kasR:[-1.1,-.4]},'soft'],[2.15,{goz:{o:1.1,x:.5,y:.4},kasL:[.9,.1],kasR:[-.2,-.1],lean:0},'io'],[2.55,{elR:[210,-560],yaw:0,pitch:0,ma:0,goz:{x:.4,y:.6}},'io'],[2.95,{goz:{x:0,y:.1,o:1.15}},'io'],[3.15,{elL:[-52,-862],hL:{p:'yalvar',a:.1}},'out'],[3.4,{goz:{o:1.55,kucuk:.55},kasL:[1.6,.5],kasR:[1.6,.5],basDy:-12,sq:-.15},'snap'],[3.7,{elL:[38,-866],yaw:.12},'io'],[4.0,{elL:[-46,-858],yaw:-.12},'io'],[4.3,{elL:[30,-864]},'io']]);
cek('B5',4.2,t=>{const tit=(t>.95&&t<1.95)?noise(t*28,1)*.03:(t>3.35?noise(t*22,2)*.025:0);const cm=kamera(t,[[0,[40,-850,1.62]],[.75,[40,-900,1.86,.02],'io'],[1.9,[50,-915,2.02,.04],'soft'],[2.7,[10,-930,2.15,0],'io'],[3.35,[0,-935,2.25,0],'soft'],[3.55,[0,-940,2.75,-.05],'snap'],[4.2,[0,-942,2.9,-.06],'soft']],7);
 sahne(cm,{bulanik:10,kar:[{ay:false,ciz:()=>ciz('kurye',u=>{const p=K8(u);return {...p,agizsiz:u>1.2?1:0,roll:tit,esR:{on:v=>grup(v.el[0]-14,v.el[1]-64,lerp(.5,-.18,p.ma),.98,.98,()=>grup(-30,0,0,1,1,megafon))},agiz:{o:0,s:-.3}}},t)}]});
 // sessiz bağırış: megafondan çıkan ve hemen sönen halkalar yok — yalnız toz
 son(R.kn,{vinA:.85+.1*ss(2.4,3.4,t)})});
cek('B6',.85,t=>{pano(t<.06?0:t-.06,'ALINDI','AĞIZ','MEGAFON',{alindi:1,eskiUst:'VERİLDİ',sars:1});son(R.kn,{ton:'rgb(255,200,200)'})});
// B7 · göbekli çayı püskürtür, kız ağzını kapatır
const G8=P([[0,{x:-190,y:40,yaw:.3,elR:[46,-628],hR:{p:'tut',a:-.2},goz:{x:.8,o:.8},agiz:{o:.1,w:.5,yuv:1}}],[.35,{goz:{o:1.5,kucuk:.6},kasL:[1.4,.4],kasR:[1.4,.4],sq:-.15},'snap'],[.55,{elR:[120,-540],basX:-16,pitch:-.12,sq:-.25},'io'],[.66,{basX:44,pitch:.12,sq:.3,lean:.09,agiz:{o:.35,yuv:1,w:.6}},'snap'],[1.2,{basX:20,sq:0},'soft'],[1.75,{lean:.02,basX:0,agiz:{o:.5,yuv:.2,w:1}},'soft']]);
const Z8=P([[0,{x:235,y:70,yaw:.4,goz:{x:.7,o:1.1}}],[.3,{goz:{o:1.4,kucuk:.7},kasL:[1.3,.5],kasR:[1.3,.5],elL:[-34,-738],elR:[36,-732],hL:{p:'yalvar',a:.1},hR:{p:'yalvar',a:.1},lean:-.05,sq:-.1},'snap'],[.72,{yaw:-.3,lean:.09,goz:{o:.1}},'snap'],[1.3,{yaw:.3,goz:{o:1.35,x:.6},lean:0},'io']]);
cek('B7',1.75,t=>{sahne(kamera(t,[[0,[15,-690,1.46]],[1.75,[15,-695,1.54],'soft']],8),{bulanik:9,kar:[{ay:false,ciz:()=>ciz('kiz',Z8,t)},{ay:false,ciz:()=>ciz('gobek',u=>({...kon('gobek',G8(u),u,1.2,{s:.9}),esR:{on:u===t?CAYEL(.45,.5):null}}),t),isle:(mk,x)=>gri(mk,x)}],
  onde:()=>{for(let i=0;i<130;i++){const t0=.64+hash(i)*.22,a=t-t0;if(a<0||a>.9)continue;const v=560+hash(i+3)*620,th=-.05+(hash(i+9)-.5)*.75,x=-110+Math.cos(th)*v*a*(1-a*.35),y=-648+Math.sin(th)*v*a+900*a*a;boya(elips(x,y,(5+hash(i+1)*13)*(1-a*.5),(4+hash(i+1)*9)*(1-a*.5)),i%3?'#d9601c':'#f39a4a',.9)}}});ile(R.ctx,bosalt);son(R.kn)});
// C1 · bölmede çalan telefon
const LOS={ton:'rgb(196,190,226)',vinA:1,parla:.3};
cek('C1',1.9,t=>{const c=R.ctx,z=1+t*.05,tr=(t%1.0)<.62?Math.sin(t*150)*5:0;c.save();c.translate(540,960);c.scale(z,z);c.translate(-540,-960);const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#d8cdd2');g.addColorStop(1,'#8f8299');c.fillStyle=g;c.fillRect(-100,-100,W+200,H+200);part(kutu(-80,90,1240,1700,40),'#ddd4cd',{r:30,g:1});tabela(540,300,620,'','BAS',{n:5,dus:24});
 bolme(540,890,560,820,1,()=>{isin(540,890,560,'255,120,180',.9);grup(540+tr,900,.04+tr*.002,1,1,()=>telefon(330,650,aramaEkrani))});c.save();c.globalCompositeOperation='screen';c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.moveTo(300,480);c.lineTo(470,480);c.lineTo(300,1100);c.fill();c.restore();dugme(540,1510,130,{yan:.5+.5*Math.sin(t*6.28)});c.restore();isin(540,900,800,'255,110,170',.3);son(R.kn,LOS)});
// C2 · kızın yüzü, telefon ışığı; kurye engeller
const yas=(t,t0,yan)=>{};
const Z9=P([[0,{x:60,y:60,yaw:.5,goz:{x:.5,o:1.1},kasL:[.8,.5],kasR:[.8,.5],agiz:{w:.8}}],[.6,{goz:{o:1.35,x:.55,y:.05},agiz:{o:.22,w:.7,s:-.2}},'out'],[1.15,{yas:0}],[1.4,{yas:.3,agiz:{o:.06,s:-.6,w:1.05},kasL:[1.1,.75],kasR:[1.1,.75],basDy:6},'io'],[1.9,{goz:{y:.45,o:.9},yaw:.35},'io'],[2.5,{yas:1,goz:{y:0,x:.6,o:1.2},yaw:.55,lean:.05,elR:[190,-640],dR:1,hR:{p:'yalvar'}},'io']]);
const K9=P([[0,{x:-190,y:0,yaw:.45,goz:{x:.6,o:1.2},kasL:[1,.5],kasR:[1,.5]}],[.8,{yaw:.15},'io'],[1.05,{yaw:.65},'io'],[1.3,{yaw:.2},'io'],[1.55,{yaw:.65},'io'],[1.8,{yaw:.3},'io'],[2.5,{yaw:.5}]]);
cek('C2',2.7,t=>{const nb=.75+.25*Math.sin(t*6.28);sahne(kamera(t,[[0,[30,-810,1.72]],[2.7,[50,-815,1.95],'soft']],9),{bulanik:12,huzme:.5,kar:[{ay:false,ciz:()=>isikla({ga:.62},()=>ciz('kurye',K9,t))},{ay:false,ciz:()=>isikla({sek:'255,120,190',sa:.75*nb,sekYon:[1,.05],ga:.6},()=>{ciz('kiz',u=>({...kon('kiz',Z9(u),u,.95,{s:-.4}),goz:{...Z9(u).goz,yansi:(c,ir)=>{c.fillStyle='#ff9ccb';c.save();c.rotate(.05);c.fillRect(-ir*.1,-ir*.62,ir*.42,ir*.78);c.restore();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(-ir*.4,-ir*.36,ir*.2,0,7);c.fill()}}}),t);
   })}],onde:()=>{ // kuryenin eli omuzda
   const a=ss(.5,.85,t);if(a>0)grup(60-128,60-668+(1-a)*-60,0,1,1,()=>{R.ctx.globalAlpha=a;el(-58,-34,.42,100,'tutku',KAR.kurye.ten,{kalin:1.05,dus:0});part(serit([[-210,-130],[-62,-36]],[60,48]),TURK,{r:40});part(serit([[-78,-78],[-44,-2]],[13,13]),'#14303d',{r:10})})}});
 // gözyaşı
 const g=t-1.35;if(g>0){const p=[640-(.0),0];}son(R.kn,LOS)});
// C3 · parmak düğmeye
cek('C3',2.1,t=>{const c=R.ctx,bs=t>1.62?1:0,z=1.02+t*.05,s=bs?Math.sin(t*80)*9*(1-clamp((t-1.62)/.3)):0;c.save();c.translate(540+s,1000);c.scale(z,z);c.translate(-540,-1000);const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#d8cdd2');g.addColorStop(1,'#85789a');c.fillStyle=g;c.fillRect(-100,-100,W+200,H+200);part(kutu(-80,560,1240,1300,40),'#ddd4cd',{r:30,g:1});bolme(540,170,700,560,1,()=>{isin(540,300,560,'255,120,180',.95);grup(540+((t%1)<.62?Math.sin(t*150)*6:0),190,.03,1,1,()=>telefon(420,830,aramaEkrani))});dugme(540,1090,250,{bas:bs,yan:bs?1:.5+.4*Math.sin(t*6.28)});
 const d=K(t,[[0,760],[.6,230,'out'],[1.15,70,'soft'],[1.35,110,'io'],[1.62,-8,'in'],[2.1,-6]]),a=-2.05,uz=640,tx=550-Math.cos(a)*d+noise(t*12,2)*(bs?0:9),ty=1070-Math.sin(a)*d+noise(t*11,5)*(bs?0:9),bx=tx-Math.cos(a-.045)*uz*.93,by=ty-Math.sin(a-.045)*uz*.93+20;
 const [k,x]=katman();x.setTransform(c.getTransform());ile(x,()=>{el(bx,by,a,uz,'isaret',KAR.kiz.ten,{kalin:.9,ayna:1,tirnak:'#ff5d8f'});part(serit([[bx+330,by+720],[bx+26,by+50]],[250,190]),PEMBE,{r:130});part(serit([[bx-140,by+80],[bx+170,by-40]],[56,56]),'#ffa3bd',{r:50,dus:20})});
 c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.shadowColor='rgba(50,24,80,.5)';c.shadowBlur=26+d*.1;c.shadowOffsetX=3020+d*.18;c.shadowOffsetY=26+d*.24;c.drawImage(k,-3000,0);c.restore();c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(k,0,0);c.restore();c.restore();if(bs)isin(540,1090,1400,'255,70,90',.6*(1-clamp((t-1.62)/.4)));son(R.kn,LOS)});
cek('C4',1.0,t=>{pano(t+.1,'VERİLDİ','ANNEN','',{});son(R.kn,LOS)});
// C5 · görüntülü arama: küçük pencerede kız YOK
cek('C5',4.4,t=>{const c=R.ctx;const cm=kamera(t,[[0,[600,-760,2.2]],[4.4,[600,-770,2.35]]],3);sahne(cm,{bulanik:22,huzme:.5});
 const yk=K(t,[[0,[540,1500,.1]],[.45,[540,980,-.035],'back'],[4.4,[540,975,-.02],'soft']]),buy=K(t,[[1.7,1],[2.3,1.3,'back']]),bitti=t>3.75;
 grup(yk[0]+noise(t*1.2,1)*7,yk[1]+noise(t*1.1,2)*8,yk[2]+noise(t*.8,3)*.01,1.0,1.0,()=>{
  // avuç arkada
  part(blob([[-330,420],[-250,180],[250,120],[372,330],[380,620],[330,1100],[-260,1100]]),KAR.kiz.ten,{r:120});
  telefon(660,1270,(w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffe2ba');g.addColorStop(1,'#d98c62');c.fillStyle=g;c.fillRect(0,0,w,h);
   // annenin mutfağı: pencere, raf
   part(kutu(40,120,210,300,12),'#fff3dd',{r:14});boya(kutu(56,136,178,268,6),'#a9d8e8');boya(kutu(140,136,10,268),'#fff3dd');part(kutu(330,360,240,16,4),'#a9683f',{r:6});for(let i=0;i<3;i++)part(blob([[345+i*76,358],[345+i*76,312],[395+i*76,312],[395+i*76,358]],true,.2),['#d3182c','#5d9c7e','#eeb23c'][i],{r:12});
   const p=K(t,pozlar([[0,{y:0,s:1.52,yaw:0,goz:{o:1},agiz:{s:1,o:.45,w:1.2},kas:[.7,.1]}],[.9,{agiz:{o:.2}},'io'],[1.15,{agiz:{o:.5}},'io'],[1.45,{agiz:{o:.05,s:.5,w:1},kas:[.2,-.2]},'io'],[1.9,{yaw:-.4,goz:{x:-.6},kas:[-.3,-.3],agiz:{s:-.1}},'io'],[2.4,{yaw:.4,goz:{x:.6}},'io'],[2.8,{yaw:0,s:1.95,y:60,goz:{x:0,o:1.2,y:.1},kas:[1,.6],agiz:{o:.3,s:-.3,w:.8}},'io'],[3.15,{agiz:{o:.05}},'io'],[3.3,{kas:[.1,-.1],goz:{o:.85,x:.15,y:0},agiz:{o:0,s:.25}},'io'],[3.6,{kas:[.55,.15],yaw:.14,agiz:{s:.1}},'io']]));
   const pk=kon('anne',p,t,1.1);pk.agiz={...pk.agiz};grup(w/2,h*.52+p.y,Math.sin(t*1.7)*.02,p.s,p.s,()=>anneBas(pk,t));
   // kendi görüntüsü: boş oda
   const W2=218*buy,H2=330*buy;c.save();c.translate(w-W2-26,34);c.beginPath();c.roundRect(0,0,W2,H2,22);c.clip();const {k,h:dh,w:dw}=duvar(9,6);c.drawImage(k,dw/2-300+Math.sin(t*2)*10,dh-1300,600,1300*.7,0,0,W2,H2*.86);c.fillStyle='#d9cdc4';c.fillRect(0,H2*.84,W2,H2);c.restore();c.save();c.translate(w-W2-26,34);c.strokeStyle=t>1.7&&Math.sin(t*14)>-.2&&t<2.9?'#ff3b4a':'#fff';c.lineWidth=7;c.beginPath();c.roundRect(0,0,W2,H2,22);c.stroke();c.fillStyle='rgba(20,14,30,.75)';c.beginPath();c.roundRect(12,H2-54,86,42,12);c.fill();c.fillStyle='#fff';c.font=`700 32px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('SEN',55,H2-32);c.restore();
   if(bitti){c.fillStyle='rgba(20,14,30,.9)';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=`700 88px ${FONT}`;c.fillText('ANNEM',w/2,h*.44);c.font=`700 46px ${FONT}`;c.globalAlpha=.75;c.fillText('Arama sona erdi',w/2,h*.52);c.globalAlpha=1}},{dus:30});
  part(blob([[-330,900],[-60,850],[230,850],[430,900],[470,1500],[-380,1500]]),PEMBE,{r:120,dus:30});part(kutu(-330,850,740,110,52),'#ffa3bd',{r:50,dus:20});
  // parmaklar önde: sağda dört, solda başparmak
  for(let i=0;i<4;i++){const y=150+i*118,L=[[392,y+66],[372,y+20],[330,y],[262+i*8,y+6]];part(serit(egri3(...L,14),u=>lerp(52,38,u)),KAR.kiz.ten,{r:34,dus:20});const q=L[3];part(elips(q[0]-4,q[1]-2,26,19,.05),'#ff5d8f',{r:9,pa:1.4})}
  part(serit(egri3([-372,640],[-392,470],[-352,380],[-262,330],16),u=>lerp(74,46,u)),KAR.kiz.ten,{r:44,dus:24});part(elips(-256,326,30,24,-.5),'#ff5d8f',{r:10,pa:1.4})});
 // kamera önünde sallanan öbür el (küçük pencerede görünmüyor)
 const s=K(t,[[1.75,0],[2.05,1,'out'],[3.0,1],[3.3,0,'in']]);if(s>.01){const a=-1.75+Math.sin((t-1.9)*9)*.22;R.ctx.save();el(1120-s*210,2120-s*1010+400,a,430,'acik',KAR.kiz.ten,{kalin:.9,tirnak:'#ff5d8f',dus:0});R.ctx.restore()}
 son(R.kn,{...LOS,ton:'rgb(214,205,232)'})});
cek('C6',1.0,t=>{pano(t<.05?0:t-.05,'ALINDI','SEN','ANNEN',{alindi:1,eskiUst:'VERİLDİ',sars:1});son(R.kn,{...LOS,ton:'rgb(235,165,185)'})});
// C7 · boyası dökülür → eskiz → silinir
const Z10=P([[0,{x:0,y:40,yaw:.1,pitch:.25,elL:[-60,-520],hL:{p:'acik',mutlak:1,a:-1.35},elR:[95,-470],hR:{p:'tut',a:-.4},goz:{x:-.3,y:.7,o:1.2},kasL:[.8,.5],kasR:[.8,.5]}],[.7,{elL:[-85,-600],goz:{x:-.4,y:.4,o:1.35}},'io'],[1.5,{yaw:-.25,pitch:.3,goz:{x:-.1,y:.8}},'io'],[2.1,{yaw:0,pitch:-.02,goz:{x:0,y:0,o:1.15},agiz:{o:.2,w:.7,yuv:.3,s:-.3},elL:[-105,-540]},'io'],[2.7,{agiz:{o:.1,s:-.5}},'io'],[3.3,{elL:[-150,-400],elR:[150,-400],hL:{p:'rahat',a:0},hR:{p:'acik'}},'soft']]);
const siltik=(t,t0,t1)=>{const p=[],n=15;const u=clamp((t-t0)/(t1-t0))*n;for(let i=0;i<=u*12;i++){const k=i/12,r=Math.floor(k),f=k-r;p.push([lerp(-330,330,r%2?1-f:f)+noise(k*3,2)*22,-985+k*76+noise(k*4,8)*16])}return p};
cek('C7',4.6,t=>{const cm=kamera(t,[[0,[0,-640,1.4]],[1.2,[0,-660,1.46],'soft'],[2.05,[0,-775,2.15],'io'],[2.6,[0,-775,2.22],'soft'],[3.05,[0,-560,1.22],'io'],[4.6,[0,-470,1.08],'soft']],10);const br=K(t,[[.35,-1120],[1.95,90,'soft']]);const sil=siltik(t,2.75,4.0),bit=t>4.02;
 const tel=t<2.95?null:Math.min(1,(t-2.95)/.36);
 const TEL=()=>{const y0=-430,dy=tel*tel*(465),zip=t>3.31?Math.abs(Math.sin((t-3.31)*13))*46*Math.exp(-(t-3.31)*7):0;grup(150+tel*22,y0+dy-zip,.3+tel*1.27+(t>3.31?Math.sin((t-3.31)*22)*.12*Math.exp(-(t-3.31)*5):0),1,1,()=>telefon(74,146,(w,h)=>{R.ctx.fillStyle='#2a2036';R.ctx.fillRect(0,0,w,h)},{dus:6}))};
 sahne(cm,{bulanik:5,huzme:.8,kar:bit?[{ay:[172,44,60],ciz:TEL}]:[{ay:[0,40,125*(1-ss(2.6,3.8,t))+1],ciz:()=>{const f=u=>({...kon('kiz',Z10(u),u,1),esR:tel===null?{on:v=>grup(v.el[0]+26,v.el[1]-30,.1,1,1,()=>telefon(74,146,(w,h)=>{R.ctx.fillStyle='#2a2036';R.ctx.fillRect(0,0,w,h)},{dus:6}))}:null});
   const x=R.ctx;const wip=ust=>{x.beginPath();x.moveTo(-900,ust?-3000:900);for(let i=0;i<=50;i++){const X=-900+i*36;x.lineTo(X,br+noise(i*.9,4)*52+noise(i*2.7,6)*22)}x.lineTo(900,ust?-3000:900);x.closePath()};
   if(br>-1100){x.save();wip(1);x.clip();R.mod='eskiz';R.kagit='rgba(246,240,230,.96)';R.kalem='#4a3f66';ciz('kiz',f,t);R.mod='boya';R.kagit=null;x.restore()}
   if(br<80){x.save();wip(0);x.clip();ciz('kiz',f,t);x.restore()}
   if(sil.length>1){x.save();const m=x.getTransform();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-out';x.lineWidth=96*m.a;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#000';x.beginPath();sil.forEach((p,i)=>{const X=m.a*p[0]+m.c*p[1]+m.e,Y=m.b*p[0]+m.d*p[1]+m.f;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();x.restore()}
   if(tel!==null)TEL()}}],
  onde:()=>{if(br>-1100&&br<80)for(let i=0;i<60;i++){const a=(t*.85+hash(i))%1;const X=(hash(i+2)-.5)*330;const Y=br+10+a*a*420;boya(blob([[X-6,Y],[X+4,Y-7-hash(i)*5],[X+9,Y+3],[X,Y+8]]),[PEMBE,SARI,KAR.kiz.ten,'#4a2436','#5a66a8'][i%5],.95*(1-a))}
   if(sil.length>2&&!bit){const [X,Y]=sil[sil.length-1];for(let i=0;i<26;i++){const a=(t*1.6+hash(i))%1;cizgi([[X+(hash(i+4)-.5)*120,Y+a*a*320],[X+(hash(i+4)-.5)*120+9,Y+a*a*320+5]],'#6d6480',5,{a:1-a})}}}});
 son(R.kn,{ton:'rgb(226,220,238)',vinA:.95})});
// D1 · boşluk; ikisi de yavaşça teyzeye döner
const G11=P([[0,{x:-600,y:40,yaw:.5,goz:{x:.6,y:.6},elR:[230,-260],agiz:{o:.3,w:.7},kasL:[1,.5],kasR:[1,.5]}],[1.1,{},'io'],[1.55,{goz:{x:1,y:.05,o:1.25},yaw:.8},'io'],[2.4,{lean:-.03}]]);
const K11=P([[0,{x:-90,y:30,yaw:.45,pitch:.2,goz:{x:.5,y:.8},kasL:[1.1,.5],kasR:[1.1,.5],agizsiz:1}],[1.0,{},'io'],[1.5,{yaw:.85,pitch:.1,goz:{x:1,y:.3,o:1.25}},'io'],[2.4,{lean:-.04}]]);
cek('D1',2.5,t=>{const cm=kamera(t,[[0,[20,-800,.58]],[.9,[20,-790,.59],'soft'],[2.5,[420,-470,1.05],'io']],11);sahne(cm,{huzme:.8,kar:[{ay:[262,60,56],ciz:()=>grup(262,56,1.52,1,1,()=>telefon(74,146,(w,h)=>{R.ctx.fillStyle='#2a2036';R.ctx.fillRect(0,0,w,h)},{dus:4}))},...DORT(t,{g:u=>kon('gobek',G11(u),u,1),k:K11,griG:1,y:u=>({x:640,y:40,yaw:-.1,goz:{y:.7,o:.8},agiz:{s:.55},...teyzeOr(u,.9),orgu:[[PEMBE,56],[TURK,60],[SARI,60],[MOR,60]]})})]});son(R.kn,{ton:'rgb(228,220,240)',vinA:.95})});
// D2 · "Kolonya isteyen?"
const T12=P([[0,{x:0,y:40,yaw:0,pitch:.2,goz:{y:.8,o:.85},agiz:{s:.5},elL:[-52,-300],elR:[52,-300]}],[.35,{pitch:0,goz:{y:0,o:1.05},kasL:[.9,0],kasR:[.9,0]},'io'],[.7,{elR:[214,-462],elL:[-96,-292],hR:{p:'kavra',a:.1},lean:.02,roll:.08},'back'],[1.9,{agiz:{s:1,w:1.25},goz:{o:.7}},'io'],[2.4,{roll:.1}]]);
cek('D2',2.4,t=>{const cm=kamera(t,[[0,[20,-420,1.66]],[.7,[52,-425,1.68],'io'],[2.4,[56,-435,1.78],'soft']],12);sahne(cm,{bulanik:10,kar:[{ay:[0,40,215],ciz:()=>ciz('teyze',u=>{const p=T12(u);return {...p,orgu:u>.45?null:[[PEMBE,60],[TURK,60],[SARI,60],[MOR,60]],agiz:kon('teyze',p,u,1.1,{s:.6}).agiz,esR:u>.45?{arka:v=>grup(v.el[0]+30,v.el[1]+46,.12,1.12,1.12,sise)}:null}},t)}],
  onde:()=>{if(t>.45)grup(0,0,0,1,1,()=>{const S=[[MOR,1],[SARI,1],[TURK,1],[PEMBE,1]];let y=-238;for(const [r] of S.slice().reverse()){part(kutu(-150,y,150,46,18),r,{r:20,dus:6});for(let i=0;i<9;i++)cizgi([[-142+i*16,y+10],[-134+i*16,y+24],[-126+i*16,y+10]],'rgba(60,20,50,.25)',4);y+=40}})}});son(R.kn);});
// D3 · gülümseme, gözlükte düğmeler, hırkada bir düğme yanar
cek('D3',2.6,t=>{const yan=K(t,[[1.15,0],[1.3,1,'out'],[1.6,.25],[1.8,1,'out'],[2.2,.3],[2.35,1,'out']]),kr=ss(.3,2.2,t);const cm=kamera(t,[[0,[8,-560,2.7]],[.9,[8,-556,2.9],'soft'],[1.6,[10,-420,2.55],'io'],[2.6,[10,-405,2.75],'soft']],13);
 sahne(cm,{bulanik:14,huzme:1-kr*.8,kar:[{ay:false,ciz:()=>isikla({ga:.5+.22*kr,sek:'255,40,60',sa:.15+.6*Math.max(yan,kr*.4),sekYon:[.3,.95]},()=>ciz('teyze',u=>({x:0,y:40,elsiz:0,elL:[-90,-240],elR:[90,-240],agiz:kon('teyze',{agiz:{s:1.05,w:1.25+.1*ss(.4,1,u)}},u,.9,{s:.9}).agiz,goz:{o:.8-.25*ss(.6,1.4,u),x:0,y:0},pitch:.05,yan:u===t?yan:0,yanan:1,cam:(c,p,r,k)=>{c.globalCompositeOperation='source-over';c.fillStyle=`rgba(255,240,244,${.62*ss(0,.7,t)})`;c.fillRect(p.x-r,p.y-r,r*2,r*2);for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){const X=p.x+i*17+j*2,Y=p.y+j*17,a=ss(.1,.8,t-(Math.abs(i)+Math.abs(j))*.04);c.fillStyle=`rgba(255,40,55,${.8*a})`;c.beginPath();c.arc(X,Y,5.6,0,7);c.fill()}}}),t,{can:.4}))}]});son(R.kn,{ton:`rgb(${lerp(255,190,kr)|0},${lerp(255,150,kr)|0},${lerp(255,190,kr)|0})`,vinA:.9+.1*kr,vin:'100,70,120'})});
// D4 · karanlık; sıra sende
cek('D4',4.3,t=>{const c=R.ctx;const S=[.0,.32,.62];if(t<.95){const n=S.filter(s=>t>=s).length;sahne(kamera(t,[[0,[0,-1000,.62]],[1,[0,-980,.64]]],14),{huzme:0});const L=[[1,1],[2,0]];c.save();c.globalCompositeOperation='multiply';const r=[1200,640,250][n-1],g=c.createRadialGradient(540,1240,r*.35,540,1240,r);g.addColorStop(0,`rgb(${[200,150,120][n-1]},${[150,80,40][n-1]},${[170,95,50][n-1]})`);g.addColorStop(1,`rgb(${[70,34,8][n-1]},${[50,16,4][n-1]},${[90,40,14][n-1]})`);c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();son(R.kn,{vin:'60,40,80'});return}
 const u=t-.95,nb=Math.pow(Math.max(0,Math.sin(u*5.2)),2),bs=u>3.22?1:0;c.fillStyle='#0b0810';c.fillRect(0,0,W,H);const z=1+u*.045;c.save();c.translate(540,1150);c.scale(z,z);c.translate(-540,-1150);isin(540,1240,760+nb*160,'200,16,36',.5+.35*nb);
 isikla({ga:.85,pa:.35,sek:'255,40,50',sa:.55+.4*nb,sekYon:[0,1]},()=>{if(u>.35){tabela(540,400,600,'','SIRA',{n:4,t:u-.35,eski:'',dus:0});tabela(540,770,760,'','SENDE',{n:5,t:Math.max(0,u-.6),eski:'',renk:'#ff4a52',dus:0})}dugme(540,1240,185,{yan:bs?1.3:.55+.6*nb,bas:bs})});c.restore();son(R.kn,{vin:'50,30,60',parla:.4,kontrast:.2})});
cek('SON',1.7,t=>{const c=R.ctx;c.fillStyle='#08060c';c.fillRect(0,0,W,H);c.save();c.globalAlpha=ss(.25,.55,t);c.fillStyle='#fbf3e2';c.textAlign='center';c.textBaseline='middle';c.font=`700 118px ${FONT}`;c.fillText('Sen basar mıydın?',540,900);c.fillStyle='#ff4a52';c.font=`700 46px ${FONT}`;c.letterSpacing='10px';c.fillText('KIRMIZI DÜĞME',545,1030);c.restore();son(R.kn,{gren:.09})});
let T0=0;for(const s of C){s.b=T0;T0+=s.d}
export const CEKIM=C,SURE=T0;
export const kareCiz=(T)=>{const s=C.find(s=>T<s.b+s.d-1e-6)||C[C.length-1],t=T-s.b;const k=createCanvas(W,H);R.kn=k;R.ctx=k.getContext('2d');R.t=T;R.mod='boya';R.cek=s.ad;sonra.length=0;s.f(t);let yz='',en=-1;for(const [,a,b,c,at,,m] of RP.replik)if(m&&c===s.ad&&t>=at-.03&&t<at+b-a+.12&&at>en){yz=m;en=at}if(yz)altyazi(yz);return k};

export const ZAMAN={S:Object.fromEntries(C.map(s=>[s.ad,s.b])),D:T0,esnet:RP.esnet,replik:RP.replik};
