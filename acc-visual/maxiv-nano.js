import {unit,mix,clamp,ease,lerp} from './maxiv-time.js';
import {nanoPort,NANO} from './maxiv-nano-optics.js';
import {positions,probeShift,phaseSweep} from './maxiv-nano-imaging.js';
export {nanoPort,nanoPath,NANO,components} from './maxiv-nano-optics.js';
const start=unit([-.27,.75,1]),side=unit([-.19,.22,1]),plan=unit([-.09,1,.17]);
const cross=unit([-.92,.28,.27]),angle=unit([-.38,.78,1]),down=unit([-1,.044,.024]);
const front=unit([-1,.012,.026]),top=unit([-.33,1,.37]);
// End x, distance, direction, optional middle flight distance.
const frames=[
 ['start',4,2.2,start],['heat',5.51,.18,angle,2.6],
 ['blade',7.05,.14,cross,1.45],['pair',12.25,.31,angle,4.15],
 ['stop',16.68,.83,angle,3.4],['accept',17.95,.215,cross,1.12],
 ['shutter',20.58,.89,angle,2.5],['wall',22.68,1.4,top,2.05],
 ['filter',23.76,.30,cross,1.3],['diamond',24.6,.31,side,.92],
 ['first',25.2,.59,side,.92],['second',25.8,.57,plan,.85],
 ['parallel',27.983,.121,plan,1.62],['bragg',28,.056,plan,.128],
 ['fixed',NANO.c2,.079,plan,.114],['clean',31.75,.39,angle,2.7],
 ['image',50.44,.82,angle,11.9],['slit',51,.091,cross,.74],
 ['coherent',52.79,1.16,angle,1.9],['delivery',84.08,.63,angle,14.2],
 ['pupil',85.142,.16,cross,1.34],['vertical',85.30,.218,side,.38],
 ['horizontal',85.42,.131,plan,.231],['waist',85.50,.021,angle,.128],
 ['window',85.50,.094,cross],['star',85.50,.0063,front],['wave',85.50,.0059,cross],
 ['exit',85.50,.0081,angle],['flight',92.345,.83,angle,6.47],['detector',92.60,.375,down,.65],
 ['pixels',92.60,.297,front],['return',85.5,.0063,front,7.3],['step',85.5,.0063,front],
 ['pair-frame',85.5,.0063,front],['row',85.5,.0069,front],['raster',85.5,.0071,front],
 ['unknown',85.50,.0063,front],['guess',85.50,.0063,front],['modulus',85.50,.0063,front],
 ['back',85.50,.0063,front],['stitch',85.50,.0063,front],
 ['solve',85.50,.0063,front],['amplitude',85.50,.0055,front],['phase',85.50,.0055,front],
 ['check',85.50,.0061,front]
];
export const nanoStages=frames.slice(1).map(([id])=>'nano-'+id);
const ix=Object.fromEntries(frames.map(([k],i)=>[k,i]));
export const nanoEntry={focus:nanoPort(4),direction:start,distance:2.2};
export const nanoEnd={focus:nanoPort(85.5),direction:front,distance:frames.at(-1)[2]};
const zoom=(a,b,u)=>a*Math.pow(b/a,u);
export function scanProgress(k,u){
 if(k==='step')return u;
 if(k==='pair-frame')return 1;
 if(k==='row')return lerp(1,6,u);
 if(k==='raster')return lerp(6,48,u);
 if(ix[k]===ix.unknown)return 48;
 if(ix[k]===ix.guess)return lerp(48,24,u);
 if(ix[k]>=ix.modulus)return 24;
 return 0;
}
export function nanoState(id,f){
 const key=id.slice(5),i=ix[key];
 if(!i)return null;
 f=clamp(f);const u=ease(f),A=frames[i-1],B=frames[i],D=B[4];
 // Hold the local point while pulling back, then travel between regions.
 const rise=D?clamp(Math.log(D/A[2])*.061,.10,.40):0;
 const fall=D?clamp(Math.log(D/B[2])*.061,.10,.40):0;
 const q=D?ease(f,rise*.86,1-fall*.86):u,x=lerp(A[1],B[1],q),focus=nanoPort(x);
 const distance=D?zoom(zoom(A[2],D,ease(f,0,rise)),B[2],ease(f,1-fall,1)):zoom(A[2],B[2],u);
 const turn=D?ease(f,.19,.81):u;
 const direction=unit(mix(A[3],B[3],turn));
 const scan=scanProgress(key,key==='raster'?f:u),j=Math.floor(scan+1e-9),last=Math.min(48,j+1);
 const motion=ease(scan-j,.52,1),shift=probeShift(j),next=probeShift(last);
 const move={x:lerp(shift.x,next.x,motion),y:lerp(shift.y,next.y,motion)};
 const stage0=key==='guess'?u:0;
 const iteration=key==='solve'?Math.min(14,Math.floor(1+13.99*u)):i>=ix.amplitude?14:i===ix.stitch?Math.floor(u+.00001):0;
 const frame=j,shot=positions[frame],value=key==='phase'?u:key==='check'?1:0;
 const open=key==='slit'?1-u:i>ix.slit?0:1;
 const transmission=i<ix.filter?1:i===ix.filter?1-.8*u:.2;
 return {stage:id,i:i-1,key,f,u,q,x,focus,point:focus,distance,direction,scan,motion,move,shot,frame,iteration,
  rotation:key==='unknown'?phaseSweep(2*Math.PI*u):null,phaseMix:value,stage0,open,transmission,detected:x>=NANO.detector||i>ix.detector,
  microscope:i>=ix.star&&i<=ix.exit||i>=ix.step,phase:i>=ix.guess};
}
