// Local metres along the tangent out of straight 10, +y up. Each optical
// station uses nominal distance from the centre of the Bloch qEPU.
import {unit,clamp,TAU,rad,sub,add,mul,mix,lerp,ease,pose} from './maxiv-time.js';
const X=[1,0,0],Y=[0,1,0],dot=(a,b)=>a.reduce((p,x,i)=>p+x*b[i],0);
const slide=(a,v,l)=>add(a,mul(v,l)),axis=t=>[Math.cos(t),0,Math.sin(t)];
const along=(a,b,t)=>add(mul(a,Math.cos(t)),mul(b,Math.sin(t)));
const photon=21,lambda=1239.841984/photon,spacing=1250,cff=2.25,off=.042;
const ratio=lambda/spacing;
const cosGI=(Math.sqrt((cff**2-1)**2+cff**2*ratio**2)-ratio)/(cff**2-1);
const gi=Math.acos(cosGI),go=Math.acos(cosGI-ratio),jump=gi+go;
const mirrors=[],slit=27.2,sample=38.2;
function node(id,s,out,L,face=null){
 const prev=mirrors.at(-1),d=prev?.out||X;
 const p=slide(prev?.p||[0,0,0],d,s-(prev?.s||0)),n=face?.n||unit(sub(out,d)),t=face?.t||unit(add(out,d));
 const m={id,s,p,d,out,n,t,L};mirrors.push(m);return m;
}
const F=axis(.087);
const m1=node('M1',14,F,.57);
const m2=node('M2',16-off/Math.sin(jump),along(F,Y,jump),.11);
const grating=node('G',16,F,.096,{t:along(F,Y,go),n:along(F,Y,go-Math.PI/2)});
const m3=node('M3a',17,axis(.023),.51),m4=node('M4a',37.2,axis(-.054),.46);
const m3b=add(m3.p,[0,0,.195]);
function last(s){for(let i=mirrors.length-1;i>=0;i--)if(mirrors[i].s<=s)return mirrors[i];}
export function blochPort(s){const m=last(s);return m?slide(m.p,m.out,s-m.s):[s,0,0];}
export const blochPath={mirrors,at:blochPort,dir:s=>last(s)?.out||X,C:sample};
export const transverse=s=>{const t=blochPath.dir(s);return unit([-t[2],0,t[0]]);};
export const angleOf=E=>go-Math.acos(cosGI-1239.841984/(E*spacing));
export const dispersion=(E,s)=>Math.tan(angleOf(E))*Math.max(0,Math.min(s,slit)-grating.s);
export const passband=(E,opening)=>Math.abs(dispersion(E,slit))<=opening*.5e-6;
export const spectrum=[20.977,20.996,20.999,21,21.001,21.004,21.023];
export function halfSize(s,j,width=20){
 if(s<14)return lerp(j?.000013:.000185,j?.0029:.0058,s/14);
 const a=j?17:14,b=j?.0029:.0058;
 const edge=.5e-6*(j?width:100);
 if(s<=slit)return lerp(b,edge,clamp((s-a)/(slit-a)));
 const broad=j?.0041:.0059;
 if(s<=m4.s)return lerp(edge,broad,(s-slit)/10);
 return lerp(broad,Math.max(edge/10,j?.000005:.000004),s-m4.s);
}
// The plane of the sample and the horizontal deflection axis are held fixed.
const P=blochPort(sample),N=axis(Math.PI-50*rad-.054),U=[N[2],0,-N[0]];
const lens=.294,R=.2,pass=10,work=4.34,centreE=photon-work-.35;
const maxAngle=15,slitLength=.028,span=.079*pass;
export const lab=(u,h=0,v=0)=>add(slide(P,N,u),add(mul(U,h),mul(Y,v)));
const center=lab(lens,R),sensor=lab(lens,R*2),referenceHeight=angle=>angle/maxAngle*(slitLength/2);
export function coords(kinetic,angle,polar=0){
 const binding=photon-work-kinetic,k0=.5123167*Math.sqrt(kinetic);
 return {binding,k:k0*Math.sin(angle*rad),ky:k0*Math.sin(polar*rad)*Math.cos(angle*rad)};
}
export function electron(angle,binding,polar=0){
 const kinetic=photon-work-binding,inAnalyzer=pass+kinetic-centreE,h=referenceHeight(angle);
 const q={angle,polar,kinetic,inAnalyzer,h,...coords(kinetic,angle,polar)};
 return {...q,hit:orbitAt(q,1)};
}
// Inverse-square radial field, tangential entry at R. K0/Ep fixes the
// eccentricity. Angular imaging along the slit is first-order only.
export function orbitRadius(q,phi){
 const e=q.inAnalyzer/pass-1;
 return R*(1+e)/(1+e*Math.cos(phi));
}
export function orbitAt(q,f){
 const phi=Math.PI*clamp(f),r=orbitRadius(q,phi);
 return lab(lens+r*Math.sin(phi),R-r*Math.cos(phi),q.h);
}
export function readHit(p,polar=0){
 const radial=dot(sub(p,center),U),K=pass*2*radial/(R+radial);
 const kinetic=K-pass+centreE,angle=dot(sub(p,sensor),Y)*2*maxAngle/slitLength;
 return {kinetic,angle,polar,...coords(kinetic,angle,polar)};
}
export function lensAt(q,f){
 const u=clamp(f)*lens,v=u*Math.tan(q.angle*rad)/Math.cos(q.polar*rad),h=u*Math.tan(q.polar*rad);
 const w=ease(u,.034,lens*.86);
 return lab(u,h*(1-w)**2,lerp(v,q.h,w));
}
const target=electron(8,.35),E0=.61,A=(E0-.35)/target.k**2,fermi=Math.sqrt(E0/A);
export const modelBand=(k,ky=0)=>E0-A*(k*k+ky*ky);
let seed=626401;
const random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
const noise=()=>Math.sqrt(-2*Math.log(random()))*Math.cos(TAU*random());
function sampleBand(angle,polar){
 const a=angle*rad,b=polar*rad;
 const fraction=.5123167**2*(Math.sin(a)**2+Math.cos(a)**2*Math.sin(b)**2);
 const c=A*fraction;
 return (E0-c*(photon-work))/(1-c);
}
// Illustrative linear phosphor-to-CCD calibration. The analyzer energy
// interval maps to a nonlinear radial range. Invert each pixel centre
// through that same range; a second angle comes from the deflector.
const radiusAt=d=>R*(pass+d)/(pass-d);
export const cameraGrid={columns:1392,rows:1040,min:radiusAt(-span/2),max:radiusAt(span/2)};
export function pixelAt(p){
 const {columns,rows,min,max}=cameraGrid;
 const u=(dot(sub(p,center),U)-min)/(max-min),v=dot(sub(p,sensor),Y)/slitLength+.5;
 return u>=0&&u<1&&v>=0&&v<1?{col:Math.floor(u*columns),row:Math.floor(v*rows)}:null;
}
export function fromPixel(col,row,polar=0){
 const {columns,rows,min,max}=cameraGrid;
 if(!Number.isInteger(col)||!Number.isInteger(row)||col<0||col>=columns||row<0||row>=rows)return null;
 const r=lerp(min,max,(col+.5)/columns),h=((row+.5)/rows-.5)*slitLength;
 const hit=lab(lens,R+r,h),q=readHit(hit,polar);
 return {...q,hit,h,inAnalyzer:pass+q.kinetic-centreE,col,row};
}
export function record(q){
 const p=pixelAt(q.hit);return p?fromPixel(p.col,p.row,q.polar):null;
}
export const events=[record(target)];
while(events.length<2200){
 const angle=29.96*(random()-.5),b=sampleBand(angle,0)+.014*noise();
 if(b<0||Math.abs(.35-b)>span/2)continue;
 const v=record(electron(angle,b));if(v&&v.binding>=0)events.push(v);
}
// A sequence of fixed energy-window cuts, then a narrow slice about EF.
export const fermiMap=Array.from({length:23},(_,j)=>{
 const angle=j-11,strip=[];
 for(let i=0;i<=480;i++){
  const a=i/16-15,b=sampleBand(a,angle)+.005*noise();
  if(b>=0&&Math.abs(.35-b)<=span/2){
    const v=record(electron(a,b,angle));if(v&&v.binding>=0)strip.push(v);
   }
 }
 return {angle,strip,points:strip.filter(q=>q.binding<=.035)};
});
export const BLOCH={photon,lambda,spacing,cff,off,gi,go,jump,slit,sample,P,N,U,Y,m1,m2,grating,m3,m4,m3b,center,sensor,
 lens,R,pass,work,centreE,span,slitLength,maxAngle,target,E0,A,fermi};
export const blochStages=['blFront','blMask','blM1','blCollimate','blM2','blGrooves','blDiffract','blM3','blFocus','blSlit','blFilter','blImage','blDrift','blM4','blSpot','blSample','blEmit','blAngles','blLens','blRetard','blEntrance','blHemispheres','blDispersion','blMcp','blCamera','blCounts','blBinding','blMomentum','blBand','blDeflector','blFermi'];
const entry=unit([-.26,.79,1]),side=unit([-.12,.26,1]),high=unit([-.29,1,.53]),slant=unit([-.31,.47,1]);
const aft=unit([-.28,.64,-1]),end=unit(mul(N,-1)),plane=unit(slide(mul(U,-1),Y,.362));
const cameras=[
 [4,2.2,entry],[8.35,2.3,slant],[13.46,1.51,high],[14.17,.93,high],[15.71,.83,slant],
 [m2.s+.018,.29,unit([-.17,-.18,1])],[16,.169,unit([-.17,-.22,1])],[16.48,.714,side],[17.34,.991,aft],
 [27.12,.351,side],[27.206,.048,slant],[27.49,.433,high],[27.6,.54,slant],
 [36.82,1.17,high],[37.43,.99,aft],[38.174,.111,side],[38.2,.046,slant]
];
const views=cameras.map(([s,d,u])=>[blochPort(s),d,u]);
const lensSide=unit([.81,.31,.78]),above=unit([.178,1,.297]),over=unit([.34,1,.06]);
views.push([P,.013,lensSide],[lab(.026,0,.003),.096,lensSide],[lensAt(target,.44),.239,lensSide],
 [lensAt(target,.93),.118,lensSide],[lensAt(target,1),.051,lensSide],
 [orbitAt(target,.55),.502,above],[orbitAt(target,1),.134,over],[sensor,.085,end],
 [sensor,.096,end],[sensor,.076,end],[sensor,.077,end],[sensor,.078,end],[sensor,.079,end],
 [lab(.107),.635,lensSide],[sensor,.084,end]);
const camera=([focus,distance,direction])=>({focus,distance,direction});
export const blochEntry=camera(views[0]),blochEnd=camera(views.at(-1));
const knots=[
 [[.63,7.12,1.19]],[[.55,12.56,1.81],[.81,13.138,.67]],[[.46,13.911,.64],[.7,14.035,.59]],
 [[.46,14.64,1.33]],[[.57,m2.s-.012,.269]],[[.54,15.983,.135]],[[.28,16.039,.173]],
 [[.28,16.78,.873,aft],[.62,17.014,.725,aft]],
 [[.38,20.34,4.28],[.68,25.02,3.87],[.88,26.98,.961]],
 [[.45,27.19,.051],[.72,27.2,.024]],[[.56,27.358,.254]],[],
 [[.28,29.12,3.06],[.68,35.56,4.41],[.89,36.28,2.03]],
 [[.39,37.11,.79,aft],[.63,37.22,.62,aft]],[[.54,37.945,.54],[.84,38.141,.123]],
 [[.53,38.196,.046]]
];
export function blochState(stage,f){
 const i=blochStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),a=views[i],b=views[i+1],q=target;
 const progress=(j,l=0,h=1)=>i<j?0:i===j?ease(f,l,h):1;
 const l=i<16?0:i===16?.0016/lens*progress(16,.25,.72):i===17?lerp(.0016,.034,t)/lens:i===18?lerp(.034/lens,.44,t):i===19?lerp(.44,.93,t):i===20?lerp(.93,1,t):1;
 const phi=i<21?0:i===21?.55*t:i===22?.55+.45*t:1;
 let s=sample,cam;
 if(i<16){
  const seq=[[0,...cameras[i]],...knots[i],[1,...cameras[i+1]]];
  cam=pose(f,seq.map(([u,z,d,v])=>[u,[z,0,0],d,v||unit(mix(a[2],b[2],u))]));
  s=clamp(cam.focus[0],4,sample);cam.focus=blochPort(s);
 }else{
  let k=[];
  if(i===16)k=[[.54,P,.011,lensSide]];
  if(i===20)k=[[.59,lensAt(q,.976),.047,unit(add(mul(N,-.73),[.18,.85,.38]))]];
  if(i===21)k=[[.28,orbitAt(q,.55*ease(.28)),.273,above],[.62,orbitAt(q,.55*ease(.62)),.614,above]];
  if(i===22)k=[[.31,orbitAt(q,.55+.45*ease(.31)),.546,over],[.73,orbitAt(q,.55+.45*ease(.73)),.218,over]];
  if(i===23)k=[[.36,q.hit,.079,unit(mix(over,end,.72))]];
  if(i===24)k=[[.25,lab(lens-.019,2*R),.147,unit(mix(end,U,.68))],[.56,lab(lens-.045,2*R),.159,unit(slide(U,Y,.3))],[.83,lab(lens-.056,2*R),.126,unit(mix(end,U,.82))]];
  if(i===29)k=[[.18,sensor,.45,end],[.36,lab(.223,.16),1.08,above],[.63,lab(.11),.32,lensSide],[.82,lab(.055),.189,lensSide]];
  if(i===30)k=[[.24,lab(.282,.247),1.12,above],[.46,sensor,.26,end],[.68,sensor,.084,end]];
  cam=pose(f,[[0,...a],...k,[1,...b]]);
  if(i===20)cam.focus=lensAt(q,l);
 }
 const point=i<16?blochPort(s):i<=20?lensAt(q,l):i<=22?orbitAt(q,phi):q.hit;
 const written=i<25||i>=29?0:i===25?Math.floor(events.length*progress(25,.04,.94)):events.length;
 const scan=i<29?0:i===29?Math.round(11*progress(29,.39,.99)):Math.min(22,11+Math.round(11*progress(30,.02,.69)));
 const vgap=lerp(20,200,progress(11,.08,.8));
 const theta=i!==27?8:t<.35?lerp(8,-13,ease(t,0,.35)):t<.8?lerp(-13,13,ease(t,.35,.8)):lerp(13,8,ease(t,.8,1));
 return {stage,i,f,t,s,...cam,l,phi,point,written,scan,vgap,target:q,charge:progress(16,.25,.72),gain:progress(23,.12,.92),
  camera:progress(24,.1,.84),theta,polar:fermiMap[scan].angle,passE:lerp(q.kinetic,pass,ease(l,.44,.93)),
  horizontal:halfSize(s,0),vertical:halfSize(s,1,vgap),offAxis:(blochPort(s)[1])*1000,
  m3Select:progress(7,.02,.46),channel:progress(26),trial:progress(28)};
}
