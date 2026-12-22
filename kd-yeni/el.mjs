// El: avuç + dört parmak + başparmak, tek silüet. Yerel eksen: +x parmak yönü, bilek (0,0). uz = el boyu.
import {serit,part,cizgi,egri3,Path2D,PathOp,R,lerp} from './motor.mjs';
// kıvrım: 0 düz, 1 tam kapalı. [işaret, orta, yüzük, serçe, başparmak açısı, yayılma]
export const EL={rahat:[.32,.4,.46,.5,.35,.25],acik:[0,.02,.03,.06,.95,1],isaret:[0,.92,.96,1,.25,0],yumruk:[1,1,1,1,-.1,0],tut:[.55,.58,.6,.62,.75,.1],kavra:[.72,.74,.76,.78,.55,0],yalvar:[.12,.1,.12,.2,.6,.5],tutku:[.4,.45,.55,.7,.6,.2]};
export const el=(x,y,aci,uz,poz,renk,o={})=>{const c=R.ctx,P=typeof poz=='string'?EL[poz]:poz,s=uz/100,yn=o.ayna?-1:1,kal=o.kalin||1;
 c.save();c.translate(x,y);c.rotate(aci);c.scale(s,s*yn);
 const kok=[[50,-17],[54,-5.5],[51,6.5],[45,17]],boy=[43,48,44,34],kl=[7.4,7.8,7.3,6.3];
 const parmak=i=>{const k=P[i],[bx,by]=kok[i],l=boy[i],a0=(i-1.4)*.13*P[5]+k*.12*(i-1.5)*.4;
  // kıvrılınca parmak kısalır ve avuca döner (yandan/önden 2D okunuş)
  const b1=a0+k*.5,b2=b1+k*1.5,b3=b2+k*1.1,seg=[.44,.32,.24].map(q=>q*l),q=[[bx-9,by*.98]];let px=bx,py=by;q.push([px,py]);
  for(const [a,g] of [[b1,seg[0]],[b2,seg[1]],[b3,seg[2]]]){const f=1-k*.12;px+=Math.cos(a)*g*f;py+=Math.sin(a)*g*f;q.push([px,py])}
  const ps=egri3(q[1],q[2],q[3],q[4],14);ps.unshift(q[0]);return {yol:serit(ps,u=>kl[i]*kal*lerp(1.02,.8,u)),ps}};
 const avuc=new Path2D();{const w=kal;avuc.moveTo(-8,-13*w);avuc.bezierCurveTo(10,-19*w,28,-25*w,50,-25*w);avuc.bezierCurveTo(60,-22*w,62,14*w,50,24*w);avuc.bezierCurveTo(32,27*w,14,20*w,-8,13*w);avuc.closePath()}
 const ta=-P[4]*.95-.1,tk=[16,-15*kal],t1=[tk[0]+Math.cos(ta)*20,tk[1]+Math.sin(ta)*17-2],t2=[t1[0]+Math.cos(ta+.45)*15,t1[1]+Math.sin(ta+.45)*15];
 const bas=serit(egri3([8,-6],tk,t1,t2,14),u=>kal*lerp(11,7,u));
 const G=[0,1,2,3].map(parmak),opt={r:14*kal,dus:o.dus??0,g:o.g};
 const arka=P[0]>.7&&P[3]>.7;
 // tek silüet: gölge parça parça değil bütüne düşer
 const tum=new Path2D();tum.addPath(avuc);G.forEach(g=>tum.op(g.yol,PathOp.Union));tum.op(bas,PathOp.Union);
 part(tum,renk,opt);const knt=y=>{if(o.kontur){c.save();c.strokeStyle=o.kontur;c.lineWidth=(o.konturW||4)/s;c.lineJoin='round';c.stroke(y);c.restore()}};knt(tum);
 // parmak araları, eklem kıvrımları, başparmak önde
 const cz=o.cizgi||'rgba(120,50,50,.55)';
 for(let i=1;i<4;i++){const a=G[i-1].ps,b=G[i].ps;const m=a.map((q,j)=>[(q[0]+b[Math.min(j,b.length-1)][0])/2,(q[1]+b[Math.min(j,b.length-1)][1])/2]).slice(0,P[i]>.6?11:9-Math.round(P[5]*7));if(m.length>2)cizgi(m,cz,2)}
 cizgi(egri3([10,-1],[24,-1],[30,-12],[26,-21],10),cz,1.8,{a:.6});
 if(P[4]<.7){part(bas,renk,{r:9*kal,g:.7,dus:3,dusA:.35});knt(bas)}
 if(o.tirnak){const uc=(ps,w)=>{const a=ps[ps.length-1],b=ps[ps.length-3],an=Math.atan2(a[1]-b[1],a[0]-b[0]);c.save();c.translate(a[0],a[1]);c.rotate(an);c.fillStyle=o.tirnak;c.beginPath();c.ellipse(1,0,w*1.15,w*.72,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(1,-w*.25,w*.7,w*.18,0,0,7);c.fill();c.restore()};if(R.mod!='eskiz')G.forEach((g,i)=>{if(P[i]<.6)uc(g.ps,5.4*kal)})}
 c.restore()};
