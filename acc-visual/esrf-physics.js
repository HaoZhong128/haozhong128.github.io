import {ringPoint,offsetRingPoint,boosterPoint,transferPoint,BOOSTER_EXIT_U,INJECTION_U,beamlinePoint,photonPoint,OPTICS,CELL_LENGTH,RF_STATIONS,bunchPoints,linacPoint,pathTangent} from './esrf-layout.js';
export const ESRF_STAGES=['gun','linac','capture','booster','injection','lattice','rf','undulator','optics','diffraction'];
export const ESRF_STARTS=[0,10,24,36,52,72,88,102,120,138],ESRF_DURATION=160;
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function esrfFrame(time){time=clamp(Number.isFinite(time)?time:0,0,ESRF_DURATION);let index=ESRF_STARTS.findLastIndex(s=>time>=s);return {stage:ESRF_STAGES[index],local:time-ESRF_STARTS[index],index,time};}
export const ease=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,x)=>a+(b-a)*clamp(x);
export const EBS_FLOW={cell:24,slit:8,udStart:3.2,period:.18,udLength:2.16,speed:1.125,mag:1.9};
const circumference=32*CELL_LENGTH,flow=EBS_FLOW;
const gunExit=.13;
export function gunState(t){
 const points=[];
 for(let i=0;i<42;i++){
  const q=1-(i%7)/6,start=2.2+2.4*q;
  if(t<start)continue;
  const x=-.55+(.55+1.71+.42-.84*q)*clamp((t-start)/(10-start));
  const r=(.195-.122*ease((x+.35)/.99))*Math.sqrt((i+.5)/42);
  points.push([x,Math.sin(i*2.39996)*r,Math.cos(i*2.39996)*r]);
 }
 return {points,open:t>=3.35&&t<=6.05,hot:ease(t/2)};
}
export function linacState(t){
 let u,phase;
 if(t<2){u=mix(gunExit,.17,t/2);phase='buncher';}
 else if(t<5){u=mix(.17,.30,(t-2)/3);phase='drift';}
 else if(t<9){u=mix(.30,.59,(t-5)/4);phase='A';}
 else if(t<9.7){u=mix(.59,.64,(t-9)/.7);phase='link';}
 else if(t<13.7){u=mix(.64,.94,(t-9.7)/4);phase='B';}
 else{u=mix(.94,1,(t-13.7)/.3);phase='exit';}
 const f=clamp((t-2)/3),extent=.84-.63*f,energyMeV=.1+99.95*(clamp((u-.3)/.29)+clamp((u-.64)/.30));
 const position=linacPoint(u),tangent=pathTangent(linacPoint,u);
 return {u,phase,extent,energyMeV,position,tangent,points:bunchPoints(position,tangent,42,.073-.035*f,extent)};
}
export const linacEnergyMeV=t=>linacState(t).energyMeV;
export function boosterState(t){
 const u=clamp(t/16),turns=(4+BOOSTER_EXIT_U)*u,energyGeV=.2+5.8*(.5-.5*Math.cos(Math.PI*u)),gamma=1+energyGeV/.000510999;
 return {position:boosterPoint(turns),turns,energyGeV,beta:Math.sqrt(1-1/gamma**2),fieldFraction:Math.sqrt(energyGeV*(energyGeV+.001021998)/(6*(6+.001021998)))};
}
// Both populations must remain in the same RF bucket. The few turns shown represent
// many real turns. Magnification and a slowed local clock make the S3 crossing visible.
const finalTurns=1+(flow.cell-1)/32-INJECTION_U;
export function injectedTurns(dt){
 if(dt<0)return .003*dt-.011*dt*dt;
 if(dt<=2)return .003*dt;
 const q=clamp((dt-2)/10);
 return .006+.03*q*(1-q)**2+(finalTurns-.006)*ease(q);
}
export const bumpAmplitude=t=>.49*ease((t-5.75)/2.25)*(1-ease((t-8)/2.1));
export function bumpProfile(u,t){
 const du=Math.abs(((u-INJECTION_U+.5)%1+1)%1-.5);
 return bumpAmplitude(t)*(1-ease((du-.00235)/.0057));
}
export const storedOrbitPoint=(u,t)=>offsetRingPoint(u,bumpProfile(u,t));
export function injectionState(t){
 t=clamp(t,0,20);
 const dt=t-8,u=INJECTION_U+injectedTurns(dt),amp=.36*Math.exp(-Math.max(0,dt)*.58),bump=bumpProfile(u,t);
 const delta=amp*Math.cos(Math.max(0,dt)*5.9);
 const position=dt<0?transferPoint('tl2',t/8):offsetRingPoint(u,bump+delta);
 return {position,u,packetCount:1,phase:t<.62?'extract':t<7.36?'transfer':t<8?'septum':t<10.1?'bump':'damping',bump:bumpAmplitude(t)/.49,relative:delta,amplitude:amp,settled:t>15};
}
export const rfEntrance=1.25;
const latticeEnd=flow.cell/32-rfEntrance/circumference;
export function latticeState(t){
 const u=(flow.cell-1)/32+clamp(t/16)*(latticeEnd-(flow.cell-1)/32),s=u*32-(flow.cell-1);
 const peak=q=>Math.exp(-(((s-q)/.093)**2)),disp=(peak(.275)+peak(.725))*Math.sin(Math.PI*s)**.32;
 return {u,s,position:ringPoint(u),disp,offset:.38*disp};
}
// Follow a forward passage through C25 -> C5 -> C7. Equal synchronous kicks are
// a display convention. Show integrated gain separately from the per-turn loss.
const startTimes={25:0,5:6.8,7:11.4},endTimes={25:4.5,5:10.5,7:14};
export const rfWindow=cell=>({from:startTimes[cell],to:endTimes[cell],u:(cell-1)/32+(cell===25?0:1)});
export const rfGaps=RF_STATIONS.flatMap(({cell,count})=>{
 const {from,to,u}=rfWindow(cell);
 return Array.from({length:count},(_,i)=>{
  const dx=(i-(count-1)/2)*.46;
  return {cell,index:i+1,u:u+dx/circumference,time:from+(to-from)*(.5+dx/(2*rfEntrance)),step:(to-from)*.46/(2*rfEntrance)};
 });
});
export function rfState(t){
 t=clamp(t,0,14);
 const station=t<4.5?25:t<10.5?5:7,window=rfWindow(station),{from,to}=window;
 const prev=rfWindow(station===5?25:5),inTransit=t<from;
 const u=inTransit?mix(prev.u+rfEntrance/circumference,window.u-rfEntrance/circumference,ease((t-prev.to)/(from-prev.to))):
 window.u+mix(-rfEntrance,rfEntrance,(t-from)/(to-from))/circumference;
 let gain=0,passed=0;
 const gaps=rfGaps.map(g=>{
  const q=(t-g.time)/g.step,active=g.cell===station&&!inTransit;
  gain+=ease((q+.25)*2);passed+=q>=0?1:0;
  return {...g,field:active?Math.cos(q*2*Math.PI):0,lit:active?Math.exp(-q*q*18):0};
 });
 const gainMeV=3*gain/13,selected=gaps.filter(g=>g.cell===station);
 return {gaps,station,inTransit,u,position:ringPoint(u),passed,energyMeV:5997+gainMeV,gainMeV,field:selected[0].field,inGap:gaps.some(g=>g.lit>.32)};
}
const k=2*Math.PI/flow.period;
export function undulatorOffset(s){
 if(Math.abs(s)>=1.08)return 0;
 const w=ease((1.08-Math.abs(s))/.088);
 return -.112*Math.cos((s+1.08)*k)*w;
}
export const undulatorPoint=s=>beamlinePoint(s,0,undulatorOffset(s));
export function undulatorState(t){
 if(t<flow.udStart){
  const q=ease((t-.97)/(flow.udStart-1.94)),u=mix(6/32+rfEntrance/circumference,30/32-1.08/circumference,q);
  return {s:-1.08,u,position:ringPoint(u),transit:true};
 }
 const age=(t-flow.udStart)%4,s=-1.08+flow.speed*age,u=30/32+s/circumference;
 return {s,u,position:s<1.08?undulatorPoint(s):ringPoint(u),transit:false};
}
export function undulatorEmission(t){
 const a=t-flow.udStart,events=[];
 for(let cycle=Math.max(0,Math.floor((a-4)/4));cycle<=Math.floor(a/4);cycle++)for(let i=1;i<24;i++){
  const emitted=flow.udStart+cycle*4+i*.08,age=t-emitted,s0=-1.08+flow.period*i/2,s=s0+5*age;
  if(age>=-1e-12&&s<=8)events.push({s,s0,z0:undulatorOffset(s0),age:Math.max(0,age),emitted,index:i});
 }
 return events;
}
const HC=12.39841984,ENERGY=60,LAMBDA=HC/ENERGY;
export const ID31_ENERGY=ENERGY,ID31_LAMBDA=LAMBDA,SI_THETA=Math.asin(LAMBDA/(2*3.1356));
export const opticalFront=t=>mix(7.9,OPTICS.t3,t/18);
export function opticalRay(s,ay,az,selected){
 if(s>=OPTICS.mono1+1.875&&!selected)return null;
 if(s>=OPTICS.slit-.16&&(Math.abs(ay*OPTICS.slit)>.177||Math.abs(az*OPTICS.slit)>.123))return null;
 if(s>=OPTICS.t1-.9&&Math.hypot(ay,az)*OPTICS.t1>.277)return null;
 const extent=s<OPTICS.t1?s:s<OPTICS.t2?OPTICS.t1:s<OPTICS.t3?mix(12,5,(s-OPTICS.t2)/(OPTICS.t3-OPTICS.t2)):mix(5,0,(s-OPTICS.t3)/(OPTICS.sample-OPTICS.t3));
 return (selected?photonPoint:beamlinePoint)(s,ay*extent,az*extent);
}
const arm=OPTICS.detector-OPTICS.sample;
const ideal=[2,1.44,1.18].map(d=>{
 const twoTheta=2*Math.asin(LAMBDA/(2*d));
 return {d,twoTheta,radius:Math.tan(twoTheta)*arm*flow.mag};
});
const record=Array.from({length:180},(_,i)=>{
 const r=ideal[i%3],a=i*2.39996;
 const y=Math.sin(a)*r.radius,z=Math.cos(a)*r.radius;
 return {time:5+i*10/180,ring:i%3,position:photonPoint(OPTICS.detector,y,z),intensity:.6+.4*(i%7)/6};
});
const detectorCentre=photonPoint(OPTICS.detector);
const radius=h=>Math.hypot(...h.position.map((v,i)=>v-detectorCentre[i]));
// No prior spacings, event labels or scattering angles enter this detector reduction.
// A 0.06 display-unit separation is adequate for the three ideal resolved peaks shown.
export function reduceExposure(hits){
 const data=hits.map(h=>({r:radius(h),w:h.intensity??1})).sort((a,b)=>a.r-b.r),peaks=[];
 for(const {r,w} of data){
  if(!peaks.length||r-peaks.at(-1).last>.06)peaks.push({sum:0,w:0,count:0});
  const p=peaks.at(-1);p.sum+=w*r;p.w+=w;p.last=r;p.count++;
 }
 return peaks.map(p=>{
  const radius=p.sum/p.w,twoTheta=Math.atan(radius/(arm*flow.mag));
  return {radius,twoTheta,d:LAMBDA/(2*Math.sin(twoTheta/2)),count:p.count};
 });
}
const reduced=reduceExposure(record);
export function diffractionState(t){
 t=clamp(t,0,22);
 const hits=record.filter(h=>t>=h.time),flights=record.filter(h=>t>=h.time-3&&t<h.time).map(h=>{
  const q=clamp((t-h.time+3)/3),start=photonPoint(OPTICS.sample);
  return {progress:q,hit:h,position:start.map((v,k)=>mix(v,h.position[k],q))};
 });
 const fitted=t>=18,peaks=fitted?reduced:[];
 return {phase:t<2?'incident':t<5?'scatter':t<15?'exposure':t<18?'readout':'fit',hits,flights,rings:ideal,fitted,peaks,inferredD:fitted?peaks[0].d:null,energyKeV:ENERGY,wavelength:LAMBDA};
}
