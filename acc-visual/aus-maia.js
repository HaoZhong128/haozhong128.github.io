import {approach as start} from './aus-light.js';
import {clamp,fraction,smooth,lerp,mix,unit} from './aus-time.js';

// Physical lengths in metres. A 1 µm scan pitch is enlarged to 0.62 mm
// on the display. This scale must not be used for the detector or the bore.
export const XFM={nx:28,ny:18,pitch:.00062,reference:9*28+14,stepUM:1,
 beam:18.5,bore:.00025,sensorZ:-.010,thickness:.0004,fwhm:.275,
 low:5,high:10,binWidth:.05,bins:100,demo:8};
const {nx,ny,pitch,bins,reference,low,high,binWidth}=XFM;
const N=nx*ny;
export const channels=[];
let weight=0;
for(let y=0;y<20;y++)for(let x=0;x<20;x++){
 if(x>=8&&x<=11&&y>=8&&y<=11)continue;
 const pos=[(x-9.5)*.001,(9.5-y)*.001,XFM.sensorZ];
 // Centre-of-element approximation for the solid angle of an unmasked pad.
 weight+=-pos[2]/Math.hypot(...pos)**3;
 channels.push({n:channels.length+1,x,y,pos,cdf:weight});
}
for(const c of channels)c.cdf/=weight;
function channelAt(u){
 let lo=0,hi=383;
 while(lo<hi){const mid=(lo+hi)>>1;if(u<channels[mid].cdf)hi=mid;else lo=mid+1;}
 return channels[lo].n;
}
export const lines={Fe:{edge:7.112,alpha:6.40384,beta:7.058},Cu:{edge:8.979,alpha:8.04778,beta:8.905}};
export const windows={Fe:{peak:[24,32],background:[12,20]},Cu:{peak:[57,65],background:[88,96]}};
export const energyBin=E=>Math.floor((E-low)/binWidth);
export const netIntensity=(raw,bg,i0)=>i0>0?(raw-bg)*1e6/i0:null;
export function windowCounts(hist,key){
 const sum=([a,b])=>{let n=0;for(let i=a;i<b;i++)n+=hist[i];return n;};
 return {raw:sum(windows[key].peak),bg:sum(windows[key].background)};
}
export function rasterIndex(seq){
 const row=Math.floor(seq/nx),col=seq%nx;
 return row*nx+(row%2?nx-1-col:col);
}
export const samplePosition=index=>[-(index%nx-(nx-1)/2)*pitch,((ny-1)/2-Math.floor(index/nx))*pitch,0];
export function fieldAt(index){
 const x=2*(index%nx+.5)/nx-1,y=2*(Math.floor(index/nx)+.5)/ny-1;
 const a=Math.atan2(y,x),edge=.78+.088*Math.cos(5*a+.4)+.067*Math.sin(3*a-.5)+.038*Math.sin(9*a);
 const grain=smooth(.5+(edge-Math.hypot(.93*x+.12,1.03*y))/.147);
 const vein=Math.exp(-(((x-.455*y+.088*Math.sin(5*y)-.035)/.115)**2));
 const seam=Math.exp(-(((y+.37*x+.37)/.077)**2))*smooth((x+.03)*4);
 const fleck=Math.exp(-(((x+.46)/.16)**2+((y-.28)/.185)**2));
 const texture=.92+.052*Math.sin(x*31+y*26)+.038*Math.cos(x*17-y*19);
 return {Fe:1.15+grain*(72-23*vein-13*seam)*texture,Cu:.55+(53*vein+22*seam+27*fleck)*(.23+.77*grain)*texture};
}
// The two windows have equal widths and no shared bins. The displayed
// uncertainty is only the independent Poisson counting contribution. I0
// is treated as known, without flux calibration or concentration inference.
export function estimate(p,key){
 const {raw,bg}=windowCounts(p.hist,key),value=netIntensity(raw,bg,p.i0);
 return {raw,bg,value,sigma:p.i0>0?Math.sqrt(raw+bg)*1e6/p.i0:null};
}
export function rowProfile(f){
 const row=Math.floor(reference/nx),cursor=fraction(f,.64,.97)*(nx-1);
 const points=acquire().slice(row*nx,(row+1)*nx).map(p=>({
  x:p.x,index:p.index,Fe:estimate(p,'Fe'),Cu:estimate(p,'Cu')
 }));
 return {row,cursor,points,selected:points[Math.round(cursor)]};
}
// A schematic threshold trace. The long event is drawn with a second
// lobe to illustrate why a pulse with an excessive duration is flagged.
export function pulseHeight(e,t){
 const z=t-5;
 if(z<0)return Math.max(0,2+.9*z);
 if(z>e.T)return Math.max(0,2-.96*(z-e.T));
 const u=z/e.T;
 const shape=e.accepted?Math.sin(Math.PI*u):Math.max(.31*Math.sin(Math.PI*u),
  u<.55?Math.sin(Math.PI*u/.55)**2:0,
  u>.43?.84*Math.sin(Math.PI*(u-.43)/.57)**2:0);
 return 2+(e.E-2)*Math.max(0,shape)**.73;
}
let generated;
// Simulated n,E,T events within a 5–10 keV display band, not the full
// spectrum. Independent seeded streams keep revisiting a pixel reproducible.
function makePixel(index){
 let state=(7519+index*103013)>>>0;
 const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)+.5)/4294967296;
 const normal=()=>Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random());
 const x=index%nx,y=Math.floor(index/nx),dwell=.68+.34*random();
 const i0=Math.round(2.34e6*dwell*(1+.18*Math.sin(.44*x+.19*y)));
 const signals=fieldAt(index),events=[];
 function addLine(key,E,rate){
  // A unit-rate Poisson process stopped at the integrated mean count.
  let elapsed=0;
  while((elapsed-=Math.log(random()))<rate*i0/1e6){
   const measured=key==='bg'?lerp(low,high,random()):E+XFM.fwhm/2.35482*normal();
   if(measured<low||measured>=high)continue;
   const long=random()<.023;
   const T=Math.round(8+1.7*measured+5*random()+(long?27:0));
   events.push({index,n:channelAt(random()),E:measured,T,bin:energyBin(measured),key,accepted:T<=38});
  }
 }
 for(const key of ['Fe','Cu']){
  addLine(key,lines[key].alpha,signals[key]);
  addLine(key,lines[key].beta,signals[key]*.127);
 }
 addLine('bg',0,34);
 for(let i=events.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[events[j],events[i]]=[events[i],events[j]];}
 if(index===reference){
  // Show a few representative arrivals slowly, including one rejected
  // pulse. This changes the order only, not what the spectrum contains.
  for(const [j,k]of ['Fe','Cu','Fe','long','bg','Cu','Fe','Cu'].entries()){
   const i=events.findIndex((e,i)=>i>=j&&(k==='long'?!e.accepted:e.accepted&&e.key===k&&(k==='bg'||Math.abs(e.E-lines[k].alpha)<.12)));
   if(i>=0)[events[i],events[j]]=[events[j],events[i]];
  }
 }
 const hist=accumulate(events,events.length),pixel={index,x,y,i0,dwell,events,hist};
 for(const k of ['Fe','Cu']){
  const {raw,bg}=windowCounts(hist,k);pixel[k]=netIntensity(raw,bg,i0);
 }
 return pixel;
}
export function acquire(){return generated??=Array.from({length:N},(_,i)=>makePixel(i));}
function accumulate(events,n){
 const h=new Uint16Array(bins);
 for(let i=0;i<n;i++)if(events[i].accepted)h[events[i].bin]++;
 return h;
}
const oblique=unit([-1,.54,-.13]),atom=unit([-.39,.26,-1]);
const detector=unit([.19,.18,1]),face=unit([-.13,.19,-1]);
const ease=(t,a,b)=>smooth(fraction(t,a,b));
const along=(i,u)=>samplePosition(i).map(v=>-v*u);
export function maiaState(stage,value){
 const f=clamp(value),data=acquire(),ref=data[reference];
 let pixel=ref,visited=0,phase=0,n=0,seq=0,hit=ref.events[0],hist=ref.hist;
 let focus=[0,0,-.003],direction=oblique,distance=.038,travel=along(reference,1);
 if(stage==='sample'){
  const a=ease(f,.06,.93);focus=[0,0,lerp(0,-.003,a)-.008*Math.sin(Math.PI*a)**2];
  direction=unit(mix(start,oblique,a));distance=.28*(.038/.28)**a;
 }else if(stage==='vacancy'){
  const a=ease(f,0,.31);direction=unit(mix(oblique,atom,a));distance=lerp(.038,.024,a);focus[2]=lerp(-.003,-.0006,a);
 }else if(stage==='fluorescence'){
  const a=ease(f,.47,1);direction=unit(mix(atom,oblique,a));distance=lerp(.024,.04,a);focus[2]=lerp(-.0006,-.006,a);
 }else if(stage==='maia'){
  const a=ease(f,.09,.83);direction=unit(mix(oblique,detector,a));distance=.04+.013*Math.sin(Math.PI*a);
  focus[2]=lerp(-.006,-.010,a);
 }else if(stage==='event'||stage==='spectrum'){
  direction=detector;focus[2]=-.010;distance=.04;
  if(stage==='event'){
   const k=Math.min(XFM.demo-1,Math.floor(f*XFM.demo));phase=f*XFM.demo-k;n=k+(phase>=.68?1:0);hit=ref.events[k];
  }else{
   n=XFM.demo+Math.round((ref.events.length-XFM.demo)*ease(f,0,.97));hit=ref.events[n-1];phase=1;
  }
  hist=n===ref.events.length?ref.hist:accumulate(ref.events,n);
 }else if(stage==='raster'){
  const t=f*N;seq=Math.min(N-1,Math.floor(t));phase=t-seq;
  pixel=data[rasterIndex(seq)];visited=seq+(phase>=.5?1:0);
  // x increases towards screen right as the camera looks downstream.
  // The physical stage moves against the requested sample coordinate.
  const next=along(rasterIndex(Math.min(N-1,seq+1)),1),past=along(rasterIndex(Math.max(0,seq-1)),1);
  travel=phase<.5?mix(past,along(pixel.index,1),phase+.5):mix(along(pixel.index,1),next,phase-.5);
  hit=pixel.events[Math.min(pixel.events.length-1,Math.floor(phase*pixel.events.length))];
  direction=face;distance=.047;focus=[0,0,0];hist=pixel.hist;
 }else if(stage==='correct'||stage==='map'){
  visited=N;direction=face;distance=.038;focus=[0,0,0];
  if(stage==='correct'){
   const a=ease(f,0,.20);travel=mix(along(rasterIndex(N-1),1),along(reference,1),a);
   distance=lerp(.047,.038,a);
  }
 }else return null;
 const counts=hist.reduce((a,b)=>a+b,0);
 const profile=stage==='map'&&f>=.63?rowProfile(f):null;
 return {stage,f,profile,focus,direction,distance,travel,pixel,hist,counts,processed:n,hit,phase,visited,seq,channel:channels[hit.n-1]};
}
export function mapRGB(p,mode='mix'){
 // Colour is clipped here only. Signed net counts remain available for analysis.
 const a=mode==='Cu'?0:clamp(p.Fe/85),b=mode==='Fe'?0:clamp(p.Cu/55);
 return [17+225*a+10*b,41+66*a+176*b,69-18*a+158*b].map(c=>Math.min(255,Math.round(c)));
}
