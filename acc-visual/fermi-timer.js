import {SAW,pumpGap,sampleDelay} from './fermi-saw.js';
import {exit} from './fermi-padres.js';
import {add,mul,sub,unit,mix,clamp,lerp,smooth,fraction} from './fermi-time.js';
// Incoming propagation is local +z. Angles at the crystal are fixed by the
// experiment. The intermediate mirror distances form a fitted optical bench.
const rad=Math.PI/180,theta=8*rad,c=Math.cos(theta),sn=Math.sin(theta);
const pitch=SAW.half,beta=SAW.beta,fA=5.2,L=14.6,xA=-fA*Math.tan(pitch);
const origin=[0,0,0],len=(a,b)=>Math.hypot(...sub(a,b));
const SM=[xA,0,-25.6],M1=[xA,0,-22.7],M2=[xA,0,-L],A=[xA,0,-fA];
const target=len(A,M2)+len(origin,A);
const second=z=>[z*Math.tan(pitch),0,-z];
let a=0,b=fA;
for(let i=0;i<64;i++){
 const m=(a+b)/2,p=second(m);
 if(len(p,M2)+len(p,origin)>target)b=m;else a=m;
}
const B=second((a+b)/2),P=[1.5*Math.tan(beta),0,-1.5];
// Keep the first deflection vertical. The lateral transfer happens between
// M3 and M4. Leave space for both multilayer carriages at zero delay.
const M4=[P[0],0,-10],M3=[xA,.19,-19.8];
export const input=[sub(SM,mul([sn,0,c],2.7)),SM,M1,M2];
export const timerYaw=Math.PI/2-theta;
export const timerDir=([x,y,z])=>[sn*x+c*z,y,-c*x+sn*z];
export const sample=sub(exit,timerDir(input[0])),timerWorld=p=>add(sample,timerDir(p));
function path(points){
 const s=[0];for(let i=1;i<points.length;i++)s.push(s[i-1]+len(points[i],points[i-1]));
 const C=s.at(-1);
 const at=d=>{
  let i=1;while(i<s.length-1&&d>s[i])i++;
  return mix(points[i-1],points[i],fraction(d,s[i-1],s[i]));
 };
 return {C,points,s,at};
}
const pumpA=path([M1,M2,A,origin]),pumpB=path([M1,M2,B,origin]),lead=path(input);
const probeBase=path([M1,M3,M4,P,origin]).C;
const d0=(pumpA.C-probeBase)/2;
export function arms(ps=0){
 const width=d0+.000299792458*ps/2,ML1=[P[0],0,-8.7],ML4=[P[0],0,-6.8];
 const ML2=add(ML1,[width,0,0]),ML3=add(ML4,[width,0,0]);
 return {width,A:pumpA,B:pumpB,lead,probe:path([M1,M3,M4,ML1,ML2,ML3,ML4,P,origin])};
}
function surface(name,p,q,r){
 const incident=unit(sub(q,p)),outgoing=unit(sub(r,q));
 return {name,p:q,incident,outgoing,normal:unit(sub(outgoing,incident))};
}
export function mirrors(ps){
 const v=arms(ps).probe.points;
 return [surface('SM',input[0],SM,M1),surface('M1',SM,M1,M3),surface('M2',M1,M2,B),
  surface('FM-A',M2,A,origin),surface('FM-B',M2,B,origin),
  ...['M3','M4','ML1','ML2','ML3','ML4','FM-pr'].map((s,i)=>surface(s,v[i],v[i+1],v[i+2]))];
}
const ob=[-.76,.84,.43],front=[-.28,1,-.28],side=[-.96,.44,-.25],above=[-.48,1,.08];
const entry=[input[0],2.55,[-.23*sn-c,.74,sn-.23*c]],split=[M2,2.9,ob],pump=[[-.41,0,-5.28],12.6,above];
const delay=[[P[0]+.047,0,-7.75],2.81,above],ml=[arms(0).probe.points[3],.092,[.51,1,-.51]];
const end=[[0,0,-.115],.58,[-.8,1,-.42]];
// The splitter camera and pulse use the same optical length at each key.
// Let the two pumps separate visibly before following them to the filters.
export const pumpAdvance=.98;
const keys={
 splitter:[[0,...entry,.44],[.18,SM,2.72,ob,lead.s[1]],[.34,M1,2.19,side,lead.s[2]],
  [.56,mix(M1,M2,.5),6.72,side,(lead.s[2]+lead.C)/2],[.78,...split,lead.C],[1,...split,lead.C+pumpAdvance]],
 pumps:[[0,...split],[.22,[-1.12,0,-12],4.87,ob],[.52,[-.62,0,-7],14.5,above],[.74,A,1.86,above],[1,...pump]],
 delay:[[0,...pump],[.22,M3,9.7,side],[.36,M4,4.3,above],[.49,...delay],[1,...delay]],
 coatings:[[0,...delay],[.14,ml[0],1.85,above],[.32,...ml],[.75,...ml],[.9,ml[0],1.85,above],[1,...delay]],
 focus:[[0,...delay],[.24,...pump],[.55,[0,0,-2.24],6.7,above],[.8,[0,0,-.52],1.54,front],[1,...end]]
};
export function timerState(stage,f){
 const k=keys[stage];let i=1;while(i<k.length-1&&f>k[i][0])i++;
 const [a,p,d,u,h]=k[i-1],[b,q,r,v,j]=k[i],t=smooth(fraction(f,a,b)),focus=mix(p,q,t);
 const ps=stage==='coatings'?600:stage==='delay'?600*smooth(fraction(f,.51,.92)):stage==='focus'?lerp(600,sampleDelay,smooth(fraction(f,0,.22))):0;
 const gap=lerp(8.3,pumpGap,smooth(fraction(f,.1,.95)));
 return {stage,f,gap,probeGap:gap+ps*.000299792458,distance:lerp(d,r,t),direction:unit(mix(u,v,t)),focus,ps,arms:arms(ps),
  pulseDistance:stage==='splitter'?lerp(h,j,t):null,
  extra:ps*.299792458,coating:smooth(fraction(f,.29,.68)),separation:clamp(-2*focus[2]*Math.tan(pitch),0,2*B[0])};
}
