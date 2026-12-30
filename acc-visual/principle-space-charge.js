// Cold uniform continuous round beam, constant energy, paraxial free drift.
// R is the boundary radius, not the single-plane rms size (sigma = R/2).
const charge=1.602176634e-19,c=299792458,epsilon0=8.8541878128e-12,restKeV=510.99895;
const massKg=restKeV*1000*charge/c**2,alfvenA=4*Math.PI*epsilon0*massKg*c**3/charge;
export const SPACE_CHARGE=Object.freeze({charge,c,epsilon0,restKeV,massKg,alfvenA,lengthM:.3,initialRadiusM:.001,axisRadiusMm:8});
export const spaceChargeControls=[
 {key:'currentMA',label:'电子束电流幅值 |I|',min:0,max:200,step:5,value:100,unit:'mA'},
 {key:'kineticKeV',label:'电子动能',min:50,max:500,step:10,value:50,unit:'keV'}
];
export function computeSpaceCharge(input={}, {steps=600}={}){
 const params=Object.fromEntries(spaceChargeControls.map(c=>{const value=input?.[c.key],n=value==null||value===''||typeof value==='boolean'?NaN:Number(value);return[c.key,Number.isFinite(n)?Math.max(c.min,Math.min(c.max,n)):c.value];}));
 const gamma=1+params.kineticKeV/restKeV,betaGamma=Math.sqrt(gamma*gamma-1),beta=betaGamma/gamma,perveance=2*params.currentMA*.001/(alfvenA*betaGamma**3);
 const count=Number.isFinite(steps)?Math.max(16,Math.min(4096,Math.round(steps))):600,h=.3/count,envelope=[];
 let radius=.001,slope=0;
 for(let i=0;i<=count;i++){
  envelope.push({sM:i*h,radiusM:radius,slope});if(i===count)break;
  const a=perveance/radius,b=perveance/(radius+h*slope/2),d=perveance/(radius+h*(slope+h*a/2)/2),e=perveance/(radius+h*(slope+h*b/2));
  radius+=h*(slope+2*(slope+h*a/2)+2*(slope+h*b/2)+(slope+h*d))/6;
  slope+=h*(a+2*b+2*d+e)/6;
 }
 return {params,gamma,beta,perveance,envelope,metrics:[
  {label:'广义导流系数 K',value:perveance,unit:''},
  {label:'出口边界半径 R',value:radius*1000,unit:'mm'},
  {label:'磁力抵消系数 β²',value:beta*beta*100,unit:'%'},
  {label:'出口单平面 rms 束斑',value:radius*500,unit:'mm'}
 ]};
}
export function spaceChargeSnapshot(r,time){
 const t=Math.max(0,Math.min(24,Number.isFinite(time)?time:0)),index=t/24*(r.envelope.length-1),i=Math.floor(index),a=r.envelope[i],b=r.envelope[Math.min(i+1,r.envelope.length-1)],f=index-i;
 const radiusM=a.radiusM+(b.radiusM-a.radiusM)*f,slope=a.slope+(b.slope-a.slope)*f,electricN=charge*r.params.currentMA*.001/(2*Math.PI*epsilon0*r.beta*c*radiusM),magneticN=electricN*r.beta*r.beta,netN=electricN/(r.gamma*r.gamma);
 return {time:t,sM:.3*t/24,radiusM,slope,electricN,magneticN,netN};
}
export function spaceChargeSamples(){
 return Array.from({length:72},(_,i)=>{const shell=Math.floor(i/12),angle=(i%12+shell*.37)*Math.PI/6,r=Math.sqrt((shell+.5)/6);return[r*Math.cos(angle),r*Math.sin(angle)];});
}
