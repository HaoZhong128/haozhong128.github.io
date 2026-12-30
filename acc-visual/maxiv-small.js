import {smallRing as ring,smallIDs,SI,smallPaths,trackAt,offsetAt,blochWorld,blochDirection,betaAt,ellipse,sampleMIK,turnGain,turnLoss} from './maxiv-small-orbit.js';
import {clamp,ease,TAU,unit,mix,lerp,add,mul} from './maxiv-time.js';
const high=[-.09,1,.26],side=[-.24,.6,1],front=[-.97,.18,.18],look=[-.21,.98,.59],top=unit([-.11,1,.36]);
const local=(s,[x,y,z])=>{const q=ring.frame(s);return unit(add(add(mul(q.t,x),mul(q.n,-z)),[0,y,0]));};
// End s, camera distance, local direction, optional intermediate pullback.
// R1 survey frame. The optical path uses the same origin as the beamline.
const frames=[
 ['start',1.252,.145,[-.24,1,.55]],
 ['ip',1.79,.34,high,.56],['outer',2.32,.47,look,.72],
 ['gradient',3.32,.82,look,1.14],['focus',4.20,.59,high,1.1],
 ['pair',6.25,2.9,look,3.6],['second',14.25,2.9,look,9.8],
 ['dk',15.39,1,look,1.94],['wires',15.68,.153,front,.64],
 ['field',15.7,.115,front],['kick1',15.7,.164,high],
 ['lap',96+SI.ip,.28,high,56],['return',111.42,.98,look,22],
 ['sample',111.7,.126,front,.65],['kick2',111.7,.165,high],
 ['idle',207.7,1.85,look,56],['capture',303.7,1.87,look,56],
 ['damp',304.57,.32,front,.95],['slots',304.57,54,top],
 ['topup',304.57,54,top],['quiet',304.57,54,top],
 ['loss',314.92,1.82,side,42],['rf-in',318.52,1.63,look,4.9],
 ['rf-one',319.19,1.1,side,1.33],['rf-two',320.024,.98,side,1.2],
 ['passive',320.68,.78,look,1.01],['flat',321.35,.82,side,1.17],
 ['length',321.704,.28,high,.87],['balance',417.704,54,top,56],
 ['ports',417.704,54,top],['flex',432,2.89,look,32],
 ['species',440,2.71,look,9.4],['spot',454.79,.216,front,17.4],
 ['rows',454.824,.84,look],['shift',454.824,.71,look],
 ['polar',454.824,.385,[1,.12,.06]],['linear',454.824,.385,[1,.12,.06]],
 ['period',455.076,.33,high],['slip',455.412,.49,look,.71],
 ['add',456.42,.86,high,1.34],['cone',457.176,1.42,look,1.76],
 ['drift',458.32,1.5,look,1.91],['tangent',459.29,1.72,high,2.34],
 ['exit',460,2.2,[-.26,.79,1],2.61]
];
const ix=Object.fromEntries(frames.map(([key],i)=>[key,i]));
export const smallStages=frames.slice(1).map(([k])=>'r1-'+k);
export const smallEntry={focus:[1.252,0,.017],direction:unit(frames[0][3]),distance:.145};
export const smallEnd={focus:blochWorld([4,0,0]),direction:blochDirection(unit(frames.at(-1)[3])),distance:2.2};
const view=frames.map(([k,s,d,v])=>d>50?top:k==='exit'?smallEnd.direction:local(s,v));
const N=28,half=.084*N/2;
export function interference(n,detune){
 const t=detune*Math.PI;
 return Math.abs(Math.sin(t))<1e-10?(n/N)**2:(Math.sin(n*t)/(N*Math.sin(t)))**2;
}
// Ideal relative light-field phasor, looked at from +x along the ring.
// The 21 eV tune applies to planar mode after the row scan.
export const polarization=(shift,t)=>[Math.sin(TAU*t),shift*Math.cos(TAU*t)];
export function bunchLedger(f){
 const decay=clamp(f/.6),refill=clamp((f-.6)/.4),shots=Math.min(4,Math.floor(refill*4+1e-8));
 const min=(598*decay+2*refill)/60,amount=.875*SI.T/10000;
 const charges=Array(32).fill(SI.chargePerBucket);
 // Ten bunches per shot. Eight of the 32 buckets are revisited by
 // the fourth shot. The synthetic deficit matches that exact pattern.
 for(let k=0;k<4;k++)for(let n=0;n<10;n++)charges[(10*k+n)%32]+=amount*((k<shots?1:0)-decay);
 const current=1000*charges.reduce((a,b)=>a+b,0)/SI.T;
 return {min,refill,decay,shots,charges,current,amount,
  head:lerp(304.57,SI.ip-3+4*96,decay)+120*refill};
}
export function blochRay(x,shift=0,scale=1){
 if(x<=-half||x>=half)return blochWorld([x,0,0]);
 const phase=TAU*(x+half)/SI.period,d=SI.amplitude*scale;
 const edge=ease(x,-half,-half+.021)*(1-ease(x,half-.021,half));
 return blochWorld([x,d*edge*shift*Math.cos(phase),-d*edge*Math.sin(phase)]);
}
export function tangent(x,d){
 const h=1e-7,p=blochRay(x,0,470),a=blochRay(x-h,0,470),b=blochRay(x+h,0,470);
 return p.map((z,j)=>z+d*(b[j]-a[j])/(2*h));
}
// A fixed local clock stops while inspecting a kick. This prevents an
// instantaneous displacement and keeps the pre/post directions explicit.
export function smallState(id,f){
 const key=id.slice(3),i=ix[key];
 if(!i)return null;
 const a=frames[i-1],b=frames[i];
 f=clamp(f);
 const u=ease(f),flight=b[4]>10;
 const q=flight?ease(f,a[2]<10?.22:0,b[2]<10?.78:1):u;
 const s=lerp(a[1],b[1],q),loc=s%96,section=Math.floor(loc/8)+1;
 const pre=i<=ix.capture, damping=key==='damp',inject=pre||damping;
 const previous=smallPaths[0].kicks;
 const kick=key==='kick1'||key==='field'?previous[0]:key==='kick2'||key==='sample'?previous[1]:null;
 const t=(s-SI.mik)/96*SI.T,g=sampleMIK(t);
 const decay=damping?Math.exp(-4*u):pre?1:0;
 const phase=damping?4*u*SI.verticalDecay:0;
 const initial=inject?trackAt(s):{x:0,xp:0};
 const x=initial.x*(damping?1-ease(u):decay);
 const xp=kick?lerp(kick.before,kick.after,key.startsWith('kick')?u:0):initial.xp*decay;
 const action=kick?ellipse(x,xp):0;
 const onID=i>=ix.rows,sourceX=s-456;
 const shift=key==='shift'?u:key==='polar'?1:key==='linear'?1-u:0;
 const c=clamp((sourceX+half)/SI.period,0,28);
 const v=damping?Math.sin(8*TAU*u)*decay*.007:0;
 const electron=onID&&sourceX>=-half&&sourceX<=half?blochRay(sourceX,shift,470):offsetAt(s,x*.001,v);
 const photon=blochWorld([sourceX,0,0]);
 const point=i>=ix.tangent?mix(electron,photon,ease(sourceX,2.32,4)):electron;
 const approach=flight&&a[2]<10?ease(f,0,.32):1,depart=flight&&b[2]<10?ease(f,.68,1):0;
 const zoom=(m,n,w)=>m*Math.pow(n/m,w);
 const max=flight&&a[2]>50?a[2]:flight&&b[2]>50?b[2]:b[4]||Math.max(a[2],b[2]),exp=flight?approach*(1-depart):0;
 const distance=flight?zoom(zoom(a[2],max,approach),b[2],depart):zoom(a[2],b[2],u)*Math.pow(Math.max(1,max/Math.max(a[2],b[2])),4*u*(1-u));
 // Observe the transverse electric field end-on, above the open rows.
 const viewPhase=key==='polar'?ease(f,0,.43):key==='linear'?1:key==='period'?1-ease(f,0,.48):0;
 const orient=key==='polar'?viewPhase:key==='period'?1-viewPhase:u;
 const wide=ease(distance,11,53),focus=mix(mix(point,blochWorld([-1.03,.143,0]),viewPhase),ring.centre,wide);
 const direction=unit(mix(unit(mix(view[i-1],view[i],orient)),top,wide));
 const buckets=key==='slots'?Math.floor(31*u)+1:32;
 const topup=key==='topup'?bunchLedger(f):null;
 const {refill,shots,current,min}=topup||{refill:0,shots:0,current:500,min:0};
 const fieldTime=key==='rows'?u:key==='shift'?1+u:key==='polar'?2+u:key==='linear'?3+u:0;
 const phaseRF=key==='flat'?lerp(-.48,.48,u):0;
 const activeLC=i<ix.passive?0:key==='passive'?.5*u:key==='flat'?.5+.5*u:1;
 return {stage:id,i:i-1,key,f,u,q,s,loc,t,g,x,xp,action,kick,phase,decay,inject,damping,buckets,min,current,
  shift,c,sourceX,photon,electron,point,distance,direction,focus,section,wide,exp,phaseRF,activeLC,refill,shots,topup,fieldTime,
  fields:key==='length'?u:0,loss:turnLoss(loc),gain:turnGain(loc),
  betaX:betaAt(loc),betaY:betaAt(loc,1),id:smallIDs.find(m=>Math.abs(m.s-loc)<1.65)};
}
