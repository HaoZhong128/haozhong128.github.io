import {SOLEIL,soleilRing as ring,offset,optics,track,budget,oscillation,slip,lambda,desirWorld,desirDirection} from './soleil-ring-orbit.js';
import {unit,ease,TAU,yaw,lerp,clamp,mix} from './soleil-time.js';
const {C,T,source,R,M,phi,tx}=SOLEIL;
const enter=[-.24,1,.52],side=[-.15,.32,1],cross=[-1,.115,.152],roof=[-.11,1,.132],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.079,1,.262]);
const W=205,V=C+source,A=C+R;
const frames=[
 ['start',0,.182,enter],['blade',.185,.192,roof],['third',.7575,.827,above,1.027],
 ['channel',1.6015,.439,diagonal,1.387],['bladev',2.8825,.281,cross,2.377],['fourth',3.7595,.802,roof,1.31],
 ['bump',4.04,13.53,above],['pickup',4.2765,.246,cross,13.91],
 ['q1',4.7476,.459,diagonal,.79],['s1',5.2976,.287,side,.898],['q2',5.7276,.688,above,.818],
 ['q3',6.7076,1.895,diagonal],['edge',7.8576,.739,above,2.55],['b1',8.3838,.861,roof],
 ['tangent',8.7818,1.151,above],['scraper',10.872,.358,roof,3.17],['disp',11.1363,.339,side],
 ['achromat',13.8889,6.169,above],['split',M,4.292,above,25.67],['space',53.965,4.422,diagonal,30.97],
 ['quarter',source,47,top,57],['canted',264.1597,15.79,above,W],['turn',C-5.94,W,top],
 ['return',C,.174,roof,W],['release',C,.212,above],['cool',C,.192,cross],
 ['train',C,W,top],['replenish',C,W,top],['cm',A-2.68,6.421,above,W],
 ['helium',A-2.322,1.98,diagonal],['field',A-2.01,.763,side],['phase',A-1.81,.591,side],
 ['higher',A-1.45,1.085,diagonal],['two',A-.89,2.196,above],
 ['power',A+.89,1.839,side,3.81],['sum',A+2.01,2.88,above],['ledger',A+2.921,6.31,diagonal],
 ['mik',C+M,1.021,roof,14.603],['wsv',C+53.965,2.836,diagonal,28.711],
 ['desirs',V-5.32,11.61,above,42.98],['trim',V-4.852,1.741,side],
 ['winding',V-4.537,1.039,diagonal],['offset',V-4.48,.897,cross],
 ['drive',V-4.321,.657,roof],['vertical',V-4.161,.469,side],
 ['period',V-3.84,.941,side],['optics',V-2.817,2.671,diagonal],
 ['lv',V-1.875,.438,cross,2.798],['helicity',V-1.468,.452,cross,.857],['select',V-.70,.872,side,1.41],
 ['slip',V+.03,.923,side,1.34],['add',V+1.85,2.314,above,3.28],['angular',V+3.986,2.42,side,3.78],
 ['tail',V+4.48,1.334,side],['correct',V+5.12,1.803,above],['port',V+6,2.2,end]
];
export const soleilStages=frames.slice(1).map(([k])=>'soleil-'+k);
const steps=Object.fromEntries(soleilStages.map((k,i)=>[k,i])),index=k=>steps['soleil-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(Math.min(s,V)).theta,unit(v)));
export const soleilEntry={focus:track(0).p,direction:dirs[0],distance:.182};
export const soleilEnd={focus:desirWorld([6,0,0]),direction:desirDirection(unit(end)),distance:2.2};

export const dampingEnvelope=u=>8*Math.hypot(1,tx.a)*Math.exp(-5*u);
export const replenish=u=>500-.41*clamp(u/.615)+.41*ease(u,.615,.69);
export function soleilState(id,f){
 const i=steps[id];if(i==null)return null;
 const a=frames[i],b=frames[i+1],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.313,wideEnd?1:.687):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.429)),b[2],ease(f,.571,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,69,W),direction=unit(mix(unit(mix(dirs[i],dirs[i+1],u)),top,wide));
 const inject=i<=index('cool'),damp=key==='cool',settle=key==='release',X=s-V;
 const extra=damp?2:settle?u*2:0,time=s*T/C+extra*T;
 const current=key==='replenish'?replenish(u):500;
 const t=inject?track(s):null,env=damp?Math.exp(-5*u):1;
 const bb=inject?13*Math.cos(Math.PI*clamp(time,-3250,3250)/6500):0;
 const n=1+extra,ang=TAU*tx.q*n;
 const x=damp?dampingEnvelope(u)*Math.cos(ang-Math.atan(tx.a)+TAU*5*u):settle?bb+8*(Math.cos(ang)+tx.a*Math.sin(ang)):t?.x||0;
 const r=key==='phase'?phi+.284*Math.sin(TAU*u):key==='field'?phi*u:key==='helium'?TAU*u:phi;
 const k=key==='select'?SOLEIL.K-(SOLEIL.K-1)*Math.sin(Math.PI*u)**2:SOLEIL.K;
 const theta=key==='angular'?.0003*Math.sin(TAU*u):0;
 const wavelength=lambda(k,theta),lead=slip(u,k),N=key==='add'?2+Math.round(12*u):14;
 const onID=i>=index('trim'),o=oscillation(X,437,k);
 const point=onID?o.p:offset(s,.001*x),focus=mix(damp?mix(point,ring.at(s),ease(u,.81,1)):point,ring.centre,wide);
 const mixAngle=key==='helicity'?Math.PI*.25*Math.sin(TAU*u):0;
 return {stage:id,key,i,s,loc,t:time,u,f,q,distance,wide,direction,focus,point,X,inject,damp,settle,env,x,g:t?.g||0,n,
  bumped:settle||damp?bb:t?.bump||0,current,r,onID,o,mixAngle,k,N,lead,theta,wavelength,field:ring.frame(s).field,...optics(s),...budget(s)};
}
