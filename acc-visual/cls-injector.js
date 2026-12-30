import {openLine} from './facility-orbits.js';
import {BO} from './cls-track.js';
import {add,sub,mul,unit,clamp,fraction,smooth,lerp} from './cls-time.js';
const rad=Math.PI/180,pi=Math.PI;
const ease=(u,a,b)=>smooth(fraction(u,a,b));
export const sourceTrain={count:30,charge:100,grid:500.04,sband:3000.24};
const spb=.436,pbu=.811,fbu={a:.937,b:1.374,n:14};
const acc=[1.681,9.247,9.247+64*299.792458/sourceTrain.sband].map(a=>({a,b:a+5.26,n:156}));
const solenoids=[.135,...Array.from({length:19},(_,i)=>.222+i*.106)];
const screen=acc[2].b+.684,corrector={a:28.101,b:29.002,n:27};
// Each branch is parametrized by 3-D arc length. The two vertical
// translations are schematic. Their sum and the booster injection angles
// follow the CLS injection reports. Work back from the fixed kicker exit.
const ecs=[[22.35,.58,24*rad],[24.53,1.16,-48*rad],[26.71,.58,24*rad]];
const depth=6.582;
function low(offset){
 const a=38.1+offset,b=a+4.04;
 const bends=[...ecs,[a,.78,pi/4],[b,.78,pi/4]];
 return {...openLine([-51,-depth,-60.8],0,b+.7,bends),bends};
}
const trial=low(0),entry=low(-10.25-trial.at(trial.C)[0]);
function high(offset){
 const a=8.674+offset,b=a+4.8;
 const bends=[[.367,.24,.642*rad],[3.9,.52,10.358*rad],[a,.735,42.5*rad],[b,.735,42.5*rad]];
 return {...openLine(BO.at(2.12),174*rad,b+.63,bends),bends};
}
const stub=high(0),exit=high((stub.at(stub.C)[0]+10.25)/Math.cos(5*rad));
const z0=entry.at(entry.C)[2],z1=exit.at(exit.C)[2],tilt=36.5*rad,arc=.69;
const climb=(depth/2-2*arc*(1-Math.cos(tilt))/tilt)/Math.sin(tilt);
const first=-24.24-z0,second=first+2*arc+climb+.64;
const slopes=[first,second].flatMap(a=>[[a+arc/2,arc,tilt],[a+1.5*arc+climb,arc,-tilt]]);
const length=z1-z0+2*(2*arc*(1-Math.sin(tilt)/tilt)+climb*(1-Math.cos(tilt)));
const lift=openLine([z0,0,-depth],0,length,slopes);
const top=entry.C+lift.C,C=top+exit.C;
const rise=slopes.map(([s,l,w])=>[s+entry.C,l,w]);
const upper=exit.bends.map(([s,l,w])=>[C-s,l,-w]).reverse();
const bends=[...entry.bends,...rise,...upper];
const station=s=>s<=entry.C?entry.at(s):s>=top?exit.at(C-s):[-10.25,lift.at(s-entry.C)[2],lift.at(s-entry.C)[0]];
const tangent=s=>s<=entry.C?entry.dir(s):s>=top?mul(exit.dir(C-s),-1):[0,lift.dir(s-entry.C)[2],lift.dir(s-entry.C)[0]];
export const injectorLine={at:station,dir:tangent,C};
const septum=C-3.9,kicker=C-.367;
export const geometry={spb,pbu,fbu,acc,corrector,solenoids,screen,ecs,bends,rise,upper,septum,kicker,entryEnd:entry.C,top,depth};
export const offsetAt=s=>{
 const v=sub(station(s),BO.at(s-C+2.12)),d=BO.dir(0);
 return v[0]*d[2]-v[2]*d[0];
};
// Scaled time of flight and transversely enlarged dispersion. Higher
// momentum travels a shorter path through the three-bend chicane.
const dispersion=s=>ease(s,22.06,24.53)*(1-ease(s,24.53,27));
const shear=s=>ease(s,22.06,27);
const rotate=s=>ease(s,corrector.a,corrector.b);
export function ecsRay(s,u){
 const d=tangent(s);return add(station(s),mul([d[2],0,-d[0]],.078*u*dispersion(s)));
}
// Two independent unit-rms variables. Linearized zero-crossing RF slope
// reduces an illustrative 0.8% spread to the reported 0.15% rms.
const jitter=20*Math.sqrt(.15**2-.08**2)/.72;
export function phaseSpace(s,u,v){
 const t=jitter*v-20*shear(s)*u;
 return {t,delta:.8*u+.036*rotate(s)*t};
}
export const kickAt=ns=>1-ease(ns,6,186);
export const widthAt=s=>200-185*ease(s,spb,pbu)-5*ease(s,fbu.a,fbu.b);
// Resolve the centre and both halves of the same 2σ packet on the gun
// and SPB views. The initial length grows continuously with speed. Its
// derivative stays below one, so the tail never travels back to the grid.
const beta90=Math.sqrt(1-(511/601)**2);
export const packetHalf=s=>2*.000299792458*beta90*widthAt(s)*ease(s,0,.11);
// Bucket windows are illustrative timing references. One selected
// pulse stays in the highlighted S-band slot, five slots stay empty.
export const fbuSlots=s=>Array.from({length:6},(_,i)=>s+(i-2)*299.792458/sourceTrain.sband);
export const gunCurrent=t=>Math.exp(-.5*((t-1)/.2)**2);
export const drive=(cell,passage)=>Math.cos(2*pi/3*(passage-cell));
const progress=(s,v)=>fraction(s,v.a,v.b);
// Illustrative RF partition. Only the 152 MeV linac output is an
// operating result. FBU's 4 MeV is nominal.
export const energyAt=s=>.09*ease(s,.008,.088)+3.91*progress(s,fbu)+
  acc.reduce((sum,v,j)=>sum+[38,55,55][j]*progress(s,v),0);
export const phaseAt=t=>t<3.3?0:90+90*fraction(t,3.3,3.8)**2;
// One-mode complex envelope, with the two identical resonators combined
// at the hybrid. Illustrative coupling beta=4 and loaded field time 1.45 µs.
const step=.001,envelope=[[0,0]];
for(let i=0;i<4500;i++){
 const p=phaseAt(i*step)*rad,c=Math.exp(-step/1.45),[x,y]=envelope[i];
 envelope.push([x*c+1.6*(1-c)*Math.cos(p),y*c+1.6*(1-c)*Math.sin(p)]);
}
export function sled(t){
 const phase=phaseAt(t),i=clamp(Math.round(t/step),0,4500);
 const [x,y]=envelope[i],p=phase*rad,dx=x-Math.cos(p),dy=y-Math.sin(p);
 return {phase,power:dx*dx+dy*dy,stored:(x*x+y*y)/2.56,drivePhase:p,outputPhase:Math.atan2(dy,dx)};
}
const land=C-5.49;
const bounds={gun:[0,.27],spb:[.27,.885],fbu:[.885,1.58],acc1:[1.58,7.241],sled:[7.241,7.241],
 linac:[7.241,acc[2].b],diagnose:[acc[2].b,22.025],ecs:[22.025,27.43],rotate:[27.43,30.26],rise:[30.26,land],capture:[land,C]};
// Monotonic interpolation with continuous velocity at each time anchor.
function slide(f,a,b,...p){
 const k=[[0,a],...p,[1,b]],i=Math.max(1,k.findIndex(([x])=>x>=f)),j=i-1;
 const v=m=>(k[m+1][1]-k[m][1])/(k[m+1][0]-k[m][0]);
 const slope=m=>m>0&&m<k.length-1&&v(m)*v(m-1)>0?2*v(m)*v(m-1)/(v(m)+v(m-1)):0;
 const w=k[i][0]-k[j][0],x=fraction(f,k[j][0],k[i][0]);
 return lerp(k[j][1],k[i][1],smooth(x))+w*x*(1-x)*((1-x)*slope(j)-x*slope(i));
}
export const split=(acc[1].a+acc[2].a)/2;
const side=(yaw,height)=>unit([-Math.sin(yaw),height,Math.cos(yaw)]);
export function injectorState(stage,f){
 const [a,b]=bounds[stage];
 let s=lerp(a,b,smooth(f)),distance=.57,at=s,direction=side(.08,.53),section=null,screenIn=0;
 const clock=slide(f,0,4.5,[.45,3.3],[.7,3.8]),input=sled(clock);
 const gateTime=clamp((f-.245)/.52+.5)*2,gate=gunCurrent(gateTime);
 if(stage==='gun'){
  s=slide(f,a,b,[.16,0],[.35,.035],[.64,.098]);at=.046+.139*ease(f,.53,1);
  distance=.19+.265*ease(f,.49,1);direction=side(-.13+.29*f,.39);
 }else if(stage==='spb'){
  s=slide(f,a,b,[.25,.40],[.51,.49],[.82,.79]);at=.385+.342*ease(f,.1,.98);
  distance=.78-.13*ease(f,0,.32)+.12*ease(f,.48,.88);direction=side(-.06,.64);
 }else if(stage==='fbu'){
  s=slide(f,a,b,[.22,.958],[.65,1.283]);at=s+.124-.204*ease(f,.26,.91);
  distance=.648-.201*ease(f,.18,.42)+.247*ease(f,.64,.97);section=fbu;
 }else if(stage==='acc1'){
  s=slide(f,a,b,[.15,1.823],[.56,2.25]);at=s+.12-.477*ease(f,.5,.96);
  distance=.77-.382*ease(f,.04,.32)+2.12*ease(f,.43,.86);section=acc[0];
 }else if(stage==='sled'){
  at=split;distance=2.87-.65*ease(f,.12,.39)+6.54*ease(f,.75,1);
  direction=side(-.39+.56*ease(f,0,1),.8+.41*ease(f,.5,1));
 }else if(stage==='linac'){
  s=slide(f,a,b,[.24,8.79],[.34,9.51],[.64,14.89],[.77,15.83]);
  at=s+.84-1.35*ease(f,.21,.85);distance=4.18-1.55*ease(f,.06,.22)+1.96*ease(f,.27,.52)-2.77*ease(f,.8,1);
  direction=side(.24-.41*ease(f,.2,.82),.72);section=s<15.05?acc[1]:acc[2];
 }else if(stage==='diagnose'){
  screenIn=ease(f,0,.135)*(1-ease(f,.62,.75));
  // The monitor absorbs this bunch. A different one starts at ACC3
  // after the foil has fully retracted, with no reverse transport.
  s=f<.75?slide(f,a,screen,[.28,a+.17],[.47,a+.484],[.56,screen]):lerp(a,b,ease(f,.75,1));
  at=a+.339+.31*ease(f,.28,.82);distance=.99-.443*ease(f,.28,.56)+.41*ease(f,.66,.94);
  direction=side(.32,.77);
 }else if(stage==='ecs'){
  s=slide(f,a,b,[.24,22.54],[.57,24.59],[.83,26.64]);at=s+.53-1.09*ease(f,.21,.81);
  distance=3.86+1.98*Math.sin(f*pi)**2;direction=side(.06,3.1);
 }else if(stage==='rotate'){
  s=slide(f,a,b,[.31,28.11],[.74,28.99]);at=s+.32-.58*ease(f,.27,.75);
  distance=2.26-1.04*ease(f,.05,.4)+1.7*ease(f,.65,1);direction=side(.02,.74);section=corrector;
 }else if(stage==='rise'){
  s=slide(f,a,b,[.22,entry.C],[.5,rise[0][0]-1],[.78,rise[3][0]+.4]);
  at=s+2.8-3.84*ease(f,.31,.91);distance=19+16*Math.sin(f*pi)**2-10.8*ease(f,.68,1);
  direction=side(.52+1.19*ease(f,.1,.42)-1.66*ease(f,.73,1),1.49-.99*ease(f,.32,.51)+.64*ease(f,.74,.94));
 }else{
  s=slide(f,a,b,[.29,septum],[.57,C-2.12],[.79,kicker],[.90,kicker+.124]);
  at=s+.49-.81*ease(f,.14,.94);distance=3.02-.96*ease(f,.14,.35)-.46*ease(f,.54,.82);
  direction=side(-.105,2.32);
 }
 const focus=stage==='sled'?add(station(split),[0,.682,-.532]):station(at);
 const ns=slide(f,0,342,[.79,0],[.9,66]),energy=energyAt(s),point=station(s);
 const spread=Math.hypot(phaseSpace(s,1,0).delta,phaseSpace(s,0,1).delta);
 const phase=section?section.n*progress(s,section)-.5:0;
 return {stage,f,s,point,distance,direction,focus,gate,gateTime,gateOpen:gate>=gunCurrent(.54),packetHalf:packetHalf(s),energy,width:widthAt(s),screen:screenIn,recorded:stage==='diagnose'&&f>=.56,section,phase,
  cell:section?clamp(1+Math.round(phase),1,section.n):0,clock,input,spread,ns,pulse:kickAt(ns),
  offset:stage==='capture'?offsetAt(s):0,height:point[1]+depth};
}
