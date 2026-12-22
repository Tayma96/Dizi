// Kural: gerçek olmayanın GÖLGESİ YOKTUR (canavar, cüce, güvercin, sahte Meriç, sahte anne). Bilerek çizilmez.
// 7/24 · B21 "ZİYARET SAATİ" · S1–S2
import {R,W,H,FPS,K,part,cizgi,boya,blob,elips,kutu,serit,egri,egri3,grup,isin,isikla,katman,ile,Path2D,lerp,clamp,ss,noise,hash,FONT} from '../motor.mjs';
import {kam,yer,P3,kpart,kisiYer,isikHaritasi,BR,KNT} from './perspektif.mjs';import {kabuk,O} from './oda.mjs';
import {lit,zeminSerit,huzme} from './isik.mjs';
import {komodin,serum,kalorifer,LAMBA_YER,Y,yatakArka,yatakGovde,yatakOn,yatakAyak,yorgan,kavrayan,meyveSuyu,muzPoset} from './yatak.mjs';
import {oyna,cuce} from './oyuncu.mjs';import {ustGovde,canavarCiz,parmaklar,maske} from './canavar.mjs';
import {cek,CEKIM,sure,kare,elde,onbellek,sozlu,agizli,kamK} from './ortak.mjs';
const GECE='#3a4668',AY='132,168,226',KOR='176,214,190',SARI='255,206,130';
const isiklar=(i,f)=>isikla({yon:[-.35,-.9],golge:'28,30,84',ga:.62,parlak:'208,226,255',pa:.95,sek:'150,190,255',sa:.28,sekYon:[.7,-.6],...i},f);
const SICAK='255,178,104',SR=zeminSerit();
const lp=cam=>yer(cam,LAMBA_YER[0]-.08,.86,3.4);
const lamba=(cam,g=1)=>{const e=lp(cam);if(e.d<.15||g<=0)return;const a=g*(.94+.06*noise(R.t*3,77));isin(e.x,e.y,e.s*.2,'255,232,180',.85*a);isin(e.x,e.y,e.s*.95,'255,160,80',.34*a)};
const esya=(cam,f,g=1,o={})=>{const e=lp(cam);lit(f,{ortam:o.ortam||'#46547e',L:[...(e.d>.15?[{nokta:[e.x,e.y,e.s*1.25],renk:SICAK,g:.95*g}]:[]),...(o.L||[])],kenar:[{yon:[-.3,-1],renk:AY,g:.6,en:6}]})};
const OD=(g=1)=>({ortam:'#4a5480',L:[{yon:[1,-.05],renk:SICAK,g:.82*g,en:190,yum:150},{yon:[-1,-.7],renk:'120,160,245',g:.42,en:130,yum:110}],kenar:[{yon:[-.5,-1],renk:'165,202,255',g:.85,en:8,yum:5},{yon:[1,-.35],renk:'255,196,130',g:.7*g,en:7,yum:5}]});
const zemIsik=(g=1)=>({poly:SR,renk:'150,190,250',g:.75*g,bul:7}),lamH=(g=1)=>({p:[-.1,.95,3.35],r:1.9,renk:'255,166,92',g:.8*g});
// Ece yatakta oturur
const EZ=3.06,ece=(cam,p,u,o={})=>kisiYer(cam,-.75+(o.dx||0),-.27+(o.dy||0),o.z||EZ,()=>oyna('ece_hasta20',sozlu('ece',{hideLegs:true,golgesiz:true,breath:1.1,...p},u),R.t,{dus:0}));
const yatakta=(c,cam,p,u,yo={},o={})=>{const g=o.lamba??1;esya(cam,()=>{if(o.esya!==0){serum(cam);if(cam.x<.2)komodin(cam,{g})}yatakArka(cam);yatakGovde(cam)},g);lit(()=>ece(cam,p,u,o),{...OD(g),...(o.ek||{})});o.ara?.();const y=yorgan(cam,{t:R.t,lamba:g,...yo});if(o.tut!==0)lit(()=>{for(const s of[-1,1]){const q=y.ust(-.75+s*(o.tutX||.13));kavrayan(cam,[q[0],q[1]+.004,q[2]-.035],{a:-s*.12,yon:s,boy:o.tutB})}},{...OD(g),L:[{yon:[.8,-1],renk:SICAK,g:.8*g,en:60,yum:50},{yon:[-1,-1],renk:'130,170,250',g:.5,en:50,yum:40}]});esya(cam,()=>{yatakOn(cam);if(cam.x>.2)komodin(cam,{g})},g);lamba(cam,g);return y};
const odaCiz=(c,cam,o,ad)=>{if(ad)c.drawImage(onbellek(ad,x=>kabuk(x,cam,o)),0,0);else kabuk(c,cam,o)};
const ayIsigi=(cam,g=1)=>[{p:[0,1.6,3.5],r:2.3,renk:AY,g:.55*g},{poly:[[[-1.2,.01,2.9],[0,.01,2.9],[.7,.01,1.0],[-.8,.01,1.0]]],renk:AY,g:.4*g,bul:26},{p:[-.75,1.5,2.7],r:1.5,renk:AY,g:.42*g}];
const korIsigi=(cam,g=1,ac=1)=>[{poly:[[[O.kx0,.01,0],[O.kx1,.01,0],[lerp(1.45,.9,ac),.01,2.6],[-.9*ac+.4*(1-ac),.01,2.6]]],renk:KOR,g:.62*g,bul:20},{poly:[[[O.kx0,0,0],[O.kx1,0,0],[O.kx1,O.kh,0],[O.kx0,O.kh,0]]],renk:KOR,g:.95*g,bul:10},{p:[1,1.2,.2],r:1.6,renk:KOR,g:.4*g}];
const toz=(c,u,g=.5,renk='210,225,245')=>{for(let i=0;i<34;i++){const x=(hash(i)*W+noise(u*.12+i,i)*90+u*6)%W,y=(hash(i+50)*H+u*(7+hash(i)*9))%H;isin(x,y,3+hash(i+7)*7,renk,g*(.25+.55*Math.abs(noise(u*.5+i*3,2))))}};
const hac=(c,cam,pol,renk,a)=>{c.save();c.globalCompositeOperation='screen';c.globalAlpha=a;c.filter='blur(26px)';c.fillStyle=`rgb(${renk})`;c.fill(P3(cam,pol));c.restore()};
const can=(cam,x,z,p,u,ay)=>kisiYer(cam,x,0,z,()=>{R.ctx.scale((ay?-1:1)/BR,1/BR);canavarCiz({...p,agiz:(p.agiz||0)+agizli('can',u)*1.1},R.t)});
const KAPALI=[1,1,1,1,1].map(()=>.0),YAN=[1,.9,1,.55,1];
/* A1 ── kapı kolu + kırmızı ışık */
cek('A1',(c,u,d)=>{const kol=K(u,[[.75,0],[1.15,.35,'io'],[1.45,.3],[1.75,1,'out'],[2.5,1],[2.8,.0,'out']]),ac=K(u,[[2.0,0],[2.5,.09,'out'],[3.3,.2,'io']]);const cam=kamK(u,[[0,{x:.5,y:1.17,z:.86}],[3.3,{x:.53,y:1.13,z:.68}]],{yaw:180,f:1250});
 c.save();elde(c,u,1,.5);odaCiz(c,cam,{ac,kol,lam:YAN},0);
 const e=yer(cam,O.kx0-.255,1.3,.02);isikHaritasi(c,cam,'#26304c',[{p:[.7,1.5,.4],r:.7,renk:AY,g:.55},{p:[.295,1.29,.02],r:.42,renk:'255,46,34',g:1},...(ac>.01?[{poly:[[[O.kx0,0,.02],[O.kx0+.05,0,.02],[O.kx0+.05,2,.02],[O.kx0,2,.02]]],renk:KOR,g:.9*ss(0,.1,ac),bul:16},{p:[O.kx0,1.2,.1],r:.5,renk:KOR,g:.7*ss(0,.15,ac)}]:[])]);
 const n=.8+.2*Math.sin(u*2.2);isin(e.x,e.y,e.s*.16,'255,58,40',.85*n);isin(e.x,e.y,e.s*.02,'255,210,190',1);toz(c,u,.3);c.restore()});
/* A2 ── Ece, yakın */
const eceYakin=(c,u,p,yo,o={})=>{const cam=o.cam||kam({x:-.75,y:1.2,z:1.95,yaw:0,f:1560,sy:-270}),g=o.lamba??1;c.save();elde(c,u,3,.8);c.save();c.filter='blur(4px)';c.drawImage(onbellek('ey'+(o.ad||'')+g,x=>{kabuk(x,cam,{});ile(x,()=>kalorifer(cam));isikHaritasi(x,cam,'#2c385c',[{p:[0,1.6,3.55],r:1.0,renk:'150,186,250',g:.75},{p:[-.05,.95,3.5],r:1.7,renk:'255,160,84',g:.9*g},{p:[-1.5,1.6,3.2],r:.9,renk:AY,g:.35}],{sicak:.45})}),0,0);c.restore();
 yatakta(c,cam,p,u,yo,{lamba:g,...o});huzme(c,cam,.8);toz(c,u,.4);c.restore()};
cek('A2',(c,u)=>eceYakin(c,u,{emotion:'yorgun',duyguOnce:'baygin',duyguK:ss(.2,1.2,u),yaw:K(u,[[.0,.1],[.5,.35,'out'],[2.1,.35],[2.6,-.05,'io'],[4.6,0],[5.3,.4,'out']]),lookX:K(u,[[.0,0],[.2,.9,'out'],[1.9,.9],[2.15,0,'out'],[4.7,0],[4.9,.9,'out']]),lookY:.05,tilt:K(u,[[0,-5],[1.4,-2],[2.6,4,'io'],[5,1]]),sweat:false,bastan:0},{cek:lerp(.93,.96,ss(0,1,Math.sin(u*1.5)*.5+.5)),titre:.2}));
/* A3 ── omzunun üstünden: açık kapı, boş koridor */
const camK=(ek={})=>kam({x:-.55,y:1.32,z:3.25,yaw:160,f:1120,sy:-40,...ek});
cek('A3',(c,u,d)=>{const cam=kamK(u,[[0,{x:-.55,z:3.3}],[2.3,{x:-.5,z:3.12}]],{y:1.3,yaw:157,f:1180,sy:-60});const lam=[1,1,1,noise(u*9,3)>-.1?1:.1,1];const ac=lerp(.44,.6,ss(0,2,u));c.save();elde(c,u,7,.8);odaCiz(c,cam,{ac,lam});
 isikHaritasi(c,cam,'#222c4a',[zemIsik(.8),{p:[-.1,.95,3.35],r:1.7,renk:'255,166,92',g:.3},...korIsigi(cam,1,.5),{p:[1,1.2,-6],r:3.4,renk:KOR,g:.6},{p:[-1.2,1.6,1],r:1.7,renk:AY,g:.32}]);const e=yer(cam,O.kx0-.255,1.3,.02);isin(e.x,e.y,e.s*.22,'255,50,36',.8);
 hac(c,cam,[[O.kx0,O.kh,0],[O.kx1,O.kh,0],[.8,0,1.9],[-.3,0,1.9]],KOR,.13);
 toz(c,u,.4,KOR);c.restore()});
/* A4 ── kendini ikna eder, sonra ağzından kaçar */
cek('A4',(c,u)=>{const son=ss(4.05,4.35,u);eceYakin(c,u,{emotion:u<2.5?'yorgun':u<4.05?'korkuGercek':'dehsetGercek',duyguOnce:u<2.5?'yorgun':u<4.05?'yorgun':'korkuGercek',duyguK:u<2.5?1:u<4.05?ss(2.4,2.7,u):son,yaw:K(u,[[0,.15],[.4,-.05,'io'],[1.9,0],[2.5,.4,'out'],[3.7,.42],[4.05,0,'out']]),lookX:K(u,[[0,.6],[.2,0,'out'],[1.8,0],[2.0,.95,'out'],[3.8,.95],[3.95,0,'out'],[6.0,0],[6.1,.9,'out']]),tilt:K(u,[[0,2],[1.2,6],[1.9,5],[2.5,-3,'out'],[4.1,0,'out']]),eyesClosed:K(u,[[.55,0],[.9,.75,'io'],[1.8,.85],[2.0,0,'out']]),omuzKalk:son*.7,titre:son*.5},{cek:K(u,[[0,.96],[4.05,.95],[4.35,1.07,'out'],[6.4,1.05]]),titre:son},{cam:kamK(u,[[0,{z:1.95}],[6.4,{z:2.13}]],{x:-.75,y:1.2,yaw:0,f:1560,sy:-270}),ad:Math.round(u*30)})});
/* A5 ── koridor: ışıklar tek tek söner, her sönüşte bir şey daha yakında */
const SON=[.95,1.5,2.0,2.45,2.95];
cek('A5',(c,u)=>{const cam=kamK(u,[[0,{z:2.2}],[5.4,{z:1.75}]],{x:.72,y:1.25,yaw:176,f:1500,sy:-40});const lam=[4,3,2,1,0].map(i=>u<SON[i]-.12?1:u<SON[i]?(noise(u*40,i)>0?1:.15):0);const n=lam.filter(x=>x>.5).length;
 // duruşlar: her söndükten sonra bir lamba boyu yaklaşır (yalnız ışık varken görünür)
 const DR=[[-13.2,.0],[-11,.12],[-8.2,.3],[-5.6,.28],[-3.1,.2]];const kx=5-n;
 c.save();elde(c,u,9,.7);odaCiz(c,cam,{ac:.86,lam,disari:()=>{if(kx>0&&kx<5){const [z,dx]=DR[kx];const [kk,kc]=katman();ile(kc,()=>can(cam,1+dx,z,{kalca:[0,-1.35],egil:26,bas:[.45,-2.3],basA:kx%2?34:-28,elL:[-.35,-.3],elR:[.7,-.35],gozIsik:.5,seg:0},u));c.save();c.filter='brightness(.2)';c.drawImage(kk,0,0);c.restore()}}});
 const L=[];for(let i=0;i<5;i++)if(lam[i]>.01){const z=[-1.6,-4.6,-7.6,-10.6,-13.6][i];L.push({p:[1,2.2,z],r:2.6,renk:KOR,g:.8*lam[i]},{p:[1,.2,z],r:1.7,renk:KOR,g:.5*lam[i],oy:.5})}
 const g=lam[0];isikHaritasi(c,cam,lerp(0,1,g)>.5?'#1c243a':'#0c1120',[...L,...korIsigi(cam,.75*g,.8),{p:[.2,1.4,1.2],r:1.5,renk:AY,g:.22}]);
 const e=yer(cam,O.kx0-.255,1.3,.02);isin(e.x,e.y,e.s*.2,'255,50,36',.85);
 // zifiri: iki küçük göz
 const gz=ss(3.35,3.6,u);if(gz>0){const q=yer(cam,1.02,1.62,-.9),kp=(u>4.85&&u<4.98)?.08:1;for(const s of[-1,1]){isin(q.x+s*30,q.y+s*4,34,SARI,.75*gz*kp);boya(elips(q.x+s*30,q.y+s*4,5.2,5.2*kp),'#fff0d0',gz)}}
 toz(c,u,.22);c.restore()});
/* AD ── başlık: kapı tabelası */
cek('AD',(c,u)=>{c.fillStyle='#04060b';c.fillRect(0,0,W,H);const g=u<.08?.9:u<.14?.15:u<.3?1:u<.36?.3:1,a=g*(1-ss(1.8,2,u));grup(W/2,H*.46+Math.sin(u*2)*2,Math.sin(u*2.3)*.008,1,1,()=>{c.globalAlpha=1;isin(0,0,760,'90,200,150',.34*a,'screen',420);
  for(const s of[-1,1])cizgi([[s*300,-140],[s*300,-900]],'#1a2226',7,{sabit:1});kpart(kutu(-430,-150,860,300,20),'#12382c',{r:30,kw:6});kpart(kutu(-404,-124,808,248,12),a>.5?'#1f7a58':'#164a38',{r:24,kw:4});
  c.textAlign='center';c.textBaseline='middle';c.globalAlpha=Math.max(.2,a);c.shadowColor='rgba(150,255,210,.9)';c.shadowBlur=34*a;c.fillStyle='#eafff4';c.font=`700 138px ${FONT}`;c.fillText('ZİYARET SAATİ',0,-8);c.shadowBlur=0;c.font=`600 44px ${FONT}`;c.fillStyle='rgba(234,255,244,.8)';c.fillText('7/24 · BÖLÜM 21',0,86)})});
/* B1 ── parmaklar pervaza tek tek dolanır */
cek('B1',(c,u)=>{const cam=kamK(u,[[0,{x:.35,z:1.25}],[3,{x:.42,z:1.08}]],{y:1.62,yaw:172,f:1500,sy:0});c.save();elde(c,u,11,.6);odaCiz(c,cam,{ac:1,lam:KAPALI});
 isikHaritasi(c,cam,'#3a4568',[{p:[.2,1.8,.6],r:1.0,renk:AY,g:.6},{poly:[[[O.kx0+.0,0,0],[O.kx1,0,0],[O.kx1,2.1,0],[O.kx0,2.1,0]]],renk:'0,0,0',g:.01},{p:[.295,1.3,.02],r:.35,renk:'255,46,34',g:.7}]);
 const e=yer(cam,O.kx0-.255,1.3,.02);isin(e.x,e.y,e.s*.12,'255,58,40',.8);
 // karanlık kapı boşluğu
 c.save();c.filter='blur(6px)';c.globalAlpha=.86;c.fillStyle='#04060c';c.fill(P3(cam,[[O.kx0,0,0],[O.kx1,0,0],[O.kx1,O.kh,0],[O.kx0,O.kh,0]]));c.restore();
 // sıra: dört parmak tek tek (serçeden işarete), sonra el sıkılır, pervaz gıcırdar
 const s=yer(cam,O.kx0,1.6,0).s;for(let i=0;i<4;i++){const k=ss(0,1,(u-.35-i*.42)/.26),sk=ss(1.95,2.3,u)*.03;if(k<=0)continue;const y0=1.86-i*.085-sk*i*.2;const boy=[.4,.5,.52,.44][i];const P=[];const kp=lerp(.2,1,k);for(let j=0;j<=16;j++){const v=j/16;const dis=Math.sin(Math.min(1,v*1.25)*Math.PI*.5);const x=O.kx0+.1-(.1+boy*.78*v)*kp,z=.05+.07*Math.sin(v*Math.PI)*(1.2-k*.4)+(1-k)*.12*v;const yy=y0+(.075*Math.min(1,v/.36)-.05*Math.max(0,(v-.36)/.32)*(v<.68?1:.32/.32)-.0*v)-(v>.68?(v-.68)*.62:0)+(1-k)*.09-i*.012*v;const q=yer(cam,x,yy,z);P.push([q.x,q.y])}
  const kal=v=>s*(.0115+.0035*Math.exp(-Math.pow((v-.36)/.05,2))+.003*Math.exp(-Math.pow((v-.68)/.05,2)))*(1-.8*Math.pow(v,5));
  c.save();c.translate(s*.012,s*.03);c.filter='blur(7px)';c.globalAlpha=.5*k;c.fillStyle='#0a0e1c';c.fill(serit(P,kal));c.restore();isiklar({ga:.7},()=>kpart(serit(P,kal),'#24232a',{r:s*.014,kw:3.4,k:'#0a090c',pa:1.5,dus:0}));cizgi(P.slice(9),'rgba(217,210,192,.75)',s*.007)}
 if(u>2.0)for(let i=0;i<9;i++){const q=u-2.0-hash(i)*.3;if(q>0){const e=yer(cam,O.kx0-hash(i+2)*.18,1.6-hash(i+5)*.2-q*q*2.2,.06);boya(elips(e.x,e.y,3+hash(i)*5,2+hash(i+1)*3,q*9),'#b9c0b4',.8)}}
 toz(c,u,.3);c.restore()});
/* B2 ── eğilerek sığar, doğrulur, başı tavana değer, boynu kırılır */
cek('B2',(c,u)=>{const cam=kamK(u,[[0,{x:-.62,z:3.25,sy:-20}],[2.4,{x:-.6,z:3.3,sy:60}],[4.6,{x:-.62,z:3.4,sy:230}]],{y:1.12,yaw:161,f:1010});c.save();const vur=Math.exp(-Math.max(0,u-3.05)*9)*(u>3.05?1:0);elde(c,u,13,.8);c.translate(0,vur*16*Math.sin(u*70));
 const P=K(u,[[0,{z:-.75,kx:0,ky:-1.12,eg:58,bx:.25,by:-1.35,ba:-14}],[.9,{z:-.3,kx:0,ky:-1.12,eg:62,bx:.18,by:-1.5,ba:12},'io'],[1.8,{z:.45,kx:-.05,ky:-1.2,eg:46,bx:.1,by:-1.75,ba:-8},'io'],[2.4,{z:.6,kx:-.05,ky:-1.3,eg:30,bx:.05,by:-2.05,ba:0},'io'],[3.05,{z:.62,kx:0,ky:-1.55,eg:12,bx:.2,by:-2.42,ba:6},'in'],[3.2,{z:.62,kx:0,ky:-1.55,eg:12,bx:.28,by:-2.38,ba:30},'out'],[3.75,{z:.62,kx:0,ky:-1.55,eg:12,bx:.3,by:-2.36,ba:34}],[3.95,{z:.62,kx:0,ky:-1.55,eg:13,bx:.42,by:-2.3,ba:84},'out'],[4.6,{z:.62,kx:0,ky:-1.55,eg:13,bx:.42,by:-2.3,ba:82}]]);
 const x=lerp(1.0,.72,ss(.6,2.2,u)),ad=u*2.6;const poz={kalca:[P.kx,P.ky],egil:P.eg,bas:[P.bx,P.by],basA:P.ba,ayL:[-.12,-.1*Math.max(0,Math.sin(ad))*(u<2.3?1:0)],ayR:[.26,-.1*Math.max(0,-Math.sin(ad))*(u<2.3?1:0)],elL:K(u,[[0,[-.62,-1.55]],[1.7,[-.75,-1.35],'io'],[2.6,[-.72,-.62],'io'],[4.6,[-.7,-.6]]]),pL:{a:K(u,[[0,2.4],[2.6,1.6]]),k:.25},elR:K(u,[[0,[.5,-1.2]],[1.4,[.8,-1.05],'io'],[2.6,[.75,-.7],'io'],[4.6,[.73,-.66]]]),gozIsik:.85,agiz:.04,arkaKol:u>2.6?[-1,1]:[]};
 const iceri=P.z>-.4;odaCiz(c,cam,{ac:1,lam:KAPALI,disari:()=>{if(!iceri)can(cam,x,P.z,poz,u)}});
 if(iceri){}
 isikHaritasi(c,cam,'#24346a',[zemIsik(1.2),{p:[-.1,.6,2.6],r:1.7,renk:'255,166,92',g:.42},{p:[.9,1.6,.4],r:1.8,renk:AY,g:.4},{p:[-1.2,1.8,1],r:1.5,renk:AY,g:.4},{p:[.295,1.3,.02],r:.5,renk:'255,46,34',g:.7}]);const e=yer(cam,O.kx0-.255,1.3,.02);isin(e.x,e.y,e.s*.2,'255,50,36',.8);
 if(u>3.05)for(let i=0;i<22;i++){const q=u-3.05-hash(i)*.4;if(q>0){const e=yer(cam,x+.2+(hash(i+2)-.5)*.6,2.78-q*q*2-.1*q,P.z+(hash(i+9)-.5)*.3);boya(elips(e.x,e.y,2+hash(i)*5,2+hash(i+1)*3,q*6),'#c9d0c8',.75*(1-ss(.8,1.2,q)))}}
 c.save();c.filter='blur(3px)';c.restore();if(iceri)lit(()=>can(cam,x,P.z,poz,u),{siyah:.3,ortam:'#3c4674',L:[{yon:[-.9,.6],renk:SICAK,g:.95*ss(.5,2.2,u)+.15,en:110,yum:90},{yon:[.7,-1],renk:'120,160,245',g:.4,en:60,yum:50}],kenar:[{yon:[.5,-1],renk:'170,205,255',g:.9,en:6,yum:4},{yon:[-1,.3],renk:'255,190,120',g:.7*ss(.8,2.4,u),en:6,yum:4}]});c.save();c.filter='blur(3px)';lit(()=>yatakAyak(cam),{ortam:'#4a5480',L:[{yon:[.3,1],renk:SICAK,g:.8,en:14,yum:10}],kenar:[{yon:[0,-1],renk:AY,g:.6,en:4}]});huzme(c,cam,.9);toz(c,u,.4);c.restore()});
/* B3 ── iki çekim: yatağın üstüne kemer gibi eğilir */
const camIki=(ek={})=>kam({x:2.55,y:1.2,z:2.3,yaw:-88,f:1420,sy:40,...ek});
const kemer=(k,ek={})=>({kalca:[lerp(-.25,-.12,k),lerp(-1.5,-1.62,k)],egil:lerp(10,50,k),bas:[lerp(.35,1.42,k),lerp(-2.42,-1.98,k)],basA:lerp(60,26,k),elL:[lerp(-.2,.42,k),lerp(-.8,-.78,k)],elR:[lerp(.45,1.18,k),lerp(-.8,-.86,k)],pL:{a:1.5,k:.2},pR:{a:1.45,k:.25,boy:.75},ayL:[-.42,0],ayR:[0,0],dizYon:-1,gozIsik:.8,agiz:.03,arkaKol:[-1,1],...ek});
const CAN=(g=1)=>({siyah:.3,ortam:'#4c5684',L:[{yon:[.9,.75],renk:SICAK,g:.95*g,en:150,yum:130},{yon:[-.4,-1],renk:'120,160,245',g:.5,en:70,yum:60}],kenar:[{yon:[-.4,-1],renk:'170,205,255',g:.95,en:7,yum:4},{yon:[1,.5],renk:'255,190,120',g:.75*g,en:7,yum:5}]});
const ikili=(c,u,cam,cp,ep,yo,o={})=>{const g=o.lamba??1;c.save();elde(c,u,15,.7);c.drawImage(onbellek(o.ad+'i'+g,x=>{kabuk(x,cam,{});isikHaritasi(x,cam,'#27325a',[zemIsik(1.1),lamH(1.1*g),{p:[-1.4,1.7,2.2],r:1.5,renk:AY,g:.5},{p:[0,1.6,3.5],r:1.2,renk:AY,g:.6}],{sicak:.5})}),0,0);
 // duvarda dev gölge: YOK (gerçek olmayanın gölgesi yoktur) · yalnız Ece'nin gölgesi düşer
 {const e=yer(cam,-1.49,1.02,2.62);c.save();c.filter='blur(16px)';c.globalAlpha=.4;c.fillStyle='#080c22';c.fill(elips(e.x,e.y,e.s*.2,e.s*.27));c.restore()}
 yatakta(c,cam,ep,u,yo,{...o,ek:{ortam:'#525c8a',L:[{yon:[1,.15],renk:SICAK,g:.9*g,en:60,yum:46},{yon:[-1,-.6],renk:'120,160,245',g:.4,en:40,yum:30}]}});lit(()=>can(cam,-.72,1.3,cp,u),CAN(g));o.on?.();huzme(c,cam,1.1);toz(c,u,.5);c.restore()};
cek('B3',(c,u)=>{const k=K(u,[[0,0],[.35,0],[2.1,1,'io'],[3,1.02]]);ikili(c,u,camIki(),kemer(k),{emotion:'dehsetGercek',kolGizle:'ikisi',yaw:-.7,lookX:-.8,lookY:-.8,tilt:7*k,omuzKalk:.8,titre:.7,pale:.5},{cek:.98,titre:1},{ad:'iki',tut:0,lamba:.8})});
/* B4 ── Ece'nin gözünden: maske, dikey ağız açılır */
const yuzPlan=(c,u,p,o={})=>{const cam=kam({x:-.7,y:1.1,z:2.9,yaw:180,f:900,sy:430});c.save();elde(c,u,17,1);c.save();c.filter='blur(7px)';c.drawImage(onbellek('yp',x=>{kabuk(x,cam,{ac:1,lam:KAPALI});isikHaritasi(x,cam,'#1c2a58',[zemIsik(.7),{p:[-.4,.4,2.0],r:1.5,renk:'255,160,90',g:.3},{p:[0,1.5,.4],r:1.6,renk:AY,g:.45},{p:[-1.4,1.7,1],r:1.4,renk:AY,g:.35},{p:[.295,1.3,.02],r:.7,renk:'255,46,34',g:.8}],{sicak:.5})}),0,0);c.restore();
 const S=o.S||1150,yr=f=>{const c=R.ctx;c.save();c.translate(W/2+(o.x||0),H*.44+(o.y||0));c.scale(S,S);f();c.restore()};
 lit(()=>yr(()=>ustGovde({bas:[0,0],elL:o.elL,elR:o.elR},R.t)),{siyah:.3,ortam:'#46507e',L:[{yon:[.6,1],renk:SICAK,g:.8,en:90,yum:70},{yon:[-.7,-.8],renk:'120,160,245',g:.4,en:70,yum:60}],kenar:[{yon:[-.6,-1],renk:'165,202,255',g:.85,en:7,yum:4},{yon:[.8,.6],renk:'255,195,125',g:.6,en:6,yum:4}]});
 lit(()=>yr(()=>{R.ctx.rotate(o.a||0);maske({ince:.012,gozIsik:.75,...p,agiz:(p.agiz||0)+agizli('can',u)*1.15},R.t)}),{ortam:'#56608e',L:[{yon:[.55,1],renk:'255,184,112',g:.95,en:300,yum:230},{yon:[-.8,-.8],renk:'120,160,245',g:.45,en:150,yum:130}],kenar:[{yon:[-.6,-1],renk:'175,208,255',g:.95,en:10,yum:6},{yon:[.7,.8],renk:'255,200,130',g:.8,en:9,yum:6}]});
 if(o.on)lit(()=>yr(o.on),{ortam:'#6670a0',L:[{yon:[.3,1],renk:'255,196,128',g:.85,en:170,yum:140},{yon:[-.6,-1],renk:'130,170,250',g:.4,en:90,yum:70}],kenar:[{yon:[-.5,-1],renk:'175,208,255',g:.8,en:7,yum:5}]});o.son?.();toz(c,u,.45);c.restore()};
const tirnak=P=>{const c=R.ctx,q=new Path2D();P.forEach((p,j)=>j?q.lineTo(...p):q.moveTo(...p));c.save();c.lineCap='round';c.strokeStyle='#121116';c.lineWidth=.026;c.stroke(q);c.strokeStyle='#d9d2c0';c.globalAlpha=.55;c.lineWidth=.007;c.stroke(q);c.restore()};
cek('B4',(c,u)=>{const yk=K(u,[[0,0],[1.9,1,'io'],[2.35,1],[2.6,.55,'out'],[4.4,.5]]),ag=K(u,[[.35,.02],[1.0,.5,'io'],[1.85,2.3,'in'],[2.2,2.35],[2.42,.05,'out']]);yuzPlan(c,u,{agiz:ag,goz:[noise(u*2,3)*.4,.55],kapak:K(u,[[2.4,0],[2.7,.45,'out']]),kas:K(u,[[2.4,0],[2.75,.8,'out']])},{S:lerp(660,1240,yk),y:lerp(-60,30,yk),a:K(u,[[0,-.2],[1.9,.02,'io'],[2.5,.02],[2.9,.2,'io']]),son:()=>{if(ag>.8)isin(W/2,H*.5,420,'200,215,235',.05*ag)}})});
/* B5 ── eli boş gelinmez */
cek('B5',(c,u)=>{const gir=K(u,[[.25,0],[1.0,1.06,'out'],[1.25,1,'io']]);const sal=Math.sin((u-.6)*6.4)*.16*Math.exp(-Math.max(0,u-.6)*1.1)*gir;const x=lerp(.98,.4,gir),y=lerp(.5,.0,gir);yuzPlan(c,u,{goz:[.2,K(u,[[.2,.2],[.6,.8,'out'],[1.9,.8],[2.2,.35,'out']])],kapak:.4,kas:.8},{S:730,x:-110,y:-90,a:K(u,[[0,.12],[1,.05],[2.2,.24,'io']]),elR:[x+.1,y-.14],on:()=>{const c=R.ctx;const e=elips(x+.1,y-.14,.04);part(e,'#3a3842',{r:.03});c.save();c.translate(x,y);c.scale(.0021,.0021);muzPoset(sal);c.restore();for(let i=0;i<4;i++)tirnak(egri3([x+.1,y-.13],[x+.06-i*.012,y-.2+i*.02],[x-.06-i*.01,y-.09+i*.022],[x+.03-i*.004,y+.045+i*.02],12))}})});
/* B6 ── yalnız gözler */
cek('B6',(c,u)=>eceYakin(c,u,{emotion:'supheli',duyguOnce:'korkuGercek',duyguK:ss(.1,.5,u),yaw:.12,lookX:K(u,[[0,.2],[.15,.5,'out'],[1.5,.5],[1.65,.1,'out']]),lookY:K(u,[[0,-.5],[.2,.35,'out'],[1.5,.35],[1.7,-.6,'out']]),tilt:K(u,[[0,0],[.5,-7,'out']]),omuzKalk:.5,pale:.3},{cek:K(u,[[0,1.09],[.45,1.0,'io'],[2,1.0]]),titre:.4},{cam:kam({x:-.75,y:1.2,z:2.05,yaw:0,f:1620,sy:-290}),ad:'b6',kor:.6}));
/* B7 ── kutuyu çevirip etiketi okur */
cek('B7',(c,u)=>{const y=K(u,[[0,.62],[.4,.36,'out']]),d=K(u,[[0,.5],[.45,-.08,'out'],[.7,.03,'io'],[1.6,.0]]);yuzPlan(c,u,{goz:[.55,K(u,[[0,.7],[1.5,.75],[1.7,.2,'out']])],kapak:.5,kas:.4},{S:730,x:-100,y:-90,a:.16,elR:[.46,y+.16],on:()=>{const c=R.ctx;const e=elips(.46,y+.15,.04);part(e,'#3a3842',{r:.03});c.save();c.translate(.33,y+.16);c.rotate(d);c.scale(.0018,.0018);meyveSuyu();c.restore();for(let i=0;i<4;i++)tirnak(egri3([.46,y+.15],[.5,y+.02+i*.035],[.41,y-.05+i*.055],[.235+i*.006,y+.0+i*.055],12))}})});
/* B8 ── yorganı bırakır */
cek('B8',(c,u)=>eceYakin(c,u,{emotion:'alayci',duyguOnce:'supheli',duyguK:ss(.0,.35,u),yaw:K(u,[[0,.1],[.35,-.2,'io'],[2,-.15],[2.4,.1,'io']]),lookX:K(u,[[0,.3],[.2,-.2,'out'],[1.9,-.1],[2.1,.4,'out']]),lookY:K(u,[[0,0],[.25,.2],[2.1,-.3,'out']]),tilt:K(u,[[0,-4],[.5,6,'io'],[2.7,4]]),omuzDus:.6,breath:1.4},{cek:K(u,[[0,1.0],[.25,.98],[.6,.74,'out'],[.72,.76],[2.7,.76]]),titre:0},{tutB:1,cam:kam({x:-.75,y:1.2,z:1.95,yaw:0,f:1560,sy:-270}),ad:''}));
/* B9 ── kapıya döner: "Dedim ben size!" */
cek('B9',(c,u)=>{const cam=kamK(u,[[0,{x:.45,z:3.3}],[2.1,{x:.5,z:3.15}]],{y:.95,yaw:170,f:1010,sy:190});c.save();elde(c,u,19,.8);odaCiz(c,cam,{ac:1,lam:KAPALI});
 const dn=K(u,[[0,0],[.42,1,'back']]),kiz=agizli('can',u),el_=K(u,[[0,0],[.55,1,'out'],[.8,.82,'io'],[1.05,1,'out'],[1.3,.85,'io'],[1.9,.4,'io']]);isikHaritasi(c,cam,'#24346a',[zemIsik(1.2),{p:[-.1,.6,2.4],r:1.6,renk:'255,166,92',g:.4},{p:[.6,1.7,.3],r:1.9,renk:AY,g:.5},{p:[-1.2,1.8,1],r:1.5,renk:AY,g:.35},{p:[.295,1.3,.02],r:.5,renk:'255,46,34',g:.6}]);lit(()=>can(cam,.4,1.2,{kalca:[-.05,-1.58],egil:-6,bas:[lerp(-.42,.2,dn),-2.42+.04*kiz],basA:lerp(-34,20,dn)+kiz*5,elL:[-.5,-.8],arkaKol:[1],elR:[lerp(.42,.86,el_),lerp(-.95,-1.72,el_)],pR:{a:lerp(1.4,-.5,el_),k:.7,boy:.75},gozIsik:.85,kas:-.9,kapak:.1,goz:[.7*dn,.6*dn]},u),{siyah:.3,ortam:'#48527e',L:[{yon:[-.9,.7],renk:SICAK,g:.95,en:130,yum:110},{yon:[.6,-1],renk:'120,160,245',g:.45,en:70,yum:60}],kenar:[{yon:[.5,-1],renk:'170,205,255',g:.9,en:6,yum:4},{yon:[-1,.3],renk:'255,190,120',g:.7,en:6,yum:4}]});huzme(c,cam,.8);
 const e=yer(cam,O.kx0-.255,1.3,.02);isin(e.x,e.y,e.s*.2,'255,50,36',.8);toz(c,u,.4);c.restore()});
/* B10 ── üç külah + şeftalili kutu */
cek('B10',(c,u)=>{const cam=kamK(u,[[0,{z:1.55}],[4,{z:1.32}]],{x:.98,y:.3,yaw:180,f:1500,sy:140});c.save();elde(c,u,23,.6);odaCiz(c,cam,{ac:1,lam:KAPALI});
 c.save();c.globalAlpha=.6;c.fillStyle='#070b18';c.fill(P3(cam,[[-.5,-.3,-.13],[2.5,-.3,-.13],[2.5,O.kh+.6,-.13],[-.5,O.kh+.6,-.13]]));c.restore();
 const kut=K(u,[[2.35,0],[2.9,1,'back']]);c.save();c.clip(P3(cam,[[O.kx0,-.2,0],[O.kx1,-.2,0],[O.kx1,2.1,0],[O.kx0,2.1,0]]));isikHaritasi(c,cam,'#22305c',[{p:[.9,1.2,-.6],r:1.6,renk:AY,g:.5},{p:[.7,.0,.9],r:.8,renk:'255,166,92',g:.3},{p:[.3,1.0,.4],r:.7,renk:'255,60,44',g:.25}]);lit(()=>[[2,1.28,0],[1,1.0,.5],[0,.76,.95]].forEach(([v,hx,g0],i)=>{const g=K(u,[[g0,0],[g0+.55,1,'soft']]),hz=g>0&&g<1?1:0,ut=ss(g0+.6,g0+1,u);const x=lerp(O.kx0-.22,hx,g);kisiYer(cam,x,0,-.06-.05*(2-i),()=>{const git=v==0;if(git&&kut>.01)grup(-122+70*(1-kut),-86-8*kut,.1*(1-kut)-.06,.52*Math.min(1,kut),.52*Math.min(1,kut),()=>meyveSuyu({ad:'ŞEFTALİ',sef:1}));cuce({v,kafa:lerp(-.8,git?lerp(0,.9,ss(2.1,2.4,u)*(1-ss(3.1,3.3,u))):v==1?.5:-.1,ut),egil:4*ut,adim:u*13,hiz:hz,kol:'yan',kol2:git?'uzan':undefined,kolK:git?kut*.8:0},R.t,{s:1.3})})}),{ortam:'#5a6494',L:[{yon:[-.7,-.2],renk:'255,190,120',g:.9,en:120,yum:100},{yon:[1,-.8],renk:'130,170,250',g:.4,en:60,yum:50}],kenar:[{yon:[0,-1],renk:'170,205,255',g:.8,en:6,yum:4},{yon:[-1,-.2],renk:'255,205,140',g:.65,en:6,yum:4}]});c.restore();
 // önde canavarın bacakları: bulanık
 c.save();c.filter='blur(9px)';for(const [x,k]of[[.62,-1],[1.5,1]]){const a=yer(cam,x,0,.75),b=yer(cam,x+.05*k,1.2,.75);cizgi([[a.x,a.y],[(a.x+b.x)/2-14,(a.y+b.y)/2],[b.x,b.y]],'#14151d',a.s*.075,{sabit:1})}c.restore();
 {const g=c.createLinearGradient(0,H*.8,0,H);g.addColorStop(0,'rgba(5,8,22,0)');g.addColorStop(.5,'rgba(5,8,22,.72)');g.addColorStop(1,'rgba(5,8,22,.9)');c.fillStyle=g;c.fillRect(-60,H*.8,W+120,H*.2+60)}toz(c,u,.35);c.restore()});
export const kareCiz=kare,SURE=sure();export {CEKIM};export const ZAMAN=Object.fromEntries([...CEKIM.map(s=>[s.ad,s.b]),['D',SURE]]);
