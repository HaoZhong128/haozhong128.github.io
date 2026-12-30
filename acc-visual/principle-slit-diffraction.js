// Coherent, uniform 1D slit in the Fraunhofer regime. Intensities are normalized
// to each aperture's on-axis peak; transmission is a separate geometrical ratio.
export const SLIT=Object.freeze({hcKeVNm:1.2398419843320026,distanceM:20,maxAngleRad:150e-6,referenceWidthUM:12,sideBeta:4.493409457909064});
export const slitControls=[
 {key:'widthUM',label:'狭缝开口 a',min:2,max:12,step:.2,value:4,unit:'μm'},
 {key:'energyKeV',label:'光子能量',min:6,max:12,step:.2,value:8,unit:'keV'}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sinc=x=>Math.abs(x)<1e-7?1-x*x/6:Math.sin(x)/x;
export function slitIntensity(r,thetaRad){const amplitude=sinc(Math.PI*r.widthM*Math.sin(thetaRad)/r.wavelengthM);return amplitude*amplitude;}
export function computeSlitDiffraction(input={}){
 const params=Object.fromEntries(slitControls.map(c=>{const raw=input?.[c.key],n=raw==null||raw===''||typeof raw==='boolean'?NaN:Number(raw);return[c.key,Number.isFinite(n)?clamp(n,c.min,c.max):c.value];}));
 const widthM=params.widthUM*1e-6,wavelengthM=SLIT.hcKeVNm/params.energyKeV*1e-9,firstMinimumRad=Math.asin(wavelengthM/widthM);
 const r={params,widthM,wavelengthM,firstMinimumRad,sideMaximumRad:Math.asin(SLIT.sideBeta/Math.PI*wavelengthM/widthM),centralWidthMM:2*SLIT.distanceM*Math.tan(firstMinimumRad)*1000,transmission:params.widthUM/SLIT.referenceWidthUM,fresnelNumber:(widthM/2)**2/(wavelengthM*SLIT.distanceM)};
 r.curve=Array.from({length:1201},(_,i)=>{const thetaRad=(i/1200*2-1)*SLIT.maxAngleRad;return{thetaRad,intensity:slitIntensity(r,thetaRad)};});
 // Conditional quantiles within the displayed angular window. Distant tails
 // are outside this illustration, not physically absorbed by a second slit.
 const cdf=[0];for(let i=1;i<r.curve.length;i++)cdf.push(cdf[i-1]+(r.curve[i-1].intensity+r.curve[i].intensity)/2);
 r.photonAngles=Array.from({length:120},(_,i)=>{const target=(i+.5)/120*cdf.at(-1);let lo=1,hi=cdf.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(cdf[mid]<target)lo=mid+1;else hi=mid;}const f=(target-cdf[lo-1])/(cdf[lo]-cdf[lo-1]);return r.curve[lo-1].thetaRad+f*(r.curve[lo].thetaRad-r.curve[lo-1].thetaRad);});
 r.metrics=[{label:'第一暗纹角 θ₁',value:firstMinimumRad*1e6,unit:'μrad'},{label:'中央主瓣全宽 · 20 m 处',value:r.centralWidthMM,unit:'mm'},{label:'相对透过量 · 对比 12 μm',value:r.transmission*100,unit:'%'},{label:'光子波长 λ',value:wavelengthM*1e9,unit:'nm'}];return r;
}
export function slitPhasors(r,thetaRad,count=32){
 const beta=Math.PI*r.widthM*Math.sin(thetaRad)/r.wavelengthM,weight=sinc(beta/count)/count,points=[[0,0]];
 // Integrate each equal-width strip exactly. Thus the sum remains the analytic
 // continuous-aperture amplitude even at large phase gradients.
 for(let i=0;i<count;i++){const phase=-beta*(2*(i+.5)/count-1),previous=points.at(-1);points.push([previous[0]+weight*Math.cos(phase),previous[1]+weight*Math.sin(phase)]);}
 return points;
}
export function slitSnapshot(r,time){
 const t=clamp(Number.isFinite(time)?time:0,0,24),thetaRad=t/24*SLIT.maxAngleRad,intensity=slitIntensity(r,thetaRad);
 return{time:t,thetaRad,screenMM:SLIT.distanceM*Math.tan(thetaRad)*1000,intensity,amplitude:Math.sqrt(intensity),description:thetaRad===0?'同相叠加，中央亮纹':intensity<1e-10?'波相互抵消，暗纹':Math.abs(thetaRad-r.sideMaximumRad)<1e-10?'第一旁瓣亮纹':'缝内各处的波按相位相加'};
}
