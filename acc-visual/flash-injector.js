import {longitudinalMap} from './flash-chicane.js';
import {unit,mix,lerp,smooth,clamp,fraction} from './flash-time.js';
export const ids=['burst','cathode','gun','tesla','chirp','harmonic','inCouple','heater','bc1','modules','eosd','bc2','main','crisp'];
const pi=Math.PI,tau=2*pi,c=.299792458,k=tau*1.3/c;
const at=(v,a,b)=>smooth(fraction(v,a,b));
export const arrival=i=>i>=0&&i<300?1:i>=350&&i<750&&i%10===0?2:0;
const table=Array.from({length:800},(_,i)=>arrival(i));
export const train=table.flatMap((line,i)=>line?[{line,t:i}]:[]);
// x is projected distance from the cathode. z is a horizontal offset.
// Positive R is the magnitude of -d(path length)/d(relative momentum).
function chicane(id,a,l,g,D,R,factor,sign){
 const lengthAt=t=>4*l*t/Math.sin(t)+2*g/Math.cos(t)+D;
 const m=t=>4*l*(1/Math.cos(t)-t/Math.sin(t))+2*g*Math.tan(t)**2/Math.cos(t);
 let lo=0,hi=.29;
 for(let i=0;i<60;i++){
  const q=(lo+hi)/2;
  if((R?m(q):2*l*Math.tan(q/2)+g*Math.tan(q))<(R||.038))lo=q;else hi=q;
 }
 const angle=(lo+hi)*.5;
 const edges=[a],bends=[],pieces=[];let x=a,z=0,p=0;
 const evalPiece=(t,v)=>{
  const dx=v-t.x;
  if(!t.curve)return [t.z+dx*Math.tan(t.p),t.p];
  const r=Math.asin(Math.sin(t.p)+dx*t.curve);
  return [t.z+(Math.cos(t.p)-Math.cos(r))/t.curve,r];
 };
 for(const [width,sense]of [[l,1],[g,0],[l,-1],[D,0],[l,-1],[g,0],[l,1]]){
  const t={x,z,p,curve:sign*sense*Math.sin(angle)/l};
  pieces.push(t);if(sense)bends.push({x:x+l/2,w:l});
  x+=width;edges.push(x);[z,p]=evalPiece(t,x);
 }
 const b=x,mid=(a+b)/2;
 function point(x){
  if(x<=a||x>=b)return [0,0];
  let j=0;while(j<6&&x>edges[j+1])j++;
  return evalPiece(pieces[j],x);
 }
 return {id,a,b,bends,edges,angle,R,factor,mid,point,map:longitudinalMap(a,l,g,b-a,angle),h:R?(1-1/factor)/R:0,
  length:delta=>lengthAt(Math.asin(Math.sin(angle)/(1+delta)))};
}
const bypass=chicane('inCouple',20.12,.12,.32,.27,0,1,-1);
const heater={a:21.93,b:21.93+.043*11,period:.043,n:11};
const bc1=chicane('bc1',22.98,.5,1.6,1,.14,5,1);
const bc2=chicane('bc2',68,.45,4.65,.9,.065,6,1);
const chicanes=[bypass,bc1,bc2],orbit=x=>chicanes.find(q=>x>q.a&&x<q.b)?.point(x)||[0,0];
export const injectorLine={C:140,at:x=>[x,0,orbit(x)[0]],dir:x=>{const p=orbit(x)[1];return [Math.cos(p),0,Math.sin(p)];}};
// E(z) = A cos(kz) + B sin(kz), z > 0 denotes a later arrival.
// The final string is operated at reduced gain in this 700 MeV illustration.
// The quoted 5.6 MeV/c is the gun momentum. Use total energy consistently,
// including the electron rest energy at emission.
export const gunGaps=[[0,.069],[.069,.184]];
const rest=.51099895,gun=Math.hypot(5.6,rest),V=(143-gun)*9/8,B=143*bc1.h/k,B23=(560*bc2.h-143*bc1.h*bc1.factor)/k;
export const profile=(z,harmonic=1)=>gun+V*Math.cos(k*z)+B*Math.sin(k*z)-harmonic*V/9*Math.cos(3*k*z);
const modules=[],cavities=[];
for(const [i,a]of [3.45,15.13,40,52.18,88.1,100.28,112.46,124.64].entries()){
 const third=i===1,band=third?3.9:1.3,n=third?4:8,cell=c/(2*band),step=third?.566:1.386,
  A=i===0?V:third?-V/9:i<4?417/2:140/4,b=i===0?B:i===2||i===3?B23/2:0;
 const name=third?'ACC39':'ACC'+(i||1),id=i===0?'tesla':third?'harmonic':i<4?'modules':'main';
 const module={a,b:a+(third?3.58:11.54),A,B:b,band,name,id,cavities:[]};modules.push(module);
 for(let j=0;j<n;j++){
  const x=(module.a+module.b)/2+(j-(n-1)/2)*step;
  const cavity={x,a:x-4.5*cell,b:x+4.5*cell,band,cell,phase:Math.atan2(-b,A),gain:A/n,id,index:j};
  module.cavities.push(cavity);cavities.push(cavity);
 }
}
export const geometry={modules,cavities,chicanes,bypass,heater,bc1,bc2};
export const rfField=(cell,position,cavity)=>Math.cos(pi*(position-cell)+cavity.phase);
export const energyAt=x=>cavities.reduce((E,q)=>E+q.gain*fraction(x,q.a,q.b),rest+(gun-rest)*(.375*at(x,...gunGaps[0])+.625*at(x,...gunGaps[1])));
const progress=(r,x)=>r.map.fraction(x);
export const advance=x=>1/((1-progress(bc1,x)*bc1.R*bc1.h)*(1-progress(bc2,x)*bc2.R*bc2.h));
export const signal=t=>Math.exp(-4*Math.log(2)*(t/1.88)**2);
// Equivalent rectangular length divided by sqrt(2 pi) gives a Gaussian
// with the same charge and peak current. f in THz, w in ps.
export const formFactor=(f,w)=>Math.exp(-tau*(f*w)**2);
export function wiggle(x){
 const p=injectorLine.at(x);
 if(x>=heater.a&&x<=heater.b)p[2]+=.0046*Math.sin(tau*(x-heater.a)/heater.period);
 return p;
}
const side=[.12,.64,1],over=[.08,1,.34],diag=[.36,.72,1],low=[-.2,.57,1];
const start=[0,3.85,[.33,1,.79]],cath=[0,.29,diag],nose=[.036,.288,diag],sole=[.9,1.66,side],
 first=[5.39,1.78,side],second=[modules[0].b,2.44,side],third=[19.54,2.28,over],match=[21.82,1.18,over],
 bh=[22.77,1.9,over],bc=[30.26,5.7,over],acc=[66.4,2.26,over],eos=[67.6,1.61,over],
 bend=[81.17,6.21,over],last=[136.4,6.22,diag],end=[140,7,[.16,1,.72]];
const frames={
 burst:[[0,...start],[.27,0,2.62,over],[.78,0,2.62,over],[.865,.62,1.77,over],[.926,.8,1.65,diag],[1,...cath]],
 cathode:[[0,...cath],[.42,0,.092,diag],[.63,.001,.11,diag],[1,...nose]],
 gun:[[0,...nose],[.42,.18,.51,side],[.68,.31,.82,side],[1,...sole]],
 tesla:[[0,...sole],[.28,3.7,3.4,side],[.5,4.675,1.89,side],[.84,4.91,.77,side],[1,...first]],
 chirp:[[0,...first],[.32,7.36,2.75,low],[.64,11.52,5.2,side],[1,...second]],
 harmonic:[[0,...second],[.25,15.83,1.59,side],[.54,16.81,.75,side],[.75,17.47,1.14,side],[1,...third]],
 inCouple:[[0,...third],[.27,20.49,1.56,over],[.54,bypass.mid,.65,over],[.76,21.28,1.04,over],[1,...match]],
 heater:[[0,...match],[.18,21.966,.57,over],[.54,22.149,.284,over],[.78,22.38,.516,over],[1,...bh]],
 bc1:[[0,...bh],[.22,23.62,2.9,over],[.47,26.09,7.91,over],[.72,28.63,3.52,over],[1,...bc]],
 modules:[[0,...bc],[.18,37.2,11.55,diag],[.4,44.44,3.07,side],[.65,54.83,9.87,diag],[.9,63.12,4.3,low],[1,...acc]],
 eosd:[[0,...acc],[.32,66.934,.71,over],[.63,66.97,.646,over],[1,...eos]],
 bc2:[[0,...eos],[.21,69.15,4.42,over],[.48,74,15.86,over],[.7,76.8,5.36,over],[1,...bend]],
 main:[[0,...bend],[.24,94,18.3,diag],[.49,108,36,diag],[.74,119,11.39,side],[.95,134.25,6.12,diag],[1,...last]],
 crisp:[[0,...last],[.2,137.44,1.86,over],[.4,138.26,.82,[-.49,1,.28]],[.64,138.26,.82,[-.49,1,.28]],[.81,138.26,1.6,over],[1,...end]]
};
export function injectorState(stage,t){
 const keys=frames[stage];if(!keys)return null;
 const f=clamp(t);let j=1;
 while(j<keys.length-1&&keys[j][0]<f)j++;
 const [a,p,d,u]=keys[j-1],[b,q,e,v]=keys[j],w=at(f,a,b),look=lerp(p,q,w);
 const sampled=stage==='crisp'&&f<.748;
 // A second pulse enters the upstream edge of the camera after the foil exposure.
 const x=stage==='burst'?0:stage==='crisp'&&f>=.64?lerp(138.26,137.46,at(f,.64,.748))+2.54*at(f,.748,1):look;
 const focus=injectorLine.at(stage==='crisp'?x:look);
 if(stage==='crisp')focus[2]-=.156*at(f,.21,.42)*(1-at(f,.64,.8));
 if(stage==='burst')focus[2]+=.346*at(f,0,.27)*(1-at(f,.86,.95));
 const point=wiggle(x);
 if(sampled)point[2]=-.111*fraction(x,137.29,138.26);
 const phase=stage==='burst'?at(f,.794,1):1,laserTail=stage==='cathode'?at(f,.42,.7):0;
 const replay=stage==='burst'&&f>=.794;
 const charge=stage==='burst'?0:stage==='cathode'?250*at(f,.42,.7):250;
 const window=stage==='burst'?800*fraction(f,.03,.78):800;
 const C=advance(x),rf=cavities.find(r=>x>=r.a&&x<=r.b);
 const heating=fraction(x,heater.a,heater.b),spread=10*heating,smear=progress(bc1,x)*bc1.R*1e6*spread/143000/.532;
 // Drift spaces between cavities add neither chirp nor deceleration.
 const filled=m=>m.cavities.reduce((q,c)=>q+fraction(x,c.a,c.b),0)/m.cavities.length;
 const chirp=filled(modules[0]),flat=filled(modules[1]);
 return {stage,f,x,focus,point,sampled,phase,replay,laserTail,charge,window,pulses:train.filter(v=>v.t<window).length,
  energy:energyAt(x),C,current:charge*C/10,width:10/C,heating,spread,smear,chirp,flat,
  rf,rfPhase:rf?(x-rf.a)/rf.cell:0,
  distance:lerp(d,e,w),direction:unit(mix(u,v,w)),delay:lerp(-3,3,fraction(f,.27,.73)),
  frequency:.7+4.3*fraction(f,.44,.73)};
}
