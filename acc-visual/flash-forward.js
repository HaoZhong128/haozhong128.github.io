import {openLine} from './facility-orbits.js';
import {clamp,fraction,lerp,smooth,mix,unit} from './flash-time.js';
// Lengths are metres in the gallery. Inside the cell use millimetres
// from its entrance, electron density in 10^16/cm³ and energy in MeV.
export const forwardStages=['ffBranch','ffMatch','ffArgon','ffSpike','ffCavity','ffCapture','ffGain','ffBend','ffImage','ffSeries'];
const rad=Math.PI/180,ease=(x,a=0,b=1)=>smooth(fraction(x,a,b));
const bends=[[.64,.75,4*rad],[2.3,.75,4*rad],[15,.47,-.8*rad],[31,.96,-7.2*rad]];
const test=()=>openLine([0,0,0],0,40,bends).at(40);
bends[3][0]+=(4-test()[2])/Math.sin(7.2*rad);
const cell=45.5,magnet=48.05,exit=magnet+1.07;
export const forwardLine={...openLine([0,0,0],0,40+cell-test()[0],bends),bends};
const F=forwardLine,c=F.C;
const B=.042,rest=.51099895;
export const FF={cell,magnet,exit,B,charge:304,initial:689,product:30,post:680,length:50,hole:20,board:[50.29,.176,4.27]};
export const pos=mm=>[cell+mm*.001,0,4];
export const wavelength=n=>2*Math.PI*299792458e6*Math.sqrt(8.8541878128e-12*9.1093837e-31/(n*1e22*1.602176634e-19**2));
// An illustrative longitudinal density profile with a finite ionisation
// peak. Only the post-spike density and injection station are constrained.
export const density=(x,level=1)=>2+.87*Math.exp(-Math.max(0,x)/6.3)+level*5.2*Math.exp(-.5*((x-20)/.079)**2);
const radius=E=>Math.sqrt(E*(E+2*rest))/(299.792458*B);
export function track(E,x){
 if(x<=magnet)return [x,0,4];
 const r=radius(E),u=clamp(x-magnet,0,exit-magnet);
 return [x,-u*u/(r+Math.sqrt(r*r-u*u)),4];
}
export function energyFromDrop(y){
 const r=((exit-magnet)**2+y*y)/(2*y);
 return Math.hypot(299.792458*B*r,rest)-rest;
}
export const sheet=(peak,E)=>Math.exp(-4*Math.log(2)*((E-peak)/(.013*peak))**2);
// Reproducible surrogate shots. Normalise the two marginal distributions
// to the published means and sample deviations, not to a digitised trace.
let randomSeed=243993;
const draw=()=>((randomSeed=Math.imul(1664525,randomSeed)+1013904223>>>0)+.5)/4294967296;
function standardized(mu,sigma){
 const a=Array.from({length:1000},()=>Math.sqrt(-2*Math.log(draw()))*Math.cos(2*Math.PI*draw()));
 const m=a.reduce((x,y)=>x+y,0)/a.length,sd=Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/(a.length-1));
 return a.map(x=>mu+sigma*(x-m)/sd);
}
const energy=standardized(30,2),charge=standardized(19,7);
export const shots=energy.map((energy,j)=>({energy,charge:Math.max(.05,charge[j])}));
// Synthetic LANEX charge per pixel. The vertical calibration is nonlinear.
// Keep both populations on one screen and integrate the entire row before
// normalizing the low-energy peak. The false-colour stretch is display only.
export function readPlate(cols=68,rows=748){
 const data=new Uint16Array(rows*cols),sums=new Float64Array(rows),energies=new Float64Array(rows);
 const spectrum=[];
 let max=0,index=0;
 for(let j=0;j<rows;j++){
  const drop=.377-.414*(j+.5)/rows,E=drop>0?energyFromDrop(drop):0;
  energies[j]=E;
  for(let k=0;k<cols;k++){
   const d=k+.5-cols/2;
   const v=sheet(30,E)*Math.exp(-d*d/16)+Math.exp(-.5*((E-680)/24)**2-d*d/18);
   const count=Math.round(9700*v);
   data[j*cols+k]=count;sums[j]+=count;
  }
  if(E>=28&&E<=32){
   if(sums[j]>max){max=sums[j];index=spectrum.length;}
   spectrum.push({E,y:sums[j],row:j,drop});
  }
 }
 for(const q of spectrum)q.y/=max;
 const cross=dir=>{
  let i=index;
  while(spectrum[i].y>.5)i+=dir;
  const a=spectrum[i-dir],b=spectrum[i];
  return lerp(a.E,b.E,(.5-a.y)/(b.y-a.y));
 };
 const left=cross(-1),right=cross(1);
 return {cols,rows,data,sums,energies,spectrum,left,right,fwhm:right-left,peak:spectrum[index]};
}
export const plateData=readPlate();
export const selectedRow=f=>{
 const E=lerp(28.35,31.65,ease(f,.25,.77));
 return plateData.spectrum.reduce((a,b)=>Math.abs(a.E-E)<Math.abs(b.E-E)?a:b);
};
const series=[];
let m=0,q=0,v=0,w=0;
shots.forEach(({energy:E,charge:Q},j)=>{
 const n=j+1,a=E-m,b=Q-q;
 m+=a/n;q+=b/n;v+=a*(E-m);w+=b*(Q-q);
 series.push({energy:m,charge:q,rms:j?Math.sqrt(v/j):0,spread:j?Math.sqrt(w/j):0});
});
export const statistics=n=>series[clamp(Math.round(n)-1,0,999)];
const high=[-.16,.95,.55],straight=[-.18,.7,1],wide=[.16,1,.44],side=[-.13,.38,1],det=[.94,.26,.77],desk=[.1,.5,1];
const endpoint=[FF.board,1.34,desk];
export const forwardEnd={focus:endpoint[0],distance:endpoint[1],direction:unit(endpoint[2])};
const hold=(x,d,u)=>[x,d,u];
const start=hold(F.at(0),6,high),fork=hold(F.at(5.3),8,wide),entrance=hold(pos(0),.125,straight);
const tube=hold(pos(20),.068,side),tip=hold(pos(20),.00425,side);
const wake=x=>hold(pos(x-.10),.00102,side);
const exitCell=hold(pos(50),.008,side),face=track(30,exit);
const plate=hold([exit,-.14,4],.88,det),spot=hold(face,.078,[1,.1,.235]);
function camera(f,keys){
 let i=1;while(i<keys.length-1&&f>keys[i][0])i++;
 const [a,[p,r,u]]=keys[i-1],[b,[q,R,V]]=keys[i],t=ease(f,a,b);
 return {focus:mix(p,q,t),distance:Math.exp(lerp(Math.log(r),Math.log(R),t)),direction:unit(mix(u,V,t))};
}
export function forwardState(stage,f){
 const i=forwardStages.indexOf(stage);if(i<0)return null;f=clamp(f);
 const at=(a,b)=>ease(f,a,b);
 const s=i===0?5.3*at(.04,.98):i===1?lerp(5.3,c-.034,at(0,.89)):c;
 let mm=i<4?-.1:i===4?lerp(-.24,19.65,at(.04,.96)):i===5?lerp(19.65,20.54,at(.04,.96)):i===6?lerp(20.54,50,at(.02,.94)):50;
 const spike=i<3?0:i===3?at(.26,.65):1;
 const captured=i<5?0:ease(mm,20.105,20.34);
 // The centre of the packet being trapped lags the highest density
 // region. Energy is an endpoint-constrained illustrative ramp.
 const progress=fraction(mm,20.105,50);
 const witnessEnergy=30*progress,driverEnergy=689-9*progress;
 const period=wavelength(density(mm,spike));
 const lag=.000001*period*(.54+.18*captured);
 const x=i===7?lerp(cell+.05,exit,at(.065,.89)):i>7?exit:cell+mm*.001;
 const driver=i<=1?F.at(s):i<=3?null:track(driverEnergy,x);
 const witness=captured>0?track(witnessEnergy,x-(i>=7?lag*(1-at(.78,.89)):lag)):null;
 const wb=q=>hold([x-.00011,driver[1]/2+(witness?.[1]||0)/2,4],q,side);
 const dir=unit(side);
 let view;
 if(i===0)view=camera(f,[[0,start],[.19,hold(F.at(s),3.72,high)],[.78,hold(F.at(s),5.46,wide)],[1,fork]]);
 if(i===1)view=camera(f,[[0,fork],[.28,hold(F.at(s),22,wide)],[.62,hold(F.at(s),11.4,high)],[.79,hold(F.at(s),4.95,straight)],[.91,hold(F.at(s),.91,straight)],[1,entrance]]);
 if(i===2)view=camera(f,[[0,entrance],[.35,hold(pos(23),.103,side)],[1,tube]]);
 if(i===3)view=camera(f,[[0,tube],[.31,hold(pos(20),.016,side)],[.54,tip],[.75,tip],[.905,tube],[1,entrance]]);
 if(i===4)view=camera(f,[[0,entrance],[.14,hold(pos(mm),.079,straight)],[.39,hold(pos(mm),.031,straight)],[.66,hold(pos(mm-.1),.00128,side)],[1,wake(mm)]]);
 if(i===5)view={focus:wake(mm)[0],direction:dir,distance:.00102};
 if(i===6)view=camera(f,[[0,wake(mm)],[.53,wake(mm)],[.84,hold(pos(mm),.00235,side)],[1,exitCell]]);
 if(i===7)view=camera(f,[[0,exitCell],[.12,wb(.75)],[.34,wb(3.24)],[.67,wb(2.62)],[.82,wb(1.04)],[1,plate]]);
 if(i===8)view=camera(f,[[0,plate],[.4,spot],[.79,spot],[1,plate]]);
 if(i===9)view=camera(f,[[0,plate],[.17,hold([49.58,.05,4.17],2.72,[.31,.38,1])],[.36,endpoint],[1,endpoint]]);
 const row=i===8?selectedRow(f):null;
 const shot=i===9?Math.round(1+999*at(.23,.98)):1;
 return {stage,f,i,s,mm,x,spike,driver,witness,captured,lag,progress,driverEnergy,witnessEnergy,period,...view,
  column:i<2?0:i===2?50*at(.04,.91):50,shot,stats:statistics(shot),row,image:i<8?0:i===8?at(.06,.83):1};
}
