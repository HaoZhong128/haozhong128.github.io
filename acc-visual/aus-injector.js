// ANSTO and the two injector theses are indexed in docs/aus-research.md.
// The gun and both rings share the plan view, in metres. s is measured on
// the linac and u is the projection on the booster injection straight.
import {BO} from './aus-rings.js';
import {add,sub,mul,unit,lerp,smooth,fraction,clamp} from './aus-time.js';
const origin=BO.at(0),d=BO.dir(0),n=[d[2],0,-d[0]],gun=[21.44,0,-14.10],axis=unit([-3.25,0,14.25]);
const dot=(v,w)=>v[0]*w[0]+v[2]*w[2];
const du=dot(axis,d),ug=dot(sub(gun,origin),d),xg=dot(sub(gun,origin),n);
export const lin=s=>add(gun,mul(axis,s));
const sections=[
 {a:1.28,b:1.36,cells:4,phase:120,beta:.6},
 {a:1.67,b:1.67+16*.0422,cells:16,phase:160,beta:.95},
 {a:2.81,b:8.01,cells:156,phase:120,beta:1},
 {a:9.38,b:14.58,cells:156,phase:120,beta:1}
];
const bends=[-11.52,-9.74,-5.83],slit=-10.72,sept=-1.05,kick=.94;
const x0=dot(axis,n)/du,entry=-Math.tan(.1571),residual=-Math.tan(.018)*3.5;
const [b1,b2,b3]=bends,turn=Math.tan(Math.atan(entry)-4*Math.PI/180);
// The residual horizontal separation near the fast kicker is enlarged.
// Solve the upstream line from both endpoints before rounding each bend.
const cross=entry*(b3-sept)+residual*(sept-kick)+turn*(b2-b3);
const middle=(cross-xg-x0*(b1-ug))/(b2-b1);
const ramp=(x,w)=>x<=-w?0:x>=w?x:(x+w)**2/(4*w);
const dx=u=>xg+x0*(u-ug)+(middle-x0)*ramp(u-b1,.23)+(turn-middle)*ramp(u-b2,.23)+
 (entry-turn)*ramp(u-b3,.20)+(residual-entry)*ramp(u-sept,.51)-residual*ramp(u-kick,.50);
export const ltb=(u,offset=0)=>add(origin,add(mul(d,u),mul(n,dx(u)+offset)));
export const angle=u=>157.1-139.1*fraction(u,sept-.51,sept+.51)-18*fraction(u,kick-.5,kick+.5);
export const geometry={
 sections,bends,slit,sept,kick,exit:ug+du*14.58,shb:.72,triplet:[8.26,8.68,9.10],
 solenoids:Array.from({length:15},(_,i)=>.986+.111*i),
 match:[-13.15,-12.73,-12.27,-10.16,-9.10,-8.58,-6.85,-6.43,-3.38,-2.90,-2.35],
 samples:[-1.4,-.7,0,.7,1.4],gap:2.2,amplify:20
};
// Illustration only. Slit dispersion 0.22 m, delta in %, x in mm.
// The jaws are staggered. Each stopped trajectory ends at its own face.
export const dispersion=u=>.22*smooth(fraction(u,b1-.23,slit-.06))*(1-smooth(fraction(u,slit+.06,b2+.23)));
export function ray(u,delta){
 const stop=slit+(delta<0?-.045:.045),blocked=u>=stop&&Math.abs(delta*dispersion(stop)*10)>geometry.gap;
 const v=blocked?stop:u,x=delta*dispersion(v)*10;
 return {u:v,x,delta,blocked,point:ltb(v,x*geometry.amplify/1000)};
}
// Piecewise smooth teaching envelopes, not fitted beta functions.
const knots=[[0,.014,.014],[.08,.011,.011],[.45,.009,.009],[1.23,.010,.010],[1.58,.006,.006],[2.8,.006,.006],
 [7.95,.009,.007],[8.26,.017,.006],[8.68,.005,.017],[9.10,.013,.007],[9.38,.007,.007],[14.58,.005,.005]];
export function beamSize(s){
 const i=Math.max(1,knots.findIndex(v=>v[0]>=Math.min(s,14.58))),a=knots[i-1],b=knots[i],t=smooth(fraction(s,a[0],b[0]));
 return [lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
}
export function matchSize(u){
 const q=geometry.match,w=q.map(p=>Math.exp(-(((u-p)/.34)**2)));
 const t=w.reduce((total,z,i)=>total+z*(i%2?-1:1),0);
 return [.011+.006*t,.011-.006*t];
}
export function energyAt(s){
 // Only the gun and 103 MeV exit are machine values. The split of the
 // gain and the buncher energies are illustrative.
 return .09*fraction(s,.044,.245)+.16*fraction(s,1.28,1.36)+2.75*fraction(s,1.67,sections[1].b)
  +50*fraction(s,2.81,8.01)+50*fraction(s,9.38,14.58);
}
export const widthAt=s=>.086-.05*smooth(fraction(s,.72,1.22))-.013*smooth(fraction(s,1.28,1.64))-.0175*smooth(fraction(s,1.67,2.66));
const lo=(f,a,b)=>smooth(fraction(f,a,b));
const stations={gun:[0,.445],subharmonic:[.445,1.17],bunchers:[1.17,2.81],linac:[2.81,8.01],triplet:[8.01,14.58],
 analyser:[geometry.exit,-9.4],ltb:[-9.4,-2.05],capture:[-2.05,1.8]};
const keys=(f,knots)=>{
 let i=1;while(i<knots.length-1&&f>knots[i][0])i++;
 const [a,x]=knots[i-1],[b,y]=knots[i];
 // A monotone cubic keeps the packet moving forward through each change
 // in magnification. Shared endpoint slopes avoid a jump in camera speed.
 const secant=j=>(knots[j][1]-knots[j-1][1])/(knots[j][0]-knots[j-1][0]);
 const tangent=j=>j===0?secant(1):j===knots.length-1?secant(j):2/(1/secant(j)+1/secant(j+1));
 const t=fraction(f,a,b),h=b-a;
 return lerp(x,y,smooth(t))+h*t*(1-t)*((1-t)*tangent(i-1)-t*tangent(i));
};
export function injectorState(stage,f){
 if(!stations[stage])return null;
 f=clamp(f);
 const [a,b]=stations[stage],straight=a>=0;
 let p=lerp(a,b,f),height=.63,skew=-.17,distance=1,look=p;
 if(stage==='gun'){
  p=keys(f,[[0,0],[.19,.035],[.27,.041],[.55,.135],[1,b]]);
  distance=.48+.43*lo(f,.19,.89);look=.091+.20*lo(f,.20,1);
 }else if(stage==='subharmonic'){
  distance=1.02+.26*Math.sin(Math.PI*f);look=lerp(.65,1.045,lo(f,.12,.96));
 }else if(stage==='bunchers'){
  p=keys(f,[[0,a],[.18,1.36],[.32,1.67],[.83,sections[1].b],[1,b]]);
  look=lerp(1.30,2.55,f);distance=.84+.55*lo(f,.22,.85);height=.78;
 }else if(stage==='linac'){
  p=keys(f,[[0,a],[.19,3.17],[.61,4.26],[1,b]]);
  distance=1.17-.46*lo(f,0,.2)+3.02*lo(f,.48,.96);look=p+.10-.78*lo(f,.72,1);
 }else if(stage==='triplet'){
  p=keys(f,[[0,a],[.53,9.38],[1,b]]);
  distance=1.56+2.20*lo(f,.43,.94);look=p+.15-.23*lo(f,.3,.5)-.58*lo(f,.8,1);height=.92;
 }else if(stage==='analyser'){
  p=keys(f,[[0,a],[.24,b1],[.50,slit-.12],[.72,slit+.16],[1,b]]);
  look=p+.26-.24*lo(f,.15,.47)-.15*lo(f,.75,1);
  distance=2.51-1.64*lo(f,.15,.51)+1.56*lo(f,.72,.99);height=1.74;skew=.02;
 }else if(stage==='ltb'){
  look=p+.52-1.08*lo(f,.15,1);distance=4.48+.86*Math.sin(f*Math.PI);height=1.37;
 }else if(stage==='capture'){
  p=keys(f,[[0,a],[.36,-.54],[.55,.44],[.86,1.44],[1,b]]);
  look=p+.37-.69*lo(f,.22,.96);distance=2.60+.41*Math.cos(f*2*Math.PI);height=1.95;skew=-.085;
 }
 const point=straight?lin(p):ltb(p),focus=straight?lin(look):ltb(look);
 const tangent=straight?axis:unit(sub(ltb(look+.002),ltb(look-.002)));
 const direction=unit(add([-tangent[2],height,tangent[0]],mul(tangent,skew)));
 const s=straight?p:14.58,u=straight?ug+du*p:p;
 const active=sections.find((v,j)=>s>=v.a&&s<=v.b&&(stage==='bunchers'?j<2:stage==='linac'?j===2:stage==='triplet'&&j===3));
 return {stage,f,focus,direction,distance,s,u,point,energy:energyAt(s),width:widthAt(s),gate:lo(f,.18,.255)*(1-lo(f,.79,.87)),
  cell:active?Math.min(active.cells,1+Math.floor(fraction(s,active.a,active.b)*active.cells)):0,
  section:active?sections.indexOf(active):-1,size:straight?beamSize(s):matchSize(u),
  chirp:lo(s,.63,.81),rays:stage==='analyser'?geometry.samples.map(e=>ray(u,e)):[],
  angle:angle(u),pulse:lo(u,.18,.415)*(1-lo(u,1.61,1.76))};
}
