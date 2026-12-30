// KEK Photon Factory BL-14C. Local coordinates in metres, +x along the
// photon line, y up. Nominal stations and illustrative transverse offsets.
import {TAU,unit,add,sub,mul,clamp,mix,lerp,ease,pose} from './pf-time.js';
const X=[1,0,0],Z=[0,0,1],Y=[0,1,0],step=(p,d,h)=>add(p,mul(d,h));
const turn=t=>[Math.cos(t),0,Math.sin(t)],side=d=>[-d[2],0,d[0]];
const E=17.8,lambda=1.239841984/E,d220=.192015,theta=Math.asin(lambda/(2*d220));
const D=turn(2*theta),H=side(X),V=side(D),bisector=turn(theta),normal=side(bisector);
const a=[35.05,0,0],b=step(a,D,.271),asym=[40.52,0,b[2]];
const S=step(asym,D,.413),l=.20/Math.cos(theta),k=.383;
const M1=step(S,D,l),M2=step(S,X,k),A=step(M1,X,k);
const sample=step(M1,X,.168),ref=step(S,X,.173);
const screen=step(A,X,.411),feedback=step(A,D,.346);
// Split, mirror on each block, recombine. Both paths have length k+l.
function route(points){
 let s=0;
 const q=points.map((p,j)=>{
  const prev=points[j-1];
  if(prev)s+=Math.hypot(...sub(p,prev));return {s,p};
 });
 for(let j=0;j<q.length-1;j++)q[j].d=unit(sub(q[j+1].p,q[j].p));
 q.at(-1).d=q.at(-2).d;
 const row=x=>{let i=q.length-1;while(i&&q[i].s>x)i--;return q[i];};
 return {nodes:q,end:s,dir:x=>row(x).d,at:x=>{const m=row(x);return step(m.p,m.d,x-m.s);}};
}
const common=[[0,0,0],a,b,asym,S];
export const endPath=route([...common,M1,A,screen]),reference=route([...common,M2,A,feedback]);
export const endPort=endPath.at;
const start=endPath.nodes[4].s,rejoin=start+l+k,end=endPath.end;
// Thermal model: the unheated tube is subtracted. The phase difference
// Δφ = −r_e λ ∫Δn_e dl is positive where expansion reduces water density.
const re=2.8179403262e-15,ne=3.336e29,beta=210e-6;
const conversion=re*lambda*1e-9*ne*beta*1e-3; // rad / (K mm)
const n=52,rows=24,views=500,half=views/2,reconViews=50,px=.25,dy=.5,radius=5;
const h=(n-1)/2,origin=20,vis=.68,plane=3;
const coord=u=>(u-h)*px,depth=j=>(j+.5)*dy;
const phaseBias=(u,j)=>.21*Math.sin(.23*u)+.044*j-.49;
const phaseAngle=j=>j*TAU/3;
export const fringe=phi=>.5*(1+vis*Math.cos(phi));
export const triplet=phi=>[0,1,2].map(j=>fringe(phi+phaseAngle(j)));
export const solve=([a,b,c])=>Math.atan2(Math.sqrt(3)*(c-b),2*a-b-c);
export const wrap=phi=>Math.atan2(Math.sin(phi),Math.cos(phi));
export const delta=(signals,blank)=>wrap(solve(signals)-solve(blank));
export const idx=(i,j)=>j*n+i;
export const offset=(v,j=plane,u=0)=>n*(v*rows+j)+u;
export const position=(v,i,z)=>{
 const a=TAU*v/views;return h+(i-h)*Math.cos(a)+(z-h)*Math.sin(a);
};
// Column u is along +Z on the detector, while increasing w is upstream
// at zero rotation. Three's Ry(angle) therefore projects to u cos + w sin.
export function voxel(u,w,j){return [-coord(w)*.001,(6-depth(j))*.001,coord(u)*.001];}
export function projectionBasis(v){
 const a=TAU*v/views,c=Math.cos(a),s=Math.sin(a);
 return {d:[c,0,s],z:[-s,0,c]};
}
// Two warm regions at different depths create a non-axisymmetric test case.
// This is a synthetic temperature field, not a heat-flow simulation.
function basis(i,z){
 const x=coord(i),w=coord(z),r=Math.hypot(x,w);
 if(r>=radius)return [0,0];
 return [(34-5*r*r/25)*(1+.14*x/5),8*Math.exp(-((x-1.4)**2+(w+.81)**2)/3.8)];
}
const field=Array.from({length:n*n},(_,k)=>basis(k%n,Math.floor(k/n)));
const gain=Array.from({length:rows},(_,j)=>[Math.exp(-depth(j)/4.8),Math.exp(-((depth(j)-1.5)**2)/18)]);
const combine=(p,q,j)=>p*gain[j][0]+q*gain[j][1];
export function temperature(i,z,j){
 const [a,b]=field[idx(i,z)];return origin+combine(a,b,j);
}
const ramp=Array.from({length:n},(_,j)=>j===0?.25:j%2?-1/(Math.PI*j)**2:0);
const kept=half/reconViews;
let cache;
export function measure(){
 if(cache)return cache;
 const count=n*rows*views;
 const phase=new Float32Array(count),wrapped=new Float32Array(count),filtered=new Float32Array(n*rows*reconViews);
 const blank=Array.from({length:n*rows},(_,k)=>triplet(phaseBias(k%n,Math.floor(k/n))));
 for(let v=0;v<half;v++){
  const p=new Float64Array(n),q=new Float64Array(n);
  const a=Math.cos(TAU*v/views),b=Math.sin(TAU*v/views);
  // Parallel projections with linear deposition to the two closest columns.
  for(let z=0;z<n;z++)for(let i=0;i<n;i++){
   const [r,s]=field[idx(i,z)];if(r===0)continue;
   const u=h+(i-h)*a+(z-h)*b,m=Math.floor(u),t=u-m;
   p[m]+=r*(1-t);p[m+1]+=r*t;
   q[m]+=s*(1-t);q[m+1]+=s*t;
  }
  for(let j=0;j<rows;j++){
   let prior=0;
   for(let i=0;i<n;i++){
    const signal=combine(p[i],q[i],j)*px*conversion;
    const key=offset(v,j,i),rev=offset(v+half,j,n-1-i);
    const trip=triplet(phaseBias(i,j)+signal),w=delta(trip,blank[idx(i,j)]);
    const integral=w+Math.round((prior-w)/TAU)*TAU;
    phase[key]=phase[rev]=prior=integral;wrapped[key]=wrapped[rev]=w;
   }
  }
 }
 for(let v=0;v<reconViews;v++)for(let j=0;j<rows;j++){
  const o=offset(v*kept,j),u=offset(v,j);
  for(let i=0;i<n;i++){
   let t=0;for(let k=0;k<n;k++)t+=ramp[Math.abs(i-k)]*phase[o+k];
   filtered[u+i]=t/(conversion*px);
  }
 }
 // Back-project 50 uniformly spaced independent views to a 52×52×24 volume.
 const image=new Float32Array(n*n*rows),steps=[];
 for(let v=0;v<reconViews;v++){
  const a=Math.cos(Math.PI*v/reconViews),b=Math.sin(Math.PI*v/reconViews);
  for(let z=0;z<n;z++)for(let i=0;i<n;i++){
   const x=h+(i-h)*a+(z-h)*b,k=Math.floor(x),f=x-k;if(k<0||k>=n-1)continue;
   for(let j=0;j<rows;j++){
    const off=offset(v,j,k);image[n*n*j+idx(i,z)]+=lerp(filtered[off],filtered[off+1],f)*Math.PI/reconViews;
   }
  }
  steps.push(image.slice(plane*n*n,(plane+1)*n*n));
 }
 return cache={phase,wrapped,filtered,image,steps};
}
export const readAt=(i,z,j)=>origin+measure().image[n*n*j+idx(i,z)];
export const signalAt=(v,u,j,k,cold=false)=>fringe(phaseBias(u,j)+phaseAngle(k)+(cold?0:measure().phase[offset(v,j,u)]));
export const PF={X,Y,Z,D,H,V,theta,d220,E,lambda,bisector,normal,a,b,asym,S,M1,M2,A,sample,ref,screen,feedback,start,rejoin,end,k,l,
 n,h,rows,radius,views,half,reconViews,kept,px,dy,origin,conversion,beta,vis,plane,coord,depth,phaseBias};
// Along the selected ray, integrate density change up to x in mm.
export function localPhase(x,i=26,j=plane){
 let phase=0;
 for(let w=0;w<n;w++){
  const path=clamp(x+coord(w)+px/2,0,px);
  phase+=conversion*path*(temperature(i,w,j)-origin);
 }
 return phase;
}
export const endStages=["pcFan","pcWhite","pcMono","pcExit","pcSlit","pcBench","pcAsym","pcSplit","pcSampleArm","pcThermal","pcPhase","pcWedge","pcMatch","pcAnalyse","pcLock","pcLight","pcTaper","pcCamera","pcDark","pcFirst","pcSecond","pcThird","pcExtract","pcUnwrap","pcTurn","pcSino","pcRamp","pcBack","pcSlice","pcVolume","pcTemp"];

const angle=unit([-.26,.79,1]),sideView=unit([-.19,.32,1]),nearTop=unit([-.15,1,.15]),
 corner=unit([-.67,.62,.58]),across=unit([.23,.35,1]),face=unit([-.9,.31,.13]),flat=[-1,0,0],
 down=unit([-.16,.96,.01]),chartSide=unit([-.82,.65,.31]);
const sMid=(start+rejoin)*.5,ms=start+l+.168,rs=start+.173;
const rails=[
 [4,2.2,angle],[27,5.1,sideView],[34.91,.65,nearTop],[35.20,.51,nearTop],
 [35.99,.83,corner],[36.97,1.1,sideView],[40.36,.71,nearTop],[start-.065,.41,nearTop],
 [start+.114,.418,nearTop],[ms,.053,corner],[ms,.028,face],[ms,.047,corner],
 [rs,.085,nearTop,1],[rejoin-.079,.39,nearTop],[rejoin+.041,.251,nearTop],
 [rejoin+.283,.34,nearTop,1],[end-.006,.091,sideView],[end,.056,face],[end,.00029,flat],
 [end,.028,flat],[end,.027,flat],[end,.027,flat],[end,.027,flat],[end,.027,flat],[end,.031,flat],
 [ms,.077,corner],[ms,.054,chartSide],[ms,.047,down],[ms,.045,down],[ms,.04,down],
 [ms,.043,corner],[ms,.045,face]
];
const knots={
 0:[[.28,9.75,4.73],[.6,19.4,8.4]],1:[[.5,32.7,2.87],[.78,34.29,.235,corner]],
 2:[[.5,35.05,.433]],3:[[.38,endPath.nodes[2].s,.395],[.65,35.66,.811]],
 4:[[.32,36.23,.217],[.68,36.76,.587]],5:[[.51,38.63,1.97]],
 6:[[.42,endPath.nodes[3].s,.366]],7:[[.39,start,.178]],
 8:[[.28,start+l,.24],[.64,ms-.015,.17,corner]],
 11:[[.42,sMid,.393,nearTop,.5]],12:[[.3,start+k,.31,nearTop,1],[.63,rejoin-.15,.59,nearTop,.48]],
 13:[[.51,rejoin,.158]],14:[[.51,rejoin+.187,.423,nearTop,.64]],
 15:[[.29,rejoin+.346,.248,nearTop,1],[.63,rejoin+.355,.413,corner,.5]],
 16:[[.45,end,.057]],17:[[.49,end,.0018,flat],[.86,end,.00045,flat]],18:[[.11,end,.0015],[.5,end,.016]],
 24:[[.17,end,.136,face],[.41,rejoin,.81,nearTop],[.66,ms,.21,nearTop],[.8,ms,.092,corner]]
};
export const endEntry={focus:endPort(4),direction:angle,distance:2.2},endEnd={focus:sample,direction:face,distance:.045};
export const endWorld=p=>[...p],endDirection=p=>[...p];
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),A=rails[i],B=rails[i+1];
 const keys=[[0,...A],...(knots[i]||[]),[1,...B]];
 const g=pose(f,keys.map(([u,x,d,r,h=0])=>[u,[x,h,0],Math.log(d),r||unit(mix(A[2],B[2],u))]));
 const [s,w]=g.focus,point=endPort(s);
 const back=i===16?ease(f,.22,.90):i===17?1:i===18?1-ease(f,0,.35):0;
 const level=i===9?ease(f,.17,.86):i===18?0:i>=10?1:0;
 const frame=i===18?Math.min(2,Math.floor(3*clamp((f-.3)/.7))):i<19?0:i<22?i-19:2;
 const angle=i===24?ease(f,.47,1):i===25?t:i>=26?1:0;
 const view=Math.min(views-1,Math.floor(angle*views));
 const row=i<28?plane:i===28?Math.floor(t*(rows-1)):i===29?rows-1:i===30?Math.floor((1-t)*(rows-1)):plane;
 const column=i===22||i===23?Math.round(t*(n-1)):26;
 const wedge=i===11?ease(f,.12,.39)+ease(f,.61,.87):i===12?2*(1-t):frame;
 // The analyzer demo sweeps a phase delay for one pixel. Flux sharing
 // is normalized to the two outputs, with ideal complementary contrast.
 const phi=i===13?TAU*t:0,output=fringe(phi);
 return {stage,i,f,t,s,point,column,wedge,phi,output,focus:step(mix(point,reference.at(s),w),X,.023985*back),direction:g.direction,distance:Math.exp(g.distance),
  level,frame,view,row,phaseStep:phaseAngle(frame),rotation:TAU*angle,
  pass:i<27?0:i===27?Math.floor(t*(reconViews-1)):reconViews-1,
  reveal:i===29?t:i>29?1:0};
}
export function heat(t){
 const palette=[[7,33,73],[19,96,160],[3,170,184],[114,210,143],[246,201,45],[235,99,29],[182,36,59]];
 const x=clamp(t)*6,i=Math.min(5,Math.floor(x));
 return mix(palette[i],palette[i+1],x-i).map(Math.round);
}

