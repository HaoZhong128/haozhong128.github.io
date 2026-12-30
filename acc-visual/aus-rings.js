// Australian Synchrotron. Plan-view registration and non-survey station
// choices are documented in docs/aus-research.md. All path lengths are metres.
import {add,sub,mul,mix,unit,lerp,smooth,clamp,fraction} from './aus-time.js';
const pi=Math.PI,tau=2*pi,rad=pi/180;
export const cell=215.991/14,quarter=130.2/4;
const dir=a=>[Math.cos(a),0,Math.sin(a)],move=(p,d,l)=>add(p,mul(d,l));
export const inner=d=>[-d[2],0,d[0]];
const arc=(p,a,l,angle)=>move(p,dir(a+angle/2),l*(angle?Math.sin(angle/2)/(angle/2):1));
function periodic(C,n,centre,phi,bends){
 const L=C/n,steps=[];
 let p=[0,0,0],a=0,s=0;
 function piece(length,angle=0){
  steps.push({p,a,s,k:angle/length});
  p=arc(p,a,length,angle);a+=angle;s+=length;
 }
 for(const b of bends){piece(b.s-b.length/2-s);piece(b.length,b.turn);}
 piece(L-s);
 const radius=p[0]/Math.sin(a),period=tau/n;
 function at(x,tangent=false){
  const index=Math.floor(x/L),u=x-index*L;
  let lo=0,hi=steps.length;
  while(lo+1<hi){const m=(lo+hi)>>1;if(steps[m].s<=u)lo=m;else hi=m;}
  const e=steps[lo],r=u-e.s,theta=phi+period*index;
  if(tangent)return dir(theta+pi/2+e.a+r*e.k);
  const [dx,,dz]=arc(e.p,e.a,r,r*e.k),c=Math.cos(theta),v=Math.sin(theta);
  return [centre[0]+c*(radius-dz)-v*dx,0,centre[2]+v*(radius-dz)+c*dx];
 }
 return {C,centre,center:centre,radius,at:x=>at(x),dir:x=>at(x,true)};
}
const bd=Array.from({length:15},(_,i)=>({
 s:4.1+i*(quarter-8.2)/14,kind:i%2?'BF':'BD',length:i%2?1.35:1.15,
 turn:rad*(i%2?24/7:8.25)
}));
const sb=[4.95,cell-4.95].map(s=>({s,kind:'B',length:1.74,turn:pi/14}));
export const BO=periodic(130.2,4,[-6.70,0,1.45],pi/6,bd);
export const SR=periodic(215.991,14,[0,0,0],-pi/2,sb);
const mg=(kind,s,length)=>({kind,s,length});
const copies=(list,period,N)=>Array.from({length:N},(_,i)=>list.map(e=>({...e,s:e.s+period*i,sector:i+1}))).flat().sort((a,b)=>a.s-b.s);
const gap=i=>(bd[i].s+bd[i+1].s)/2;
const bo=[...bd];
for(const way of [-1,1]){
 const base=way===1?0:quarter;
 bo.push(mg('QF',base+way*2.61,.25),mg('QD',base+way*3.19,.15));
}
for(const [i,j] of [0,3,10,13].entries())bo.push(mg(i===1||i===2?'SD':'SF',gap(j),i===1||i===2?.20:.18));
for(const j of [1,4,6,7,9,12])bo.push(mg('CH',gap(j),.15));
for(const j of [2,5,11])bo.push(mg('CV',gap(j),.15));
export const boMagnets=copies(bo,quarter,4);
const half=[mg('S',2.42,.20),mg('Q',3.05,.335),mg('S',3.72,.20),sb[0],
 mg('S',6.08,.20),mg('Q',6.56,.18),mg('Q',7.12,.335)];
const sr=[...half,mg('S',cell/2,.20),...half.slice().reverse().map(e=>({...e,s:cell-e.s}))];
export const srMagnets=copies(sr,cell,14);
export const ids=[
 [2,'Bio-SAX','SCU',1.7,16],[3,'MX','IVU',3,22],[4,'MX3','IVU',3,17.5],[5,'XFM','IVU',2,22],
 [8,'IMBL','SCW',1.55,52],[9,'Nano-probe','CPMU',3,19],[10,'ADS','SCW',2.02,48],
 [12,'XAS','PMW',2,100],[13,'SAX','IVU',3,22],[14,'SXR','APPLE-II',2,75]
].map(([sector,name,type,length,period])=>({sector,name,type,length,period,s:(sector-1)*cell}));
export const stations={
 boRF:quarter*3,boK:65.1-1.86,boSept:65.1+1.02,boBump:[-6.87,-3.39,3.39,6.87].map(x=>65.1+x),
 srK:[-cell-1.91,-cell+1.91,cell-1.91,cell+1.91],rf:[5*cell-.92,5*cell+.92,6*cell-.92,6*cell+.92]
};
const origin=BO.C/2,outer=mul(inner(BO.dir(origin)),-1);
export const shift=(r,s,d)=>move(r.at(s),inner(r.dir(s)),d);
export function boExcursion(s,kick=false){
 const h=s-origin,[a,b]=stations.boBump;
 return 14.5*clamp((origin-a-Math.abs(h))/(b-a))+(kick?4.9*Math.max(0,s-stations.boK):0);
}
// The bump, kicker and septum blade share sixfold transverse magnification.
// Beyond the blade turn the tangent through the thin and thick channels.
const lens=(v,w)=>v<=0?0:v<w?.5*v*v/w:v-.5*w;
export function extraction(u){
 if(u<=-1.86)return shift(BO,origin+u,-.006*boExcursion(origin+u));
 const k=Math.atan(.0049*6),thin=Math.tan(k+.120),thick=Math.tan(k+.120+.132);
 const d=.006*(14.5+4.9*(u+1.86))+(thin-Math.tan(k))*lens(u-.26,1.52)+(thick-thin)*lens(u-1.91,1.51);
 return move(move(BO.at(origin),BO.dir(origin),u),outer,d);
}
const length=p=>Math.hypot(...p),distance=(a,b)=>length(sub(a,b));
function transfer(){
 const start=extraction(3.5),enter=unit(sub(start,extraction(3.49)));
 // Lay out the two injection septa backwards from the tangent at S01.
 const end=shift(SR,0,.26),big=.1239,small=.0873;
 const main=arc(end,pi,1.90,-big),preEnd=move(main,dir(pi-big),.52),pre=arc(preEnd,pi-big,1.47,-small);
 const nodes=[start,move(start,enter,4.15),[-17.66,0,-23.06],[-12.69,0,-28.31],move(pre,dir(pi-big-small),1.94),pre];
 let C=0;
 const samples=[{s:0,p:start}],bends=[],quads=[];
 function push(p){C+=distance(p,samples.at(-1).p);samples.push({p,s:C});}
 for(let i=1;i<=4;i++){
  const p=nodes[i],a=move(p,unit(sub(nodes[i-1],p)),.75),b=move(p,unit(sub(nodes[i+1],p)),.75);
  push(a);const u=C;
  for(let j=1;j<=64;j++){const t=j/64;push(mix(mix(a,p,t),mix(p,b,t),t));}
  bends.push(mg('BA-3',(u+C)/2,C-u));
 }
 push(pre);const sep=C;
 for(let j=1;j<=60;j++)push(arc(pre,-big-small,1.47*j/60,small*j/60));
 push(main);const sei=C;
 for(let j=1;j<=80;j++)push(arc(main,-big,1.90*j/80,big*j/80));
 samples.at(-1).p=end;
 for(const [i,n] of [2,3,2,2,3].entries()){
  const a=i?bends[i-1].s+.75:0,b=i<4?bends[i].s-.75:sep;
  for(let j=0;j<n;j++)quads.push(mg('Q',lerp(a,b,(j+.65)/(n+.3)),.25));
 }
 const at=m=>{
  if(m<=0)return move(start,enter,m);
  if(m>=C)return move(end,SR.dir(0),m-C);
  let lo=0,hi=samples.length-1;
  while(lo+1<hi){const k=lo+hi>>1;if(samples[k].s<=m)lo=k;else hi=k;}
  const a=samples[lo],b=samples[hi];
  return mix(a.p,b.p,(m-a.s)/(b.s-a.s));
 };
 const tangent=m=>m>=C?SR.dir(0):m<=0?enter:unit(sub(at(m+.016),at(m-.016)));
 return {C,at,dir:tangent,bends,quads,sep,sei,match:bends[2].s+1.1,stop:sei-.14};
}
export const BTS=transfer();
// A smooth envelope for the observed response between the four kickers.
// Orbit displacements are shown enlarged, never read as surveyed positions.
export function srOffset(s){
 const u=Math.abs(s-SR.C*Math.round(s/SR.C));
 const rise=clamp((cell+1.91-u)/3.82);
 return rise*(.052+.096*(1-smooth(u/6)));
}
export const achromat=u=>.155*Math.sin(pi*fraction(u,4.08,cell-4.08))**2;
export const syncPhase=pi-Math.asin(.932/2);
export function rfCycle(f){
 const phase=lerp(0,syncPhase,f),gain=2*Math.sin(phase);
 return {phase:phase/rad,gain,power:.932*200};
}
export const ramp=t=>{
 const energy=lerp(103,3030,smooth(t));
 return {energy,ms:t*450,voltage:lerp(.12,1.2,smooth(t)),bd:1.2529*energy/3000,bf:.4436*energy/3000,
  turns:Math.round(t*450e6/434.3),size:Math.sqrt(103/energy)};
};
export const orbitSize=t=>.19+.81*Math.exp(-t/2.7);
// Illustrative 300/360 fill. A single 150 ns train replenishes 75 of
// the occupied slots. Fractional animation time is not accelerator time.
export const refill={period:720.467,occupied:300,h:360,start:75,n:75,dI:.5,entry:.72,clear:.91,lead:.50};
const bucket=SR.C/refill.h;
export function injectionClock(t){
 const {start,n,entry,clear,lead,h,period,dI}=refill;
 const approach=(BTS.C+5.36)/bucket;
 const slot=t<lead?lerp(-2*h-start,-approach,t/lead):
            t<entry?lerp(-approach,0,(t-lead)/(entry-lead)):
            t<clear?n*(t-entry)/(clear-entry):lerp(n,h-start,(t-clear)/(1-clear));
 const caught=clamp(Math.ceil(slot-1e-10),0,n),charge=caught*period*dI/n;
 return {slot,caught,charge,u:(slot+2*h+start)*bucket,
  current:200.5-.5*fraction(t,0,entry)+dI*caught/n,
  ns:clamp(slot,0,n)*period/h,visibility:smooth(fraction(t,lead,lead+.025))*(1-smooth(fraction(t,.948,1)))};
}
export function incoming(clock,j){
 const x=(clock.slot-j)*bucket;
 if(x<-BTS.C)return extraction(3.5+x+BTS.C);
 if(x<0)return BTS.at(BTS.C+x);
 return shift(SR,x,.26*(1-smooth(fraction(x,0,2.13))));
}
export const storedCurrent=t=>injectionClock(t).current;
// Outward is positive in the dispersion graph. inner() points inward.
export const dispersionPath=(s,delta)=>shift(SR,s,-delta*achromat(s-2*cell));
export const focusWave=u=>Math.cos((u-4.1)*pi*14/(quarter-8.2));
export const optics=m=>.045+.084*(1-m/BTS.C)*(.6+.4*Math.cos(m*1.6));
const camera=(d,angle=.68,yaw=.12)=>unit(add(mul(d,yaw),add(mul(inner(d),Math.cos(angle)),[0,Math.sin(angle),0])));
function close(r,u,d,angle=.68,yaw=.12){return {focus:r.at(u),distance:d,direction:camera(r.dir(u),angle,yaw)};}
function wide(r,d){return {focus:add(r.centre,[.014*r.radius,0,.144*r.radius]),distance:d,direction:unit([.05,1,.48])};}
export function ringState(stage,f){
 f=clamp(f);
 const state={stage,f};
 switch(stage){
 case 'combined':{
  const u=lerp(1.8,9.55,f),wave=focusWave(u);
  return {...state,u,beam:BO.at(u),...close(BO,lerp(3.72,8.24,f),4.54,.8),h:.084-.041*wave,v:.084+.041*wave};
 }
 case 'boRF':{
  const x=lerp(-1.22,1.22,f),u=stations.boRF+x;
  const kicks=Array.from({length:5},(_,i)=>smooth(fraction(x,(i-2)*.30-.09,(i-2)*.30+.09))).reduce((a,b)=>a+b,0);
  return {...state,u,x,beam:BO.at(u),kicks,rfSign:Math.cos(pi*x/.30),...close(BO,stations.boRF+x*.24,2.31,.55,.18)};
 }
 case 'ramp':{
  const u=stations.boRF+1.22+f*(5*BO.C+quarter*2-1.22);
  return {...state,u,beam:BO.at(u),...ramp(f),...wide(BO,63)};
 }
 case 'flatTop':{
  const ms=150*Math.expm1(6*f)/Math.expm1(6),size=orbitSize(ms),u=quarter;
  return {...state,u,ms,size,beam:BO.at(u),...close(BO,quarter,1.94,.45,.8)};
 }
 case 'bump':{
  const strength=smooth(fraction(f,.04,.83)),u=origin+lerp(-3.28,1.88,f);
  return {...state,u,strength,mm:14.5*strength,beam:shift(BO,u,-.006*boExcursion(u)*strength),...close(BO,origin-1.20+1.78*f,4.75,1.15,.1)};
 }
 case 'extract':{
  const x=lerp(-2.7,3.5,f),u=origin+x;
  return {...state,x,u,beam:extraction(x),kick:x>=-1.86,mm:boExcursion(Math.min(u,origin+.26),true),...close(BO,origin+lerp(-1.64,2.2,f),3.9,1.08,.15)};
 }
 case 'bts':
 case 'match':{
  const t=stage==='bts',m=t?f*BTS.match:lerp(BTS.match,BTS.stop,f);
  return {...state,m,beam:BTS.at(m),h:optics(m),v:optics(m+1.9),...close(BTS,m,t?6.3:4.22,.88,-.07)};
 }
 case 'srBump':{
  const strength=smooth(fraction(f,.04,.85)),u=lerp(-cell-2,cell+2,f);
  return {...state,u,strength,beam:shift(SR,u,srOffset(u)*strength),...close(SR,0,39.8,1.20,-.06),focus:shift(SR,0,2.08)};
 }
 case 'inject':{
  const m=lerp(BTS.stop,BTS.C+2.13,f),u=m-BTS.C,strength=1-smooth(fraction(f,.56,1)),dx=.112;
  const off=srOffset(0)*strength;
  return {...state,m,u,strength,dx,beam:u<0?BTS.at(m):shift(SR,u,off+dx),...close(SR,.51*u,3.16,1.18,.05)};
 }
 case 'damp':{
  const angle=f*tau*6,residual=Math.exp(-5.8*f),x=residual*Math.cos(angle),xp=-residual*Math.sin(angle);
  return {...state,x,xp,residual,beam:shift(SR,1.82,.112*x),...close(SR,1.82,1.81,.51,.68)};
 }
 case 'topUp':{
  const shot=injectionClock(f);
  return {...state,...shot,shot,beam:SR.at(shot.u),...wide(SR,99)};
 }
 case 'stored':{
  const u=SR.C*2*f+cell*2*f;
  return {...state,u,beam:SR.at(u),...wide(SR,99),period:720.467,slots:360,filled:300};
 }
 case 'achromat':{
  const h=cell*f+1.42*Math.sin(tau*f),u=2*cell+h;
  return {...state,u,h,dispersion:achromat(h),beam:SR.at(u),...close(SR,2*cell+lerp(2.8,cell-2.8,h/cell),6.7,.99,-.08)};
 }
 case 'rf':{
  const u=lerp(5*cell-1.97,6*cell+1.97,f);
  return {...state,u,beam:SR.at(u),...rfCycle(f),...close(SR,u,3.54+.98*Math.sin(pi*f)**2,.6,.13)};
 }
 default:return null;
 }
}
