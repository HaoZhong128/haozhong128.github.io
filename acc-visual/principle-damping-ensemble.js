import {ensemble} from './principle-transverse-state.js';
const DT=.25,OMEGA=.7,N=96,cache=new WeakMap(),historyCache=new WeakMap();
let seed=0x69726f6e;
function uniform(){let z=seed+=0x6d2b79f5;z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);return((z^(z>>>14))>>>0)/4294967296;}
const noises=Array.from({length:96},()=>Array.from({length:N},()=>{const r=Math.sqrt(-2*Math.log(Math.max(1e-15,uniform()))),a=2*Math.PI*uniform();return[r*Math.cos(a),r*Math.sin(a)];}));
function evolve(points,alpha,dt){const a=Math.exp(-alpha*dt),c=Math.cos(OMEGA*dt),s=Math.sin(OMEGA*dt);return points.map(([q,p])=>[a*(c*q+s*p),a*(-s*q+c*p)]);}
function frames(r){
 if(cache.has(r))return cache.get(r);
 const p=r.params,variance=p.damping===0?p.excitation*DT:p.excitation/(2*p.damping)*(-Math.expm1(-2*p.damping*DT)),noise=Math.sqrt(variance);
 const out=[ensemble([p.initial,0,0,p.initial],N)];
 for(let k=0;k<96;k++)out.push(evolve(out[k],p.damping,DT).map((v,i)=>v.map((x,j)=>x+noise*noises[k][i][j])));
 cache.set(r,out);return out;
}
export function dampingEnsemble(r,time=0){
 const t=Math.max(0,Math.min(24,Number.isFinite(time)?time:0)),index=Math.min(96,Math.floor(t/DT)),fraction=t-index*DT;
 const qp=fraction===0?frames(r)[index]:evolve(frames(r)[index],r.params.damping,fraction);
 const particles=qp.map(([q,p],id)=>({id,x:Math.sqrt(.008)*q,xp:Math.sqrt(125)*(p-.6*q)}));
 const mean=particles.reduce((a,p)=>[a[0]+p.x/N,a[1]+p.xp/N],[0,0]);
 const covariance=particles.reduce((a,p)=>{const x=p.x-mean[0],v=p.xp-mean[1];return[a[0]+x*x/N,a[1]+x*v/N,a[2]+x*v/N,a[3]+v*v/N];},[0,0,0,0]);
 return{time:t,index,particles,mean,covariance,emittance:Math.sqrt(Math.max(0,covariance[0]*covariance[3]-covariance[1]*covariance[2]))};
}
export function dampingSampleHistory(r){
 if(!historyCache.has(r)){
  const history=[];
  for(let i=0;i<96;i++){
   const state=dampingEnsemble(r,i*DT);history.push({time:state.time,emittance:state.emittance});
   // Include the left limit before the next kick; the following point is its
   // right limit, so the plot never invents diffusion between discrete kicks.
   for(let j=1;j<=8;j++){const dt=j*DT/8;history.push({time:state.time+dt,emittance:state.emittance*Math.exp(-2*r.params.damping*dt)});}
  }
  history.push({time:24,emittance:dampingEnsemble(r,24).emittance});historyCache.set(r,history);
 }
 return historyCache.get(r);
}
export function dampingTracers(r,time=0){const t=Math.max(0,Math.min(24,time)),start=Math.max(0,Math.floor((t-2)/DT)),end=Math.floor(t/DT),states=Array.from({length:end-start+1},(_,i)=>dampingEnsemble(r,(start+i)*DT));if(t%DT!==0)states.push(dampingEnsemble(r,t));return[0,16,37].map(id=>states.map(s=>s.particles[id]));}
