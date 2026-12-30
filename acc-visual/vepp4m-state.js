import {converterEvent,driveMeV,foilEntry} from './vepp5-shower.js';
import * as L from './vepp4m-layout.js';
import {TAU,clamp,smooth,lerp,fraction,chapter,beamRamp,damped,rfDrive,rfWindow,separation,scanState} from './vepp4m-physics.js';
const {mainRing:M,V3:B,DR:D,injector:{electron:E,positron:P},branches,add,mul,wrap}=L;
const e='electron',p='positron',turns=3+wrap(L.v3Out-L.v3In-.031);
const front=L.join([L.driver,L.turnaround]);
const storeStart=chapter.conversion.start,span=chapter.separation.start-storeStart;
function packet(species,route,u,width=.019,length=.11){
 return {species,p:route.point(clamp(u)),d:route.tangent(clamp(u)),width,length};
}
function orbit(species,ring,t,sign,name,width=.075,length=.38){
 return {species,p:ring.at(t),d:mul(ring.dir(t),sign),width,length,ring:name,t:wrap(t)};
}
function main(species,s,closed=0,width=.048,length=.29){
 const sign=species===e?1:-1;
 return {species,p:add(M.at(s),[0,separation(s,sign,closed),0]),d:mul(M.dir(s),sign),width,length,ring:'main',s};
}
function dr(species,q,f){
 const t=q.drTurn+q.drSign*(3+wrap(q.drSign*(q.exitTurn-q.drTurn)))*f;
 return orbit(species,D,t,q.drSign,'dr',.113*Math.exp(-2.2*f),.31-.14*f);
}
function stored(local){return main(e,L.injectionS+M.length*6*local/span,0,.18,1);}
export function transportState(stage,local=0){
 const f=clamp(local/(chapter[stage]?.duration??1)),now=local+(chapter[stage]?.start??0);
 const s={stage,progress:f,beams:[],photons:[],debris:[],energy:0,targetHeight:now<storeStart?.31:0,focus:M.center};
 const put=b=>{s.beams.push(b);s.focus=b.p;return b;};
 const together=(q,close=0,width=.56,length=3.1)=>{
  s.beams.push(main(e,q,close,width,length),main(p,-q,close,width,length));
 };
 if(['conversion','capture','p-transfer','p-injection'].includes(stage))s.beams.push(stored(now-storeStart));
 if(stage==='overview'){s.targetHeight=0;together((.12+local*.069)*M.length,1,1.08,4.7);s.focus=[0,-2,49];}
 else if(stage==='gun'){
  const u=.104*f**1.55;put(packet(e,L.driver,u,.046-.029*f,.13));s.energy=.18*f;
 }else if(stage==='bypass'){
  const start=.104*L.driver.length/front.length;
  if(f<.48){
   const u=lerp(start,1,f/.48);put(packet(e,front,u));s.energy=lerp(.18,driveMeV,clamp((u-start)/(L.driver.length/front.length-start)));
  }else if(f<.68){
   const u=fraction(f,.48,.68);put(packet(e,L.converter,u,.011,.061));s.energy=driveMeV;
  }else{const u=fraction(f,.68,1);put(packet(e,L.secondary,u));s.energy=lerp(driveMeV,430,u);}
 }else if(stage==='damping'){
  s.energy=430;const u=fraction(f,.27,1);s.damping=damped(u);
  if(f<.27)put(packet(e,E.drIn,f/.27,lerp(.019,.113,f/.27),lerp(.11,.31,f/.27)));else put(dr(e,E,u));
 }else if(stage==='k500'){
  s.energy=430;
  if(f<.17)put(packet(e,E.drOut,f/.17,.065,.37));
  else put(packet(e,L.k500,lerp(0,.935,fraction(f,.17,1)),.142,.72));
 }else if(stage==='v3-injection'){
  s.energy=430;s.kick=1-smooth(Math.abs(f-.73)/.23);
  if(f<.73)put(packet(e,L.k500,lerp(.935,1,f/.73),.035,.16));
  else put(orbit(e,B,L.v3In+.031*fraction(f,.73,1),1,'v3',.035,.16));
 }else if(stage==='v3-ramp'){
  s.ramp=beamRamp('v3',f);s.energy=s.ramp.mev;s.phase=1-smooth(f/.39);
  put(orbit(e,B,L.v3In+.031+turns*f,1,'v3',.113,.54+.8*s.phase));
 }else if(stage==='pulse-line'){
  s.energy=1900;s.kick=1-smooth(f/.18);
  put(packet(e,L.pulse,f,.10,.55));
 }else if(stage==='e-injection'||stage==='p-injection'){
  s.energy=1900;const species=stage==='e-injection'?e:p;
  s.kick=smooth((f-.72)/.22);
  put(packet(species,branches[species],f,.048,.29));
 }else if(stage==='conversion'){
  s.targetHeight=.31*(1-smooth(f/.23));
  const a=s.shower=converterEvent(L.converter,f,.42,.58,.84);
  if(f<.28){put(packet(e,front,f/.28));s.energy=driveMeV*clamp(f/.28*front.length/L.driver.length);}
  else if(a.incoming){put(packet(e,L.converter,foilEntry*fraction(f,.28,.42),.011,.052));s.energy=driveMeV;}
  else{s.focus=L.target;s.energy=null;}
  s.photons=a.photons;s.debris=a.lost;
  if(a.formed)put(packet(p,L.converter,a.fraction,.005+.014*a.b+.019*Math.sin(Math.PI*a.b),.005+.105*a.b));
 }else if(stage==='capture'){
  if(f<.11)put(packet(p,L.converter,lerp(.84,1,f/.11)));
  else if(f<.7){const u=fraction(f,.11,.7);put(packet(p,L.secondary,u,.023));s.energy=430*u;}
  else{put(packet(p,P.drIn,fraction(f,.7,1),lerp(.023,.113,fraction(f,.7,1)),lerp(.11,.31,fraction(f,.7,1))));s.energy=430;}
 }else if(stage==='p-transfer'){
  s.energy=430;
  if(f<.17)put(dr(p,P,f/.17));
  else if(f<.24)put(packet(p,P.drOut,fraction(f,.17,.24),.135,.49));
  else if(f<.57)put(packet(p,L.k500,fraction(f,.24,.57),.47,1.58));
  else if(f<.81){
   const u=fraction(f,.57,.81);s.energy=beamRamp('v3',u).mev;
   put(orbit(p,B,L.v3In+(1+wrap(L.v3Out-L.v3In))*u,1,'v3',.236,.86));
  }else{s.energy=1900;put(packet(p,L.pulse,fraction(f,.81,1),.25,.84));}
 }else if(stage==='separation'){
  const q=f<.255?lerp(L.injectionS,M.half-3.1,smooth(f/.255)):
   f<.525?M.half+6.2*(f-.39)/.27:f<.73?lerp(M.half+3.1,M.length-3.1,smooth((f-.525)/.205)):
   f<.98?M.length+6.2*(f-.855)/.25:lerp(M.length+3.1,M.length+7.6,smooth((f-.98)/.02));
  s.closeIP=smooth((f-.16)/.14)*(1-smooth((f-.48)/.12));
  s.closeTech=smooth((f-.67)/.13)*(1-smooth((f-.929)/.071));
  const size=1-s.closeIP-s.closeTech;
  s.energy=1900;together(q,0,.029+.59*size,.161+2.64*size);s.focus=M.at(q);
  s.encounter=q<M.length*.75?'ip':'technical';s.delta=2*separation(q,1);
 }else if(stage==='rf'){
  const window=rfWindow(f);s.field=rfDrive(window);s.energy=1900;
  put(main(window.sign>0?e:p,window.s,0,.035,.194));
 }else if(stage==='ramp'||stage==='polarization'){
  const ramp=stage==='ramp';s.ramp=beamRamp('main',ramp?f:1);s.energy=s.ramp.mev;
  const h=s.detail=ramp?0:smooth((f-.25)/.29);
  const a=f<.30?lerp(12,M.half+17,smooth(f/.30)):M.half+17+13*(f-.30);
  together(ramp?12+M.length*3*f:a,0,lerp(.96,.08,h),lerp(3.9,.45,h));s.focus=M.center;
 }else if(stage==='merge'){
  const q=M.half-3.78*(1-f),closed=smooth(f/.58);
  together(q,closed,.033,.195);s.focus=M.ip;s.energy=4730.201;s.delta=2*separation(q,1,closed);
 }else if(stage==='scan'||stage==='mass'){
  s.scan=scanState(stage,f);s.energy=s.scan.row.E;s.focus=M.ip;
  const u=stage==='scan'?s.scan.turn:f*3;
  if(stage==='mass')together(M.half+M.length*u,1,.96,3.9);
  else together(M.half-3.35+6.70*(u===7?1:wrap(u)),1,.067,.41);
 }
 return s;
}
