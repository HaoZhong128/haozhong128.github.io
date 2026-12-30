import {clamp} from './state.js';
export function travelingField(x,time){return -Math.cos((x+24)*Math.PI*2/(92/6)-time*Math.PI*2*.08*6);}
export function fieldRatio(energy){return clamp(energy,.5,6)/.5;}
export function braggAngle(energy){return Math.asin(12.3984/(2*3.1356*clamp(energy,5,25)))*180/Math.PI;}
export function latticeAxis(x){if(x<-50)return 0;if(x<-30)return .0125*(x+50)**2;if(x<30)return 5+.5*(x+30);if(x<50)return 35+.5*(x-30)-.0125*(x-30)**2;return 40;}
export function latticeRay(x,plane){
 const sign=plane==='vertical'?-1:1;let q=3,slope=0,previous=-60;
 for(const [at,f] of [[-15,45*sign],[15,-45*sign]]){if(x<at)return q+slope*(x-previous);q+=slope*(at-previous);slope-=q/f;previous=at;}
 return q+slope*(x-previous);
}
