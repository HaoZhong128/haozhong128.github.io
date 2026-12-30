import {SSRF,ssrfRing as ring,ssrfRF,ssrfStraights,offset,optics,track,budget,photon,pulsePower,slegs,scw,wiggle,laueWorld,laueDirection} from './ssrf-ring-orbit.js';
import {unit,ease,TAU,yaw,lerp,clamp,mix} from './ssrf-time.js';
const {C,T,source,R,H,phi,tune,first}=SSRF;
const enter=[-.24,1,.52],side=[-.15,.32,1],cross=[-1,.115,.152],roof=[-.107,1,.132],axis=[-.91,.44,.199],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.079,1,.262]);
const W=256,V=C*2+source,A=C+ssrfRF[0],S=n=>ssrfStraights.find(q=>q.n===n).s;
const frames=[
 ['start',0,.182,enter],['septum',.176,.149,roof],['bp3',.612,.434,above,.84],
 ['tail',1.03,.369,roof,.83],['bp4',3.815,1.07,diagonal,4.611],['bump',4.416,14.826,above],
 ['q1',5.07,.494,diagonal],['sx1',5.7,.447,cross,1.127],['q2',6.172,.683,above,1.13],
 ['measure',7.182,.362,axis,1.966],['edge',8.301,1.016,above,2.304],['dipole',first,1.96,roof],
 ['pair',11.896,4.26,diagonal,6.12],['b2',SSRF.B[1].s,2.9,roof,6.21],['cell',18.2,22.346,above],
 ['canted',S(2),7.488,above],['normal',S(2)+2.8,1.935,diagonal],['half',S(3),8.47,above,46.21],
 ['super',S(3.5),15.2,roof,19.43],['gamma',S(3.5),.948,above],
 ['close',C-8,W,top,W],['first',C,.19,roof,W],['decay',C,.212,above],['merge',C,.186,cross],
 ['clock',C,W,top],['pattern',C,W,top],['gap',C,W,top],
 ['station',A-.347,10.305,above,W],['feed',A-.163,.981,diagonal],['bell',A,.596,side],
 ['phase',A+.145,.737,side],['second',C+R,1.157,above,6.541],['sum',C+R+3.04,6.727,diagonal,8.52],
 ['passive',C+H-.089,1.53,above,4.4],['flatten',C+H,.38,side],['length',C+H+.149,.152,roof],
 ['balance',C+H+.625,W,top],['split',C+S(11),10.673,above,W],['scw',C+S(12)+.072,.312,roof,52],
 ['protect',C+S(12)+.189,.557,above],['short',C+S(13.5),3.22,diagonal,72],
 ['waist',C+S(16)-3.225,9.21,above,167],['twin',C+S(16)+3.225,9.21,diagonal,13.616],
 ['ports',C+S(18),W,top,W],['return',V-.481,3.457,above,W],
 ['field',V-.322,.823,cross],['pull',V-.234,.452,roof],['radius',V-.115,.646,above],
 ['critical',V-.037,1.275,diagonal],['cone',V,.516,roof],['fan',V,.873,above],
 ['white',V+.143,.495,diagonal],['separate',V+.362,.628,roof],['aperture',V+.615,1.129,diagonal],['port',V+1,2.2,end]
];
export const ssrfStages=frames.slice(1).map(([k])=>'ssrf-'+k);
const steps=Object.fromEntries(ssrfStages.map((k,i)=>[k,i])),index=k=>steps['ssrf-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(Math.min(s,V)).theta,unit(v)));
export const ssrfEntry={focus:track(0).p,direction:dirs[0],distance:.182};
export const ssrfEnd={focus:laueWorld([1,0,0]),direction:laueDirection(unit(end)),distance:2.2};

export function ssrfState(id,f){
 const i=steps[id];if(i==null)return null;
 const a=frames[i],b=frames[i+1],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.313,wideEnd?1:.687):u;
 const gamma=key==='gamma'?slegs(f):null;
 // Follow the last 144 mm at pole scale. Cap the incoming travel before the zoom ends.
 const sc=key==='scw',x0=scw.s+C-.072;
 const s=sc?lerp(a[1],x0,ease(f,.136,.329))+.144*ease(f,.532,1):lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=gamma?zoom(a[2],b[2],ease(f,0,.221)):
  sc?zoom(zoom(a[2],peak,ease(f,0,.193)),b[2],ease(f,.315,.554)):far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.429)),b[2],ease(f,.571,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,92,W),direction=unit(mix(unit(mix(dirs[i],dirs[i+1],gamma?ease(f,0,.22):sc?ease(f,0,.54):u)),top,wide));
 const inject=i<=index('merge'),damp=key==='merge',settle=key==='decay',X=s-V;
 const time=s*T/C+(settle?u:damp?1:0)*T;
 const t=inject?track(s):null,env=damp?Math.exp(-5*u)*(1-ease(u,.803,1)):1;
 const n=1+(settle?u:damp?1:0),g=inject?pulsePower(time):0,bumped=settle||damp?14.5*g:t?.bump||0;
 const x=damp?track(2*C).x*env*Math.cos(TAU*6*u):settle?bumped+10*Math.cos(TAU*(tune%1)*n):t?.x||0;
 const r=key==='phase'?phi+.267*Math.sin(TAU*u):phi;
 const w=sc?wiggle(s-C-scw.s):null;
 const ray=s>=V,point=ray?photon(X):offset(s,-.001*x),focus=mix(point,ring.centre,wide);
 const onID=i>=index('field');
 const pulses=['clock','pattern','gap','ports','balance','close'].includes(key);
 return {stage:id,key,i,gamma,wiggle:w,s,loc,t:time,u,f,q,distance,wide,direction,focus,point,X,inject,damp,settle,env,x,g,n,pulses,
  bumped,r,onID,ray,field:ring.frame(s).field,...optics(s),...budget(s)};
}
