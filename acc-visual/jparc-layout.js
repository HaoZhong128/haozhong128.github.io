import {TAU,DEG,wrap,clamp,RCS_C,MR_C} from './jparc-physics.js';
export const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k);
export const unit=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,f)=>add(a,mul(sub(b,a),f));
export const sample=(fn,n=64)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export const direction=a=>[Math.cos(a),0,Math.sin(a)],normal=d=>[-d[2],0,d[0]];
export const basis=(center,x)=>({center,x,y:[0,1,0],z:normal(x)});
export const relative=(frame,p)=>add(frame.center,add(add(mul(frame.x,p[0]),mul(frame.y,p[1])),mul(frame.z,p[2])));
const origin=[0,0,0];
export function line(a,b){const d=sub(b,a),v=unit(d);return {kind:'line',length:Math.hypot(...d),point:t=>mix(a,b,clamp(t)),tangent:()=>v};}
function sector(a,h,length,angle){
 const radius=length/angle,o=add(a,mul(normal(direction(h)),radius));
 return {kind:'bend',length,angle,radius:Math.abs(radius),point:t=>sub(o,mul(normal(direction(h+clamp(t)*angle)),radius)),tangent:t=>direction(h+clamp(t)*angle)};
}
export function join(parts){
 const ends=[];let length=0;for(const p of parts){length+=p.length;ends.push(length);}
 function at(t){
  const u=clamp(t)*length;
  let lo=0,hi=ends.length-1;while(lo<hi){const m=(lo+hi)>>1;if(ends[m]<u)lo=m+1;else hi=m;}
  const p=parts[lo];return [p,clamp(1+(u-ends[lo])/p.length)];
 }
 return {length,parts,point(t){const [p,u]=at(t);return p.point(u);},tangent(t){const [p,u]=at(t);return p.tangent(u);}};
}
// Transfer recipes are in metres, with signed plan deflections in degrees.
// Local drift lengths and inflection points are schematic, not survey data.
function trace(a,h,steps){
 const paths=[];
 for(const [length,angle=0,tag] of steps){
  const p=angle?sector(a,h,length,angle*DEG):line(a,add(a,mul(direction(h),length)));
  p.tag=tag;paths.push(p);a=p.point(1);h+=angle*DEG;
 }
 return join(paths);
}
function endingAt(end,h,recipe){const local=trace(origin,h,recipe);return trace(sub(end,local.point(1)),h,recipe);}
function synchrotron(mr,center){
 const C=mr?MR_C:RCS_C,straightLength=mr?116.1:44.6,arcLength=C/3-straightLength;
 const mods=mr?8:2,cellLength=arcLength/mods/6,dipoleLength=mr?5.85:2.9;
 const heading=mr?60*DEG:-90*DEG,angle=(mr?-1:1)*TAU/(12*mods);
 const half=(cellLength-dipoleLength)/2;
 function build(start){
  let p=start,h=heading;
  const parts=[],straights=[],bends=[],quads=[],sexts=[];
  const place=q=>{p=q.point(1);parts.push(q);return q;};
  const drift=n=>place(line(p,add(p,mul(direction(h),n))));
  for(let turn=0;turn<3;turn++){
   const s=drift(straightLength);straights.push(s);
   const count=mr?24:8;
   for(let j=0;j<count;j++)quads.push({p:s.point((j+.5)/count),d:s.tangent(0),straight:turn});
   for(let i=0;i<mods;i++)for(let cell=0;cell<6;cell++){
    // The central cell of each 3-FODO / 3-DOFO block has no dipoles.
    const empty=cell===2||cell===3;
    const front=drift(empty?cellLength:half);
    quads.push({p:front.point(.47/front.length),d:front.tangent(0)});
    if(cell%2===0)sexts.push({p:front.point((mr?1.05:1.28)/front.length),d:front.tangent(0)});
    if(empty)continue;
    const b=place(sector(p,h,dipoleLength,angle));bends.push(b);h+=angle;drift(half);
   }
  }
  return {...join(parts),straights,bends,quads,sexts};
 }
 const first=build(origin),mean=mul(first.straights.map(s=>s.point(.5)).reduce(add),1/3);
 const ring=build(sub(center,mean)),turn=(i,t=.5)=>i/3+t*straightLength/C;
 return {...ring,center,turn,at:t=>ring.point(wrap(t)),dir:t=>ring.tangent(wrap(t))};
}
export const MR=synchrotron(true,origin);
export const mrIn=MR.turn(0,.21),sxTurn=MR.turn(1,.208),fxTurn=MR.turn(2,.693);
// Longitudinal positions in the schematic injection straight. Both the
// hardware and the pulse animation use these same local coordinates.
export const injectionKickers=Array.from({length:4},(_,i)=>.25+i/24);
export const kDistances=injectionKickers.map(u=>(MR.turn(0,u)-mrIn)*MR.length);
export const kickerExit=kDistances.at(-1)+2.25;
// 3-50BT originates at the pulsed switch in the shared RCS extraction line.
// Construct upstream from A, so the final septum is exactly tangent.
export const transfer=endingAt(MR.at(mrIn),25*DEG,[
 [8,5,'switch'],[3],[4,15,'B15U'],[5],[4,15,'B15D'],[166.6],[5,-15,'BFIN'],[21],[11,15,'injection septa']
]);
export const common=endingAt(transfer.point(0),30*DEG,[[2],[9,-5,'RCS septa'],[5]]);
const initial=synchrotron(false,origin);
export const rcsOut=initial.turn(1,.36),foilTurn=initial.turn(0,.27);
export const RCS=synchrotron(false,sub(common.point(0),initial.at(rcsOut)));
// ACS to RCS. IBIC 2016 TUPG21 gives section lengths and six bends in the arc.
export const l3bt=endingAt(RCS.at(foilTurn),0,[[33],...Array.from({length:6},()=>[44.9/6,-15,'bend']),[59.1],[9,13,'match'],[34.5],[9,-13,'match'],[1]]);
export const linac=line(sub(l3bt.point(0),[250,0,0]),l3bt.point(0)),linacFrame=basis(linac.point(0),linac.tangent(0));
export const foilFrame=basis(RCS.at(foilTurn),RCS.dir(foilTurn));
// 3NBT crosses the MR independently. Elevation is schematic.
const diverge=trace(common.point(1),25*DEG,[[17],[5,5],[114],[36,-30],[124]]);
const separated=path=>{
 const offset=t=>[0,2.4*(1-Math.cos(Math.PI*clamp((t*path.length-17)/58))),0];
 return {...path,point:t=>add(path.point(t),offset(t)),tangent:t=>unit(add(path.tangent(t),[0,2.4*Math.PI*Math.sin(Math.PI*clamp((t*path.length-17)/58))/58,0]))};
};
export const mlf=separated(diverge);
// C includes both a kicker-driven internal transfer and a distinct abort line.
export const fx=trace(MR.at(fxTurn),Math.PI,[[10,-3,'FX septa'],[14,-4],[20],[117,-82,'arc'],[61],[5,-1],[120]]);
export const abort=trace(MR.at(MR.turn(2,.76)),Math.PI,[[12,3],[56]]);
export const injDump=trace(MR.at(MR.turn(0,.795)),60*DEG,[[8,-15],[29]]);
export const extracted=trace(MR.at(sxTurn),-60*DEG,[
 [6,.75,'ESS1'],[6,.75,'ESS2'],[12],[12],[5,1.3,'SMS1'],[6],[5,1.8,'SMS2'],[6],[6,2.4,'SMS3'],[118]
]);
export const T1=extracted.point(1),hadronFrame=basis(T1,extracted.tangent(1));
export const frames={rcs:basis(RCS.center,[1,0,0]),mr:basis(MR.center,[1,0,0]),foil:foilFrame,linac:linacFrame,t1:hadronFrame};
