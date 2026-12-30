import {SIRIUS,siriusRing as ring,offset,optics,track,budget,oscillation,kick,beamSize,carnaubaWorld,carnaubaDirection,KAt,resonance,angleEnergy,slippage,grating} from './sirius-ring-orbit.js';
import {unit,ease,TAU,yaw,lerp,clamp,mix} from './sirius-time.js';
const {C,T,nlk,bc,R1,R2,source,gap,phi,L}=SIRIUS,N=nlk;
const enter=[-.24,1,.52],side=[-.15,.32,1],cross=[-1,.115,.152],roof=[-.11,1,.132],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.079,1,.262]);
const W=329,V=C+source;
const frames=[
 ['start',0,.115,enter],['inside',.121,.119,roof],['approach',1.081,1.15,above,1.44],
 ['standby',3.196,.719,diagonal,2.65],['ceramic',N-.225,.265,side,.644],
 ['wires',N-.135,.083,cross],['profile',N-.051,.092,roof,.134],['kick',N,.128,above],
 ['trim',N+.182,.095,cross,.284],['pulse',N+.42,.313,diagonal,.378],
 ['pickup',4.599,.263,above,.81],['quad',5.134,.412,diagonal,.827],
 ['quad2',5.843,.503,above,.914],['b1',6.598,1.769,roof],['q1',8.042,.578,above,1.996],
 ['sext',8.477,.417,diagonal,.749],['b2',10.257,1.901,roof,2.67],
 ['waist',12.592,1.136,above,3.215],['pole',bc-.263,.881,diagonal,2.113],
 ['core',bc,.249,roof,.472],['hard',bc+.055,.533,above],['noise',bc+.276,.719,side],
 ['pair',17.824,4.864,above],['five',21.484,21.14,above],
 ['straight',27,2.093,roof,11.45],['ring',C-13.2,W,top,W],['turn',C,.181,above,W],
 ['phase',C,.165,roof],['damping',C,.098,cross],['topup',C,.168,roof],['buckets',C,W,top],
 ['rfsite',C+R1-.568,3.714,diagonal,W],['vessel',C+R1-.317,1.392,side],
 ['feed',C+R1-.152,.872,above],['rf1',C+R1,.397,cross],['synchronous',C+R1+.153,.776,side],
 ['twin',C+R2-.228,1.384,above,3.33],['rf2',C+R2,.558,diagonal],
 ['gain',C+R2+.2,1.823,above],['map',C+76.89,W,top,W],['ports',V-7,W,top,W],
 ['focus',V-1.604,5.22,above,W],['cnb',V-.885,1.778,diagonal],['gap',V-.826,.523,roof],
 ['ffwd',V-.75,.467,above],['vpu',V-L*.5,.322,side],['vertical',V-L*.5+.029,.102,side],
 ['polar',V-.621,.194,cross,.268],['period',V-.493,.27,side],
 ['slip',V-.311,.429,diagonal],['gain7',V,.692,side],['coherent',V+.496,.898,diagonal],
 ['emission',V+.7395,.788,side],['tangent',V+1.87,1.462,roof,1.92],['exit',V+4,2.2,end,3.56]
];
export const siriusStages=frames.slice(1).map(([k])=>'sirius-'+k);
const steps=Object.fromEntries(siriusStages.map((k,i)=>[k,i])),index=k=>steps['sirius-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(s).theta,unit(v)));
export const siriusEntry={focus:track(0).p,direction:dirs[0],distance:.115};
export const siriusEnd={focus:carnaubaWorld([4,0,0]),direction:carnaubaDirection(unit(end)),distance:2.2};
const samples=Array.from({length:21},(_,j)=>track((1+j)*C).x);
export function turnOffset(n){
 const v=clamp(n,0,20),j=Math.min(19,Math.floor(v));
 return lerp(samples[j],samples[j+1],v-j);
}
export function damping(ms){
 const t=ms/SIRIUS.tau;
 return samples.at(-1)*Math.cos(TAU*t)*Math.exp(-t)*(1-ease(t,4.7,5));
}
export const pulseCurrent=t=>Math.max(0,Math.cos(Math.PI*t/3.28));
export const storedCurrent=u=>200-.37*clamp(u/.52)+.37*ease(u,.52,.594);
export const feedForward=g=>7*Math.exp(-(g-10)/15);
export function siriusState(id,f){
 const i=steps[id];if(i==null)return null;
 const a=frames[i],b=frames[i+1],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.313,wideEnd?1:.687):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.429)),b[2],ease(f,.571,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,142,W),direction=unit(mix(unit(mix(dirs[i],dirs[i+1],u)),top,wide));
 const inject=i<=index('damping'),phase=key==='phase',damp=key==='damping',X=s-V;
 const env=damp?Math.exp(-5*u)*(1-ease(u,.84,1)):1;
 const x=phase?turnOffset(20*u):damp?damping(5*u*SIRIUS.tau):inject?track(s).x:0;
 const t=s*T/C,r=key==='synchronous'?phi+.124*Math.sin(u*TAU):key==='vessel'||key==='feed'?Math.PI*u:phi;
 const g=i<index('gap')?80:key==='gap'?lerp(80,gap,u):key==='ffwd'?lerp(gap,80,Math.sin(Math.PI*u)**2):key==='gain7'?lerp(gap,9.7,Math.sin(Math.PI*u)**2):gap;
 const error=feedForward(g),lead=slippage(u),theta=key==='emission'?80*Math.sin(TAU*u):0;
 const probe=key==='coherent'?10+.056*Math.sin(TAU*u):10;
 const detune=7*(probe/10-1),power=grating(detune),pulse=key==='pulse'?pulseCurrent(1.8*u):1;
 const field=ring.frame(s).field,current=key==='topup'?storedCurrent(u):200;
 const onID=i>=index('vpu'),o=oscillation(X,g,7850),point=onID?o.p:offset(s,x*.001);
 const focus=mix(point,ring.centre,wide);
 return {stage:id,key,i,f,u,q,point,focus,direction,distance,wide,s,loc,t,x,inject,damp,phase,env,current,field,X,onID,o,g,r,
  error,lead,theta,probe,detune,power,pulse,K:KAt(g),energy:theta?angleEnergy(theta):resonance(g),kick:kick(x),size:beamSize(s),...optics(s),...budget(s)};
}
