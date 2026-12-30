import {clamp,mix,PROTON_MASS_MEV} from './csns-physics.js';
const beta=e=>Math.sqrt(e*(e+2*PROTON_MASS_MEV))/(e+PROTON_MASS_MEV);
// Representative cells, with one common spatial scale across all four tanks.
const weights=Array.from({length:28},(_,i)=>beta(mix(3,80,i/27))),scale=21.6/weights.reduce((a,b)=>a+b,0);
export const DTL_TANKS=[];export const DTL_GAPS=[];let cursor=-61.5;
for(let tank=0;tank<4;tank++){
 const start=cursor,pitches=weights.slice(tank*7,tank*7+7).map(v=>v*scale),length=pitches.reduce((a,b)=>a+b,0)+.6,center=start+length/2,tubes=[];let x=start+.3;
 for(let i=0;i<7;i++){const pitch=pitches[i];tubes.push({x:x+pitch/2-center,pitch,length:pitch*.64});x+=pitch;if(i<6)DTL_GAPS.push({x,pitch});}
 DTL_TANKS.push({start,end:start+length,center,length,tubes});cursor=start+length+1;
}
export function dtlEnergyAt(x){return 3+77*DTL_GAPS.filter(g=>x>=g.x).length/DTL_GAPS.length;}
const stations=[-67,...DTL_GAPS.map(g=>g.x),-32],segments=[];let elapsed=0;
for(let i=0;i<stations.length-1;i++){const a=stations[i],b=stations[i+1],energy=3+77*i/24,speed=beta(energy),duration=(b-a)/speed;segments.push({a,b,energy,speed,start:elapsed,duration});elapsed+=duration;}
export function dtlState(t){if(t>=14)return {x:-32,kineticMeV:80};const tau=clamp(t/14)*elapsed,s=segments.find(s=>tau<s.start+s.duration)||segments.at(-1),x=clamp(s.a+(tau-s.start)*s.speed,s.a,s.b);return {x,kineticMeV:dtlEnergyAt(x)};}
