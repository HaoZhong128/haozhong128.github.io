// PADReS, FEL-2 optical path in m from its virtual source. Positions from
// Zangrando et al. 2015 Tables 2–3, G2 constants from Svetina et al. 2016.
import {add,sub,mul,unit,mix,lerp,smooth,fraction,clamp} from './fermi-time.js';
const rad=Math.PI/180,inc=2.5*rad,bend=2*inc;
export const axis=a=>[Math.cos(a),0,Math.sin(a)];
export const normal=a=>[-Math.sin(a),0,Math.cos(a)];
const V=(x,z)=>[x,0,z],advance=(p,a,s)=>add(p,mul(axis(a),s));
export const pm2=V(292.4,-1),presto=advance(pm2,-bend,8.4);
const drift=(1-6.2*Math.sin(bend))/Math.sin(bend);
export const pm1b=advance(pm2,-bend,drift),pm1a=advance(pm1b,bend,-6.2);
export const exitDir=axis(0),exit=advance(presto,0,3);
export const padresPaths=[[V(275,-2),pm1a,pm1b,presto,exit],[V(275,-1),pm2,pm1b,presto,exit]];
export const front=d=>d<41.4?V(251+d,-1):d<49.8?advance(pm2,-bend,d-41.4):advance(presto,0,d-49.8);
export const reflected=(u,deg)=>{const n=normal(deg*rad);return sub(u,mul(n,2*(u[0]*n[0]+u[2]*n[2])));};
export const G2={inc,D0:1800,D1:1.26,D2:.00063,source:49.9,lambda:13.3,ruled:.060,range:[6.7,27.6]};
export function diffract(lambda){
 const beta=Math.acos(Math.cos(inc)-G2.D0*lambda*1e-6);
 const r=Math.sin(beta)**2/(lambda*.001*G2.D1-Math.sin(inc)**2/G2.source);
 return {beta,r,accepted:lambda>=G2.range[0]&&lambda<=G2.range[1]&&r>=2.55&&r<=3.05&&beta>=9.2*rad&&beta<=18.4*rad};
}
export const first=diffract(13.3),sampleAngle=first.beta-inc,screen=advance(presto,sampleAngle,first.r);
export const screenPoint=(x,y)=>add(add(screen,mul(normal(sampleAngle),x)),[0,y,0]);
// Scatter from the local groove density and intersect the tangent image
// plane. The footprint coordinate is in metres, groove coefficients in mm.
export function order1(lambda,w=0){
 const hit=advance(presto,-inc,w),u=w*1000;
 const incoming=Math.atan2(G2.source*Math.sin(inc),G2.source*Math.cos(inc)+w);
 const beta=Math.acos(Math.cos(incoming)-(G2.D0+u*(G2.D1+u*G2.D2))*lambda*1e-6);
 const l=(first.r-w*Math.cos(first.beta))/Math.cos(beta-first.beta);
 return [advance(hit,-inc-incoming,-.44),hit,advance(hit,beta-inc,l)];
}
export function imageOffset(lambda){
 const d=sub(order1(lambda)[2],screen),n=normal(sampleAngle);return d[0]*n[0]+d[2]*n[2];
}
// A synthetic 9 pm FWHM line near 13.3 nm. Crop a small region on the
// scintillator. Display bins are not detector pixels. Count sums are exact.
const cols=72,rows=33;
export const wavelength=i=>13.3+.00065*(i-(cols-1)/2);
export const profile=i=>Math.exp(-4*Math.log(2)*((wavelength(i)-13.3)/.009)**2);
let cache;
export function detector(){
 if(cache)return cache;
 const counts=new Uint16Array(rows*cols),spectrum=new Uint32Array(cols);
 let total=0,seed=4242;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const mean=58*profile(i)*Math.exp(-.5*((j-(rows-1)/2)/4.2)**2);
  let t=0,n=-1;
  do{n++;t-=Math.log(1-rand());}while(t<mean);
  counts[j*cols+i]=n;spectrum[i]+=n;total+=n;
 }
 return cache={counts,spectrum,cols,rows,total};
}
// Gaussian illumination of the blade tails. Numbers are relative, not a
// calibration of a particular diode, amplifier or gas mixture.
function tail(x){
 const t=1/(1+.2316419*x);
 return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+1.330274429*t))));
}
export function bpm(offset){
 const sigma=.8,edge=1.55;
 const left=tail((edge+offset)/sigma),right=tail((edge-offset)/sigma);
 return {left,right,offset,asymmetry:(right-left)/(right+left),top:tail(edge/sigma),bottom:tail(edge/sigma)};
}
export const absorption=(x,nm=13.3)=>Math.exp(-Math.max(0,Math.min(x,6))*(nm===13.3?.15:.28));
const hand=[-.23,.74,1],oblique=[-.77,.71,1],top=[-.22,1,.28],toward=[-.036,.18,1];
const bda=[front(25.7),.424,[-.65,1,.19]],blades=[front(26.1),.31,[-1,.22,.14]],cell=[front(27.3),.63,toward],meter=[front(38.9),1.02,toward];
const mirror=[front(41.4),1.02,[-.08,1,-.37]],grating=[presto,.71,top],display=[screen,.093,[-1,.26,.07]];
const keys={
 aperture:[[0,front(24),2.55,hand],[.23,front(25.1),1.66,hand],[.47,...bda],[1,...bda]],
 bpm:[[0,...bda],[.24,front(25.91),.76,oblique],[.45,...blades],[1,...blades]],
 gas:[[0,...blades],[.19,front(26.69),1.84,hand],[.34,...cell],[1,...cell]],
 attenuation:[[0,...cell],[.26,front(30.3),4.1,hand],[.54,front(33.3),7.7,hand],[.8,front(36.3),4.1,hand],[1,...meter]],
 merge:[[0,...meter],[.23,front(40.6),3.3,top],[.46,...mirror],[.65,...mirror],[.86,front(44.61),8.05,[-.24,1,.42]],[1,front(46.32),5.7,top]],
 presto:[[0,front(46.32),5.7,top],[.22,front(48.65),3.4,top],[.4,...grating],[.69,...grating],[1,front(51.2),4.08,top]],
 sampler:[[0,front(51.2),4.08,top],[.21,screen,.48,[-.76,.8,.5]],[.31,...display],[.76,...display],[.902,front(52.53),1.82,top],[1,exit,2.55,hand]]
};
export const padresIds=Object.keys(keys);
function pose(k,f){
 let i=1;while(i<k.length-1&&f>k[i][0])i++;
 const [a,p,r,d]=k[i-1],[b,q,s,e]=k[i],t=smooth(fraction(f,a,b));
 return {focus:mix(p,q,t),distance:lerp(r,s,t),direction:unit(mix(d,e,t))};
}
export const arrival=i=>.51+i*.042;
export const collected=f=>clamp(Math.floor((f-arrival(0)+1e-9)/.042)+1,0,11);
export function padresState(stage,t){
 if(!keys[stage])return null;
 const f=clamp(t),view=pose(keys[stage],f),w=(a,b)=>smooth(fraction(f,a,b));
 const d=stage==='aperture'?24+1.7*w(0,.47):stage==='bpm'?25.7+.4*w(0,.45):stage==='gas'?26.1+1.2*w(0,.34):
  stage==='attenuation'?f<.26?27.3+3*w(0,.26):f<.8?30.3+6*(f-.26)/.54:36.3+2.6*w(.8,1):
  stage==='merge'?f<.46?38.9+2.5*w(0,.46):41.4+4.92*w(.65,1):stage==='presto'?46.32+3.48*w(0,.40)+1.4*w(.69,1):51.2+1.6*w(.78,1);
 const gap=stage==='aperture'?20-12*w(.5,.89):8;
 const dx=stage==='bpm'?.81*Math.sin(2*Math.PI*w(.33,.98)):0;
 const ions=stage==='gas'?collected(f):0;
 const field=stage==='gas'?w(.35,.58):0,length=clamp(d-30.3,0,6);
 const col=Math.round((cols-1)*w(.285,.775)),point=stage==='sampler'&&f>.2&&f<.82?screen:front(d);
 return {stage,f,...view,d,gap,point,ions,field,length,T:absorption(length),pumpT:absorption(length,39.9),col,bpm:bpm(dx),
  acceptance:gap/25.7,counts:detector().spectrum[col]};
}
