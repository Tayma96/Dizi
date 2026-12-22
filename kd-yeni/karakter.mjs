// Dört yeni karakter. Silüet dili: armut (Göbekli), ters üçgen (Kurye), çan (Kız), küre (Teyze).
import {R,part,cizgi,boya,blob,simet,elips,kutu,serit,egri,egri3,uzuv,grup,isin,Path2D,PathOp,lerp,clamp,noise,hash,yay,katman,ile,derin} from './motor.mjs';
import {bas,NOTR,kirp,izd} from './yuz.mjs';
import {el} from './el.mjs';
export const kol=(o,h,a,b,yon,r,renk,e={})=>{const u=uzuv(o,h,a,b,yon);part(serit(u.pts,typeof r=='function'?r:v=>lerp(r[0],r[1],v)),renk,{r:r[0]*.8||40,dus:14,...e});return u};
export const elCiz=(u,h,uz,renk,yan,o={})=>{const a=(h?.a??0)+(h?.mutlak?0:u.aci);el(u.el[0],u.el[1],a,uz,h?.p||'rahat',renk,{ayna:(h?.ters?-1:1)*yan>0,...o})};
export const KAR={};
// ───────────────────────────────── GÖBEKLİ
const G=KAR.gobek={boy:850,omuz:-640,rx:128,ry:122,ten:'#f0b592',basY:-690,
 yuz:simet([[0,-128],[62,-120],[108,-72],[122,-4],[136,58],[112,112],[58,138],[0,142]]),
 yanakRenk:'236,120,104',kulak:27,
 goz:{u:.36,v:-.09,rx:28,ry:27,ir:15,kalin:6,renk:['#8a5a32','#4a2a1c'],torba:1,cukur:'150,80,96'},
 kas:{u:.4,v:-.46,w:36,kalin:20,kavis:16,dus:7,renk:'#4b3329',egim:.16},
 agiz:{v:.66,w:44,h:58},
 burun(q,pr){const p=pr(0,.2),Y=q.yaw;grup(p.x+Y*26,p.y+q.pitch*10,0,1,1,()=>{part(blob([[0,-40],[24,-22],[40,8],[30,30],[0,34],[-30,30],[-40,8],[-24,-22]]),'#ee9f82',{r:24,dus:7,dusA:.45,pa:1.2});if(R.mod!='eskiz')boya(elips(-12-Y*4,-6,9,6,-.5),'#fff',.55)})},
 agizAlti(q,pr,t){ // kalın pos bıyık
  const p=pr(0,.46),k=q.agiz.s*7,o=q.agiz.o*6,Y=q.yaw;grup(p.x+Y*14,p.y-o,0,1,1,()=>{const y=blob([[0,-14],[34,-16],[70,4-k],[88,30-k*2],[60,30-k],[26,20],[0,14],[-26,20],[-60,30-k],[-88,30-k*2],[-70,4-k],[-34,-16]]);G._biyik=()=>grup(p.x+Y*14,p.y-o,0,1,1,()=>{part(y,'#4b3329',{r:16,dus:8});for(const d of[-1,1])for(let i=0;i<4;i++)cizgi(egri([d*(10+i*13),-8+i*2],[d*(20+i*15),4],[d*(24+i*17),16+i*3-k],7),'rgba(150,105,80,.6)',3)})})},
 yuzIci(q,pr){ const p=pr(0,.72);isin(p.x,p.y,120,'150,120,120',.55,'multiply',70);for(let i=0;i<46;i++){const u=(hash(i)-.5)*1.9,v=.42+hash(i+90)*.55,s=pr(u,v);boya(elips(s.x,s.y+14,1.8),'rgba(80,50,50,.55)')}},
 sac(q,pr,t,sal){for(const d of[-1,1]){const p=pr(d*1.12,-.3);if(p.k>.14||Math.sin(d*1.12+q.yaw*.95)*d>.3)grup(p.x+d*10,p.y,0,1,1,()=>part(blob([[-d*14,-40],[d*18,-46],[d*30,-14],[d*24,22],[d*4,40],[-d*10,8]]),'#4b3329',{r:18}))}
  for(let i=0;i<4;i++){const p=pr((i-1.5)*.17,-1.18),b=(sal||0)*(1+i*.2);cizgi(egri3([p.x,p.y],[p.x+6+b*.3,p.y-34],[p.x+26+b*.8,p.y-48],[p.x+44+b*1.2-i*5,p.y-22-i*6],12),'#4b3329',7)}
  G._biyik?.()},
 ciz(q,t,sal){const n=q.nefes,b=sal.b,Y=q.govYaw||0,gr=q.lean;
  // bacaklar
  for(const d of[-1,1]){const f=d<0?q.ayL:q.ayR,h=[d*112,-190],u=uzuv(h,[f[0],f[1]-46],76,74,-d);
   const yol=serit(u.pts,v=>lerp(86,50,v));part(yol,'#79b7c9',{r:52,icine:c=>{c.fillStyle='rgba(255,255,255,.55)';for(let i=-3;i<4;i++){c.save();c.translate(d*112+i*34,-190);c.rotate(-d*.06);c.fillRect(-6,-60,11,260);c.restore()}}});
   grup(f[0]+d*14,f[1],q.ayAci?.[d<0?0:1]||0,1,1,()=>{if(d<0){part(blob([[-66,2],[-70,-26],[-26,-52],[34,-46],[46,-14],[42,2]]),'#ece4d6',{r:26,dus:8});cizgi(egri([-44,-32],[-30,-24],[-16,-34],8),'rgba(110,90,110,.5)',4);boya(elips(-58,-20,10,12),'#ee9f82')}
     else{part(blob([[-42,2],[-46,-14],[-34,-48],[26,-52],[66,-28],[70,2]]),'#ece4d6',{r:26});part(blob([[-52,8],[-52,-6],[0,-10],[30,-46],[64,-34],[80,-4],[78,8]]),'#2f6fc4',{r:22,dus:6})}})}
  // gövde: ten armut + atlet
  grup(0,-150,gr,1+q.sq*.1+n*.006,1-q.sq*.1+n*.004,()=>{grup(0,150,0,1,1,()=>{
   const by=b*.6,bx=sal.x*.35+Y*20,ar=q.arkaKol;
   const gov=blob([[Y*18,-655],[92+Y*10,-640],[178,-592],[236+bx*.3,-470],[292+bx,-330+by],[286+bx,-215+by],[196+bx*.6,-128+by*.6],[0,-106],[-196+bx*.6,-128+by*.6],[-286+bx,-215+by],[-292+bx,-330+by],[-236+bx*.3,-470],[-178,-592],[-92+Y*10,-640]]);
   if(ar)ar.forEach(d=>KOLG(d,q,t));
   part(gov,G.ten,{r:120});
   const hem=-196+by,atlet=new Path2D();atlet.moveTo(-120,-640);atlet.bezierCurveTo(-110+Y*30,-520,110+Y*30,-520,120,-640);atlet.lineTo(172,-612);atlet.bezierCurveTo(150,-520,210,-480,262+bx*.5,-440);atlet.bezierCurveTo(330+bx,-330+by,320+bx,-250+by,300+bx,hem-12);atlet.bezierCurveTo(160+bx,hem+44,-160+bx,hem+44,-300+bx,hem-12);atlet.bezierCurveTo(-320+bx,-250+by,-330+bx,-330+by,-262+bx*.5,-440);atlet.bezierCurveTo(-210,-480,-150,-520,-172,-612);atlet.closePath();
   const c=R.ctx;c.save();if(R.mod!='eskiz')c.clip(gov);part(atlet,'#eeb23c',{r:120,dus:10,ust:()=>{for(let i=0;i<4;i++){const d=i%2?1:-1;cizgi(egri([d*(250-i*12)+bx,-300+i*36+by],[d*150+bx,-262+i*30+by],[d*(60+i*20)+bx,-268+i*34+by],10),'rgba(150,80,30,.35)',7)}
     boya(elips(-70+bx,-330+by,26,18,.4),'rgba(140,80,40,.28)');boya(elips(40+bx,-420+by,13,10),'rgba(140,80,40,.25)')}});c.restore();
   boya(elips(Y*30+bx,-160+by,9,6),'rgba(130,60,50,.7)');
   cizgi(egri([-60+Y*20,-632],[Y*20,-606],[60+Y*20,-632],10),'rgba(150,70,60,.4)',7);
   grup(Y*18+(q.basX||0),-650+(q.basDy||0),q.roll,1,1,()=>grup(0,-92,0,1,1,()=>bas(G,q,t,sal.s)));
   [-1,1].forEach(d=>{if(!ar?.includes(d))KOLG(d,q,t)})})})}};
const KOLG=(d,q,t)=>{const h=d<0?q.elL:q.elR,H=d<0?q.hL:q.hR,o=[d*178,-556];const u=uzuv(o,h,200,176,(d<0?q.dL:q.dR)??-d);const e=d<0?q.esL:q.esR;if(e?.arka)e.arka(u);
 elCiz(u,H,104,G.ten,d,{kalin:1.3,dus:0}); part(serit(u.pts,v=>lerp(58,40,v)+Math.sin(v*3.14)*9),G.ten,{r:46,dus:16,ust:()=>{for(let i=0;i<9;i++){const p=u.pts[16+i%11];if(p)cizgi([[p[0]+(hash(i)-.5)*44,p[1]+(hash(i+4)-.5)*20],[p[0]+(hash(i)-.5)*44+5,p[1]+(hash(i+4)-.5)*20+9]],'rgba(80,45,40,.6)',2.4)}}});e?.on?.(u)};
// ───────────────────────────────── KURYE
const Ku=KAR.kurye={rx:104,ry:122,ten:'#c98a5e',
 yuz:simet([[0,-132],[60,-126],[98,-84],[104,-14],[98,50],[74,100],[36,134],[0,138]]),yanakRenk:'190,96,70',kulak:25,
 goz:{u:.4,v:-.05,rx:25,ry:18,ir:13,kalin:6.5,renk:['#6d4a2a','#2c1a14'],eg:.06,cukur:'110,50,50'},
 kas:{u:.4,v:-.32,w:38,kalin:21,kavis:12,dus:6,renk:'#1d1518'},
 agiz:{v:.62,w:38,h:62},
 kupe:d=>d>0&&R.mod!='eskiz'&&boya(elips(d*8,26,6),'#ffd76a'),
 burun(q,pr){const p=pr(0,.16),Y=q.yaw,s=Y>=0?1:-1,a=Math.min(1,Math.abs(Y)*1.6);grup(p.x+Y*30,p.y+q.pitch*10,0,1,1,()=>{part(blob([[-6-s*6*a,-62],[8-s*4*a,-60],[14+s*10*a,-22],[27+s*8*a,14],[14,30],[0,34],[-14,30],[-27+s*8*a,14],[-14+s*4*a,-22]]),'#c07c53',{r:17,dus:7,dusA:.45,pa:1.1});boya(elips(-9,24,5,3.4),'rgba(70,25,25,.6)');boya(elips(9,24,5,3.4),'rgba(70,25,25,.6)')})},
 yuzIci(q,pr){const p=pr(0,.75);isin(p.x,p.y+6,96,'110,80,90',.5,'multiply',62);if(q.agizsiz>0){const m=pr(0,.62);isin(m.x,m.y,60,'255,200,160',.25*q.agizsiz,'soft-light',34)}},
 sac(q,pr,t,sal){const b=(sal||0),Y=q.yaw*30;for(const d of[-1,1]){const p=pr(d*1.2,-.12);if(p.k>.13||Math.sin(d*1.2+q.yaw*.95)*d>.35)grup(p.x+d*4,p.y,0,1,1,()=>part(blob([[-d*10,-60],[d*12,-60],[d*14,-10],[d*2,34],[-d*9,20]]),'#2a1d20',{r:12}))}
  part(blob([[-108+Y*.4,-52],[-112,-112],[-84+b*.3,-168],[-20+b*.7,-196],[60+b,-200],[116+b,-170],[108+b*.6,-122],[106+Y*.3,-54],[84+Y,-84],[40+Y,-100],[-20+Y,-88],[-76+Y,-86]]),'#241a1e',{r:46,dus:12,pa:.55,ust:()=>{for(let i=0;i<6;i++)cizgi(egri3([-80+i*28+Y,-90],[-70+i*28,-140],[-30+i*26+b*.6,-176],[20+i*20+b,-190+i*5],12),'rgba(150,110,120,.42)',5)}})},
 ciz(q,t,sal){const n=q.nefes,Y=q.govYaw||0;
  for(const d of[-1,1]){const f=d<0?q.ayL:q.ayR,u=uzuv([d*56,-470],[f[0],f[1]-44],215,212,-d*(q.dizYon??1));part(serit(u.pts,v=>lerp(62,34,v)),'#3b3a4c',{r:36,pa:.6});
   for(let i=0;i<2;i++){const p=u.pts[24+i*2];p&&cizgi([[p[0]-26,p[1]-3],[p[0]+2,p[1]+5],[p[0]+26,p[1]-2]],'rgba(20,16,30,.5)',4)}
   grup(f[0]+d*12,f[1],0,1.04,1.04,()=>{part(blob([[-d*48,0],[-d*46,-40],[-d*22,-62],[d*14,-56],[d*54,-32],[d*72,-4],[d*66,4]]),'#f3efe6',{r:24,dus:8});boya(blob([[-d*48,2],[-d*47,-14],[d*68,-14],[d*72,2]]),'#d8d2c8',.9);cizgi(egri([-d*4,-54],[d*8,-40],[d*22,-44],6),'#2aa39a',7);cizgi(egri([d*8,-48],[d*18,-34],[d*32,-38],6),'#2aa39a',7)})}
  grup(0,-470,q.lean,1+q.sq*.08,1-q.sq*.08+n*.004,()=>grup(0,470,0,1,1,()=>{const ar=q.arkaKol;ar&&ar.forEach(d=>KOLK(d,q,t));
   part(serit([[Y*12,-800],[Y*18+(q.basX||0)*.6,-900]],[40,42]),Ku.ten,{r:30});
   const sh=n*5,g=blob([[Y*14,-842-sh],[92,-838-sh],[196,-806-sh],[246,-742],[232,-650],[196,-556],[166,-476],[148,-428],[0,-416],[-148,-428],[-166,-476],[-196,-556],[-232,-650],[-246,-742],[-196,-806-sh],[-92,-838-sh]]);
   part(g,'#1fa79c',{r:92,icine:c=>{c.fillStyle='#14303d';c.beginPath();c.moveTo(-300,-900);c.lineTo(300,-900);c.lineTo(300,-756);c.quadraticCurveTo(Y*20,-700,-300,-756);c.fill();c.fillStyle='#f2f4dc';c.beginPath();c.moveTo(-300,-662);c.quadraticCurveTo(Y*20,-622,300,-662);c.lineTo(300,-634);c.quadraticCurveTo(Y*20,-594,-300,-634);c.fill()},
     ust:()=>{for(const y of[-716,-600,-528,-466])cizgi(egri([-236,y-8],[Y*20,y+36],[236,y-8],16),'rgba(8,50,62,.5)',8,{sabit:0});for(const y of[-700,-586,-514])cizgi(egri([-226,y-8],[Y*20,y+36],[60,y+12],16),'rgba(220,255,245,.3)',7);cizgi([[Y*22,-840],[Y*26,-620],[Y*22,-420]],'rgba(8,40,52,.7)',7,{sabit:1})}});
   part(blob([[-96+Y*8,-822],[-84,-884],[-40+Y*14,-868],[0+Y*18,-850],[40+Y*14,-868],[84,-884],[96+Y*8,-822],[Y*16,-792]]),'#14303d',{r:26,dus:12});
   if(R.mod!='eskiz')cizgi(egri([-44+Y*14,-862],[Y*22,-790],[44+Y*14,-862],14),'#ffcf5c',7,{sabit:1});
   grup(Y*18+(q.basX||0),-880+(q.basDy||0),q.roll,1,1,()=>grup(0,-96,0,1,1,()=>bas(q.agizsiz>=1?{...Ku,agiz:{...Ku.agiz,yok:1}}:Ku,q,t,sal.s)));
   [-1,1].forEach(d=>{if(!ar?.includes(d))KOLK(d,q,t)})}))}};
const KOLK=(d,q,t)=>{const h=d<0?q.elL:q.elR,H=d<0?q.hL:q.hR,o=[d*196,-752],u=uzuv(o,h,196,190,(d<0?q.dL:q.dR)??-d),e=d<0?q.esL:q.esR;e?.arka?.(u);
 const N=u.pts.length;elCiz({...u,el:u.el},H,100,Ku.ten,d,{kalin:1.05});
 part(serit(u.pts.slice(0,N-2),v=>(lerp(70,47,v)-8*Math.pow(1-v,6))*(1+.07*Math.sin(v*22))),'#1fa79c',{r:50,dus:18,icine:()=>{},ust:()=>{const bk=Math.hypot(u.el[0]-o[0],u.el[1]-o[1])<290;for(let i=3;i<N-3;i+=5){if(bk&&i>8&&i<20)continue;const p=u.pts[i],b=u.pts[i+1],a=Math.atan2(b[1]-p[1],b[0]-p[0]),r=lerp(74,47,i/N)*1.05;cizgi(egri([p[0]+Math.sin(a)*r,p[1]-Math.cos(a)*r],[p[0]+Math.cos(a)*13,p[1]+Math.sin(a)*13],[p[0]-Math.sin(a)*r,p[1]+Math.cos(a)*r],10),'rgba(8,50,62,.5)',7)}}});
 const p=u.pts[N-4],a=u.aci;grup(p[0],p[1],a,1,1,()=>part(kutu(-6,-44,30,88,13),'#14303d',{r:22}));e?.on?.(u)};
// ───────────────────────────────── KIZ
const SAC='#4a2436';
const Kz=KAR.kiz={rx:112,ry:112,ten:'#f7c9ad',
 yuz:simet([[0,-118],[62,-112],[104,-66],[112,-2],[98,56],[62,98],[26,122],[0,128]]),yanakRenk:'250,128,128',kulak:20,
 goz:{u:.43,v:.05,rx:34,ry:37,ir:23,kalin:6.5,renk:['#c98a4a','#5a2f22'],kanat:1,cukur:'190,90,110'},
 kas:{u:.44,v:-.31,w:28,kalin:10,kavis:11,dus:5,renk:'#2a101f',egim:.1},
 agiz:{v:.66,w:28,h:52,dudak:'rgba(214,84,96,.75)',cizgi:'#a03a48'},
 burun(q,pr){const p=pr(0,.36),Y=q.yaw;grup(p.x+Y*15,p.y,0,1,1,()=>{part(blob([[0,-14],[11,-3],[12,8],[0,13],[-12,8],[-11,-3]]),'#f3b397',{r:9,dus:4,dusA:.35,pa:1.2})})},
 yuzIci(q,pr){if(R.mod=='eskiz')return;for(let i=0;i<9;i++){const d=i%2?1:-1,s=pr(d*(.3+hash(i)*.42),.3+hash(i+7)*.16);boya(elips(s.x,s.y,2.6),'rgba(200,100,80,.6)')}},
 arka(q,pr,t,sal){ // uzun saç: tek kütle + savrulan uçlar
  const s=sal||0,Y=q.yaw*-14,L=q.sacBoy||400;const s2=s*1.9;part(blob([[-60,-126],[60,-126],[124,-70],[136+Y,40],[146+Y+s*.5,180],[150+Y+s,300],[128+Y+s2,L],[70+Y+s2*1.05,L-34],[10+Y+s2,L+14],[-60+Y+s2,L-22],[-120+Y+s2*.95,L+4],[-150+Y+s,300],[-144+Y+s*.5,180],[-134+Y,40],[-124,-70]]),SAC,{r:80,ust:()=>{for(let i=0;i<9;i++){const x=-112+i*28;cizgi(egri3([x*.8,-20],[x+Y,120],[x+Y+s,250],[x+Y+s2,L-30],14),i%2?'rgba(24,8,24,.45)':'rgba(190,110,130,.35)',8)}}})},
 sac(q,pr,t,sal){const s=(sal||0)*.5,Y=q.yaw*34;
  for(const d of[-1,1])part(serit(egri3([d*92+Y*.3,-76],[d*126+Y*.2,-10],[d*(112)+Y*.25+s,80],[d*96+Y*.4+s*2,176],18),u=>lerp(24,9,u)),SAC,{r:15,dus:9});
  part(blob([[-6+Y,-134],[66+Y*.3,-124],[114,-70],[118+Y*.2,-8],[98+Y*.6,-30],[64+Y+s,-72],[24+Y+s,-64],[-14+Y+s,-52],[-58+Y+s,-60],[-94+Y*.6,-22],[-118+Y*.2,-4],[-114,-70],[-66+Y*.3,-126]]),SAC,{r:34,dus:11,ust:()=>{for(let i=0;i<7;i++)cizgi(egri([Y*1.0,-128],[-78+i*26+Y*.8,-108],[-92+i*30+Y+s,-44],12),'rgba(205,125,145,.4)',5)}});
  if(R.mod!='eskiz'){const p=pr(.72,-.55);grup(p.x+6,p.y,.3+q.yaw*.2,Math.max(.4,p.k),1,()=>{const st=[];for(let i=0;i<10;i++){const r=i%2?9:21,a=i*.6283-1.57;st.push([Math.cos(a)*r,Math.sin(a)*r])}const y=new Path2D();st.forEach((a,i)=>i?y.lineTo(...a):y.moveTo(...a));y.closePath();part(y,'#ffd44d',{r:9,dus:4})})}},
 ciz(q,t,sal){const n=q.nefes,Y=q.govYaw||0,s=sal.x*.35;
  for(const d of[-1,1]){const f=d<0?q.ayL:q.ayR,u=uzuv([d*50,-380],[f[0],f[1]-46],169,166,-d*(q.dizYon??1));part(serit(u.pts,v=>lerp(46,27,v)),'#5a66a8',{r:26,pa:.6});
   grup(f[0]+d*8,f[1],0,1,1,()=>{part(blob([[-d*42,2],[-d*42,-34],[-d*22,-62],[d*12,-58],[d*46,-34],[d*62,-6],[d*58,4]]),'#fbf4ee',{r:22,dus:7});boya(blob([[-d*42,4],[-d*42,-13],[d*60,-13],[d*62,4]]),'#e9b7c4',.95)})}
  grup(0,-370,q.lean,1+q.sq*.06,1-q.sq*.06+n*.004,()=>grup(0,370,0,1,1,()=>{const ar=q.arkaKol;
   grup(Y*14+(q.basX||0),-712+(q.basDy||0),q.roll,1,1,()=>grup(0,-90,0,1,1,()=>{Kz._a=Kz.arka;Kz.arka(q,null,t,sal.s)}));
   ar&&ar.forEach(d=>KOLZ(d,q,t));
   part(serit([[Y*10,-690],[Y*14+(q.basX||0)*.6,-740]],[30,30]),Kz.ten,{r:20});
   const g=blob([[Y*12,-716],[70,-706],[122,-668],[140,-580],[150+s*.2,-470],[178+s,-350],[166+s,-316],[0+s,-306],[-166+s,-316],[-178+s,-350],[-150+s*.2,-470],[-140,-580],[-122,-668],[-70,-706]]);
   part(g,'#f27ea2',{r:80,dus:14,ust:()=>{for(const d of[-1,1])cizgi(egri3([d*120,-560],[d*104,-500],[d*128+s,-430],[d*110+s,-360],12),'rgba(130,30,80,.38)',8);const k=new Path2D();k.moveTo(-86+Y*10,-392);k.lineTo(-62+Y*10,-462);k.lineTo(62+Y*10,-462);k.lineTo(86+Y*10,-392);k.lineTo(82+Y*10,-344);k.lineTo(-82+Y*10,-344);k.closePath();part(k,'#ee7399',{r:22,dus:4,dusA:.3});cizgi(egri([-164+s,-338],[s,-318],[164+s,-338],14),'rgba(130,30,80,.45)',6,{sabit:1})}});
   part(blob([[-84+Y*6,-694],[-66,-742],[0+Y*12,-716],[66,-742],[84+Y*6,-694],[Y*14,-652]]),'#ffa3bd',{r:24,dus:10});
   for(const d of[-1,1])cizgi([[d*22+Y*14,-672],[d*24+Y*14+sal.x*.2,-620],[d*22+Y*14+sal.x*.5,-574]],'#fff3f0',7,{sabit:1});
   grup(Y*14+(q.basX||0),-712+(q.basDy||0),q.roll,1,1,()=>grup(0,-90,0,1,1,()=>bas({...Kz,arka:null},q,t,sal.s)));
   [-1,1].forEach(d=>{if(!ar?.includes(d))KOLZ(d,q,t)})}))}};
const KOLZ=(d,q,t)=>{const h=d<0?q.elL:q.elR,H=d<0?q.hL:q.hR,o=[d*108,-640],u=uzuv(o,h,158,150,(d<0?q.dL:q.dR)??-d),e=d<0?q.esL:q.esR;e?.arka?.(u);elCiz(u,H,84,Kz.ten,d,{kalin:.88,tirnak:'#ff5d8f'});
 const P=u.pts.slice(0,-1);part(serit(P,v=>lerp(46,38,v)+Math.sin(v*3)*6),'#f27ea2',{r:32,dus:12,ust:()=>{const m=u.pts[15];cizgi(egri([m[0]-26,m[1]-14],[m[0],m[1]+4],[m[0]+24,m[1]-10],8),'rgba(130,30,80,.42)',6)}});const p=P[P.length-1];grup(p[0],p[1],u.aci,1,1,()=>part(kutu(-16,-34,26,68,11),'#ffa3bd',{r:17}));e?.on?.(u)};
// ───────────────────────────────── KOLONYA TEYZE (çantasının üstünde oturur, örgü örer)
const Tz=KAR.teyze={rx:112,ry:102,ten:'#f3c3a4',
 yuz:simet([[0,-104],[62,-100],[104,-54],[114,6],[106,58],[70,98],[28,112],[0,114]]),yanakRenk:'244,112,112',kulak:20,
 goz:{u:.4,v:.02,rx:24,ry:23,ir:13,kalin:6,renk:['#6f8f86','#2f4a4c'],cukur:'200,130,120'},
 kas:{u:.42,v:-.56,w:24,kalin:9,kavis:13,dus:5,renk:'#a99bb8'},
 agiz:{v:.7,w:32,h:44,dudak:'rgba(196,60,80,.7)',cizgi:'#a03a48'},
 burun(q,pr){const p=pr(0,.34),Y=q.yaw;grup(p.x+Y*17,p.y,0,1,1,()=>part(blob([[0,-18],[15,-3],[17,10],[0,17],[-17,10],[-15,-3]]),'#eea98c',{r:12,dus:5,dusA:.35,pa:1.2}))},
 yuzIci(q,pr){for(const d of[-1,1]){const p=pr(d*.72,.52);cizgi(egri([p.x-d*16,p.y-22],[p.x+d*6,p.y],[p.x-d*10,p.y+22],8),'rgba(170,80,80,.35)',5)}},
 arka(q,pr,t){PERMA(q,t,0)},sac(q,pr,t){PERMA(q,t,1)},
 kupe:d=>R.mod!='eskiz'&&part(elips(d*4,24,8),'#fdf3e4',{r:7}),
 ustu(q,pr,t){const c=R.ctx;const P=[-1,1].map(d=>pr(d*.44,.03));c.save();P.forEach((p,i)=>{const k=Math.min(1,p.k*1.1),r=44;const y=elips(p.x,p.y+2,r*k,r);c.save();c.clip(y);c.globalCompositeOperation='screen';c.fillStyle='rgba(190,215,235,.2)';c.fill(y);if(q.cam)q.cam(c,p,r,k);else{c.fillStyle='rgba(255,255,255,.42)';c.beginPath();c.moveTo(p.x-r,p.y+4);c.lineTo(p.x-r*.1,p.y-r);c.lineTo(p.x+r*.22,p.y-r);c.lineTo(p.x-r*.75,p.y+r*.8);c.fill()}c.restore();c.strokeStyle='#8c2f5a';c.lineWidth=8;c.stroke(y);c.strokeStyle='rgba(255,190,220,.75)';c.lineWidth=2.2;c.beginPath();c.ellipse(p.x,p.y+2,r*k,r,0,3.3,4.9);c.stroke()});
  c.strokeStyle='#8c2f5a';c.lineWidth=7;c.beginPath();c.moveTo(P[0].x+44*Math.min(1,P[0].k*1.1),P[0].y);c.quadraticCurveTo((P[0].x+P[1].x)/2+q.yaw*8,P[0].y-14,P[1].x-44*Math.min(1,P[1].k*1.1),P[1].y);c.stroke();c.restore()},
 ciz(q,t,sal){const n=q.nefes,Y=q.govYaw||0;
  // koca çanta (tabure)
  part(blob([[-196,2],[-206,-120],[-168,-196],[168,-196],[206,-120],[196,2]],true,.35),'#8a4b34',{r:70,ust:()=>{cizgi([[-196,-138],[0,-120],[196,-138]],'rgba(40,14,20,.55)',8,{sabit:1});for(let i=-9;i<10;i++)cizgi([[i*20-5,-150+Math.abs(i)*-1],[i*20+5,-149]],'rgba(255,205,150,.5)',3)}});part(kutu(-26,-150,52,34,9),'#ffcf5c',{r:12,dus:5});
  for(const d of[-1,1]){const sw=Math.sin(t*2.1+d)*8*(q.sallan??1),f=[d*62+sw,-40];part(serit([[d*66,-190],[d*68+sw*.4,-120],[f[0],f[1]-20]],[36,27]),'#c79a86',{r:24,dus:9});grup(f[0],f[1],sw*.02,1,1,()=>{part(blob([[-34,2],[-36,-20],[-12,-38],[22,-34],[40,-10],[38,2]].map(([a,b])=>[a*d,b])),'#5b3a6e',{r:18,dus:6});part(elips(d*10,-34,13),'#f7e3ef',{r:9})})}
  grup(0,-170,q.lean,1+q.sq*.05,1-q.sq*.05+n*.006,()=>grup(0,170,0,1,1,()=>{
   part(blob([[0,-500],[96,-486],[168,-410],[196,-300],[190,-204],[120,-160],[0,-150],[-120,-160],[-190,-204],[-196,-300],[-168,-410],[-96,-486]]),'#5d3a78',{r:96,ust:()=>{for(let i=-8;i<9;i++)cizgi(egri([i*24,-172],[i*25,-190],[i*24,-206],5),'rgba(255,220,255,.22)',6)}});
   part(blob([[-52+Y*16,-502],[52+Y*16,-502],[40+Y*20,-420],[Y*22,-372],[-40+Y*20,-420]]),'#f5e7ee',{r:26,dus:6});
   cizgi([[Y*22,-376],[Y*26,-270],[Y*22,-164]],'rgba(25,8,40,.6)',7,{sabit:1});
   for(let i=0;i<4;i++){const y=-352+i*52,x=Y*26-20;part(elips(x,y,12.5),'#d3182c',{r:9,dus:5,pa:1.2});if(q.yanan===i&&q.yan>0)isin(x,y,170*q.yan,'255,40,50',.95*q.yan)}
   grup(Y*14+(q.basX||0),-490+(q.basDy||0),q.roll,1,1,()=>grup(0,-76,0,1,1,()=>bas(Tz,q,t,sal.s)));
   if(!q.elsiz)[-1,1].forEach(d=>{const h=d<0?q.elL:q.elR,H=d<0?q.hL:q.hR,o=[d*146,-396],u=uzuv(o,h,122,112,(d<0?q.dL:q.dR)??-d),e=d<0?q.esL:q.esR;e?.arka?.(u);elCiz(u,H,74,Tz.ten,d,{kalin:1.12});part(serit(u.pts.slice(0,-1),v=>lerp(48,38,v)),'#6a4488',{r:36,dus:13});const p=u.pts[u.pts.length-2];grup(p[0],p[1],u.aci,1,1,()=>part(kutu(-12,-34,22,68,10),'#8a63a8',{r:16}));e?.on?.(u)});
   q.orgu&&!q.elsiz&&ORGU(q,t)}))}};
const PERMA=(q,t,on)=>{const Y=q.yaw*-18;const L=on?[[-86,-64,40],[-50,-98,44],[0,-110,46],[50,-98,44],[86,-64,40],[-106,-16,30],[106,-16,30],[-28,-82,30],[28,-84,30]]:[[-116,-24,54],[-96,-88,60],[-36,-134,62],[36,-134,62],[96,-88,60],[116,-24,54],[-112,34,42],[112,34,42],[0,-60,120]];
 const p=new Path2D();L.forEach(([x,y,r],i)=>p.op(elips(x+(on?-Y*.8:Y),y+Math.sin(t*2+i)*1.2,r),PathOp.Union));
 part(p,'#b9a6d6',{r:44,dus:on?10:0,ust:()=>{L.forEach(([x,y,r],i)=>{const X=x+(on?-Y*.8:Y);for(let k=0;k<2;k++)cizgi(egri3([X-r*.55+k*r*.5,y+r*.35],[X-r*.7+k*r*.5,y-r*.5],[X+r*.2+k*r*.5,y-r*.6],[X+r*.25+k*r*.4,y+r*.1],10),k?'rgba(255,240,255,.4)':'rgba(84,60,130,.4)',6)})}})};
// örgü: şişler + sarkan atkı (şerit renkleri hikâyeyi taşır)
const ORGU=(q,t)=>{const v=Math.sin(t*9)*(q.orguHiz??1),a=q.elL,b=q.elR,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2-16;
 const S=q.orgu;let y=0;const top=S.reduce((s,k)=>s+k[1],0),w=62;
 const yol=egri3([mx,my],[mx-4,my+90],[mx-20+v*2,my+170],[mx-34,my+top],30);const kenar=serit(yol,()=>w*.5+0,[0,0]);
 part(kenar,S[S.length-1][0],{r:20,dus:12,pa:.6,icine:c=>{const n=yol.length-1;let L=0;for(const [renk,uz] of S){const i0=Math.floor(L/top*n),i1=Math.min(n,Math.ceil((L+uz)/top*n));if(i1>i0){c.fillStyle=renk;c.fill(serit(yol.slice(i0,i1+1),()=>w,[0,0]))}L+=uz}},
  ust:()=>{for(let i=1;i<yol.length;i++)for(let k=-2;k<3;k++){const [x,Y]=yol[i];cizgi([[x+k*13-5,Y-4],[x+k*13,Y+2],[x+k*13+5,Y-4]],'rgba(60,20,50,.25)',3)}}});
 for(const d of[-1,1]){const h=d<0?a:b;const uc=[mx-d*62,my-58+v*d*5];part(serit([[h[0]+d*34,h[1]+34-v*d*3],uc],[4.6,3]),'#f3dba6',{r:4,dus:6});part(elips(h[0]+d*34,h[1]+34-v*d*3,8),'#d3182c',{r:6})}
};
// ───────── varsayılan pozlar + yaşam (nefes, kırpma, göz sıçraması, ikincil hareket)
export const VAR={gobek:{ayL:[-122,0],ayR:[122,0],elL:[-262,-240],elR:[262,-240]},kurye:{ayL:[-84,0],ayR:[84,0],elL:[-246,-400],elR:[246,-400]},kiz:{ayL:[-56,0],ayR:[56,0],elL:[-150,-365],elR:[150,-365]},teyze:{elL:[-52,-300],elR:[52,-300]}};
export const duruş=(k,p={})=>derin({x:0,y:0,s:1,lean:0,sq:0,roll:0,yaw:0,pitch:0,basX:0,basDy:0,govYaw:0,...NOTR,...VAR[k]},p);
// f(t) → poz. Göz önce, baş sonra, gövde ve kollar en son (gecikmeler otomatik)
export const ciz=(k,f,t,o={})=>{const T=o.tohum??({gobek:1,kurye:2,kiz:3,teyze:4}[k]??o.no??7),D=duruş(k),al=u=>derin(D,f(u));
 const a=al(t),g=al(t+.07),kk=al(t-.06),q={...a};q.goz={...g.goz};
 for(const f2 of['elL','elR'])q[f2]=[kk[f2][0],kk[f2][1]];q.lean=al(t-.03).lean;
 const can=o.can??1,n=Math.sin(t*2.1+T*2);q.nefes=n*can;q.roll+=noise(t*.45,T)*.022*can;q.yaw+=noise(t*.35,T+5)*.05*can;q.basDy+=n*2.5*can;
 q.goz.x+=noise(Math.floor(t*1.3+T)*3.1,T)*.07*can;const kp=o.kirpma===false?1:kirp(t,T);q.goz.o=q.goz.o*kp;if(q.goz.oL!==undefined)q.goz.oL*=kp;if(q.goz.oR!==undefined)q.goz.oR*=kp;
 q.elL=[q.elL[0]+noise(t*.6,T+9)*4*can,q.elL[1]+n*3*can];q.elR=[q.elR[0]+noise(t*.6,T+19)*4*can,q.elR[1]+n*3*can];
 const hx=u=>{const p=al(u);return p.x/(p.s||1)+p.lean*620+p.basX+(p.roll*150)+p.yaw*46},by=u=>{const p=al(u);return p.y/(p.s||1)-p.sq*70+p.basDy*.5};
 const sal={s:(yay(hx,t,1.5,.28)-hx(t))*.75+noise(t*.5,T+30)*5,x:(yay(hx,t,2.4,.25)-hx(t))*.6,b:(yay(by,t,2.8,.22)-by(t))*1.0};
 grup(q.x,q.y,0,q.s*(q.ayna?-1:1),q.s,()=>KAR[k].ciz(q,t,sal));return q};
