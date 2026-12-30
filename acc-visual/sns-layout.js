import {clamp,mix,accumulatorState} from './sns-physics.js';
export const LINAC_Z=48,RING_RADIUS=19,QUARTER=62,RING_LENGTH=248;
export const sample=(fn,n=120)=>Array.from({length:n+1},(_,i)=>fn(i/n));
// Ring longitudinal station in metres. Straight and arc lengths are physical,
// transverse hardware is enlarged. One arc contains eight 11.25 degree bends.
const arc=[],bendLength=2.2,cell=34/8,angle=Math.PI/16;
let ax=0,az=-14,a=0;
for(let j=0;j<8;j++){
 const d=(cell-bendLength)/2;
 ax+=d*Math.sin(a);az-=d*Math.cos(a);arc.push({x:ax,z:az,a});
 ax+=(Math.cos(a)-Math.cos(a+angle))*bendLength/angle;
 az-=(Math.sin(a+angle)-Math.sin(a))*bendLength/angle;
 a+=angle;ax+=d*Math.sin(a);az-=d*Math.cos(a);
}
const scale=RING_RADIUS/(14+ax);
export function ringPoint(u){
 const f=((u%1)+1)%1*4,q=Math.floor(f),s=(f-q)*QUARTER;let x,z;
 if(s<=14){x=-RING_RADIUS;z=-scale*s;}
 else if(s<48){
  const j=Math.floor((s-14)/cell),b=arc[j],v=s-14-j*cell-(cell-bendLength)/2,l=clamp(v,0,bendLength),k=b.a+l*angle/bendLength;
  x=-RING_RADIUS+scale*(b.x+(Math.cos(b.a)-Math.cos(k))*bendLength/angle+(v-l)*Math.sin(k));
  z=scale*(b.z-(Math.sin(k)-Math.sin(b.a))*bendLength/angle-(v-l)*Math.cos(k));
 }else{x=(s-62)*scale;z=-RING_RADIUS;}
 const h=q*Math.PI/2;return [x*Math.cos(h)-z*Math.sin(h),0,x*Math.sin(h)+z*Math.cos(h)];
}
export function tangent(fn,u){const a=fn(u-.00001),b=fn(u+.00001),d=b.map((v,i)=>v-a[i]),n=Math.hypot(...d)||1;return d.map(v=>v/n);}
export const ringTangent=u=>tangent(ringPoint,u);
const straightQuads=[[-10.6,-8.9,8.9,10.6],[-10.6,-8.9,8.9,10.6],[-7.7,-6.55,6.55,7.7],[-10.6,-8.9,8.9,10.6]];
export const ringMagnets=Array.from({length:4},(_,q)=>[
 ...Array.from({length:8},(_,i)=>({type:'dipole',u:(q*QUARTER+14+(i+.5)*cell)/RING_LENGTH})),
 ...[...straightQuads[q],...Array.from({length:9},(_,i)=>14+i*cell)].map(s=>({type:'quadrupole',wide:q===2&&s<0,u:(q*QUARTER+s)/RING_LENGTH})),
 ...[0,2,4,6,8].map(j=>({type:'sextupole',u:(q*QUARTER+14+j*cell+(j===8?.61:-.61))/RING_LENGTH}))]).flat();
export const RF_U=[-5.7,-1.9,1.9,5.7].map(s=>.75+s/RING_LENGTH);
export const KICKER_U=Array.from({length:14},(_,i)=>.5+(i<7?-13.52+.799*i:-5.72+.61*(i-7))/RING_LENGTH);
export const extractionKickY=u=>{const f=clamp((u-KICKER_U[0])/(.5-KICKER_U[0]));return -f*f*(3-2*f);};
export const linacPoint=u=>[mix(-143,-34,clamp(u)),0,LINAC_Z];
export const foilPoint=()=>[-20,0,0];
// Eight equal HEBT sectors total 90 degrees. Long drifts are compressed.
const HARC=6*Math.PI,HEND=2+HARC,HLEN=HEND+36;
export const HEBT_DIPOLES=Array.from({length:8},(_,i)=>(2+HARC*(i+.5)/8)/HLEN);
export const HEBT_Q=Array.from({length:9},(_,i)=>(2+HARC*i/8)/HLEN).concat([6,11,16,21,26,30].map(d=>(HEND+d)/HLEN));
export function injectionPoint(u){
 const s=HLEN*clamp(u);
 if(s<2)return [-34+s,0,LINAC_Z];
 if(s>=HEND)return [-20,0,HLEN-s];
 const a=(s-2)/12;return [-32+12*Math.sin(a),0,36+12*Math.cos(a)];
}
// Lambertson and the second horizontal bend have the same polarity.
const bend=16.8*Math.PI/180;
export const RTBT_LENGTH=74,RTBT_BEND=33/RTBT_LENGTH;
export function extractionPoint(u){
 let x=19,z=0,h=0,s=RTBT_LENGTH*clamp(u),y=-1;
 for(const [d,k] of [[1.8,bend],[30,0],[2.4,bend],[39.8,0]]){
  const f=Math.min(d,s);if(k){const h1=h+k*f/d;x+=(Math.cos(h)-Math.cos(h1))*d/k;z+=(Math.sin(h1)-Math.sin(h))*d/k;h=h1;}
  else{x+=f*Math.sin(h);z+=f*Math.cos(h);}
  s-=f;if(s<=0)break;
 }
 return [x,y,z];
}
export const TARGET=extractionPoint(1),RTBT_AXIS=[Math.sin(2*bend),0,Math.cos(2*bend)];
export const tankPoint=(x,y,z)=>[TARGET[0]+x*RTBT_AXIS[0]-z*RTBT_AXIS[2],TARGET[1]+y,TARGET[2]+x*RTBT_AXIS[2]+z*RTBT_AXIS[0]];
export const MODERATOR=tankPoint(-1,-2.1,0),SAMPLE=MODERATOR.map((v,i)=>v+(i===2?27.2:0));
export const neutronPoint=u=>MODERATOR.map((v,i)=>mix(v,SAMPLE[i],clamp(u)));
export const detectorPoint=(angleDeg,y=0)=>{const a=angleDeg*Math.PI/180;return [SAMPLE[0]+6*Math.sin(a),SAMPLE[1]+y,SAMPLE[2]+6*Math.cos(a)];};
export function packet(p,t=[1,0,0],count=30,extent=.4,radius=.045){const n=Math.hypot(t[0],t[2])||1,side=[-t[2]/n,0,t[0]/n];return Array.from({length:count},(_,i)=>{const a=i*2.399,r=radius*Math.sqrt((i+.5)/count),s=((i%10)/9-.5)*extent;return p.map((v,k)=>v+s*t[k]+r*side[k]*Math.cos(a)+(k===1?r*Math.sin(a):0));});}
export function paintingPoint(u,f){const p=ringPoint(u),s=((u+.5)%1+1)%1-.5,offset=Math.exp(-((s*RING_LENGTH/3)**4))*(1-clamp(f));p[0]-=offset;return p;}
export function ringProtons(turn,f=1,span=1-accumulatorState(f).gapFraction,kick=false){const n=Math.max(3,Math.round(280*clamp(f)));return Array.from({length:n},(_,i)=>{const p=paintingPoint(turn-span*i/(n-1),f);if(kick)p[1]=extractionKickY(turn-8-span*i/(n-1));else p[1]+=.025*Math.sin(i*2.4);return p;});}
export function deliveredProtons(t){
 const span=1-accumulatorState(1).gapFraction,pp=[];
 for(let i=0;i<280;i++){
  const p=extractedProton(t,span*i/279);if(!p)continue;
  const r=clamp((t-5*span*i/279-20)/4);
  if(r>0){
   const side=.38*r*Math.sin(2.399*i);
   p.position[0]-=side*RTBT_AXIS[2];p.position[2]+=side*RTBT_AXIS[0];p.position[1]+=.106*r*Math.cos(i*1.94);
  }
  pp.push(p.position);
 }
 return pp;
}
export function extractedProton(t,bunchFraction){const delay=clamp(bunchFraction,0,.77)*5,age=t-delay;if(age<0){const u=.5+age/5,p=ringPoint(u);p[1]=extractionKickY(u);return {position:p,tangent:ringTangent(u),phase:'ring'};}if(age>24)return null;const u=age/24;return {position:extractionPoint(u),tangent:tangent(extractionPoint,clamp(u,.00001,.99999)),phase:'transport'};}
// Longitudinal distances are compressed. Tube/gap geometry and energy readout use the same stations.
export const WARM_TANKS=Array.from({length:10},(_,i)=>({type:i<6?'DTL':'CCL',center:-124+i*2.9,length:2.5,index:i}));
export const WARM_GAPS=WARM_TANKS.flatMap(t=>Array.from({length:6},(_,i)=>({x:t.center-1.0+i*.4,type:t.type,tank:t.index})));
export const SCL_MODULES=Array.from({length:30},(_,i)=>{const beta=i<11?.61:.81,n=i<11?3:4,center=-92+i*1.85;return {index:i,center,beta,ppu:i>=23,cavities:Array.from({length:n},(_,j)=>({x:center+(j-(n-1)/2)*.34,beta}))};});
export const SCL_GAPS=SCL_MODULES.flatMap(m=>m.cavities.flatMap(c=>Array.from({length:6},(_,j)=>({x:c.x+(j-2.5)*.045,beta:c.beta,module:m.index}))));
export function linacState(stage,t){const warm=stage==='warm',duration=warm?20:22,f=clamp(t/duration),start=warm?-126.8:-94.5,end=warm?-94.5:-34,x=mix(start,end,f),gaps=warm?WARM_GAPS:SCL_GAPS,n=gaps.filter(g=>g.x<=x).length;let kineticMeV;
 if(warm){const dtl=WARM_GAPS.filter(g=>g.type==='DTL'),n1=dtl.filter(g=>g.x<=x).length,n2=n-n1;kineticMeV=2.5+(86.8-2.5)*n1/dtl.length+(186-86.8)*n2/(gaps.length-dtl.length);}else{const passed=gaps.filter(g=>g.x<=x),n1=passed.filter(g=>g.module<11).length,n2=passed.filter(g=>g.module>=11&&g.module<23).length,n3=passed.filter(g=>g.module>=23).length;kineticMeV=186+205*n1/198+609*n2/288+300*n3/168;}
 return {x,kineticMeV,passedGaps:n,fraction:f};
}
