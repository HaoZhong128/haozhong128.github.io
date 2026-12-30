import {BO,SR,portS} from './cls-track.js';
import {openLine} from './facility-orbits.js';
import {clamp,fraction,smooth,add,sub,mul,unit,lerp,mix} from './cls-time.js';
const pi=Math.PI,tau=2*pi,rad=pi/180,c=BO.C/28,L=SR.C/12;
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),ease=(x,a,b)=>smooth(fraction(x,a,b));
export const inward=d=>[-d[2],0,d[0]];
export const shift=(r,u,h,y=0)=>add(add(r.at(u),mul(inward(r.dir(u)),h)),[0,y,0]);
const mag=(kind,s,length)=>({kind,s,length});
const srCell=[['QFA',2.70,.216],['C',3.05,.17],['QFB',3.43,.31],['B',4.76,1.87],['S',6.17,.18],['QFC',6.73,.23],['S',7.12,.18],['QFC',7.51,.23],['S',8.07,.18],['B',9.48,1.87],['QFB',10.81,.31],['C',11.19,.17],['QFA',11.54,.216]];
export const srMagnets=many(12,i=>srCell.map(([k,s,l])=>mag(k,L*i+s,l))).flat();
// Monitor and trim stations are schematic. Keep the injection and RF straights clear.
export const boMagnets=[
 ...BO.bends.map(([s,l])=>mag('B',s,l)),
 ...many(28,i=>mag(i%2?'QF':'QD',i*c,.29)),
 ...many(27,i=>mag('P',(i+1)*c+((i===24||i===10||i===13)?-.33:.31),.084)),
 ...many(14,i=>mag('H',(2*i+1)*c-.49,.157)),
 ...[2,4,6,8,10,18,20,22].map(i=>mag('V',i*c+.47,.146))
];
export const devices=[
 [4,'IVU20',1.582,-1.04],[4,'IW80',1.28,1.09],[6,'SCW33',1.056],
 [7,'IVU18.6',1.582,-1.02],[7,'W150',1.638,1.03],[8,'IVU20',1.583],
 [9,'APPLE II · 180 / 55',3.9],[10,'APPLE II · 75',1.591,-1.03],[10,'APPLE II · 75',1.591,1.03],
 [11,'APPLE II · 45',1.189,-.99],[11,'APPLE II · 185',1.635,1.04]
].map(([sector,name,length,d=0])=>({sector,name,length,s:L*(sector-1)+d}));
const bx=BO.C/2-1.50,blade=bx-.58,kick=bx-7.47,inj=1.48;
const btsB=many(4,i=>12.373285723511096+5.23*i);
const end=37.427257488784505;
export const stations={
 boRF:[25.5*c-.843,25.5*c+.843],exit:bx,kick,blade,bump:[40.88,48.21,53.5],
 btsB,btsQ:[3.44,4.25,...btsB.flatMap(s=>[s-1.76,s+1.76])],
 scrapers:[6.21,9.15],ict:end-4.23,inj,
 srK:[-12.34,-1.83,1.92,12.34],rf:11*L,pickup:L,portS
};
// Positive x is outwards. Display offsets are enlarged 5× in BR and 4× in SR.
// The orbit through the last defocusing/focusing elements is a smooth fit.
// Its angle at the septum entrance also accounts for the projected plan.
export function boBump(u,fire=false){
 const [a,b,d]=stations.bump;
 const slow=9.5*(u<b?ease(u,a,b):1-ease(u,blade,d));
 const t=fraction(u,kick,blade),q=(blade-kick)*Math.tan(.62*rad)/.005;
 return slow+(fire?t*(18+(18+q)*(1-t)):0);
}
export const beamline=openLine(shift(BO,blade,-.005*boBump(blade,true)),174.62*rad,end,[
 [.58,1.16,-7.62*rad],...btsB.map(m=>[m,2.28,18*rad]),[end-2.17,1.30,8.38*rad],[end-.58,1.16,7.62*rad]
]);
export const extraction=u=>u<blade?shift(BO,u,-.005*boBump(u,true)):beamline.at(u-blade);
// The nominal bump is mirrored about S01. In the intervening arcs it
// first goes outward, then inward (Silzer et al., EPAC 2004, Fig. 4).
const profile=[[0,-15],[1.83,-15],[2.42,-15.5],[3.18,-13.8],[6.3,4.7],[7.5,8.55],[8.95,5.1],[10.52,2.3],[12.34,0]];
export function srBump(u){
 const z=Math.abs(u);
 for(let i=1;i<profile.length;i++){
  const [a,b]=profile[i-1],[d,g]=profile[i];
  if(z<d)return lerp(b,g,(z-a)/(d-a));
 }
 return 0;
}
export const incoming=u=>u<inj?beamline.at(end+u-inj):shift(SR,u,.104);
export const pulse=n=>Math.sin(pi*clamp(n/6));
export function envelope(u){
 const l=2*c,t=Math.abs((u+c+l*20)%l-c),k=.296;
 const sn=Math.sin(2*Math.asin(k*c/2)),beta=j=>2*c*(1-j*c*k/2)/sn;
 const drift=j=>beta(j)*(1+j*k*t/2)**2+t*t/beta(j);
 return {x:drift(1),y:drift(-1)};
}
export function rampBR(f){
 const t=(1-Math.cos(pi*f))*.5;
 return {ms:600*f,energy:lerp(152,2900,t),field:1.333*lerp(152/2900,1,t),turns:Math.round(f*.6*500040000/171)};
}
export const gaps=stations.boRF.flatMap(s=>many(5,i=>s+(i-2)*.29977));
export const population=many(86,i=>{
 // 86 equal macrocharges. The tails are elongated along orthogonal
 // directions in normalized phase space, before any collimation.
 const a=i*2.39996,w=.79*Math.sqrt((i+.5)/58),sign=i%2?-1:1;
 const x=i<16?sign*(1.24+.023*i):i<28?.43*Math.cos(a):w*Math.cos(a);
 const p=i<16?.4*Math.sin(a):i<28?sign*(1.3+.017*(i-16)):w*Math.sin(a);
 return {x,p,y:.47*Math.cos(a*2.72),i};
});
export const rotated=(a,m)=>{
 const t=pi*.5*fraction(m,...stations.scrapers),co=Math.cos(t),si=Math.sin(t);
 return {x:a.x*co+a.p*si,p:a.p*co-a.x*si,y:a.y,i:a.i};
};
export function stop(a){
 const [one,two]=stations.scrapers;
 if(Math.abs(a.x)>1)return one+.052*Math.sign(a.x);
 if(Math.abs(a.p)>1)return two+.052*Math.sign(a.p);
 return Infinity;
}
export const sample=m=>population.filter(a=>stop(a)>m).map(a=>rotated(a,m));
export const tunes={x:.242,y:.290},gain=.8;
export const notch=(q,p)=>-.92/(1+((q-p)/.00165)**2);
export function correction(sec){
 // Illustrative coupled response per normalized supply trim. Both families focus in x.
 const n=Math.floor(sec/4),dx=.0064,dy=-.0041;
 const a11=.011,a12=.006,a21=-.0025,a22=-.009,det=a11*a22-a12*a21;
 const scale=(1-gain)**n;
 return {sec,n,x:tunes.x+scale*dx,y:tunes.y+scale*dy,
  a:(scale-1)*(dx*a22-dy*a12)/det,b:(scale-1)*(dy*a11-dx*a21)/det};
}
export function rf(f){
 const u=stations.rf+lerp(-.815,.815,f),phase=pi-Math.asin(.876/2.4);
 return {u,phase,voltage:2.4*Math.sin(phase+tau*(u-stations.rf)/.59954),gain:876*ease(u-stations.rf,-.146,.146)};
}
const camera=(r,u,distance,el=.87,yaw=.12)=>({
 focus:r.at(u),distance,direction:unit(add(add(mul(inward(r.dir(u)),Math.cos(el)),[0,Math.sin(el),0]),mul(r.dir(u),yaw)))
});
const full=(r,distance)=>({focus:add(r.centre,[0,0,r===BO?1.25:1.91]),direction:unit([.028,1,.53]),distance});
// Synthetic BR/BTS/SR readings. The ICT follows both sets of scraper
// jaws; the final transformer sees the captured charge at the SR period.
const incomingQ=sample(stations.ict).length*.01,storedQ=incomingQ-.01;
export const qGain=storedQ*.50004*1000/285;
export const monitorSequence=[
 {name:'BR',s:38.38,q:population.length*.01,f:.26*(1+(38.38-blade)/BO.C)},
 {name:'BTS',s:stations.ict,q:incomingQ,f:.26+.44*stations.ict/end},
 {name:'SR',s:stations.pickup-1.42,q:storedQ,f:.70+(stations.pickup-1.42-inj)/(2*SR.C)}
];
export function topUpMeasurements(f){
 return monitorSequence.map(({name,s,q,f:start})=>({
  name,s,q,start,seen:f>=start,fill:ease(f,start,start+.027),
  flash:ease(f,start-.009,start)*(1-ease(f,start+.005,start+.055))
 }));
}
export function ringState(stage,t){
 const f=clamp(t),base={stage,f};
 switch(stage){
 case 'lattice':{
  const u=lerp(2.12,9.21,f);
  return {...base,u,tw:envelope(u),beam:BO.at(u),...camera(BO,lerp(2.99,8.43,f),4.58,.74)};
 }
 case 'doris':{
  const u=lerp(gaps[0]-.29,gaps[9]+.29,f),i=u<25.5*c?0:1;
  const count=gaps.reduce((a,z)=>a+ease(u,z-.097,z+.097),0);
  return {...base,u,i,count,beam:BO.at(u),...camera(BO,lerp(gaps[0]+.24,gaps[9]-.24,f),2.37,.58,-.06)};
 }
 case 'rampBR':{
  const u=lerp(gaps[9]+.29,5*BO.C+40.88,f);
  return {...base,u,...rampBR(f),beam:BO.at(u),...full(BO,47.3)};
 }
 case 'bump':{
  const strength=ease(f,.02,.91),u=lerp(40.88,kick-.82,f);
  return {...base,u,strength,beam:shift(BO,u,-.005*strength*boBump(u)),...camera(BO,45.73,14.6,1.22,.025)};
 }
 case 'extract':{
  const u=lerp(kick-.82,blade+2.68,f),m=u-blade;
  return {...base,u,m,beam:extraction(u),...camera(BO,u+.32,4.46-1.25*ease(f,.5,.82),1.29,.02)};
 }
 case 'halo':case 'scrape':{
  const j=stage==='halo'?0:1,start=j?6.89:2.68,finish=j?9.86:6.89;
  const p=stations.scrapers[j],m=f<.35?lerp(start,p-.39,f/.35):lerp(p-.39,finish,(f-.35)/.65);
  const rays=sample(m),charge=rays.length*.01;
  return {...base,j,m,rays,charge,beam:beamline.at(m),...camera(beamline,m+.145-.3*ease(f,.46,.85),3.8-2.52*ease(f,.14,.44),.75,.29)};
 }
 case 'bts':{
  const m=lerp(9.86,end-3.31,f);
  return {...base,m,passed:btsB.filter(x=>x<m).length,beam:beamline.at(m),...camera(beamline,m,6.8-2.61*ease(f,.75,1),.84,.07)};
 }
 case 'clock':{
  const n=855*f,br=n/171,sr=n/285;
  return {...base,n,br,sr,ns:n/.50004,beam:BO.at(bx+br*BO.C),...full(SR,87.5)};
 }
 case 'kickers':{
  const turn=3*f,strength=pulse(turn),u=lerp(-12.34,inj,f);
  return {...base,u,turn,strength,beam:shift(SR,u,-.004*srBump(u)*strength),...camera(SR,0,29,1.27,.01)};
 }
 case 'inject':{
  const u=lerp(inj-3.31,inj,f),m=end+u-inj;
  return {...base,u,m,beam:incoming(u),...camera(SR,u*.84,4.6-2.66*ease(f,.22,.93),1.21,.04)};
 }
 case 'damp':{
  const u=inj,n=f<.48?6.25*f:3+13*fraction(f,.48,1);
  const strength=pulse(3+n),amp=11*Math.exp(-4.95*fraction(f,.48,1)),phase=tau*tunes.x*n;
  const old=-15*strength,offset=old-amp*Math.cos(phase),angle=amp*Math.sin(phase);
  return {...base,u,n,amp,angle,strength,old,offset,beam:shift(SR,u,-.004*offset),...camera(SR,u,1.031,1.26,.06)};
 }
 case 'current':{
  const u=inj+(f-.7)*SR.C*2,m=lerp(0,end,fraction(f,.26,.70)),br=blade-BO.C*(1-f/.26);
  const meters=topUpMeasurements(f),current=220-qGain*(1-meters[2].fill);
  const beam=f<.26?extraction(br):f<.7?beamline.at(m):shift(SR,u,.104*(1-ease(f,.7,.714)));
  return {...base,u,m,br,current,meters,gain:qGain,beam,...full(SR,87.5)};
 }
 case 'gradient':{
  const u=2*L+lerp(1.57,12.55,f),pos=u-2*L;
  const y=4.6+13*Math.sin(pi*pos/L)**2*(1-.75*Math.exp(-((pos-7.12)**2)/2));
  return {...base,u,pos,y,beam:SR.at(u),...camera(SR,u,4.9,.775,.11)};
 }
 case 'rf':{
  const state=rf(f);
  return {...base,...state,beam:SR.at(state.u),...camera(SR,stations.rf+.51*(state.u-stations.rf),1.92,.55,-.17)};
 }
 case 'tune':{
  const u=stations.pickup,cycle=20*f,x=tunes.x+.0064*ease(f,.11,.81),y=tunes.y-.0041*ease(f,.11,.81);
  return {...base,u,cycle,x,y,beam:shift(SR,u,.042*Math.cos(tau*cycle*x),.040*Math.sin(tau*cycle*y)),...camera(SR,u,1.13,.29,-1.36)};
 }
 case 'feedback':{
  const v=correction(16*f),e=ease(f,.65,1),target=SR.at(portS);
  const u=portS+lerp(-4.67+2.36*f,-.365,e);
  const close=camera(SR,portS-3.07,5.2,.73,.02),b=SR.at(u);
  return {...base,...v,u,beam:b,focus:mix(close.focus,target,e),distance:lerp(5.2,3.4,e),direction:unit(mix(close.direction,unit([-.16,.74,.94]),e))};
 }
 default:return null;
 }
}
