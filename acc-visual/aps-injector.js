// APS injector. SI metres, +z down on the plan, y up. Stations inferred from
// the plan view are schematic. Ring lengths, lattice counts and bend integrals
// are constrained separately by the APS Operations Group parameter tables.
import {add,sub,mul,mix,unit,smooth,clamp,fraction,lerp} from './aps-time.js';
const PI=Math.PI,turn=2*PI,wrap=(s,C)=>s-C*Math.floor(s/C);
const dir=a=>[Math.cos(a),0,Math.sin(a)];
function lattice(C,centre,elements){
 // Integrate each finite-length bend. Do not interpolate a shell or draw a
 // separate orbit: all trajectories, survey frames and guidework use this.
 const parts=[];let s=0,p=[0,0,0],a=0;
 function advance(piece,ds){
  const h=piece.k*ds/2;
  return add(piece.p,mul(dir(piece.a+h),h?ds*Math.sin(h)/h:ds));
 }
 function put(end,angle=0){
  const piece={s,p,a,k:angle/(end-s)};
  if(end>s){parts.push(piece);p=advance(piece,end-s);s=end;a+=angle;}
 }
 for(const e of elements.filter(e=>e.angle).sort((a,b)=>a.s-b.s)){
  put(e.s-e.length/2);put(e.s+e.length/2,e.angle);
 }
 put(C);
 const sample=s=>{
  const q=wrap(s,C);let lo=0,hi=parts.length;
  while(hi>lo+1){const i=(lo+hi)>>1;if(parts[i].s>q)hi=i;else lo=i;}
  const e=parts[lo];return [e,q-e.s];
 };
 const base=sub(centre,mul(advance(...sample(C/2)),.5));
 const at=s=>add(base,advance(...sample(s)));
 const tangent=s=>{const [e,ds]=sample(s);return dir(e.a+e.k*ds);};
 return {at,dir:tangent,C,centre,elements};
}
function booster(){
 const es=[],put=(kind,family,s,length,angle)=>es.push({id:family+'-'+es.length,kind,family,s,length,angle});
 for(let i=0;i<80;i++){
  const s=4.6*i,j=i%40,n=Math.min(j,39-j);
  if(![0,1,3].includes(n))put('bend','B',s+2.3,3.077,PI/34);
  put('quad',i%2?'QD':'QF',s,.50);
  put('steer',i%2?'V':'H',s-.51,.22);put('bpm','BPM',s+.385,.11);
  if(n>=4)put('sext',i%2?'SD':'SF',s+.585,.10);
 }
 for(const s of [2.56,6.97,186.56,190.97])put('rf','352 MHz',s,1.88);
 put('septum','AC',-16,1.36);put('kicker','BIK',-7.92,.87);
 return lattice(368,[0,0,118.5],es);
}
export const BO=booster();
function accumulator(){
 const es=[],cell=[['',1.731675],['sext',.20],['',.08],['quad',.23],['',.24],['bend',.8],['',.24],['quad',.23],['',1.47],['sext',.2],['',.08],['quad',.23],['',.24],['bend',.8],['',.24],['quad',.23],['',.325],['',.10]];
 const C=30.666,k=C/(4*cell.reduce((a,e)=>a+e[1],0));
 const put=(kind,s,length,id,angle)=>es.push({id:id||kind+'-'+es.length,kind,s,length,angle});
 for(let j=0;j<4;j++){
  let s=0;
  for(const [kind,l] of cell){
   const u=s+l/2;
   if(kind)put(kind,j%2?(j+1)*C/4-k*u:j*C/4+k*u,l*k,null,kind==='bend'?-PI/4:0);
   s+=l;
  }
 }
 for(const s of [C/4,.75*C])put('sext',s,.2*k);
 put('kicker',-1.28,.35,'IK1');put('kicker',1.28,.35,'IK2');
 put('kicker',C/2+4.6,.35,'EK');put('septum',0,1.51,'PAR septum');
 put('rf',C/2+.645,1.53,'RF1');put('rf',C/2-.934,.785,'RF12');
 return lattice(C,[-34.7,0,62.3],es);
}
export const PAR=accumulator();
export const sections=[['L2',-109,3,150],['L4',-78.2,150,287.5],['L5',-63.05,287.5,425]].flatMap(([name,x,e,E])=>
 Array.from({length:4},(_,i)=>({name,index:i+1,a:x+i*3.48,b:x+i*3.48+3,gain:(E-e)/4})));
export const injStations={
 alphaX:-113,linZ:68.145,parX:PAR.at(0)[0],parZ:PAR.at(0)[2]+.25,boJoinX:BO.at(-8)[0],
 gunS:-2.65,alphaDepth:.62,boSeptX:BO.at(-16)[0],ltp:-44.65,ptb1:-25.5,ptb2:-21,
 l2End:-94.1,chicaneEnd:-83.5,ltpEnd:-39.7,ptbEnd:-20,parEK:PAR.C/2+4.6
};
const Z=injStations,port=[Z.alphaX,0,Z.linZ],theta=40.7092*PI/180;
const gunDir=dir(2*theta-PI);
export const gunAxis=s=>add(port,mul(gunDir,s));
// For a linear gradient B ∝ x, dθ/ds ∝ −x/p. At the alpha launch angle
// 40.7092°, the orbit returns to the same point. Similar orbits scale as
// sqrt(p). The displayed excursion is expanded to resolve three momentum slices.
const alphaTable=(()=>{
 const N=512,ds=2.55365/N,k=2*(1+Math.sin(theta)),data=[[0,0,0]];
 let x=0,z=0,a=theta;
 for(let j=0;j<N;j++){
  const am=a-.5*ds*k*x,xm=x+.5*ds*Math.cos(a);
  x+=ds*Math.cos(am);z+=ds*Math.sin(am);a-=ds*k*xm;
  const c=Math.cos(theta-PI),s=Math.sin(theta-PI);
  data.push([c*x-s*z,0,s*x+c*z]);
 }
 return data.map((p,i)=>sub(p,mul(data[N],i/N)));
})();
export function alphaAxis(t,slice=0){
 const f=clamp(t)*512,i=Math.min(Math.floor(f),511);
 return add(port,mul(mix(alphaTable[i],alphaTable[i+1],f-i),Z.alphaDepth*(1+slice*.112)));
}
const join=(x,a,b)=>fraction(x,a,b);
function slope(x,x1,x2,round=.38){
 // Unit trapezoid integrated once to leave tangent joins inside each magnet.
 const ease=t=>t<=-round?0:t>=round?t:(t+round)**2/(4*round);
 return (ease(x-x1)-ease(x-x2))/(x2-x1);
}
export const dog=x=>slope(x,-93.2,-90.3)-slope(x,-87.35,-84.45);
export function linacAxis(x,slice=0){
 const z=Z.linZ+(1.11+slice*.355)*dog(x)+(Z.parZ-Z.linZ)*slope(x,Z.ltp,Z.parX-.33,.32);
 return [x,0,z];
}
export function ptbAxis(x){
 const z=Z.parZ+(Z.linZ-Z.parZ)*slope(x,Z.parX+.33,Z.ptb1,.32);
 const start=Z.boSeptX-.68,end=Z.boSeptX+.68;
 // Match to the actual curved reference orbit, including the first
 // downstream quadrupole. The enlarged entry channel is outside the blade.
 const ref=x=>{
  let s=x;
  for(let i=0;i<3;i++)s+=(x-BO.at(s)[0])/BO.dir(s)[0];
  return BO.at(s)[2];
 };
 const dz=(ref(start)-.354-Z.linZ)/(start-Z.ptb2);
 if(x<=start)return [x,0,z+dz*(Z.boSeptX-Z.ptb2)*slope(x,Z.ptb2,Z.boSeptX,.37)];
 const fall=.69;
 if(x>=end)return [x,0,ref(x)-.132*Math.exp(-fall*(x-end))*(1-smooth((x+10)/2))];
 const r=BO.dir(-16),t=(x-start)/(end-start),ds=end-start;
 const offset=lerp(.354,.132,smooth(t))+ds*t*(1-t)*((1-t)*(r[2]/r[0]-dz)+t*fall*.132);
 return [x,0,ref(x)-offset];
}
export function linacEnergy(x){
 return 3+sections.reduce((e,v)=>e+v.gain*join(x,v.a,v.b),0);
}
const lead=(Z.parX-Z.ltpEnd)/(2*PAR.C);
export function stackSnapshot(f){
 const p=Math.min(3,Math.floor(f*4)),u=f*4-p,phase=(u-lead)*2*PAR.C;
 const clouds=[],tMS=(4*f-lead)*1000/30;
 for(let j=0;j<=p;j++){
  const fresh=j===p,age=tMS-j*1000/30;
  if(fresh&&age<0){clouds.push({fresh,point:linacAxis(Z.parX+phase),amplitude:.25,age,s:phase});continue;}
  const amplitude=.25*Math.exp(-age/24.557),d=PAR.dir(phase);
  const offset=amplitude*Math.cos(turn*(2.18*(phase/PAR.C+2*(p-j))));
  const point=add(PAR.at(phase),mul([-d[2],0,d[0]],offset));
  clouds.push({fresh,point,amplitude,age,s:phase});
 }
 const n=clouds.filter(c=>c.age>=-1e-8).length;
 return {clouds,n,tMS,point:clouds.at(-1).point,charge:.94*n,s:phase};
}
const endStack=stackSnapshot(1);
// Close the remaining sub-millimetre-time slice offsets at the start of the RF
// chapter as damping continues. Oscillations and turn count are slowed separately.
export function compression(f){
 const a=smooth((f-.16)/.67),s=endStack.s+(PAR.C*4+Z.parEK-endStack.s)*f;
 const sigmaPS=1132.4/Math.sqrt(1+a*((1132.4/277.9)**2-1));
 return {s,point:add(PAR.at(s),mul(sub(endStack.point,PAR.at(endStack.s)),1-smooth(f/.04))),
  tMS:700+250*f,charge:3.76,sigmaPS,rf12:26*a};
}
export function extractionPath(f){
 if(f<.43){
  const s=lerp(Z.parEK,PAR.C,f/.43),p=PAR.at(s);
  return add(p,[0,0,.25*smooth((s-PAR.C+1.67)/1.67)]);
 }
 return ptbAxis(lerp(Z.parX,Z.ptbEnd,(f-.43)/.57));
}
export function capturePath(f){
 if(f<.4)return ptbAxis(lerp(Z.ptbEnd,Z.boJoinX,f/.4));
 const u=(f-.4)/.6,s=-8+17*u;
 const d=BO.dir(s),delta=.155*Math.sin(4*PI*u)*Math.exp(-3.6*u);
 return add(BO.at(s),mul([-d[2],0,d[0]],delta));
}
export function ramp(f){
 const energyMeV=425+5575*f,tMS=190*f,s=9+(6*BO.C+168-9)*f;
 return {tMS,s,point:BO.at(s),energyMeV,loss:3.443*(energyMeV/6000)**4,
  field:energyMeV/6000,turns:tMS*814.653,charge:3.41};
}
// Illustration of bucket targeting by a frequency bump. The 40 ms time
// window and 1.2 ns initial offset are examples, not hardware set points.
export function synchronization(f){
 const errorNS=1.2*(1-f+Math.sin(turn*f)/turn);
 const offsetHz=1.2e-9*352e6/.04*(1-Math.cos(turn*f));
 const targetS=lerp(157.4,168,f),s=targetS-.299792458*errorNS;
 return {tMS:f*40,s,point:BO.at(s),targetS,errorNS,offsetHz,charge:3.41};
}
// A gate clock shared by the chart, gun and charge stop. The gun's
// longitudinal display scale is compressed to keep the whole 10 ns window in view.
export const gunGate={kicker:-1.929,stop:-1.554,rf:2.856,exit:-.47};
export const rfPitch=.299792458/gunGate.rf;
export const slots=Array.from({length:40},(_,i)=>{
 const ns=(i-5)/gunGate.rf;
 return {ns,pass:ns>=0&&ns<=10};
});
const speed=(gunGate.exit-gunGate.kicker)/18;
export function gunTrain(f){
 const {kicker,stop}=gunGate;
 const ns=lerp(slots[0].ns-(kicker-Z.gunS)/speed,18,smooth(f));
 const s=Math.max(Z.gunS,kicker+ns*speed),train=[];
 for(const [index,slot] of slots.entries()){
  const u=kicker+(ns-slot.ns)*speed;
  if(u<Z.gunS-1e-8||!slot.pass&&u>stop)continue;
  train.push({index,pass:slot.pass,u,deflect:slot.pass?0:.146*fraction(u,kicker,stop)});
 }
 return {s,ns,gate:ns>=0&&ns<10,train,accepted:slots.filter(b=>b.pass&&b.ns<=ns).length};
}
export const arc=2.55365*Z.alphaDepth;
export const alphaDistance=t=>t<0?t:t>1?t-1+arc:t*arc;
export function alphaSlice(d,slice){
 // Enlarge the separation only after the packet reaches the detail view.
 // There is no shift of either endpoint when entering or leaving this shot.
 const L=arc*(1+.112*slice),enter=smooth((d+.47)/.36),leave=smooth((d-arc-.075)/.478);
 const u=d+slice*((arc*.112+.017)*enter-.017*leave);
 return u<=0?gunAxis(u):u>=L?linacAxis(Z.alphaX+u-L):alphaAxis(u/L,slice);
}
export function injectorState(stage,f){
 f=clamp(f);
 const state=(p,focus,direction,distance)=>({stage,f,...p,focus,direction:unit(direction),distance});
 if(stage==='gun'){
  const train=gunTrain(f),point=gunAxis(train.s);
  return state({...train,point,energyMeV:3*smooth((train.s-Z.gunS)/.4)},mix(gunAxis(-2.37),gunAxis(-1.12),smooth((f-.16)/.79)),
   [.92,.53,-.08],1.47+1.05*smooth((f-.12)/.58));
 }
 if(stage==='alpha'){
  const t=lerp(-.47,1.58,f),d=alphaDistance(t),point=alphaSlice(d,0);
  const widthPS=lerp(18,3.2,smooth(t));
  return state({point,t,d,widthPS},mix(add(port,[-.21,0,-.08]),point,.2),[.19,1.82,.42],2.27);
 }
 if(stage==='linac'||stage==='chicane'||stage==='ltp'){
  const x=stage==='linac'?lerp(Z.alphaX+.58,Z.l2End,f):stage==='chicane'?lerp(Z.l2End,Z.chicaneEnd,f):lerp(Z.chicaneEnd,Z.ltpEnd,f);
  const point=linacAxis(x),energyMeV=linacEnergy(x);
  const sectionsPassed=sections.filter(e=>e.b<=x).length;
  if(stage==='linac')return state({point,x,energyMeV,sectionsPassed},add(point,[.31,.15,-.4]),[.16,.89,1],6.8+2.3*smooth(f/.34));
  if(stage==='chicane')return state({point,x,energyMeV,tailGone:x>=-88.85,separation:.355*dog(x)},
   mix([-88.82,0,Z.linZ+.57],point,.36),[.07,1,.31],10.46);
  return state({point,x,energyMeV,sectionsPassed},add(point,[.7,.14,-.42]),[.13,1,.68],17.7-5.3*smooth((f-.65)/.35));
 }
 if(stage==='parStack')return state(stackSnapshot(f),PAR.centre,[.035,1,.49],15.68);
 if(stage==='parRF')return state(compression(f),PAR.centre,[.035,1,.44],14.96);
 if(stage==='ptb'){
  const point=extractionPath(f),charge=lerp(3.76,3.41,smooth((f-.48)/.46));
  return state({point,charge},mix(PAR.centre,point,.45+.55*smooth(f/.6)),[.04,1,.43],14.8-5.45*smooth((f-.31)/.55));
 }
 if(stage==='boCapture')return state({point:capturePath(f),charge:3.41,s:lerp(-20,9,f),
  offset:f<.4?0:.155*Math.sin(4*PI*(f-.4)/.6)*Math.exp(-3.6*(f-.4)/.6)},capturePath(f),[.045,1,.36],10.6);
 if(stage==='boRamp')return state(ramp(f),BO.centre,[.03,1,.58],188.7);
 if(stage==='boSync'){
  const o=synchronization(f);
  return state(o,BO.at(o.targetS),[-.08,1,.61],6.7-2.2*smooth(f));
 }
 throw new RangeError('Unknown APS injector stage '+stage);
}
