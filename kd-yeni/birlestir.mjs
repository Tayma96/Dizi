// node birlestir.mjs cikti.jpg sutun a.jpg b.jpg … : her dosya tek kare
import {createCanvas} from './motor.mjs';import {createRequire} from 'module';import fs from 'fs';const {loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
const [,,out,k,...F]=process.argv,I=await Promise.all(F.map(f=>loadImage(f))),w=I[0].width,h=I[0].height,K=Math.min(+k,F.length);const c=createCanvas(w*K,h*Math.ceil(F.length/K)),x=c.getContext('2d');I.forEach((m,i)=>x.drawImage(m,(i%K)*w,Math.floor(i/K)*h));fs.writeFileSync(out,c.toBuffer('image/jpeg',88));F.forEach(f=>fs.unlinkSync(f));
