// Registered schematic in metres. Booster and storage reference orbits come
// from diamond-track. The BTS below resolves the main bending intervals
// separately and opens the two channels at the ends for inspection.
import {BO,SR,BTS,straight,portS,portDir} from './diamond-track.js';
import {openLine} from './facility-orbits.js';
import {clamp,lerp,smooth,fraction,add,mul,unit,mix} from './diamond-time.js';
const pi=Math.PI,tau=2*pi,rad=pi/180;
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),ease=(x,a,b)=>smooth(fraction(x,a,b));
export const inward=d=>[-d[2],0,d[0]];
export const shift=(r,s,h,y=0)=>add(add(r.at(s),mul(inward(r.dir(s)),h)),[0,y,0]);
const mag=(kind,s,length,cell,turn=0)=>({kind,s,length,cell,turn});
const bq=i=>i?3.6*i:BO.C-.9;
// Trim and sextupole groups are indicative. Two commissioning papers
// count different sextupole complements. Neither count drives the optics.
export const boMagnets=[
 ...BO.bends.map(([s,l,t])=>mag('B',s+l/2,l,null,t)),
 ...many(44,i=>mag(i%2?'QF':'QD',bq(i),.292)),
 ...many(44,i=>mag(i%2?'H':'V',bq(i)+.381,.149)),
 ...BO.bends.filter((_,i)=>i%9!==0&&i%9!==8).map(([s,l])=>mag('S',s+l+.343,.166))
];
export const srMagnets=[];
const std=[['Q',4.50,.302],['S',5.04,.15],['Q',5.68,.49],['S',6.59,.15],['Q',7.24,.288],['Q',9.92,.29],['S',10.57,.15],['Q',11.2,.366]];
const dbl=[['Q',2.88,.245],['S',3.34,.162],['Q',3.86,.291],['S',4.59,.158],
 ['S',6.29,.15],['Q',6.78,.288],['S',7.32,.158],['Q',7.77,.246],['S',8.28,.154],['Q',9.8255,.32]];
for(let n=1;n<=24;n++){
 const a=straight(n),b=straight(n+1);
 for(const [s,l,t]of SR.bends)if(s>=a&&s<b)srMagnets.push(mag('B',s+l/2,l,n,t));
 for(const [k,s,l]of n===2?dbl:std)srMagnets.push(mag(k,a+s,l,n),mag(k,b-s,l,n));
 if(n!==2)srMagnets.push(mag('S',(a+b)/2,.15,n));
}
const srK=[-3.79,-2.15,2.15,3.79],kick=73.2,exit=76.2,petra=84.6,vmxm=(straight(2)+straight(3))/2;
export const spacing=.299792458/.49968;
export const gaps=many(5,i=>petra+(i-2)*spacing/2);
// Commissioning example. The RF weights are illustrative, normalized to
// the measured 2018 bare-lattice loss, without any contribution from IDs.
const rf=[[16,-1.75,300],[17,-1.46,1000],[17,1.46,1000],[18,-1.75,300]].map(([sector,d,mv])=>({
 sector,s:straight(sector)+d,voltage:mv,gain:988*mv/2600
}));
export const stations={petra,kick,exit,vmxm,srK,rf,
 btsB:[12.07,33.15784598167071,51.33624297014287],
 btsQ:[6.25,17.9,25.7,38.9,45.1,57.2].flatMap(x=>[x-.47,x+.47]),
 btsJ:[15.32,29.4,42.1],btsP:[4.58,20.71,36.5,47.75,60.42],target:891
};
// The surrounding devices show representative phase I–III layouts.
// J02 in the added arc and HU56 in S21 are distinct sources.
export const devices=[
 [2,'I02',1.96],[3,'I03',1.99],[4,'I04',1.96,.42],[4,'I04-1',.73,-1.35],
 [5,'I05',4.97,0,'APPLE'],[6,'I06a',2.112,-1.18,'APPLE'],[6,'I06b',2.112,1.18,'APPLE'],
 [7,'I07',2.03],[8,'I08',4.225,0,'APPLE'],[9,'I09a',2.01,-1.75],[9,'I09b',2.49,1.65,'APPLE'],
 [10,'I10a',1.94,-1.11,'APPLE'],[10,'I10b',1.94,1.11,'APPLE'],[11,'I11',1.958],
 [12,'I12',1.128,0,'SCW'],[13,'I13',2,-1.88],[13,'J13',2.7,1.58],
 [14,'I14',1.96],[15,'I15',1.35,0,'SCW'],[16,'I16',1.97,.41],[18,'I18',1.97,.41],
 [19,'I19',1.98],[20,'I20',1.95,-.52,'HW'],[20,'J20',.706,1.04,'HW'],
 [22,'I22',1.99],[23,'I23',2.025],[24,'I24',1.995]
].map(([sector,name,length,x=0,type='IVU'])=>({sector,name,length,s:straight(sector)+x,type}));
devices.push({name:'J02',sector:2,s:vmxm,period:.021,periods:95.5,length:.021*95.5,type:'IVU'});
const j02=devices.at(-1);
export function bump(s){
 const d=Math.abs(s);return 9.6*clamp(srK[3]-d,0,srK[3]-srK[2]);
}
export const pulse=us=>Math.sin(pi*clamp(us/5));
// Deflection under the 1 m kicker followed by a drift. The horizontal
// displacement is magnified at the extraction channel. D1–3 positions and
// turns fitted to length, both endpoint positions and both tangents.
export const offsetBO=s=>.036*(s<kick+.5?.5*Math.max(0,s-kick+.5)**2:s-kick);
const a=-111*rad-Math.atan(.036);
export const beamline=openLine(shift(BO,exit,-offsetBO(exit)),a,BTS.C,[
 [.18,.36,-.0047],[1.17,1.20,-.108],
 ...stations.btsB.map((x,i)=>[x,2.6,i===2?.3556951813584225:.38]),
 [BTS.C-.835,1.67,.15]
],shift(SR,0,.008*(bump(0)+7.5)));
export const fromBooster=s=>s<exit?shift(BO,s,-offsetBO(s)):beamline.at(s-exit);
export const injectionOffset=m=>{
 const [x,,z]=beamline.at(m),[x0,,z0]=SR.at(0),[a,,b]=SR.dir(0);
 return ((z-z0)*a-(x-x0)*b)/.008;
};
export function envelope(u){
 // Thin lens solution for an ideal 7.2 m FODO cell. The 3.6 m half
 // cell is repeated with alternating focal power.
 const l=3.6,g=.318,q=l*g/2,t=Math.abs(((u+28.8)%7.2)-3.6),mu=2*Math.asin(q);
 const drift=k=>{const b=2*l*(1+k*q)/Math.sin(mu);return b*(1-k*g*t/2)**2+t*t/b;};
 return {x:drift(1),y:drift(-1)};
}
// Mean per-turn budget of the displayed sinusoidal 5 Hz ramp.
// Kinetic MeV for the booster axes. U0 uses total energy in GeV, keV per turn.
export const rampTurns=49968000/264,boRho=2.16/(pi/18);
export function ramp(f){
 const e=lerp(100,3000,.5-.5*Math.cos(pi*f)),p=Math.sqrt(e*(e+1.021998));
 const radiation=88.46*((e+.51099895)/1000)**4/boRho;
 const increase=1450000*pi*Math.sin(pi*f)/rampTurns;
 return {ms:100*f,e,b:p/(boRho*299.792458),turns:Math.round(f*rampTurns),
  radiation,increase,acceleration:radiation+increase};
}
export const transport=m=>{
 // Schematic transverse envelope with minima downstream of the lenses.
 let x=.032,y=.036;
 for(const [i,v]of stations.btsQ.entries()){
  const k=(i%2?1:-1)*.016*Math.exp(-((m-v-.61)**2)/.9);
  x+=k;y-=k;
 }
 return {x,y};
};
export function damped(f){
 // The first two turns use the measured tune. Thereafter compress the
 // transverse phase and the amplitude time independently for visibility.
 const first=fraction(f,0,.31),t=fraction(f,.31,1),turn=2*first+30000*t;
 const old=bump(0)*pulse(2.5+turn*936/499.68),amp=7.5*Math.exp(-turn/6000);
 const phase=tau*.172*(2*first+22*t);
 return {turn,old,amp,x:old+amp*Math.cos(phase),p:-amp*Math.sin(phase),phase};
}
const q0=300*936/(900*499.68);
export const bucketCharge=(k,f=0)=>k>=900?0:k===stations.target?q0-.24*(1-f):q0;
export const chargeMap=f=>many(936,k=>bucketCharge(k,f));
export const bucketS=(u,k)=>u+(stations.target-k)*SR.C/936;
// The gap leaves S01 at tick 985. Carry the same phase forward until
// the next passage of bucket 892, exactly at the septum exit.
export const capturePhase=f=>f<.625?(985-stations.target-936)*SR.C/936*(1-f/.625):2*SR.C*(f-.625);
export const delta=portS-2.5;
const lossParts=SR.bends.map(([s,l,t])=>({s:(s-delta+SR.C)%SR.C,l,w:t*t/l})).sort((a,b)=>a.s-b.s);
const sumLoss=lossParts.reduce((a,r)=>a+r.w,0);
const rfParts=rf.map(m=>({...m,s:(m.s-delta+SR.C)%SR.C}));
export function energyTrace(s){
 const loss=988*lossParts.reduce((a,r)=>a+r.w*fraction(s,r.s,r.s+r.l),0)/sumLoss;
 const gain=rfParts.reduce((v,m)=>v+m.gain*ease(s,m.s-.128,m.s+.128),0);
 return {loss,gain,net:gain-loss};
}
export function atRF(s,m){
 const phase=pi-Math.asin(m.gain/m.voltage)+tau*(s-m.s)/spacing;
 return {phase,voltage:m.voltage*Math.sin(phase),gain:m.gain*ease(s,m.s-.128,m.s+.128)};
}
// Two illustrative low-dispersion windows, with distances and bends tied
// to the same orbit as the magnets. These are not fitted lattice functions.
export function dispersion(s,cell){
 const q=straight(cell),length=straight(cell+1)-q,v=s-q;
 const peak=(t,a,b,h)=>h*Math.sin(pi*fraction(t,a,b))**2;
 return cell===1?.024+peak(v,6.7,16.7,.27):.012+peak(v,4.12,10.98,.127)+peak(length-v,4.12,10.98,.127);
}
export const previousCrest=(u,periods,i=0)=>u-j02.period*(i+(periods-.25)%1);
export function wiggle(s){
 const a=s-vmxm+.5*j02.length,u=a/j02.period;
 return .0062*Math.sin(tau*u)*ease(u,0,.65)*ease(j02.periods-u,0,.65);
}
const camera=(r,u,distance,el=.87,yaw=.12)=>({
 focus:r.at(u),distance,direction:unit(add(add(mul(inward(r.dir(u)),Math.cos(el)),[0,Math.sin(el),0]),mul(r.dir(u),yaw)))
});
const full=(r,distance)=>({focus:r.centre,direction:unit([.08,1,.41]),distance});
export function ringState(stage,t){
 const f=clamp(t),base={stage,f};
 switch(stage){
 case 'fodo':{
  const u=lerp(2.35,11.9,f),tw=envelope(u);
  return {...base,u,tw,beam:BO.at(u),...camera(BO,u+.38,4.8,.61,.36)};
 }
 case 'petra':{
  const u=lerp(gaps[0]-.3,gaps[4]+.3,f);
  const count=gaps.reduce((a,h)=>a+ease(u,h-.098,h+.098),0);
  return {...base,u,count,force:gaps.map(h=>Math.cos(tau*(u-h)/spacing)),beam:BO.at(u),...camera(BO,petra+.39*(u-petra),2.13,.51,-.14)};
 }
 case 'ramp':{
  const u=lerp(gaps[4]+.3,5*BO.C+kick-1.2,f);
  return {...base,u,beam:BO.at(u),...ramp(f),...full(BO,94)};
 }
 case 'extract':{
  const u=kick-1.2+.7*fraction(f,0,.32)+3.5*fraction(f,.32,1);
  const us=lerp(-.15,.025,fraction(f,0,.32))+.01168*fraction(f,.32,1);
  return {...base,u,us,field:ease(us,-.15,0),offset:offsetBO(u),beam:fromBooster(u),...camera(BO,u+.24,4.3-1.83*ease(f,.38,.9),1.25,.03)};
 }
 case 'septum':{
  const m=lerp(0,2.54,f),bend=4.7*fraction(m,0,.36)+108*fraction(m,.57,1.77);
  return {...base,m,bend,beam:beamline.at(m),...camera(beamline,m+.15,1.48+1.19*f,1.14,.09)};
 }
 case 'transfer':{
  const m=lerp(2.54,64.9,f),bends=stations.btsB.filter(v=>m>v+1.3).length;
  const width=transport(m);
  return {...base,m,bends,width,beam:beamline.at(m),...camera(beamline,m+.26,7.1+3*Math.sin(pi*f),.84,.19)};
 }
 case 'bump':{
  const us=2.5*f,strength=pulse(us),m=64.9;
  return {...base,m,us,strength,beam:beamline.at(m),...camera(SR,0,9.86,1.29,.024)};
 }
 case 'inject':{
  const m=lerp(64.9,68,f),u=m-68,x=injectionOffset(m);
  return {...base,m,u,x,beam:beamline.at(m),...camera(SR,u+.04,3.67-2.1*ease(f,.11,1),1.29,-.025)};
 }
 case 'damp':{
  const v=damped(f);
  return {...base,...v,beam:shift(SR,0,.008*v.x),...camera(SR,0,.88,1.30,.39)};
 }
 case 'buckets':{
  const tick=lerp(853,985,f),u=(tick-stations.target)*SR.C/936;
  return {...base,u,tick,charge:chargeMap(0),gap:36/.49968,beam:SR.at(u),...full(SR,304)};
 }
 case 'topUp':{
  const loaded=ease(f,.625,.68),charge=chargeMap(loaded),current=charge.reduce((a,b)=>a+b,0)*499.68/936;
  const br=lerp(kick-BO.C+.44,exit,fraction(f,0,.34)),m=68*fraction(f,.34,.625),u=capturePhase(f);
  const beam=f<.34?fromBooster(br):f<.625?beamline.at(m):shift(SR,u,.008*(bump(0)+7.5)*(1-ease(u,0,3.75)));
  return {...base,br,m,u,beam,current,charge,loaded,...full(SR,304)};
 }
 case 'dba':case 'ddba':{
  const cell=stage==='dba'?1:2,u=lerp(straight(cell),straight(cell+1),f),pos=u-straight(cell);
  const d=dispersion(u,cell),bends=srMagnets.filter(m=>m.cell===cell&&m.kind==='B');
  const angle=bends.reduce((a,m)=>a+m.turn*fraction(u,m.s-m.length/2,m.s+m.length/2),0)/rad;
  return {...base,u,pos,cell,d,angle,beam:SR.at(u),...camera(SR,u+.24,7.6,.91,.15)};
 }
 case 'vmxm':{
  const a=vmxm-j02.length/2;
  const periods=lerp(35,44,f),u=a+periods*j02.period,k=.934*2.1*.8;
  return {...base,u,k,periods,photon:.95*9/(2.1*(1+k*k/2)),beam:shift(SR,u,wiggle(u)),...camera(SR,u+.029,.158,1.19,.17)};
 }
 case 'normal':case 'srf':{
  const warm=stage==='normal',unit0=warm?rf[0]:rf[1],last=warm?rf[0]:rf[2];
  const u=lerp(unit0.s-.66,last.s+.66,f),cell=warm?0:u<straight(17)?1:2;
  const field=atRF(u,rf[cell]),credit=warm?field.gain:atRF(u,rf[1]).gain+atRF(u,rf[2]).gain;
  return {...base,u,cell,field,credit,beam:SR.at(u),...camera(SR,warm?unit0.s+.46*(u-unit0.s):u, warm?1.89:2.95,.59,.08)};
 }
 case 'energy':{
  const len=fraction(f,0,.8)*SR.C,u=delta+len,h=ease(f,.8,1),view=full(SR,304);
  return {...base,u,len,beam:SR.at(u),...energyTrace(len),
   focus:mix(view.focus,SR.at(portS),h),distance:lerp(view.distance,7.6,h),
   direction:unit(mix(view.direction,unit(portDir([-.96,.77,.012])),h))};
 }
 default:return null;
 }
}
