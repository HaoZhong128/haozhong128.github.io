// CSRe Bρ-IMS, illustrative first-order optics and synthetic signals.
// Source settings: Zhang et al., EPJA59(2023)27, §§2–3. No measured mass data.
export const IMS=Object.freeze({circumference:128.8,separation:18.046,delayNs:-.14683,rigidity:5.471,gammaTransition:1.365,acceptance:.002,sampleNs:.02,minimumHits:50,minimumStorageNs:230000,c:.299792458,rigidityUnit:931.49410242/299.792458});
export const IMS_AXES=Object.freeze({orbit:[128.6,129],mass:[1.85,2.05],rigidity:[5.455,5.487],time:[620,680]});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
// Fit each TOF head independently. Centre and scale the abscissa so
// sub-ps slopes are recovered without subtracting large powers of N.
export function clockFit(points,middle,span){
 const degree=Math.min(3,points.length-1);
 if(degree<1||!(span>0))return null;
 const origin=mean(points.map(v=>v.timeNs)),z=points.map(p=>(p.turn-middle)/span);
 const a=Array.from({length:degree+1},(_,i)=>Array.from({length:degree+2},(_,j)=>
  z.reduce((s,x,k)=>s+(j<=degree?x**(i+j):x**i*(points[k].timeNs-origin)),0)));
 for(let i=0;i<=degree;i++){
  let k=i;for(let r=i+1;r<=degree;r++)if(Math.abs(a[r][i])>Math.abs(a[k][i]))k=r;
  [a[k],a[i]]=[a[i],a[k]];const pivot=a[i][i];
  if(!Number.isFinite(pivot)||Math.abs(pivot)<1e-12)return null;
  a[i]=a[i].map(v=>v/pivot);
  for(let j=0;j<=degree;j++)if(j!==i){
   const f=a[j][i];a[j]=a[j].map((v,h)=>v-f*a[i][h]);
  }
 }
 const c=a.map(row=>row.at(-1));c[0]+=origin;
 const periodNs=c[1]/span;
 const at=turn=>{const x=(turn-middle)/span;return c[0]+c[1]*x+(c[2]||0)*x*x+(c[3]||0)*x*x*x;};
 const rmsPs=1000*Math.sqrt(mean(points.map(p=>(p.timeNs-at(p.turn))**2)));
 return {at,periodNs,midpoint:c[0],middle,span,c,rmsPs};
}
const betaFrom=(B,mq)=>{const bg=B/(IMS.rigidityUnit*mq);return bg/Math.sqrt(1+bg*bg);};
export function imsIon(index=0,delta=((index%9)-4)*.00043){
 const species=[{A:54,Z:28,name:'⁵⁴Ni²⁸⁺'},{A:52,Z:27,name:'⁵²Co²⁷⁺'},{A:50,Z:26,name:'⁵⁰Fe²⁶⁺'},{A:48,Z:25,name:'⁴⁸Mn²⁵⁺'},{A:56,Z:28,name:'⁵⁶Ni²⁸⁺'}][((index%5)+5)%5];
 // Intentionally illustrative masses; never an AME table or experimental result.
 const massOverQ=(species.A-.06)/species.Z,rigidity=IMS.rigidity*(1+delta),beta=betaFrom(rigidity,massOverQ),C=IMS.circumference*(rigidity/IMS.rigidity)**(1/IMS.gammaTransition**2),periodNs=C/(beta*IMS.c),flightNs=IMS.separation/(beta*IMS.c);
 return {...species,index,massOverQ,rigidity,beta,C,periodNs,flightNs,delta};
}
export function timingSeries(ion,count=512){
 const one=[],two=[],quantize=t=>Math.round(t/IMS.sampleNs)*IMS.sampleNs;
 let time=30;
 for(let n=0;n<Math.floor(clamp(count,0,640));n++){
  // Small synthetic foil losses. The specified ion is the reference
  // at the middle of the standard 512-turn record.
  const rigidity=ion.rigidity*(1-(n-255.5)*.82e-6),beta=betaFrom(rigidity,ion.massOverQ);
  const orbit=IMS.circumference*(rigidity/IMS.rigidity)**(1/IMS.gammaTransition**2);
  const noise1=.029*Math.sin(n*2.19+ion.index),noise2=.031*Math.cos(n*1.73+ion.index*.6);
  one.push({turn:n,timeNs:quantize(time+noise1)});
  two.push({turn:n,timeNs:quantize(time+IMS.separation/(beta*IMS.c)+IMS.delayNs+noise2)});
  time+=orbit/(beta*IMS.c);
 }
 return {one,two};
}
export function measureTiming(signals){
 // Identical retransmissions count once. Conflicting values invalidate that
 // turn in this detector; they cannot create either hits or storage time.
 const clean=a=>{const seen=new Map(),bad=new Set();for(const p of a||[]){if(!Number.isInteger(p.turn)||p.turn<0||!Number.isFinite(p.timeNs)||bad.has(p.turn))continue;if(seen.has(p.turn)&&seen.get(p.turn)!==p.timeNs){seen.delete(p.turn);bad.add(p.turn);}else seen.set(p.turn,p.timeNs);}return [...seen].sort((a,b)=>a[0]-b[0]).map(([turn,timeNs])=>({turn,timeNs}));};
 const one=clean(signals?.one),two=clean(signals?.two),end=new Map(two.map(p=>[p.turn,p.timeNs])),pairs=one.filter(p=>end.has(p.turn)),pairedTwo=pairs.map(p=>({turn:p.turn,timeNs:end.get(p.turn)}));
 if(pairs.length<2)return {ready:false,pairs:pairs.length,beta:null,C:null,periodNs:null,flightNs:null,storageNs:0};
 const lo=pairs[0].turn,hi=pairs.at(-1).turn,middle=(lo+hi)/2,span=(hi-lo)/2;
 const first=clockFit(pairs,middle,span),second=clockFit(pairedTwo,middle,span);
 const invalid={ready:false,pairs:pairs.length,beta:null,C:null,periodNs:null,flightNs:null,storageNs:0};
 if(!first||!second||first.periodNs<=0||second.periodNs<=0)return invalid;
 const storageNs=pairs.at(-1).timeNs-pairs[0].timeNs;
 const flightNs=second.midpoint-first.midpoint-IMS.delayNs,beta=IMS.separation/(flightNs*IMS.c);
 const periodNs=(first.periodNs+second.periodNs)/2,C=beta*IMS.c*periodNs;
 if(!(beta>0&&beta<1&&Number.isFinite(C)&&flightNs<periodNs))return invalid;
 if(pairs.some((p,i)=>i>0&&(p.timeNs<=pairs[i-1].timeNs||pairedTwo[i].timeNs<=pairedTwo[i-1].timeNs)))return invalid;
 const ready=pairs.length>=IMS.minimumHits&&storageNs>IMS.minimumStorageNs;
 return {ready,pairs:pairs.length,beta,C,periodNs,flightNs,storageNs,first,second,middle};
}
export function calibrateRigidity(references=[]){
 const points=references.map(r=>{const m=measureTiming(r.signals);if(!m.ready||!(r.massOverQ>0))return null;return {C:m.C,rigidity:IMS.rigidityUnit*r.massOverQ*m.beta/Math.sqrt(1-m.beta*m.beta)};}).filter(Boolean);
 if(points.length<2)return {ready:false,points};
 const x=points.map(p=>Math.log(p.C/IMS.circumference)),y=points.map(p=>Math.log(p.rigidity)),mx=mean(x),my=mean(y),v=x.reduce((s,a)=>s+(a-mx)**2,0);
 if(v<1e-16)return {ready:false,points};
 const exponent=x.reduce((s,a,i)=>s+(a-mx)*(y[i]-my),0)/v,rigidity0=Math.exp(my-exponent*mx);
 return {ready:Number.isFinite(exponent)&&exponent>0,points,exponent,rigidity0,circumference:IMS.circumference};
}
export function reconstructMass(signals,calibration){
 const measurement=measureTiming(signals);
 if(!measurement.ready||!calibration?.ready)return {...measurement,massOverQ:null,rigidity:null};
 const rigidity=calibration.rigidity0*(measurement.C/calibration.circumference)**calibration.exponent,massOverQ=rigidity*Math.sqrt(1-measurement.beta**2)/(IMS.rigidityUnit*measurement.beta);
 return {...measurement,rigidity,massOverQ};
}
const referenceSignals=Array.from({length:6},(_,i)=>{const ion=imsIon(i,(i-2.5)*.00068);return {massOverQ:ion.massOverQ,signals:timingSeries(ion,512)};});
export const IMS_CALIBRATION=calibrateRigidity(referenceSignals);
export const IMS_ION=imsIon(7,.0011);
export const IMS_EVENT_SIGNALS=timingSeries(IMS_ION,512);
// Enlarge a representative sampled anode waveform around each initial
// hit. The display uses a half-height timing discriminator. This is a
// synthetic trace consistent with the first two timestamps.
export function waveform(t0,amplitude=820){
 return Array.from({length:49},(_,j)=>{
  const t=(j-16)*IMS.sampleNs;
  const value=j<4?38:38+Math.round(amplitude*Math.exp(-Math.LN2*((t-.12)/.12)**2));
  return {timeNs:t0+t,value};
 });
}
export function readPulse(samples){
 if(samples.length<4)return null;
 const low=mean(samples.slice(0,4).map(v=>v.value)),high=Math.max(...samples.map(v=>v.value));
 if(!(high>low))return null;
 const half=(low+high)/2,k=samples.findIndex(v=>v.value>=half);
 if(k<1)return null;
 const a=samples[k-1],b=samples[k];
 return {half,low,high,index:k,timeNs:a.timeNs+(b.timeNs-a.timeNs)*(half-a.value)/(b.value-a.value)};
}
export const firstPulses=[waveform(IMS_EVENT_SIGNALS.one[0].timeNs),waveform(IMS_EVENT_SIGNALS.two[0].timeNs,680)];
const ensembleSignals=Array.from({length:14},(_,i)=>timingSeries(imsIon(i+2),512));
let experimentCache=null;
export function imsExperiment(local,stage='combined'){
 const fraction=clamp(local/(stage==='combined'?24:22)),count=stage==='combined'?Math.floor(512*fraction):stage==='turns'?1+Math.min(511,64*Math.floor(8*fraction)):512;
 const referenceCount=stage==='turns'?0:stage==='calibration'?Math.floor(6*fraction):6,reveal=stage==='mass'?Math.floor(14*fraction):14,key=[stage,count,referenceCount,reveal].join(':');
 if(experimentCache?.key===key)return experimentCache.result;
 const slice=s=>({one:s.one.slice(0,count),two:s.two.slice(0,count)}),signals=slice(IMS_EVENT_SIGNALS),references=referenceSignals.slice(0,referenceCount).map(r=>({massOverQ:r.massOverQ,signals:slice(r.signals)})),calibration=calibrateRigidity(references);
 const infer=stage==='mass'||stage==='combined',unknown=reconstructMass(signals,infer?calibration:null),records=infer&&calibration.ready?ensembleSignals.slice(0,reveal).map(s=>reconstructMass(slice(s),calibration)).filter(r=>r.massOverQ!==null):[];
 const result={count,signals,measurement:measureTiming(signals),calibration,unknown,records,referenceCount};experimentCache={key,result};return result;
}
export function isochronousPair(progress){
 const gamma=IMS.gammaTransition,beta=Math.sqrt(1-1/gamma**2),mq=IMS.rigidity/(IMS.rigidityUnit*gamma*beta);
 const particle=delta=>{const B=IMS.rigidity*(1+delta),b=betaFrom(B,mq),C=IMS.circumference*(1+delta)**(1/gamma**2);return {beta:b,C,periodNs:C/(b*IMS.c),delta,phase:progress*(b/beta)/(C/IMS.circumference)};};
 return {fast:particle(.0018),slow:particle(-.0018)};
}
