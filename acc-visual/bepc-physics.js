// Original BEPCII design, BESIII Collaboration, arXiv:0911.4960 Table 1.
// Geometry is shared by the facility, cameras and overview illustration.
export {ringPoint,ringTangent,ringDirection,injectionPoint,injectionJoin,sourcePoint,INJECTOR_END} from './bepc-layout.js';
export const BEPC_DESIGN=Object.freeze({circumferenceM:237.5,energyGeV:1.89,rfMHz:499.8,bunches:93,fullCrossingMrad:22});
export const BEPC_SOURCE='https://arxiv.org/abs/0911.4960';
export const TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export const SOURCE_STAGES={electron:['阴极发射电子','引出与聚束','电子束加速'],positron:['电子束打靶','轫致辐射光子','产生电子—正电子对','选择与捕获正电子','正电子束加速']};
export function sourceSnapshot(time,mode='auto'){
 const elapsed=clamp(time,0,24),selected=mode==='auto'?(elapsed<12?'electron':'positron'):mode;
 const positive=selected==='positron',phase=mode==='auto'?(positive?elapsed-12:elapsed):clamp(time,0,12);
 const stage=positive?(phase<3?0:phase<4?1:phase<5?2:phase<7?3:4):(phase<1.5?0:phase<4?1:2);
 const electronX=positive?-104+13*clamp(phase/3,0,1):phase<1.5?-104+2.5*phase/1.5:phase<4?-101.5+23.5*(phase-1.5)/2.5:-78+26*(phase-4)/8;
 const positronX=phase<5?-89.6+2.6*clamp(phase-4,0,1):phase<7?-87+9*(phase-5)/2:-78+26*(phase-7)/5;
 return {mode:positive?'positron':'electron',phase,stage,label:SOURCE_STAGES[positive?'positron':'electron'][stage],conversionVisible:positive,
  electronX,positronX,photonX:-91+1.4*clamp(phase-3,0,1),
  electronsVisible:!positive||phase<3.3,photonsVisible:positive&&phase>=3&&phase<4.25,
  positronsVisible:positive&&phase>=4,rejectedVisible:positive&&phase>=4&&phase<7,
  width:positive?.035-.023*clamp((phase-5)/2,0,1):.019-.007*clamp((phase-1.5)/2.5,0,1)};
}
export function beamOverlap(sigma,offset){return Math.exp(-offset*offset/(4*sigma*sigma))/(sigma*sigma);}
// Solenoid B is +x. The two muons leave along opposite y directions.
// Lorentz curvature: radius [m] = pT [GeV/c] / (0.299792458 B [T]).
export function muonTrack(charge,pT,field,length){
 if(Math.abs(field)<1e-10)return [0,charge*length,0];
 const radius=pT/(.299792458*field),angle=length/radius;
 return [0,charge*radius*Math.sin(angle),-radius*(1-Math.cos(angle))];
}
export const EVENT_STAGES=['电子与正电子接近','对撞产生新粒子','新粒子穿过探测器','形成探测信号','触发选择','读出与事件组装','记录原始数据','拟合径迹与推算能量'];
export const EVENT_TIMES=[0,3,4.5,9,12,14,17,20];
export const eventStage=time=>Math.max(0,EVENT_TIMES.findLastIndex(t=>clamp(time,0,24)>=t));
export function eventSnapshot(pT,field,time){
 const t=clamp(time,0,24),stage=eventStage(t),travel=t<4.5?.16*clamp((t-3.3)/1.2,0,1):.16+clamp((t-4.5)/4.5,0,1)*1.99;
 const radii=[.18,.32,.46,.60,.74,.88,1.1,1.7,1.9];
 const hits=[];
 for(const charge of [-1,1])for(const radius of radii){
  const curvature=field===0?Infinity:Math.abs(pT/(.299792458*field));
  const length=Number.isFinite(curvature)?2*curvature*Math.asin(Math.min(1,radius/(2*curvature))):radius;
  if(length<=travel){
   const position=muonTrack(charge,pT,field,length),detector=radius<.81?'MDC':radius<1?'TOF':radius<1.3?'EMC':'MUC';
   // Fixed illustrative measurement perturbations, not a BESIII resolution model.
   const measured=position.map((v,i)=>i?v+.00008*Math.sin(radius*37+charge*2+i):v);
   hits.push({charge,radius,position,measured,detector});
  }
 }
 return {stage,travel,hits,reconstructed:stage===7,incomingDistance:3.1*clamp(1-t/3,0,1),
  collisionVisible:t>=3&&t<3.8,productsVisible:t>=3.3&&t<9,fitProgress:clamp((t-20)/3,0,1)};
}
export const MUON_MASS_GEV=.1056583755;
export const BEPC_EVENT_PT=Math.sqrt(BEPC_DESIGN.energyGeV**2-MUON_MASS_GEV**2);
// Algebraic least-squares circle fit to measured transverse (y,z) coordinates.
// No truth momentum, radius or trajectory is accepted by this reconstruction.
export function fitTrack(hits,field){
 if(hits.length<3||!Number.isFinite(field)||Math.abs(field)<1e-10)return null;
 const a=Array.from({length:3},()=>[0,0,0,0]);
 for(const h of hits){const [,y,z]=h.measured,rows=[y,z,1],rhs=-(y*y+z*z);for(let i=0;i<3;i++){for(let j=0;j<3;j++)a[i][j]+=rows[i]*rows[j];a[i][3]+=rows[i]*rhs;}}
 for(let i=0;i<3;i++){let pivot=i;for(let j=i+1;j<3;j++)if(Math.abs(a[j][i])>Math.abs(a[pivot][i]))pivot=j;[a[i],a[pivot]]=[a[pivot],a[i]];
  const d=a[i][i];if(Math.abs(d)<1e-12)return null;for(let j=i;j<4;j++)a[i][j]/=d;
  for(let k=0;k<3;k++)if(k!==i){const f=a[k][i];for(let j=i;j<4;j++)a[k][j]-=f*a[i][j];}
 }
 const cy=-a[0][3]/2,cz=-a[1][3]/2,radius=Math.sqrt(cy*cy+cz*cz-a[2][3]);
 if(!Number.isFinite(radius))return null;
 const first=hits[0].measured,last=hits.at(-1).measured,startAngle=Math.atan2(first[2]-cz,first[1]-cy);
 const endAngle=Math.atan2(last[2]-cz,last[1]-cy),delta=Math.atan2(Math.sin(endAngle-startAngle),Math.cos(endAngle-startAngle)),direction=Math.sign(delta)||1;
 const pT=.299792458*Math.abs(field)*radius;
 return {radius,center:[cy,cz],startAngle,direction,charge:-direction*Math.sign(field),pT,momentum:pT,energy:Math.hypot(pT,MUON_MASS_GEV),samples:hits.length};
}
export function fittedTrackPoint(fit,s){
 const angle=fit.startAngle+fit.direction*s/fit.radius;
 return [0,fit.center[0]+fit.radius*Math.cos(angle),fit.center[1]+fit.radius*Math.sin(angle)];
}
export function eventData(pT,field,time){
 const s=eventSnapshot(pT,field,time),counts={MDC:0,TOF:0,EMC:0,MUC:0};
 const records=s.hits.map((h,i)=>{const detector=h.detector;counts[detector]++;return {detector,channel:i+1,signal:Math.round(100+25*Math.abs(h.measured[1])),position:h.measured,timeNs:Math.hypot(...h.measured)/.299792458,eventId:'SIM-0001'};});
 const fits=s.reconstructed?[-1,1].map(q=>fitTrack(records.filter(h=>h.detector==='MDC'&&Math.sign(h.position[1])===q).map(h=>({measured:h.position})).sort((a,b)=>Math.hypot(...a.measured)-Math.hypot(...b.measured)),field)).filter(Boolean):[];
 return {stage:s.stage,channels:records.length,counts,accepted:s.stage>=4&&counts.MDC>=4&&counts.TOF>=2,records:s.stage>=5?records:[],stored:s.stage>=6,tracks:fits.length,fits};
}
