import {SSRL,ssrlRing as ring,ssrlRF,ssrlStraights,offset,optics,track,budget,photon,oscillation,passage,pulsePower,exafsWorld,exafsDirection} from './ssrl-ring-orbit.js';
import {unit,ease,TAU,yaw,lerp,clamp,mix} from './ssrl-time.js';
const {C,T,source,R,D,launch,phi,tune,first}=SSRL;
const enter=[-.24,1,.52],side=[-.15,.32,1],cross=[-1,.115,.152],roof=[-.107,1,.132],axis=[-.91,.44,.199],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.079,1,.262]);
const W=151,V=C+source,A=ssrlRF[0],S=n=>ssrlStraights[n-1].s;
const frames=[
 ['start',0,.20,enter],['measure',.165804,.166,roof],['qf',.467,.461,cross,.629],['correct',.834,.389,diagonal,.749],
 ['qd',1.106,.39,roof,.588],['edge',1.439,.668,diagonal],['bend',first,1.77,roof],['gradient',2.601,1.127,cross],
 ['sd',3.237,.56,above,1.433],['sf',4.07,.487,roof,1.66],['qfc',4.606,.73,above,1.162],
 ['b2',SSRL.B[1].s,3.594,roof,5.07],['outer',8.741,.541,diagonal,3.61],['k3',10.333,1.261,above,3.078],
 ['bump',10.959,27.18,above],['standard',S(5),5.83,diagonal,28.6],['arc',S(7),15.993,roof,45],
 ['match',SSRL.B[10].s,8.71,diagonal,39.6],['east',D-3.27,7.82,above,15],
 ['firstivu',D-2.01,2.525,diagonal],['triplet',D,1.714,above,4.375],['secondivu',D+2.01,2.712,diagonal,4.375],
 ['axes',D+3.177,8.11,roof],['south',S(12),9.25,above,W],['iv',S(14),7.464,diagonal,59.93],
 ['ports',S(17),W,top,W],['station',A-.456,7.88,above,W],['feed',A-.213,1.436,diagonal],
 ['bell',A,.669,side],['phase',A+.121,.75,side],['hom',A+.237,.772,diagonal],
 ['second',A+1.508,1.653,above,3.118],['sum',A+4.524,5.113,diagonal,6.632],
 ['balance',R+3.17,W,top],['first',C,.212,roof,W],['decay',C,.244,above],
 ['merge',C,.196,cross],['clock',C,W,top],['pattern',C,W,top],['gap',C,W,top],
 ['wiggler',V-1.188,3.707,diagonal,W],['pole',V-1.094,.413,roof],['swing',V-1.035,.199,roof],
 ['opposite',V-.978,.251,above],['period',V-.92,.454,roof],['wide',V-.742,.653,diagonal],
 ['photon',V-.59,.597,above],['critical',V-.326,1.114,roof],['addition',V-.172,2.16,diagonal],
 ['side',V+launch,.793,roof],['spectrum',V+.296,1.431,above],['fan',V+.874,2.258,roof],
 ['aperture',V+1.676,2.66,diagonal],['leave',V+2.986,3.673,roof],['port',V+4,2.2,end]
];
export const ssrlStages=frames.slice(1).map(([k])=>'ssrl-'+k);
const steps=Object.fromEntries(ssrlStages.map((k,i)=>[k,i])),index=k=>steps['ssrl-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(Math.min(s,V)).theta,unit(v)));
export const ssrlEntry={focus:track(0).p,direction:dirs[0],distance:.20};
export const ssrlEnd={focus:photon(4),direction:exafsDirection(unit(end)),distance:2.2};

export function ssrlState(id,f){
 const i=steps[id];if(i==null)return null;
 const a=frames[i],b=frames[i+1],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.313,wideEnd?1:.687):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.429)),b[2],ease(f,.571,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,53,W),direction=unit(mix(unit(mix(dirs[i],dirs[i+1],u)),top,wide));
 const inject=i<=index('merge'),damp=key==='merge',settle=key==='decay',X=s-V;
 const time=s*T/C+(settle?u:damp?1:0)*T;
 const t=inject?track(s):null,env=damp?Math.exp(-5*u)*(1-ease(u,.803,1)):1;
 const n=1+(settle?u:damp?1:0),g=inject?pulsePower(time):0,bumped=settle||damp?0:t?.bump||0;
 const x=damp?track(2*C).x*env*Math.cos(TAU*6*u):settle?lerp(track(C).x,track(2*C).x,u):t?.x||0;
 const r=key==='phase'?phi+.267*Math.sin(TAU*u):phi;
 const meter=i>=36&&i<=38?passage(u,i===38):null;
 const scale=i<47?18:i===47?lerp(18,1,u):1;
 const ray=X>=launch,onID=s>=V-1.17,o=oscillation(X,scale),point=ray?photon(X):onID?o.p:offset(s,.001*x),focus=mix(point,ring.centre,wide);
 
 const pulses=['clock','pattern','gap','ports','balance','close'].includes(key);
 return {stage:id,key,i,s,loc,t:time,u,f,q,distance,wide,direction,focus,point,X,inject,damp,settle,env,x,g,n,pulses,meter,scale,
  bumped,r,o,onID,ray,field:ring.frame(s).field,...optics(s),...budget(s)};
}
