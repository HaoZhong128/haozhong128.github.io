import {injectorEnd,boosterGeometry} from './indus-injector.js';
import {smallEntry,smallEnd} from './indus-small.js';
import {ringEntry} from './indus-ring.js';
import {C} from './indus-orbit.js';
import {TAU,ease,mul,add,mix,clamp,lerp,unit,pose} from './indus-time.js';
import {arrival,aux,big,world,direction,smallWorld,smallDirection,orbit,translation,aperture,peak,step,T0,base,bump,stored,capture,offset,decay,patterns,dispersion} from './indus-route.js';
export const linkStages=['pair450','common450','route450','recycle','pair550','route550','wall','achromat','fodo','triplet','b3','finalMatch','bump','thick','thin','blade','companion','fall','returns','damping','buckets','train','accumulate'];
export const regional=(v,loc,dir)=>({...v,focus:loc(v.focus),direction:dir(v.direction)});
export const ringPose=v=>regional(v,world,direction),smallPose=v=>regional(v,smallWorld,smallDirection);
const oblique=unit([.51,.83,.42]),top=unit([.2,1,.16]),side=unit([-.9,.68,-.16]),cross=unit([-.14,1,-.11]);
const shot=(focus,distance,direction=oblique)=>({focus,distance,direction});
const focus=(r,s,d,u=oblique)=>shot(r.at(s),d,u);
const full=ringPose(ringEntry),ap=orbit(0,.0195),joint=shot(ap,.132,cross),gate=shot(orbit(0),7.8,top),fixed=shot(orbit(0),.194,cross);
const bracket=[injectorEnd,focus(aux,9.84,14.8,top),focus(aux,14.83,3.88),smallPose(smallEntry),
 injectorEnd,focus(big,10.15,6.28),focus(big,16.64,4.16,top),focus(big,31.79,4.34),focus(big,41.51,8.15,top),focus(big,72.31,6.54,top),focus(big,79.15,4.22),focus(big,81.26,3.1),focus(big,87.1,5.7,top),gate,focus(big,89.37,1.67,top),joint,joint,
 shot(orbit(0),3.49,top),full,fixed,fixed,full,full,full];
const route=[0,9.84,14.83,aux.C,0,10.15,16.64,31.79,41.51,72.31,79.15,81.26,87.1,87.32,89.37,90,90,99.48,90+3*C];
const key=(t,v)=>[t,v.focus,v.distance,v.direction];
const spacing=boosterGeometry.spacing,join=u=>u<90?arrival(u):capture(u-90);
export const passes=16,perBucket=200*T0*1e6/(288*passes);
export function linkState(stage,f){
 const i=linkStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const low=i<3,a=i===3?smallPose(smallEnd):bracket[i],b=bracket[i+1];
 const t=ease(f,.04,.96),prev=i<4;
 let u=i===3?0:lerp(route[i]??90,route[i+1]??90,t);
 // Keep both trajectory options in view as the unpowered switch passes.
 if(i===5)u=f<.35?lerp(route[5],15.08,ease(f,0,.35)):lerp(15.08,route[6],ease(f,.35,.97));
 const v=u-spacing;
 const points=i===3||i>17?[]:[u,v].map(s=>low?arrival(s,true):join(s));
 const keys=[key(0,a)],addView=(t,v)=>keys.push(key(t,v));
 const at=(t,d,dir=oblique,p=points[0])=>addView(t,shot(p,d,dir));
 if(i===0){
  at(.16,4.42);at(.34,6.35,top);at(.49,3.37,oblique);at(.71,6.18);at(.87,14.4,top,mix(...points,.44));
 }else if(i===1){
  at(.16,8.76);at(.36,3.32);at(.68,1.05,top);at(.83,1.72,top);
 }else if(i===2||i===5){
  at(.17,2.89);at(.49,1.91,top);at(.79,2.32,top);
 }else if(i===3){
  const p=mix(a.focus,b.focus,.5);at(.22,21,top,aux.at(aux.C));at(.45,47,top,p);
  at(.64,44,top,p);at(.82,16,oblique,b.focus);
 }else if(i===4){
  at(.17,3);at(.4,4);at(.62,4.78);at(.74,17,top,mix(...points,.47));at(.91,16.74,top,mix(...points,.43));
 }else if(i===6){
  at(.23,11.03,top);at(.43,5.63);at(.60,8.74);at(.84,7.35,top);
 }else if(i===7){
  at(.13,2.83);at(.35,6.01,top);at(.56,4.82,top);at(.82,4.66);
 }else if(i===8){
  at(.2,10.64,top);at(.46,12.23,top);at(.66,7.6);at(.84,11.25,top);
 }else if(i===9||i===11){
  at(.23,4.33);at(.51,2.62,top);at(.78,3.56,top);
 }else if(i===10){
  at(.21,1.87);at(.5,1.85,top);at(.8,1.82,top);
 }else if(i===12){
  at(.23,8,top,orbit(-1.04));at(.48,3.11,cross,orbit(-1.35));at(.73,5.44,top,orbit(0));
 }else if(i===13){
  at(.14,3.85,top);at(.396,1.9,top);at(.57,1.72,top);at(.79,1.26);
 }else if(i===14){
  at(.18,1.45,top);at(.45,.68,top);at(.68,.46,cross);at(.86,.23,cross);
 }else if(i===15){
  at(.33,.087,cross,ap);at(.73,.098,cross,ap);
 }else if(i===16){
  at(.13,4.27,top,orbit(0));at(.26,18.87,top,mix(...points,.5));at(.48,17.73,top,mix(...points,.5));
  at(.67,6.15,top,points[1]);at(.83,1.51,top,points[1]);at(.94,.8,cross,points[1]);
 }else if(i===17){
  addView(.25,full);addView(.94,full);
 }else if(i===18){addView(.15,gate);addView(.31,fixed);addView(.9,fixed);}
 else if(i===19){at(.28,.19,cross,orbit(0));at(.8,.141,cross,orbit(0));}
 else if(i===20){
  at(.15,5.77,top,orbit(-.32));at(.35,18.78,top,orbit(-4.74));at(.72,18.78,top,orbit(-4.74));addView(.94,full);
 }else if(i===22){
  at(.1,26,top,orbit(-5));at(.21,18,top,orbit(-4.74));
  at(.33,21,top,orbit(4.74));addView(.51,full);
 }
 keys.push(key(1,b));const view=pose(f,keys);
 let turns=Math.max(0,(u-90)/C);
 if(i===18)turns=3+Math.floor(ease(f,.29,.96)*12);
 if(i===19)turns=15+5*Math.round(decay*t)+Math.round(75*t);
 const amp=i<12?0:i===12?ease(f,.19,.98)*.72:i===13?.72+.28*t:i===14||i===15?1:base(turns);
 const point=points[0]||null;
 const old=i<12||i>=20?null:i<16?orbit(0,peak*amp):i<=17?stored(u-90):orbit(0);
 const amplitude=Math.hypot(aperture-peak,14*.0005)*Math.exp(-turns/decay);
 // The last two diagnostic views are stroboscopic at the same azimuth.
 const sample=i===18||i===19?orbit(0,offset(turns)):null;
 const count=i<20?0:i===20?1:i===21?1+Math.floor(143*t):144;
 // Isolate one incoming pair, then advance the fill counter in pairs.
 const advance=lerp(C-6,C+13,ease(f,.11,.35))-C;
 const motion=f<.07?(C-6)*ease(f,0,.07):f>.45?lerp(13,C,ease(f,.45,1)):advance;
 const added=i===22?(advance<spacing?0:1+Math.floor((144*(passes-1)-1)*ease(f,.45,.97))):0;
 const n=1+Math.floor(added/144),slots=patterns(count),phase=added/144;
 const current=(slots.length+2*added)*perBucket*1e-6/T0;
 const fresh=i===22&&f>=.07&&f<.45?[capture(advance),capture(advance-spacing)]:[];
 const disk=i===19?offset(turns):0;
 return {stage,i,f,t,low,energy:prev?450:550,u,v,amp,points,point,stored:old,sample,turns,amplitude,disk,
  slots,count,n,phase,advance,motion,fresh,added,current,dispersion:dispersion(u),...view};
}
