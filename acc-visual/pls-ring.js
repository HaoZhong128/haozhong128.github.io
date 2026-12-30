import {PLS,plsRing as ring,track,offset,optics,kickerCurrent,budget,nineWorld,nineDirection,oscillation} from './pls-ring-orbit.js';
import {PLS as injector} from './pls-feed.js';
import {TAU,unit,ease,mix,lerp,yaw,clamp} from './pls-time.js';
const {C,T,source}=PLS;
const enter=[-.24,1,.52],side=[-.19,.39,1],cross=[-1,.128,.142],roof=[-.13,1,.18],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.084,1,.258]);

const W=168,F=4*C,A=5*C,V=A+source,H=A+46.27;
const frames=[
 ['start',0,.192,enter],['pass',.144,.173,roof,.219],['third',.54,.447,diagonal,.524],
 ['angle',1.56,.728,roof,1.29],['close',2.496,.527,above,1.148],['four',2.496,8.3,above],
 ['lens',2.85,.682,diagonal],['six',3.39,.412,above,.674],['pair',3.87,.552,diagonal,.681],
 ['b1',6.18,1.564,roof,2.37],['gradient',6.18,.227,cross],['spread',7.96,.953,above,1.982],
 ['short',11.0425,1.851,diagonal,3.847],['b2',15.906,1.914,above,5.857],
 ['long',22.785,3.02,diagonal,8.13],['cell',22.785,24.21,above],
 ['ring',156,W,top],['loss',232.548,3.38,above,W],['srf',233.717,1.791,side,1.799],
 ['bath',233.717,.978,diagonal],['field',233.717,.411,cross],['phase',233.717,.657,diagonal],
 ['pairrf',256.027,4.82,above,25.13],['balance',259.243,1.633,diagonal,3.866],
 ['lap',C,.203,roof,24.41],['second',2*C,.187,above,W],['thirdturn',3*C,.188,roof,W],
 ['clear',F,.195,above,W],['damp',F,.142,cross],
 ['train',F,W,top],['isolated',F,W,top],['dark',F,W,top],['topup',F,.214,diagonal],
 ['strips',F+32.82,.534,diagonal,34.239],['tail',F+33.384,.633,above,.799],
 ['pick',F+33.94,.253,diagonal,.718],['sum',F+33.94,.154,cross],['gain',F+33.94,.218,above],
 ['sample',F+33.94,.33,diagonal],['fir',F+33.94,.481,above],['kick',F+34.978,.673,diagonal,1.245],
 ['feedback',F+35.587,.372,above,.778],['ports',F+35.587,W,top],
 ['epu',A+22.785,1.361,diagonal,W],['polar',A+22.785,.217,cross],
 ['revolver',H,1.482,diagonal,26.182],['gap',H,.298,above],
 ['wiggle',A+222.4075,1.533,diagonal,W],['plane',A+222.4075,.524,roof],
 ['planar',A+C+163.695,4.1,above,W],['taper',A+C+175.4375,1.299,diagonal,13.21],
 ['ivu',V+C-.9,.672,above,13.066],['bank',V+C-.82,.126,roof,.197],['motion',V+C-.719,.079,roof,.131],
 ['cone',V+C-.532,.166,above,.242],['slip',V+C-.3,.212,roof,.292],
 ['sumfield',V+C,.388,above,.473],['fifth',V+C,.227,cross],['separate',V+C+1.286,.858,above,1.568],
 ['exit',V+C+4,2.2,end,3.376]
];
export const plsStages=frames.slice(1).map(([k])=>'pls-'+k);
const ids=Object.fromEntries(plsStages.map((id,i)=>[id,i+1])),index=k=>ids['pls-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:k==='exit'?nineDirection(unit(v)):yaw(ring.frame(s).theta,unit(v)));
export const plsEntry={focus:track(0).p,direction:dirs[0],distance:.192};
export const plsEnd={focus:nineWorld([4,0,0]),direction:nineDirection(unit(end)),distance:2.2};
// Nine published delayed vertical tap weights. The BPM signal fed to
// the filter is synthetic. No measured machine time series are included.
export const taps=[.275,.6716,.4057,-.2462,-.2767,.0418,.0145,.1068,-.4778];
export const sample=n=>Math.cos(n*.145*TAU+.512);
export const fir=n=>taps.reduce((s,c,j)=>s+c*sample(n-j-1),0);
export const currentAt=(j,h=1)=>j<330?(400-10*h)/330:j===399?10*h:0;
// 2015 operating example. Captured pC per ns gives stored current in mA.
export const injection={charge:injector.shot,efficiency:.96,captured:injector.shot*.96,step:injector.shot*.96/T};
export const topup=f=>400-injection.step*clamp(f/.34)+injection.step*ease(f,.76,.96);
export const trainOffset=j=>.1*Math.exp(.0068*j)*Math.sin(j*.227);
export function loop(gain=.12,count=41){
 // One normalized vertical plane, pickup and kicker at the same phase.
 // Turn n reads only x[n−1] through x[n−9]. The kick changes p before transport.
 const mu=TAU*.145,c=Math.cos(mu),s=Math.sin(mu),rows=[];
 let x=sample(0),p=-Math.sin(.512);
 for(let n=0;n<count;n++){
  const history=taps.map((w,j)=>rows[n-j-1]?.x??sample(n-j-1));
  const terms=history.map((v,j)=>v*taps[j]);
  const out=terms.reduce((u,v)=>u+v,0),kick=gain*out;
  rows.push({n,x,p,out,kick,history,terms,free:sample(n),norm:Math.hypot(x,p)});
  [x,p]=[x*c+(p+kick)*s,-x*s+(p+kick)*c];
 }
 return rows;
}
export const feedbackTurns=loop();
export function feedbackState(i,u){
 const n=i===40?Math.round(40*u):i===37?Math.round(9*u):0,next=feedbackTurns[n];
 const done=i===38?Math.floor(u*9+1e-7):9;
 const subtotal=next.terms.slice(0,done).reduce((a,b)=>a+b,0);
 const y=2*u-1,charge=i===36&&u>=.5?10:390/330;
 const up=(.5+.4*y)*charge,down=(.5-.4*y)*charge;
 return {...next,done,subtotal,y,charge,up,down,position:(up-down)/(.8*(up+down))};
}
export function sourceState(i,u){
 const error=i===55?(1-u)/90:0,delta=Math.PI*error;
 const factor=Math.abs(delta)<1e-12?1:Math.sin(90*delta)/(90*Math.sin(delta));
 const slip=1.239841984/(PLS.photon/5)*u;
 return {error,factor,arg:89*delta,slip};
}
export function plsState(id,f){
 const n=ids[id];if(!n)return null;
 const a=frames[n-1],b=frames[n],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.289,wideEnd?1:.711):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.418)),b[2],ease(f,.582,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,57,166),direction=unit(mix(unit(mix(dirs[n-1],dirs[n],u)),top,wide));
 const inject=n<=index('damp'),damp=key==='damp',t=inject?s*T/C:0,g=kickerCurrent(t);


 const flight=inject?track(s):null,X=s-V-C,onID=n>=index('bank');
 const envelope=damp?Math.exp(-5*u):inject?1:0;
 const x=damp?flight.x*envelope*Math.cos(6*TAU*u)*(1-ease(u,.8,1)):flight?.x||0;
 const A1=onID?oscillation(X,5800):null,point=onID?X<0?A1.p:nineWorld([X,0,0]):offset(s,x/1000);
 const focus=mix(point,ring.centre,wide),buckets=key==='train'?1+Math.floor(329*u):330;
 const hybrid=key==='isolated'?u:key==='train'?0:1,current=key==='topup'?topup(f):400;
 const phase=key==='phase'?PLS.phi+.343*Math.sin(u*TAU):PLS.phi;
 const fb=n>=35&&n<=41?feedbackState(n-1,u):null,light=n>=55?sourceState(n-1,u):null;
 return {fb,light,stage:id,key,i:n-1,s,loc,point,focus,distance,direction,wide,q,u,f,t,g,x,bump:flight?.bump||0,inject,damp,envelope,phase,
  stored:flight?.stored||ring.at(s),X,onID,buckets,hybrid,current,...optics(s),...budget(loc)};
}
