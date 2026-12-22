// Eski rig'in SVG çıktısını yeni motorun tuvaline çizer: şekil, renk, kontur AYNEN; üstüne yalnız ışık/gölge gelir.
import {R,part,Path2D} from '../../motor.mjs';
const oz=s=>{const o={};for(const a of s.matchAll(/([\w:-]+)="([^"]*)"/g))o[a[1]]=a[2];return o};
const oku=s=>{const kok={t:'root',a:{},c:[]},yg=[kok];const re=/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>|([^<]+)/g;let m;while((m=re.exec(s))){const u=yg[yg.length-1];if(m[5]!==undefined){if(m[5].trim())u.c.push({t:'#',s:m[5]});continue}if(m[1]){yg.pop();continue}const n={t:m[2],a:oz(m[3]),c:[]};u.c.push(n);if(!m[4])yg.push(n)}return kok};
const sayi=(v,d=0)=>v===undefined?d:parseFloat(v);
const donus=(c,s)=>{for(const m of s.matchAll(/(\w+)\(([^)]*)\)/g)){const v=m[2].split(/[\s,]+/).filter(Boolean).map(Number);if(m[1]=='translate')c.translate(v[0],v[1]||0);else if(m[1]=='scale')c.scale(v[0],v[1]??v[0]);else if(m[1]=='rotate'){const a=v[0]*Math.PI/180;if(v.length>2){c.translate(v[1],v[2]);c.rotate(a);c.translate(-v[1],-v[2])}else c.rotate(a)}else if(m[1]=='matrix')c.transform(...v);else if(m[1]=='skewX')c.transform(1,0,Math.tan(v[0]*Math.PI/180),1,0,0)}};
const yol=n=>{const a=n.a;let p;switch(n.t){case'path':return new Path2D(a.d);case'circle':p=new Path2D();p.arc(sayi(a.cx),sayi(a.cy),Math.max(0,sayi(a.r)),0,6.2832);p.closePath();return p;case'ellipse':p=new Path2D();p.ellipse(sayi(a.cx),sayi(a.cy),Math.max(0,sayi(a.rx)),Math.max(0,sayi(a.ry)),0,0,6.2832);p.closePath();return p;
 case'rect':p=new Path2D();{const r=sayi(a.rx,sayi(a.ry));r?p.roundRect(sayi(a.x),sayi(a.y),sayi(a.width),sayi(a.height),r):p.rect(sayi(a.x),sayi(a.y),sayi(a.width),sayi(a.height))}return p;case'line':p=new Path2D();p.moveTo(sayi(a.x1),sayi(a.y1));p.lineTo(sayi(a.x2),sayi(a.y2));return p;case'polygon':case'polyline':p=new Path2D();{const q=(a.points||'').trim().split(/[\s,]+/).map(Number);for(let i=0;i<q.length;i+=2)i?p.lineTo(q[i],q[i+1]):p.moveTo(q[i],q[i+1]);if(n.t=='polygon')p.closePath()}return p}};
// o: {isik:1 (gölge şiddeti), esik: ışık alacak en küçük parça (birim), dus: alttakine düşen gölge, degis:(n)=>true atla / renk değiştir, birim:1}
export const svgCiz=(markup,o={})=>{const c=R.ctx,B=o.birim||1,K={},say={i:0};const kok=oku(markup);const topla=n=>{if(n.a.id)K[n.a.id]=n;n.c.forEach(k=>k.t!='#'&&topla(k))};topla(kok);
 const gz=(n,st)=>{if(n.t=='defs'||n.t=='clipPath'||n.t=='#')return;const a=n.a;const s={...st};
  if(o.degis&&o.degis(n,s)===false)return;
  for(const [k,j]of[['fill','fill'],['stroke','stroke'],['stroke-width','sw'],['stroke-linecap','cap'],['stroke-linejoin','jn'],['fill-opacity','fo'],['stroke-opacity','so'],['stroke-dasharray','ds']])if(a[k]!==undefined)s[j]=a[k];
  c.save();if(a.transform)donus(c,a.transform);if(a.opacity!==undefined)s.al=st.al*sayi(a.opacity,1);
  if(a['clip-path']){const k=K[a['clip-path'].slice(5,-1)];if(k){const p=new Path2D();k.c.forEach(q=>{const y=yol(q);y&&p.addPath(y)});c.clip(p)}}
  if(n.t=='text'){c.globalAlpha=s.al;c.fillStyle=s.fill;c.font=`${s.fw||700} ${a['font-size']||12}px Barlow, BarlowX`;c.textAlign=a['text-anchor']=='middle'?'center':'left';c.fillText(n.c.map(x=>x.s||'').join(''),sayi(a.x),sayi(a.y))}
  const p=['g','svg','root','text','tspan'].includes(n.t)?null:yol(n);
  if(p){const dol=s.fill&&s.fill!='none',al=s.al*sayi(s.fo,1);
   if(dol&&al>0){const b=p.getBounds(),w=b[2]-b[0],h=b[3]-b[1],mn=Math.min(w,h);const kap=al>.98&&s.fill[0]=='#';
    if(R.mod!='eski'&&kap&&mn>(o.esik??17)*B&&(o.isik??1)>0){const r=Math.min(mn*.5,58*B);part(p,s.fill,{r,g:o.isik??1,pa:(o.pa??1)*.75,dus:o.dus===0?0:Math.min(mn*.16,(o.dus??11)*B),dusA:.42})}
    else{c.globalAlpha=al;c.fillStyle=s.fill;c.fill(p)}}
   if(s.stroke&&s.stroke!='none'){const w=sayi(s.sw,1);if(w>0){c.globalAlpha=s.al*sayi(s.so,1);c.strokeStyle=s.stroke;c.lineWidth=w;c.lineCap=s.cap||'butt';c.lineJoin=s.jn||'miter';if(s.ds)c.setLineDash(s.ds.split(/[\s,]+/).map(Number));c.stroke(p);if(s.ds)c.setLineDash([])}}}
  n.c.forEach(k=>gz(k,s));c.restore()};
 gz(kok,{fill:'#000',stroke:'none',al:1})};
