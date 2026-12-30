import {clamp,mix,wedgeState,ionKinematics} from './frib-physics.js';
export const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n);};
export const lerp=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f));
export const sample=(fn,n=100)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const radians=d=>d*Math.PI/180;
// Piecewise straight/sector geometry has continuous position and tangent at every join.
export function makePath(start,direction,ops){let p=start.slice(),T=norm(direction),length=0;const segments=[];for(const op of ops){const origin=p.slice(),tangent=T.slice(),s0=length,N=op.axis?cross(op.axis,T):null,angle=op.angle? radians(op.angle):0,L=angle?op.radius*Math.abs(angle):op.length,sign=Math.sign(angle);const point=u=>angle?add(add(origin,tangent,op.radius*sign*Math.sin(angle*u)),N,op.radius*sign*(1-Math.cos(angle*u))):add(origin,tangent,L*u),dir=u=>angle?add(tangent.map(v=>v*Math.cos(angle*u)),N,Math.sin(angle*u)):tangent.slice();segments.push({...op,angle,length:L,s0,s1:s0+L,point,tangent:dir});p=point(1);T=dir(1);length+=L;}
 const at=u=>{const s=clamp(u)*length,seg=segments.find(a=>s<=a.s1)||segments.at(-1);return {seg,u:clamp((s-seg.s0)/seg.length)};};return {length,segments,point(u){const a=at(u);return a.seg.point(a.u);},tangent(u){const a=at(u);return a.seg.tangent(a.u);}};}
const drift=length=>({length}),bend=(angle,radius,axis,id)=>({angle,radius,axis,id}),Y=[0,1,0],NEG_Y=[0,-1,0];
const front=makePath([96,10,-12],[-1,0,0],[drift(6),bend(90,4,Y,'analyzer1'),drift(4),bend(-90,4,Y,'analyzer2'),drift(4),bend(90,2,[0,0,1],'drop1'),drift(6),bend(-90,2,[0,0,1],'drop2')]);
const next=(prev,ops)=>makePath(prev.point(1),prev.tangent(1),ops);
const rfq=next(front,[drift(12)]),qwr=next(rfq,[drift(116)]),stripper=next(qwr,[drift(12)]);
const foldOps=(span,prefix)=>{const r=(span-1.2*(1+Math.SQRT2))/2;return Array.from({length:4},(_,i)=>[bend(45,r,Y,prefix+(i+1)),...(i<3?[drift(1.2)]:[])]).flat();};
const charge=next(stripper,foldOps(16,'FS1D')),hwr=next(charge,[drift(138)]),fold=next(hwr,foldOps(32,'FS2D')),linac=next(fold,[drift(127)]);
const delivery=next(linac,[drift(7),...Array.from({length:4},(_,i)=>[bend(17.5,12,NEG_Y,'BDSD'+(i+1)),...(i<3?[drift(2)]:[])]).flat(),drift(12)]);
export const TARGET=delivery.point(1),BEAM_DIRECTION=delivery.tangent(1),SIDE=norm(cross(BEAM_DIRECTION,[0,1,0]));
const climb=(12-10*(1-Math.cos(radians(50))))/Math.sin(radians(50));
const preseparator=next(delivery,[drift(5),bend(-30,5,SIDE,'SCD1'),drift(2),bend(30,5,SIDE,'SCD2'),drift(3),bend(50,5,SIDE,'SCD3'),drift(climb),bend(-50,5,SIDE,'SCD4'),drift(3)]);
const separator=next(preseparator,[drift(4),bend(30,7,NEG_Y,'D5'),drift(7),bend(30,7,NEG_Y,'D6'),drift(8),bend(30,7,NEG_Y,'D7'),drift(7),bend(30,7,NEG_Y,'D8'),drift(4)]);
const experiment=next(separator,[drift(17)]);
export const PATHS={selection:front,rfq,qwr,stripper,charge,hwr,fold,linac,delivery,preseparator,separator,experiment};
export const CHAIN=['selection','rfq','qwr','stripper','charge','hwr','fold','linac','delivery','preseparator','separator','experiment'];
export const SOURCE=front.point(0),STRIPPER=stripper.point(.5),CSS_S=charge.segments[0].s1+.6,ARIS_WEDGE=preseparator.segments[3].s1+1.5;
export const DB2=separator.segments[1].s1+3.5,DB3=separator.segments[3].s1+4,DB4=separator.segments[5].s1+3.5;
export const DETECTOR=experiment.point(1),DET_T=experiment.tangent(1),DET_N=norm(cross(DET_T,[0,1,0]));
export const detectorPoint=(x,y=0,z=0)=>add(add(add(DETECTOR,DET_T,x),[0,1,0],y),DET_N,z);
export function rfqState(t){const s=.7+9*clamp(t/18),progress=clamp((s-.7)/(8-.7));return {s,progress,energyMeVu:mix(.012,.5,progress)};}
// First HPGe clover's struck crystal, shared by the camera and detector animation.
export function gammaCrystalPoint(x=-.15){const a=-65*Math.PI/180,X=norm([Math.sin(a),-.18,-Math.cos(a)]),Z=norm(cross(X,[0,1,0])),Y=norm(cross(Z,X)),p=add(add(X.map(v=>v*(2.8+x)),Y,.23),Z,.23);return detectorPoint(...p);}
const primaryStart=preseparator.segments[1].point(0);
export const DUMP_PATH=makePath(primaryStart,BEAM_DIRECTION,[bend(-37.5,4,SIDE,'primary'),drift(3)]),DUMP=DUMP_PATH.point(1);
export const CRYOMODULES=[],CAVITIES=[];
function module(stage,s,count,type,beta,solenoids,length){const id=CRYOMODULES.length,g={id,stage,s,count,type,beta,solenoids,length,position:PATHS[stage].point(s/PATHS[stage].length)};CRYOMODULES.push(g);for(let i=0;i<count;i++){const cs=s+(i-(count-1)/2)*(length-.75)/count;CAVITIES.push({module:id,stage,s:cs,type,beta,frequencyMHz:type==='qwr'?80.5:322,position:PATHS[stage].point(cs/PATHS[stage].length)});}}
for(let i=0;i<3;i++)module('qwr',3+i*6,4,'qwr',.041,2,4.8);
for(let i=0;i<11;i++)module('qwr',22+i*7.2,8,'qwr',.085,3,6.4);
module('qwr',105,4,'qwr',.085,0,4.8);
for(let i=0;i<24;i++)module('hwr',3.2+i*5.65,i<12?6:8,'hwr',i<12?.29:.53,1,4.85);
module('linac',3.2,4,'hwr',.53,0,4.8);for(let i=0;i<6;i++)module('linac',11+i*7.2,8,'hwr',.53,1,6.4);
export function acceleratingState(stage,u){const path=PATHS[stage],s=clamp(u)*path.length,cs=CAVITIES.filter(c=>c.stage===stage),ends={qwr:[.5,20],hwr:[19.8,160],linac:[160,240]}[stage];let gains=0;for(const c of cs)for(const offset of [-.12,.12])gains+=clamp((s-(c.s+offset)+.035)/.07);const energyMeVu=mix(...ends,gains/(cs.length*2));return {...ionKinematics(energyMeVu,48,stage==='qwr'?10:20),s,position:path.point(u),direction:path.tangent(u),fraction:clamp(u),cavity:cs.reduce((a,b)=>Math.abs(a.s-s)<Math.abs(b.s-s)?a:b)};}
export function chargePoint(q,u){const s=clamp(u)*charge.length;if(q===18&&s>CSS_S)return null;const ramp=s<CSS_S?Math.sin(Math.PI/2*s/CSS_S):Math.cos(Math.PI/2*(s-CSS_S)/(charge.length-CSS_S)),offset=({18:-1.7,19:-.5,20:.5})[q]*Math.max(0,ramp),T=charge.tangent(u),N=norm(cross(Y,T));return add(charge.point(u),N,offset);}
export function fragmentPoint(id,u){u=clamp(u);const total=preseparator.length+separator.length,s=u*total;if(s<ARIS_WEDGE)return preseparator.point(s/preseparator.length);const delta=wedgeState(id).delta;
 if(s<=preseparator.length){const f=(s-ARIS_WEDGE)/(preseparator.length-ARIS_WEDGE),p=preseparator.point(s/preseparator.length);return add(p,[0,1,0],70*delta*Math.sin(Math.PI*f));}
 const ps=s-preseparator.length;if(id==='si'&&ps>DB4)return null;const wave=ps<=DB2?Math.sin(Math.PI/2*ps/DB2):ps<=DB3?Math.cos(Math.PI/2*(ps-DB2)/(DB3-DB2)):ps<=DB4?Math.sin(Math.PI/2*(ps-DB3)/(DB4-DB3)):Math.cos(Math.PI/2*(ps-DB4)/(separator.length-DB4)),N=norm(cross(Y,separator.tangent(ps/separator.length)));return add(separator.point(ps/separator.length),N,140*delta*Math.max(0,wave));}
export function packet(p,T,n=36,length=.4,radius=.045){const N=norm(cross(Math.abs(T[1])>.9?[1,0,0]:Y,T)),V=cross(T,N);return Array.from({length:n},(_,i)=>add(add(add(p,T,((i+.5)/n-.5)*length),N,radius*Math.sin(i*2.399)),V,radius*Math.cos(i*2.399)));}
// A two-charge tune uses two real beams, never a particle of charge 19.5+.
// The transverse dispersion and the phase-space displacement are exaggerated.
// Zero displacement and zero derivative at the ends of the achromats.
export function transportChargePoint(stage,q,u){
 if(q!==19&&q!==20)throw RangeError('Post-selector transport uses q = 19 or 20');
 const path=PATHS[stage],f=clamp(u),p=path.point(f),T=path.tangent(f),sign=q===20?1:-1;
 if(stage==='fold'||stage==='delivery'){
  const bends=path.segments.filter(s=>s.angle),a=bends[0],b=bends.at(-1);
  const progress=clamp((f*path.length-a.s0)/(b.s1-a.s0));
  return add(p,cross(a.axis,T),sign*(stage==='fold'?.56:.42)*Math.sin(Math.PI*progress)**2);
 }
 if(stage==='hwr'||stage==='linac')return add(p,T,sign*.064*Math.sin(10*Math.PI*f)*Math.sin(Math.PI*f));
 throw RangeError('Select a post-FS1 linac stage or achromat');
}
export function stripperFrame(time){
 const u=clamp(time/18),point=stripper.point(u),crossed=time>=9;
 return [19,20].map(q=>{
  const center=add(point,[0,1,0],(q===19?1:-1)*.177*Math.sin(Math.PI*u)**4);
  const charge=crossed?q:10,bound=[],released=[];
  for(let i=0;i<10;i++){
   const a=i*2.399+time*2;
   if(i<20-charge)bound.push(add(center,[.12*Math.cos(a),.12*Math.sin(a),.11*Math.sin(a+i)]));
   else if(time<15){
    const f=clamp((time-9)/6),r=.11+.9*f;
    released.push(add(STRIPPER,[-f*.5,r*Math.sin(i*2.399+q),r*Math.cos(i*2.399+q)]));
   }
  }
  return {center,charge,bound,released};
 });
}
export function arisPath(stage,t){
 const W=ARIS_WEDGE,limit=preseparator.length;
 if(stage==='preseparator')return mix(4,W-4,clamp(t/22));
 if(stage==='wedge')return t<5?mix(W-4,W,clamp(t/5)):mix(W,limit,clamp((t-5)/15));
 return limit+separator.length*clamp(t/24);
}
export const dumpProgress=t=>(arisPath('preseparator',t)-5)/4;
