// Adlershof UE49-PGMa. The sample is y=0 and its normal is the PEEM axis.
// The two imaging lenses stand for an unfolded column. Their separations,
// virtual source size and magnification are display values, not survey data.
import {clamp,lerp,add,fraction,smooth,mix,mul,unit} from './bessy-time.js';
const angle=16*Math.PI/180,cos=Math.cos(angle),n=256,N=n*n;
export const incidence=[0,-Math.sin(angle),cos];
export const scope={n,pitch:5000/n,energy:707,P:.90,amplitude:.18,blur:30,steps:12,
 size:.009,image:.160,objective:.064,projector:.204,detector:.380,gap:.020};
const C=scope;
export const centre=mul(incidence,.00535);
const first=add(centre,[-.00034,-.00153,-.0015]),second=add(first,[.00001,.0012,.00191]);
export const escape=[[0,.00405,.00234],[0,.00462,.00736],[-.00010,.00292,.00918]];
export const cascades=[[centre,first,0,.22],[first,second,.22,.43],[first,escape[0],.22,.94],[second,escape[1],.43,1],[second,escape[2],.43,.89],
 [first,[0,-.0044,.00017],.22,.56],[second,[0,-.0031,.00986],.43,.69]];
export const probes=[128*n+57,128*n+194,128*n+127];
export function pointAt(i,scale=1){
 return [C.size*scale*((i%n+.5)/n-.5),0,C.size*scale*((Math.floor(i/n)+.5)/n-.5)];
}
// A ray from the effective object passes through two thin lenses. At each
// conjugate plane the transverse launch angle drops out of the image.
const F1=C.objective*(C.image-C.objective)/C.image;
const F2=(C.projector-C.image)*(C.detector-C.projector)/(C.detector-C.image);
function relay(x,u,y){
 const a=x+Math.min(C.objective,y)*u;if(y<=C.objective)return a;
 const v=u-a/F1,b=a+(Math.min(y,C.projector)-C.objective)*v;if(y<=C.projector)return b;
 return b+(y-C.projector)*(v-b/F2);
}
export function ray(i,u,w,y){
 const [x,,z]=pointAt(i);return [relay(x,u,y),y,relay(z,w,y)];
}
// One possible in-plane model vector. The sign of the transverse part is
// unknowable from this incidence alone. The arrows display an example only.
export const magnetization=m=>[Math.sqrt(Math.max(0,1-m*m)),0,m];
export const idealContrast=m=>C.P*C.amplitude*m*cos;
export const mean=(m,h,B=3000)=>B*(1+h*idealContrast(m));
export const asymmetry=(a,b,minimum=0)=>a+b>minimum?(a-b)/(a+b):null;
// Independent exposures are accumulated in equal time slices. A seeded
// Poisson sampler makes playback speed and seeking irrelevant to the data.
let cache,frames;
const flux=[.946,1.044],dark=[48,36];
function sampler(){
 let seed=0x582cfc1;
 function random(){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  return ((seed>>>0)+.5)/4294967296;
 }
 const logfac=[0];for(let i=1;i<2048;i++)logfac.push(logfac[i-1]+Math.log(i));
 // Transformed rejection for Poisson deviates (Hörmann, PTRS).
 return lambda=>{
  if(lambda<10){let p=1,k=0;const t=Math.exp(-lambda);do{k++;p*=random();}while(p>t);return k-1;}
  const r=Math.sqrt(lambda),b=.931+2.53*r,a=-.059+.02483*b;
  const alpha=1.1239+1.1328/(b-3.4),vr=.9277-3.6224/(b-2);
  for(;;){
   const u=random()-.5,v=random(),s=.5-Math.abs(u),k=Math.floor((2*a/s+b)*u+lambda+.43);
   if(s>=.07&&v<=vr)return k;
   if(k<0||s<.013&&v>s)continue;
   if(Math.log(v*alpha/(a/(s*s)+b))<=-lambda+k*Math.log(lambda)-logfac[k])return k;
  }
 };
}
function blur(source){
 const sigma=C.blur/C.pitch/Math.sqrt(8*Math.log(2));
 const weight=[1,2,3].map(r=>Math.exp(-.5*(r/sigma)**2)),norm=1+2*weight.reduce((a,b)=>a+b,0);
 let input=source;
 for(const stride of [1,n]){
  const output=new Float64Array(N);
  for(let i=0;i<N;i++){
   const x=stride===1?i%n:Math.floor(i/n);
   let v=input[i];
   for(let j=1;j<=3;j++)v+=weight[j-1]*(input[i-Math.min(j,x)*stride]+input[i+Math.min(j,n-1-x)*stride]);
   output[i]=v/norm;
  }
  input=output;
 }
 return input;
}
function simulate(){
 // Independent synthetic texture, a trench, illumination fall-off and
 // an in-plane curling domain wall. Lateral positions are normalized.
 const sample=Array.from({length:N},(_,i)=>{
  const x=(i%n+.5)/n,z=(Math.floor(i/n)+.5)/n;
  const u=x+.074*Math.sin(8*z-4)+.024*Math.sin(17*z+6*x)-.008*Math.sin(21*x+11*z);
  const patch=smooth(fraction(Math.hypot(x-.5,.8*(z-.5)),.079,.115));
  const m=patch*Math.tanh(11*Math.sin(Math.PI*(u-.119)*5.6));
  const ditch=Math.exp(-(((z-.19-.45*x-.043*Math.sin(x*8))/.023)**2));
  const carrier=1-.25*ditch+.036*Math.cos(31*x+7*z)*Math.sin(26*z)+.033*Math.sin(17*x-33*z);
  const B=3000*carrier*(1-.55*((x-.53)**2+(z-.48)**2));
  const valid=Math.hypot(x-.797,z-.182)>.034&&!(i%2879===4);
  return {m,B,valid,plus:0,minus:0,A:null};
 });
 const random=sampler();
 frames=[-1,1].map((h,k)=>{
  const blurred=blur(sample.map(p=>mean(p.m,h,p.B)));
  const stack=Array.from({length:C.steps+1},()=>new Uint16Array(N));
  for(let i=0;i<N;i++){
   const p=sample[i],lambda=(flux[k]*blurred[i]+dark[k])/C.steps;
   if(!p.valid)continue;
   let count=0;
   for(let t=1;t<=C.steps;t++){count+=random(lambda);stack[t][i]=count;}
   p[h===1?'plus':'minus']=(count-dark[k])/flux[k];
  }
  return stack;
 });
 for(const p of sample)if(p.valid)p.A=asymmetry(p.plus,p.minus,100);
 return sample;
}
export function field(){return cache??=simulate();}
export function measure(i,h,step=C.steps){
 const p=field()[i],k=h===1?1:0,t=clamp(Math.round(step),0,C.steps);
 const N=frames[k][t][i],D=dark[k]*t/C.steps,F=flux[k];
 return {N,D,F,I:p.valid&&t?(N-D)/F:null};
}
// In the animation the first half removes the dark frame and the second
// applies the flux correction. At the end this is exactly the measured I.
const adjust=(N,D,F,a)=>(N-D*Math.min(1,2*a))/lerp(1,F,Math.max(0,2*a-1));
export const corrected=({N,D,F},a)=>adjust(N,D,F,clamp(a));
const ease=(f,a,b)=>smooth(fraction(f,a,b));
const start=unit([-1,.48,.10]),near=unit([-1,.37,.12]),side=unit([-1,.23,.055]),
 gap=unit([-1,.29,.64]),relayView=unit([-.89,.34,.78]),endView=unit([-.71,.29,.87]),screen=unit([0,1,.39]);
const zoom=(a,b,u)=>a*(b/a)**u;
const swing=(a,b,u)=>unit(mix(a,b,u));
export function speemState(stage,time){
 const f=clamp(time);
 let focus=[0,C.detector,0],direction=screen,distance=.111,y=0,step=C.steps,h=1,probe=probes[0],alpha=0;
 if(stage==='surface'){
  const a=ease(f,.06,.96);direction=swing(start,near,a);distance=zoom(.59,.036,a);focus=[0,0,0];
 }else if(stage==='absorption'){
  const a=ease(f,.02,.34);focus=mul(centre,a);distance=zoom(.036,.0225,a);direction=swing(near,side,a);
 }else if(stage==='cascade'){
  const a=ease(f,.48,.99);focus=mix(centre,[0,.002,.0015],a);distance=zoom(.0225,.029,a);direction=swing(side,gap,a);
 }else if(stage==='extractImage'){
  const a=ease(f,.02,.95);y=C.gap*a*a;
  focus=mix([0,.002,.0015],[0,.02,0],a);distance=zoom(.029,.102,a);direction=gap;
 }else if(stage==='electronLens'){
  const a=ease(f,.01,.99);y=lerp(.02,.318,a);
  focus=[0,y,0];distance=zoom(.102,.213,a)+Math.sin(Math.PI*a)*.21;
  direction=swing(gap,relayView,a);
 }else if(stage==='pixels'){
  const a=ease(f,.02,.49),b=ease(f,.47,.98);y=lerp(.318,C.detector,a);focus=[0,y,0];
  distance=zoom(zoom(.213,.177,a),.111,b);direction=swing(swing(relayView,endView,a),screen,b);
 }else if(stage==='positive'||stage==='negative'){
  h=stage==='positive'?1:-1;
  step=Math.min(C.steps,1+Math.floor(C.steps*f));
 }else if(stage==='normalize'){
  h=f<.48?-1:1;alpha=.5*ease(f,.11,.40)+.5*ease(f,.57,.93);distance=zoom(.111,.152,ease(f,0,.41));
 }else if(stage==='dichroism'){
  alpha=ease(f,.08,.76);distance=.152;
 }else if(stage==='projection'){
  distance=zoom(.152,.111,ease(f,.01,.24));
  probe=Math.round(lerp(probes[0],probes[1],ease(f,.19,.38))+ (probes[2]-probes[1])*ease(f,.6,.79));
 }else return null;
 const p=field()[probe],sample=measure(probe,h,step);
 return {stage,f,focus,direction,distance,y,step,h,probe,p,sample,M:magnetization(p.m),projection:p.m*cos,ideal:idealContrast(p.m),alpha:Math.round(alpha*32)/32};
}
// Resample the observed count increment for this exposure slice, with a
// moving, deterministic subset of arrivals used only as a visual overlay.
export function arrivals({h,step,f}){
 const k=h===1?1:0,out=[];
 let seed=734+Math.floor(f*136)*7411+29*step+k*317;
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return ((seed>>>0)+.5)/4294967296;};
 for(let j=0;j<750&&out.length<42;j++){
  const index=Math.floor(random()*N),added=frames[k][step][index]-frames[k][step-1][index];
  if(added>random()*512)out.push(index);
 }
 return out;
}
export function signedColour(a){
 const t=clamp(Math.abs(a)/.20),key=a<0?[21,85,165]:[207,69,17];
 return [244,246,241].map((v,i)=>Math.round(lerp(v,key[i],t)));
}
const gray=v=>{
 const t=clamp((v-1240)/2620);return [Math.round(22+233*t),Math.round(37+218*t),Math.round(53+199*t)];
};
export function paint(i,s){
 const p=field()[i];
 if(!p.valid||p.A===null)return [16,35,52];
 if(s.stage==='projection')return signedColour(p.A);
 if(s.stage==='dichroism'){
  const a=gray(p.plus),b=signedColour(p.A);return a.map((v,j)=>Math.round(lerp(v,b[j],s.alpha)));
 }
 const k=s.h===1?1:0;
 const N=frames[k][s.step][i];
 if(s.stage==='normalize')return gray(adjust(N,dark[k],flux[k],s.alpha));
 // Use the same exposure-normalized display scale for every slice.
 return gray(N*C.steps/s.step);
}
