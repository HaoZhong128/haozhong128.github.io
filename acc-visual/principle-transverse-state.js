// Fixed, reproducible ensembles and linear transport in physical SI coordinates.
export const transpose=m=>{const n=Math.sqrt(m.length);return m.map((_,i)=>m[(i%n)*n+Math.floor(i/n)]);};
export function matMul(a,b){const n=Math.sqrt(a.length);return a.map((_,i)=>{const row=Math.floor(i/n),col=i%n;let v=0;for(let k=0;k<n;k++)v+=a[row*n+k]*b[k*n+col];return v;});}
export function applyMatrix(m,p){const n=p.length;return p.map((_,i)=>p.reduce((s,v,j)=>s+m[i*n+j]*v,0));}
export const transportCov=(c,m)=>matMul(matMul(m,c),transpose(m));
export function determinant(m){const n=Math.sqrt(m.length);if(n===1)return m[0];let sum=0;for(let j=0;j<n;j++){const minor=m.filter((_,i)=>Math.floor(i/n)!==0&&i%n!==j);sum+=(j%2?-1:1)*m[j]*determinant(minor);}return sum;}
const basisCache=new Map();
function basis(n,d){
 const key=`${n}:${d}`;if(basisCache.has(key))return basisCache.get(key);
 const columns=[];
 for(let k=0;k<d;k++){
  let a=Array.from({length:n},(_,i)=>Math.sin((i+1)*(1.61803398875+k*.731))*Math.sqrt(.15+((i*37+k*13)%n)/n));
  const mean=a.reduce((s,v)=>s+v,0)/n;a=a.map(v=>v-mean);
  for(const b of columns){const dot=a.reduce((s,v,i)=>s+v*b[i],0)/n;a=a.map((v,i)=>v-dot*b[i]);}
  const rms=Math.sqrt(a.reduce((s,v)=>s+v*v,0)/n);columns.push(a.map(v=>v/rms));
 }
 const out=Array.from({length:n},(_,i)=>columns.map(c=>c[i]));basisCache.set(key,out);return out;
}
export function ensemble(c,n=96){
 const d=Math.sqrt(c.length),l=Array(d*d).fill(0);
 for(let i=0;i<d;i++)for(let j=0;j<=i;j++){let v=c[i*d+j];for(let k=0;k<j;k++)v-=l[i*d+k]*l[j*d+k];l[i*d+j]=i===j?Math.sqrt(Math.max(0,v)):v/l[j*d+j];}
 return basis(n,d).map(p=>applyMatrix(l,p));
}
const inputParticles=new WeakMap();
export function particlesFor(result){if(!inputParticles.has(result))inputParticles.set(result,ensemble(result.covariance));return inputParticles.get(result);}
export function transverseState(r,id,time=0){
 const u=Math.max(0,Math.min(24,Number.isFinite(time)?time:0))/24,s=u*(id==='matching'?40:10),a=s/(r.betaM||1);
 const matrix=id==='matching'?[Math.cos(a),r.betaM*Math.sin(a),-Math.sin(a)/r.betaM,Math.cos(a)]:[1,s,0,1],covariance=transportCov(r.covariance,matrix);
 return {s,matrix,covariance,sigma:Math.sqrt(covariance[0]),beta:covariance[0]/r.eps,alpha:-covariance[1]/r.eps,gamma:covariance[3]/r.eps,particles:particlesFor(r).map(p=>applyMatrix(matrix,p))};
}
export function ellipseCov(c,n=121){const sx=Math.sqrt(c[0]),slope=c[1]/sx,sy=Math.sqrt(Math.max(0,c[3]-slope*slope));return Array.from({length:n},(_,i)=>{const a=i/(n-1)*2*Math.PI;return [sx*Math.cos(a),slope*Math.cos(a)+sy*Math.sin(a)];});}
