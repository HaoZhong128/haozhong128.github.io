import {periodicRing} from './facility-orbits.js';
// Local coordinates follow APAC07 TUYMA02 Fig. 2: x right, z down on the
// plan, s=0 at the lower-right LS-1. Positive s follows stored electrons.
// The short drifts and magnet lengths, except the dipoles, fit the published
// optical arrangement. This is not a survey of the tunnel.
export const C=172.4743,cell=C/8,half=cell/2,DT=Math.PI/8,rho=5.552;
const bendL=rho*DT,bendS=6.15;
const halfCell=[
 ['Q',2.56,.36,'Q1',-1],['Q',3.55,.51,'Q2',1],['Q',4.36,.36,'Q3',-1],
 ['B',bendS,bendL,'DP',1],['Q',8.23,.38,'Q4',1],
 ['S',8.82,.20,'SF',1],['S',10.23,.20,'SD',-1]
];
const components=[...halfCell,['Q',half,.37,'Q5',-1],
 ...halfCell.slice().reverse().map(([type,s,...v])=>[type,cell-s,...v])];
export const lattice={B:[],Q:[],S:[],COR:[],BPM:[],RF:[],ID:[]};
const add=(type,s,L,data={})=>{
 const list=lattice[type];list.push({type,s,L,i:list.length,...data});
};
for(let c=0;c<8;c++){
 const start=c*cell,ls=c+1;
 for(const [type,x,L,family,sign] of components)add(type,start+x,L,{family,sign,ls});
 // 56 physical steering assemblies. The assignment to free drifts is schematic.
 for(const x of [3.075,4.8,7.63,9.46,cell-9.46,cell-7.63,cell-4.8])add('COR',start+x,.14,{ls});
 for(const x of [2.91,3.975,7.87,9.85,cell-7.87,cell-3.975,cell-2.91])add('BPM',start+x,.09,{ls});
 if(ls===7||ls===8){
  for(const x of ls===7?[-.61,.61]:[-1.53,-.51,.51,1.53])add('RF',start+x,.74,{ls});
 }
 // UHV group: vacuum-chamber lengths and confirmed LS-2, LS-3, LS-5 locations.
 if(ls===2||ls===3||ls===5){
  const apple=ls===5;
  const period=ls===2?.1268:ls===3?.0852:.0564;
  add('ID',start,apple?2.2:2.7,{ls,id:ls===2?1:ls===3?2:3,period,apple,...(apple?{n:32}:{})});
 }
}
export const ring=periodicRing([0,0,0],3*DT,C,8,lattice.B.slice(0,2).map(b=>[b.s,b.L,DT]));
export function outside(s){const [x,,z]=ring.dir(s);return [z,0,-x];}
export const LS=Array.from({length:8},(_,i)=>({s:i*cell,ls:i+1,p:ring.at(i*cell),d:ring.dir(i*cell)}));
// RRCAT: a cell has four bending-magnet ports, 5° and 10° measured
// from each upstream pole edge, followed by the slot for an insertion device.
// The 2025 utilization report determines which of those slots are active.
const active=[1,2,3,4,5,7,8,9,10,11,12,13,14,16,18,20,21,22,23,24];
export const ports=active.map(id=>{
 const sector=Math.floor((id-1)/5),k=(id-1)%5,undulator=k===4;
 const dp=undulator?null:2*sector+1+Math.floor(k/2);
 const angle=undulator?0:k%2?10:5;
 const b=dp?lattice.B[dp-1]:null,s=b?b.s-b.L/2+rho*angle*Math.PI/180:cell*(sector+1);
 return {id,dp,angle,s,p:ring.at(s),d:ring.dir(s),undulator,ls:undulator?sector+2:null};
});
export const port04=ports.find(v=>v.id===4);
export const photonAt=(p,r)=>p.p.map((x,i)=>x+p.d[i]*r);
