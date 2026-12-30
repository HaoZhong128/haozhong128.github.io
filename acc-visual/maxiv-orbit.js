// MAX IV common site reference. Metres. x downstream, y up, +z towards
// the ring interior at LS01. See maxiv-inj-notes.md for fitted stations.
import {add,sub,mul,clamp,lerp,rad} from './maxiv-time.js';
const {sin,cos}=Math,depth=5.6,zMain=-.024;
const piece=(name,a,L,props={})=>({name,a,L,b:a+L,s:a+L/2,...props});
function trace(start,angle,C,bends,plane=2){
 const t=angle=>plane===2?[cos(angle),0,sin(angle)]:[cos(angle),sin(angle),0];
 const parts=[];let p=start,s=0;
 function point(p,angle,k,d){
  const half=k*d*.5;
  return add(p,mul(t(angle+half),half?d*sin(half)/half:d));
 }
 function step(end,k=0){
  if(end<s-1e-8)throw Error('Overlap at '+s);
  if(end<=s)return;
  parts.push({p,s,k,angle});p=point(p,angle,k,end-s);angle+=k*(end-s);s=end;
 }
 for(const b of bends){step(b.a);step(b.b,b.angle/b.L);}
 step(C);parts.push({p,s,k:0,angle});
 const part=u=>{let lo=0,hi=parts.length;while(lo+1<hi){const m=(lo+hi)>>1;if(u<parts[m].s)hi=m;else lo=m;}return parts[lo];};
 const at=u=>{const a=part(u);return point(a.p,a.angle,a.k,u-a.s);};
 const tilt=u=>{const a=part(u);return a.angle+a.k*(u-a.s);};
 return {C,bends,at,tilt,dir:u=>t(tilt(u))};
}
function ring(small){
 const n=small?1:3,id='R'+n,origin=[small?0:137,0,0],ip=small?1.252:1.902,offset=small?.017:.0135;
 const world=p=>add(origin,p),local=p=>sub(p,origin),exit=world([ip,0,offset]);
 const alpha=small?10:5,beta=small?17:16.5,sm=1.027,g=.965,L=small?.93:1.7999;
 const a=alpha*rad,b=(alpha+beta)*rad,lead=sm+g+L;
 // Both end drifts from the TR3 survey. TR1 assumes equal end drifts
 // and fits its centre to the known level difference.
 const middle=(depth-2*(sm/a*(1-cos(a))+g*sin(a)+L/(b-a)*(cos(a)-cos(b))))/sin(b);
 const C=2*lead+middle;
 const bend=(name,start,L,deg)=>piece(name,start,L,{angle:deg*rad,deg});
 const bends=[bend('SM'+n+'A',0,sm,alpha),bend(small?'DIE':'DIC',sm+g,L,beta),bend('DID',lead+middle,L,-beta),bend('SM'+n+'B',C-sm,sm,-alpha)];
 const transfer=trace([0,0,0],0,C,bends,1);
 const originTR=sub(exit,transfer.at(C)),at=transfer.at;
 transfer.at=s=>add(originTR,at(s));transfer.lead=lead;transfer.middle=middle;
 // Thin lenses at fractions read from Leemann Fig. 2. Integrated vertical
 // strengths fit zero dispersion and mirrored beta functions in this model.
 const k=small?[.80735462614,-.61275251383,.50318719374]:[.65166578265,-.49479949631,.40581481456];
 transfer.quads=[.108,.29,.45,.55,.71,.892].map((t,j)=>{
  const f=Math.min(j,5-j);return piece('QF'+(j+1),lead+middle*t-.1,.2,{family:f+1,k:k[f]});
 });
 return {id,n,origin,world,local,exit,offset,ip,blade:offset-.0035,energy:small?1500:3000,transfer};
}
export const R1=ring(true),R3=ring(false),ringFor=r=>r===R3||r==='R3'||r===3?R3:R1;
export const gun={exit:.087,chopper:.647,aperture:1.144,filter:1.575,slit:1.975,join:2.375,angle:135*rad};
const dip=(name,s,L,angle)=>piece(name,s,L,{angle});
const filter=[dip('DIPT1',gun.filter,.15,-gun.angle/2),dip('DIPT2',gun.join-.15,.15,-gun.angle/2)];
// Each pair of achromats translates the optical axis without changing its
// direction. Bend angles use representative published field magnitudes.
function compressor(n,a,L,span,middle,theta){
 const half=[0,.287,.713,1].map(v=>a+(span-L)*v);
 const bends=[],sexts=[],quads=[];
 for(const side of [0,1]){
  const u=side*(span+middle);
  for(const [j,s]of half.entries())bends.push(dip((n===1?'DIA':'DIB')+(1+j+4*side),s+u,L,(side?1:-1)*theta));
  sexts.push(piece(n===1?'SXL':'SXH',a+u+span/2-.05,.1));
  for(const v of [.19,.81])quads.push(piece(n===1?'QD':'QF',a+u+span*v-(n===1?.05:.1),n===1?.1:.2));
 }
 return {a,b:a+2*span+middle,span,middle,bends,sexts,quads};
}
export const rf=[];
let gain=2.3;
const structure=(unit,s,E)=>{
 const tube=piece('I-'+String(unit).padStart(2,'0')+(unit?rf.length%2?'A':'B':''),s,5,{unit,from:gain,to:E});
 rf.push(tube);gain=E;return tube;
};
structure(0,3.65,88.2);structure(1,10.64,174.1);structure(1,15.96,260);
export const bc1=compressor(1,27.9,.1,5.6,2.55,.07675);
const pair=(i,x,E,gain)=>{structure(i,x,E+gain);structure(i,x+5.32,E+2*gain);};
for(let j=0;j<8;j++)pair(j+2,bc1.b+7.4+j*12.42,260+j*155,77.5);
function selector(R){
 // A parallel offset requires both finite 0.4 m bends. The poles stay
 // at fixed positions when the kickers are disabled.
 const L=.4,gap=1.46,down=.62,shift=R.offset-zMain;
 let low=0,high=.03;
 for(let j=0;j<55;j++){
  const a=(low+high)/2;
  if(2*L*(1-cos(a))/a+gap*sin(a)<shift)low=a;else high=a;
 }
 const theta=(low+high)/2,dx=2*L*sin(theta)/theta+gap*cos(theta)+down;
 return {x:R.transfer.at(0)[0]-dx,theta,L,gap,down};
}
const first=selector(R1),second=selector(R3);
R1.branch=rf[18].b+5.1;R3.branch=R1.branch+second.x-first.x;
for(let j=0;j<10;j++)pair(j+10,R3.branch-15.12-(9-j)*12.18,1500+j*150,75);
export const bc2=compressor(2,R3.branch+15.3,.55,8.5,8.7,.0558);
const C=rf[0].b+361.5,ref=trace([0,0,0],gun.angle,C,[...filter,...bc1.bends,...bc2.bends]);
const cathode=sub([first.x,-depth,zMain],ref.at(R1.branch));
export const linac=trace(cathode,gun.angle,C,ref.bends);
export const photo=trace(sub(linac.at(gun.join),[2.65,0,0]),0,2.65,[]);
for(const R of [R1,R3]){
 const {branch,transfer:T}=R,{L,gap,down,theta}=R===R1?first:second;
 const kicks=R.kicks=[dip('DIH1',branch,L,theta),dip('DIH2',branch+L+gap,L,-theta)];
 const start=R.takeoff=branch+2*L+gap+down;
 const horizontal=trace(cathode,gun.angle,start,[...filter,...bc1.bends,...kicks]);
 const at=T.at,dir=T.dir;
 T.at=s=>s<0?horizontal.at(start+s):at(s);
 T.dir=s=>s<0?horizontal.dir(start+s):dir(s);
 R.path={C:start+T.C,at:s=>T.at(s-start),dir:s=>T.dir(s-start),bends:[...horizontal.bends,...T.bends.map(b=>piece(b.name,b.a+start,b.L,{angle:b.angle}))]};
}
export function energyAt(s){
 if(s<=gun.exit)return 2.3*clamp(s/gun.exit);
 const d=rf.find(d=>s<=d.b);return d?lerp(d.from,d.to,clamp((s-d.a)/d.L)):3000;
}
// First-order propagation in the bending plane. The energy offset is
// δ=Δp/p. A higher-momentum electron bends less, hence D''=-1/ρ.
// The illustrative lens strengths are not MAX IV operating set points.
export function transferOptics(r,s){
 const T=ringFor(r).transfer;
 let at=0,disp=0,slope=0;
 const x=[14,0,1/14],y=[9,0,1/9];
 function drift(end,curvature=0){
  const L=Math.max(0,Math.min(end,s)-at);
  for(const p of [x,y]){p[0]+=2*L*p[1]+L*L*p[2];p[1]+=L*p[2];}
  disp+=L*slope-.5*L*L*curvature;slope-=L*curvature;at+=L;
 }
 const bend=m=>{drift(m.a);drift(m.b,m.angle/m.L);};
 bend(T.bends[0]);bend(T.bends[1]);
 for(const q of T.quads){
  if(s<q.s)break;
  drift(q.s);slope-=q.k*disp;
  for(const p of [x,y]){p[1]-=(p===x?-1:1)*q.k*p[0];p[2]=(1+p[1]**2)/p[0];}
 }
 bend(T.bends[2]);bend(T.bends[3]);drift(s);
 return {bx:x[0],by:y[0],disp,slope};
}
