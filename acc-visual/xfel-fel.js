// Universal 1D high-gain FEL equations. z and p are scaled, not facility units.
// theta'=p; p'=-2 Re(A exp(i theta)); A'=mean(exp(-i theta)).
// |A|^2 + mean(p) is conserved. No imposed exponential power envelope.
let cached;
export function solveFEL(){
 if(cached)return cached;
 const n=144,h=.025,steps=320;
 let s=new Float64Array(2*n+2);for(let i=0;i<n;i++){s[i]=i*2*Math.PI/n+.35*Math.sin(i*12.9898);s[n+i]=.015*Math.sin(i*7.123);}
 const rhs=a=>{const d=new Float64Array(a.length),ar=a[2*n],ai=a[2*n+1];for(let i=0;i<n;i++){const c=Math.cos(a[i]),sn=Math.sin(a[i]);d[i]=a[n+i];d[n+i]=-2*(ar*c-ai*sn);d[2*n]+=c/n;d[2*n+1]-=sn/n;}return d;};
 const add=(a,b,f)=>Float64Array.from(a,(v,i)=>v+b[i]*f),frames=[];
 function record(z){const theta=Array.from(s.slice(0,n)),energy=Array.from(s.slice(n,2*n)),br=theta.reduce((a,v)=>a+Math.cos(v),0)/n,bi=theta.reduce((a,v)=>a-Math.sin(v),0)/n;frames.push({z,theta,energy,ar:s[2*n],ai:s[2*n+1],power:s[2*n]**2+s[2*n+1]**2,bunching:Math.hypot(br,bi),meanEnergy:energy.reduce((a,v)=>a+v,0)/n});}
 record(0);for(let step=1;step<=steps;step++){const k1=rhs(s),k2=rhs(add(s,k1,h/2)),k3=rhs(add(s,k2,h/2)),k4=rhs(add(s,k3,h));s=Float64Array.from(s,(v,i)=>v+h*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6);if(step%4===0)record(step*h);}
 cached=frames;return frames;
}
export function felState(f){const frames=solveFEL(),x=Math.max(0,Math.min(1,f))*(frames.length-1),i=Math.min(frames.length-2,Math.floor(x)),q=x-i,a=frames[i],b=frames[i+1],lerp=(v,w)=>v+(w-v)*q;return {theta:a.theta.map((v,k)=>lerp(v,b.theta[k])),energy:a.energy.map((v,k)=>lerp(v,b.energy[k])),power:lerp(a.power,b.power),bunching:lerp(a.bunching,b.bunching),ar:lerp(a.ar,b.ar),ai:lerp(a.ai,b.ai)};}
