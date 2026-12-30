import {undulatorMotion} from './principle-motion.js';
export function periodFieldSum(count,detuning=0){
 const phase=2*Math.PI*detuning/100,chain=[[0,0]];let real=0,imag=0;
 for(let j=0;j<count;j++){real+=Math.cos(j*phase);imag+=Math.sin(j*phase);chain.push([real,imag]);}
 return{count,phase,chain,real,imag,intensity:real*real+imag*imag};
}
export function undulatorInterferenceState(r,time=0){
 const t=Math.max(0,Math.min(24,Number.isFinite(time)?time:0)),motion=undulatorMotion(r,t);
 const count=r.K===0?0:Array.from({length:r.periods},(_,i)=>i).filter(i=>motion.x>=-motion.length/2+(i+.25)*motion.period).length;
 return{...periodFieldSum(count,r.params.detuning||0),energyKeV:r.photonKeV*(1+(r.params.detuning||0)/100)};
}
