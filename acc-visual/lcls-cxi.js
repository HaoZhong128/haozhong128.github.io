// Distances in m on the HXR-exit tangent, y up and z transverse.
// Diffraction uses mm at the detector and nm at the sample.
import {TAU,rad,unit,add,sub,mul,mix,ease,lerp,clamp,pose} from './lcls-time.js';
const axis=[1,0,0],lateral=[0,0,1],w=Math.SQRT1_2;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[u,v,q])=>[y*q-z*v,z*u-x*q,x*v-y*u];
const step=(p,d,x)=>add(p,mul(d,(x-p[0])/d[0]));
export const reflect=(d,n)=>sub(d,mul(n,2*dot(d,n)));
const v1=[0,-w,-w],v2=[0,w,-w],ip=380,source=-60,energy=8,lambda=1.239841984/energy;
const mirrors=[];
function mirror(id,x,angle,plane,length){
 const prev=mirrors.at(-1),d=prev?.out||axis;
 const p=step(prev?.p||[0,0,0],d,x),out=unit(add(mul(d,Math.cos(2*angle)),mul(plane,Math.sin(2*angle))));
 const n=unit(sub(out,d));
 mirrors.push({id,x,angle,plane,n,d,out,p,length,t:unit(add(d,out))});
}
mirror('M1H',92.4,.0021,lateral,1);
mirror('M2H',103.7,.0021,[Math.sin(.0042),0,-Math.cos(.0042)],1);
mirror('KB1a',371.3,.00335,v1,.35);
mirror('KB1b',371.7,.00335,v2,.35);
function previous(x){for(let j=3;j>=0;j--)if(x>=mirrors[j].x)return mirrors[j];return null;}
export function cxiPort(x){
 const m=previous(x);return m?step(m.p,m.out,x):[x,0,0];
}
export const cxiPath={mirrors,at:cxiPort,dir:x=>previous(x)?.out||axis,C:381.28};
const centre=cxiPort(ip),out=mirrors[3].out,L=.5,pitch=.075,hole=9;
const sensor=add(centre,mul(out,L)),H=unit(cross(out,[0,1,0])),V=unit(cross(H,out));
export const detectorAt=(h,v)=>add(sensor,add(mul(H,h*.001),mul(V,v*.001)));
const radius=8,firstAngle=18*rad,finalAngle=68*rad,Ng=8e3;
const factor=TAU/(lambda*L*1000),firstZero=4.49340945791/(radius*factor);
const grating=135.2,crystal=139.8,gratingNm=100,gratingAngle=Math.asin(lambda/gratingNm),bragg=Math.asin(lambda/(2*.31356));
export const xppAt=x=>add(cxiPort(x),[0,0,Math.max(0,Math.min(crystal,x)-grating)*Math.tan(gratingAngle)+Math.max(0,x-crystal)*Math.tan(gratingAngle+2*bragg)]);
const branch=(id,list)=>({id,points:list.map(([x,z])=>[x,0,cxiPort(123)[2]+z])});
// Alternate XRT configurations. One movable mirror serves MFX or MEC.
// A 600 mm offset double crystal serves XCS, with the first crystal
// approximately 44 m upstream of its sample. Branch ends are indicative.
const sharedXRT=215,alt=(id,end,angle)=>branch(id,[[sharedXRT,0],[end,(end-sharedXRT)*Math.tan(angle)]]);
export const cxiBranches=[
 branch('XCS',[[316,0],[316+.6/Math.tan(2*bragg),-.6],[360,-.6]]),
 alt('MFX',370,.0055),alt('MEC',400,.00275)
];
const foils=Array.from({length:10},(_,j)=>({x:316.26+.127*j,um:20*2**j,inserted:j===0||j===2}));
export const transmission=um=>Math.exp(-64.68*2.329*um*1e-4);
const rotations=[[1,0],[0,1],[-1,0],[0,-1]];
const modules=Array.from({length:8},(_,i)=>{
 const [c,s]=rotations[i>>1],x=-3.75,y=4.5+(i%2)*39.15;
 const at=(a,b)=>[c*(x+a)-s*(y+b),s*(x+a)+c*(y+b)];
 return {i,c,s,x,y,at,W:1024*pitch,H:512*pitch};
});
export const CXI={energy,ip,source,lambda,L,radius,pitch,hole,H,V,out,v1,v2,centre,sensor,firstZero,firstAngle,finalAngle,modules,
 grating,crystal,gratingNm,gratingAngle,bragg,foils,rate:60,selected:30,slit:76.1,gas:78.1,picker:318.36,lens:320,guard:369.95,Ng};
export function detectorPixel(h,v){
 for(const m of modules){
  const x=m.c*h+m.s*v-m.x,y=m.c*v-m.s*h-m.y;
  if(x<0||x>=m.W||y<0||y>=m.H)continue;
  const col=Math.floor(x/pitch),row=Math.floor(y/pitch),[a,b]=m.at((col+.5)*pitch,(row+.5)*pitch);
  return {index:m.i,col,row,h:a,v:b};
 }
 return null;
}
export const sourceWidth=x=>Math.hypot(60e-6,(x-source)*2e-6);
export function rayWidth(x,j=0){
 const m=mirrors[j+2];
 if(x<m.x)return sourceWidth(x);
 const waist=1.3e-6;
 const span=x<ip?Math.sqrt(sourceWidth(m.x)**2-waist**2)/(ip-m.x):.00012;
 return Math.hypot(waist,(ip-x)*span);
}
export const form=u=>Math.abs(u)<.0002?1-u*u/10:3*(Math.sin(u)-u*Math.cos(u))/(u*u*u);
export const fringe=d=>lambda*L*1000/d;
export const profile=r=>form(radius*factor*r)**2;
export function spherePair(h,v,d=50,phi=firstAngle){
 const phase=factor*d*(h*Math.cos(phi)+v*Math.sin(phi));
 return profile(Math.hypot(h,v))*.5*(1+Math.cos(phase));
}
// One synthetic intensity per live pixel. Changing the direction of a cut
// does not generate a second observation for the same pixel.
function expose(p,d,phi){
 const expected=Ng*spherePair(p.h,p.v,d,phi);
 const key=p.index*524288+p.row*1024+p.col+13;
 const noise=.57*Math.sin(key*8.31)+.42*Math.cos(key*2.1);
 return {...p,r:Math.hypot(p.h,p.v),y:Math.max(0,Math.round(expected+Math.sqrt(expected)*noise))};
}
export function samplePlane(d,phi){
 const points=[];
 for(let j=-24;j<=24;j++)for(let k=-24;k<=24;k++){
  const p=detectorPixel(k*.32,j*.32);
  if(p&&Math.hypot(p.h,p.v)<7.45)points.push(expose(p,d,phi));
 }
 return points;
}
function mismatch(pixels,phi){
 const bins=pixels.map(({h,v,y})=>[Ng*profile(Math.hypot(h,v))*.5,factor*(h*Math.cos(phi)+v*Math.sin(phi)),y]);
 return d=>{
  let sum=0;
  for(const [a,k,y] of bins)sum+=(a*(1+Math.cos(k*d))-y)**2;
  return Math.sqrt(sum/bins.length);
 };
}
// Estimate the direction (modulo 180 degrees) and separation jointly.
export function solvePair(pixels){
 let best={err:Infinity};
 const consider=(angle,dMin,dMax,step)=>{
  const phi=((angle+180)%180)*rad,error=mismatch(pixels,phi);
  for(let d=dMin;d<=dMax;d+=step){
   const err=error(d);if(err<best.err)best={d,phi,err};
  }
 };
 for(let a=0;a<180;a+=4)consider(a,35,95,2);
 const D=best.d,A=best.phi/rad;
 for(let j=-16;j<=16;j++)consider(A+j/4,Math.max(35,D-3),Math.min(95,D+3),.5);
 return best;
}
export const planePixels=samplePlane(72,finalAngle);
export const fitPair=solvePair(planePixels);
export const residual=mismatch(planePixels,fitPair.phi);
export const scan=Array.from({length:121},(_,i)=>{const d=35+i*.5;return {d,err:residual(d)};});
const best=scan.reduce((a,b)=>a.err<b.err?a:b).d;
export const fitSpacing=()=>best;
// This line illustrates the fit direction. The RMS uses all sampled
// active pixels, not only the line. Missing modules never contribute zeros.
export const fitData=[];
for(let row=0;row<204;row++){
 const r=4.1+row*pitch;
 const p=detectorPixel(r*Math.cos(fitPair.phi),r*Math.sin(fitPair.phi));
 if(!p||fitData.at(-1)?.h===p.h&&fitData.at(-1)?.v===p.v)continue;
 fitData.push(expose(p,72,finalAngle));
}
export const cxiStages=['cxiFee','cxiGas','cxiH1','cxiH2','cxiXPP','cxiTunnel','cxiHutches','cxiAttenuate','cxiPick','cxiGuards','cxiKB1','cxiKB2','cxiWaist','cxiInject','cxiExpose','cxiScatter','cxiDamage','cxiFlight','cxiSensor','cxiFringes','cxiRotate','cxiSpacing','cxiFit'];
const from=[-.27,.75,1],plan=[-.1,1,.18],near=[-.19,.74,.74],side=[-.35,.4,1],view=[-.92,.39,.5],face=[-1,.025,.045];
const shot=(p,d,v=near)=>[p,d,v],opt=(x,d,v)=>shot(cxiPort(x),d,v);
const sample=(d,v=side)=>shot(centre,d,v),detector=(d,v=face)=>shot(sensor,d,v);
const xs=[65,76.54,78.81,94.25,104.84,141.15,246,315.54,317.86,321.28,370.95,371.5,372.12,379.9967];
const frames=[opt(65,8,from),opt(xs[1],1.41),opt(xs[2],2.18),opt(xs[3],5.72,plan),opt(xs[4],3.91,plan),
 opt(xs[5],4.8),opt(xs[6],37.1,plan),opt(xs[7],6.1),opt(xs[8],2.62),opt(xs[9],4.82),
 opt(xs[10],1.62),opt(xs[11],.83),opt(xs[12],1.15),sample(.029),sample(.016,side),sample(.014,near),
 sample(.027,near),sample(.067,side),detector(.345,view),detector(.292),detector(.058),detector(.058),detector(.058),detector(.285)];
const asView=([focus,distance,direction])=>({focus,distance,direction:unit(direction)});
export const cxiEntry=asView(frames[0]),cxiEnd=asView(frames.at(-1));
const key=(t,d,v=near)=>[t,d,v];
export function cxiState(stage,f){
 const i=cxiStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);
 const t=ease(f),a=frames[i],b=frames[i+1];
 let u=t,keys=[],x=i<=12?lerp(xs[i],xs[i+1],u):ip;
 // Place a gentle hold over small devices amid long vacuum drifts.
 const travel=knots=>{
  const j=knots.findIndex(k=>f<=k[0]);
  const [t0,x0]=j>0?knots[j-1]:[0,xs[i]],[t1,x1]=knots[j];
  return lerp(x0,x1,ease(f,t0,t1));
 };
 if(i===0){x=travel([[.51,75.61],[1,xs[1]]]);keys=[key(.24,9.4),key(.57,1.45),key(.79,.86)];}
 if(i===1)keys=[key(.4,1.29),key(.73,1.08)];
 if(i===2){x=travel([[.47,91.86],[.84,92.98],[1,xs[3]]]);keys=[key(.21,11.3,plan),key(.48,1.23,plan),key(.72,.86,plan),key(.83,1.81,plan)];}
 if(i===3){x=travel([[.55,103.09],[.88,104.18],[1,xs[4]]]);keys=[key(.28,11,plan),key(.55,1.67,plan),key(.76,.92,plan)];}
 if(i===4){x=travel([[.39,134.66],[.56,135.57],[.81,139.59],[1,xs[5]]]);keys=[key(.19,23,plan),key(.39,1.95,plan),key(.56,2.5,plan),key(.66,6.8,plan),key(.82,1.98,plan)];}
 if(i===5)keys=[key(.2,37.6,plan),key(.51,78.7,plan),key(.79,55.4,plan)];
 if(i===6)keys=[key(.24,81,plan),key(.55,126,plan),key(.81,88,plan)];
 if(i===7)keys=[key(.24,2.5),key(.61,1.62)];
 if(i===8)keys=[key(.27,1.44),key(.47,2.37),key(.76,1.65)];
 if(i===9){x=travel([[.61,369.2],[1,xs[10]]]);keys=[key(.28,53,plan),key(.46,46,plan),key(.65,2.83),key(.85,1.23)];}
 if(i===10||i===11)keys=[key(.25,.76),key(.65,.54)];
 if(i===12){
  x=travel([[.49,379.61],[.74,379.947],[1,xs[13]]]);
  keys=[key(.21,7.33),key(.49,1.18,side),key(.71,.325,side),key(.89,.082,side)];
 }
 const d=i<=20?50:i===21?lerp(50,72,t):72;
 const phi=i<20?firstAngle:i===20?lerp(firstAngle,finalAngle,t):finalAngle;
 const trial=i===22?f<.74?35+Math.round(120*ease(f,0,.74))*.5:lerp(95,best,ease(f,.74,.96)):d;
 const flight=i<15?0:i===15?.006*t:i===16?lerp(.006,.024,t):i===17?lerp(.024,L,t):L;
 const edit=i===13?1-t:0,damage=i<16?0:i===16?t:1;
 const fs=i<14?-80:i===14?-80+80*t:i===15?80*t:80;
 const pulse=Math.exp(-4*Math.LN2*(fs/40)**2);
 const filter=i>7?100:i===7?foils.reduce((z,v)=>z+(v.inserted&&x>=v.x?v.um:0),0):0;
 const point=i<=12?cxiPort(x):i===13?cxiPort(xs[13]):i===14?cxiPort(ip-.0033*(1-t)):add(centre,mul(out,flight));
 let cam;
 if(i<=12){
  const k=[[0,a[1],a[2]],...keys,[1,b[1],b[2]]];
  cam=pose(f,k.map(([u,D,dir])=>[u,point,D,dir]));
  if(i===12)cam.focus=mix(point,centre,ease(f,.86,1));
 }else{
  if(i===13)keys=[[.24,...sample(.052,side)],[.73,...sample(.021,side)]];
  if(i===17)keys=[[.16,...shot(point,.173,side)],[.44,...shot(point,.732,side)],[.63,...shot(point,.78,side)],[.89,...detector(.423,view)]];
  if(i===18)keys=[[.44,...detector(.287,face)]];
  if(i===19)keys=[[.44,...detector(.091)],[.68,...detector(.06)]];
  if(i===22)keys=[[.2,...detector(.086)],[.61,...detector(.064)],[.87,...detector(.117)]];
  cam=pose(f,[[0,...a],...keys,[1,...b]]);
 }
 const slot=i===8?clamp((x-CXI.picker)/(xs[9]-CXI.picker)):0;
 return {stage,i,f,t,...cam,x,d,phi,trial,point,flight,edit,damage,fs,pulse,filter,transmission:transmission(filter),
  width0:rayWidth(x),width1:rayWidth(x,1),read:i<18?0:i===18?ease(f,.07,.83):1,
  width:fringe(d),pulseTime:50*slot,gate:ease(.5-.5*Math.cos(3*Math.PI*slot),.79,.99),scanRadius:lerp(4.5,12,t)};
}
