// APS Upgrade. Distances follow the reference orbit in metres. Sector offsets
// and longitudinal footprints are schematic registrations, not survey data.
// See docs/aps-research.md for the ANL assembly, BTS, commissioning and BPM sources.
import {BO} from './aps-injector.js';
import {add,mul,sub,unit,mix,lerp,clamp,fraction,smooth} from './aps-time.js';

const rad=Math.PI/180,C=1103.609,theta=12.5*rad,turnScale=rad*9/9.003;
export const cell=C/40,spacing=C/216;
export const inward=d=>[-d[2],0,d[0]];
const stretch=(p,d,s)=>add(p,mul(d,s)),dir=a=>[Math.cos(a),0,Math.sin(a)];
const drift=(p,a,l,b=0)=>stretch(p,dir(a+b/2),l*(b?Math.sin(b/2)/(b/2):1));
const half=[
 ['Q1',3.010,.25],['FC1',3.385,.158],['Q2',3.665,.225],['M1',4.930,2.225,1.637],
 ['Q3',6.265,.225],['S1',6.610,.23],['Q4',7.115,.26,-.098],['S2',7.505,.26],
 ['Q5',7.850,.15,-.066],['FC2',8.115,.158],['S3',8.375,.23],['Q6',8.725,.225],
 ['M2',9.900,1.986,1.336],['Q7',11.170,.424],['M3',11.990,.82,1.437],['Q8',12.840,.646,-.307]
];
const gradients={
 M1:[[.192,.357],[.233,.267],[.493,.381],[.671,.375],[.636,.257]],
 M2:[[.292,.135],[.359,.187],[.487,.297],[.308,.222],[.540,.495]]
};
const sector=[...half,['M4',cell/2,.7,1.125],...half.toReversed().map(([id,s,...a])=>[id,cell-s,...a])]
 .map(([name,s,length,angle=0],i)=>{
  const side=i>16?'B':'A',turn=angle*turnScale;
  const kind=gradients[name]?'gradient':angle>0?'bend':angle<0?'reverse':name[0]==='Q'?'quad':name[0]==='S'?'sext':'corrector';
  const girder=i<4?'DLMA':i<13?'QMQA':i<20?'FODO':i<29?'QMQB':'DLMB';
  const slices=(gradients[name]||[[length,angle]]).map(([length,a])=>({length,turn:a*turnScale}));
  if(i>16)slices.reverse();
  return {name,s,length,side,turn,kind,girder,slices};
 });
// Accumulate the five field steps in the longitudinal-gradient dipoles.
// Sector symmetry then gives the circle through the 40 straight centres.
function makeRing(){
 let p=[0,0,0],a=0,s=0;
 const sections=[];
 function step(length,turn){
  if(length<1e-11)return;
  sections.push({p,a,s,k:turn/length});
  p=drift(p,a,length,turn);a+=turn;s+=length;
 }
 for(const e of sector){
  step(e.s-e.length/2-s,0);
  for(const u of e.slices)step(u.length,u.turn);
 }
 step(cell-s,0);
 const radius=p[0]/Math.sin(a);
 const elements=Array.from({length:40},(_,i)=>sector.map(e=>({...e,s:e.s+cell*i,index:i,sector:(39+i)%40+1,id:'S'+((39+i)%40+1)+e.side+':'+e.name}))).flat();
 function evalAt(x,heading){
  const i=Math.floor(x/cell),r=x-i*cell,angle=theta+i*Math.PI/20;
  let lo=0,hi=sections.length;
  while(lo+1<hi){const m=(lo+hi)>>1;if(sections[m].s<=r)lo=m;else hi=m;}
  const u=sections[lo],l=r-u.s;
  if(heading)return dir(Math.PI+angle+u.a+u.k*l);
  const [dx,,dz]=drift(u.p,u.a,l,u.k*l),c=Math.cos(angle),v=Math.sin(angle);
  return [-dx*c-(radius-dz)*v,0,-dx*v+(radius-dz)*c];
 }
 return {C,radius,elements,at:x=>evalAt(x,false),dir:x=>evalAt(x,true)};
}
export const SR=makeRing();
export const rfBanks=[36,37,40].map(sector=>{
 const s=(sector-39)*cell;
 return {s,sector,cavities:[-1.89,-.63,.63,1.89].map(x=>s+x)};
});
export const bls=-cell;

// Three finite plates each give the same +1 mrad horizontal kick to both
// bunches. The inter-bunch separation is exaggerated only in the illustration.
// All kicks are integrated over a plate. Their first and zeroth moments fix
// the incoming intercept and slope required for zero final position and angle.
export const kicks=[-.09,.85,1.79].map((s,i)=>({s,length:.78,name:'SL'+(i+1)}));
export const swap={entry:-2.45,exit:-2.45+1.493,start:-.48,end:2.18,dump:4.95,scale:29,slope:.109};
const kick=.001*swap.scale,centre=kicks[1].s;
const plate=(s,e)=>clamp((s-e.s)/e.length+.5);
export function offset(s,fresh){
 if(fresh&&s>=swap.end)return 0;
 let b=fresh?(centre-s)*3*kick:0;
 if(fresh&&s<swap.exit){
  const L=swap.exit-swap.entry,v=Math.min(swap.exit-s,L);
  b+=(swap.slope-3*kick)*(v*v/(2*L)+Math.max(0,swap.entry-s));
 }
 for(const e of kicks){
  const h=plate(s,e);
  b+=kick*h*(s-e.s+e.length*(1-h)/2);
 }
 return b;
}
swap.dumpOffset=offset(swap.dump,false);
export const freshCharge=3.41,oldCharge=3.10;
export const monitors=[['S39B:P0',-3.18],['S39C:P0',-.743],['S40A:P0',2.56],['S40A:P1',3.80],['S40A:P2',6.1]]
 .map(([name,s])=>{
  const old=s<=swap.dump?oldCharge:0,fresh=s>swap.exit?freshCharge:0;
  return {name,s,old,fresh,q:old+fresh};
 });
const sidePoint=(s,b)=>stretch(SR.at(s),inward(SR.dir(s)),b);
export function bunchPoint(s,fresh){
 if(!fresh&&s>swap.dump)return null;
 if(fresh&&s<swap.entry)return BTS.point(BTS.length+(s-swap.entry)*Math.hypot(1,swap.slope));
 return sidePoint(s,offset(s,fresh));
}
export const extraction=[['K',0,.98],['AC',8.12,1.08],['DC',9.97,1.69]].map(([name,s,length])=>({name,s,length}));
// s=0 is the extraction kicker. Negative positions stay on the booster.
// The legacy half uses a smooth alignment between registered survey anchors.
// The 27.4 m SR side integrates the published two 78.46 mrad dipoles exactly.
function makeBTS(){
 const start=25.2,length=start+27.4;
 const list=[],pieces=[];
 let p=sidePoint(swap.entry,offset(swap.entry,true)),a=theta-Math.atan(swap.slope),s=length;
 function back(ds,turn=0){
  pieces.unshift({s,p,a,length:ds,k:turn/ds});p=drift(p,a,ds,turn);s-=ds;a+=turn;
 }
 back(3.25);back(1.18,-.07846);back(4.34);back(1.18,-.07846);back(s-start);
 const exit=8,bo=m=>stretch(BO.at(168+m),inward(BO.dir(168+m)),-.256*(Math.max(0,m)/exit)**2);
 const p0=bo(exit),d0=unit(sub(bo(exit+.0001),bo(exit-.0001))),d1=dir(a+Math.PI);
 const c1=stretch(p0,d0,(start-exit)/3),c2=stretch(p,d1,(exit-start)/3);
 const legacy=m=>{
  const t=(m-exit)/(start-exit),x=mix(p0,c1,t),y=mix(c1,c2,t),z=mix(c2,p,t);
  return mix(mix(x,y,t),mix(y,z,t),t);
 };
 const point=m=>{
  if(m<=exit)return bo(m);
  if(m<=start)return legacy(m);
  const e=pieces.find(e=>m<=e.s)||pieces.at(-1);
  return drift(e.p,e.a,e.s-m,(e.s-m)*e.k);
 };
 const tangent=m=>m===0?BO.dir(168):unit(sub(point(m+.00008),point(m-.00008)));
 function addElement(name,s,kind,length,sr=true){list.push({name,s:s+(sr?start:0),kind,length,sr});}
 [11.96,14.41,16.65,19.53,22.52].forEach((s,i)=>addElement('AQ'+(i+1),s,'quad',.51,false));
 [13.23,18.26,23.9].forEach((s,i)=>addElement('A:P'+i,s,'bpm',.145,false));
 for(const [name,x]of [['BQ1',.65],['BH1',1.44],['BQ2',2.22],['BV1',3.18],['BQ3',4.03],['BV2',4.93],['BH2',5.38],['BV3',13.85],['BQ4',14.69],['BQ5',15.74],['CQ1',18.85],['CQ2',20.61],['CQ3',21.38],['DQ1',25.17],['DQ2',26.16]]){
  const kind=name[1]==='H'?'horizontal':name[1]==='V'?'vertical':'quad';
  addElement(name,x,kind,kind==='quad'?.482:.243);
 }
 ['EXQ1','EXQ2','EXQ3','EXQ3B','EXQ2B','EXQ1B'].forEach((name,i)=>addElement(name,[6.12,7.04,8.11,9.08,10.37,11.36][i],'skew',.482));
 addElement('BB1',17.45,'dipole',1.18);addElement('CB1',23.56,'dipole',1.18);
 [1.85,2.85,4.59,5.74,8.61,10.87,11.98,14.22,15.23,19.22,20.98].forEach((x,i)=>addElement('B:P'+i,x,'bpm',.094));
 [13.08,26.92].forEach((x,i)=>addElement('FS'+(i+1),x,'screen',.17));
 return {length,start,point,tangent,at:u=>point(length*u),dir:u=>tangent(length*u),elements:list.sort((a,b)=>a.s-b.s)};
}
export const BTS=makeBTS();
const skew=BTS.elements.filter(e=>e.kind==='skew');
const readings=m=>BTS.elements.filter(e=>e.s<=m&&e.kind==='bpm').length;
export const exchangeStart=skew[0].s-.79,exchangeEnd=skew.at(-1).s+.82;

// In normalized phase space the same rotation acts on (x,y) and (px,py).
// This is an illustrative coupled transport, not measured magnet settings.
export function profiles(t){
 const angle=clamp(t)*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
 return {angle,c,s,ex:16*c*c+s*s,ey:16*s*s+c*c,xy:15*s*c};
}
const chargePerFill=2e8/271647;
export const charges=Array.from({length:216},(_,i)=>i===0?oldCharge:
 (chargePerFill-freshCharge)/215+.045*Math.sin(2*Math.PI*i/215)+.019*Math.sin(46*Math.PI*i/215));
const current=200,deltaMA=(freshCharge-oldCharge)*.271647;
// Sample a single vertical kick on successive passages. The fractional tune
// detunes across the bunch. Common rotation is strobed for legibility.
export function cloudAt(turn){
 const a=[];
 for(let i=0;i<96;i++){
  const k=(i+.5)/96-.5,phase=turn*(.13*2*Math.PI+2*Math.PI*k/250);
  a.push([Math.sin(phase)+.14*Math.sin(i*2.4),Math.cos(phase)+.14*Math.cos(i*2.4)]);
 }
 const mean=a.reduce((acc,p)=>acc+p[0],0)/a.length,rms=Math.sqrt(a.reduce((acc,p)=>acc+(p[0]-mean)**2,0)/a.length);
 return {cloud:a,mean,rms};
}
// Preserve a single ensemble from decoherence to interception, changing only
// the graphical transverse magnification. The impact map is not a heat model.
export const footprint=cloudAt(250).cloud.map(([y],j)=>({
 y,z:.033*Math.sin(j*4.70),x:.082*Math.sin(j*2.02)
}));
export const pickupS=-10.9;
// Normalized, zero-loss synchronous phase example. Integrating the combined
// RF slope gives an illustrative stationary density, normalized to unit area.
export function lengthProfile(f){
 const v4=1.1*clamp(f),base=.066,points=[];let sum=0;
 for(let i=-120;i<=120;i++){
  const x=i/10,a=x*base,U=1-Math.cos(a)-v4/18*(1-Math.cos(4*a));
  const y=Math.exp(-U/(base*base));
  points.push([x,y]);sum+=y;
 }
 let rms=0,cumulative=0;
 const quantiles=[];const N=121;
 for(const p of points){
  p[1]/=sum*.1;rms+=p[0]**2*p[1]*.1;cumulative+=p[1]*.1;
  while(quantiles.length<N&&(quantiles.length+.5)/N<cumulative)quantiles.push(p[0]);
 }
 return {v4,points,rms:Math.sqrt(rms),peak:points[120][1],slope:4.5-4*v4,quantiles};
}
export const reference=lengthProfile(0);
const look=(d,el,yaw=0)=>unit(add(add(mul(inward(d),-Math.cos(el)),[0,Math.sin(el),0]),mul(d,yaw)));
function track(orbit,s,distance,el,yaw=0,b=0){
 const d=orbit.dir(s);return {focus:stretch(orbit.at(s),inward(d),b),distance,direction:look(d,el,yaw)};
}
const transfer={at:BTS.point,dir:BTS.tangent};
const exposure=(x,period)=>Math.exp(-((x/period)**2));
export const smoothedCoupling=m=>skew.reduce((v,e)=>v+smooth((m-e.s+.39)/.78)/6,0);
export const turnsAt=s=>Math.atan2(-SR.dir(s)[2],-SR.dir(s)[0])/rad-12.5;
export function storageState(stage,f){
 f=clamp(f);
 const state={stage,f};
 if(stage==='extraction'||stage==='bts'||stage==='exchange'){
  const ex=stage==='extraction',coupled=stage==='exchange';
  const m=ex?lerp(0,11.4,smooth(f)):coupled?lerp(exchangeStart,exchangeEnd,f):lerp(11.4,exchangeStart,f);
  const seen=BTS.elements.filter(e=>e.s<=m),active=seen.at(-1)?.name||'K';
  const t=smoothedCoupling(m),profile=profiles(t);
  return {...state,m,t,profile,seen:readings(m),active,beam:BTS.point(m),
   kick:exposure(m,.63),separation:distFromBooster(m),passed:seen.filter(e=>e.kind==='skew').length,
   ...track(transfer,m,ex?5.75:coupled?3.8:7.28,ex?1.17:coupled?.48:.92,coupled?.44:-.06)};
 }
 if(stage==='select'){
  const index=Math.min(8,Math.floor(8*f+1e-9)),s=pickupS+(8*f-4)*spacing;
  return {...state,s,index,minimum:Math.min(...Array.from({length:index+1},(_,i)=>charges[(i-4+216)%216])),
   ...track(SR,pickupS,34,.96)};
 }
 if(stage==='decohere'){
  const turn=Math.round(f*250),s=-9.96;
  return {...state,s,remaining:250-turn,...cloudAt(turn),...track(SR,s,2.8,.30,.28)};
 }
 if(['septum','swap','absorber','pickups'].includes(stage)){
  const pre=stage==='septum',both=stage==='swap',exit=stage==='absorber';
  const s=pre?lerp(swap.entry+(exchangeEnd-BTS.length)/Math.hypot(1,swap.slope),-.62,f):both?lerp(-.62,2.36,f):exit?lerp(2.36,6.65,f):lerp(-3.8,6.7,f);
  const fresh=bunchPoint(s,true),old=bunchPoint(s,false),strength=kicks.map(e=>plate(s,e));
  const n=monitors.filter(e=>s>=e.s).length;
  const m=Math.min(BTS.length,BTS.length+(s-swap.entry)*Math.hypot(1,swap.slope));
  const a=pre?track(SR,s+.18,5.4,1.14,.028,.2):both?track(SR,lerp(.22,1.49,f),2.65,1.36,.02,.087):
   exit?track(SR,lerp(3.09,5.70,f),3.43,1.19,-.05,.16):track(SR,1.32,12.15,1.15,0,.14);
  if(pre){a.focus=mix(fresh,old,.5);a.distance+=Math.max(0,-s-4)*.36;}
  return {...state,...a,s,m,seen:readings(m),fresh,old,strength,n,signal:monitors[n-1]?.q||0,gap:old?Math.hypot(...sub(fresh,old)):0,
   absorbed:fraction(s,swap.dump,swap.dump+.54),totalKick:strength.reduce((a,b)=>a+b,0),
   pulse:1-smooth((Math.abs(s-centre)-1.33)/.17),current,deltaMA};
 }
 if(stage==='stored'){
  const s=6.65+f*SR.C*2;
  return {...state,s,current,deltaMA,beam:SR.at(s),focus:[-6,0,33],distance:523,direction:unit([.02,1,.70])};
 }
 if(stage==='lattice'){
  const s=lerp(2.53,cell-2.53,f),active=sector.find(e=>e.s+e.length/2>s);
  return {...state,s,active:active?.name||'ID',turn:turnsAt(s),beam:SR.at(s),...track(SR,s,6.05,1.01,-.08)};
 }
 if(stage==='rf'){
  const bank=rfBanks[0],s=bank.s+lerp(-2.88,2.88,f),pass=bank.cavities.filter(x=>x<=s).length;
  const gain=bank.cavities.reduce((v,x)=>v+smooth((s-x+.201)/.402)*2.935/12,0);
  const phase=Math.PI-Math.asin(2.935/4.5),forces=bank.cavities.map(c=>Math.sin(phase+2*Math.PI*(s-c)/(C/1296)));
  return {...state,s,pass,gain,phase,forces,beam:SR.at(s),...track(SR,bank.s+(s-bank.s)*.63,4.37,.62,.13)};
 }
 if(stage==='lengthen'){
  const profile=lengthProfile(smooth((f-.08)/.84));
  return {...state,s:bls,profile,ratio:profile.rms/reference.rms,...track(SR,bls,3.24,.54,-.09)};
 }
 return null;
}
export function distFromBooster(m){
 return Math.hypot(...sub(BTS.point(m),BO.at(168+m)));
}
