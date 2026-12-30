import {clamp,lerp,ease,unit,add,mul,sub,rad,TAU} from './pf-time.js';
const {sin,cos,tan,PI,atan}=Math;
function tilt(theta,[x,y,z]){
 return [x*cos(theta)-z*sin(theta),y,x*sin(theta)+z*cos(theta)];
}
// Signed full magnetic lengths in the plan. The much smaller vertical
// displacements are fitted separately using the machine's height rulers.
function segment(a,theta,d,k){
 const u=k*d*.5,r=Math.abs(u)<1e-10?d:d*sin(u)/u;
 return add(a,[r*cos(theta+u),0,r*sin(theta+u)]);
}
function route(name,C,start,angle,turns,level=s=>0){
 let p=start,t=angle,s=0;
 const bends=turns.map(([name,x,L,turn,family='bend'])=>{
  const a=x-L/2,b=x+L/2,point=segment(p,t,a-s,0);
  const m={name,a,b,L,s:x,turn,family,p:point,t};
  p=segment(point,t,L,turn/L);s=b;t+=turn;return m;
 });
 function f(x){
  for(const m of bends){
   if(x<=m.a)return [segment(m.p,m.t,x-m.a,0),m.t];
   if(x<=m.b)return [segment(m.p,m.t,x-m.a,m.turn/m.L),m.t+(x-m.a)*m.turn/m.L];
  }
  return [segment(p,t,x-s,0),t];
 }
 const at=x=>{const a=f(x)[0];a[1]+=level(x);return a;};
 const heading=x=>f(x)[1];
 const axis=(x,[v,h,w])=>{
  const u=atan((level(x+.0001)-level(x-.0001))/.0002);
  return tilt(heading(x),[v*cos(u)-h*sin(u),v*sin(u)+h*cos(u),w]);
 };
 return {name,C,bends,at,heading,axis,dir:x=>axis(x,[1,0,0]),local:(x,z,y=0)=>add(at(x),axis(x,[0,y,z]))};
}
export const AB=124.8,downstream=488.3;
const rho=4,arcD=PI/6*rho,gap=(15-2*rho)/(2+Math.sqrt(3));
export const arcLen=6*arcD+5*gap,cSector=AB+arcLen,linacLength=cSector+downstream;
export const gunPort=[AB-downstream,0,-15];
const arc=Array.from({length:6},(_,j)=>['R · B'+(j+1),AB+arcD/2+j*(arcD+gap),arcD,-PI/6,'arc']);
export const feedLine=route('KEK',linacLength,gunPort,PI,arc);
export const arcQ=[AB-.83,cSector+.83],arcS=[];
for(let j=0;j<5;j++){
 const mid=AB+arcD+gap/2+j*(arcD+gap);
 arcQ.push(mid-.59,mid+.59);arcS.push(mid);
}
arcQ.push(AB-1.89);
export const target=cSector+122.2,gun={grid:.0032,anode:.079,sh1:1.24,sh2:4.16,pb:6.65,bunch:7.64,exit:8.82};
const sections=[
 ['A',9.6,61,5],['B',62,120.3,6],['C',cSector+3,cSector+51,5],['1',cSector+53,target-2.6,7],
 ['2',target+18.9,cSector+216,8],['3',cSector+221,cSector+306,8],
 ['4',cSector+308,cSector+395,8],['5',cSector+397,cSector+483,8]
];
export const modules=[],columns=[];
for(const [sector,a,b,n]of sections){
 const step=(b-a)/n;
 for(let j=0;j<n;j++){
  const u=a+step*j,v={sector,j,a:u,b:u+8.36,name:sector+' · '+(j+1),n,columns:[]};
  for(let k=0;k<4;k++){
   const m=u+k*2.12;
   const col={a:m,b:m+2,L:2,s:m+1,sector,k,j,module:v.name};
   columns.push(col);v.columns.push(col);
  }
  modules.push(v);
 }
}
// Two independent paths share a pulsed separator and the BPFS field.
// Solve the two short AR switch septa for a centre crossing at BPFS.
const xSwitch=21.05,PB=-.114,ratio=2.5/6.5;
const pulse=angle=>['BM58',.52,1.04,angle,'pulse'];
const common=angle=>['BPFS',xSwitch,1.05,angle,'common'];
const pfBends=[pulse(PB),common(-PB),['F4',51.1,.82,-.0874],['BH11',56.62,.86,-.131],['BH12',59.12,.86,-.131],
 ['BH21',103.1,.91,-7.5*rad],['BH22',105.5,.91,-7.5*rad],['BH31',153.67,1,-7.5*rad],['BH32',155.83,1,-7.5*rad]];
const pfAngle=-40*rad,pfExitAngle=.00091,arExitAngle=-.001;
const effPF=1.00935,effAR=1.506;
const residual=pfAngle+pfExitAngle-pfBends.reduce((v,r)=>v+r[3],0)-5*rad;
pfBends.push(['PF · S1',168.33,1,residual,'septum'],['PF · S2',171-effPF/2,effPF,5*rad,'septum']);
const levelPF=x=>.34*ease(x,120,146);
export const pfBT=route('PFBT',171,[0,0,0],0,pfBends,levelPF);
const pfCross=pfBT.at(xSwitch);
const arSwitch=g=>[pulse(PB*ratio),['BPAPS1',5.31,.82,g,'split'],['BPAPS2',9.15,.82,g,'split'],common(-PB*ratio)];
let left=-.09,right=-.02;
for(let j=0;j<44;j++){
 const g=(left+right)/2,q=route('fitted',22,[0,0,0],0,arSwitch(g));
 let u=xSwitch;
 for(let k=0;k<3;k++)u+=(pfCross[0]-q.at(u)[0])/q.dir(u)[0];
 if(q.at(u)[2]>pfCross[2])right=g;else left=g;
}
const arBends=arSwitch((left+right)/2),arAngle=12.5*rad;
const exitHeading=arBends.reduce((s,m)=>s+m[3],0);
const returnTurn=(.148-exitHeading)*.5;
arBends.push(['BPAA1',27.41,1.37,returnTurn],['BPAA2',33.72,1.37,returnTurn]);
for(let j=0;j<4;j++)arBends.push(['BA'+(j+3),223.0+4.3*j,2,-.152,'turn']);
const remaining=arAngle+arExitAngle-arBends.reduce((v,m)=>v+m[3],0)+6*rad;
for(let j=0;j<10;j++)arBends.push(['MA'+(j+1),287.1+j*2.63,1.61,remaining/10,'match']);
arBends.push(['AR · S1',317.25,effAR,-3*rad,'septum'],['AR · S2',320-effAR/2,effAR,-3*rad,'septum']);
// Ramp, hold and return with locally smoothed ends at the four vertical bends.
const rise=(s,x,len)=>{
 const t=clamp(s-x,0,len),q=.76;
 return (t<q?t*t/(2*q):t>len-q?len-q-(len-t)**2/(2*q):t-q/2)/(len-q);
};
export const levelAR=s=>.060*rise(s,72,60)-.088*rise(s,146,60);
export const arBT=route('ARBT',320,[0,0,0],0,arBends,levelAR);
export const branches=[pfBT,arBT];
function ring(ar){
 const tr=ar?arBT:pfBT,theta=ar?arAngle:pfAngle,angle=ar?arExitAngle:pfExitAngle;
 const offset=ar?-.038:.02235,exit=tr.at(tr.C);
 const dir=v=>tilt(theta,v),origin=sub(exit,dir([0,0,offset])),world=p=>add(origin,dir(p));
 const pose={focus:exit,direction:unit(dir([-.24,1,.52])),distance:ar?.21:.172};
 return {ar,name:ar?'PF-AR':'PF',energy:ar?6.5:2.5,offset,angle,tr,theta,exit,origin,world,dir,pose};
}
export const PF=ring(false),AR=ring(true),PFAR=AR;
export const asRing=R=>R?.ar===true||R===true||/^(ar|pf[-_ ]?ar)$/i.test(String(R))?AR:PF;
export const cross1=pfCross;
let c=36;
for(let j=0;j<6;j++)c-= (arBT.at(c)[2]-pfBT.at(37)[2])/arBT.dir(c)[2];
export const cross2=arBT.at(c);
