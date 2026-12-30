import {clamp,lerp,unit,mix,smooth,fraction} from './cls-time.js';
const N=176,A=180,pitch=22/N,c=(N-1)/2,PI=Math.PI;
export const CT={N,A,pitch,energy:70,width:22,height:7.48,realAngles:700,bands:9,exposure:11,
 screen:.55,screenThickness:.0005,lens:.62,sensor:.655,pitchMM:.022,sensorPitch:.011,tag:[4,-3]};
export const coord=i=>(i-c)*pitch;
export const linearPixel=x=>x/pitch+c;
export const probeU=theta=>CT.tag[0]*Math.cos(theta)+CT.tag[1]*Math.sin(theta);
export const correct=(I,D,F)=>-Math.log(Math.max(1e-8,(I-D)/(F-D)));
// Coordinates x,z in mm. The unwrapped section and all projections use
// the same artificial winding, gap and asymmetric high-attenuation tab.
export function phantom(x,z){
 const r=Math.hypot(x,z);
 if(r>9||r<1.31)return 0;
 if(r>8.62)return .58;
 if(r>8.4)return .024;
 if((x-4)**2+(z+3)**2<.55**2)return .83;
 if((x+3.4)**2+(z-2.6)**2<.63**2)return 0;
 const t=r/.93-Math.atan2(z,x)/(2*PI),p=t-Math.floor(t);
 return p<.37?.236:p<.49?.028:p<.87?.094:.028;
}
// Linear bin footprint conserves the area of each attenuating pixel.
export function projection(mu,angle){
 const row=new Float64Array(N),a=Math.cos(angle),b=Math.sin(angle);
 for(let j=0;j<N;j++){
  const start=c+(j-c)*b-c*a;
  for(let i=0;i<N;i++){
   const m=mu[j*N+i];if(!m)continue;
   const u=start+i*a,k=Math.floor(u),w=u-k;
   if(k>=0&&k<N)row[k]+=m*pitch*(1-w);
   if(k>=-1&&k+1<N)row[k+1]+=m*pitch*w;
  }
 }
 return row;
}
// Ramp in cycles/mm, multiplied by 0.54 + 0.46 cos(πν/νNyquist).
// A zero-padded convolution avoids wraparound across the detector.
const ramp=j=>j===0?.25/pitch:j%2?-1/(pitch*PI**2*j*j):0;
const kernel=Float64Array.from({length:N},(_,i)=>.54*ramp(i)+.23*(ramp(i-1)+ramp(i+1)));
function filterRow(p,filtered,k){
 for(let i=0;i<N;i++){
  let sum=0;
  for(let j=0;j<N;j++)sum+=p[k+j]*kernel[Math.abs(j-i)];
  filtered[k+i]=sum;
 }
}
// Map one measured row back along the same parallel rays. Accumulation
// uses the final exposure scale throughout, including partial frames.
function accumulate(image,data,row,scale){
 const a=Math.cos(row*PI/A),b=Math.sin(row*PI/A),base=N*row;
 for(let j=0;j<N;j++){
  const start=c+(j-c)*b-c*a;
  for(let i=0;i<N;i++){
   const u=start+i*a,k=Math.floor(u);
   if(k<0||k+1>=N)continue;
   image[j*N+i]+=scale*lerp(data[base+k],data[base+k+1],u-k);
  }
 }
}
let cache;
export function scan(){
 if(cache)return cache;
 const mu=new Float32Array(N*N),p=new Float32Array(A*N),filtered=new Float32Array(A*N);
 const raw=new Uint16Array(A*N);
 const dark=Uint16Array.from({length:N},(_,i)=>51+11*Math.sin(.5*i));
 const flat=Uint16Array.from({length:N},(_,i)=>23800-4400*((i-c)/c)**2+360*Math.sin(.19*i));
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=coord(i),z=coord(j);
  mu[j*N+i]=.25*(phantom(x-.03125,z-.03125)+phantom(x+.03125,z-.03125)+phantom(x-.03125,z+.03125)+phantom(x+.03125,z+.03125));
 }
 const image=new Float32Array(N*N),direct=new Float32Array(N*N);
 const frames=[image.slice()],rawFrames=[direct.slice()];
 for(let j=0;j<A;j++){
  const line=projection(mu,j*PI/A);
  for(let i=0;i<N;i++){
   const k=j*N+i;
   raw[k]=Math.round(dark[i]+(flat[i]-dark[i])*Math.exp(-line[i]));
   p[k]=correct(raw[k],dark[i],flat[i]);
  }
  filterRow(p,filtered,j*N);
  accumulate(image,filtered,j,PI/A);
  if((j+1)%6===0)frames.push(image.slice());
  if(j%15===0){accumulate(direct,p,j,1/12);rawFrames.push(direct.slice());}
 }
 cache={mu,raw,p,flat,dark,filtered,frames,rawFrames};return cache;
}
// Zero-degree traversal in mm, for the live attenuation cursor.
export function pathIntegral(i,z){
 const {mu}=scan(),u=clamp((z+11)/pitch,0,N),n=Math.floor(u);
 let p=0;for(let j=0;j<n;j++)p+=mu[j*N+i];
 if(n<N)p+=(u-n)*mu[n*N+i];
 return p*pitch;
}
export function opticalRay(x,y,u,v,z){
 const a=[x,y,CT.screen],b=[u,v,CT.lens],d=[-.5*x,-.5*y,CT.sensor];
 return z<CT.lens?mix(a,b,fraction(z,CT.screen,CT.lens)):mix(b,d,fraction(z,CT.lens,CT.sensor));
}
const ease=(x,a,b)=>smooth(fraction(x,a,b));
const top=[-.026,1,.088],side=[-.94,.32,.19],start=[-.9,.44,.62],front=[-.29,.34,-1];
const stages=['cell','section','attenuation','scintillator','camera','calibrate','rotation','sinogram','backproject','ramp','reconstruct','stack'];
const home=[0,0,0],screen=[0,0,CT.screen],sensor=[0,0,CT.sensor],slice=[0,.001,0];
// Camera keyframes are local to the illuminated slice, lengths in metres.
const keys=[[home,start,.16],[home,[-.64,.48,.92],.072],[home,top,.041],[home,[-.31,1,.5],.053],
 [screen,front,.042],[sensor,front,.033],[sensor,[-.063,.16,-1],.029],
 [home,[-.21,.96,.42],.049],[[.014,.001,0],top,.067],[slice,top,.051],[slice,top,.051],[slice,top,.051],[home,start,.159]];
// Coordinates on a projection row (u) and along the corresponding ray
// (v), rotated back to the stationary image in millimetres.
export function backRay(row,u,v){
 const angle=row*PI/A,co=Math.cos(angle),si=Math.sin(angle);
 return [co*u-si*v,si*u+co*v];
}
export function ctState(stage,time){
 const f=clamp(time),index=stages.indexOf(stage);if(index===-1)return null;
 const [q,a,r]=keys[index],[w,b,R]=keys[index+1];
 const pan=stage==='scintillator'||stage==='camera'||stage==='rotation';
 const t=pan?ease(f,stage==='rotation'?0:.05,stage==='rotation'?.53:.83):ease(f,0,stage==='stack'?.44:.78);
 let focus=mix(q,w,t),direction=unit(mix(a,b,t)),distance=r*Math.exp(Math.log(R/r)*t);
 if(pan){
  const lift=Math.sin(PI*t)**2;
  direction=unit(mix(direction,side,lift));
  distance+=lift*(stage==='camera'?.119:.42);
 }
 let acquired=1,frame=0;
 if(stage==='rotation')acquired=1+Math.round(59*ease(f,.53,1));
 else if(stage==='sinogram')acquired=60+Math.round(120*ease(f,.08,.97));
 else if(index>=8)acquired=A;
 const row=acquired-1;
 if(stage==='backproject')frame=1+Math.floor(11.99*ease(f,.08,.92));
 if(stage==='reconstruct')frame=1+Math.floor(29.99*ease(f,.04,.96));
 if(stage==='stack')frame=30;
 const band=1+Math.floor(8.99*ease(f,.37,.99));
 const rayRow=stage==='backproject'?15*(frame-1):stage==='ramp'?60:stage==='reconstruct'?6*frame-1:row;
 const theta=rayRow*PI/A;
 const u=stage==='attenuation'||stage==='calibrate'?lerp(-10.75,10.75,ease(f,.05,.95)):
  stage==='ramp'?coord(Math.round(f*(N-1))):probeU(theta);
 const channel=clamp(Math.round(linearPixel(u)),0,N-1);
 const along=stage==='backproject'?11.99*ease(f,.08,.92):29.99*ease(f,.04,.96);
 const sweep=clamp(along-(frame-1));
 const z=stage==='camera'?lerp(CT.screen,CT.sensor,t):stage==='scintillator'?CT.screen*t:0;
 return {stage,f,direction,focus,distance,theta,acquired,frame,row,rayRow,sweep,band,channel,u,travel:t,z};
}
