export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a)),mix=(a,b,f)=>a+(b-a)*f;
export const CEBAF_STAGES=['source','buckets','buncher','injector','linac','spreader','recirculation','phase','extraction','hall-d','diamond','tagger','collimator','reaction','tracking','calorimeter','readout','records'];
export const CEBAF_LENGTHS=[14,16,18,18,22,18,42,18,24,22,18,20,18,20,24,22,22,24];
export const CEBAF_STARTS=CEBAF_LENGTHS.map((_,i)=>CEBAF_LENGTHS.slice(0,i).reduce((a,b)=>a+b,0)),CEBAF_DURATION=CEBAF_LENGTHS.reduce((a,b)=>a+b,0);
export function cebafFrame(t){t=clamp(t,0,CEBAF_DURATION);let index=CEBAF_STARTS.findLastIndex(s=>t>=s);return {stage:CEBAF_STAGES[index],index,local:t-CEBAF_STARTS[index]};}
export const LINAC_GAIN=11.7/(11+.11284),INJECTION_ENERGY=.11284*LINAC_GAIN;
export const beamEnergy=traversals=>INJECTION_ENERGY+LINAC_GAIN*clamp(traversals,0,11);
// One display unit per linac or return arc; physical speed is already ~c.
export function passState(u){u=clamp(u,0,21);const index=Math.min(20,Math.floor(u)),fraction=u-index,n=Math.floor(index/2),arc=index%2===1;return {index,fraction,section:arc?(n%2?'west':'east'):(n%2?'south':'north'),arc:arc?n+1:null,linacTransit:n+1,energyGeV:beamEnergy(n+(arc?1:fraction))};}
// An illustrative six-bucket assignment, not an audited laser channel map.
export function bucketState(n){const slot=((Math.floor(n)%6)+6)%6;return {slot,hall:['A','D','B',null,'C',null][slot],timeNS:n/1.497};}
// Spatial order is opposite to arrival order. Keep exact RF pitch at both
// ends of the visible region instead of wrapping 24 buckets at 25 pitches.
export function bucketTrain(t){
 const clock=t*1.5,n=Math.floor(clock);
 return Array.from({length:24},(_,k)=>({...bucketState(n-k),n:n-k,x:(clock-n+k)*.52}));
}
// Illustrative thin-gap velocity modulation in enlarged display coordinates.
export function buncherPacket(t){
 const centre=4+12.9*clamp(t/18),at=10;
 const points=Array.from({length:71},(_,n)=>{
  const initial=(n-35)/35,arrival=centre+initial*2-at;
  const kick=-Math.sin(.76*initial)/Math.sin(.76);
  const x=centre+initial*2+kick*1.85*clamp(arrival/3.22);
  return {x,initial,arrival,kick,n};
 });
 const nearest=points.reduce((a,b)=>Math.abs(a.x-at)<Math.abs(b.x-at)?a:b);
 return {points,centre,width:points.at(-1).x-points[0].x,field:Math.abs(nearest.x-at)<.22?-nearest.kick:0};
}

export const injectorTime=t=>mix(.63*16.9/34,1,clamp(t/18));
export const ARC10_HANDOFF=.33;
export function separatorKick(n){return {horizontal:Math.cos(Math.PI*n),vertical:Math.sin(2*Math.PI*n/3-Math.PI/3)};}
export const phaseSlip=deltaM=>2*Math.PI*1.497*deltaM/.299792458;
export const rfState=phase=>({fieldX:-Math.cos(phase),gain:Math.cos(phase)});
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
export function boost(v,b){const b2=dot(b,b);if(b2<1e-20)return {E:v.E,p:v.p.slice()};const g=1/Math.sqrt(1-b2),bp=dot(b,v.p),k=(g-1)*bp/b2+g*v.E;return {E:g*(v.E+bp),p:v.p.map((p,i)=>p+k*b[i])};}
export function invariantMass(vs){const E=vs.reduce((s,v)=>s+v.E,0),p=[0,1,2].map(i=>vs.reduce((s,v)=>s+v.p[i],0));return Math.sqrt(Math.max(0,E*E-dot(p,p)));}
export function photonEvent({photonGeV=8.5,theta=.14,phi=.4,decayCos=.15,decayPhi=1.57}={}){
 const mp=.9382720813,mpi=.1349768,s=mp*mp+2*mp*photonGeV,root=Math.sqrt(s),epi=(s+mpi*mpi-mp*mp)/(2*root),pcm=Math.sqrt(epi*epi-mpi*mpi),p=[pcm*Math.cos(theta),pcm*Math.sin(theta)*Math.cos(phi),pcm*Math.sin(theta)*Math.sin(phi)],beta=[photonGeV/(photonGeV+mp),0,0];
 const pion=boost({E:epi,p},beta),proton=boost({E:root-epi,p:p.map(x=>-x)},beta),rest=[decayCos,Math.sqrt(1-decayCos**2)*Math.cos(decayPhi),Math.sqrt(1-decayCos**2)*Math.sin(decayPhi)].map(x=>x*mpi/2),pionBeta=pion.p.map(x=>x/pion.E),photons=[boost({E:mpi/2,p:rest},pionBeta),boost({E:mpi/2,p:rest.map(x=>-x)},pionBeta)];
 return {photonGeV,taggedElectronGeV:11.7-photonGeV,pion,proton,photons};
}
// Positive charge, solenoid B along +x; distances metres, momenta GeV/c.
export function chargedTrack(v,s,B=2,q=1){const [px,py,pz]=v.p,p=Math.hypot(px,py,pz),pt=Math.hypot(py,pz);if(!B||!q)return v.p.map(x=>s*x/p);const a=Math.atan2(pz,py),k=.299792458*B/p,r=pt/(.299792458*B),w=a-q*k*s;return [px/p*s,r/q*(Math.sin(a)-Math.sin(w)),r/q*(Math.cos(w)-Math.cos(a))];}
export function photonAtPlane(v,x=6){return [x,v.p[1]/v.p[0]*x,v.p[2]/v.p[0]*x];}
const pulseShape=Array.from({length:33},(_,i)=>Math.exp(-(((i*4-40)/13)**2)/2)),pulseIntegral=pulseShape.reduce((a,b)=>a+b,0);
export const adcPulse=energyGeV=>pulseShape.map((g,i)=>({ns:i*4,adc:Math.round(clamp(70+600*energyGeV*g,0,4095))}));
export const adcEnergy=samples=>samples.reduce((sum,p)=>sum+p.adc-70,0)/(600*pulseIntegral);
// A common synthetic crystal record feeds the hardware, digitizer and mass
// spectrum. The two isolated deposits have separate clusters in this example.
const cells=new Map();
for(let row=0;row<40;row++)for(let col=0;col<40;col++){
 if(Math.abs(row-19.5)<1&&Math.abs(col-19.5)<1)continue;
 cells.set(row*40+col,{id:cells.size,y:(row-19.5)*.0205,z:(col-19.5)*.0205});
}
export function clusterSamples(E,y,z){
 const row=Math.round(y/.0205+19.5),col=Math.round(z/.0205+19.5),pieces=[];
 let sum=0;
 for(let r=row-2;r<=row+2;r++)for(let c=col-2;c<=col+2;c++){
  if(r<0||r>39||c<0||c>39)continue;
  const cell=cells.get(r*40+c);if(!cell)continue;
  const weight=Math.exp(-((cell.y-y)**2+(cell.z-z)**2)/.00035);
  sum+=weight;pieces.push({...cell,weight});
 }
 return pieces.map(({weight,...cell})=>({...cell,samples:adcPulse(E*weight/sum)}));
}
export function measureCluster(raw){
 const hits=raw.map(h=>({...h,E:Math.max(0,adcEnergy(h.samples))}));
 const E=hits.reduce((s,h)=>s+h.E,0);if(!E)return null;
 const centroid=k=>hits.reduce((s,h)=>s+h[k]*h.E,0)/E;
 const pos=[6,centroid('y'),centroid('z')],length=Math.hypot(...pos);
 return {E,pos,p:pos.map(v=>v*E/length),hits};
}
export function readPair(pair){
 const m=pair.map(measureCluster);if(m.some(x=>!x))return null;
 const energies=m.map(q=>q.E),positions=m.map(q=>q.pos),massGeV=invariantMass(m);
 const angle=Math.acos(clamp(dot(m[0].p,m[1].p)/(energies[0]*energies[1]),-1,1));
 return {massGeV,energies,positions,angle,clusters:m};
}
const rawPair=photonEvent().photons.map(v=>clusterSamples(v.E,...photonAtPlane(v).slice(1)));
export const examplePair=readPair(rawPair);
const examplePulse=examplePair.clusters[0].hits.reduce((a,b)=>a.E>b.E?a:b).samples;
export function detectorTimeline(t){t=clamp(t,0,22);const hits=t>=5?2:0,light=clamp((t-5)/2),photoelectrons=clamp((t-7)/2),sampleCount=Math.floor(clamp((t-9)/6)*33),adcSamples=examplePulse.slice(0,sampleCount);return {hits,light,photoelectrons,adcSamples,recorded:t>=16,measured:t>=16?examplePair:null,phase:t<5?'flight':t<7?'scintillation':t<9?'multiplication':t<16?'sampling':'record'};}
const unit=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x);},gauss=n=>Math.sqrt(-2*Math.log(Math.max(1e-9,unit(n))))*Math.cos(2*Math.PI*unit(n+19.3));
const population=[{id:0,recordTime:.2,massGeV:examplePair.massGeV,energies:examplePair.energies,positions:examplePair.positions,angle:examplePair.angle}];
for(let i=1;population.length<512&&i<5000;i++){
 const event=photonEvent({theta:.1+.08*unit(i+3),phi:6.28*unit(i+4),decayCos:.4*(unit(i+5)-.5),decayPhi:6.28*unit(i+6)});
 const centres=event.photons.map((v,j)=>photonAtPlane(v).map((x,k)=>k?x+.003*gauss(i*8+j*3+k+20):x));
 // Require two separate clusters contained in the central crystal array.
 if(centres.some(([,y,z])=>Math.max(Math.abs(y),Math.abs(z))>.352||Math.max(Math.abs(y),Math.abs(z))<.08))continue;
 const raw=centres.map(([,y,z],j)=>clusterSamples(event.photons[j].E*(1+.018*gauss(i*8+j)),y,z));
 const {massGeV,energies,positions,angle}=readPair(raw),id=population.length;
 population.push({id,recordTime:5+id/511*19,massGeV,energies,positions,angle});
}
export function syntheticRecords(t){const events=population.filter(e=>e.recordTime<=clamp(t,0,24)),bins=Array.from({length:60},(_,i)=>({massMeV:(i+.5)*5,count:0}));for(const e of events){const i=Math.floor(e.massGeV*1000/5);if(bins[i])bins[i].count++;}return {events,bins,axes:{massMinMeV:0,massMaxMeV:300,countMax:260}};}
