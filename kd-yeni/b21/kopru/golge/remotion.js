// Remotion yerine geçen küçük katman: kare numarası dışarıdan verilir (eski rig'in kendisi değişmeden çalışır)
export const useCurrentFrame=()=>globalThis.__KARE||0;
export const useVideoConfig=()=>({fps:30,width:1080,height:1920,durationInFrames:9999});
export {interpolate} from '../../../../dizi-studio/node_modules/remotion/dist/esm/no-react.mjs';
export {random} from '../../../../dizi-studio/node_modules/remotion/dist/esm/no-react.mjs';
import React from 'react';
export const AbsoluteFill=p=>React.createElement('g',null,p.children);
export const staticFile=s=>s;export const Img=()=>null,Audio=()=>null,Sequence=p=>p.children,OffthreadVideo=()=>null,delayRender=()=>0,continueRender=()=>{},Freeze=p=>p.children;

// Easing: cubic-bezier + temel eğriler (Remotion ile aynı imza)
const bz=(x1,y1,x2,y2)=>t=>{if(t<=0)return 0;if(t>=1)return 1;let a=0,b=1,u=t;for(let i=0;i<24;i++){const x=3*u*(1-u)*(1-u)*x1+3*u*u*(1-u)*x2+u*u*u;if(x<t)a=u;else b=u;u=(a+b)/2}return 3*u*(1-u)*(1-u)*y1+3*u*u*(1-u)*y2+u*u*u};
export const Easing={linear:t=>t,ease:bz(.42,0,1,1),quad:t=>t*t,cubic:t=>t*t*t,poly:n=>t=>t**n,sin:t=>1-Math.cos(t*Math.PI/2),circle:t=>1-Math.sqrt(1-t*t),exp:t=>2**(10*(t-1)),bezier:bz,in:f=>f,out:f=>t=>1-f(1-t),inOut:f=>t=>t<.5?f(t*2)/2:1-f((1-t)*2)/2,back:(s=1.70158)=>t=>t*t*((s+1)*t-s),bounce:t=>t,elastic:()=>t=>t};
export const spring=()=>1,interpolateColors=(v,a,b)=>b[0];export const Internals={},continueRender2=0;export default {};
export const getInputProps=()=>({});export const useCurrentScale=()=>1,cancelRender=()=>{},getStaticFiles=()=>[],Composition=()=>null,Still=()=>null,Series=()=>null,Loop=p=>p.children,Video=()=>null;
