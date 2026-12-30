const TAU=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
export function sourceTrajectory(progress){
 const p=clamp(progress),u=Math.min(1,p/.85);
 const position=[-1.35+2.7*u,0,.11*Math.sin(Math.PI*u)**2*Math.sin(TAU*4*u)];
 const slope=.11/2.7*(Math.PI*Math.sin(TAU*u)*Math.sin(TAU*4*u)+TAU*4*Math.sin(Math.PI*u)**2*Math.cos(TAU*4*u));
 let direction=[1,0,slope];
 if(p>.85){const a=(p-.85)*.6;position[0]=1.35+66*Math.sin(a);position[2]=-66*(1-Math.cos(a));direction=[Math.cos(a),0,-Math.sin(a)];}
 const norm=Math.hypot(...direction);return {position,direction:direction.map(x=>x/norm)};
}
// Field amplitudes from successive periods of ONE electron. These are not
// coherent amplitudes from separate electrons in a storage-ring bunch.
export function interferenceSum(phases,weights=phases.map(()=>1)){
 const real=phases.reduce((s,p,i)=>s+weights[i]*Math.cos(p),0),imaginary=phases.reduce((s,p,i)=>s+weights[i]*Math.sin(p),0);
 const intensity=real*real+imaginary*imaginary;return {real,imaginary,amplitude:Math.sqrt(intensity),intensity};
}
const emissions=Array.from({length:4},(_,i)=>{const emittedAt=(.125+i*.25)*.85;return {emittedAt,origin:sourceTrajectory(emittedAt).position};});
export function undulatorField(progress,x=1.5){
 const p=clamp(progress),periods=emissions.map(e=>{
  const arrival=e.emittedAt+(x-e.origin[0])/10,q=x<e.origin[0]?0:clamp((p-arrival)/.035),weight=q*q*(3-2*q);
  return {...e,arrival,weight,phase:0};
 });
 return {...interferenceSum(periods.map(e=>e.phase),periods.map(e=>e.weight)),periods};
}
export function facilityRadiationFrame(progress){
 const p=clamp(progress),electron=sourceTrajectory(p);
 const photons=[.19,.60].filter(t=>p>=t).map((emittedAt,i)=>{
  const emission=sourceTrajectory(emittedAt),age=p-emittedAt,d=[1,.025,i===0?.085:-.085],norm=Math.hypot(...d),direction=d.map(x=>x/norm);
  return {emittedAt,age,origin:emission.position,direction,position:emission.position.map((x,i)=>x+direction[i]*age*10)};
 });
 const forward=Array.from({length:48},(_,i)=>{const x=-1.0125+i*5/48;return {position:[x,0,0],intensity:undulatorField(p,x).intensity};});
 // Display wavelength equals the scaled slip per period, keeping the front
 // phases consistent while all spatial/time scales remain illustrative.
 const wavelength=10*.85/4-2.7/4,offset=((10*(p-emissions[0].emittedAt)%wavelength)+wavelength)%wavelength;
 const wavefronts=Array.from({length:5},(_,i)=>{const x=-1.0125+offset+i*wavelength;return {position:[x,0,0],intensity:x<4?undulatorField(p,x).intensity:0};});
 return {electron,photons,forward,wavefronts,coherence:undulatorField(p)};
}
export function facilityRFFrame(progress,index,role){
 const arrival=((clamp(progress)*3+index*.2)%1+1)%1,phase=TAU*(arrival-.5);
 const force=role==='harmonic'?Math.sin(3*phase):Math.cos(phase);
 return {position:[2*arrival-1,0,0],electricField:-force,electronForce:force};
}
