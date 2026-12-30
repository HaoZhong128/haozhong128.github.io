import {mainRing as M} from './vepp4m-orbit.js';
export const TAU=2*Math.PI,clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,Number(x)||0)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),fraction=(x,a,b)=>clamp((x-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
let clock=0;
export const STAGES=[["gun",15],
 ["bypass",20],
 ["damping",22],
 ["k500",23],
 ["v3-injection",18],
 ["v3-ramp",23],
 ["pulse-line",22],
 ["e-injection",20],
 ["conversion",19],
 ["capture",19],
 ["p-transfer",30],
 ["p-injection",21],
 ["separation",22],
 ["rf",21],
 ["ramp",23],
 ["polarization",21],
 ["laser",19],
 ["compton",21],
 ["gem",23],
 ["depolarize",25],
 ["merge",19],
 ["collision",18],
 ["tracking",22],
 ["showers",22],
 ["trigger",21],
 ["reconstruction",23],
 ["scan",26],
 ["mass",24]].map(([id,duration])=>{const start=clock;clock+=duration;return {id,start,duration};});
export const DURATION=clock,chapter=Object.fromEntries(STAGES.map(c=>[c.id,c]));
export function frameAt(time){const t=clamp(time/clock)*clock,s=STAGES.find(s=>t+1e-8<s.start+s.duration)||STAGES.at(-1);return {stage:s.id,local:Math.max(0,t-s.start)};}
// Bunch heights in metres are magnified for the camera. Four local bumps.
// Only the two diametrically opposed encounters are occupied in a 1+1 fill.
export function separation(s,sign,closed=0){
 const q=M.length/4,index=Math.round(s/q),r=Math.abs(s-index*q),ip=Math.abs(index%4)===2;
 return sign*.06*(1-smooth((r-3)/5))*(ip?1-closed:1);
}
export function rfWindow(f){
 const sign=f<.5?1:-1;
 return {sign,s:sign*(sign>0?lerp(7.6,14,clamp(f/.49)):lerp(7.6,12,fraction(f,.51,1)))};
}
export function rfDrive({s,sign}){
 let x=Infinity,index=0;
 M.families.rf.forEach((v,i)=>{const u=(v.s>M.half?v.s-M.length:v.s)-s;if(Math.abs(u)<Math.abs(x)){x=u;index=i+1;}});
 const voltage=-Math.exp(-((x/.28)**2));
 return {voltage,index,gain:sign*(-sign)*voltage};
}
export function beamRamp(ring,f){
 const main=ring==='main',mev=main?lerp(1900,4730.201,smooth(f)):lerp(430,1900,smooth(f));
 return {mev,brho:Math.sqrt(mev*mev-.51099895**2)/299.792458};
}
export function damped(f){
 const amp=Math.exp(-2.2*f),particles=Array.from({length:72},(_,i)=>{
  const t=i*2.39996323+f*TAU*1.7,r=Math.sqrt((i+.5)/72)*amp;return [r*Math.cos(t),r*Math.sin(t)];
 });
 return {particles,rms:Math.sqrt(particles.reduce((s,[x])=>s+x*x,0)/particles.length)};
}
// Visible cross section in nb against single-beam E in MeV. The resolution
// is the spread in W, not a natural width. A simple radiation tail smears
// the line to higher beam energy. No experiment's event records are used.
export const spreadW=4.85;
export function profile(E,mass){
 const z=2*E-mass;
 const g=loss=>Math.exp(-.5*((z-loss)/spreadW)**2);
 return .86*g(0)+.07*g(3)+.04*g(7)+.02*g(12)+.01*g(20);
}
export const scanRows=[4712,4725.6,4728.1,4730.201,4732.2,4735.1,4746].map((E,i)=>{
 const lumi=[102,137,201,245,194,130,91][i],bg=30+9*i;
 const n=bg+Math.round(lumi*(3.25+10.3*profile(E,9460.30))+[7,-13,15,-18,6,9,-4][i]);
 return {E,lumi,bg,n};
});
export const calibrateRow=r=>({...r,sigma:(r.n-r.bg)/r.lumi,error:Math.sqrt(r.n+r.bg)/r.lumi});
// For each trial mass solve the two linear nuisance parameters by weighted
// least squares. The same trial produces the visible line and the residuals.
function trialAt(points,mass){
 let W=0,X=0,Y=0,XX=0,XY=0;
 for(const {E,sigma:y,error}of points){
  const w=1/(error*error),x=profile(E,mass);
  W+=w;X+=w*x;Y+=w*y;XX+=w*x*x;XY+=w*x*y;
 }
 const height=Math.max(0,(W*XY-X*Y)/(W*XX-X*X)),base=(Y-height*X)/W;
 const chi2=points.reduce((s,p)=>s+((p.sigma-base-height*profile(p.E,mass))/p.error)**2,0);
 return {mass,base,height,chi2};
}
export function fitScan(rows){
 const points=rows.map(calibrateRow);
 let best;
 for(let i=0;i<=1200;i++){
  const t=trialAt(points,9454+i*.01);if(!best||t.chi2<best.chi2)best=t;
 }
 return best;
}
const fitted=fitScan(scanRows),observations=scanRows.map(calibrateRow);
export function scanState(stage,f){
 const done=stage==='mass',turn=7*clamp(f/.951),count=done?7:Math.floor(turn);
 const points=observations.slice(0,count),index=done?3:Math.min(count,6);
 const trial=done?trialAt(points,lerp(9454,fitted.mass,smooth(f/.81))):null;
 return {turn,points,index,row:scanRows[index],fit:done&&f>=.81?fitted:null,trial};
}
