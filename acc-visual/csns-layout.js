import {clamp,mix,rampProgress,bankPathM} from './csns-physics.js';
export const INJECTION_U=0,EXTRACTION_U=.5;
const segments=[];let length=0,x=0,z=0,angle=0;
const quarterMagnets=[];
function section(size,bend=0){const s={start:length,length:size,x,z,angle,bend};segments.push(s);if(bend){const r=size/bend;x+=r*(Math.sin(angle+bend)-Math.sin(angle));z+=r*(Math.cos(angle)-Math.cos(angle+bend));}else{x+=size*Math.cos(angle);z+=size*Math.sin(angle);}length+=size;angle+=bend;return s;}
function tripletDrift(size,positions){const s=section(size);for(const d of positions)quarterMagnets.push({type:'quadrupole',s:s.start+d,length:.5});}
// Illustrative 56.98 m quarters with 11 m of uninterrupted straight.
tripletDrift(10.5,[6.05,7.37,8.69]);
for(let pair=0;pair<3;pair++){for(let j=0;j<2;j++){const s=section(2.62,Math.PI/12);quarterMagnets.push({type:'dipole',s:s.start+1.31,length:2.62});if(j===0)section(1.1);}if(pair<2)tripletDrift(8.48,[2.92,4.24,5.56]);}
tripletDrift(10.5,[1.81,3.13,4.45]);
export const QUARTER_LENGTH=length,RING_LENGTH=4*length,RING_RADIUS=x;
function localPoint(s){const q=segments.find(p=>s<=p.start+p.length+1e-10)||segments.at(-1),d=clamp(s-q.start,0,q.length),k=q.bend/q.length;return k?[q.x+(Math.sin(q.angle+k*d)-Math.sin(q.angle))/k,0,q.z+(Math.cos(q.angle)-Math.cos(q.angle+k*d))/k]:[q.x+d*Math.cos(q.angle),0,q.z+d*Math.sin(q.angle)];}
export function ringPoint(u){const f=((u%1)+1)%1*4,cell=Math.floor(f),a=cell*Math.PI/2,p=localPoint((f-cell)*QUARTER_LENGTH);return [RING_RADIUS*Math.sin(a)+p[0]*Math.cos(a)-p[2]*Math.sin(a),0,-RING_RADIUS*Math.cos(a)+p[0]*Math.sin(a)+p[2]*Math.cos(a)];}
export function tangent(fn,u){const a=fn(u-.00001),b=fn(u+.00001),v=b.map((q,i)=>q-a[i]),n=Math.hypot(...v);return v.map(q=>q/(n||1));}
export const ringTangent=u=>tangent(ringPoint,u);
export const ringMagnets=Array.from({length:4},(_,cell)=>quarterMagnets.map(m=>({...m,u:(cell*QUARTER_LENGTH+m.s)/RING_LENGTH}))).flat();
export const RF_LOCATIONS=[...Array.from({length:8},(_,i)=>({type:'ferrite',u:.75+(-4.55+i*.74)/RING_LENGTH})),...Array.from({length:3},(_,i)=>({type:'MA',u:.75+(2.17+i*1.06)/RING_LENGTH}))];
export const KICKER_U=Array.from({length:8},(_,i)=>EXTRACTION_U+(-5.26+i*.54)/RING_LENGTH);
export const LINAC_Z=-RING_RADIUS-13;
export function linacPoint(u){return [mix(-92,-32,clamp(u)),0,LINAC_Z];}
export function foilPoint(){return [0,0,-RING_RADIUS-1.0];}
const bezier=(a,b,c,d,u)=>{u=clamp(u);const v=1-u;return a.map((x,i)=>v*v*v*x+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i]);};
export function injectionPoint(u){return bezier(linacPoint(1),[-18,0,LINAC_Z],[-13,0,foilPoint()[2]],foilPoint(),u);}
export const TARGET=[-63,0,RING_RADIUS+14],MODERATOR=[-64.2,2.1,RING_RADIUS+14],SAMPLE=[MODERATOR[0],MODERATOR[1],MODERATOR[2]+30];
export function extractionPoint(u){return bezier([0,1.1,RING_RADIUS],[-18,1.1,RING_RADIUS],[-46,0,TARGET[2]],TARGET,u);}
export function neutronPoint(u){return MODERATOR.map((v,i)=>mix(v,SAMPLE[i],clamp(u)));}
export function detectorPoint(twoTheta,azimuth=0,radius=3*bankPathM(twoTheta)){const a=twoTheta*Math.PI/180;return [SAMPLE[0]+radius*Math.sin(a)*Math.cos(azimuth),SAMPLE[1]+radius*Math.sin(a)*Math.sin(azimuth),SAMPLE[2]+radius*Math.cos(a)];}
export const sample=(fn,n=160)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function packet(p,t=[1,0,0],count=32,extent=.45,radius=.07){const n=Math.hypot(t[0],t[2])||1,side=[-t[2]/n,0,t[0]/n];return Array.from({length:count},(_,i)=>{const a=i*2.399,r=radius*Math.sqrt((i+.5)/count),s=((i%8)/7-.5)*extent;return p.map((v,k)=>v+s*t[k]+r*side[k]*Math.cos(a)+(k===1?r*Math.sin(a):0));});}
export function injectionBumpPoint(u,f){const p=ringPoint(u),t=ringTangent(u),wrapped=((u+.5)%1+1)%1-.5,s=wrapped*RING_LENGTH,a=1-clamp(f),offset=Math.exp(-((s/1.14)**4))*(a+.12*s*a*(1-a));return [p[0]+t[2]*offset,0,p[2]-t[0]*offset];}
export function rampBunchU(f,bunch=0){return INJECTION_U+(8.5-8/RING_LENGTH)*rampProgress(f)+bunch*.5;}
export const hitSecond=bunch=>8/RING_LENGTH/.125+4*bunch+20;
export function extractedBunch(t,bunch){
 const age=t-hitSecond(bunch)+20;
 if(age<0){
  const u=EXTRACTION_U+age*.125,p=ringPoint(u),s=clamp((u-KICKER_U[0])/(EXTRACTION_U-KICKER_U[0]));
  p[1]=1.1*s*s*(3-2*s);
  const [tx,,tz]=ringTangent(u),ty=6.6*s*(1-s)/5.26,n=Math.hypot(1,ty);
  return {position:p,phase:'ring',tangent:[tx/n,ty/n,tz/n]};
 }
 if(age>20)return null;
 const f=clamp(age/20);return {position:extractionPoint(f),phase:'transport',tangent:tangent(extractionPoint,clamp(f,.0001,.9999))};
}
