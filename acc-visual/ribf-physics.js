// Installed uranium route; nominal energies and RF from the RIKEN references.
// Turn counts, gap increments and elapsed display time are illustrative, not a machine tune.
import {ionKinematics} from './ribf-pid.js';
export const TAU=Math.PI*2,DEG=Math.PI/180,U_MEV=931.49410242,C_M_NS=.299792458;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const RIBF_STAGES=['source','charge','buncher','rfq','dtl','rrc-injection','rrc','helium','frc','graphite','irc','src-injection','src','extraction','production','collection','degrader','separation','tracking','timing','ionization','identification','tagged-beam','records'];
export const RIBF_LENGTHS=[16,16,16,20,22,18,26,20,26,20,26,18,28,20,20,18,20,18,22,22,22,24,18,24];
export const RIBF_STARTS=RIBF_LENGTHS.map((_,i)=>RIBF_LENGTHS.slice(0,i).reduce((a,b)=>a+b,0));
export const RIBF_DURATION=RIBF_LENGTHS.reduce((a,b)=>a+b,0);
export function ribfFrame(time){time=clamp(time,0,RIBF_DURATION);let index=RIBF_STAGES.length-1;while(index>0&&time<RIBF_STARTS[index])index--;return {stage:RIBF_STAGES[index],index,local:time-RIBF_STARTS[index],time};}
const betaFromEnergy=e=>Math.sqrt(1-1/(1+e/U_MEV)**2);
const energyAtRadius=(r,rf,h)=>{const beta=TAU*r*rf/(h*1000*C_M_NS);return U_MEV*(1/Math.sqrt(1-beta*beta)-1);};
// The graphite exit energy is inferred from the published IRC injection radius and RF;
// it is not a published graphite-loss setpoint. This boundary is exposed in UI copy.
export const GRAPHITE_EXIT_MEVU=energyAtRadius(2.78,36.5,7);
export const MACHINES={
 rrc:{K:540,sectors:4,Q:35,rfMHz:18.25,h:9,direction:1,ein:.669,eout:10.8,rin:.89,rout:3.56,turns:80.875,startDeg:270,sectorOffset:0,sectorOpening:50},
 frc:{K:700,sectors:4,Q:64,rfMHz:54.75,h:12,direction:1,ein:10.45,eout:50.7,rin:1.56,rout:3.30,turns:96.5,startDeg:270,sectorOffset:45,sectorOpening:58},
 irc:{K:980,sectors:4,Q:86,rfMHz:36.5,h:7,direction:-1,ein:GRAPHITE_EXIT_MEVU,eout:114,rin:2.78,rout:4.15,turns:128+15/360,startDeg:105,sectorOffset:45,sectorOpening:53},
 src:{K:2600,sectors:6,Q:86,rfMHz:36.5,h:6,direction:1,ein:114,eout:345,rin:3.56,rout:5.36,turns:192,startDeg:240,sectorOffset:30,sectorOpening:25}
};
// Azimuths are display coordinates aligned to the source drawings, not surveyed ports.
export const CYCLOTRON_GAPS={
 rrc:[{cavity:'R1',angleDeg:305},{cavity:'R1',angleDeg:325},{cavity:'R2',angleDeg:125},{cavity:'R2',angleDeg:145}],
 frc:[{cavity:'R1',angleDeg:0},{cavity:'R2',angleDeg:180},{cavity:'FT',angleDeg:90,flatTop:true}],
 irc:[{cavity:'R1',angleDeg:0},{cavity:'R2',angleDeg:180},{cavity:'FT',angleDeg:105,flatTop:true}],
 src:[...[0,60,120,300].map((angleDeg,i)=>({cavity:'R'+(i+1),angleDeg})),{cavity:'FT',angleDeg:180,flatTop:true}]
};
const schedules={};
for(const [name,m]of Object.entries(MACHINES)){
 const offsets=CYCLOTRON_GAPS[name].map(g=>({...g,offset:((m.direction*(g.angleDeg-m.startDeg)%360+360)%360)/360,weight:g.flatTop?-1/9:1})).sort((a,b)=>a.offset-b.offset),events=[];
 for(let n=0;n<Math.ceil(m.turns);n++)for(const g of offsets){const at=n+g.offset;if(at>0&&at<m.turns)events.push({...g,at});}
 schedules[name]={events,gain:(m.eout-m.ein)/events.reduce((s,e)=>s+e.weight,0)};
}
export const accelerationEvents=name=>schedules[name].events;
export function orbitAtEnergy(machine,energyMeVu){const m=MACHINES[machine],gamma=1+energyMeVu/U_MEV,beta=betaFromEnergy(energyMeVu),periodNs=1000*m.h/m.rfMHz,radiusM=beta*C_M_NS*periodNs/TAU;return {gamma,beta,periodNs,radiusM,rigidityTm:ionKinematics(energyMeVu,238,m.Q).rigidityTm};}
export function cyclotronState(machine,turns){const m=MACHINES[machine];if(!m)throw new RangeError('Unknown RIBF cyclotron');turns=clamp(turns,0,m.turns);const s=schedules[machine],half=.002;let total=0,activeGap=null;
 for(const e of s.events){if(turns>=e.at+half)total+=e.weight;else if(turns>e.at-half){total+=e.weight*smooth((turns-e.at+half)/(2*half));activeGap=e;break;}else break;}
 const energyMeVu=m.ein+total*s.gain;
 const gaps=CYCLOTRON_GAPS[machine].map(g=>{const offset=((m.direction*(g.angleDeg-m.startDeg)%360+360)%360)/360,harmonic=g.flatTop?3:1,phase=TAU*m.h*harmonic*(turns-offset);return {...g,phase,frequencyMHz:m.rfMHz*harmonic,field:Math.cos(phase)*(g.flatTop?-1/9:1),crossing:activeGap?.angleDeg===g.angleDeg};});
 return {machine,turns,angle:(m.startDeg+m.direction*turns*360)*DEG,energyMeVu,A:238,Z:92,Q:m.Q,...orbitAtEnergy(machine,energyMeVu),gaps,activeGap,illustrativeTurns:true};
}
export function sourceState(local){const Q=Math.floor(35*smooth((local-2)/9)),extracted=local>=12;return {A:238,Z:92,Q,boundElectrons:92-Q,extracted,energyMeVu:.0033*smooth((local-12)/4),microwaveGHz:28,ecrFieldT:TAU*28e9*9.1093837139e-31/1.602176634e-19,electronHeating:smooth(local/3),progress:clamp(local/16)};}
export function chargeSelection(local){const progress=clamp(local/16),reference=ionKinematics(.0033,238,35).rigidityTm;return [33,34,35,36,37].map(Q=>{const energyMeVu=.0033*Q/35,rigidityTm=ionKinematics(energyMeVu,238,Q).rigidityTm;return {A:238,Z:92,Q,accepted:Q===35,energyMeVu,rigidityTm,bendFraction:reference/rigidityTm,progress};});}
export function bunchingState(local){const chirp=smooth(local/5),drift=clamp((local-6)/10);return Array.from({length:37},(_,i)=>{const initial=(i-18)/18,shift=-.00012*Math.sin(initial*1.2)*chirp;return {initial,phase:initial+shift/.00012*drift*.9,energyMeVu:.0033+shift,progress:clamp(local/16)};});}
export const LINAC={rfq:{gaps:93,rods:4,ein:.0033,eout:.1},dtl1:{gaps:10,ein:.1,eout:.22},dtl2:{gaps:10,ein:.22,eout:.45},dtl3:{gaps:8,ein:.45,eout:.669}};
const linacSchedule={};
for(const [name,m]of Object.entries(LINAC)){const cells=Array.from({length:m.gaps},(_,i)=>betaFromEnergy(m.ein+(m.eout-m.ein)*(i+.5)/m.gaps)),sum=cells.reduce((a,b)=>a+b,0);let s=0;linacSchedule[name]=cells.map((length,i)=>{const position=(s+length*.5)/sum;s+=length;return {index:i,position,lengthFraction:length/sum,polarity:i%2?-1:1};});}
export const linacGaps=section=>linacSchedule[section];
export function linacState(section,progress){const m=LINAC[section];if(!m)throw new RangeError('Unknown RILAC2 section');progress=clamp(progress);const gaps=linacSchedule[section],half=Math.min(.002,1/(m.gaps*8));let passed=0,activeGap=null;
 for(const g of gaps){if(progress>=g.position+half)passed++;else if(progress>g.position-half){passed+=smooth((progress-g.position+half)/(2*half));activeGap=g;break;}else break;}
 const energyMeVu=m.ein+(m.eout-m.ein)*passed/m.gaps;
 const nearest=gaps.reduce((a,b)=>Math.abs(b.position-progress)<Math.abs(a.position-progress)?b:a),phase=Math.PI*(nearest.index+(progress-nearest.position)/nearest.lengthFraction);
 return {section,progress,A:238,Z:92,Q:35,energyMeVu,beta:betaFromEnergy(energyMeVu),passed,activeGap,phase,rfMHz:36.5,gaps:gaps.map(g=>({...g,field:g.polarity*Math.cos(phase),crossing:g===activeGap}))};
}
export function stripperState(which,local){const helium=which==='helium';if(!helium&&which!=='graphite')throw new RangeError('Unknown stripper');const qi=helium?35:64,qf=helium?64:86,ein=helium?10.8:50.7,eout=helium?10.45:GRAPHITE_EXIT_MEVU,f=smooth((local-5)/5),Q=Math.round(qi+(qf-qi)*f),energyMeVu=ein+(eout-ein)*f;
 const branches=[qf-2,qf-1,qf,qf+1,qf+2].map(q=>({A:238,Z:92,Q:q,accepted:q===qf,energyMeVu:eout,rigidityTm:ionKinematics(eout,238,q).rigidityTm,bendFraction:q/qf}));
 return {which,progress:clamp(local/20),A:238,Z:92,Q,boundElectrons:92-Q,removedElectrons:Q-qi,energyMeVu,energyInferred:!helium,selectedFraction:helium?.20:.25,branches,selected:local>=14};
}
