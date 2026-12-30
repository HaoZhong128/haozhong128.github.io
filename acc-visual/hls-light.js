// NSRL roster and HLS-II ring, USTC EIA Fig. 3.1-3. The pick-off stations,
// secondary steering and lengths of the surrounding lines are fitted, not
// surveyed. The BL03U axis hands off to the detailed VUV transport at 5.3 m.
import {C,ring,lattice} from './hls-orbit.js';
import {unit,add,mul,mix,clamp,ease,lerp,rad,TAU,yaw,pose} from './hls-time.js';
const a=C/8,src=ring.at(a),axis=ring.dir(a),point=(p,d,z)=>add(p,mul(d,z));
function route(id,source,s,L,turn=0){
 const p=ring.at(s),d=ring.dir(s),q=point(p,d,3.25),out=yaw(turn*rad,d);
 const at=x=>x<=3.25||!turn?point(p,d,x):point(q,out,x-3.25),end=at(L);
 const start=source==='bend'?.80:(s/a%2?3.11625:3.45)+.58;
 return {id,line:id.startsWith('BL12B')?'BL12B':id,source,s,p,d,L,at,end,start,dir:t=>turn&&t>3.25?out:d,points:turn?[p,q,end]:[p,end]};
}
const straight=(id,n,L)=>route(id,'id',n*a,L);
function bend(id,j,f,L,turn){
 const m=lattice.B[j];return route(id,'bend',m.s+(f-.5)*m.L,L,turn);
}
export const lightAxes=[
 bend('BL01B',0,.19,9.86),straight('BL03U',1,5.3),bend('BL04B',1,.246,10.92),
 straight('BL05U-B',2,15.25),straight('BL07W',3,14.35),bend('BL08B',3,.285,14.71),
 straight('BL09U',4,15.2),bend('BL10B',4,.568,9.39),straight('BL11U',5,13.25),
 bend('BL12B-a',5,.366,11.63),bend('BL12B-b',5,.366,11.88,10.4),straight('BL13U',6,14.53)
];
// The EPU54 and U92 reference bank lengths are illustrative. WIG, IVU
// and EPU104 use published periods. BL03U always has nine 250 mm periods.
const magnets=[['VUV',9,.25],['EPU',60,.054],['WIG',10,.156],['U92',32,.092],['IVU',30,.04],['EPU',31,.104]];
export const insertions=lightAxes.filter(q=>q.source==='id').map((q,j)=>{
 const [kind,n,period]=magnets[j];
 return {...q,kind,n,period,span:n*period};
});
const gamma=800/.51099895,period=.25,N=9,edge=N*period/2,scale=360;
export const LIGHT={gamma,period,N,edge,scale,src,axis,s:a,start:3.11625,front:5.3};
export const lambda=(K,theta=0)=>period*1e9*(1+K*K+(gamma*theta)**2)/(2*gamma**2);
export const Kfor=E=>Math.sqrt((1239.841984/E)*2*gamma**2/(period*1e9)-1);
export const deflection=K=>K/gamma;
export const radius=K=>period*deflection(K)/TAU;
export const firstZero=K=>Math.sqrt((1+K*K)/N)/gamma;
export const emission=x=>point(src,axis,x);
export const phase=x=>TAU*(x+edge)/period;
// B is transverse to the local +z axis. With a negative charge the force
// is proportional to (By, -Bx), pointing back towards the helical axis.
export const fieldAt=(x,K)=>mul([Math.sin(phase(x)),-Math.cos(phase(x)),0],K/(.934*period*100));
export const tangent=(x,K)=>mul([-Math.sin(phase(x)),Math.cos(phase(x)),0],deflection(K));
export function electron(x,K,r=scale){
 const v=radius(K)*r*ease(x,-edge,-edge+.063)*ease(edge-x,0,.063);
 return add(emission(x),[v*Math.cos(phase(x)),v*Math.sin(phase(x)),0]);
}
// Single-electron, equal-strength period contributions to the fundamental.
// This is a finite-train interference factor, not an absolute photon flux.
export const phaseError=(E,K,theta=0)=>TAU*(E*lambda(K,theta)/1239.841984-1);
export function interference(n,E,K,theta=0){
 const q=phaseError(E,K,theta);
 let re=0,im=0;
 for(let i=0;i<n;i++){re+=Math.cos(i*q);im+=Math.sin(i*q);}
 return (re*re+im*im)/(N*N);
}
export const orbitBuckets=[...Array.from({length:35},(_,j)=>j),39,40];
// Each short pulse samples a previous launch event in the vuvCone scene.
// The tangent freezes at emission. Time and angles are enlarged for display.
export function burstRay(t0,t){
 const x=lerp(-.27,.42,ease(t0)),K=Kfor(9.4),a=tangent(x,K);
 return add(electron(x,K),mul([a[0]*scale,a[1]*scale,1],1.48*(t-t0)));
}
export const lightStages=['lightMap','qpuField','qpuHelix','vuvCone','vuvPhase','vuvPeak','vuvSplit','vuvFront'];
const eye=[-1,.67,-.30],side=[-1,.28,-.09],high=[-.58,1,-.21],front=[-.27,.43,-1],pit=[-1,.72,-.21];
const look=(z,d,v=eye)=>[emission(z),d,v];
const start=look(0,2.8),field=look(-.87,.56,eye),helix=look(-.27,.28,front),cone=look(.42,.42,side);
const phaseEnd=look(.22,3.56,eye),peak=look(.79,1.37,pit);
const split=[[ring.at(a+5.12)[0]*.5+src[0]*.5,0,4.77],3.64,high];
const stops=[start,start,field,helix,cone,phaseEnd,peak,split,look(LIGHT.front,.445,eye)];
const camera=([focus,distance,direction])=>({focus,distance,direction:unit(direction)});
export const lightEntry=camera(start),lightEnd=camera(stops.at(-1));
const hall=[-.09,1,.044];
export function lightState(stage,f){
 const i=lightStages.indexOf(stage);f=clamp(f);
 const energy=lerp(9.4,10.8,i<5?0:i===5?ease(f,.11,.89):1),K=Kfor(energy);
 const scan=ease(f),run=(x,y)=>lerp(x,y,scan);
 let z=0,keys=[],charge=null,photon=null;
 if(i===0)keys=[[.18,...look(.5,15,high)],[.36,[0,0,-.25],78,hall],[.65,[0,0,-.25],78,hall],[.83,...look(.5,14,high)]];
 if(i===1){
  z=run(-1.065,-.815);
  keys=[[.28,...look(-.35,2.39,high)],[.61,...look(-.92,.74,eye)],[.83,...look(-.93,.49,side)]];
 }
 if(i===2||i===3){
  z=i===2?run(-.815,-.27):run(-.27,.42);
  const aim=i===2?front:side;
  keys=[[.20,...look(z,.30,aim)],[.48,...look(z,.253,aim)],[.78,...look(z,.303,i===2?eye:side)]];
  charge=electron(z,K);
 }
 if(i===4){
  z=lerp(-edge,edge,ease(f,.2,.92));
  if(f>=.18)charge=electron(z,K);
  keys=[[.13,...look(.22,2.43,eye)],[.30,...look(-.13,3.65,eye)],[.81,...look(.01,3.67,eye)]];
 }
 if(i===5){
  z=lerp(-edge,edge,ease(f,.085,.965));if(f>=.085)charge=electron(z,K);
  keys=[[.24,...look(0,3.62,eye)],[.67,...look(.19,3.17,eye)],[.85,...look(.69,1.59,eye)]];
 }
 if(i===6){
  z=run(edge,5.12);photon=emission(z);charge=ring.at(a+z);
  const mid=mix(photon,charge,.5);
  keys=[[.22,mid,2.16,high],[.52,mid,3.01,high],[.81,mid,3.22,high]];
 }
 if(i===7){
  z=lerp(5.12,5.3,ease(f));photon=emission(z);
  // Advance from the bending magnet to the optical handoff. Opening the
  // aperture is a change in scale, not a second flight out of the source.
  keys=[[.21,...look(5.141,1.36,eye)],[.39,...look(5.168,.586,eye)],
   [.67,...look(5.25,.28,side)],[.86,...look(5.289,.314,eye)]];
 }
 const view=pose(f,[[0,...stops[i]],...keys,[1,...stops[i+1]]]);
 const n=i<4?0:i===4?clamp(Math.floor((z+edge)/period+1e-9),0,N):N;
 const theta=1.55*firstZero(K)*scan,selected=Math.min(lightAxes.length-1,Math.floor(lightAxes.length*f));
 return {stage,f,i,...view,z,energy,K,n,theta,selected,charge,photon,
  field:fieldAt(z,K),slope:tangent(z,K),intensity:interference(n,energy,K),
  separation:i===6?Math.abs(photon[0]-charge[0]):0};
}
