import {add,sub,mul,unit,pose,lerp,clamp,rad,ease,fraction} from './hls-time.js';
import {openLine} from './facility-orbits.js';
import {linacEnd} from './hls-linac.js';
import {ring,outside} from './hls-orbit.js';
// Fit the effective switch angle to the measured tunnel and septum. The
// switch setting is not an independent field measurement. Stations and
// optical functions between the known end conditions are illustrative.
const entry=linacEnd.focus,theta=Math.PI/4+.105,tilt=22.5*rad;
export const horizontal=[[.36,.72,.105],[4.2,1.1,tilt],[10.45,1.1,tilt]];
const liftL=.94,level=2.9,first=38.44;
const upArc=liftL*(1-Math.cos(tilt))/tilt;
const last=first+liftL+(level-2*upArc)/Math.sin(tilt);
export const vertical=[[first,liftL,tilt],[last,liftL,-tilt]];
const profile=openLine([0,0,0],0,55,vertical);
const floor=openLine(entry,0,profile.at(55)[0],horizontal);
export const transfer={C:55,at(s){
 const [x,,h]=profile.at(s);return add(floor.at(x),[0,h,0]);
},dir(s){
 const [a,,b]=profile.dir(s);return add(mul(floor.dir(profile.at(s)[0]),a),[0,b,0]);
}};
export const sep=openLine(transfer.at(55),theta,.4,[[.2,.4,-.105]]);
export const centre=sub(sep.at(sep.C),add(ring.at(.2),mul(outside(.2),.034)));
export const ringWorld=p=>add(centre,p),inRing=p=>sub(p,centre);
export const straight=openLine(entry,0,6.62);
export const analyzerMagnets=[[.36,.72,-.105],[3.29,.49,-4*rad],[6.01,.49,-4*rad]];
export const analysis=openLine(entry,0,8.66,analyzerMagnets);
export const transferQuads=[2.0,5.48,8.66,12.91,16.35,21.2,26.08,31.23,34.28,37.02,40.48,44.37,47.61];
// Three measurements in millimetres. The known 2×2 transverse map has
// been composed into two weights. D is in metres per unit momentum error.
export const BPM3=7.02;
export const compaction=s=>1.18*(s<BPM3?ease(s,3.65,BPM3):1-ease(s,BPM3,11));
export const dispersion=compaction;
export const envelope=s=>{
 const u=2*Math.PI*(s-11.75)/9.84,w=ease(s,31,36.52);
 return [lerp(2.4+1.51*Math.cos(u),1.02,w),lerp(2.4-1.51*Math.cos(u),.81,w)];
};
export const offsets=(delta,x1=.55,x2=-.32)=>[x1,x2,-.72*x1+1.42*x2+1000*compaction(BPM3)*delta];
export const energyOffset=(x1,x2,x3)=>(x3+.72*x1-1.42*x2)/(1000*compaction(BPM3));
export const transferStages=['choosePath','analyse','otr','route','disperse','threeBPM','achromat','match','rise','approach'];
const eye=unit([.1,.84,1]),above=unit([-.23,1,.18]),low=unit([-.78,.45,.64]),side=unit([-.8,.18,.68]),face=unit([-.95,.23,.38]);
const v=(focus,distance,direction)=>[focus,distance,direction],at=(r,x,d,u)=>v(r.at(x),d,u);
const keys=[[linacEnd.focus,linacEnd.distance,linacEnd.direction],at(analysis,1.36,5.3,above),at(analysis,7.44,2.45,eye),
 at(analysis,analysis.C,.414,face),at(transfer,3.19,3.51,eye),at(transfer,BPM3,.64,above),at(transfer,BPM3,.66,above),
 at(transfer,11.75,4.57,above),at(transfer,36.52,9.6,side),at(transfer,47.1,5.15,side),at(transfer,52.55,5.44,low)];
const end=keys.at(-1);
export const transferEnd={focus:inRing(end[0]),distance:end[1],direction:end[2]};
export const scan=Array.from({length:213},(_,j)=>{
 const t=(j+.5)/213,z=Math.sqrt(-2*Math.log(t))*Math.cos(j*2.39996),w=Math.sin(j*1.741)*Math.sqrt(-2*Math.log(.002+(j*.4331)% .997));
 return {delta:z*.00158,y:w*.00128};
});
export const lateral=(r,s)=>{const d=r.dir(s);return unit([-d[2],0,d[0]]);};
export const imagePoint=({delta,y})=>add(analysis.at(analysis.C),add(mul(lateral(analysis,analysis.C),delta*5.84),[0,y*4.3,0]));
export function transferState(stage,f){
 const i=transferStages.indexOf(stage);f=clamp(f);
 const a=keys[i],b=keys[i+1],r=i<=2?analysis:transfer;
 const starts=[0,1.36,7.44,0,3.19,BPM3,BPM3,11.75,36.52,47.1];
 const ends=[1.36,7.44,analysis.C,3.19,BPM3,BPM3,11.75,36.52,47.1,52.55];
 const t=i===0?ease(f,.49,.99):i===2?ease(f,0,.49):i===3?ease(f,.43,1):ease(f);
 const s=lerp(starts[i],ends[i],t),p=r.at(s),D=compaction(s);
 const delta=i===5?.0018*(1-2*ease(f,.11,.63)+ease(f,.63,.99)):i===4?.0018:0;
 const bpm=offsets(delta),disp=D*delta;
 const shift=i===4?lerp(0,bpm[2]*.001,ease(f)):i===5?bpm[2]*.001:i===6?bpm[2]*.001*(1-ease(f)):0;
 const blocked=i===2&&f>=.49||i===3&&f<.43||i===0&&f<.49;
 const point=blocked?null:add(p,mul(lateral(r,s),shift));
 const count=i===2?Math.round(scan.length*ease(f,.485,.835)):0;
 const turn=Math.atan2(r.dir(s)[2],r.dir(s)[0])/rad,slope=Math.asin(r.dir(s)[1])/rad;
 const follow=(d,u)=>[p,d,u],mid=(q,d,u)=>[q,...follow(d,u)];
 const way=[
  [[.36,...at(analysis,2.94,12.3,above)],[.63,...at(analysis,.67,4.92,above)]],
  [mid(.25,3.35,above),mid(.68,3.76,above)],
  [mid(.21,1.69,eye),mid(.51,.56,face),mid(.87,.27,face)],
  [[.18,...at(analysis,4.77,11.87,above)],[.4,...at(transfer,.82,5.27,above)],mid(.74,3.19,eye)],
  [mid(.23,3.1,above),mid(.61,1.97,above),mid(.85,.59,above)],
  [mid(.29,.245,above),mid(.77,.245,above)],
  [mid(.22,1.9,above),mid(.68,4.51,above)],
  [mid(.19,9.65,above),mid(.5,15.1,low),mid(.84,9.55,side)],
  [mid(.22,4.8,side),mid(.52,10.15,side),mid(.78,5.15,side)],
  [mid(.26,5.84,low),mid(.71,7.72,above)]][i];
 return {stage,i,f,s,r,point,D,disp,delta,bpm,count,turn,slope,height:p[1],...pose(f,[[0,...a],...way,[1,...b]])};
}
