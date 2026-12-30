import {C,cell,lattice,ring,outside,rho,port04} from './indus-orbit.js';
import {TAU,add,mul,unit,lerp,mix,clamp,ease,fraction} from './indus-time.js';
export const ringStages=['ringCoast','ringCell','ringBend','ringTriplet','ringChromatic','ringClock','ringRamp','ringField','ringLoss','ringPair','ringQuartet','ringPhase','ringFeedback','ringTune','ringSpot','ringLifetime','ringLines','ringPlanar','ringTuneGap','ringApple','ringPolar','ringTangent','ringPort','ringFan'];
export const ringEntry={focus:[0,0,0],direction:unit([.13,1,.38]),distance:96};
const d=port04.d;
export const ringEnd={focus:port04.p,direction:unit([-.3*d[0]-d[2],.67,-.3*d[2]+d[0]]),distance:3.6};
export const station=(s,x=0,y=0)=>add(add(ring.at(s),mul(outside(s),x)),[0,y,0]);
export const field=E=>E/(.299792458*rho),energyLoss=E=>623*(E/2.5)**4;
export const RF={ns:C/.299792458,freq:505.812,h:291,voltage:1500,loss:623};
export const phaseAt=(s,cavity)=>TAU*(s-cavity)/(C/RF.h);
export const sync=Math.PI-Math.asin(RF.loss/RF.voltage);
export const rfGain=phase=>RF.voltage/6*Math.sin(sync+phase);
export const beamSize=(emit,beta=6)=>Math.sqrt(emit*beta*.001);
// A local F-D-F thin-lens exercise, not an inferred lattice solution.
export const tri=lattice.Q.slice(12,15),sext=2*cell-8.82;
export function optics(s){
 return [1,-1].map(sign=>{
  let x=1,xp=0,at=tri[0].s;
  for(const [j,q]of tri.entries()){
   if(s<=q.s)break;
   x+=xp*(q.s-at);xp-=x*sign*[.172,-.307,.172][j];at=q.s;
  }
  return x+xp*Math.max(0,s-at);
 });
}
// A dispersive offset through a sextupole supplies a linear change in
// effective focusing. The two cases share the same particle momentum.
export const chromatic=(delta,correction)=>1000*((1+correction*delta)/(1+delta)-1);
const startLoss=cell*6-1.58;
const radiation=lattice.B.map(b=>({u:(C+b.s-startLoss)%C,L:b.L}));
export const turnRadiation=u=>radiation.reduce((v,b)=>v+RF.loss/16*fraction(u,b.u-b.L/2,b.u+b.L/2),0);
export const rms=v=>Math.sqrt(v.reduce((q,x)=>q+x*x,0)/v.length);
// Illustrative spatial errors normalized to the published horizontal and
// vertical rms before and after beam-based alignment of 56 pickup offsets.
const raw=(u,j)=>Math.sin(TAU*u*(j?6:9)+.4*j)+.42*Math.cos(TAU*u*5+.7*j)+.17*Math.sin(19*TAU*u);
const shapes=[0,1].map(j=>lattice.BPM.map(b=>raw(b.s/C,j)));
const norms=shapes.map(rms);
export const orbitError=(s,j,p)=>raw(s/C,j)*lerp(j?1.7:4.5,j?.2:.3,p)/norms[j];
export const orbitReadings=p=>[0,1].map(j=>lattice.BPM.map(b=>orbitError(b.s,j,p)));
// Two-body loss model dI/dt = -aI². The 100 mA lifetime fixes one
// coefficient. The rest of the decay trace is illustrative.
export const decayCurrent=(h,tau=75)=>200/(1+2*h/tau);
export function undulator(p){
 const gap=lerp(32,57,p),period=lattice.ID[1].period;
 const B=.86*Math.exp(-Math.PI*(gap-23)/(period*1000)),K=.934*B*period*100;
 const gamma=2500/.51099895,wavelength=period*1e9*(1+K*K/2)/(2*gamma**2);
 return {gap,K,B,wavelength,eV:1239.841984/wavelength};
}
export function wiggle(u,s,ellipticity=0,k=1){
 const z=(s-u.s)/u.period,phase=z*TAU;
 const env=1-ease(Math.abs(s-u.s),u.L*.38,u.L*.485);
 return [Math.sin(phase)*env*k,Math.cos(phase)*ellipticity*env*k];
}
const DP=lattice.B[2],B2=lattice.B[1],rf=lattice.RF;
const A=DP.s-DP.L/2,B=DP.s+DP.L/2,LS7=cell*6,LS8=cell*7;
const [u1,u2,u3]=lattice.ID,second=B2.s-B2.L/2,firstPort=second+rho*Math.PI/36;
const X=sext+.42,Y=rf[5].s;
const wide=(f,s)=>[f,s,96,0],local=(f,s,d)=>[f,s,d,1];
const W=s=>wide(1,s),L=(s,d)=>local(1,s,d);
// Every stop inherits the previous endpoint. Rapid travel along the ring
// takes place in a wide view. Beam-marker speeds are intentionally scaled.
const keys=[
 [wide(0,0),wide(.65,.92*C),local(.89,.985*C,32),L(C,15)],
 [local(.19,4.22,11),local(.57,13.57,16),local(.83,cell,10),L(A,4.8)],
 [local(.29,A+.5,2.65),local(.76,B-.41,2.72),L(B+.46,3.95)],
 [local(.2,tri[0].s,2.7),local(.69,tri[1].s,4.5),L(sext-.43,2.55)],
 [local(.27,sext-.18,1.67),local(.78,sext+.16,1.4),L(X,3.46)],
 [wide(.33,2*cell),W(C+2*cell)],
 [W(2*cell+3*C)],
 [wide(.21,4*cell),local(.49,5*cell+13,17),local(.67,lattice.B[11].s,5.2),L(startLoss,9.7)],
 [wide(.15,startLoss),wide(.84,startLoss+C),L(startLoss+C,6.32)],
 [local(.26,rf[0].s,2.04),local(.75,rf[1].s,2.33),L(LS7+1.42,5.3)],
 [local(.2,LS7+11,21),local(.39,LS8-2.1,6.17),local(.61,rf[3].s,3.61),L(Y,2.64)],
 [local(.23,rf[5].s,.92),local(.81,rf[5].s,.91),L(rf[5].s,2.8)],
 [wide(.29,C),W(2*C)],
 [wide(.32,.86*C),wide(.64,1.91*C),local(.84,2*C+10,15),L(2*C+cell,3.85)],
 [local(.25,cell,.85),local(.77,cell,.78),L(cell,2.39)],
 [wide(.28,cell+3),W(cell+2*C)],
 [W(cell+2*C)],
 [wide(.08,cell),local(.3,cell-1.21,4.6),local(.46,cell-.59,1.31),local(.76,cell+.45,1.03),L(cell+1.06,3.1)],
 [local(.17,cell+11,19),local(.31,u2.s-1.2,4.38),local(.46,u2.s-.41,1.96),local(.78,u2.s+.41,1.6),L(u2.s+1.01,3.87)],
 [wide(.17,cell*3),local(.31,u3.s-1.04,4.45),local(.5,u3.s-.33,1.08),local(.84,u3.s+.49,1.12),L(u3.s+.78,1.87)],
 [local(.18,u3.s+.91,1.63),local(.77,u3.s+1.22,1.91),L(u3.s+1.47,4.54)],
 [wide(.24,cell*5),wide(.4,C+8),local(.64,C+second-.23,5.42),L(C+firstPort,3.45)],
 [local(.36,firstPort+.024,2.7),local(.83,port04.s,3.22),L(port04.s,3.14)],
 [local(.39,port04.s,4.3),local(.77,port04.s,5.7),L(port04.s,3.6)]
];
for(let i=1;i<keys.length;i++){
 const [_,s,d,z]=keys[i-1].at(-1);keys[i].unshift([0,s%C,d,z]);
}
function camera(i,f){
 const knots=keys[i];let j=1;
 while(j<knots.length-1&&f>knots[j][0])j++;
 const a=knots[j-1],b=knots[j],u=ease(f,a[0],b[0]);
 const s=lerp(a[1],b[1],u),distance=lerp(a[2],b[2],u),zoom=lerp(a[3],b[3],u);
 const point=ring.at(s),focus=mul(point,zoom);
 const tilt=unit(add([0,1,0],add(mul(outside(s),.85),mul(ring.dir(s),-.31))));
 const turn=i===21?ease(f,.42,.91):i>=22?1:0;
 const direction=unit(mix(ringEntry.direction,mix(tilt,ringEnd.direction,turn),zoom));
 return {s,point,distance,zoom,focus,direction};
}
export function ringState(stage,value){
 const i=ringStages.indexOf(stage);if(i<0)return null;
 const f=clamp(value),c=camera(i,f),s=c.s;
 const t=ease(f,.06,.94),ramp=i<6?0:i===6?t:1,energy=lerp(.55,2.5,ramp);
 const tune=i<13?0:i===13?ease(f,.08,.87):1,emit=lerp(135,45,tune);
 const hours=i<15?0:i===15?37.5*ease(f,.15,.96):37.5;
 const current=decayCurrent(hours),loss=energyLoss(energy);
 const corrected=i===12?ease(f,.24,.9):i>12?1:0;
 const phase=i===11?.48*Math.sin(TAU*ease(f,.14,.9)):0;
 const gain=i===9||i===10?rf.reduce((a,b)=>a+rfGain(0)*ease(s,b.s-.045,b.s),0):i===11?6*rfGain(phase):loss;
 const path=i===23?4.5*ease(f,.04,.91):0;
 const gap=undulator(i<18?0:i===18?ease(f,.36,.92):1);
 const ellipticity=i<19?0:i===19?ease(f,.34,.9):1;
 const radiation=i===8?turnRadiation(clamp(s-startLoss,0,C)):0;
 return {i,f,stage,t,energy,ramp,field:field(energy),loss,power:loss*current*.001,tune,emit,sigma:beamSize(emit),current,hours,
  corrected,phase,gain,path,gap,ellipticity,radiation,orbit:orbitReadings(corrected),optics:optics(s),
  light:i===16?Math.ceil(19*t)+1:i>16?20:0,...c};
}
