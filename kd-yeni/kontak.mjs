// node kontak.mjs cikti.jpg ad:t ad:t ...   | küçük kontak sayfası
import {createCanvas} from './motor.mjs';import fs from 'fs';
const {CEKIM,SURE,kareCiz}=await import(process.env.BOLUM||'./bolum.mjs');const [,,out,...L]=process.argv;const w=+(process.env.G||270),h=w*16/9,n=L.length,k=+(process.env.K||7);const c=createCanvas(w*Math.min(n,k),h*Math.ceil(n/k)),x=c.getContext('2d');
L.forEach((l,i)=>{const [a,t]=l.split(':'),s=CEKIM.find(s=>s.ad==a);x.drawImage(kareCiz(s.b+ +t),(i%k)*w,Math.floor(i/k)*h,w,h);x.fillStyle='#000';x.font='16px sans-serif';x.fillText(l,(i%k)*w+4,Math.floor(i/k)*h+16)});
fs.writeFileSync(out,c.toBuffer('image/jpeg',86));if(process.env.L)console.log(SURE,CEKIM.map(s=>s.ad+'@'+s.b.toFixed(2)).join(' '));
