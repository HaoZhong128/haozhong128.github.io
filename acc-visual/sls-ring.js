import {SLS,slsRing as ring,slsRF,offset,optics,track,budget,oscillation,lambda,slip,dV,xilWorld,xilDirection} from './sls-ring-orbit.js';
import {unit,ease,TAU,yaw,lerp,clamp,mix} from './sls-time.js';
const {C,T,first,source,phi,L,R}=SLS;
const enter=[-.24,1,.52],side=[-.15,.32,1],cross=[-1,.115,.152],roof=[-.11,1,.132],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.079,1,.262]);
const W=174,V=C+source,A=C+slsRF[0],H=C+R;
const frames=[
 ['start',0,.061,enter],['y3',.087,.084,roof],['qa',.39,.398,diagonal,.549],
 ['pair',1.32,1.56,above],['third',2.11,.683,roof,1.742],['fourth',3.19,.766,diagonal,1.833],
 ['bump',3.73,12.5,above],['match',4.121,.517,diagonal,12.6],['soq',4.476,.271,side,.537],
 ['oct',4.527,.154,cross],['be',5.925,.652,above,1.998],['sxq',6.155,.372,diagonal],
 ['ve',6.3725,.438,above],['anm',6.896,.336,roof,.926],['reverse',7.285,.251,above,.51],
 ['vb',7.875,.459,diagonal,1.119],['bn',8.17,.529,roof],['exitvb',8.465,.441,above],
 ['close',9.055,.48,roof,1.048],['cell',10.33,2.237,above],
 ['sb',first,.398,diagonal,3.082],['hard',first+.121,.442,roof],
 ['arc',18.21,12.91,above],['short',23.16,4.632,diagonal,13.2],
 ['medium',44.935,4.551,above,25.3],['thirds',C-7.52,W,top,W],['return',C,.104,roof,W],
 ['decay',C,.119,above],['merge',C,.074,above],['clock',C,W,top],['monitor',C,W,top],
 ['station',A-.32,5.07,above,W],['drive',A-.144,.946,diagonal],['field',A,.423,side],
 ['synchronous',A+.118,.526,side],['hom',A+1.2,1.113,diagonal,1.99],
 ['quartet',A+3.6,3.31,above,4.47],['budget',A+4.142,4.773,above],
 ['sectors',H-3,W,top,W],['passive',H-.267,1.714,diagonal,W],['harmonic',H-.1499,.406,side],
 ['phase',H+.1499,.215,side,.601],['lengthen',H+.466,.128,side,.256],['density',H+.681,.107,diagonal,.157],
 ['xil',V-.87,1.953,above,11.961],['u70',V-.77,.681,roof],['swing',V-.70,.156,roof],
 ['polarization',V-.546,.148,cross,.293],['period',V-.385,.288,above,.375],['ev',V-.153,.444,roof],
 ['interfere',V+.217,.722,diagonal],['angle',V+.61,.725,roof],['eu',V+.77,.996,diagonal],
 ['port',V+1.678,1.258,roof,1.812],['exit',V+4,2.2,end,3.622]
];
export const slsStages=frames.slice(1).map(([k])=>'sls-'+k);
const steps=Object.fromEntries(slsStages.map((k,i)=>[k,i])),index=k=>steps['sls-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(Math.min(s,V)).theta,unit(v)));
export const slsEntry={focus:track(0).p,direction:dirs[0],distance:.061};
export const slsEnd={focus:xilWorld([4,0,0]),direction:xilDirection(unit(end)),distance:2.2};

export function slsState(id,f){
 const i=steps[id];if(i==null)return null;
 const a=frames[i],b=frames[i+1],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.313,wideEnd?1:.687):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.429)),b[2],ease(f,.571,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,69,W),direction=unit(mix(unit(mix(dirs[i],dirs[i+1],u)),top,wide));
 const inject=i<=index('merge'),damp=key==='merge',settle=key==='decay',X=s-V;
 const extra=damp?3:settle?u*3:0,time=s*T/C+extra*T;
 const current=key==='monitor'?400-.31*clamp(u/.615)+.31*ease(u,.615,.69):400;
 const t=inject?track(s+Math.round(extra)*C):null,env=damp?Math.exp(-5*u):1;
 const bb=inject?4*Math.cos(Math.PI*clamp(time,-3000,3000)/6000):0;
 const ang=TAU*(SLS.tune%1)*(1+extra);
 const x=damp?3*env*Math.cos(ang+TAU*5*u):settle?bb+3*Math.cos(ang):t?.x||0;
 const r=key==='synchronous'?phi+.284*Math.sin(TAU*u):key==='drive'?TAU*u:key==='field'?phi*u:phi;
 const k=key==='ev'?SLS.K-(SLS.K-3)*Math.sin(Math.PI*u)**2:SLS.K;
 const theta=key==='angle'?.0003*Math.sin(TAU*u):0;
 const wavelength=lambda(k,theta),N=key==='interfere'?4+Math.round(18*u):22;
 const onID=i>=index('u70'),o=oscillation(X,1270,k);
 const point=onID?o.p:offset(s,.001*x),focus=mix(damp?mix(point,ring.at(s),ease(u,.81,1)):point,ring.centre,wide);
 const strength=i<41?0:i===41?u:1;
 const delta=Math.PI/3*(2*u-1),fundamental=dV(delta,0),sum=dV(delta);
 const length=1/Math.sqrt(1-strength*(1-1/2.5**2));
 return {stage:id,key,i,s,loc,t:time,u,f,q,distance,wide,direction,focus,point,X,inject,damp,settle,env,x,g:t?.g||0,
  bumped:settle||damp?bb:t?.bump||0,current,length,r,onID,o,k,N,theta,wavelength,delta,fundamental,sum,strength,lead:slip(u),field:ring.frame(s).field,...optics(s),...budget(s)};
}
