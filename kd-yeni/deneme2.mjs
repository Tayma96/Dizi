import {createCanvas,R,W,H,isikla} from './motor.mjs';import {ciz} from './karakter.mjs';import {sahne,son} from './mekan.mjs';import fs from 'fs';
const c=createCanvas(W*2,H),x=c.getContext('2d');R.t=1.2;const S=process.argv[2];
const kare=(f,i)=>{const k=createCanvas(W,H),y=k.getContext('2d');R.ctx=y;const t=performance.now();f();son(k);console.log(performance.now()-t);x.drawImage(k,i*W,0)};
const K4=()=>[{ay:[-560,40,260],ciz:()=>ciz('gobek',()=>({x:-560,y:40}),1.2)},{ay:[-90,30,170],ciz:()=>ciz('kurye',()=>({x:-90,y:30,yaw:.3}),1.2)},{ay:[270,40,130],ciz:()=>ciz('kiz',()=>({x:270,y:40,yaw:-.4,elL:[-90,-660]}),1.2)},{ay:[640,40,210],ciz:()=>ciz('teyze',()=>({x:640,y:40,yaw:-.3,agiz:{s:.6},orgu:[['#cfc3dc',240]]}),1.2)}];
kare(()=>sahne({x:30,y:-820,z:.62},{kar:K4()}),0);
kare(()=>sahne({x:-560,y:-700,z:1.55},{bulanik:9,kar:[{ay:[-560,40,260],ciz:()=>ciz('gobek',()=>({x:-560,y:40,agiz:{s:1,o:.5},goz:{y:-.2},elL:[-120,-470],hL:{p:'tut'}}),1.2)}]}),1);
const o=createCanvas(W,H/2);o.getContext('2d').drawImage(c,0,0,W,H/2);fs.writeFileSync(S+'/s.png',o.toBuffer('image/png'));
