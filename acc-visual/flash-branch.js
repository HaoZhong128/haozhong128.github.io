import {openLine} from './facility-orbits.js';
import {arrival} from './flash-injector.js';
import {add,mul,lerp,unit,rad,clamp,pose,ease,fraction,yaw} from './flash-time.js';
// The two flat-top kickers and three offset quadrupoles share one bore.
// Fit the integrated slopes to the measured septum separation. At 12 m
// the vertical slope is zero so the upper beam enters the DC field level.
const j=.0011,h=.00019;
const u=(.020-j*(10.8+9.35)-h*7.65-(2*j+h)*-1.4)/(4.6-1.4);
export const vertical=[[1.2,.87,j],[2.65,.87,j],[4.35,.29,h],[7.4,.31,u],[10.6,.3,-(2*j+h+u)],
 [35.4,.35,.004],[39.4,.35,-.004]];
export const bends=[[12.86,1.68,6.5*rad],[21.3,.54,-2.5*rad],[29.1,1.06,4*rad],[32.45,1.06,4*rad]];
const base=openLine([140,0,0],0,42,bends);
function lift(s){
 let y=0,slope=0;
 for(const [m,l,theta]of vertical){
  const t=clamp((s-m)/l+.5);
  y+=theta*(t===1?s-m:l*t*t/2);slope+=t*theta;
 }
 return [y,slope];
}
export const common=openLine([140,0,0],0,18);
export const arc={C:base.C,at:s=>add(base.at(s),[0,lift(s)[0],0]),dir:s=>unit(add(base.dir(s),[0,lift(s)[1],0]))};
export const arcAngle=12*rad,axis=arc.dir(arc.C),origin=arc.at(arc.C);
export const arcDir=p=>yaw(arcAngle,p),arcWorld=p=>add(origin,arcDir(p));
export const gates=t=>({channel:arrival(t),field:ease(t,304,346)*(1-ease(t,753,796))});
export const branchStages=['through','gap','kick','lambert','reverseBend','closeArc'];
const eye=[-.16,.90,.75],side=[-.08,.32,1],top=[-.083,1,.35],back=[.18,1,.70],initial=[[140,0,0],7,[.16,1,.72]];
const home=[[260,0,.4],6.2,back],gate=[arc.at(1.9),5.66,eye],bore=[arc.at(12),.175,[-.48,.36,1]];
const next=[arc.at(14.65),3.21,top],last=[arc.at(33.25),5.9,top],out=[origin,6,arcDir([-.16,.95,.55])];
const follow=(line,s,d,u)=>[line.at(s),d,u];
export function branchState(stage,t){
 const f=clamp(t),i=branchStages.indexOf(stage),route=i===0?common:arc;
 let s,keys;
 if(i===0){
  s=f<.57?12*ease(f,0,.57):12+6*ease(f,.65,1);
  keys=[[0,...initial],[.24,...follow(route,s,4.57,eye)],[.43,...follow(route,s,2.87,side)],[.60,...follow(route,s,.182,side)],[.735,...follow(route,s,1.28,side)],[.835,...follow(route,s,2.94,eye)],[1,[158,0,0],5.2,eye]];
 }else if(i===1){
  s=0;
  keys=[[0,...home],[.24,[247,0,0],48,back],[.49,[197,0,4],126,[.09,1,.58]],[.76,[148,0,0],25,eye],[.89,...gate],[1,...gate]];
 }else if(i===2){
  s=f<.36?3.4*ease(f,0,.36):3.4+8.6*ease(f,.36,.94);
  keys=[[0,...gate],[.15,...follow(arc,s,2.5,side)],[.33,...follow(arc,s,1.75,side)],[.52,...follow(arc,s,4.32,side)],[.72,...follow(arc,s,3.82,side)],[.92,...follow(arc,s,.229,side)],[1,...bore]];
 }else if(i===3){
  s=lerp(12,14.65,ease(f,.07,.98));
  keys=[[0,...bore],[.23,...follow(arc,s,.292,side)],[.52,...follow(arc,s,.6,side)],[.77,...follow(arc,s,1.86,top)],[1,...next]];
 }else if(i===4){
  s=lerp(14.65,33.25,ease(f));
  keys=[[0,...next],[.23,...follow(arc,s,7.2,top)],[.45,...follow(arc,s,3.16,top)],[.65,...follow(arc,s,9.6,top)],[.82,...follow(arc,s,5,top)],[1,...last]];
 }else{
  s=lerp(33.25,42,ease(f));
  keys=[[0,...last],[.24,...follow(arc,s,2.5,side)],[.55,...follow(arc,s,3.5,side)],[.78,...follow(arc,s,1.87,side)],[1,...out]];
 }
 const time=i===0?299:i===1?300+50*ease(f,.63,1):350;
 // The final frame is the left limit of the gap. The first FLASH2 bunch
 // appears on the opening frame of the next shot at the same time stamp.
 const gateState=gates(time);
 if(i===1)gateState.channel=0;
 const [dx,,dz]=route.dir(s);
 return {stage,f,i,s,route,point:i===1?null:route.at(s),time,...gateState,angle:Math.atan2(dz,dx)/rad,y:1000*route.at(s)[1],...pose(f,keys)};
}
