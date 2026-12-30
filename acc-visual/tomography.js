import { sampleInclusions } from './learning.js';

// Educational parallel-beam CT; dimensionless attenuation and geometry units.
// The y axis is the sample's rotation axis. At θ=0 the beam travels along +x.
// Detector u = z cos θ − x sin θ, matching projectionFeatures in learning.js.
// Sinogram layout: [angle * bins + detector], θ=aπ/angles (180° excluded).
// Slice layout: [row * size + column], rows increase in x, columns in z.
// Pixel/bin centers cover [-6,6]. The cylinder has r=5, y∈(-7,7).
// The spheres contribute +0.8 on top of cylinder attenuation 0.22.
// Overlaps add; these synthetic densities do not represent a measured material.
const EXTENT=6,BACKGROUND=.22,INCLUSION=.8;
const bounded=(value,fallback,min,max)=>Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
const integer=(value,fallback,min,max)=>Math.round(bounded(value,fallback,min,max));

export function createTomography(options={}){
 const {angles:requestedAngles,bins:requestedBins,size:requestedSize,sliceY:requestedY,inclusions=sampleInclusions}=options||{};
 const angles=integer(requestedAngles,90,1,180),bins=integer(requestedBins,96,16,192),size=integer(requestedSize,64,16,128),sliceY=bounded(requestedY,0,-7,7);
 const circles=Math.abs(sliceY)<7?[{x:0,z:0,r:5,density:BACKGROUND}]:[];
 // Optional geometry supports reusable synthetic phantoms; cap input work too.
 if(Array.isArray(inclusions))for(const p of inclusions.slice(0,32)){
  if(!p||![p.x,p.y,p.z,p.r].every(Number.isFinite)||p.r<=0||p.r>5||Math.abs(p.x)>5||Math.abs(p.z)>5)continue;
  const squared=p.r*p.r-(sliceY-p.y)**2;
  if(squared>0)circles.push({x:p.x,z:p.z,r:Math.sqrt(squared),density:INCLUSION});
 }
 const sinogram=new Float32Array(angles*bins),truth=new Float32Array(size*size),spacing=2*EXTENT/bins;
 for(let a=0;a<angles;a++){
  const theta=a*Math.PI/angles,c=Math.cos(theta),s=Math.sin(theta);
  for(let b=0;b<bins;b++){
   const u=-EXTENT+(b+.5)*spacing;
   let value=0;
   for(const p of circles){const d=u-(p.z*c-p.x*s),chord=p.r*p.r-d*d;if(chord>0)value+=2*p.density*Math.sqrt(chord);}
   sinogram[a*bins+b]=value;
  }
 }
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){
  const x=-EXTENT+(row+.5)*2*EXTENT/size,z=-EXTENT+(col+.5)*2*EXTENT/size;
  for(const p of circles)if((x-p.x)**2+(z-p.z)**2<p.r*p.r)truth[row*size+col]+=p.density;
 }
 // Discrete Ram-Lak kernel for |frequency|, zero-padded linear convolution.
 // h[0]=1/(4Δu²); h[odd n]=−1/(π² n² Δu²); h[even n]=0.
 // Multiply by Δu for the sampled convolution integral; no FFT dependency.
 const kernel=new Float64Array(bins),filtered=new Float32Array(sinogram.length);
 kernel[0]=1/(4*spacing);
 for(let n=1;n<bins;n+=2)kernel[n]=-1/(Math.PI*Math.PI*n*n*spacing);
 for(let a=0;a<angles;a++)for(let b=0;b<bins;b++){
  let value=sinogram[a*bins+b]*kernel[0];
  for(let n=1;n<bins;n+=2){if(b>=n)value+=sinogram[a*bins+b-n]*kernel[n];if(b+n<bins)value+=sinogram[a*bins+b+n]*kernel[n];}
  filtered[a*bins+b]=value;
 }
 const result={sinogram,filtered,truth,angles,bins,size,sliceY,extent:EXTENT};
 result.reconstruction=reconstructTomography(result);
 return result;
}

// Use the first acquired rows only. With an incomplete angular range, the
// π/count normalization preserves brightness but leaves limited-angle artifacts.
// This function never reads truth or the source sphere geometry.
export function reconstructTomography(scan,angleCount=scan.angles){
 const {angles,bins,size,filtered,extent=EXTENT}=scan;
 const count=integer(angleCount,angles,0,angles),output=new Float32Array(size*size);
 if(count===0)return output;
 const scale=bins/(2*extent),weight=Math.PI/count;
 for(let a=0;a<count;a++){
  const theta=a*Math.PI/angles,c=Math.cos(theta),s=Math.sin(theta),offset=a*bins;
  for(let row=0;row<size;row++){
   const x=-extent+(row+.5)*2*extent/size;
   for(let col=0;col<size;col++){
    const z=-extent+(col+.5)*2*extent/size,index=(z*c-x*s+extent)*scale-.5,lo=Math.floor(index),fraction=index-lo;
    if(lo>=0&&lo+1<bins)output[row*size+col]+=((1-fraction)*filtered[offset+lo]+fraction*filtered[offset+lo+1])*weight;
   }
  }
 }
 return output;
}
