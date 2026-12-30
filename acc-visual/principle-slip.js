// CAS Prague 2026, I. Karpov, longitudinal recap p. 11.
// First-order momentum-dependent path, exact relativistic speed; no RF kicks.
export const SLIP=Object.freeze({circumferenceM:100,c:299792458,windowNs:8000,phaseMagnification:8,orbitMagnification:100,radius:3.5});
export const slipControls=[
 {key:'gamma',label:'参考相对论因子 γ',min:3,max:30,step:1,value:20,unit:'1'},
 {key:'alpha',label:'动量压缩因子 αc',min:0,max:.08,step:.005,value:.04,unit:'1'},
 {key:'deltaPercent',label:'动量偏差 δ',min:-2,max:2,step:.1,value:1.5,unit:'%'}
];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function computeSlip(input={}){
 const params=Object.fromEntries(slipControls.map(c=>{const raw=input?.[c.key],n=raw==null||raw===''?NaN:Number(raw);return[c.key,Number.isFinite(n)?clamp(n,c.min,c.max):c.value];}));
 const {gamma,alpha,deltaPercent}=params,delta=deltaPercent/100;
 const p0=Math.sqrt(gamma*gamma-1),p=p0*(1+delta),particleGamma=delta===0?gamma:Math.sqrt(1+p*p);
 const referenceBeta=p0/gamma,beta=p/particleGamma,circumferenceM=SLIP.circumferenceM*(1+alpha*delta);
 const referencePeriodNs=SLIP.circumferenceM/(SLIP.c*referenceBeta)*1e9,periodNs=circumferenceM/(SLIP.c*beta)*1e9;
 const eta=alpha-1/(gamma*gamma),periodShiftNs=periodNs-referencePeriodNs;
 const pathTermNs=referencePeriodNs*alpha*delta,speedTermNs=-referencePeriodNs*delta/(gamma*gamma),linearPeriodShiftNs=referencePeriodNs*eta*delta;
 const metric=(label,value,unit='')=>({label,value,unit});
 return{params,delta,particleGamma,beta,referenceBeta,circumferenceM,referencePeriodNs,periodNs,eta,periodShiftNs,pathTermNs,speedTermNs,linearPeriodShiftNs,
  metrics:[metric('滑移因子 η',Number(eta.toFixed(5)),'1'),metric('路径长度变化 ΔC',Number(((circumferenceM-SLIP.circumferenceM)*1000).toFixed(2)),'mm'),metric('每圈到达时间差 ΔT',Number(periodShiftNs.toFixed(4)),'ns'),metric('参考周回时间 T₀',Number(referencePeriodNs.toFixed(2)),'ns')]};
}
export function slipState(r,time){
 const timeNs=clamp(Number.isFinite(time)?time:0,0,24)/24*SLIP.windowNs;
 const referenceTurns=timeNs/r.referencePeriodNs,particleTurns=timeNs/r.periodNs;
 const referenceAngle=referenceTurns*Math.PI*2,phaseSlip=(particleTurns-referenceTurns)*Math.PI*2;
 return{timeNs,referenceTurns,particleTurns,referenceAngle,phaseSlip,displayAngle:referenceAngle+phaseSlip*SLIP.phaseMagnification,
  displayRadius:SLIP.radius*(1+SLIP.orbitMagnification*r.params.alpha*r.delta),arrivalOffsetNs:referenceTurns*r.periodShiftNs};
}
