import {clamp,smooth,fraction,lerp,mix,unit} from './fermi-time.js';
// World x is projected distance along the linac, y up, z across both tunnels.
// The chicanes use circular sectors and preserve the physical metre separation.
const pi=Math.PI,tau=2*pi,many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
export const lineStages=['seed1','shear','seed2','echo','harmonic','radiator1','gain1',
 'tail','bunch6','r1','fresh','m2','bunch3','r2','gain2','twoColour'];
export const waveNumber=lambda=>tau/lambda;
const k=(E,L,lambda,helix=false)=>Math.sqrt(2*(2*(E/.00051099895)**2*lambda*1e-9/L-1)/(helix?2:1));
export const setup={
 B1:17*20/51+.6,B2:20/51,
 first:{E:1.32,spread:150,seed:260.27,light:15.31,m1:k(1.32,.100,260.27),m2:k(1.32,.113,260.27),rad:k(1.32,.055,15.31)},
 second:{E:.90,spread:120,seed:239.4,light:39.9,short:13.3,m1:k(.9,.100,239.4),r1:k(.9,.055,39.9,true),r2:k(.9,.035,13.3)}
};
const one=setup.first,two=setup.second;
export const r56=(B,lambda,E,sigma)=>B*lambda*E/(tau*sigma)*.001;
function chicane(id,a,L,w,g,excess,sign=1){
 // Four finite bends. Each dipole projects a width w, with a drift g
 // between 1–2 and 3–4. Fit angle to the required reference path excess.
 const h=L-4*w-2*g;
 const extra=t=>4*w*(t/Math.sin(t)-1)+2*g*(1/Math.cos(t)-1);
 let lo=0,hi=.17;
 for(let i=0;i<54;i++){const m=(lo+hi)/2;if(extra(m)<excess)lo=m;else hi=m;}
 const angle=(lo+hi)/2,sa=Math.sin(angle),R=w/sa;
 const pieces=[],b=a+L,edges=[a];let x=a,z=0,d=0,u=0;
 // Integrate using sin(theta) as the independent variable inside a bend.
 function sample(j,p){
  const v=p-j.x;
  if(!j.k)return [j.z+v*Math.tan(j.d),j.d,j.u+v*(1/Math.cos(j.d)-1)];
  const t=Math.asin(Math.sin(j.d)+v*j.k);
  return [j.z+(Math.cos(j.d)-Math.cos(t))/j.k,t,j.u+(t-j.d)/j.k-v];
 }
 for(const [width,bend]of [[w,1],[g,0],[w,-1],[h,0],[w,-1],[g,0],[w,1]]){
  const seg={x,z,d,u,k:sign*bend/R,width};pieces.push(seg);
  x+=width;edges.push(x);[z,d,u]=sample(seg,x);
 }
 function at(q){
  if(q<=a)return [0,0,0];if(q>=b)return [0,0,excess];
  let i=0;while(i<6&&edges[i+1]<q)i++;
  return sample(pieces[i],q);
 }
 return {id,a,b,mid:(a+b)/2,w,g,angle,excess,edges,pieces,at};
}
function device(id,kind,a,period,n,K,polarization='planar'){
 return {id,kind,a,b:a+period*n,n,period,K,polarization};
}
function radiators(id,kind,a,period,n,K,count,polarization='linear'){
 return many(count,i=>device(id,kind,a+3.45*i,period,n,K,polarization));
}
function line(z,devices,chicanes){
 const orbit=x=>chicanes.find(c=>x>=c.a&&x<=c.b)?.at(x)||[0,0,0];
 return {z,devices,chicanes,at:x=>[x,0,z+orbit(x)[0]],
  dir:x=>{const a=orbit(x)[1];return [Math.cos(a),0,Math.sin(a)];}};
}
// Effective lengths follow the operational 42 × 55 and 66 × 35 mm convention.
// Relative positions and intervening drifts are schematic, not survey stations.
export const FEL1=line(-2,[
 device('seed1','U100',213, .100,30,one.m1),device('seed2','U113',220.62,.113,13,one.m2),
 ...radiators('radiator1','R',226,.055,42,one.rad,6)
],[
 chicane('shear',216.30,3.85,.40,.78,r56(setup.B1,one.seed,one.E,one.spread)/2),
 chicane('echo',222.47,1,.126,.139,r56(setup.B2,one.seed,one.E,one.spread)/2)
]);
export const FEL2=line(-1,[
 device('tail','U100',209,.100,30,two.m1),
 ...radiators('r1','R1',215.40,.055,42,two.r1,2,'circular'),
 device('m2','M2',225.52,.055,42,two.r1,'circular'),
 ...radiators('r2','R2',234,.035,66,two.r2,6,'vertical')
],[
 chicane('bunch6',212.65,1.15,.14,.177,r56(.18,two.seed,two.E,two.spread)/2,-1),
 chicane('fresh',221.68,3.15,.331,.565,299792458*200e-15,-1),
 chicane('bunch3',228.44,1.12,.136,.17,r56(.39,two.light,two.E,two.spread)/2,-1)
]);
export const delayAt=x=>FEL2.chicanes[1].at(x)[2]*1e15/299792458;
export function wiggle(r,x){
 const p=r.at(x),d=r.devices.find(o=>x>=o.a&&x<=o.b);
 if(!d)return p;
 const h=clamp((x-d.a)/d.period),t=tau*(x-d.a)/d.period;
 const amp=.0072*smooth(h)*smooth((d.b-x)/d.period);
 p[d.polarization==='vertical'?1:2]+=amp*Math.sin(t);if(d.polarization==='circular')p[1]+=amp*Math.cos(t);
 return p;
}
export const photonGain=t=>1/(1+Math.exp(-1.78*(t-3.62)));
// Quiet-start normal ensemble. Stratification in both dimensions preserves
// identity through a strong shear without introducing spurious aliases.
const N=32768;
function initial(){
 function radical(index,radix){
  let x=0,p=1;
  for(let k=index;k>0;k=Math.floor(k/radix)){p/=radix;x+=p*(k%radix);}
  return x;
 }
 const theta=new Float64Array(N),p=new Float64Array(N);
 for(let i=0;i<N;i++){
  theta[i]=tau*(i+.5)/N;
  p[i]=Math.sqrt(-2*Math.log(radical(i+1,2)))*Math.cos(tau*radical(i+1,3));
 }
 return {theta,p};
}
const entrance=initial(),cache=new Map();
export function mapSlice(A=0,B=0,C=0,D=0){
 const key=[A,B,C,D].join('/');
 if(cache.has(key))return cache.get(key);
 const theta=new Float64Array(N),p=new Float64Array(N);
 for(let i=0;i<N;i++){
  const x=entrance.theta[i],a=entrance.p[i]+A*Math.sin(x),b=x+B*a;
  p[i]=a+C*Math.sin(b);theta[i]=b+D*p[i];
 }
 const out={theta,p,values:{},angles:{},A,B,C,D};
 if(cache.size>=6)cache.delete(cache.keys().next().value);
 cache.set(key,out);return out;
}
export function bunching(phase,h){
 if(phase.values[h]!==undefined)return phase.values[h];
 let re=0,im=0;
 for(const a of phase.theta){re+=Math.cos(h*a);im+=Math.sin(h*a);}
 phase.angles[h]=Math.atan2(im,re);
 return phase.values[h]=Math.hypot(re,im)/phase.theta.length;
}
// Positive phase points to increasing bunch coordinate. Ticks track only the selected Fourier component.
export function harmonicCrests(phase,h){
 bunching(phase,h);
 const f=phase.angles[h]/tau;
 return many(h,i=>(i+f-Math.floor(f))/h);
}
export function density(phase,n=170){
 const bins=new Float32Array(n);
 for(const a of phase.theta){const q=a/tau;bins[Math.floor(n*(q-Math.floor(q)))]+=n/phase.theta.length;}
 return bins;
}

// Pose keys join exactly, including at the user-selectable chapter boundaries.
const side=[-.16,.87,.54],above=[-.10,1,.15],along=[-.57,.71,.64],helix=[-.46,.61,.78];
const entry=[204,2.6,side],exit=[267,2.6,side];
const a=[216.15,.68,above],b=[220.34,.86,above],c=[222.27,.62,above],d=[223.60,.405,above],e=[226.06,.38,above],g=[228.41,1.83,side];
const h=[212.28,.92,above],i=[214.07,.85,above],j=[221.45,1.27,side],l=[225.20,.84,above],m=[228.21,.91,helix],
 n=[229.86,.73,above],q=[236.53,1.76,side],t=[253.9,1.73,side];
const frames={
 seed1:[[0,...entry],[.13,207.7,8.2,side],[.26,212.91,1.7,along],[.55,214.38,.56,above],[1,...a]],
 shear:[[0,...a],[.21,216.88,1.17,above],[.49,218.21,1.87,above],[.74,219.26,1.54,above],[1,...b]],
 seed2:[[0,...b],[.24,220.62,.68,along],[.72,221.62,.49,above],[1,...c]],
 echo:[[0,...c],[.51,223,.52,above],[1,...d]],
 harmonic:[[0,...d],[.25,223.77,.205,above],[.48,223.92,.23,above],[.70,224.78,1.38,side],[1,...e]],
 radiator1:[[0,...e],[.46,226.46,.397,above],[.72,227.08,.63,above],[1,...g]],
 gain1:[[0,...g],[.16,231.1,6.9,side],[.48,240.5,9.7,side],[.69,245.45,2.47,side],[.86,255,18,side],[1,...exit]],
 tail:[[0,...entry],[.13,206.43,4.6,side],[.29,209.02,1.37,along],[.65,210.72,.77,above],[1,...h]],
 bunch6:[[0,...h],[.50,213.21,.80,above],[1,...i]],
 r1:[[0,...i],[.19,215.41,1.24,side],[.43,216.52,.72,helix],[.7,219.40,1.73,side],[1,...j]],
 fresh:[[0,...j],[.25,222.28,.81,above],[.51,223.28,.69,above],[.77,224.23,.79,above],[1,...l]],
 m2:[[0,...l],[.48,226.62,.78,helix],[1,...m]],
 bunch3:[[0,...m],[.57,229.12,.76,above],[1,...n]],
 r2:[[0,...n],[.19,231.9,3.36,side],[.34,234.02,.83,helix],[.60,234.37,.435,[-.17,.52,.91]],[.77,234.75,.54,helix],[1,...q]],
 gain2:[[0,...q],[.18,239,7.16,side],[.55,246,9.7,side],[.83,252,4.66,side],[1,...t]],
 twoColour:[[0,...t],[.26,254.41,1.13,helix],[.51,255.14,.84,helix],[.75,260.41,8.9,side],[1,...exit]]
};
function pose(stage,f,r){
 const path=frames[stage];let j=1;
 while(j<path.length-1&&f>path[j][0])j++;
 const [a,p,d,u]=path[j-1],[b,q,e,v]=path[j],w=smooth(fraction(f,a,b));
 const x=lerp(p,q,w);
 return {x,focus:r.at(x),direction:unit(mix(u,v,w)),distance:lerp(d,e,w),point:wiggle(r,x)};
}
export function lineState(stage,time){
 const index=lineStages.indexOf(stage);if(index<0)return null;
 const f=clamp(time),first=index<7,r=first?FEL1:FEL2;
 const camera=pose(stage,f,r),{x}=camera,through=o=>fraction(x,o.a,o.b);
 // Accumulated reference path excess approximates the shear fraction (small-angle limit).
 const shear=q=>clamp(q.at(x)[2]/q.excess);
 const ds=r.chicanes,m1=through(r.devices[0]),b1=shear(ds[0]),m2=through(r.devices[first?1:3]),b2=shear(ds.at(-1));
 const delay=first?0:delayAt(x),slip=delay*.299792458;
 // A fresh head slice coasts until M2 while the delayed electrons in the
 // trailing slice lose their density modulation. Distances on screen expand
 // the optical slip and the internal structure, not the delay readout.
 const offset=first?0:lerp(-.073,.073,clamp(delay/200));
 const prepared=first?mapSlice(3*m1,setup.B1*b1,3*m2,setup.B2*b2):
  mapSlice(6*m1,.18*b1+r56Phase(delay),0,0);
 const head=first?null:mapSlice(3*m2,.39*b2);
 const h=first?17:index<=10?6:3,slice=h===3?head:prepared;
 const bh=bunching(slice,h),modules=r.devices.slice(-6).reduce((acc,o)=>acc+through(o),0);
 const r1=first?0:through(r.devices[1])+through(r.devices[2]);
 const gain=photonGain(modules),energy=first?one:two;
 return {...camera,stage,f,x,first,route:r,energy,m1,b1,m2,b2,delay,slip,offset,slice,h,bh,prepared,head,modules,r1,gain};
}
function r56Phase(delay){
 return tau*2*(delay*299.792458)*two.spread*1e-6/(two.E*two.seed);
}
