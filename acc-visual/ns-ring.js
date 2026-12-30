import {NS as injector} from './ns-feed.js';
import {NS,nsRing as ring,track,offset,optics,nsRF,strength,turnEnergy,chxWorld,chxDirection} from './ns-ring-orbit.js';
import {TAU,unit,ease,mix,lerp,yaw,clamp} from './ns-time.js';
const {C,L,source,period,lambda,T,ip}=NS;
const start=[-.24,1,.55],side=[-.21,.43,1],cross=[-1,.14,.093],roof=[-.11,1,.17],
 diagonal=[-.38,.78,.81],above=[-.18,1,.48],end=[-.26,.79,1],top=unit([-.07,1,.27]);
const A=2*C,D=A+8*L,R=A+22*L,B=A+24*L,H=A+27*L,X=3*C+source,W=419;
const frames=[
 ['start',ip,.145,start],['blade',.8,.141,roof,.262],['pick',.964,.188,diagonal,.26],
 ['k3',1.97,.365,above,1.21],['drift',2.27,.274,roof,.47],['k4',3.858,.517,above,1.56],
 ['bump',3.858,11.8,above],['bpm',4.935,.286,diagonal],['gradient',5.29,.56,roof,.65],
 ['skew',5.59,.45,cross,.675],['focus',6.545,.84,above,1.22],['arc',10.95,1.4,roof,3.65],
 ['dispersion',13.697,.93,diagonal,2.87],['sext',13.953,.454,above,.96],
 ['achromat',19.31,1.82,roof,5.6],['short',L,2.81,above,7.1],['pair',2*L,5.55,diagonal,24.1],
 ['return',C-3.85,4.99,above,W],['quiet',C+ip,.227,above,5.4],['phase',A+ip,.225,roof,W],
 ['damp',A+ip,.151,cross],['slots',A+ip,W,top],['topup',A+ip,W,top],
 ['ports',A+ip,W,top],['tripole',A+4*L+16.355,.764,above,W],
 ['wigglers',D-3.591,4.2,diagonal,W],['fan',D-3.15,.714,roof],['recoil',D-1.41,.857,above,1.861],
 ['equilibrium',D+1.89,.335,cross,3.31],['dipole',D+17.46,1.087,above,14.2],
 ['budget',R-2.22,4.6,above,W],['solid',R-.429,1.12,diagonal,2.18],['cell',R,.924,side],
 ['synchronous',R,.74,diagonal],['gain',R+.19,.82,side],['hom',R+.801,.74,diagonal,.98],
 ['pairrf',B-2.198,3.82,above,40.1],['flat',B+2.106,1.71,diagonal,5.54],
 ['contact',B+3.43,.222,above,1.588],['power',B+3.43,.205,diagonal],['hex',H-.55,2.14,above,W],
 ['length',H+.55,.326,above,1.68],['error',H+3.59,.344,diagonal,3.61],
 ['control',H+5.6061,.566,above,2.71],['orbit',H+5.6061,6.7,roof],
 ['choose',X-1.5,3.8,above,W],['spot',X-1.5,.122,cross],['gap',X-1.5,.173,diagonal],
 ['field',X-1.46,.105,roof],['motion',X-1.34,.208,roof],['phase5',X-1.14,.316,above],
 ['wave',X+1.5,2.38,above,3.7],['cone',X+3.172,1.64,diagonal,2.595],['exit',X+4,2.2,end,2.4]
];
export const nsStages=frames.slice(1).map(([k])=>'ns-'+k);
const ids=Object.fromEntries(nsStages.map((id,i)=>[id,i+1])),index=k=>ids['ns-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(s).theta,unit(v)));
export const nsEntry={focus:track(ip).p,direction:dirs[0],distance:.145};
export const nsEnd={focus:chxWorld([4,0,0]),direction:chxDirection(unit(end)),distance:2.2};
export function signal(n,d){
 const t=5*Math.PI*d;
 return Math.abs(Math.sin(t))<1e-10?(n/150)**2:(Math.sin(n*t)/(150*Math.sin(t)))**2;
}
export const heat=I=>(I/500)**2;
export const aperture=(x,y)=>+(Math.abs(x)<=.25&&Math.abs(y)<=.15);
export const visual=4210;
export function trajectory(x,scale=1){
 if(Math.abs(x)>=1.5)return chxWorld([x,0,0]);
 const phase=(x+1.5)*TAU/period,edge=ease(x,-1.5,-1.49)*(1-ease(x,1.49,1.5));
 return chxWorld([x,0,NS.amplitude*scale*edge*Math.cos(phase)]);
}
// One selected pulse meets the reference bucket at C30. Scale each clock
// segment independently so the last 41 m and first stored arc stay legible.
export const captured=injector.charge*.9;
export function fillClock(f){
 const station=f<.45?-C+(C-41)*ease(f,0,.45):f<.70?-41*(1-ease(f,.45,.70)):f<.89?34*ease(f,.70,.89):34+(C-34)*ease(f,.89,1);
 return {move:station+C,front:ip+station,visible:f>=.45&&f<.89,accepted:ease(station,0,1.1)};
}
export function currentExample(f){
 const dq=captured*1000/T;
 return NS.nominal-dq*clamp(f/.70)+dq*fillClock(f).accepted;
}
// Both rays and electron positions use the same exaggerated orbit. A smooth
// envelope closes the deflection at both ends of the insertion device.
export function sweep(x,hex=false){
 const period=hex?.07:.1,len=hex?1.1:3.4;
 if(x<=0||x>=len)return {x:0,slope:0};
 const k=TAU/period,a=hex?.0031:.0048,r=Math.min(x,len-x)/period;
 const w=ease(r),dw=r>=1?0:6*r*(1-r)*(x<len/2?1:-1)/period;
 return {x:a*w*Math.sin(k*x),slope:a*(w*k*Math.cos(k*x)+dw*Math.sin(k*x))};
}
export function residual(z,u){
 return (13*Math.cos(TAU*z/8)+4*Math.sin(TAU*z/3))*(1-.965*u);
}
export const sigmaX=(b,e=747)=>Math.sqrt(b*e);
export const rfGain=a=>NS.voltage*Math.sin(a)/3;
const zoom=(a,b,u)=>a*Math.pow(b/a,u);
export function nsState(id,f){
 const n=ids[id];if(!n)return null;
 const a=frames[n-1],b=frames[n],key=b[0];
 f=clamp(f);const u=ease(f),peak=b[4]||Math.max(a[2],b[2]);
 const far=peak>=W,lo=far&&a[2]<W,hi=far&&b[2]<W;
 const q=far?ease(f,lo?.344:0,hi?.656:1):u,s=lerp(a[1],b[1],q),loc=s%C,cell=Math.floor((loc+4.43)/L),v=loc-cell*L;
 const approach=key==='topup'?ease(f,.17,.67)*(1-ease(f,.734,1)):0;
 const distance=approach?zoom(W,8.9,approach):far?zoom(zoom(a[2],peak,lo?ease(f,0,.444):1),b[2],hi?ease(f,.556,1):0)
  :zoom(a[2],b[2],u)*(Math.max(1,peak/Math.max(a[2],b[2]))**(4*u*(1-u)));
 const wide=ease(distance,124,411),direction=unit(mix(unit(mix(dirs[n-1],dirs[n],u)),top,wide));
 const inject=n<=index('damp'),damp=key==='damp',t=inject?(s-ip)*T/C:0,g=strength(t);
 const flight=inject?track(s):null,X0=s-X,onID=n>=index('gap');
 const envelope=damp?Math.exp(-5*u):inject?1:0;
 const x=damp?flight.x*envelope*Math.cos(8*TAU*u)*(1-ease(u,.8,1)):flight?.x||0;
 const xp=(flight?.xp||0)*envelope,bump=flight?.bump.x||0;
 const point=onID?trajectory(X0,visual):offset(s,x/1000);
 const target=key==='topup'?ring.at(clamp(fillClock(f).front,ip-41,ip+34)):point;
 const focus=mix(target,ring.centre,wide);
 const periods=clamp((X0+1.5)/period,0,150),slip=lambda*periods*5;
 const beta=optics(loc),buckets=key==='slots'?1+Math.floor(u*1055):1056;
 const fill=fillClock(f),move=key==='slots'||key==='ports'?C*u:key==='topup'?fill.move:0;
 const current=key==='power'?lerp(400,500,u):key==='contact'?lerp(500,400,u):key==='topup'?currentExample(f):500;
 const phase=key==='synchronous'?NS.phi+.44*Math.sin(TAU*u):key==='cell'?NS.phi+TAU*2*u:NS.phi;
 const emittance=key==='equilibrium'?957+1129*Math.exp(-6*u):747;
 const correction=key==='orbit'?u:0;
 return {stage:id,key,s,i:n-1,u,f,t,g,q,move,fill,loc,cell,v,inject,damp,x,xp,bump,point,wide,focus,distance,direction,
  stored:flight?.stored||ring.at(s),slip,periods,sourceX:X0,onID,envelope,buckets,current,phase,emittance,correction,
  ...turnEnergy(loc),...beta};
}
