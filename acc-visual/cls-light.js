import {clamp,smooth,lerp,fraction,mix,unit} from './cls-time.js';
const tau=Math.PI*2,k=tau/.048,B=3.7,K=.934*B*4.8,energy=2.9;
const max=K*.51099895/(energy*1000),A=max/k;
export const source={B,nominal:4.3,K,energy,max,A,length:.624,period:.048,Ec:.665*energy**2*B};
export const poles=Array.from({length:27},(_,i)=>({z:(i-13)*.024,sign:i%2?1:-1,end:!i||i===26}));
// Zero displacement and slope at both ends. The oscillation amplitude A
// is measured from the local mean, not the incoming tangent.
export function orbit(z){
 if(Math.abs(z)>.312)return {x:0,slope:0,field:0};
 return {x:-A*(1+Math.cos(k*z)),slope:max*Math.sin(k*z),field:B*Math.cos(k*z)};
}
// Synchrotron spectral power F(u) = u ∫_u^∞ K_{5/3}(x) dx. Swap the order
// of integration in the hyperbolic representation. Single peak-field bend.
export function power(u){
 if(u<=0)return 0;
 let s=0;
 for(let j=0;j<112;j++){
  const t=(j+.5)*.09,a=Math.cosh(t);
  s+=Math.exp(-u*a)*Math.cosh(5*t/3)/a;
 }
 return s*.09*u;
}
const energies=[10,15,20,30,40,50,60,80,100];
// NIST total mass attenuation coefficients in cm²/g, log interpolation.
const Be=[.6466,.307,.2251,.1792,.164,.1554,.1493,.1401,.1328];
const C=[2.373,.8071,.442,.2562,.2076,.1871,.1753,.161,.1514];
const Si=[33.89,10.34,4.464,1.436,.7012,.4385,.3207,.2228,.1835];
const SiC=Si.map((x,j)=>(28.085*x+12.011*C[j])/40.096);
export const plates=[
 ['CVD',10.85,.5,3.51,C],['Be 1',11.9,.5,1.848,Be],['Be 2',12.7,.5,1.848,Be],
 ['C',14.18,2,1.85,C],['SiC',41.25,2,3.21,SiC]
].map(([name,z,mm,density,table])=>({name,z,mm,density,table}));
export function transmission(keV,n=5){
 const e=clamp(keV,10,100),j=Math.max(1,energies.findIndex(q=>q>=e));
 const t=Math.log(e/energies[j-1])/Math.log(energies[j]/energies[j-1]);
 let tau=0;
 for(const p of plates.slice(0,n)){
  const a=p.table[j-1],b=p.table[j];
  tau+=a*(b/a)**t*p.mm*.1*p.density;
 }
 return Math.exp(-tau);
}
// Sample directions for the aperture illustration, not a flux distribution.
export const fan=Array.from({length:25*9},(_,i)=>{
 const h=(i%25-12)*.00024,v=(Math.floor(i/25)-4)*.000049;
 return {h,v,pass:Math.abs(h)<=.002&&Math.abs(v)<=.00015};
});
export function settings(e=70){
 const lambda=1.239841984/e,theta=Math.asin(lambda/(2*.31356));
 const b=44.55,a=b-.016/Math.tan(2*theta);
 return {lambda,theta,a,b};
}
export function flight(z,e=70){
 const {a,b}=settings(e);
 return [0,.016*fraction(z,a,b),z];
}
export const sample=flight(55),gate=9.65,slit=43.48;
const d0=[-.949391,.74,.088739],d1=[-.64,.95,.28],high=[-.18,1,.08],side=[-1,.108,.12],edge=[-.93,.28,.59];
const end=[-.9,.44,.62],ease=(x,a,b)=>smooth(fraction(x,a,b));
const dirs=[d0,d1,high,high,edge,edge,side,side,side,end].map(unit);
const ids=['poles','wiggle','spectrum','accept','filters','aperture','laue','offset','mono'];
// Follow z along the photon line. Join with a logarithmic zoom, even at
// the change from the monochromator carriage to the battery cross section.
export function lightState(stage,f){
 const i=ids.indexOf(stage);if(i<0)throw new RangeError(stage);
 const t=ease(f,0,1),q=ease(f,.05,.93);
 const d=unit(mix(dirs[i],dirs[i+1],q));
 let distance,z,h,e=50;
 if(i===0){
  z=-.365+.087*ease(f,.4,1);h=-.216*ease(f,.09,.96);distance=3.4*(.306/3.4)**q;
 }else if(i===1){
  z=lerp(-.278,.138,t);h=lerp(-.216,z+.032,ease(f,0,.27));distance=.306-.116*Math.sin(Math.PI*t)**2;
 }else if(i===2){
  z=lerp(.138,.312,ease(f,0,.73));h=lerp(.17,.51,t);distance=.306+1.206*t;
 }else if(i===3){
  z=lerp(.312,10.46,ease(f,0,.87));h=z+.198*(1-q);
  distance=1.512-.712*q+9.17*Math.sin(Math.PI*ease(f,0,.8))**2;
 }else if(i===4){
  const stops=[10.46,11.33,12.3,13.29,14.72],j=Math.min(3,Math.floor(f*4)),u=f*4-j;
  z=lerp(stops[j],stops[j+1],u);h=z;
  distance=.8+.33*t+1.05*Math.sin(Math.PI*t)**2;
 }else if(i===5){
  const move=ease(f,0,.49),settle=ease(f,.55,1);
  z=14.72+26.83*move+2.46*settle;h=14.72+26.53*move+2.76*settle;
  distance=1.13-.49*settle+23*Math.sin(Math.PI*move)**2+2.9*Math.sin(Math.PI*settle)**2;
 }else if(i===6){
  e=50+20*ease(f,.24,.82);
  z=lerp(44.01,settings(e).a,ease(f,0,.93));h=z+(44.383-settings(70).a)*ease(f,0,.82);
  distance=.64-.205*q;
 }else if(i===7){
  e=70;z=lerp(settings(e).a,44.67,t);h=z+(44.383-settings(70).a)*(1-q);
  distance=.435+.15*Math.sin(Math.PI*t)**2;
 }else{
  e=70;z=lerp(44.67,55,t);h=z;
  distance=.435*(.16/.435)**q+10.46*Math.sin(Math.PI*t)**2;
 }
 const n=plates.filter(a=>a.z<=z).length;
 return {stage,f,z,focus:flight(h,e),direction:d,distance,e,setting:settings(e),n,orbit:orbit(z),lift:ease(f,.16,.76)};
}
