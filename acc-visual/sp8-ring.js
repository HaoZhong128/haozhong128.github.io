import {SP8,sp8Ring as ring,sp8RF,sp8Straights,offset,optics,track,budget,slip,scan,oscillation,nrsWorld,nrsDirection} from './sp8-ring-orbit.js';
import {unit,ease,TAU,yaw,lerp,clamp,mix} from './sp8-time.js';
const {C,T,source,R,phi,tune,first}=SP8;
const enter=[-.24,1,.52],side=[-.15,.32,1],cross=[-1,.115,.152],roof=[-.107,1,.132],axis=[-.91,.44,.199],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.079,1,.262]);
const W=853,V=C+source,A=C+sp8RF[0],S=n=>sp8Straights.find(q=>q.n===n).s;
const frames=[
 ['start',0,.182,enter],['xsbt',.228,.209,roof],['bp3',1.656,.52,above,2.21],
 ['measure',2.133,.44,cross,.894],['q1',2.67,.567,above,.95],['sx1',3.202,.415,diagonal,.884],
 ['bendback',4.08,1.258,roof,1.56],['sx2',5.266,.507,cross,1.816],['q3',5.91,.707,diagonal,1.024],
 ['edge',7.368,.811,above,2.198],['dipole',first,3.21,roof],['bp4',10.78,.782,diagonal,3.76],
 ['bump',11.28,29.76,above],['pair',14.058,5.32,diagonal,30.1],['b2',19.345,4.11,above,8.211],
 ['cell',24.032,28.754,above],['normal',S(4),12.771,above,118],['match',S(7)-16.81,6.341,roof,124],
 ['lssa',S(7),28.7,diagonal],['lssb',S(19),32.347,above,512],
 ['lssc',S(31),35.134,diagonal,512],['lssd',S(43),32.13,above,512],
 ['close',C-9,W,top,W],['first',C,.198,roof,W],['decay',C,.236,above],
 ['merge',C,.153,cross],['clock',C,W,top],['pattern',C,W,top],['gap',C,W,top],
 ['station',A-.212,7.16,above,W],['feed',A-.157,1.522,diagonal],['bell',A,.61,side],
 ['phase',A+.136,.711,side],['orthogonal',A+.72,1.058,above,1.481],['sum',A+5.19,6.728,diagonal,8.227],
 ['balance',C+S(14),W,top,W],['quadrants',C+S(26),W,top],['nrs',V-2.56,6.72,above,W],
 ['inside',V-2.25,.392,diagonal],['pole',V-2.245,.115,roof],['swing',V-2.24,.066,roof],
 ['half',V-2.235,.057,roof],['period',V-2.23,.096,above],['speed',V-2.19,.145,side],
 ['fundamental',V-2.09,.274,roof],['polarization',V-2.01,.126,cross,.317],
 ['slip',V-1.83,.47,diagonal],['waves',V-1.42,.828,above],['resonance',V-.47,1.472,roof],
 ['band',V+.272,1.686,above],['angle',V+1.177,1.887,diagonal],['length',V+2.25,4.828,above],
 ['isolated',V+2.616,1.454,side],['time',V+3.021,1.271,diagonal],
 ['port',V+4,2.2,end]
];
export const sp8Stages=frames.slice(1).map(([k])=>'sp8-'+k);
const steps=Object.fromEntries(sp8Stages.map((k,i)=>[k,i])),index=k=>steps['sp8-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(Math.min(s,V)).theta,unit(v)));
export const sp8Entry={focus:track(0).p,direction:dirs[0],distance:.182};
export const sp8End={focus:nrsWorld([4,0,0]),direction:nrsDirection(unit(end)),distance:2.2};

export function sp8State(id,f){
 const i=steps[id];if(i==null)return null;
 const a=frames[i],b=frames[i+1],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.313,wideEnd?1:.687):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.429)),b[2],ease(f,.571,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,319,W),direction=unit(mix(unit(mix(dirs[i],dirs[i+1],u)),top,wide));
 const inject=i<=index('merge'),damp=key==='merge',settle=key==='decay',X=s-V;
 const ms=damp?40*u:0;
 const time=s*T/C+(settle?u:damp?1:0)*T+ms*1e6;
 const t=inject?track(s):null,env=damp?Math.exp(-ms/8):1;
 const n=1+(settle?u:damp?1+ms*1e6/T:0);
 // Sample roughly six visible cycles, finishing at a zero crossing.
 const x=damp?9.3*env*Math.cos(TAU*lerp(2*(tune%1),6.25,u)):settle?9.3*Math.cos(TAU*(tune%1)*n):t?.x||0;
 const r=key==='phase'?phi+.267*Math.sin(TAU*u):key==='bell'?u*phi:i===29||i===32?TAU*u:phi;
 const cells=i>=28&&i<=33?sp8RF.slice(0,8).map(z=>({z,done:ease(loc,z-.136,z+.136)})):null;
 const light=i>=46&&i<=50?scan(i,u):null;
 const onID=i>=index('inside'),o=oscillation(X,16380);
 const point=onID?o.p:offset(s,-.001*x),focus=mix(point,ring.centre,wide);
 const pulses=i===28||i===36||key==='clock'||key==='pattern'||key==='gap'||key==='quadrants'||key==='balance';
 return {lead:slip(u),stage:id,key,i,s,loc,t:time,u,f,q,distance,wide,direction,focus,point,X,inject,damp,settle,env,x,g:t?.g||0,n,pulses,
  ms,cells,light,bumped:t?.bump||0,r,onID,o,field:ring.frame(s).field,...optics(s),...budget(s)};
}
