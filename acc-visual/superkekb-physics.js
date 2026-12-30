import {fitTrack,fittedTrackPoint} from './bepc-physics.js';
export {fittedTrackPoint};
export const SUPER_STAGES=['electron','positron','damping','acceleration','injection','rings','focus','detector'];
export const SUPER_STARTS=[0,17,34,56,76,112,140,152],SUPER_DURATION=176;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export function superFrame(time){const t=clamp(time,0,SUPER_DURATION),index=Math.max(0,SUPER_STARTS.findLastIndex(s=>t>=s)),duration=(SUPER_STARTS[index+1]??SUPER_DURATION)-SUPER_STARTS[index];return {stage:SUPER_STAGES[index],index,local:t-SUPER_STARTS[index],progress:(t-SUPER_STARTS[index])/duration,time:t,duration};}
export function sourceState(mode,time){const t=clamp(time,0,12),positive=mode==='positron';return {mode,usesTarget:positive,phase:positive?(t<4?'primary':t<7?'conversion':'capture'):(t<3?'photoemission':t<6?'bunching':'acceleration'),progress:t/12};}
import {DR_L,BT,sign,add,mix,sat,ease,injectorPoint,hotGunPoint,driverPoint,drAt,drBranchPoint,incomingPoint,injectionPoint,injectedAt,bumpAt} from './superkekb-layout.js';
export function key(t,knots){
 if(t<=knots[0][0])return knots[0][1];
 for(let i=1;i<knots.length;i++)if(t<=knots[i][0]){
  const [a,x]=knots[i-1],[b,y]=knots[i];return x+(y-x)*ease((t-a)/(b-a));
 }
 return knots.at(-1)[1];
}
export const dampingEnvelope=t=>Math.sqrt(.023+.977*Math.exp(-2*Math.max(0,t)*40/12/11.5));
export function drState(t){
 const f=sat((t-4)/12),phase=f*(2+(DR_L/2+9)/DR_L);
 if(t<4)return {branch:'LTR',u:t/4,ms:0,spread:5-3.5*ease(t/2),size:1,pos:drBranchPoint('in',t/4)};
 if(t>=16)return {branch:'RTL',u:(t-16)/6,ms:40,sigma:6.6-5.3*ease((t-19)/3),size:dampingEnvelope(12),pos:drBranchPoint('out',(t-16)/6)};
 return {branch:'DR',u:phase,ms:f*40,size:dampingEnvelope(t-4),pos:drAt(phase)};
}
export function injectionState(t){
 const q=t<18?'electron':'positron',v=t%18,length=BT[q].length;
 const s=v<7?(v/7-1)*(length-4)-4:v<12?(v-12)*.8:(v-12)*1.1;
 const u=sat(1+s/length),p=s<0?incomingPoint(q,u):injectedAt(q,s),bump=ease((v-6.3)/1.8)*(1-ease((v-15.2)/1.55));
 return {q,v,s,u,bump,pos:p,stored:injectionPoint(q,s,bump*bumpAt(s)),visible:v<16.2};
}
export function sourcePulse(mode,t){
 if(mode==='electron'){
  const u=key(t,[[1.5,.025],[6.5,.115],[13,.382]]);
  return {u,pos:injectorPoint(u),visible:t>=1.5&&t<=13,width:.125-.079*ease((t-2)/3),long:.26+(.59-.26)*ease((t-1.5)/1.6)-.535*ease((t-3.1)/3.5)};
 }
 const u=t<=4?.017+.493*ease(t/4):key(t,[[5,.51],[10,.571],[17,.65]]);
 const pos=t<4?(u<.107?hotGunPoint((u-.017)/.09):driverPoint(u)):add(injectorPoint(u),[0,.36,0],1-ease((t-5)/1.85));
 return {u,pos,visible:true,width:t<5?.04:.057+.355*Math.sin(Math.PI*sat((t-5)/4)),long:.135};
}
export function linacState(t){
 const q=t<9?'positron':'electron',u=key(t,t<9?[[0,.78],[5.5,1]]:[[9,.38],[13,.51],[20,1]]);
 return {q,u,pos:injectorPoint(u),visible:t<=5.5||t>=9};
}
// 30 May 2026, Belle II HV on (KEK). sigmaX excludes dispersion.
export const record={bunches:2053,sigmaY:.251,betaY:.9,betaX:55,luminosity:5.28,
 positron:{mA:1590,sigmaZ:5.3,sigmaX:Math.sqrt(55*4)},electron:{mA:1244,sigmaZ:5.7,sigmaX:Math.sqrt(55*4.6)}};
export const HALF_ANGLE=.0415,CM=2*Math.sqrt(28)*Math.cos(HALF_ANGLE);
export const BELLE_FIELD=1.5,MUON_MASS=.1056583755;
export const EVENT_PX=1.5*Math.cos(HALF_ANGLE),EVENT_PZ=-5.5*Math.sin(HALF_ANGLE),EVENT_PY=Math.sqrt((CM/2)**2-MUON_MASS**2);
export const EVENT_PT=Math.hypot(EVENT_PY,EVENT_PZ);
const R=EVENT_PT/(.299792458*BELLE_FIELD),phi=q=>Math.atan2(EVENT_PZ,q*EVENT_PY);
export const DETECTOR_RADII=[['PXD',.014],['PXD',.022],['SVD',.038],['SVD',.08],['SVD',.104],['SVD',.135],...Array.from({length:56},(_,i)=>['CDC',.17+i*(1.116-.17)/55]),['TOP',1.22],['ECL',1.5],['KLM',1.95],['KLM',2.15]];
// CM muon momenta along ±Y are perpendicular to the XZ boost.
// The laboratory transverse velocity rotates by -q*s/R around +X.
export function belleTrack(q,s){
 const a=phi(q),b=a-q*s/R;
 return [EVENT_PX/EVENT_PT*s,q*R*(Math.sin(a)-Math.sin(b)),q*R*(Math.cos(b)-Math.cos(a))];
}
export function reconstruct(hits){
 // Two well-separated barrel arms. Association uses position, never truth charge.
 const measurements=[];
 for(const hemi of [-1,1]){
  const tracker=hits.filter(h=>['PXD','SVD','CDC'].includes(h.detector)&&h.measured[1]*hemi>0)
   .sort((a,b)=>Math.hypot(...a.measured.slice(1))-Math.hypot(...b.measured.slice(1)));
  const fit=fitTrack(tracker,BELLE_FIELD);if(!fit)continue;
  const first=tracker[0].measured,last=tracker.at(-1).measured;
  const a0=Math.atan2(first[2]-fit.center[1],first[1]-fit.center[0]),a1=Math.atan2(last[2]-fit.center[1],last[1]-fit.center[0]),arc=Math.abs(Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0)))*fit.radius;
  if(!(arc>1e-6))continue;
  const pX=fit.pT*(last[0]-first[0])/arc,p=Math.hypot(fit.pT,pX);
  measurements.push({...fit,q:fit.charge,x0:first[0],pX,p,energy:Math.hypot(p,MUON_MASS),arc});
 }
 return measurements.sort((a,b)=>a.q-b.q);
}
export function fittedPoint(fit,s){const p=fittedTrackPoint(fit,s);p[0]=fit.x0+fit.pX/fit.pT*s;return p;}
// Nonuniform demonstration clock resolves the PXD/SVD before the outer barrel.
export const eventFlight=t=>t<5?.15*sat((t-3)/2):.15+2.25*sat((t-5)/5);
export const beamDistance=(stage,t)=>stage==='focus'?1.3+11.1*(1-ease(t/12)):1.3*(1-sat(t/3));
export function detectorState(time){
 const t=clamp(time,0,24),travel=eventFlight(t),hits=[];
 for(const q of [-1,1])for(const [detector,radius] of DETECTOR_RADII){
  const s=2*R*Math.asin(radius/(2*R));if(s>travel)continue;
  const position=belleTrack(q,s),measured=position.map((v,i)=>v+0.000002*Math.sin(radius*71+q+i));
  hits.push({q,detector,radius,position,measured});
 }
 const acquired=t>=14,reconstructed=t>=19,measurements=reconstructed?reconstruct(hits):[];
 return {time:t,travel,hits,acquired,reconstructed,measurements,tracks:t>3?[-1,1].map(q=>({q,points:Array.from({length:81},(_,i)=>belleTrack(q,travel*i/80))})):[],phase:t<3?'approach':t<10?'hits':t<14?'trigger':t<16?'readout':t<19?'hlt':'reconstruction',incoming:1-clamp(t/3,0,1),flash:t>=3&&t<3.45};
}
