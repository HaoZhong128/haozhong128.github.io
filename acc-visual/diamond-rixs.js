import {clamp,lerp,unit,mix,smooth,fraction} from './diamond-time.js';
// Zhou et al., J. Synchrotron Rad. 29 (2022), Tables 2 & 5 and §3.3.
// Metres in the sample frame. Nominal path lengths measured along the rays.
export const RIXS={
 energy:930,loss:57,near:.055,length:.19,vertex:.0003654,r1:2.2,r2:10.8,
 lines:2699.6,radius:94.36,grazing:2.4,gamma:20,pixel:13.5e-6,
 rows:151,cols:64,start:5,end:58,total:32768,zero:40,scale:2,dy:.00048,dx:.00072
};
const {energy,loss,vertex,r1,r2,lines,grazing,gamma,rows,cols,start,end,total,zero,scale,dy,dx}=RIXS;
const rad=Math.PI/180,inc=grazing*rad;
export const mirrorX=z=>Math.sqrt(2*vertex*(z+vertex/2));
export const diffraction=meV=>inc+Math.acos(Math.cos(inc)-.001239841984*lines/(energy-meV/1000));
const turn=diffraction(0);
export function detectorShift(meV){
 const d=diffraction(meV)-turn;
 return r2*Math.sin(d)/Math.sin(gamma*rad-d);
}
export function armPoint([x,y,z],angle=130){
 const a=angle*rad,c=Math.cos(a),s=Math.sin(a);
 return [x*c+z*s,y,z*c-x*s];
}
// Elastic example in Å⁻¹. This is the momentum delivered to the sample
// divided by ℏ; no projection onto a crystallographic direction is assumed.
export function momentumTransfer(angle,meV=0){
 const ki=2*Math.PI*energy/12398.41984,kf=ki*(1-meV/(1000*energy));
 const incident=[0,0,ki],scattered=armPoint([0,0,kf],angle);
 const vector=incident.map((a,i)=>a-scattered[i]);
 return {incident,scattered,vector,ki,kf,q:Math.hypot(...vector)};
}
// For the close-up, unfold around the illuminated elastic row. h is a
// magnified surface separation. It stays fixed in the CCD's local frame.
export function sensorPoint(x,h,tilt){
 return flightPoint(r2+h*Math.sin(tilt),x,h*Math.cos(tilt));
}
export const lossAt=y=>scale*(y-zero);
export const observedWidth=(fwhm,phonon)=>Math.hypot(fwhm/2.35482,phonon?4:0);
export const cellPoint=(x,y)=>[(x-(cols-1)/2)*dx,(y-zero)*dy,0];
// The display plane is unfolded perpendicular to the ray and the dispersion
// is exaggerated. Neither dy nor the 2 meV/bin calibration is a CCD pixel.
export function flightPoint(z,x=0,y=0){
 return [x,z*Math.sin(turn)+y*Math.cos(turn),r1+z*Math.cos(turn)-y*Math.sin(turn)];
}
// Equal accepted counts in the fixed display window for each mode. Stratify
// each line against its Gaussian CDF, then scramble event order. This keeps
// the same channel weights and exposures even at the widest resolution.
const runs=new Map();
function simulate(width){
 let seed=0x1257ac;
 function random(){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  return (seed>>>0)/4294967296;
 }
 const dark=Uint8Array.from({length:cols*rows},()=>1+Math.floor(3*random()));
 const hits=new Uint16Array(total),elastic=Math.round(total*.56);
 for(const phonon of [false,true]){
  const sigma=observedWidth(width,phonon),mu=phonon?loss:0,n=phonon?total-elastic:elastic;
  let sum=0;
  const cdf=Array.from({length:rows},(_,j)=>sum+=Math.exp(-.5*((lossAt(j)-mu)/sigma)**2));
  for(let i=0,y=0;i<n;i++){
   while(cdf[y]<(i+.5)*sum/n)y++;
   const x=(random()<.5?17:46)+Math.round((random()+random()+random()-1.5)*5);
   hits[(phonon?elastic:0)+i]=y*cols+x;
  }
 }
 for(let i=total-1;i>0;i--){
  const j=Math.floor((i+1)*random()),hit=hits[i];hits[i]=hits[j];hits[j]=hit;
 }
 return {hits,dark};
}
// Spectra are always reconstructed from the same raw CCD image that is drawn.
export function collectFrame(width=35,count=total){
 if(!runs.has(width))runs.set(width,simulate(width));
 const run=runs.get(width),{dark,hits,full,partial}=run;
 if(count===total&&full)return full;
 if(partial?.count===count)return partial;
 const previous=partial&&partial.count<=count?partial:null;
 const raw=previous?previous.raw.slice():Uint16Array.from(dark);
 for(let i=previous?.count||0;i<count;i++)raw[hits[i]]++;
 const spectrum=new Uint16Array(rows);
 for(let y=0;y<rows;y++)for(let x=start;x<=end;x++){
  const k=y*cols+x;spectrum[y]+=raw[k]-dark[k];
 }
 const frame={width,count,raw,dark,hits,spectrum};
 if(count===total)run.full=frame;else run.partial=frame;
 return frame;
}
export function densityAt(z){
 const w=z*1000;
 return lines+w*(.1584+w*(-1.881e-4+w*1.14e-7));
}
export function gratingAt(z,x=0){
 const sag=RIXS.radius-Math.sqrt(RIXS.radius**2-z*z);
 return [x,z*Math.sin(inc)+sag*Math.cos(inc),z*Math.cos(inc)-sag*Math.sin(inc)];
}
export const rixsStages=['crystal','resonance','elastic','phonon','arm','collect','analyser','dispersion','camera','events','calibrate','spectrum','resolution'];
const ease=(x,a=0,b=1)=>smooth(fraction(x,a,b));
const zero3=[0,0,0],side=[-.45,1,.44],head=[-.06,1,.23],face=[0,.084,-1];
const sample=[zero3,side,.075],wide=[[0,.55,6.38],[-.72,1,.055],19.2];
const focusCCD=flightPoint(r2,0,.0168),film=[focusCCD,face,.155],profile=[flightPoint(r2,-.024,.0168),face,.178];
const keys=[
 [zero3,[-.92,.48,.31],.17],sample,[zero3,head,.0195],[zero3,head,.026],sample,
 wide,[[0,0,.134],[-.37,1,-.055],.39],[[0,0,r1],[-.91,.45,-.21],.31],
 [flightPoint(r2*.5,0,loss/scale*dy*.25),[-1,.13,-.09],.127],film,film,film,profile,profile
];
function pose(i,angle){
 const [p,v,r]=keys[i];
 return i<=4?[p,unit(v),r]:[armPoint(p,angle),unit(armPoint(v,angle)),r];
}
export function rixsState(stage,time){
 const i=rixsStages.indexOf(stage);if(i<0)return null;
 const f=clamp(time),angle=i<4?75:i===4?75+55*ease(f,.39,.93):130;
 const [p,v,r]=pose(i,angle),[q,w,R]=pose(i+1,angle);
 const t=ease(f,0,[.68,.33,.25,.26,.42,.47,.52,.95,.88,1,1,.25,1][i]);
 // Coupling the interpolation to camera distance holds the destination in
 // frame on the long zoom from the sample to the analyser and back again.
 const travel=i>=6&&i<=8?t:r===R?t:(r*Math.pow(R/r,t)-r)/(R-r);
 const focus=mix(p,q,travel),direction=unit(mix(v,w,t));
 const distance=lerp(r,R,travel)+(i===6?1.85:i===7||i===8?.56:0)*Math.sin(Math.PI*t)**2;
 const probe=i===7?r2*t/2:i===8?r2*(1+t)/2:0;
 const unfolded=i<8?0:i===8?ease(f,.885,1):1;
 const tilt=(90-gamma)*rad*(1-unfolded),momentum=momentumTransfer(angle);
 const phase=f<.32?'incident':f<.59?'core':'emitted';
 const lossMEV=stage==='phonon'?loss:0;
 const vibration=lossMEV&&phase==='emitted'?Math.sin(7*Math.PI*(f-.59)/.41)*ease(f,.59,.64):0;
 const count=stage==='events'?Math.round(total*ease(f,.015,.965)):i>9?total:0;
 const width=stage==='resolution'?[35,60,100][Math.min(2,Math.floor(f*3))]:35;
 const row=stage==='calibrate'?lerp(zero,zero+loss/scale,ease(f,.21,.78)):stage==='spectrum'?Math.round((rows-1)*ease(f,.18,.98)):zero;
 const cursor=stage==='collect'?lerp(.055,.245,ease(f,.43,.94)):stage==='analyser'?lerp(-.095,.095,ease(f,.53,.96)):0;
 return {stage,f,angle,direction,focus,distance,travel,probe,tilt,unfolded,momentum,phase,vibration,loss:lossMEV,energy:energy-lossMEV*.001,count,width,row,cursor};
}
