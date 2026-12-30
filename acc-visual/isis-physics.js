export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,f)=>a+(b-a)*f;
export const ISIS_STAGES=['source','rfq','linac','injection','capture','acceleration','extraction','distribution','ts1','ts2','moderation','pion','muonline','implantation','spin','detection','asymmetry'];
export const ISIS_LENGTHS=[14,16,20,18,16,24,20,26,20,18,20,18,24,14,22,22,28];
export const ISIS_STARTS=ISIS_LENGTHS.map((_,i)=>ISIS_LENGTHS.slice(0,i).reduce((a,b)=>a+b,0));
export const ISIS_DURATION=ISIS_LENGTHS.reduce((a,b)=>a+b,0);
export function isisFrame(time){const t=clamp(Number.isFinite(time)?time:0,0,ISIS_DURATION),index=ISIS_STARTS.findLastIndex(x=>x<=t);return {stage:ISIS_STAGES[index],index,local:t-ISIS_STARTS[index]};}
const MASS_P=938.272088,C=299792458,p0=Math.sqrt(70*(70+2*MASS_P)),p1=Math.sqrt(800*(800+2*MASS_P));
function momentum(f){return p0+(p1-p0)*(1-Math.cos(Math.PI*clamp(f)))/2;}
const betaAt=f=>{const p=momentum(f);return p/Math.hypot(p,MASS_P);};
// Integrate speed once so seek/replay do not depend on frame history.
const integral=[0];for(let i=1;i<=1024;i++)integral.push(integral[i-1]+(betaAt((i-1)/1024)+betaAt(i/1024))/2048);
const nVisual=(Math.round(integral[1024]*12/betaAt(0)-.85)+.85)/integral[1024];
export function ringState(f){f=clamp(f);const p=momentum(f),beta=betaAt(f),u=f*1024,i=Math.min(1023,Math.floor(u)),area=mix(integral[i],integral[i+1],u-i);return {kineticMeV:Math.hypot(p,MASS_P)-MASS_P,beta,rigidityRatio:p/p0,rfMHz:2*beta*C/163/1e6,bunches:2,physicalTurns:area*C*.01/163,visualTurns:area*nVisual};}
export function pulseTiming(t){
 const {slot,fraction}=distributionState(t);
 // Slot clock expands the 600 µs flat top to reveal both bunches at K1 and K2.
 const offset=fraction<.18?mix(-10,-.3,fraction/.18):fraction<.34?mix(-.3,.3,(fraction-.18)/.16):mix(.3,10,(fraction-.34)/.66);
 const ms=slot*20+offset,relative=((ms-80+150)%100)-50;
 const kick=clamp(1-Math.max(0,Math.abs(relative)-.3)/12);
 return {ms,kick};
}
export const targetPulse=cycle=>((Math.floor(cycle)%5)+5)%5===4?'ts2':'ts1';
export function distributionState(t){const slot=Math.floor(clamp(t,0,25.999)/5.2);return {slot,branch:targetPulse(slot),fraction:(t-slot*5.2)/5.2,physicalMS:slot*20};}
// Required energy gain per turn is proportional to dp/dt for this fixed orbit.
// The normalized voltage reserve (.55 at maximum ramp) is illustrative, not an RF setpoint.
export function ringRFVoltage(station,turn,f){const phase=4*Math.PI*(turn-station.u),synchronousPhase=Math.asin(.55*Math.sin(Math.PI*clamp(f)));return station.h===2?Math.sin(phase+synchronousPhase):-.45*Math.sin(2*phase);}
export const MUON={tauUS:2.1969811,gammaMHzT:135.53896,fieldMT:2,lambdaPerUS:.15,asymmetry:.24,productionMomentumMeVc:29.7885,transportMomentumMeVc:26.5,detectorRadius:1.3,channels:96};
export function muonSpin(timeUS,fieldMT=2,lambda=.15){const t=Math.max(0,timeUS),frequencyMHz=MUON.gammaMHzT*fieldMT/1000,phase=2*Math.PI*frequencyMHz*t;return {direction:[Math.sin(phase),0,-Math.cos(phase)],frequencyMHz,polarization:Math.exp(-lambda*t),survival:Math.exp(-t/MUON.tauUS),timeUS:t};}
export function muonCounts(t){const s=muonSpin(t),asymmetry=-MUON.asymmetry*s.polarization*s.direction[2];return {backward:s.survival*(1+asymmetry),forward:s.survival*(1-asymmetry),asymmetry};}
// EMU manual §8.1. Viewed downstream looking back towards the sample,
// IDs 1–48 are forward, IDs 49–96 backward. Each azimuth has three rings.
export function channelFrame(i){
 const ring=i%3,slot=Math.floor(i%48/3),a=slot*Math.PI/8,z=[.46,.94,1.48][ring],sign=i<48?1:-1;
 const x=Math.sin(a),y=Math.cos(a),norm=Math.hypot(MUON.detectorRadius,z);
 return {id:i+1,ring,slot,x,y,sign,z:z*sign,axis:[x*MUON.detectorRadius/norm,y*MUON.detectorRadius/norm,sign*z/norm]};
}
const channels=Array.from({length:96},(_,i)=>channelFrame(i));
const analyzingPower=MUON.asymmetry*3/(channels[0].axis[2]+channels[1].axis[2]+channels[2].axis[2]);
export function muonChannelWeights(t){
 const s=muonSpin(t);
 return channels.map(({axis})=>(1+analyzingPower*s.polarization*(axis[0]*s.direction[0]+axis[2]*s.direction[2]))/96);
}
function generator(seed){return ()=>{let t=seed+=0x6d2b79f5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
let events;
export function muonEvents(){if(!events){const random=generator(0x15f1cafe);events=Array.from({length:8192},(_,id)=>{const decayUS=-MUON.tauUS*Math.log(1-(id+.5)/8192),a=muonCounts(decayUS).asymmetry,backward=random()<(1+a)/2,offset=backward?48:0,weights=muonChannelWeights(decayUS).slice(offset,offset+48);let draw=random()*weights.reduce((s,w)=>s+w,0),local=0;while(local<47&&draw>weights[local]){draw-=weights[local];local++;}const channel=offset+local,arrivalUS=decayUS+.001,recordUS=arrivalUS+.006;return {id,decayUS,arrivalUS,recordUS,channel,backward};});}return events;}
export function muonRecordState(timeUS){const records=muonEvents().filter(e=>e.recordUS<=timeUS),bins=Array.from({length:80},(_,i)=>({timeUS:(i+.5)*.1,backward:0,forward:0}));for(const e of records){const i=Math.floor(e.decayUS/.1);if(i<bins.length)bins[i][e.backward?'backward':'forward']++;}for(const b of bins)b.asymmetry=b.backward+b.forward?(b.backward-b.forward)/(b.backward+b.forward):null;return {records,bins};}
// Replay one of the synthetic forward-bank records on an expanded clock.
export const signalEvent=muonEvents().filter(e=>e.channel===36).reduce((a,b)=>Math.abs(a.decayUS-2.4)<Math.abs(b.decayUS-2.4)?a:b);
signalEvent.expanded=true;
export function detectorSignal(local){const t=clamp(local,0,22);return {phase:t<4?'muon':t<8?'positron':t<13?'photons':t<18?'charge':'record',flight:clamp((t-4)/4),light:clamp((t-8)/5),charge:clamp((t-13)/5),recorded:t>=18,decayUS:signalEvent.decayUS};}
