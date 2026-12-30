import {TLS,tlsRing as ring,tlsRF,tlsStraights,offset,optics,track,budget,photon,oscillation,pulsePower,mottWorld,mottDirection,sw6,wiggler,shifter,fieldSum,thetaScale,fundamental,addresses,fillAt} from './tls-ring-orbit.js';
import {unit,ease,TAU,yaw,lerp,clamp,mix} from './tls-time.js';
const {C,T,source,R,D,launch,phi,tune,first}=TLS;
const enter=[-.24,1,.52],side=[-.15,.32,1],cross=[-1,.115,.152],roof=[-.107,1,.132],axis=[-.91,.44,.199],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.079,1,.262]);
const W=76,V=C+source,A=tlsRF[0],S=n=>tlsStraights[n-1].s,k3=1.10-TLS.delta,k4=2.585-TLS.delta;
const frames=[
 ['start',0,.17,enter],['clear',.071,.181,roof],['k3',k3,.454,above,.594],['slope',.724,.317,roof,.439],
 ['swls',D-.121,.49,diagonal,.671],['three',D+.217,.474,roof],['k4',k4,.483,above,.834],['bump',k4+.124,10.817,above],
 ['bpm',2.25,.341,roof],['qd',2.532,.416,cross,.541],['qf',3.182,.531,diagonal,1.07],
 ['match',4.072,.666,above,1.361],['edge',4.631,.662,roof,1.33],['bend',first,1.679,roof],
 ['sd',6.267,.519,diagonal,1.684],['dispersion',7.042,.614,above,1.23],['sf',7.417,.433,cross,.729],
 ['middle',TLS.B[1].s,2.661,roof,3.153],['b3',TLS.B[2].s,2.244,above,6.671],
 ['tba',16.19,25.44,roof],['epu',S(2),5.633,diagonal],['iasw',S(2)+8.7325,1.616,above,13.86],
 ['u50',source,6.475,roof,17.51],['lattice',A-2.33,W,top,W],['station',A-.586,3.061,above],
 ['feed',A-.32,1.287,diagonal],['bell',A,.882,side],['phase',A+.064,.66,side],
 ['hom',A+.602,1.11,diagonal,1.246],['sw60',S(4)+1.512,.344,roof,3.93],
 ['w200',S(5),5.813,diagonal,32.179],['u90',S(6),6.479,roof,31.385],
 ['ports',C-4,W,top,W],['balance',C,W,top],['first',C,.192,roof],['decay',C,.184,above],
 ['merge',C,.154,cross],['clock',C,W,top],['train',C,W,top],['move',C,W,top],['pattern',C,W,top],
 ['undulator',V-1.91,4.376,diagonal],['pole',V-1.872,.235,cross],['swing',V-1.843,.157,roof],
 ['tangent',V-1.809,.126,roof],['period',V-1.772,.172,above],['overlap',V-1.669,.258,roof],
 ['narrow',V-1.21,.746,diagonal,.842],['coherent',V-.58,1.119,above,1.32],['photon',V,.839,roof,1.08],
 ['spectrum',V+.446,.914,above,1.13],['field',V+1.025,.749,roof,1.272],['select',V+1.89,1.65,above,1.912],
 ['drift',V+2.892,1.88,diagonal,2.422],['port',V+4,2.2,end]
];
export const tlsStages=frames.slice(1).map(([k])=>'tls-'+k);
const steps=Object.fromEntries(tlsStages.map((k,i)=>[k,i])),index=k=>steps['tls-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(Math.min(s,V)).theta,unit(v)));
export const tlsEntry={focus:track(0).p,direction:dirs[0],distance:.17};
export const tlsEnd={focus:photon(4),direction:mottDirection(unit(end)),distance:2.2};

export function tlsState(id,f){
 const i=steps[id];if(i==null)return null;
 const a=frames[i],b=frames[i+1],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.313,wideEnd?1:.687):u;
 const atSw6=key==='sw60',s=atSw6?lerp(a[1],sw6.s-.12,ease(f,0,.449))+.12*ease(f,.474,1):lerp(a[1],b[1],q),loc=(s%C+C)%C;
 let distance=atSw6?zoom(zoom(a[2],peak,ease(f,0,.23)),b[2],ease(f,.259,.497)):far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.429)),b[2],ease(f,.571,1)):zoom(a[2],b[2],u);
 const closeGap=key==='field'?ease(f,0,.394)*(1-ease(f,.65,1)):0;
 if(closeGap)distance=zoom(distance,.157,closeGap);
 const wide=ease(distance,32,W),original=unit(mix(unit(mix(dirs[i],dirs[i+1],u)),top,wide));
 const direction=unit(mix(original,yaw(ring.frame(source).theta,unit([-.08,.082,1])),closeGap));
 const inject=i<=index('merge'),damp=key==='merge',settle=key==='decay',X=s-V;
 const time=s*T/C+(settle?u:damp?1:0)*T;
 const t=inject?track(s):null,env=damp?Math.exp(-5*u)*(1-ease(u,.803,1)):1;
 const n=1+(settle?u:damp?1:0),g=inject?pulsePower(time):0;
 const orbit=settle?17.3*g:damp?track(2*C).bump*(1-ease(u,0,.109)):t?.bump||0;
 const x=damp?orbit+(track(2*C).x-track(2*C).bump)*env*Math.cos(TAU*6*u):settle?orbit+lerp(track(C).x-track(C).bump,track(2*C).x-track(2*C).bump,u):t?.x||0;
 const r=key==='phase'?phi+.267*Math.sin(TAU*u):phi;
 const gap=key==='field'?Math.sin(Math.PI*u)**2:0,setting=TLS.K+.79*gap;
 const sw=(atSw6||key==='w200'&&loc<sw6.s+.54)?wiggler(loc-sw6.s):null,triplet=shifter(loc-D);
 const ray=X>=launch,onID=s>=V-1.901,o=oscillation(X,632,setting),point=ray?photon(X):onID?o.p:offset(s,.001*x),focus=mix(point,ring.centre,wide);
 const completed=Math.floor(clamp((X+1.90)/.05+1e-8,0,76)),count=Math.max(1,completed);
 const phase=(clamp(X+1.90,0,3.8)*1000+1e-7)%50;
 const energy=fundamental(setting),sample=i===49?265+11*Math.sin(TAU*u):265,view=i>=45&&i<=48?(240*u-120)*1e-6:thetaScale;
 const interference=i>=45&&i<=48?fieldSum(count,view):i===49?fieldSum(76,0,sample):null;
 
 const pulses=['clock','pattern','train','ports','balance','move'].includes(key);
 const shot=key==='clock'?0:key==='train'?1:key==='move'?1+Math.round(u*11):key==='pattern'?12+Math.round(u*61):73;
 const active=key==='train'?1+Math.floor(24*u):shot?25:0;
 const head=addresses[Math.max(0,shot-1)],values=pulses?fillAt(shot):null;
 if(values&&shot===1)for(let j=active;j<25;j++)values[head+j]--;
 return {shot,head,active,values,sw,triplet,completed,phase,gap,setting,energy,sample,view,interference,stage:id,key,i,s,loc,t:time,u,f,q,distance,wide,direction,focus,point,X,inject,damp,settle,env,x,g,n,pulses,
  bumped:orbit,r,o,onID,ray,field:ring.frame(s).field,...optics(s),...budget(s)};
}
