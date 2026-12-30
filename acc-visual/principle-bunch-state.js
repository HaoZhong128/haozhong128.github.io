import {bunchMotion} from './principle-motion.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mean=values=>values.reduce((sum,x)=>sum+x,0)/values.length;
const rms=values=>{const center=mean(values);return Math.sqrt(mean(values.map(x=>(x-center)**2)));};

// Same linear drift interpolation as computeBunch's individual trajectories.
export const bunchArrival=(particle,fraction)=>particle.tInPs+fraction*(particle.tOutPs-particle.tInPs);

export function bunchSnapshot(result,time){
 const motion=bunchMotion(clamp(Number.isFinite(time)?time:0,0,24));
 return {...motion,distanceM:motion.fraction*result.params.driftM,rmsPs:rms(result.particles.map(p=>bunchArrival(p,motion.fraction)))};
}

export function bunchMinimum(result){
 const entrance=result.particles.map(p=>p.tInPs),change=result.particles.map(p=>p.tOutPs-p.tInPs);
 const entranceMean=mean(entrance),changeMean=mean(change);
 const variance=mean(change.map(x=>(x-changeMean)**2));
 const constant=variance<1e-15;
 // The variance is a quadratic in fractional drift distance. Restrict its
 // minimum to this displayed segment, rather than extrapolating a later waist.
 const fraction=constant?0:clamp(-mean(entrance.map((x,i)=>(x-entranceMean)*(change[i]-changeMean)))/variance,0,1);
 return {constant,fraction,distanceM:fraction*result.params.driftM,time:constant?null:4+16*fraction,rmsPs:rms(result.particles.map(p=>bunchArrival(p,fraction)))};
}
