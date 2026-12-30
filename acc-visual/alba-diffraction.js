// BL04 MSPD HP/MD. DECTRIS PILATUS4 X CdTe 2M, v1.1.0, table 3.1.
// Physical coordinates here are mm, angles are in degrees and spacings are in Å.
// The flat, centred panel at 250 mm and the monatomic fcc powder are examples.
export const PANEL=Object.freeze({width:1553,height:1630,pitch:.15,distance:250,energy:30,wavelength:12.39841984/30});
export const diffractionStages=['anvil','powder','pixels','integration','compression','refine'];
const families=[['111',3,92],['200',4,60],['220',8,44],['311',11,51],['222',12,26]];
const rad=Math.PI/180,deg=1/rad,tau=2*Math.PI;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>(t=clamp(t),t*t*(3-2*t));

export function braggRings(a){
 return families.map(([hkl,n,strength])=>{
  const d=a/Math.sqrt(n),angle=2*Math.asin(PANEL.wavelength/(2*d));
  return {hkl,n,d,strength,angleDeg:angle*deg,radiusMM:PANEL.distance*Math.tan(angle)};
 });
}

// Pixel coordinates are indexed from the local lower-left. The beamstop and
// supports are projected from the hardware at z=176 and 28 mm respectively.
export function pixelMask(x,y){
 if(x<0||x>=PANEL.width||y<0||y>=PANEL.height||x%520>=513||x%520===256||y%275>=255)return 'gap';
 const u=(x-776)*.15,v=(y-814.5)*.15;
 if(u*u+v*v<7.2**2||(v<0&&Math.abs(u)<2.1))return 'stop';
 const along=Math.abs((u+v)*Math.SQRT1_2),across=Math.abs((u-v)*Math.SQRT1_2);
 return along>82&&across<13?'cell':null;
}

// A stratified sample of real pixel centres keeps reconstruction interactive.
// One x and one y every five pixels. Never interpolate across blind channels.
const width=311,height=326,stride=5,lo=8,hi=23,step=.04,nbins=Math.round((hi-lo)/step);
let geometry;
export function grid(){
 if(geometry)return geometry;
 const size=width*height,mask=new Uint8Array(size),azimuth=new Float32Array(size),
  angle=new Uint16Array(size),bin=new Int16Array(size),noise=new Uint32Array(size);
 for(let i=0;i<size;i++){
  const x=i%width*stride+1,y=Math.floor(i/width)*stride+2,dx=(x-776)*.15,dy=(y-814.5)*.15;
  const m=pixelMask(x,y);mask[i]=m==='gap'?1:m==='stop'?2:m==='cell'?3:0;
  const a=Math.atan2(Math.sqrt(dx*dx+dy*dy),PANEL.distance)*deg;
  azimuth[i]=(Math.atan2(dy,dx)/tau+1)%1;
  angle[i]=Math.round(100*a);
  bin[i]=a<lo||a>=hi?-1:Math.floor((a-lo)/step);
  let u=(i+1)^0x6a09e667;
  u=Math.imul(u^(u>>>16),0x7feb352d);u=Math.imul(u^(u>>>15),0x846ca68b);
  noise[i]=u^(u>>>16);
 }
 geometry={width,height,stride,mask,angle,bin,azimuth,noise};
 return geometry;
}

// The plotted column and 3D probe address exactly the same sampled CdTe pixel.
export const columnIndex=162;
export function samplePixel(i,j){
 const k=j*width+i;
 return {x:(i*stride+1-776)*PANEL.pitch,y:(j*stride+2-814.5)*PANEL.pitch,k};
}
let marked;
export function pixelProbe(){
 if(marked)return marked;
 const g=grid(),angle=braggRings(4)[0].angleDeg;
 let best=Infinity;
 for(let j=0;j<height;j++){
  const p=samplePixel(columnIndex,j),err=Math.abs(g.angle[p.k]*.01-angle);
  if(p.y>0&&!g.mask[p.k]&&err<best){marked=p;best=err;}
 }
 return marked;
}
// Inverse Poisson CDF, tabulated every quarter count. Fixed sample seeds
// make the exposure repeatable even when the time control jumps backwards.
let distribution;
function quantiles(key){
 const mu=key*.25,table=new Uint8Array(1024);
 let p=Math.exp(-mu),cdf=p,k=0;
 for(let j=0;j<table.length;j++){
  const q=(j+.5)/table.length;
  while(q>cdf&&k<255){p*=mu/++k;cdf+=p;}
  table[j]=k;
 }
 return table;
}
export function synthesize(a,exposure=1){
 const g=grid(),rings=braggRings(a),frame=new Uint8Array(g.mask.length);
 const expectation=new Uint16Array(3601).fill(3);
 for(const r of rings){
  const center=100*r.angleDeg;
  for(let j=Math.floor(center)-40;j<=Math.ceil(center)+40;j++)
   expectation[j]+=Math.round(4*r.strength*Math.exp(-.5*((j-center)/7.6)**2));
 }
 distribution??=Array.from({length:390},(_,j)=>quantiles(j));
 const t=clamp(exposure);
 for(let i=0;i<frame.length;i++){
  if(g.mask[i])continue;
  const u=g.noise[i],count=distribution[expectation[g.angle[i]]][u&1023];
  if(t===1){frame[i]=count;continue;}
  // Conditional on the Poisson total, arrivals are uniform over the frame.
  // An independent stream per pixel makes partial exposures seekable.
  let seed=(i+1)*2654435761>>>0,n=0;
  for(let j=0;j<count;j++){
   seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
   if((seed>>>0)<4294967296*t)n++;
  }
  frame[i]=n;
 }
 return frame;
}

export function integrate(image,sweep){
 const g=grid(),limit=clamp(sweep),sums=new Uint32Array(nbins),used=new Uint32Array(nbins);
 let measured=0,counts=0;
 for(let i=0;i<image.length;i++){
  const b=g.bin[i];
  if(b<0||g.mask[i]||g.azimuth[i]>=limit)continue;
  sums[b]+=image[i];used[b]++;measured++;counts+=image[i];
 }
 const bins=Array.from(used,(n,b)=>({angleDeg:lo+(b+.5)*step,used:n,counts:sums[b],
  intensity:n?sums[b]/n:null,error:n?Math.sqrt(sums[b])/n:null}));
 return {bins,measured,counts};
}

// Identify the peaks from noisy profiles, using their known fcc ordering.
// No sample lattice, predicted peak centre or target strain enters this fit.
export function fitLattice(bins,n=5){
 const candidates=[];
 for(let i=1;i<bins.length-1;i++){
  const y=bins[i].intensity;
  if(y>7&&y>bins[i-1].intensity&&y>=bins[i+1].intensity)candidates.push(bins[i]);
 }
 const peaks=[];
 for(const p of candidates.sort((a,b)=>b.intensity-a.intensity)){
  if(peaks.some(v=>Math.abs(v.angleDeg-p.angleDeg)<.5))continue;
  const side=bins.filter(b=>b.used&&Math.abs(b.angleDeg-p.angleDeg)>.29&&Math.abs(b.angleDeg-p.angleDeg)<.44);
  const bg=side.reduce((s,b)=>s+b.intensity,0)/(side.length||1);
  let moment=0,sum=0;
  for(const b of bins)if(b.used&&Math.abs(b.angleDeg-p.angleDeg)<.25){
   const w=Math.max(0,b.intensity-bg);sum+=w;moment+=b.angleDeg*w;
  }
  if(sum>0)peaks.push({angleDeg:moment/sum,intensity:p.intensity});
  if(peaks.length===5)break;
 }
 if(peaks.length!==5||n<1)return null;
 const chosen=peaks.sort((a,b)=>a.angleDeg-b.angleDeg).slice(0,n);
 let xy=0,xx=0;
 chosen.forEach((p,i)=>{
  [p.hkl,p.n]=families[i];
  p.d=PANEL.wavelength/(2*Math.sin(.5*p.angleDeg*rad));
  p.invD2=1/p.d**2;xy+=p.n*p.invD2;xx+=p.n*p.n;
 });
 const slope=xy/xx;
 return {a:1/Math.sqrt(slope),slope,peaks:chosen,n:chosen.length};
}

const cache=new Map();
let referenceImage;
function readFrame(a,exposure,sweep){
 const key=[a,exposure,sweep].join('/');
 if(cache.has(key))return cache.get(key);
 const image=a===4&&exposure===1?(referenceImage??=synthesize(4)):synthesize(a,exposure);
 const frame={image,...integrate(image,sweep)};
 if(cache.size>=4)cache.delete(cache.keys().next().value);
 cache.set(key,frame);return frame;
}
let baseline;
function reference(){return baseline??=readFrame(4,1,1);}

export function diffractionState(stage,progress){
 const index=diffractionStages.indexOf(stage);if(index<0)return null;
 const f=clamp(progress);
 const compression=stage==='refine'?1:stage==='compression'?Math.round(120*ease((f-.06)/.83))/120:0;
 const strain=-.05*compression,lattice=4*(1+strain),rings=braggRings(lattice);
 const exposure=index<2?0:stage==='pixels'?Math.round(120*ease(f/.94))/120:1;
 const sweep=stage==='integration'?Math.round(360*clamp(f/.96))/360:index>=2?1:0;
 const readout=index<2?{counts:0,measured:0,bins:[],image:null}:stage==='compression'&&compression===0?reference():readFrame(lattice,exposure,sweep);
 let fit=null;
 if(stage==='refine'){
  fit=fitLattice(readout.bins,Math.min(5,Math.floor(f*5.7+.42)));
  if(fit)fit.strain=fit.a/fitLattice(reference().bins).a-1;
 }
 const toPanel=stage==='compression'?ease((f-.27)/.32):0;
 let distance=.5,z=.25;
 if(stage==='anvil'){z=0;distance=.26-.14*ease(f/.62);}
 if(stage==='powder'){distance=.38+.25*ease(f/.58);z=.116*ease(f/.58);}
 if(stage==='compression'){distance=.148+.352*toPanel;z=.25*toPanel;}
 return {stage,f,focus:[0,0,z],distance,rings,angleDeg:rings[0].angleDeg,radiusMM:rings[0].radiusMM,
  probe:stage==='pixels'?{...pixelProbe(),counts:readout.image[pixelProbe().k]}:null,
  lattice,strain,compression,exposure,sweep,fit,...readout,reference:index>=4?reference().bins:null};
}
