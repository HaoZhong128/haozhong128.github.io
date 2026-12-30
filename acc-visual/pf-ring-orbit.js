import {TAU,add,mul,sub,unit,yaw,clamp,ease,lerp} from './pf-time.js';
// Counter-clockwise in plan. s = 0 is the exit of S2. In the
// straight local +x follows the electron and +z is OUTWARD.
const C=187,theta=TAU/28,bl=1.944,rho=bl/theta;
const wrap=(s,m=C)=>(s%m+m)%m;
const arc=(C/2-13.72-2*(5.66+9.45+9.61))/7;
const lengths=[13.72,5.66,9.45,9.61,...Array(7).fill(arc),9.61,9.45,5.66];
export const pfMagnets=[],pfGaps=[];
const number=j=>String(j).padStart(2,'0');
const addMag=(type,name,s,l,i,pol=0)=>pfMagnets.push({type,name,s:wrap(s),l,i,pol,a:wrap(s)-l/2,b:wrap(s)+l/2});
let edge=3.705;
for(let j=0;j<28;j++){
 const i=(j+26)%28+1,n=i%14||14,D=lengths[n-1],z=edge+D/2;
 const arcCell=n>=5&&n<=11;
 pfGaps.push({i,c:wrap(z),D,a:edge+bl/2,b:edge+D-bl/2,arcCell});
 addMag('B','B'+number(i),edge,bl,i);edge+=D;
 // Fractions and element order from the published PF new lattice.
 // Standard FODO and shortened matching magnets have different lengths.
 const a=arcCell?[.333,.606]:n===1?[.118,.161,.838,.882]:n===2||n===14?[.246,.342,.652,.751]:
  n===3?[.164,.224,.836]:n===13?[.164,.775,.835]:n===4?[.158,.221,.786]:[.157,.236,.774,.838];
 a.forEach((f,k)=>{
  const l=arcCell?k?.25:.4:n===2||n===14?.3:.4;
  addMag('Q','Q'+number(i)+(k+1),z+D*(f-.5),l,i,(n===4||n===13?-1:1)*(k%2?-1:1));
 });
 const q=arcCell?[.416,.686]:n===4?[.841]:n===12?[.19]:[];
 q.forEach((f,k)=>addMag('S','S'+number(i)+(k+1),z+D*(f-.5),.2,i,k%2?-1:1));
}
const atGap=i=>pfGaps.find(q=>q.i===i).c;
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const advance=(p,t,k,s)=>add(p,mul(axis(t+.5*k*s),k?2*Math.sin(.5*k*s)/k:s));
const sectors=[];let x=0,t=0,p=[0,0,0];
function extend(z,h=0){
 if(z<=x)return;
 sectors.push({x,t,p,h});p=advance(p,t,h,z-x);t+=(z-x)*h;x=z;
}
for(const m of pfMagnets.filter(m=>m.type==='B')){extend(m.a);extend(m.b,-1/rho);}
extend(C);
function frame(s){
 const z=wrap(s);let j=0,k=sectors.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=sectors[h].x)j=h;else k=h;}
 const m=sectors[j],l=z-m.x,a=m.t+m.h*l;
 return {p:advance(m.p,m.t,m.h,l),theta:a,t:axis(a),n:normal(a),h:m.h};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}
export const pfRing={C,at,dir,frame,centre:mul(at(C/2),.5),atGap};
const idData=[
 [1,'SGU01','SGU',12,39,.5,0],[2,'U02-1','U',60,60,3.6,-1.795],[2,'U02-2','EPU',160,17,2.72,2.276],
 [3,'SGU03','SGU',18,26,.5,0],[5,'MPW05','MPW',120,21,2.5,0],[13,'U13','EPU',76,47,3.6,0],
 [14,'VW14','VW',0,0,1.05,0],[15,'SGU15','SGU',17.6,27,.5,0],
 [16,'U16-1','EPU',56,44,2.5,-1.694],[16,'U16-2','EPU',56,44,2.5,1.694],
 [17,'SGU17','SGU',16,29,.5,0],[19,'U19','EPU',68,55,3.74,0],[28,'U28','EPU',160,22,3.52,0]
];
export const pfIDs=idData.map(([i,name,type,mm,n,l,d])=>{
 const s=atGap(i===1?28:i-1)+d;return {i,name,type,mm,n,s,l,a:s-l/2,b:s+l/2,p:at(s),t:dir(s)};
});
export const pfRF=[4,18].flatMap(i=>[-1.374,-.252].map((u,j)=>({name:'RF'+(i===4?1+j:3+j),s:atGap(i-1)+u,i})));
// B15–B16. Dimensioned kicker length and angular separation are from
// Tsuchiya et al. (2013). Symmetric centres are an illustrative fit.
export const B16=atGap(15),switchKickers=[-3.84,-3.36,0,3.36,3.84].map((x,j)=>({name:'K'+(j+1),x,s:B16+x,l:.15}));
export function selector(ms){
 const u=(1-Math.cos(TAU*ms/100))*.5;
 const a=.0003*u,b=-.0003*(1-u),outer=3.84,inner=3.36;
 const slopes=[-inner*a/(outer-inner),a,b,-inner*b/(outer-inner),0];
 const kicks=slopes.map((v,j)=>v-(slopes[j-1]||0));
 const orbit=x=>kicks.reduce((v,k,j)=>v+k*Math.max(0,x-switchKickers[j].x),0);
 return {ms,u,a,b,kicks,orbit};
}
export const pfKickers=[[-8.07,'K1',1],[-2.805,'K2',0],[.785,'K3',-1],[6.143,'K4',1]].map(([s,name,pol])=>({s,name,pol,l:.285}));
// Current K1/K3/K4 pulsed bump. Piecewise cubic through approximate
// PASJ2023 Fig.4 stations. The local design values are 12.5 mm,
// +0.91 mrad, with 9.85 mm separation at the new septum exit.
const knots=[[-8.22,0,0],[-7.92,.193,.976],[-4.642,4.71,1.09],[-3.56,9.36,.91],
 [0,12.5,.91],[.658,13.1,.91],[.931,13.225,.43],[1.45,14.42,0],[2.29,8.71,-1.81],[5.294,2.81,-1.69],[6.299,0,0]];
export function bump(z){
 if(z<=knots[0][0]||z>=knots.at(-1)[0])return 0;
 const k=knots.findIndex(a=>a[0]>z),[a,y0,m0]=knots[k-1],[b,y1,m1]=knots[k],u=(z-a)/(b-a);
 return lerp(y0,y1,u*u*(3-2*u))+(b-a)*u*(1-u)*((1-u)*m0-u*m1);
}
const T=312000/500.1,qx=9.6,qy=5.28;
export const kickerCurrent=t=>Math.abs(t)<600?Math.cos(Math.PI*t/1200):0;
const source=atGap(13),field=5,beta0=9.5;
// 5 coil positions, centre three enabled. Match the 5 T central field
// and the reported 6 mm vertical displacement with balanced integrals.
const k=.299792458*field/2.5,pitch=.20;
const width=2*(pitch-Math.sqrt(pitch**2-.012/k));
export const pfPoles=[-2,-1,0,1,2].map(j=>({j,z:j*pitch,l:width,h:j===0?-k:Math.abs(j)===1?k/2:0}));
export function vertical(z){
 let y=0,yp=0,by=0;
 for(const m of pfPoles){
  const t=z-m.z+.5*m.l,u=clamp(t,0,m.l);
  y+=m.h*u*(t-u/2);yp+=m.h*u;if(t>0&&t<m.l)by=m.h/k*field;
 }
 return {y,yp,field:by,p:offset(source+z,0,y)};
}
export const bl14Direction=v=>yaw(frame(source).theta,v),bl14World=v=>add(vertical(0).p,bl14Direction(v));
export const pfPorts=[...new Set(pfIDs.map(d=>d.i))].map(i=>{
 const s=atGap(i===1?28:i-1);return {i,s,type:'ID',p:i===14?vertical(0).p:at(s),t:dir(s)};
});
for(const i of [3,4,6,7,8,9,10,11,12,18,20,27]){
 const m=pfMagnets.find(d=>d.type==='B'&&d.i===i),s=m.s-.175;
 pfPorts.push({i,s,type:'BM',p:at(s),t:dir(s)});
}
export const PF={C,T,rf:500.1,qx,qy,beta0,source,field,rho,loss:400,voltage:1700,critical:.665*2.5**2*field,
 slots:312,filled:250,current:450,tau:7.78,harmonic:312,phi:Math.PI-Math.asin(.4/1.7)};

// Smooth teaching envelope with measured injection beta, alternating
// FODO peaks and narrow vertical waists at four short-gap stations.
// Phase advance is integrated around the ring and normalized to νx.
const betaSamples=1728;
const gapDistance=(z,a)=>wrap(z-a+C/2)-C/2;
function envelope(z){
 z=wrap(z);
 let bx=9.5,by=4.12,eta=.064;
 for(const m of pfGaps){
  const d=gapDistance(z,m.c);
  if(Math.abs(d)>m.D/2+1e-7)continue;
  const q=TAU*d/m.D,w=(1+Math.cos(q))/2;
  if(m.arcCell){
   bx=4.12+2.18*Math.sin(q-.58);by=5.56-3.47*Math.sin(q-.58);eta=.331-.109*Math.sin(q-.58);
  }else{
   const short=[2,14,16,28].includes(m.i);
   bx=3.01+6.49*w+1.21*Math.sin(2*q)**2;by=4.1+(short?-3.69:1.74)*w+1.1*Math.sin(2*q)**2;
   eta=.343-(short?.206:.174)*w;
   if(m.i===26){const k=ease(Math.abs(gapDistance(z,0)),.432,2.64);bx=lerp(9.5,bx,k);}
  }
  break;
 }
 return {bx,by,eta};
}
const raw=Array.from({length:betaSamples},(_,j)=>envelope(j*C/betaSamples));
const sample=raw.map((_,j)=>{
 const y={bx:0,by:0,eta:0};
 for(let k=-4;k<=4;k++){
  const p=raw[wrap(j+k,betaSamples)],weight=(5-Math.abs(k))/25;
  y.bx+=p.bx*weight;y.by+=p.by*weight;y.eta+=p.eta*weight;
 }
 return y;
});
const phase=[0];
sample.forEach((v,j)=>phase.push(phase[j]+.5*(1/v.bx+1/sample[(j+1)%betaSamples].bx)));
export function optics(s){
 const z=wrap(s),v=z*betaSamples/C,j=Math.min(Math.floor(v),betaSamples-1),a=sample[j],b=sample[(j+1)%betaSamples],u=v-j;
 const q=lerp(phase[j],phase[j+1],u)/phase.at(-1);
 return {mu:TAU*qx*(Math.floor(s/C)+q),bx:lerp(a.bx,b.bx,u),by:lerp(a.by,b.by,u),eta:lerp(a.eta,b.eta,u)};
}
export function track(s){
 const m=optics(s),turn=Math.round(s/C),g=kickerCurrent(turn*T),x0=bump(s-turn*C)*g;
 const rel=9.85*Math.sqrt(m.bx/optics(0).bx)*Math.cos(m.mu);
 return {x:x0+rel,bump:x0,rel,p:offset(s,(x0+rel)/1000),stored:offset(s,x0/1000)};
}
export function budget(s){
 const loss=pfMagnets.filter(m=>m.type==='B').reduce((t,m)=>t+PF.loss*clamp((s-m.a)/m.l)/28,0);
 const gain=pfRF.reduce((t,m)=>t+PF.loss*clamp(.5+(s-m.s)/.292)/4,0);
 return {loss,gain,delta:gain-loss};
}
