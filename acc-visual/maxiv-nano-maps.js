import {grid,simulation,displayIntensity,iterates,oneStep,positions} from './maxiv-nano-imaging.js';
import {clamp,lerp} from './maxiv-time.js';
const intensity=[[10,30,57],[26,71,123],[29,144,164],[72,208,170],[255,207,84],[255,252,225]];
const amp=[[24,57,103],[20,113,144],[31,169,162],[108,206,189],[224,240,246]];
const phase=[[41,41,101],[102,65,164],[207,89,128],[246,146,80],[255,222,165],[246,246,239],[157,210,235]];
const field=[[18,32,65],[63,103,158],[48,176,185],[249,229,138],[255,127,52]];
export function rgb(x,ramp){
 x=clamp(x)*(ramp.length-1);const j=Math.min(ramp.length-2,Math.floor(x));
 return ramp[j].map((v,k)=>Math.round(lerp(v,ramp[j+1][k],x-j)));
}
export function tone(kind,v){
 if(kind==='intensity')return rgb(displayIntensity(v),intensity);
 if(kind==='amp')return rgb((v-.4)/.6,amp);
 if(kind==='phase')return rgb((v+1.5)/1.8,phase);
 return rgb(v,field);
}
export function frameFor(s){
 const {key,iteration,phaseMix,u}=s;
 if(key==='guess')return [simulation().truth,iterates(0)[0],u,0];
 if(key==='modulus'||key==='back')return [iterates(0)[0],null,0,0];
 if(key==='stitch')return [iterates(0)[0],oneStep().write,u,0];
 if(key==='solve')return [iterates(iteration)[iteration],null,0,0];
 if(s.i>=41)return [iterates(14)[14],null,0,phaseMix];
 return [simulation().truth,null,0,0];
}
export const size=.0074,ratio=size/(grid.width*grid.dx);
export const pixelNm=(i,j)=>[i*ratio,j*ratio];
export const colorId=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
export function objectMap(s,array){
 const [source,target,a,p]=frameFor(s);
 for(let j=0;j<grid.width**2;j++){
  const amp=target?lerp(source.amp[j],target.amp[j],a):source.amp[j];
  const u=tone('amp',amp),v=p?tone('phase',source.phase[j]):null;
  for(let k=0;k<3;k++)array[j*4+k]=v?lerp(u[k],v[k],p):u[k];
  array[4*j+3]=255;
 }
}
export function diffractionMap(array,i){
 const frame=simulation().frames[i];
 for(let j=0;j<frame.length;j++){
  array.set(tone('intensity',frame[j]),4*j);array[4*j+3]=255;
 }
}
