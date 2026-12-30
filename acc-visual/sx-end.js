// SXFEL · SASE → CSI. Known-support single-pulse beam metrology using Au nanospheres.
import {TAU,rad,unit,add,sub,mix,mul,ease,lerp,clamp,pose} from './sx-time.js';
export const dot=(a,b)=>a.reduce((v,x,j)=>v+x*b[j],0);
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
export const angle=(a,b,q)=>add(mul(a,Math.cos(q)),mul(b,Math.sin(q)));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],mirrors=[],phi=3*rad;
function node(id,x,d1,L){
 const m=mirrors.at(-1),d=m?.out||X,p=add(m?.p||[0,0,0],mul(d,(x-(m?.x||0))/d[0]));
 const t=unit(add(d,d1)),n=unit(sub(d1,d)),v={id,x,p,d,t,n,out:d1,L};
 mirrors.push(v);return v;
}
const pm1=node('PM1',59,angle(X,Z,-phi),.3),pm2=node('PM2',65,X,.28);
const pm7=node('PM7',117.5,angle(X,Y,phi),.38),v8=node('ECM8',118,X,.41),h9=node('ECM9',118.5,angle(X,Z,-phi),.41);
const D=h9.out,V=Y,H=cross(D,V),C=120,L=.25,stop=.226,window=.015;
const previous=x=>{for(let j=4;j>=0;j--)if(x>=mirrors[j].x)return mirrors[j];};
export function endPort(x){
 const m=previous(x);return m?add(m.p,mul(m.out,(x-m.x)/m.out[0])):[x,0,0];
}
export const endPath={at:endPort,dir:x=>previous(x)?.out||X,C,end:C+L*D[0],mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
const P=endPort(C),det=add(P,mul(D,L)),block=add(P,mul(D,stop)),reader=add(pm2.p,[2.4,.14,.064]);
export const beam=(x,y,z=0)=>add(add(add(P,mul(H,x)),mul(V,y)),mul(D,z));
export const SX={X,Y,Z,D,H,V,C,P,L,det,block,stop,reader,mirrors,pm1,pm2,pm7,v8,h9};
const energy=520,lambda=1.239841984/energy,radius=.1,pitch=15e-6,step=6*pitch,scale=825;
const points=[[-.92,-.52],[-.14,.037],[.99,.54],[-.66,.87],[.69,-.64],[.241,1.12],[1.076,-.098]];
const reference={wx:2.12,wy:1.63,x0:.152,y0:-.086};
const pairs=points.flatMap((p,j)=>points.slice(j+1).map((q,k)=>({j,k:k+j+1,x:p[0]-q[0],y:p[1]-q[1]})));
export const AU={energy,lambda,radius,pitch,step,points,pairs,reference};
// Normalized demonstration only. Gas cell spans stations 27.5–33.5 m.
export const transmission=x=>Math.exp(Math.log(.36)*clamp((x-27.5)/6));
// Ray bundles at the aperture limit. The PM7 and cylindrical mirrors
// are approximated by their tangent planes, with paraxial bends to
// a common waist. The mirror intersections move along the substrates.
function fanRay(h,v){
 const hit=(o,d,m)=>add(o,mul(d,dot(sub(m.p,o),m.n)/dot(m.n,d)));
 const r=[116.5,v,h+pm2.p[2]],a=hit(r,X,pm7),b=hit(a,pm7.out,v8);
 const unfolded=add(h9.p,add(mul(X,(C-h9.x)/D[0]),mul(Z,h)));
 const c=hit(b,unit(sub(unfolded,b)),h9);
 const nodes=[r,a,b,c,P];
 function at(x){
  const j=Math.min(3,nodes.filter(p=>p[0]<=x).length-1);
  const m=nodes[Math.max(0,j)],n=nodes[Math.max(0,j)+1];
  return mix(m,n,clamp((x-m[0])/(n[0]-m[0])));
 }
 return {nodes,at,h,v};
}
export const kbRays=[[-1,0],[1,0],[0,-1],[0,1]].map(([a,b])=>fanRay(.00194*a,.00194*b));
export function kbEnvelope(x){
 // Paraxial geometric ray half-widths in mm. Physical waist extent
 // comes from the synthetic illumination, not this point-ray model.
 return [h9,v8].map(m=>1.94*clamp((C-x)/(C-m.x)));
}
export function amplitude([x,y],fit=reference){
 return Math.exp(-2*Math.log(2)*(((x-fit.x0)/fit.wx)**2+((y-fit.y0)/fit.wy)**2));
}
export function form(x){return Math.abs(x)<1e-5?1:3*(Math.sin(x)-x*Math.cos(x))/(x*x*x);}
export function pixel(x,y){
 const r=Math.hypot(x,y),len=Math.hypot(L,r),q=TAU/lambda;
 const qx=q*x/len,qy=q*y/len,f=form(radius*Math.hypot(qx,qy,q*(L/len-1)));
 return {x,y,r,qx,qy,f,p:beam(x,y,L),ok:r>=.001*L/stop};
}
export function field(pt,amps){
 let re=0,im=0;
 for(let j=0;j<amps.length;j++){
  const p=points[j],a=p[0]*pt.qx+p[1]*pt.qy;
  re+=amps[j]*Math.cos(a);im+=amps[j]*Math.sin(a);
 }
 return pt.f*pt.f*(re*re+im*im);
}
// Each vector includes the signed sphere form factor. The tip-to-tail
// construction uses exactly the same q and illumination as the CCD.
export function phasors(pt,count=7){
 let re=0,im=0;
 const rows=points.slice(0,count).map(p=>{
  const a=amplitude(p)*pt.f,q=p[0]*pt.qx+p[1]*pt.qy,x=a*Math.cos(q),y=a*Math.sin(q);
  const start=[re,im];re+=x;im+=y;
  return {q,x,y,start,end:[re,im]};
 });
 return {rows,re,im,I:re*re+im*im};
}
function solve(rows){
 const n=rows[0][0].length,Q=Array.from({length:n},()=>new Float64Array(n+1));
 for(const [x,y] of rows)for(let a=0;a<n;a++){
  const v=x[a],row=Q[a];
  for(let b=0;b<n;b++)row[b]+=v*x[b];
  row[n]+=v*y;
 }
 for(let i=0;i<n;i++){
  let k=i;for(let j=i+1;j<n;j++)if(Math.abs(Q[j][i])>Math.abs(Q[k][i]))k=j;
  [Q[k],Q[i]]=[Q[i],Q[k]];
  const v=Q[i][i];if(Math.abs(v)<1e-12)throw new Error('insufficient independent constraints');
  for(let j=i;j<=n;j++)Q[i][j]/=v;
  for(let j=0;j<n;j++)if(j!==i){
   const t=Q[j][i];
   for(let k=i;k<=n;k++)Q[j][k]-=t*Q[i][k];
  }
 }
 return Q.map(row=>row[n]);
}
let grid;
export function bins(){
 if(grid)return grid;
 grid=[];
 for(let j=-37;j<=37;j++)for(let k=-37;k<=37;k++){
  const p=pixel(k*step,j*step),f=p.f*p.f;
  // One sample per six-pixel interval. Omit the shadow projected by the physical stop.
  p.basis=[f,...pairs.map(a=>2*f*Math.cos(a.x*p.qx+a.y*p.qy))];grid.push(p);
 }
 return grid;
}
export function image(fit=reference){
 const amps=points.map(p=>amplitude(p,fit));
 return bins().map((pt,j)=>{
  const ideal=scale*field(pt,amps),noise=Math.sqrt(1+ideal)*Math.sin(19.457*j+.07)*.67;
  return {...pt,n:pt.ok?Math.max(0,Math.round(ideal+noise)):null};
 });
}
export function estimate(frame){
 const selected=frame.filter(p=>p.n!==null&&p.ok&&p.r<=.0033);
 const [dc,...products]=solve(selected.map(v=>[v.basis,v.n/scale]));
 const fitRows=pairs.map(({j,k},m)=>[points.map((_,h)=>+(h===j||h===k)),Math.log(products[m])]);
 const logs=solve(fitRows),amps=logs.map(Math.exp);
 // Fit six independent sites. Reserve the seventh recovered amplitude for a profile check.
 const rows=points.slice(0,-1).map(([x,y],j)=>[[1,x,y,x*x,y*y],logs[j]]);
 const [b,u,v,xx,yy]=solve(rows),x0=-u/(2*xx),y0=-v/(2*yy);
 const wx=Math.sqrt(-2*Math.LN2/xx),wy=Math.sqrt(-2*Math.LN2/yy);
 const fit={x0,y0,wx,wy};
 const peak=Math.exp(b-xx*x0*x0-yy*y0*y0),pred=points.map(p=>peak*amplitude(p,fit));
 const check=Math.abs(pred.at(-1)-amps.at(-1))/amps.at(-1);
 return {dc,products,amps,logs,fit,peak,pred,check,N:selected.length};
}
let cache;
export function result(){
 if(!cache){const frame=image();cache={frame,...estimate(frame)};}
 return cache;
}

export const endStages=["auPulse","auGmd","auAtt","auMonitor","auPM1","auPM2","auRuling","auSlit","auSplit","auRoute","auKB","auVertical","auHorizontal","auStage","auFoil","auSpheres","auWeights","auSingle","auEnvelope","auPair","auPhase","auSum","auFar","auStop","auArray","auImage","auMask","auBasis","auSolve","auLog","auSamples","auFit","auCenter","auAx","auAy","auIntensity","auCheck","auClose"];
const up=unit([-.26,.79,1]),side=unit([-.14,.25,1]),line=unit([-.57,.47,1]),over=unit([-.18,1,.23]),tilt=unit([.32,.28,1]);
const panel=unit(add(mul(H,.235),mul(D,-1))),direct=mul(D,-1),front=unit([-.79,.242,.58]);
const mid=mix(P,det,.5);
const rails=[
 [4,2.2,up],[13,10.4,up],[21,8.1,side],[41,16.2,up],[56.11,11.52,line],
 [60.4,3.15,over],[65.19,1.18,over],[67.4,2.17,up],[71.3,2.45,side],[76.72,3.21,up],
 [116.99,6.42,up],[117.745,.83,line],[118.258,.918,side],[119.15,1.43,over],
 [P,.243,line],[P,.028,front],[P,.00572,panel],[P,.00518,direct],[P,.00518,direct],
 [P,.00528,direct],[P,.00541,panel],[P,.00573,front],[P,.0111,line],
 [mid,.468,side],[block,.018,side],[det,.111,panel],[det,.016,direct],
 [det,.014,direct],[det,.014,direct],[det,.014,direct],[det,.014,panel],
 [P,.00584,panel],[P,.00594,direct],[P,.00589,direct],[P,.00562,direct],
 [P,.00562,direct],[P,.00565,direct],[P,.00697,panel],[mid,1.12,up]
];
const vias={
 0:[[.51,9,10]],1:[[.49,16,.93]],2:[[.47,30.5,6.2]],3:[[.45,46,1.13]],
 4:[[.44,59,.845]],5:[[.51,63,5.414],[.89,65,.74]],6:[[.32,65,.572],[.7,reader,1.763]],
 7:[[.57,70,.601]],8:[[.31,73,1.23],[.75,76,1.42]],9:[[.29,86,24],[.56,99,34],[.82,112,16]],
 10:[[.33,117.34,2.54],[.73,117.5,.674]],11:[[.47,118,.692]],12:[[.47,118.5,.69]],
 13:[[.44,119.7,1.27]],14:[[.46,P,.091]],15:[[.49,P,.011]],22:[[.34,P,.057],[.68,mix(P,det,.36),.312]],
 23:[[.38,mix(P,det,.86),.312],[.72,block,.053]],24:[[.45,block,.068,front],[.8,det,.112,panel]],
 25:[[.33,det,.026],[.62,det,.016]],30:[[.27,det,.159,front],[.52,mid,.474,side],[.72,P,.126,front],[.9,P,.018,panel]],
 37:[[.27,P,.037,front],[.58,P,.343,line]]
};
export const endEntry={focus:endPort(4),distance:2.2,direction:up};
export const endEnd={focus:mid,distance:1.12,direction:up};
function camera(i,f){
 const A=rails[i],B=rails[i+1];
 const k=[[0,...A],...(vias[i]||[]),[1,...B]].map(([u,x,d,t])=>[u,typeof x==='number'?endPort(x):x,Math.log(d),t||unit(mix(A[2],B[2],u))]);
 const a=pose(f,k),focus=a.focus,s=focus[0];
 return {s,focus,point:focus,direction:a.direction,distance:Math.exp(a.distance)};
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),data=result(),cam=camera(i,f);
 const m=Math.min(6,Math.floor(t*7)),n=Math.min(20,Math.floor(t*21));
 const pair=pairs[i>=27&&i<=29?n:0],x=lerp(.00116,.00333,i>=18&&i<=22&&i%2?1-t:t),y=.000235;
 const sample=pixel(x,y),phase=sample.qx*pair.x+sample.qy*pair.y;
 const cycle=lambda*L/Math.hypot(pair.x,pair.y);
 return {stage,i,f,t,...cam,data,m,n,pair,sample,phase,cycle,transmission:transmission(cam.s),widths:kbEnvelope(cam.s),sum:phasors(sample,i===18?1:i===19||i===20?2:7)};
}
