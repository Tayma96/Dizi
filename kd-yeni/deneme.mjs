import {createCanvas,R,W,H} from './motor.mjs';import {ciz} from './karakter.mjs';import fs from 'fs';
const S=process.argv[2]||'/tmp/x.png';
const c=createCanvas(1900,1500),x=c.getContext('2d');R.ctx=x;x.fillStyle='#e6ded2';x.fillRect(0,0,1900,1500);
R.t=1.2;const t0=performance.now();
ciz('gobek',()=>({x:330,y:1060,s:.95,elR:[150,-430],hR:{p:'tut',a:-.6}}),1.2);
ciz('kurye',()=>({x:830,y:1080,s:.95,yaw:.35,govYaw:.4,kasL:[-.5,.3],kasR:[-.5,.3],hR:{p:'yumruk'},agiz:{o:.8,w:1.1,s:-.4}}),1.2);
ciz('kiz',()=>({x:1290,y:1060,s:.95,yaw:-.35,goz:{o:1.15},kasL:[.8,-.2],kasR:[.8,-.2],elL:[-70,-600],hL:{p:'rahat'}}),1.2);
ciz('teyze',()=>({x:1660,y:1060,s:.95,agiz:{s:.7,w:1.1},orgu:[['#eeb23c',90],['#cfc3dc',160]]}),1.2);
console.log(performance.now()-t0);
// eller
import {el,EL} from './el.mjs';let i=0;for(const p in EL)el(120+230*(i++%8),1320,-.3,170,p,'#f7c9ad',{tirnak:i%2?'#ff5d8f':0});
const o=createCanvas(950,750);o.getContext("2d").drawImage(c,0,0,950,750);fs.writeFileSync(S,o.toBuffer('image/png'));
