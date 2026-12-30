import {capturedCharge} from './pf-feed.js';
import {AR,arRing as ring,arRF,track,offset,optics,kickerCurrent,budget,nw14World,nw14Direction,oscillation,testPath} from './ar-ring-orbit.js';
import {TAU,unit,ease,mix,lerp,yaw,clamp} from './pf-time.js';
const {C,T,gap,wire,source,converter,br}=AR;
const enter=[-.24,1,.52],side=[-.19,.39,1],cross=[-1,.128,.142],roof=[-.13,1,.18],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.084,1,.258]);
const W=222,P=C+201.57,L=C+wire,V=2*C+source;
const frames=[
 ['start',0,.21,enter],['clear',.16,.193,roof,.224],['focus',.51,.316,diagonal,.601],
 ['kick',1.28,.494,above,.847],['sw13',3.121,1.429,roof,2.24],
 ['qd',4.957,.531,diagonal,2.16],['sw14',7.489,1.867,roof,3.52],['close',9.811,.46,above,2.44],
 ['three',9.811,22.7,above],['west',15.271,7.18,diagonal],['pair',24.777,8.23,above,11.54],
 ['bend',32.617,2.65,roof,10.55],['northwest',42.045,2.384,diagonal,10.42],
 ['fodo',49.943,1.885,above,9.19],['sext',53.47,.528,diagonal,3.75],
 ['tangent',56.161,1.78,roof,3.42],['lattice',82,24.53,above],
 ['north',93.29,2.784,diagonal,13.42],['wiggle',114.33,1.675,above,24.22],
 ['elliptic',114.33,.271,cross],['ne03',135.35,2.694,diagonal,25.21],
 ['east',209.28,14.14,above,W],['lap',C-12.16,16.5,above,W],['quiet',C,.227,roof,13.27],
 ['damp',C,.167,cross],['solo',C,W,top],['clock',C,W,top],['charge',C,.231,diagonal],
 ['topup',C,.181,roof],['peak',C,.165,side],['ports',C,W,top],
 ['loss',P-1.741,5.16,above,W],['aps',P-gap*5,.655,diagonal],
 ['couple',P-gap*4.5,.393,side],['alternate',P-gap*2,.721,diagonal,1.18],
 ['rf',P,.497,cross,.915],['phase',P+gap,.396,side,.528],
 ['e2',C+206.3,1.681,diagonal,6.21],['hom',C+206.3,.745,side],
 ['load',C+206.3,.926,above],['balance',C+217.66,5.56,diagonal,12.384],
 ['se2',L,.638,above,W],['halo',L,.084,cross],['wire',L,.136,roof],
 ['gamma',L+2.451,1.539,above,2.981],['convert',L+converter,.177,diagonal,2.48],
 ['split',L+converter+.651,.465,roof,1.008],['select',L+br,2.614,above,6.35],
 ['test',L+20.3,1.069,diagonal,12.52],['ring',2*C,W,top],
 ['u20',V-5.62,1.513,diagonal,W],['u36',V-1.422,.677,above,5.127],
 ['pole',V-1.29,.107,roof,.228],['cone',V-.971,.226,above,.424],
 ['slip',V-.547,.188,roof,.511],['cohere',V,.626,above,.814],
 ['harmonic',V,.261,cross],['ray',V+1.564,1.078,above,1.957],['exit',V+4,2.2,end,3.106]
];
export const arStages=frames.slice(1).map(([k])=>'ar-'+k);
const ids=Object.fromEntries(arStages.map((id,i)=>[id,i+1])),index=k=>ids['ar-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:k==='exit'?nw14Direction(unit(v)):yaw(s>=L&&s<L+21?testPath(s-L).theta:ring.frame(s).theta,unit(v)));
export const arEntry={focus:track(0).p,direction:dirs[0],distance:.21};
export const arEnd={focus:nw14World([4,0,0]),direction:nw14Direction(unit(end)),distance:2.2};
export const profile=t=>AR.bunchCharge*1e3/(Math.sqrt(TAU)*AR.sigma)*Math.exp(-.5*(t/AR.sigma)**2);
export const refillMA=capturedCharge*1000/AR.T;
export const topup=t=>50-refillMA*clamp(t/.41)+refillMA*ease(t,.41,.569);
export const grating=x=>{const u=AR.n*x;if(Math.abs(u)<1e-7)return 1;return (Math.sin(Math.PI*u)/(AR.n*Math.sin(Math.PI*x)))**2;};
// Complex field of a single electron, summed over emission periods.
// The resulting intensity is normalized to N². Wavelengths in 3D are stretched.
export function periodField(error,count=AR.n){
 let re=0,im=0;
 for(let k=0;k<count;k++){const a=TAU*error*k;re+=Math.cos(a);im+=Math.sin(a);}
 re/=count;im/=count;
 return {re,im,power:re*re+im*im,phase:Math.atan2(im,re)};
}
export function arState(id,f){
 const n=ids[id];if(!n)return null;
 const a=frames[n-1],b=frames[n],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.289,wideEnd?1:.711):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.418)),b[2],ease(f,.582,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,89,218),direction=unit(mix(unit(mix(dirs[n-1],dirs[n],u)),top,wide));
 const inject=n<=index('damp'),damp=key==='damp',t=inject?s*T/C:0,g=kickerCurrent(t);

 const flight=inject?track(s):null,onID=n>=index('u36'),X=s-V,Z=s-L;
 const arm=n>=index('halo')&&n<=index('test'),exitArm=n===index('ring');
 const envelope=damp?Math.exp(-5*u):inject?1:0;
 const x=damp?flight.x*envelope*Math.cos(6*TAU*u)*(1-ease(u,.8,1)):flight?.x||0;
 const A=onID?oscillation(X,6050):null,wirePos=arm&&key==='halo'?.014*(1-u):0;
 const beam=arm?testPath(Z):null,point=arm?offsetPoint(beam,wirePos):onID?X<0?A.p:nw14World([X,0,0]):offset(s,x/1000);
 const centre=exitArm?mix(testPath(20.3).p,point,ease(f,.6,.935)):point;
 const focus=mix(centre,ring.centre,wide);
 const current=key==='topup'?topup(f):50;
 const phase=key==='phase'?AR.phi+.419*Math.sin(u*TAU):AR.phi;
 const revolutions=key==='solo'?2*ease(f,.5,1):key==='clock'?2*u:0;
 const mismatch=.03*(1-u),field=key==='cohere'?periodField(mismatch):null;
 return {stage:id,key,mismatch,field,revolutions,i:n-1,s,loc,point,focus,distance,direction,wide,q,u,f,t,g,x,bump:flight?.bump||0,inject,damp,envelope,phase,
  stored:flight?.stored||ring.at(s),X,onID,A,arm,Z,beam,current,...optics(s),...budget(loc)};
}
function offsetPoint(beam,d){return beam.p.map((v,j)=>v+d*beam.n[j]);}
