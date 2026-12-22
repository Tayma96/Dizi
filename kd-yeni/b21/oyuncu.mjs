// Bölüm 21 oyuncuları = dizinin 20 bölümlük kendi çizimleri. ayak ortası (0,0), yukarı eksi, tam boy yetişkin ~1000 birim.
import {R,FPS} from '../motor.mjs';import {karakterSvg,yaratikSvg,oyuncu,cuceSvg,guvercinSvg} from './kopru/rig.mjs';import {svgCiz} from './kopru/svgciz.mjs';
const GOLGE=n=>!(n.t=='ellipse'&&/^(#000|rgba\(0,0,0)/.test(n.a.fill||'')&&+n.a.cy>930&&+n.a.rx>60); // rig'in zemin gölgesi: yeni sahne gölgesi var
export const oyna=(id,poz,t,o={})=>{const c=R.ctx;c.save();c.translate(o.x||0,o.y||0);const s=o.s||1;c.scale(s*(o.ayna?-1:1),s);c.translate(-200,-985);svgCiz(karakterSvg(id,poz,Math.round(t*FPS*2)/2,false,o.ek),{isik:o.isik??1,dus:o.dus,degis:(n,s)=>GOLGE(n)&&(o.degis?o.degis(n,s):true)});c.restore()};
// canavar: metre biriminde, 3,5 m; o.s = piksel/metre
export const canavar=(p,t,o={})=>{const c=R.ctx;c.save();c.translate(o.x||0,o.y||0);const s=o.s||300;c.scale(s*(o.ayna?-1:1),s);svgCiz(yaratikSvg({ph:0,t,...p},Math.round(t*FPS)),{birim:.0033,isik:o.isik??1,dus:o.dus});c.restore()};
export const cuce=(p,t,o={})=>{const c=R.ctx;c.save();c.translate(o.x||0,o.y||0);const s=o.s||1;c.scale(s*(o.ayna?-1:1),s);svgCiz(cuceSvg({t,...p},Math.round(t*FPS)),{isik:o.isik??1,dus:6,esik:12});c.restore()};
