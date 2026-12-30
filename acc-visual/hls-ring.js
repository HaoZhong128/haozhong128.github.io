import {C,cell,half,ring,lattice,outside} from './hls-orbit.js';
import {add,mul,unit,lerp,mix,fraction,clamp,ease,TAU} from './hls-time.js';

export const ringStages=['ringOrbit','ringDipole','ringFan','ringQuad','ringDoublet','ringDispersion','ringSextupole','ringButtons','ringFeedback','ringLoss','ringMainRF','ringHarmonic','ringLength','ringToSource'];
export const ringEntry={focus:[0,0,0],direction:unit([.13,1,.38]),distance:39};
export const ringEnd={focus:ring.at(half),direction:unit([-1,.67,-.3]),distance:2.8};
const pi=Math.PI,RFcentre=C-half;
export const RF={start:RFcentre-.925,main:RFcentre-.377,passive:RFcentre+.474,loss:16.73,freq:204,harmonic:816,peak:250,maxH:44,period:C/.299792458};
export const rho=1.7/(pi/4),rigidity=.8/.299792458;
export const arc=lattice.B[1],pair=[lattice.Q[6].s,lattice.Q[7].s],dispersive=lattice.B[2],sext=lattice.S[10].s,button=lattice.BPM[12].s;
export const stations=(s,x=0,y=0)=>add(add(ring.at(s),mul(outside(s),x)),[0,y,0]);
// Two illustrative thin lenses acting on an initially parallel pencil.
// Both planes use the same lens strengths with opposite signs.
export function lenses(s){
 return [1,-1].map(sign=>{
  const g=.68*sign,h=-.88*sign,atSecond=1+g*(pair[1]-pair[0]);
  return 1+g*Math.max(0,s-pair[0])+h*atSecond*Math.max(0,s-pair[1]);
 });
}
// First-order sector transfer followed by a drift and one thin lens.
// D and D' at entry are set to zero for this local comparison only.
export function sectorD(s){
 const a=dispersive.s-.85,b=a+1.7,t=clamp((s-a)/rho,0,pi/4),p=Math.sin(t);
 const q=lattice.Q[10].s,D=rho*(1-Math.cos(t))+Math.max(0,s-b)*p;
 return D-.78*(rho*(1-Math.SQRT1_2)+(q-b)*Math.SQRT1_2)*Math.max(0,s-q);
}
const strength=.78,Ds=sectorD(sext),k2=strength/Ds;
export const sextKick=(x,y)=>-.5*k2*(x*x-y*y);
export const sextStrength=(dp,setting)=>(strength+setting*k2*Ds*dp)/(1+dp);
export const sextGradient=(dp,setting)=>setting*k2*Ds*dp;

// Smooth-optics response matrix for the 32 installed pairs of BPMs/correctors.
// The trial kick vector and beta are synthetic. Orbit output is in millimetres.
const tune=4.44,beta=4;
const response=(s,k)=>beta*Math.cos(TAU*tune*(Math.abs(s-k)/C-.5))/(2*Math.sin(pi*tune));
const rows=lattice.BPM.map(p=>lattice.S.map(m=>response(p.s,m.s)));
const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
const multiply=(M,v)=>M.map(row=>dot(row,v));
const tr=rows.map((_,j)=>rows.map(row=>row[j]));
const gram=tr.map((v,i)=>tr.map((w,j)=>dot(v,w)+(i===j?.026:0)));
function solve(matrix,b){
 const m=matrix.map((v,i)=>[...v,b[i]]),n=m.length;
 for(let i=0;i<n;i++){
  const pivot=m[i][i];for(let l=i;l<=n;l++)m[i][l]/=pivot;
  for(let k=0;k<n;k++)if(k!==i){
   const mult=m[k][i];for(let l=i;l<=n;l++)m[k][l]-=mult*m[i][l];
  }
 }
 return m.map(v=>v[n]);
}
const kicks=[lattice.S.map((m,i)=>i===4?.13:i===13?-.075:i===15?.115:i===24?.092:0)];
for(let i=0;i<3;i++){
 const v=kicks[i],measured=multiply(rows,v),correction=solve(gram,multiply(tr,measured));
 kicks.push(v.map((x,j)=>x-.68*correction[j]));
}
const interpolate=(arr,f)=>{const n=clamp(f)*3,k=Math.min(2,Math.floor(n));return mix(arr[k],arr[k+1],n-k);};
const readings=kicks.map(v=>multiply(rows,v));
export const ringReadings=f=>interpolate(readings,f);
export function orbitSample(s,f){
 const q=interpolate(kicks,f),u=((s%C)+C)%C;
 return q.reduce((a,x,i)=>a+x*response(u,lattice.S[i].s),0);
}
export const rms=v=>Math.sqrt(dot(v,v)/v.length);
const lossSites=lattice.B.map(m=>(m.s-RF.start+C)%C).sort((a,b)=>a-b);
export const turnLoss=d=>lossSites.reduce((y,s)=>y+RF.loss/8*fraction(d,s-.85,s+.85),0);
export const syncPhase=pi-Math.asin(RF.loss/RF.peak);
export const rfComponents=(phase,h=0)=>[RF.peak*Math.sin(syncPhase+phase),h*RF.maxH*Math.sin(4*phase)];
export function cavityVoltage(phase,h=0){const [a,b]=rfComponents(phase,h);return a+b;}
export const cavitySlope=h=>RF.peak*Math.cos(syncPhase)+4*h*RF.maxH;
export const bunchWidth=h=>14.8*Math.sqrt(cavitySlope(0)/cavitySlope(h));
export const density=(z,sigma)=>Math.exp(-.5*(z/sigma)**2)/(Math.sqrt(TAU)*sigma);
const a0=arc.s-.85,magStart=arc.s+.85+.1,first=pair[0]+.42,last=pair[1]+.37;
const span=sext-.26,exit=sext+.77,monitor=button+.275;
const endD=RF.start+C;
const keys=[
 [[0,.2,39,0],[.68,C+.2,39,0],[.86,C+8,14,.78],[1,C+a0,3.55,1]],
 [[0,a0,3.55,1],[.55,a0+.41,1.82,1],[1,arc.s,2.05,1]],
 [[0,arc.s,2.05,1],[.6,arc.s+.59,2.6,1],[1,magStart,1.76,1]],
 [[0,magStart,1.76,1],[.44,pair[0],.86,1],[1,first,1.2,1]],
 [[0,first,1.2,1],[.48,pair[1],1.03,1],[1,last,2.42,1]],
 [[0,last,2.42,1],[.32,18.78,8.13,1],[.56,20.72,3.32,1],[1,span,1.51,1]],
 [[0,span,1.51,1],[.29,sext,.9,1],[.66,sext+.11,.88,1],[1,exit,2.2,1]],
 [[0,exit,2.2,1],[.34,25.84,4.69,1],[.63,button-.036,.81,1],[.81,button+.031,.67,1],[1,monitor,2.14,1]],
 [[0,monitor,2.14,1],[.17,monitor+2,39,0],[.92,RF.start+2*C-2,39,0],[1,RF.start+2*C,39,0]],
 [[0,RF.start,39,0],[.67,endD-9,39,0],[.88,endD-1.68,12,.79],[1,endD,3.76,1]],
 [[0,RF.start,3.76,1],[.44,RF.main-.07,1.97,1],[.68,RF.main+.082,1.84,1],[1,RFcentre+.047,1.97,1]],
 [[0,RFcentre+.047,1.97,1],[.42,RF.passive-.052,1.19,1],[1,RF.passive+.015,.98,1]],
 [[0,RF.passive+.015,.98,1],[.66,RF.passive+.13,.91,1],[1,RFcentre+.95,2.63,1]],
 [[0,RFcentre+.95,2.63,1],[.26,C-3.97,9.68,1],[.5,C+.72,12.6,1],[.78,C+5.37,8.37,1],[1,C+half,2.8,1]]
];
const track=Object.fromEntries(ringStages.map((id,i)=>[id,keys[i]]));
export function ringState(stage,t){
 if(!Object.hasOwn(track,stage))return null;
 const f=clamp(t),seq=track[stage];let i=1;
 while(i<seq.length-1&&f>seq[i][0])i++;
 const [a,p,d,follow]=seq[i-1],[b,q,e,lock]=seq[i],w=ease(f,a,b);
 const progress=lerp(p,q,w),s=((progress%C)+C)%C,distance=lerp(d,e,w),zoom=lerp(follow,lock,w);
 const point=ring.at(s),focus=mix([0,0,0],point,zoom);
 const side=unit(add(add(mul(outside(s),-.61),[0,1,0]),mul(ring.dir(s),-.095)));
 const look=mix(ringEntry.direction,side,zoom);
 const direction=unit(stage==='ringToSource'?mix(look,ringEnd.direction,ease(f,.73,1)):look);
 const feedback=stage==='ringFeedback'?ease(f,.16,.935):0,orbit=ringReadings(feedback);
 const lossDistance=stage==='ringLoss'?clamp(progress-RF.start,0,C):0;
 const gap=ease(s,RF.main-.091,RF.main+.091),error=stage==='ringLoss'?-turnLoss(lossDistance):stage==='ringMainRF'?RF.loss*(gap-1):0;
 const harmonic=stage==='ringHarmonic'?ease(f,.045,.97):['ringLength','ringToSource'].includes(stage)?1:0;
 // The voltage and distribution views use different time scales. The second
 // follows successive equilibria as the harmonic setting is varied.
 const width=bunchWidth(stage==='ringLength'?ease(f,.01,.93):stage==='ringToSource'?1:0);
 const phase=stage==='ringMainRF'?lerp(-.185,.185,ease(s,RF.main-.3,RF.main+.32)):lerp(-.35,.35,f);
 const bend=clamp((s-a0)/1.7),magnification=lenses(clamp(s,magStart,last));
 const spread=sectorD(clamp(s,dispersive.s-.85,sext)),correction=stage==='ringSextupole'?ease(f,.12,.85):0;
 return {stage,f,s,progress,point,distance,focus,direction,zoom,feedback,orbit,rms:rms(orbit),lossDistance,error,energy:800+error/1000,
  bend,angle:bend*45,phase,harmonic,voltage:cavityVoltage(phase,harmonic),width,magnification,spread,correction,
  pickup:orbit[12],pass:ease(s,button-.095,button+.095),gap,activeBends:Math.round(8*turnLoss(lossDistance)/RF.loss),
  elapsed:(stage==='ringLoss'?lossDistance:progress)/.299792458};
}
