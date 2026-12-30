import {C,ring,outside,kickPositions} from './hls-orbit.js';
import {transferEnd,inRing,transfer,sep} from './hls-transfer.js';
import {TAU,add,sub,mul,mix,pose,unit,lerp,fraction,ease,clamp} from './hls-time.js';
export const injectionStages=['bump','bumpPeak','septum','separate','kickerFall','betatron','damping','buckets','pattern','select','topup','equilibrium'];
export const T0=C/299792458,width=1.32e-6,decay=.0199,tune=4.44;
export const period=T0/45,step=C/45,slot=39;
export const pattern=Array.from({length:45},(_,j)=>j<35||j===39||j===40);
const q=pattern.map((v,j)=>v?1+.043*Math.cos(j*2.264)+.014*Math.sin(j*5.16):0);
const normal=q.reduce((a,b)=>a+b,0);
export const charges=k=>q.map((w,j)=>w*.500*T0*1e9/normal-(j===slot?.18*(3-clamp(k,0,3)):0));
export const ringCurrent=q=>q.reduce((a,b)=>a+b,0)*1e-6/T0;
export const pulse=turns=>Math.sin(Math.PI*clamp(.5+turns*T0/width));
export const xAmplitude=n=>.01*Math.exp(-n*T0/decay);
export const signed=s=>s-C*Math.floor(s/C+.5);
export function bumpShape(s){
 const x=Math.abs(signed(s));return .024*(1-fraction(x,kickPositions[2],kickPositions[3]));
}
export const shifted=(s,r)=>add(ring.at(s),mul(outside(s),r));
export const stored=(s,amp)=>shifted(s,amp*bumpShape(s));
export const offset=n=>xAmplitude(n)*Math.cos(TAU*tune*n);
export const newOrbit=(s,n)=>shifted(s,pulse(n)*bumpShape(s)+offset(n));
export function incoming(d){return inRing(d<0?transfer.at(55+d):sep.at(d));}
export const bucketAt=(j,turns=0)=>.2+(slot-j)*step+turns*C;
export const dt=8*3600,initial=500-.18e-6/T0;
export const interval=-dt*Math.log(initial/500);
export const replenish=t=>500*Math.exp(-(t%interval)/dt);
const full=[[0,0,0],39,unit([.13,1,.38])],eye=unit([-.72,.69,.78]),above=unit([-.12,1,.15]),along=unit([-.64,.8,-.76]);
const set=(p,d,u=above)=>[p,d,u];
const middle=shifted(.2,.029),left=stored(-1.5,1),start=incoming(-2.45);
const arc=set(ring.at(0),17.5),entrance=set(incoming(-.56),2.1),gap=set(middle,.167,along),wide=set(shifted(.2,.013),.48),selected=set(ring.at(.2),8.6);
const keys=[[transferEnd.focus,transferEnd.distance,transferEnd.direction],arc,entrance,gap,wide,full,wide,wide,full,full,selected,selected,full];
// A turn-resolved view uses the fractional horizontal tune at one station.
// The slow-motion envelope samples different turns, not a slowed RF clock.
export function injectionState(stage,value){
 const f=clamp(value),i=injectionStages.indexOf(stage),a=keys[i],b=keys[i+1];
 let amp=0,turns=0,phase=0,s=.2,old=null,fresh=null,way=[],added=3,shot=0,p=0,mode='orbit',bunches=0,time=0;
 const between=(t,p,d,u=above)=>[t,...set(p,d,u)];
 if(i===0){
  amp=ease(f,.28,1)*.62;s=lerp(-5.81,-1.82,ease(f,.2,.93));old=f<.125?null:stored(s,amp);fresh=incoming(lerp(-2.45,-1.62,ease(f,.25,1)));
  way=[between(.25,ring.at(-4.43),8.9,eye),between(.57,old,5.76),between(.78,old,6.95)];
 }else if(i===1){
  amp=lerp(.62,1,ease(f,0,.83));s=lerp(-1.82,-.62,ease(f));old=stored(s,amp);fresh=incoming(s+.2);
  way=[between(.27,left,3.28),between(.58,old,.633,along),between(.76,old,.526,along)];
 }else if(i===2){
  amp=1;
  const d=f<.46?lerp(-.42,0,ease(f,0,.46)):lerp(0,.4,ease(f,.46,.98));
  fresh=incoming(d);s=d-.2;
  old=stored(s,amp);phase=d;
  const centre=mix(old,fresh,.68);
  way=[between(.12,centre,1.55),between(.33,centre,1.22),between(.47,centre,.976),between(.69,centre,.54,along),between(.86,centre,.255,along)];
 }else if(i===3){
  amp=1;old=stored(.2,1);fresh=newOrbit(.2,0);
  way=[between(.39,middle,.088,along),between(.76,middle,.092,along)];
 }else if(i===4){
  turns=width/(2*T0)*ease(f,.29,1);amp=pulse(turns);s=.2+turns*C;
  old=stored(s,amp);fresh=newOrbit(s,turns);
  way=[[.11,...arc],[.285,...full],[.86,...full]];
 }else if(i===5||i===6){
  mode='sample';
  const t=ease(f,i===5?.34:.1,.96);
  turns=i===5?3+12*t:15+450000*t;
  phase=i===5?turns*(tune-4):15*(tune-4)+6*t;
  old=ring.at(.2);fresh=shifted(.2,xAmplitude(turns)*Math.cos(TAU*phase));
  way=i===5?[between(.15,ring.at(.2),9.35),between(.34,old,.37),between(.81,old,.209)]:[between(.16,old,.235),between(.85,old,.23)];
 }else if(i===7){
  mode='clock';turns=ease(f,.38,1);bunches=1;
  way=[between(.19,ring.at(.2),8.93),[.38,...full],[.93,...full]];
 }else if(i===8){
  mode='fill';bunches=Math.min(37,1+Math.floor(ease(f,0,.85)*36));added=0;
 }else if(i===9){
  mode='select';bunches=37;added=0;turns=-1+ease(f,.04,.65);
  way=[[.54,...full],between(.81,ring.at(.2),12.28)];
 }else if(i===10){
  mode='topup';bunches=37;const t=f*3;shot=Math.min(2,Math.floor(t));p=t-shot;
  added=shot+Number(p>=.89);
  amp=Math.sin(Math.PI*(p<.48?.5*ease(p,.045,.48):.5+.5*ease(p,.48,.895)));
  const d=lerp(shot===0?-2.45:.242,.4,ease(p,.08,.48));
  if(p>=.08&&p<.89){
   const t=ease(p,.48,.89);
   fresh=p<.48?incoming(d):shifted(.2,.024*amp+.01*(1-t)*Math.cos(3*TAU*t));
  }
  old=stored(.2,amp);
  way=[between(.027,ring.at(-1.12),5.36),between(.104,ring.at(-.56),4.52),
   between(.152,middle,.61,along),between(.187,middle,.26,along),
   between(.293,ring.at(.19),.44,along),between(.332,ring.at(.15),.49,along),
   between(.498,ring.at(.2),.261,along),between(.643,ring.at(.15),.49,along),
   between(.823,ring.at(.2),.261,along),between(.94,ring.at(.2),.28,along)];
 }else{
  mode='current';bunches=37;turns=ease(f,.19,1)*4;time=turns*interval;
  way=[[.25,...full],[.94,...full]];
 }
 const q=charges(added);
 const current=i===11?replenish(time):ringCurrent(q);
 return {i,stage,f,accrued:added*.18,amp,turns,phase,s,old,fresh,mode,added,bunches,current,q,shot,p,time,...pose(f,[[0,...a],...way,[1,...b]])};
}
