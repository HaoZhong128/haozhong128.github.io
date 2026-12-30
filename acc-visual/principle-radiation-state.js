import {undulatorMotion} from './principle-motion.js';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const radiationTime=t=>clamp(Number.isFinite(t)?t:0,0,24);
const clock=radiationTime;
export const HC=1.239841984,D111=.31356;
export function bendingPoint(r,s){
 const a=clamp(s,0,2)/r.radius,exit=2/r.radius;
 if(s<0)return{x:s,z:0,angle:0};
 const x=r.radius*Math.sin(a),z=r.radius*(1-Math.cos(a));
 return s<=2?{x,z,angle:a}:{x:x+(s-2)*Math.cos(exit),z:z+(s-2)*Math.sin(exit),angle:exit};
}
export function bendingState(r,time){
 const t=clock(time),s=-1+t/6,photons=[];
 for(let id=0;id<6;id++){const emissionS=(id+.5)/3,emissionTime=(emissionS+1)*6,age=t-emissionTime;
  if(age>=0){const origin=bendingPoint(r,emissionS);photons.push({id,emissionS,age,x:origin.x+.19*age*Math.cos(origin.angle),z:origin.z+.19*age*Math.sin(origin.angle)});}
 }
 return{s,electron:bendingPoint(r,s),photons};
}
export function monochromatorRay(r,alpha=0){
 const first=r.geometry.first,theta=r.theta,beta=2*theta-alpha,d=[Math.cos(beta),Math.sin(beta)],v=[Math.cos(theta),Math.sin(theta)],base=r.geometry.second;
 const distance=((base[0]-first[0])*v[1]-base[1]*v[0])/(d[0]*v[1]-d[1]*v[0]);
 return{first,second:[first[0]+distance*d[0],distance*d[1]],incomingAngle:alpha,outgoingAngle:2*theta-beta,energyKeV:HC/(2*D111*Math.sin(theta-alpha))};
}
export function monochromatorState(r,time){
 const {first,second,lengths,total}=r.geometry,d=clock(time)/24*total;
 let segment=0,u=d/lengths[0];if(d>lengths[0]){segment=1;u=(d-lengths[0])/lengths[1];}if(d>lengths[0]+lengths[1]){segment=2;u=(d-lengths[0]-lengths[1])/lengths[2];}
 u=clamp(u,0,1);const a=[[-6,0],first,second][segment],b=[first,second,[6,1.4]][segment];
 return{segment,u,distance:d,position:[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]};
}
export function dampingState(params, time) {
  const emittance = params.damping === 0 ? params.initial + params.excitation * time : params.initial * Math.exp(-2 * params.damping * time) + params.excitation / (2 * params.damping) * (-Math.expm1(-2 * params.damping * time));
  return { time, emittance, covariance: { xx: emittance * 0.008, xp: -0.6 * emittance, pp: emittance * 170 } };
}
export function phasePoint(emittance, radius, angle) {
  const q = radius * Math.cos(angle), p = radius * Math.sin(angle);
  return { x: Math.sqrt(emittance * 0.008) * q, xp: Math.sqrt(emittance * 125) * (p - 0.6 * q) };
}

export function undulatorRadiationState(r,time){
 const t=radiationTime(time),motion=undulatorMotion(r,t),packets=[];
 const trajectory=x=>Math.abs(x)<=motion.length/2?r.amplitudeUm*Math.sin((x+motion.length/2)/motion.period*TAU):0;
 if(r.K>0)for(let id=0;id<r.periods;id++){
  const origin=-motion.length/2+(id+.25)*motion.period,age=t-(origin+6)*2;
  if(age<0||age>9)continue;
  const front=origin+age*.95,length=clamp(age*.95,0,.8),waveLength=.18+r.wavelengthNm*.25;
  const points=Array.from({length:51},(_,i)=>{const x=front-i/50*length;return[x,trajectory(origin)+(.11/.42)*Math.sin((x-.95*t)/waveLength*TAU+id*TAU*(r.params.detuning||0)/100)];});
  packets.push({id,origin,age,front,points,photons:[0,1,2].map(j=>front-j*.11).filter(x=>x>=origin).map(x=>[x,trajectory(origin)])});
 }
 return{...motion,packets};
}
export function dampingPhotonState(params,time){
 const count=Math.min(28,Math.ceil(12*params.damping+6*params.excitation)),t=radiationTime(time);
 return Array.from({length:count},(_,i)=>{const angle=i*TAU/Math.max(1,count),age=(t*.35+i/Math.max(1,count))%1,dx=-3.4*Math.sin(angle),dz=2.1*Math.cos(angle),norm=Math.hypot(dx,dz);
  return{origin:[3.4*Math.cos(angle),0,2.1*Math.sin(angle)],direction:[dx/norm,0,dz/norm],distance:age*2};
 });
}
