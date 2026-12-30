import {SIAM,siamRing as ring,siamIDs,track,offset,optics,pulsePower,budget,bl22World,bl22Direction,angular,idOrbit,spectrum} from './siam-ring-orbit.js';
import {TAU,unit,ease,mix,lerp,yaw,clamp} from './siam-time.js';
const {C,T,B,R,source,phi,ratio,Ec}=SIAM;
const enter=[-.24,1,.52],side=[-.151,.357,1],cross=[-1,.218,.147],roof=[-.11,1,.132],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.079,1,.262]);
const W=53,D=C+R,V=2*C+source;
const frames=[
 ['start',0,.205,enter],['septum',.139,.187,roof],['three',.438,.414,diagonal,.584],['pulse',.438,29.7,above],
 ['mpwopen',1.626,1.62,roof,5.916],['doublet',3.646,.722,diagonal,2.99],['bend',B[0].s,2.46,above,3.2],
 ['disperse',7.809,.868,roof,2.828],['sext',8.238,.363,diagonal,.644],['centre',10.1625,1.69,above,2.26],
 ['close',11.4,.456,roof,1.886],['achromat',B[1].b,13.73,above],['four',C-11.4,W,top,W],
 ['return',C,.203,roof,W],['settle',C,.175,cross],['damp',C,.176,diagonal],['clock',C,W,top],
 ['charge',C,W,top],['mpw',C+1.025,1.11,roof,W],['poles',C+1.465,.296,diagonal,.857],
 ['wiggler',C+2.234,.812,above,1.173],['u60',C+19.095,2.44,above,22.6],
 ['period',C+19.216,.128,roof],['phase',C+19.573,.473,above,.684],['narrow',C+21.554,1.84,roof,2.866],
 ['smpw',C+40.419,1.173,diagonal,25.1],['cold',C+40.69,.327,side,.593],['match',C+40.881,1.55,above],
 ['power',D-.383,1.457,diagonal,2.531],['feed',D-.193,.929,above],['field',D-.066,.39,side],
 ['gap',D,.205,cross],['voltage',D+.066,.306,roof],['mode',D+.142,.757,diagonal],['balance',D+.524,1.593,above],
 ['swls',C+60.69,1.285,diagonal,24.71],['shift',C+60.975,.63,roof],['cancel',C+61.26,.939,above],
 ['orbit',2*C,W,top,W],['bl22',V-B[1].l/2,2.54,above,W],['dipole',V-.63,1.53,roof],
 ['arc',V-.36,.663,above],['fan',V-.081,1.171,roof],['cone',V,.453,diagonal],
 ['linear',V,.208,cross],['elliptic',V,.208,cross],['continuum',V,.817,above],
 ['critical',V,1.42,roof],['titanium',V,1.322,above],['select',V+.26,.792,roof],['split',V+.707,1.064,roof],['exit',V+1,2.2,end]
];
export const siamStages=frames.slice(1).map(([k])=>'siam-'+k);
const ids=Object.fromEntries(siamStages.map((id,i)=>[id,i+1])),index=k=>ids['siam-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(Math.min(s,V)).theta,unit(v)));
export const siamEntry={focus:track(0).p,direction:dirs[0],distance:.205};
export const siamEnd={focus:bl22World([1,0,0]),direction:bl22Direction(unit(end)),distance:2.2};
const idsAt=(s,key)=>siamIDs.find(d=>s>=d.a-1e-6&&s<=d.b+1e-6);
export const lineShape=d=>Math.abs(d)<1e-7?1:(Math.sin(Math.PI*41*d)/(41*Math.sin(Math.PI*d)))**2;
// One-turn observations at the injection straight. In this schematic
// waist αx=0, βx=13.25 m. Qx=4.75 advances a sample by −¼ turn modulo
// one, so the second return must be on the far side of the closed orbit.
export function returnSignal(turn){
 const phase=TAU*(4.75-5)*turn;
 const bumped=18*pulsePower(turn*T);
 return {bumped,x:bumped+14*Math.cos(phase),xp:-14/13.25*Math.sin(phase)};
}
export function siamState(id,f){
 const n=ids[id];if(!n)return null;
 const a=frames[n-1],b=frames[n],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.289,wideEnd?1:.711):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.418)),b[2],ease(f,.582,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,26,W),direction=unit(mix(unit(mix(dirs[n-1],dirs[n],u)),top,wide));
 const inject=n<=index('damp'),damp=key==='damp',settle=key==='settle',X=s-V;
 const t=inject?s*T/C+(settle?u*2*T:damp?2*T:0):0,g=pulsePower(t);
 const fly=inject?track(s):null,dev=!inject?idsAt(loc):null,io=dev?idOrbit(dev,loc):null;
 const envelope=damp?Math.exp(-5*u)*(1-ease(u,.81,1)):1;
 const turns=t/T,turn=returnSignal(turns);
 const bumped=settle||damp?turn.bumped:fly?.bump||0;
 const x=settle?turn.x:damp?14*Math.sin(TAU*5*u)*envelope:fly?.x||0;
 const xp=settle?turn.xp:damp?-14/13.25*Math.cos(TAU*5*u)*envelope:
  -14/13.25*Math.sin(TAU*4.75*s/C);
 const drive=key==='pulse'?pulsePower(1200*u-600):g;
 const z=io?io.z:x*.001,point=X>=0?bl22World([X,0,0]):offset(s,z);
 const focus=mix(point,ring.centre,wide);
 const phase=key==='voltage'?phi+.318*Math.sin(u*TAU):phi;
 const angle=key==='elliptic'?1.31*Math.sin(TAU*u):key==='cone'?1.75*Math.sin(TAU*u):0;
 const eps=key==='continuum'?lerp(.025,4.8,u):key==='critical'?lerp(4.8,1,u):key==='titanium'?lerp(1,ratio,u):n>=index('select')?ratio:1;
 return {stage:id,key,i:n-1,s,loc,point,focus,distance,direction,wide,q,u,f,t,g,x,xp,turns,drive,bumped,inject,damp,settle,envelope,phase,
  stored:offset(s,bumped*.001),X,angle,eps,energy:eps*Ec,intensity:spectrum(eps),...angular(eps,angle),
  dev,io,...optics(s),...budget(loc)};
}
