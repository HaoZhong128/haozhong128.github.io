// FL20 common tunnel optics and FL26 switch. Distances in m along the
// Fig. 7.2 equipment order (FLASH2020+ CDR). Survey stations are fitted.
// OPIS: Braune et al. 2016, 2018. The 12 m gas cell follows MEDSI16 MOPE40.
import {unit,add,mul,mix,smooth,fraction,clamp,lerp} from './flash-time.js';
const rad=Math.PI/180,turn=2*rad;
export const fl20Angle=8*rad;
const M1=9.6,M2=13.6,divert=43.5,C=60;
const route=[0,M1,M2,divert,C],angles=[0,turn,0,fl20Angle];
const dirs=angles.map(a=>[Math.cos(a),0,Math.sin(a)]),points=[[0,0,0]];
for(let i=0;i<4;i++)points.push(add(points[i],mul(dirs[i],route[i+1]-route[i])));
const index=d=>d<M1?0:d<M2?1:d<divert?2:3;
function at(d){const i=index(d);return add(points[i],mul(dirs[i],d-route[i]));}
export const fl20Path={points,C,at,dir:d=>dirs[index(d)],route};
export const fl20End=points[4];
const photon=44,lambda=1239.841984332/photon,binding=21.564541,kinetic=photon-binding;
const e=1.602176634e-19,m=9.1093837139e-31,speed=Math.sqrt(2*kinetic*e/m),L=.309,magic=54.7*rad;
const gasStart=17.4,gasLength=12,mu=.123,aperture=.90,gmd=3.8,opis=6.6,hall=35.4,shutter=38.3;
export const FL20={photon,lambda,binding,kinetic,speed,flight:L,magic,gasStart,gasLength,mu,M1,M2,divert,aperture,gmd,opis,hall,shutter};
export const axes=[1,-1].flatMap(h=>[1,-1].map(k=>[0,k*h*Math.sin(magic),k*Math.cos(magic)]));
// A common horizontal displacement projects equally onto both detector
// pairs. Keep the first-order path change and neglect terms of order dx²/L.
export const flight=dx=>axes.map((_,i)=>(L-dx*(i%2?-1:1))*1e9/speed);
export const energyFromTime=ns=>binding+.5*m*(L*1e9/ns)**2/e;
export const photons=uj=>uj*1e-6/(photon*e);
export const gasT=d=>Math.exp(-mu*clamp(d,0,gasLength));
export const passage=r=>1-Math.exp(-.5*(r/2.15)**2);
// Energies at the first GMD. Always use the same series on rereading.
// Eight independent modes give a positive, fluctuating SASE pulse energy.
function samples(){
 let seed=1747;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed+.5)/4294967296;};
 return Array.from({length:40},()=>{
  let val=0;for(let j=0;j<8;j++)val-=Math.log(rand());
  return val*8;
 });
}
export const shots=samples();
// The shutter passes or blocks a whole train, not isolated 10 μs pulses.
// Compress the interval between 10 Hz trains to compare their gates.
export function gate(x){
 const train=clamp(Math.floor(x),0,2),index=clamp(Math.floor((x-train)*40),0,39),pass=train!==1;
 return {train,index,pass,energy:pass?shots[index]*gasT(gasLength):0};
}
const start=[-.25,.74,1],face=[-.98,.24,.32],side=[.15,.29,1],above=[.14,1,.21],front=[-.99,.18,.23],diag=[-.41,.68,1];
const end=add(mul(dirs.at(-1),-.29),[-Math.sin(fl20Angle),.64,Math.cos(fl20Angle)]);
const A=[0,3.2,start],B=[aperture,.279,face],G=[gmd,.47,side],O=[opis,1.03,front],F=[opis,.81,front],R=[M2,1.58,above],D=[gasStart+gasLength,4.8,diag],H=[shutter,.67,diag];
const poses={
 flAperture:[[0,...A],[.28,aperture,.82,diag],[.54,...B],[1,...B]],
 gmd:[[0,...B],[.12,1.32,1.95,diag],[.23,2.74,2.8,diag],[.39,...G],[1,...G]],
 opis:[[0,...G],[.15,4.51,2.39,diag],[.3,5.95,2.58,diag],[.46,opis,1.52,diag],[.65,...O],[1,...O]],
 flightTime:[[0,...O],[.34,...F],[1,...F]],
 offsetPair:[[0,...F],[.14,7.1,1.91,diag],[.25,8.6,2.93,above],[.37,M1,1.82,above],[.6,(M1+M2)/2,6.4,above],[.87,...R],[1,...R]],
 gasCell:[[0,...R],[.16,15.32,4.75,diag],[.23,gasStart,4.8,diag],[.86,...D],[1,...D]],
 userMonitor:[[0,...D],[.18,32.8,5.2,diag],[.33,hall,.63,side],[.47,hall,.63,side],[.57,36.7,2.89,diag],[.68,...H],[1,...H]],
 divert26:[[0,...H],[.16,40.6,4.03,diag],[.33,divert,2.1,above],[.48,divert,2.1,above],[.65,divert+2.84,8.1,above],[.82,divert+10.88,14.5,above],[1,C,1.34,end]]
};
export const fl20Stages=Object.keys(poses);
export function fl20State(stage,time){
 const keys=poses[stage];if(!keys)return null;
 const f=clamp(time);let i=1;while(i<keys.length-1&&keys[i][0]<f)i++;
 const [f0,a,r,u]=keys[i-1],[f1,b,R,v]=keys[i],h=smooth(fraction(f,f0,f1));
 const d=lerp(a,b,h),point=at(d),w=(a,b)=>smooth(fraction(f,a,b)),t=(a,b)=>fraction(f,a,b);
 const dx=stage==='flightTime'?.0008*Math.sin(2*Math.PI*w(.09,.93)):0,arrivals=flight(dx),mean=(arrivals[0]+arrivals[1])/2;
 const ns=stage==='opis'?mean*t(.49,.95):mean;
 const shotsSeen=stage==='gmd'?1+Math.floor(39.999*t(.39,.98)):stage==='flAperture'?1:40;
 const sampled=shots[shotsSeen-1],length=clamp(d-gasStart,0,gasLength),T=gasT(length);
 const frame=gate(stage==='userMonitor'?2.999*t(.69,.99):0);
 const apertureRadius=4,tally=stage==='flAperture'?9*w(.34,.89):9;
 const selected=stage==='userMonitor'&&f>=.69,transmitted=selected?frame.energy:sampled*T;
 return {stage,f,d,focus:point,point,direction:unit(mix(u,v,h)),distance:lerp(r,R,h),shotsSeen,sampled,ns,dx,arrivals,mean,
  horizontal:dx/Math.cos(magic),single:energyFromTime(arrivals[0]),photon:energyFromTime(mean),length,T,frame,transmitted,selected,tally,apertureRadius,pass:passage(apertureRadius),offset:point[2]-points[1][2]};
}
