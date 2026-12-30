import {TPS,tpsRing as ring,tpsRF,tpsStraights,offset,optics,track,budget,photon,oscillation,pulsePower,powderWorld,powderDirection} from './tps-ring-orbit.js';
import {unit,ease,TAU,yaw,lerp,clamp,mix} from './tps-time.js';
const {C,T,source,R,D,launch,phi,tune,first}=TPS;
const enter=[-.24,1,.52],side=[-.15,.32,1],cross=[-1,.115,.152],roof=[-.107,1,.132],axis=[-.91,.44,.199],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.079,1,.262]);
const W=324,V=C+source,A=tpsRF[0],S=n=>tpsStraights[(n-1)/2].s,k3=.6,k4=4.2;
const frames=[
 ['start',0,.17,enter],['join',.082,.168,roof],['k3',k3,.705,above,.826],
 ['drift',2.074,.449,roof,2.176],['k4',k4,.828,above,3.186],['bump',4.476,19.986,roof],
 ['bpm',5.014,.393,above],['outer',5.359,.511,cross,.678],['sd',5.98,.442,diagonal,1.097],
 ['long',6.53,.851,above,.986],['qd',7.677,.561,roof,1.774],
 ['b1',first,1.889,roof,2.651],['tan',9.666,1.343,diagonal],['s2',10.93,.387,cross,1.842],
 ['achromat',12.16,.869,above,1.822],['b2',TPS.B[1].s,2.418,roof,4.498],['dba',16.94,24.751,above],
 ['short',S(3),9.67,diagonal],['iu',S(5),5.592,roof,30.622],['p7',S(7),5.916,diagonal,32.18],
 ['long9',S(9)-3.34,7.374,above,29.612],['qdm',S(9)-.891,1.161,cross,3.74],
 ['focus',S(9),1.166,roof,1.817],['waist',S(9)+3.34,4.795,diagonal,5.416],
 ['replica',S(11),W,top,W],['iu24',S(13),6.217,diagonal],['cut',S(15),4.458,above,32.179],
 ['bare',S(17),15.411,roof,39.421],['cu',S(19),5.197,diagonal,36.742],['pair',S(21),8.582,above,32.551],
 ['p23',S(23),5.4,diagonal,29.704],['second',S(25),12.689,roof,35.441],['epu66',S(27),6.414,above,35.441],
 ['station',A-1.742,5.813,diagonal,28.152],['power',A-.523,1.952,above,2.447],
 ['cell',A,.927,side,1.826],['phase',A+.119,.861,diagonal],['hom',A+.745,1.139,above,1.44],
 ['between',S(33),W,top,W],['s2rf',tpsRF[1],2.617,diagonal],['energy',S(37),W,top,W],
 ['epu168',S(39),6.135,above],['tandem',D-3.34,5.13,diagonal,29.846],['orbit',D,3.774,roof,5.739],
 ['secondEpu',D+3.34,5.13,diagonal,5.793],['epu46',S(45),7.214,above,54.75],
 ['ports',C-9,W,top,W],['balance',C,W,top],['first',C,.176,roof],['decay',C,.182,above],
 ['merge',C,.159,cross],['single',C,W,top],['hybrid',C,W,top],['multi',C,W,top],
 ['cu15',V-1.128,3.859,diagonal],['cold',V-.978,.292,cross],
 ['pole',V-.952,.086,roof],['swing',V-.924,.073,above],['tangent',V-.895,.086,roof],['slip',V-.844,.148,diagonal],
 ['odd',V-.73,.219,above,.241],['fifth',V-.535,.217,roof,.338],['overlap',V-.293,.486,diagonal,.534],
 ['coherent',V-.084,.786,above],['photon',V+TPS.launch,.655,roof],['spectrum',V+.351,.676,diagonal,.792],
 ['cone',V+.976,1.227,above,1.417],['through',V+2.364,2.567,diagonal,2.716],['port',V+4,2.2,end,3.12]
];
export const tpsStages=frames.slice(1).map(([k])=>'tps-'+k);
const steps=Object.fromEntries(tpsStages.map((k,i)=>[k,i])),index=k=>steps['tps-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:yaw(ring.frame(Math.min(s,V)).theta,unit(v)));
export const tpsEntry={focus:track(0).p,direction:dirs[0],distance:.17};
export const tpsEnd={focus:photon(4),direction:powderDirection(unit(end)),distance:2.2};

export function tpsState(id,f){
 const i=steps[id];if(i==null)return null;
 const a=frames[i],b=frames[i+1],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 // Complete the approach before shifting the EPU rows. Otherwise most of
 // the polarization change takes place while the device is still far away.
 const epu=key==='epu66'||key==='epu46',travel=epu?clamp(f/.67):f;
 const q=b[4]?ease(travel,wideStart?0:.313,wideEnd?1:.687):epu?ease(travel):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(travel,0,.429)),b[2],ease(travel,.571,1)):zoom(a[2],b[2],epu?ease(travel):u);
 const wide=ease(distance,103,W),direction=unit(mix(unit(mix(dirs[i],dirs[i+1],u)),top,wide));
 const inject=i<=index('merge'),damp=key==='merge',settle=key==='decay',X=s-V;
 const time=s*T/C+(settle?u:damp?1:0)*T;
 const t=inject?track(s):null,env=damp?Math.exp(-5*u)*(1-ease(u,.803,1)):1;
 const n=1+(settle?u:damp?1:0),g=inject?pulsePower(time):0;
 const orbit=settle?track(0).bump*g:damp?track(2*C).bump*(1-ease(u,0,.109)):t?.bump||0;
 const x=damp?orbit+(track(2*C).x-track(2*C).bump)*env*Math.cos(TAU*6*u):settle?orbit+lerp(track(C).x-track(C).bump,track(2*C).x-track(2*C).bump,u):t?.x||0;
 const r=key==='phase'?phi+.267*Math.sin(TAU*u):phi;
 const ray=X>=launch,onID=s>=V-.9975,o=oscillation(X,2987),point=ray?photon(X):onID?o.p:offset(s,.001*x),focus=mix(point,ring.centre,wide);
 
 const nPeriods=clamp(Math.floor((X+TPS.L/2)/TPS.period+1e-8),1,TPS.nPeriods);
 const epuFraction=epu?ease(f,.601,.961):0;
 const pattern=i===50?ease(f,.43,1):u;
 const pulses=['ports','balance','single','hybrid','multi'].includes(key);
 return {stage:id,key,i,s,loc,t:time,u,f,q,distance,wide,direction,focus,point,X,inject,damp,settle,env,x,g,n,pulses,
  bumped:orbit,r,nPeriods,epuFraction,pattern,o,onID,ray,field:ring.frame(s).field,...optics(s),...budget(s)};
}
