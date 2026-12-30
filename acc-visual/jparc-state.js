import * as L from './jparc-layout.js';
import {TAU,chapter,clamp,smooth,wrap,subtime,lerp,ringState,paintingState,stripState,fillState,debunchState,resonanceState,spillState} from './jparc-physics.js';
import {linacState} from './jparc-linac.js';
import {kotoState} from './jparc-koto.js';
const {RCS:R,MR:M,add,mul,normal}=L;
const bucket=M.length/9,spillSample=debunchState(1).turns;
export const fillEnd=fillState(1).phase;
const shapeMiddle=Math.ceil(fillEnd)+M.turn(0,.646)-L.mrIn;
const shapeStart=shapeMiddle-6/M.length,shapeEnd=shapeMiddle+6/M.length;
const rampEnd=shapeEnd+2+wrap(L.fxTurn-L.mrIn-shapeEnd-.066);
const orbit=(path,turn)=>{
 const r=path==='rcs'?R:M;
 return {path,turn:wrap(turn),p:r.at(turn),d:r.dir(turn),species:'proton'};
};
function flying(path,s,species='proton'){
 const route=L[path],u=s/route.length;
 return {path,p:route.point(u),d:route.tangent(u),species};
}
function pairRoute(dist,branch){
 const parts=[];
 for(let i=0;i<2;i++){
  // The 9:2 circumference ratio is exact before rounding the quoted RCS length.
  const s=dist-i*bucket;
  if(s<0)parts.push(orbit('rcs',L.rcsOut+s/R.length));
  else if(s<L.common.length)parts.push(flying('common',s));
  else if(s<=L.common.length+L[branch].length)parts.push(flying(branch,s-L.common.length));
 }
 return parts;
}
// Small horizontal angles are exaggerated. The approaching orbit is
// distinct at the septum and loses its angular error in four steps.
// This is a local drawing, not a fit to surveyed transfer matrices.
export function incomingOffset(x){
 const shift=L.kDistances.reduce((sum,d)=>sum+Math.max(0,d-x),0)*.004;
 return shift*smooth((x+12)/9);
}
function incoming(x){
 const b=x<0?flying('transfer',L.transfer.length+x):orbit('mr',L.mrIn+x/M.length);
 const side=normal(b.d),dx=incomingOffset(x);
 b.p=add(b.p,mul(side,dx));
 b.d=L.unit(add(b.d,mul(side,(incomingOffset(x+.001)-incomingOffset(x-.001))/.002)));
 return b;
}
function injectionPulse(x){
 // One flat top covers BOTH partner bunches. The gate falls before
 // a stored bunch arrives at this location. Edge durations are schematic.
 return smooth((x+30)/30)*(1-smooth((x-bucket-L.kickerExit)/30));
}
function train(s,phase){
 s.packets=Array.from({length:8},(_,i)=>({...orbit('mr',L.mrIn+phase-i/9),bucket:i}));
 s.gap=orbit('mr',L.mrIn+phase-8/9);
}
export function jparcState(stage,local=0){
 const f=clamp(local/(chapter[stage]?.duration||1)),s={stage,progress:f,focus:[0,0,0],packets:[],electrons:[],coasting:[],flow:[],pulse:0};
 const put=b=>{s.packets.push(b);s.focus=b.p;return b;};
 const coast=(phase,count=spillSample.length,turns=spillSample)=>{
  for(let i=0;i<count;i++)s.coasting.push(M.at(phase+turns[(i*79)%turns.length]));
 };
 if(stage==='overview'){
  train(s,local*.046);s.packets.push(orbit('rcs',local*.095),orbit('rcs',.5+local*.095));s.gap=null;
  s.focus=[-195,0,0];
 }else if(['source','rfq','drift-tubes','acs'].includes(stage)){
  s.linac=linacState(stage,f);s.focus=L.relative(L.linacFrame,[s.linac.x,0,0]);
 }else if(stage==='l3bt'){
  s.wide=smooth((f-.02)/.16)*(1-smooth((f-.63)/.32));
  put(flying('l3bt',f*(L.l3bt.length-.66),'hydrogen'));
 }else if(stage==='stripping'){
  const x=1.32*(f-.5);s.strip=stripState(f);
  if(x<0)put(flying('l3bt',L.l3bt.length+x,'hydrogen'));else put(orbit('rcs',L.foilTurn+x/R.length));
  s.electrons=s.strip.electrons.map(p=>L.relative(L.foilFrame,p));
 }else if(stage==='painting'){
  s.painting=paintingState(f);
  const phase=L.foilTurn+lerp(.66/R.length,3,f);
  for(const a of [phase,phase+.5]){const b=orbit('rcs',a);b.p=add(b.p,mul(normal(b.d),s.painting.bump*.21));s.packets.push(b);}
  s.focus=L.foilFrame.center;
  for(let i=0;i<8;i++){
   const remaining=10*wrap(.3+.018*i-f*12);
   s.flow.push(L.l3bt.point(1-remaining/L.l3bt.length));
  }
 }else if(stage==='rcs-ramp'){
  s.ring=ringState('rcs',f);s.focus=R.center;
  const u=lerp(L.foilTurn,L.rcsOut+3-9/R.length,.78*f+.22*f*f);
  s.packets=[orbit('rcs',u),orbit('rcs',u+.5)];
 }else if(stage==='destination'){
  const mlf=f<.6,u=mlf?f/.6:(f-.6)/.4;
  const dist=lerp(-9,mlf?L.common.length+L.mlf.length+R.length/2:L.common.length,u);
  s.destination=mlf?'mlf':'mr';s.packets=pairRoute(dist,mlf?'mlf':'transfer');
  s.focus=s.packets[0]?.p??L.mlf.point(1);s.pulse=mlf?0:smooth((u-.62)/.3);
 }else if(stage==='transfer'){
  s.packets=pairRoute(L.common.length+(L.transfer.length-35)*f,'transfer');
  s.focus=s.packets[0].p;s.pulse=1;
 }else if(stage==='mr-injection'){
  const x=lerp(-35,L.kickerExit,f);
  s.packets=[incoming(x),incoming(x-bucket)];s.focus=s.packets[0].p;
  s.injection={x,remaining:Math.max(0,L.kDistances.at(-1)-x),offset:incomingOffset(x),kicks:L.kDistances.filter(d=>x>=d).length};
  s.pulse=injectionPulse(x);
 }else if(stage==='four-batches'){
  const fill=fillState(f,L.kickerExit/M.length);s.fill=fill;s.focus=M.center;
  for(const b of fill.stored)s.packets.push({...incoming(b.turn*M.length),bucket:b.bucket});
  for(const b of fill.approaching){
   const x=L.transfer.length+b.turn*M.length;
   if(x>=0)s.packets.push({...incoming(x-L.transfer.length),bucket:b.bucket});
   else if(x>=-L.common.length)s.packets.push({...flying('common',x+L.common.length),bucket:b.bucket});
   else s.packets.push({...orbit('rcs',L.rcsOut+(x+L.common.length)/R.length),bucket:b.bucket});
  }
  s.pulse=Math.max(0,...fill.stored.concat(fill.approaching).filter(b=>b.bucket%2===0).map(b=>injectionPulse(b.turn*M.length)));
 }else if(stage==='kicker-gap'){
  s.focus=M.center;s.ring=ringState('mr',0);train(s,lerp(fillEnd,shapeStart,f));
 }else if(stage==='rf-shaping'){
  train(s,lerp(shapeStart,shapeEnd,f));s.ring=ringState('mr',0);
  s.focus=M.straights[0].point(.646);s.harmonicStrength=smooth(f);
 }else if(stage==='mr-ramp'){
  s.focus=M.center;s.ring=ringState('mr',f);train(s,lerp(shapeEnd,rampEnd,f));
 }else if(stage==='fast-extraction'){
  s.focus=M.at(L.fxTurn);s.ring=ringState('mr',1);
  // New FX example. All eight bunches cross the kicker in less than one turn.
  const start=-.066,head=lerp(start,7/9+L.fx.length/M.length,f);
  s.pulse=smooth((head-start)/.050)*(1-smooth((head-7/9)/.053));
  for(let i=0;i<8;i++){
   const t=head-i/9;
   if(t<0)s.packets.push(orbit('mr',L.fxTurn+t));else if(t*M.length<=L.fx.length+.0001)s.packets.push(flying('fx',t*M.length));
  }
  if(head<0)s.gap=orbit('mr',L.fxTurn+head+1/9);
 }else if(stage==='debunch'){
  s.debunch=debunchState(f);s.focus=M.center;
  const phase=L.mrIn+rampEnd+1.5*f;
  coast(phase,192,s.debunch.turns);
  if(f<.52)s.gap=orbit('mr',phase-8/9);
 }else if(stage==='resonance'){
  s.resonance=resonanceState(f);s.focus=M.center;coast(L.mrIn+rampEnd+1.5+f);
  for(let i=0;i<18;i++){
   const u=wrap(f*3+i/18),t=L.sxTurn-(1-u)*.047;
   s.flow.push(add(M.at(t),mul(normal(M.dir(t)),f*.48*u*u)));
  }
 }else if(stage==='septa'){
  const pos=s.separationM=lerp(-17,68,f);s.focus=pos<0?M.at(L.sxTurn+pos/M.length):L.extracted.point(pos/L.extracted.length);
  for(let i=0;i<95;i++){const u=wrap(i/95+f*1.6);s.coasting.push(M.at(L.sxTurn-.026+.094*u));}
  for(let i=0;i<32;i++){
   const x=pos-i*.37;
   s.flow.push(x<0?add(M.at(L.sxTurn+x/M.length),mul(normal(M.dir(L.sxTurn)),.13*Math.sin(Math.PI*clamp((x+17)/17)))):L.extracted.point(x/L.extracted.length));
  }
 }else if(stage==='spill'){
  s.spill=spillState(f);s.focus=M.straights[1].point(.58);
  coast(f*2,Math.round((1-f)*192));
  const leading=clamp(5*f),trailing=clamp(5*f-4);
  for(let i=0;i<70;i++){
   const u=wrap(i/70+f*4);if(u<=leading&&u>=trailing)s.flow.push(L.extracted.point(u));
  }
 }else if(stage==='a-line'){
  const head=lerp(64,L.extracted.length-.7,f);s.focus=L.extracted.point(head/L.extracted.length);
  for(let i=0;i<56;i++)s.flow.push(L.extracted.point((head-.48*i)/L.extracted.length));
 }else{
  s.koto=kotoState(stage,f);s.focus=L.relative(L.hadronFrame,s.koto.head);
 }
 return s;
}
