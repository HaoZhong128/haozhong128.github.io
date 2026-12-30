// Positions follow the HZB lattice and the assembled plan in docs/bessy-research.md.
// Distances in m. Positive transverse offsets point towards each ring centre.
import {BO,SR,BTS} from './bessy-track.js';
import {add,sub,mul,unit,clamp,fraction,smooth,lerp} from './bessy-time.js';
const pi=Math.PI,tau=2*pi;
const copies=(cells,fn)=>Array.from({length:cells},(_,i)=>fn(i)).flat();
const mag=(kind,s,length)=>({kind,s,length});
const bo=[['S',.8947,.162],['QF',1.3107,.30],['B',3,2.6193],['QD',4.69,.30]];
const sr=[['S',2.887,.16],['Q',3.370,.5],['S',3.853,.16],['Q',4.211,.25],
 ['B',5.1825,.855],['Q',6.131,.20],['S',6.618,.16],['Q',7.111,.25],
 ['S',7.5,.21],['Q',7.891,.25],['S',8.384,.16],['Q',8.871,.20],
 ['B',9.8175,.855],['Q',10.791,.25],['S',11.15,.16],['Q',11.633,.5],['S',12.116,.16],['Q',12.449,.20]];
export const boMagnets=copies(16,j=>bo.map(([k,s,l])=>mag(k,6*j+s,l)));
export const srMagnets=copies(16,j=>sr.map(([k,s,l])=>mag(k,15*j+(j%2?15-s:s),l)).sort((a,b)=>a.s-b.s));
// 31 measured stations. The individual pickup and trim coordinates approximate the drawing.
export const bpm=copies(16,j=>j===5?[29.046]:[6*j-.954,6*j+.677]);
export const devices=[
 [2,'7T-WLS1',1.34],[3,'U125-2',3.74],[5,'UE56-2',3.36],[6,'U41',2.46],[7,'U49-1',3.92],
 [9,'UE52',3.12],[10,'UE46',2.74],[11,'UE56-1',3.36],
 [12,'UE48',1.89,-1.209],[12,'CPMU17',1.72,1.18],[13,'UE112',3.55],[14,'7T-WLS2',1.34]
].map(([sector,name,length,offset=0])=>({sector,name,length,s:15*(sector-1)+offset}));
export const stations={
 rf:[223.425,224.475,225.525,226.575],boRF:72,pickup:36.677,
 bump:[-11.72,-1.062,6.28],kick:-6.04,boBlade:.083,
 btsB:[6.345,17.548],btsQ:[3.427,3.976,4.526,7.859,8.409,14.134,14.684,15.234,18.787,19.187,19.587],
 halo:4.857,scrapers:[7.523,13.798],srK:[-2.342,-1.582,1.266,2.148],
 blade:.179,observe:2.54
};
export const inward=d=>[-d[2],0,d[0]];
export const shift=(r,s,h,y=0)=>add(add(r.at(s),mul(inward(r.dir(s)),h)),[0,y,0]);

// Periodic Twiss solution of a hard-edge FODO cell. Include horizontal
// sector focusing, entrance/exit edges and a finite vertical fringe angle.
const compose=([a,b,c,d],[e,f,g,h])=>[a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h];
function thick(k,l){
 if(!k)return [1,l,0,1];
 const w=Math.sqrt(Math.abs(k)),a=w*l;
 const c=k>0?Math.cos(a):Math.cosh(a),s=(k>0?Math.sin(a):Math.sinh(a))/w;
 return [c,s,-k*s,c];
}
function lattice(axis){
 const rho=2.6193/(pi/8),phi=pi/16,fringe=.7*.036/rho*(1+Math.sin(phi)**2)/Math.cos(phi);
 const edge=[1,0,(axis>0?Math.tan(phi):-Math.tan(phi-fringe))/rho,1];
 const layers=[[0,1.1607,0],[1.1607,.3,2.1082*axis],[1.4607,.22965,0],
  [1.69035,2.6193,axis>0?1/rho**2:0],[4.30965,.23035,0],[4.54,.30,-1.4658*axis],[4.84,1.16,0]];
 function matrix(s){
  let t=[1,0,0,1];
  for(const [a,l,k]of layers){
   if(s<=a)break;
   if(a===1.69035)t=compose(edge,t);
   t=compose(thick(k,Math.min(l,s-a)),t);
   if(a===1.69035&&s>=a+l)t=compose(edge,t);
  }
  return t;
 }
 const [a,b,c,d]=matrix(6),sn=Math.sign(b)*Math.sqrt(1-((a+d)/2)**2);
 const beta=b/sn,alpha=(a-d)/2/sn,gamma=-c/sn;
 return s=>{
  const [p,q]=matrix(s-6*Math.floor(s/6));
  return p*p*beta-2*p*q*alpha+q*q*gamma;
 };
}
const tx=lattice(1),ty=lattice(-1);
export const twiss=u=>({x:tx(u),y:ty(u)});
export function bpmSignal(f){
 // Four orthogonal electrodes, linear approximation near the centre.
 const phase=tau*2.35*f,x=4.2*Math.cos(phase),y=2.4*Math.sin(phase*.78+.3);
 return {x,y,pads:[x,y,-x,-y].map(t=>.25+t/60)};
}
const wave=ms=>Math.cos(tau*(ms-47.634)/100);
export function ramp(ms){
 // Fit the rising branch through the two published operating points.
 const a=(wave(ms)-wave(5.229))/(wave(38.192)-wave(5.229));
 const field=.025+.835*a,energy=50+1670*a;
 return {ms,field,energy,turns:Math.max(0,Math.round((ms-5.229)*1e6/320.22)),qf:2.1082*6.67*field,qd:-1.4658*6.67*field};
}
const ease=(v,a,b)=>smooth(fraction(v,a,b));
// The three trims form a local excursion. A separate impulse occurs
// upstream of the extraction blade. Orbit separations are magnified.
export function boOffset(u,kicked=false){
 const [a,b,c]=stations.bump;
 const slow=.052*(u<=b?ease(u,a,b):1-ease(u,b,c));
 return slow+(kicked?.094*fraction(u,stations.kick,-.82):0);
}
export const srOffset=u=>{
 const [a,b,c,d]=stations.srK;
 return .131*(fraction(u,a,b)-fraction(u,c,d));
};
const start=boOffset(-.82,true),end=srOffset(.40)+.108;
// Carry the kicked angle through the entrance, then match the septum channel.
const slope=(start-boOffset(-.82001,true))/.00001;
const displaced=m=>shift(BTS,m,-start*(1-ease(m,1.98,4.37))-slope*m*(1-ease(m,0,.7))+end*ease(m,17.58,21.86));
export const beamline={C:BTS.C,at:displaced,dir:m=>unit(sub(displaced(m+.00001),displaced(m-.00001)))};
export const extraction=u=>u<-.82?shift(BO,u,-boOffset(u,true)):beamline.at(u+.82);
export const incoming=(u,strength)=>u<.4?beamline.at(BTS.C+u-.4):shift(SR,u,.108+strength*srOffset(u));
export const btsSize=m=>.040+.017*Math.cos(m*2.12-.55)+.009*Math.cos(2*pi*m/6);
const slicing=[379,385,391,397,3,9,15];
export const pattern=Array.from({length:400},(_,i)=>{
 const n=i+1,kind=n===201?'solo':n>=187&&n<=214?'gap':n===151||n===251?'ppre':slicing.includes(n)?'slice':'train';
 const mA=kind==='gap'?0:kind==='solo'?4:kind==='train'?269/363:3;
 return {n,kind,mA,ps:kind==='gap'?0:kind==='train'?45:kind==='ppre'?70:80};
});
export const top={delta:.34*.98*299792458/240/1e6,arrival:.725};
export const current=f=>300-top.delta*fraction(f,0,top.arrival)+top.delta*ease(f,top.arrival,top.arrival+.04);
export const bucketPeriod=240/299792458*1e9/400;
const timingPosition=dt=>45+dt*(SR.C/400)/bucketPeriod;
// A 10 ns virtual detector gate. We show time slots rather than the true pulse widths.
export const gateHalf=5;
export const detector=dt=>{
 const bucket=201+Math.round(dt/bucketPeriod),t=(bucket-201)*bucketPeriod;
 const gateOpen=Math.abs(dt)<gateHalf;
 const pass=gateOpen&&Math.abs(t)<gateHalf&&pattern[bucket-1]?.mA>0;
 return {bucket,gateOpen,pass};
};
export const rfState=u=>{
 const gains=stations.rf.map(t=>70*ease(u,t-.121,t+.121));
 // Effective gap kicks use the field when the synchronous particle reaches each centre.
 const phase=pi-Math.asin(.28/1.12);
 const fields=stations.rf.map(t=>Math.sin(phase+tau*(u-t)/(SR.C/400)));
 return {phase,fields,gain:gains.reduce((a,b)=>a+b,0),gaps:gains.filter(x=>x>=35-1e-7).length};
};
// Illustrative beta at constant emittance, high-beta to low-beta straight.
export const beta=u=>17-16*ease(u,1.4,13.6)+5*Math.sin(pi*clamp(u/15)*3)**2*Math.sin(pi*clamp(u/15))**2;
const camera=(r,u,distance,angle=.83,skew=.16)=>({
 focus:r.at(u),distance,direction:unit(add(mul(r.dir(u),skew),add(mul(inward(r.dir(u)),Math.cos(angle)),[0,Math.sin(angle),0])))
});
const wide=r=>({focus:add(r.centre,[.013*r.radius,0,.14*r.radius]),distance:r.radius*3.09,direction:unit([.044,1,.507])});

export function ringState(stage,value){
 const f=clamp(value),base={stage,f};
 switch(stage){
 case 'fodo':{
  const u=lerp(30.68,35.88,f),tw=twiss(u);
  return {...base,u,tw,beam:BO.at(u),...camera(BO,lerp(31.64,35.11,f),4.12,.81)};
 }
 case 'position':{
  const u=stations.pickup,p=bpmSignal(f);
  return {...base,...p,u,beam:shift(BO,u,p.x*.013,p.y*.013),...camera(BO,u,.886,.34,-1.9)};
 }
 case 'synchrotron':{
  const x=lerp(-.72,.72,f),u=72+x;
  const gaps=[-.30,0,.30].reduce((v,t)=>v+ease(x,t-.088,t+.088),0);
  return {...base,x,u,gaps,field:Math.cos(pi*x/.30),beam:BO.at(u),...camera(BO,72+x*.32,1.83,.61,.16)};
 }
 case 'white':{
  const ms=lerp(5.229,38.192,f),u=lerp(72.72,6*BO.C-11.72,f);
  return {...base,...ramp(ms),u,beam:BO.at(u),...wide(BO)};
 }
 case 'prebump':{
  const u=lerp(-11.72,-.82,f),strength=ease(f,.02,.84);
  return {...base,u,strength,beam:shift(BO,u,-boOffset(u)*strength),...camera(BO,lerp(-9.37,-2.13,f),lerp(9.8,6.1,smooth(f)),1.15,.11)};
 }
 case 'extract':{
  // A subsequent passage on the bumped orbit, now with the fast pulse.
  const u=lerp(-6.99,1.71,f),kick=u>=stations.kick;
  return {...base,u,kick,beam:extraction(u),...camera(BO,lerp(-6.33,1.04,f),4.19-.72*ease(f,.35,.67),1.256,.075)};
 }
 case 'transfer':{
  const m=lerp(2.53,12.77,f);
  return {...base,m,beam:beamline.at(m),...camera(beamline,m,5.39,.8,-.06)};
 }
 case 'collimate':{
  const m=12.77+1.94*f+5.37*ease(f,.57,1);
  return {...base,m,stopped:m>=stations.scrapers[1],beam:beamline.at(m),...camera(beamline,m,4.88-3.73*ease(f,0,.28)+3.52*ease(f,.51,.74),1.138,.12)};
 }
 case 'kickers':{
  const u=lerp(-2.62,2.62,f),strength=ease(f,.04,.77);
  return {...base,u,strength,beam:shift(SR,u,srOffset(u)*strength),...camera(SR,0,6.2,1.281,.025)};
 }
 case 'inject':{
  const u=lerp(.4+20.08-BTS.C,stations.observe,f),strength=1-ease(u,.73,2.30);
  return {...base,u,strength,beam:incoming(u,strength),...camera(SR,.62*u,3.81,1.228,.037)};
 }
 case 'damp':{
  const u=stations.observe,residual=Math.exp(-4.6*f),x=residual*Math.cos(5*tau*f),xp=-residual*Math.sin(5*tau*f);
  return {...base,u,x,xp,residual,beam:shift(SR,u,.108*x),...camera(SR,u,1.37,.76,.855)};
 }
 case 'topUp':{
  const u=.4+(f-top.arrival)*3*SR.C,t=fraction(f,.513,top.arrival),m=t*BTS.C;
  // Continue the same off-axis path as inject. The residual orbit is compressed in this wide view.
  const strength=ease(f,.685,top.arrival)*(1-ease(u,.73,2.30));
  const beam=f<top.arrival?beamline.at(m):shift(SR,u,srOffset(u)*strength+.108*(1-ease(u,2.30,5)));
  return {...base,u,m,current:current(f),beam,strength,...wide(SR)};
 }
 case 'hybrid':{
  const u=lerp(.4+3*SR.C*(1-top.arrival),2*SR.C+200*(SR.C/400)+timingPosition(-38),f);
  return {...base,u,beam:SR.at(u),...wide(SR)};
 }
 case 'timing':{
  const dt=lerp(-38,38,f),u=timingPosition(dt);
  return {...base,u,...detector(dt),dt,beam:SR.at(45),...camera(SR,45,5.24,.83,.07)};
 }
 case 'beta':{
  const m=f*15,u=30+m;
  return {...base,m,u,b:beta(m),beam:SR.at(u),...camera(SR,30+lerp(1.55,13.45,f),5.6,.87,-.081)};
 }
 case 'rf':{
  const u=lerp(222.83,227.17,f);
  return {...base,u,...rfState(u),beam:SR.at(u),...camera(SR,225+.76*(u-225),3.16,.66,-.09)};
 }
 default:return null;
 }
}
