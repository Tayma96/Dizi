// node render.mjs cikti.mp4 [olcek=1] [is=4] [bas] [son]  → sessiz video (paralel dilimler)
import {spawn,spawnSync} from 'child_process';import {fileURLToPath} from 'url';import fs from 'fs';
const me=fileURLToPath(import.meta.url),[,,out,ol='1',is='4',b='0',e='0',dilim]=process.argv;
const {SURE,kareCiz}=await import(process.env.BOLUM||'./bolum.mjs');const {createCanvas,W,H,FPS}=await import('./motor.mjs');const S=+e||SURE,F0=Math.round(+b*FPS),F1=Math.round(S*FPS);
if(dilim!==undefined){const k=+dilim,n=+is,a=F0+Math.floor((F1-F0)*k/n),z=F0+Math.floor((F1-F0)*(k+1)/n),s=+ol,w=Math.round(W*s/2)*2,h=Math.round(H*s/2)*2;
 const ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',`${w}x${h}`,'-r',FPS/(+(process.env.ADIM||1)),'-i','-','-c:v','libx264','-preset',s<1?'veryfast':'medium','-crf',s<1?'24':'15','-pix_fmt','yuv420p','-threads','1',out],{stdio:['pipe','inherit','inherit']});
 const c=createCanvas(w,h),x=c.getContext('2d');const AD=+(process.env.ADIM||1);for(let f=Math.ceil(a/AD)*AD;f<z;f+=AD){x.drawImage(kareCiz(f/FPS),0,0,w,h);const d=Buffer.from(x.getImageData(0,0,w,h).data.buffer);if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
else{const t=Date.now(),n=+is,P=[...Array(n)].map((_,i)=>out.replace('.mp4',`.p${i}.mp4`));await Promise.all(P.map((p,i)=>new Promise((r,j)=>spawn('node',[me,p,ol,is,b,e,i],{stdio:'inherit'}).on('close',c=>c?j(Error('dilim '+i)):r()))));
 fs.writeFileSync(out+'.txt',P.map(p=>`file '${p}'`).join('\n'));spawnSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',out+'.txt','-c','copy',out],{stdio:'inherit'});P.forEach(p=>fs.unlinkSync(p));fs.unlinkSync(out+'.txt');console.log('bitti',(Date.now()-t)/1000,'sn',F1-F0,'kare')}
