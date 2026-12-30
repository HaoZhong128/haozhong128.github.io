import {NT,ntRing as ring,track,offset,optics,strength,turnEnergy,rixsWorld,rixsDirection} from './nt-ring-orbit.js';
import {TAU,unit,ease,mix,lerp,yaw,clamp} from './nt-time.js';
const {C,L,rfS,source}=NT;
const start=[-.24,1,.55],side=[-.19,.41,1],cross=[-1,.18,.11],roof=[-.12,1,.21],
 diagonal=[-.31,.84,.71],above=[-.15,1,.47],end=[-.26,.79,1],top=unit([-.06,1,.26]);
const src=2*C+source,R=2*C+rfS,D=2*C+NT.diagnostic,wideAngle=183;
const frames=[
 ['start',.5,.145,start],['separation',.73,.149,roof,.27],['slope',1.295,.302,roof,.65],
 ['track',1.903,.37,above,.74],['close',2.54,.45,roof,.84],
 ['current',2.54,5.49,above],['bpm',2.714,.32,diagonal],['lens',3.98,.87,above,1.51],
 ['bq',5.39,1.51,diagonal,2.06],['chrom',6.897,.93,above,1.9],['skew',7.47,.35,cross,.59],
 ['middle',L*.5,1.62,roof,4.62],['four',L,4.51,above,12.5],
 ['lap',C-2.55,3.1,above,183],['tail',C+.5,.193,roof,3.38],
 ['second',2*C+.5,.165,above,183],['damp',2*C+.5,.127,cross],['fill',2*C+.5,183,top],
 ['topup',2*C+.5,183,top],
 ['ports',2*C+.5,183,top],['long',2*C+4*L,3.45,diagonal,183],
 ['wiggler',2*C+4.5*L,.95,above,11.4],['white',2*C+4.5*L+.37,.68,roof],
 ['hard',2*C+5*L,2.8,diagonal,12],['segment',2*C+9*L,3.24,above,183],
 ['phase',2*C+9*L,.68,diagonal],['pair',2*C+10*L,3.18,above,12.7],
 ['loss',R-4.28,1.62,diagonal,26],['station',R-2.12,3.52,above,4.81],
 ['split',R-1.89,1.34,diagonal],['mode',R-1.89,1.13,cross],['slots',R-1.89,1.24,cross],
 ['gain',R-1.54,.91,side],['rfphase',R-1.007,1.19,diagonal],['voltage',R+1.082,2.17,above,2.9],
 ['hom',R+1.28,1.72,above],['detector',R+1.879,.33,diagonal,.85],
 ['delay',R+C+1.195,1.04,roof,183],['correct',R+C+1.548,.68,side],['stabilise',R+C+1.549,1.6,above],
 ['camera',D+C,5.9,diagonal,10.9],['profile',D+C,.414,cross],
 ['choose',src+C-2.12,3.3,above,37],['source',src+C-2.003,.124,cross],
 ['apple',src+C-1.988,.35,diagonal],['polar',src+C-1.988,.27,diagonal],['horizontal',src+C-1.988,.28,roof],
 ['bend',src+C-1.82,.19,roof],['slip',src+C-1.54,.51,above],['stack',src+C+1.988,2.84,above,4.74],
 ['share',src+C+3.13,1.45,roof,2.11],['exit',src+C+4,2.2,end,2.68]
];
export const ntStages=frames.slice(1).map(([k])=>'nt-'+k);
const ids=Object.fromEntries(ntStages.map((id,i)=>[id,i+1])),index=k=>ids['nt-'+k];
const dirs=frames.map(([k,s,d,v])=>d===wideAngle?top:yaw(-ring.frame(s).theta,unit(v)));
export const ntEntry={focus:track(.5).p,direction:dirs[0],distance:.145};
export const ntEnd={focus:rixsWorld([4,0,0]),direction:rixsDirection(unit(end)),distance:2.2};
export function tm020(r){
 // Cylindrical pillbox eigenfunctions, dimensionless radius. Actual
 // ridges and couplers perturb the eigenmode.
 const z=5.520078110286*r;let E=1,B=z/2,x=1,y=B;
 for(let i=1;i<19;i++){x*=-z*z/(4*i*i);y*=-z*z/(4*i*(i+1));E+=x;B+=y;}
 return {E,B};
}
export const rfNode=3.831705970208/5.520078110286;
export const feedbackRMS=u=>4.2*Math.pow(.5/4.2,u);
// Superpose full Fourier modes across 550 bunches. Their RMS is known
// analytically. Only the final 0.5 ps RMS is tied to the 2025 test.
export function delayPS(n,u=0){
 const p=TAU*n/550;
 return feedbackRMS(u)*(Math.sin(145*p)+Math.cos(21*p));
}
export function interference(n,d){
 const t=Math.PI*d;
 return Math.abs(Math.sin(t))<1e-10?(n/71)**2:(Math.sin(n*t)/(71*Math.sin(t)))**2;
}
export function ray(x,scale=1){
 if(Math.abs(x)>=1.988)return rixsWorld([x,0,0]);
 const p=(x+1.988)*TAU/NT.period,edge=ease(x,-1.988,-1.96)*(1-ease(x,1.96,1.988));
 return rixsWorld([x,0,NT.amplitude*scale*edge*Math.cos(p)]);
}
export function currentExample(t){
 // Illustrative 20 s interval. Infer an equivalent lifetime from
 // 300 pC lost over the interval, then restore one ideal injection.
 const dq=.3*1000/NT.T;
 return 400-dq*clamp(t/.87)+dq*ease(t,.87,.93);
}
// BL08W and BL09W: 5 periods of 120 mm. Only the shape is calibrated.
// Amplitude and slope are enlarged together to display the tangent fan.
export function wOrbit(x){
 const k=TAU/.12,q=clamp((.30-Math.abs(x))/.06),g=q*q*(3-2*q),dg=-100*Math.sign(x)*q*(1-q);
 const z=.011*g*Math.sin(k*x),slope=.011*(k*g*Math.cos(k*x)+dg*Math.sin(k*x));
 return {x,z,slope,p:offset(4.5*L+x,z)};
}
// BL13U · alternate V,H,V,H. PS1+PS2 and PS2+PS3 remain at 2π,
// so equal parallel amplitudes add while orthogonal states change phase.
export function polar13(u){
 const phi=TAU*clamp(u),phases=[TAU-phi,phi,TAU-phi],energy=835,lambda=1.239841984e-6/energy;
 const delay=phases.map(p=>lambda*p/TAU);
 return {energy,lambda,phi,phases,delay,S2:Math.cos(phi),S3:Math.sin(phi)};
}
export function chicane13(x,ds){
 // One smooth closed detour of length 0.28 m. ∫ x'² dz / 2 = ds.
 const len=.28,u=clamp((x+.14)/len),amplitude=2*Math.sqrt(ds*len)/Math.PI;
 return {z:amplitude*Math.sin(Math.PI*u)**2,slope:amplitude*Math.PI/len*Math.sin(TAU*u)};
}
export function s13Wave(phi,t){return [Math.cos(TAU*t),Math.cos(TAU*t-phi)];}
const zoom=(a,b,u)=>a*Math.pow(b/a,u);
export function ntState(id,f){
 const n=ids[id];if(!n)return null;
 const a=frames[n-1],b=frames[n],key=b[0];
 f=clamp(f);const u=ease(f),peak=b[4]||Math.max(a[2],b[2]);
 const far=peak>=wideAngle,lo=far&&a[2]<wideAngle,hi=far&&b[2]<wideAngle;
 const q=far?ease(f,lo?.35:0,hi?.65:1):key==='choose'?ease(f,.225,.908):u;
 const s=key==='wiggler'?lerp(a[1],b[1]-.3,ease(f,0,.553))+.3*ease(f,.553,1):lerp(a[1],b[1],q),loc=s%C,cell=Math.floor(loc/L),v=loc-cell*L;
 const distance=key==='wiggler'?zoom(zoom(a[2],peak,ease(f,0,.24)),b[2],ease(f,.23,.58)):far?zoom(zoom(a[2],peak,lo?ease(f,0,.444):1),b[2],hi?ease(f,.556,1):0)
  :zoom(a[2],b[2],u)*(Math.max(1,peak/Math.max(a[2],b[2]))**(4*u*(1-u)));
 const wide=ease(distance,52,177),direction=unit(mix(unit(mix(dirs[n-1],dirs[n],u)),top,wide));
 const inject=n<=index('damp'),damp=key==='damp',t=inject?(s-.5)*NT.T/C:0,g=strength(t);
 const flight=inject?track(s):null,X=s-src-C,onID=n>=index('apple');
 const envelope=damp?Math.exp(-5*u):inject?1:0;
 const x=damp?flight.x*envelope*Math.cos(7*TAU*u)*(1-ease(u,.8,1)):flight?.x||0;
 const xp=(flight?.xp||0)*envelope,bump=flight?.bump.x||0;
 const mpw=key==='wiggler'||key==='white'?wOrbit(loc-4.5*L):null;
 const electron=onID?ray(X,2270):mpw?mpw.p:offset(s,x/1000);
 const advance=key==='camera'?2.86*ease(f,.58,1):key==='profile'?lerp(2.86,5.405,ease(f,0,.58)):key==='choose'?5.405*(1-ease(f,.227,.50)):0;
 const point=advance?electron.map((v,j)=>v+advance*ring.dir(NT.diagnostic)[j]):electron;
 const focus=mix(point,ring.centre,wide);
 const periods=clamp((X+1.988)/NT.period,0,71),lead=NT.lambda*periods;
 const shift=key==='polar'?u:key==='horizontal'?1-u:0;
 const beta=optics(v),buckets=key==='fill'?1+Math.floor(u*549):550;
 const rms=feedbackRMS(key==='stabilise'?u:n>index('stabilise')?1:0);
 const current=key==='fill'?400*buckets/550:currentExample(key==='topup'?f:0);
 const ps=key==='phase'?polar13(u):null;
 return {stage:id,key,ps,mpw,s,i:n-1,u,f,t,g,q,loc,cell,v,inject,damp,x,xp,bump,point,wide,focus,distance,direction,
  stored:flight?.stored||ring.at(s),electron,advance,lead,periods,sourceX:X,onID,shift,envelope,buckets,current,
  phase:(u-.5)*Math.PI*2,node:key==='slots'?rfNode:u,rms,...turnEnergy(loc),...beta};
}
