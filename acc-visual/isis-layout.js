import {clamp,mix,MUON,channelFrame} from './isis-physics.js';
export const LINAC_Z=-42, TS1=[-71,3.2,23],GRAPHITE=[-53,3.2,23],EMU=[-20,3.2,28],STRAIGHT_STOP=[-23,3.2,36],MUON_KICK=[-32,3.2,36],SPLIT=[-6,3.2,23];
export const sample=(fn,n=100)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export const lerp=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f));
export function cubic(a,b,c,d,u){return a.map((v,i)=>(1-u)**3*v+3*(1-u)**2*u*b[i]+3*(1-u)*u*u*c[i]+u**3*d[i]);}
export function tangent(fn,u){const a=fn(clamp(u-.0001)),b=fn(clamp(u+.0001)),v=b.map((x,i)=>x-a[i]),n=Math.hypot(...v)||1;return v.map(x=>x/n);}
const delta=Math.PI/5,r=10.3/delta,R=r+3/Math.tan(Math.PI/10),arc=r*delta,cell=6+arc;
export const RING_MODEL_LENGTH=cell*10;
export function ringPoint(u){u=((u%1)+1)%1;const k=Math.floor(u*10),s=(u*10-k)*cell,theta=-.3*Math.PI+k*delta,N=[Math.cos(theta),Math.sin(theta)],T=[-N[1],N[0]];let x,z;
 if(s<=3){x=R*N[0]+s*T[0];z=R*N[1]+s*T[1];}else if(s<3+arc){const a=theta+(s-3)/r;x=(R-r)*N[0]+3*T[0]+r*Math.cos(a);z=(R-r)*N[1]+3*T[1]+r*Math.sin(a);}else{const a=theta+delta,d=s-cell;x=R*Math.cos(a)-d*Math.sin(a);z=R*Math.sin(a)+d*Math.cos(a);}return [x,0,z];}
export function ringTangent(u){const a=ringPoint(u-.0001),b=ringPoint(u+.0001),v=b.map((x,i)=>x-a[i]),n=Math.hypot(...v);return v.map(x=>x/n);}
export const dipoleIntervals=Array.from({length:10},(_,i)=>[(i+3/cell)/10,(i+(3+arc)/cell)/10]);
export const RF_STATIONS=[... [2,3,4,7,8,9].map(sp=>({sp,h:2,u:sp/10-.6/RING_MODEL_LENGTH})),...[4,5,6,8].map(sp=>({sp,h:4,u:sp/10+.6/RING_MODEL_LENGTH}))];
// ISIS Practical Guide table 3.1. Half drift tubes at both tank ends.
const lengths=[7.58,13.80,14.83,14.95],dtlScale=47.8/lengths.reduce((s,v)=>s+v,0);
let cursor=-62.2;
export const DTL=lengths.map((lengthM,i)=>{
 const n=[57,46,34,30][i],start=cursor,length=lengthM*dtlScale,end=start+length,input=[.665,10,30,50][i],output=[10,30,50,70][i];
 const w=Array.from({length:n},(_,j)=>Math.sqrt(1-(1+mix(input,output,(j+.5)/n)/938.272088)**-2));
 const k=length/w.reduce((s,v)=>s+v,0),gaps=[],tubes=[];
 let x=start;
 for(const a of w){const pitch=k*a;gaps.push({x:x+.5*pitch,pitch});x+=pitch;}
 for(let j=0;j<=n;j++){
  const lo=j===0?start:gaps[j-1].x+.14*gaps[j-1].pitch,hi=j===n?end:gaps[j].x-.14*gaps[j].pitch;
  tubes.push({x:(lo+hi)/2,length:hi-lo,half:j===0||j===n});
 }
 cursor=end+.8;return {start,end,center:start+.5*length,length,lengthM,input,output,gaps,tubes};
});
export function linacState(t){
 const f=clamp(t/20),tank=Math.min(3,Math.floor(f*4)),u=f===1?1:f*4-tank,a=DTL[tank],n=a.gaps.length;
 const v=Math.min(1,u/(tank===3?1:.932))*n,j=Math.min(n-1,Math.floor(v)),phase=v-j,g=a.gaps[j],gap=clamp((phase-.36)/.28);
 const x=u>.932&&tank!==3?mix(a.end,DTL[tank+1].start,(u-.932)/.068):g.x+(phase-.5)*g.pitch;
 return {tank,fraction:f,x,phase,kineticMeV:mix(a.input,a.output,(j+gap)/n),gap,index:j};
}
export const linacPoint=u=>[mix(-78,-12,clamp(u)),0,LINAC_Z];
export function injectionPoint(u){
 const p=ringPoint(0),T=ringTangent(0),q=[-3,1.7,LINAC_Z+3],r=[8,2.54,-24.1];
 if(u<.28)return cubic(linacPoint(1),[-8.5,0,LINAC_Z],[-4.5,1.45,LINAC_Z+.4],q,clamp(u/.28));
 if(u<.78)return cubic(q,[-.3,2.15,LINAC_Z+7.68],[5.3,2.54,-26.8],r,(u-.28)/.5);
 return cubic(r,[9.188,2.54,-22.912],p.map((v,i)=>v-.5*T[i]),p,clamp((u-.78)/.22));
}
export function extractionPoint(u){const p=ringPoint(.1),T=ringTangent(.1);return cubic(p,[p[0]+T[0]*22,5,p[2]+T[2]*22],[12,3.2,23],SPLIT,clamp(u));}
// The two 30 degree horizontal bends are opposite. Relative yaw at the
// splitter and detailed stations are illustrative. The physical path is 143 m.
export const EPB2_LENGTH=143;
export const EPB2_Q=[...Array.from({length:30},(_,i)=>5+i*4),125,127,129,135,137,139];
export const EPB2_H=[31,35,55,67],EPB2_V=[11,27,83,111];
const entry=20*Math.PI/180,sector=Math.PI/12,compress=.64;
function slope(s,a,b){
 const f=x=>x<-.5?0:x>.5?x:(x+.5)**2/2;
 return (f(s-a)-f(s-b))/(b-a);
}
export function epb2Station(s){
 s=clamp(s,0,143);let h=0,x=SPLIT[0],z=SPLIT[2],rest=s;
 const y=-1.526*slope(s,11,27)+.87*slope(s,83,111);
 for(const [d,k] of [[1.8,entry],[28.2,0],[2,sector],[2,0],[2,sector],[18,0],[2,-sector],[10,0],[2,-sector],[75,0]]){
  const l=Math.min(rest,d);
  if(k){
   const g=h+l*k/d;
   x-=compress*(Math.sin(g)-Math.sin(h))*d/k;z+=compress*(Math.cos(h)-Math.cos(g))*d/k;
   h=g;
  }else{x-=compress*Math.cos(h)*l;z+=compress*Math.sin(h)*l;}
  rest-=l;if(rest<=0)break;
 }
 return {x,z,y,h,position:[x,3.2+y*3.2/.656,z]};
}
export const TS2=epb2Station(143).position;
export const TS2_T=[-Math.cos(entry),0,Math.sin(entry)];
export function epbPoint(branch,u){return branch==='ts1'?lerp(SPLIT,TS1,clamp(u)):epb2Station(143*clamp(u)).position;}

export function packet(p,T,n=50,length=.5,radius=.05){const A=Math.abs(T[1])<.9?[T[2],0,-T[0]]:[1,0,0],norm=Math.hypot(...A);return Array.from({length:n},(_,i)=>{const a=i*2.399,x=((i+.5)/n-.5)*length,y=radius*Math.sin(a),z=radius*Math.cos(a);return p.map((q,k)=>q+T[k]*x+A[k]/norm*y+(k===1?z:0));});}
export function twoBunches(turn,f=1){if(f<=0)return [];return [0,.5].flatMap(offset=>packet(ringPoint(turn+offset),ringTangent(turn+offset),50,.2+.8*f,.045));}
export function extractedParticle(t,bunch=0,branch='ts1'){const q=t-3-bunch*1.2;if(q<0){const u=.1+q/2.4;return {phase:'ring',position:ringPoint(u),direction:ringTangent(u)};}if(q<6){const u=q/6;return {phase:'transport',position:extractionPoint(u),direction:tangent(extractionPoint,u)};}if(q<14){const u=(q-6)/8,fn=u=>epbPoint(branch,u);return {phase:'transport',position:fn(u),direction:tangent(fn,u)};}return null;}
export function muonPoint(branch,u){
 u=clamp(u);const sign=branch==='emu'?-1:1;
 if(u<.18)return [-53,3.2,mix(23,28,u/.18)];
 if(u<.38){const a=(u-.18)/.2*Math.PI/2;return [-45-8*Math.cos(a),3.2,28+8*Math.sin(a)];}
 if(u<=.52)return [mix(-45,-32,(u-.38)/.14),3.2,36];
 if(branch==='closed')return lerp(MUON_KICK,STRAIGHT_STOP,(u-.52)/.48);
 const exit=[-20,3.2,36+sign*8],near=[-24.8,3.2,36+sign*4.4];
 if(u>=.8)return lerp(near,exit,(u-.8)/.2);
 return cubic(MUON_KICK,[-29.3,3.2,36],[-26.4,3.2,36+sign*3.2],near,(u-.52)/.28);
}
// Local +z follows the accepted EMU pulse. +x points right from downstream.
export const muonVector=v=>[-.6*v[0]+.8*v[2],v[1],-.8*v[0]-.6*v[2]];
export const muonLocal=p=>EMU.map((v,i)=>v+muonVector(p)[i]);
export function detectorChannelPoint(i){
 const d=channelFrame(i);return muonLocal([MUON.detectorRadius*d.x,MUON.detectorRadius*d.y,d.z]);
}
export function guidePoint(i,u){
 const {x,y,z,ring,sign}=channelFrame(i),r=2.48-.36*ring;
 return cubic(detectorChannelPoint(i),muonLocal([r*x,r*y,z]),muonLocal([r*x,r*y,sign*1.92]),muonLocal([r*x,r*y,sign*2.23]),u);
}
export function pmtPoint(i,s,dy=0,dx=0){
 const end=guidePoint(i,1),v=muonVector([dx,dy,s*channelFrame(i).sign]);return end.map((p,j)=>p+v[j]);
}
export const MUON_EVENT=36;
export const muonTravel=t=>mix(.18*(3.25/5),.8,clamp(t/24));
