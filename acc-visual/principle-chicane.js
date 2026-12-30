// Four ideal thin angular kicks; equal speed c, no collective or radiative effects.
export const CHICANE=Object.freeze({drift:1,central:.7,start:-.35,end:3.05,exit:2.7,sigmaZ:.0005,sigmaDelta:.001});
export const chicaneControls=[
 {key:'chirp',label:'入口能量啁啾 h',min:-30,max:40,step:1,value:20,unit:'m⁻¹'},
 {key:'angleMrad',label:'单块参考偏转角 θ',min:0,max:180,step:5,value:140,unit:'mrad'}
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const diagonal=x=>clamp(x,0,1)+clamp(x-1.7,0,1);
const height=x=>clamp(x,0,1)-clamp(x-1.7,0,1);
const pathDelay=(theta,delta)=>{const a=theta/(1+delta);return 2*Math.sin((a+theta)/2)*Math.sin((a-theta)/2)/(Math.cos(a)*Math.cos(theta));};
function nodes(count,extent,sigma){
 const list=Array.from({length:count},(_,i)=>({v:extent*(2*i/(count-1)-1)}));
 const sum=list.reduce((n,p)=>n+Math.exp(-p.v*p.v/2),0);list.forEach(p=>p.weight=Math.exp(-p.v*p.v/2)/sum);
 const rms=Math.sqrt(list.reduce((n,p)=>n+p.weight*p.v*p.v,0));return list.map(p=>({value:p.v/rms*sigma,weight:p.weight}));
}
const zNodes=nodes(17,3,CHICANE.sigmaZ),energyNodes=nodes(5,2,CHICANE.sigmaDelta);
export function chicanePath(r,x,delta=0){
 x=clamp(Number.isFinite(x)?x:CHICANE.start,CHICANE.start,CHICANE.end);
 const angle=r.theta/(1+delta),slope=Math.tan(angle);
 return {x,y:height(x)*slope,slope:x>=0&&x<1?slope:x>=1.7&&x<2.7?-slope:0,length:x-CHICANE.start+diagonal(x)*(1/Math.cos(angle)-1)};
}
export function chicaneSection(r,x){
 x=clamp(Number.isFinite(x)?x:CHICANE.start,CHICANE.start,CHICANE.end);
 const distance=diagonal(x),particles=r.particles.map(p=>({...p,z:p.z0+distance*p.delayPerM}));
 const mean=particles.reduce((s,p)=>s+p.weight*p.z,0),sigma=Math.sqrt(particles.reduce((s,p)=>s+p.weight*(p.z-mean)**2,0));
 const headZ=-CHICANE.sigmaZ+distance*pathDelay(r.theta,-r.params.chirp*CHICANE.sigmaZ),tailZ=CHICANE.sigmaZ+distance*pathDelay(r.theta,r.params.chirp*CHICANE.sigmaZ);
 const order=tailZ<headZ?'reversed':'original';
 const description=r.theta===0?'弯铁关闭，保持入口长度':order==='reversed'?'过压缩，原束首与束尾交换先后':sigma<CHICANE.sigmaZ*(1-1e-8)?'束长小于入口':sigma>CHICANE.sigmaZ*(1+1e-8)?'到达时间分布展宽':'入口长度';
 return {x,particles,mean,sigma,headZ,tailZ,order,description,r56:distance/2*r.r56};
}
export const chicaneTime=x=>24*(x-CHICANE.start)/(CHICANE.end-CHICANE.start);
export function chicaneSnapshot(r,time){const t=clamp(Number.isFinite(time)?time:0,0,24);return {...chicaneSection(r,CHICANE.start+(CHICANE.end-CHICANE.start)*t/24),time:t};}
export function computeChicane(input={}){
 const params=Object.fromEntries(chicaneControls.map(c=>[c.key,clamp(typeof input?.[c.key]==='number'&&Number.isFinite(input[c.key])?input[c.key]:c.value,c.min,c.max)]));
 const theta=params.angleMrad/1000,r56=theta===0?0:-2*theta*Math.tan(theta)/Math.cos(theta);
 const particles=zNodes.flatMap((z,i)=>energyNodes.map((e,j)=>{const delta=params.chirp*z.value+e.value;return {id:i*5+j,z0:z.value,uncorrelated:e.value,delta,weight:z.weight*e.weight,delayPerM:pathDelay(theta,delta),row:j};}));
 const meanDelay=particles.reduce((s,p)=>s+p.weight*p.delayPerM,0),variance=particles.reduce((s,p)=>s+p.weight*(p.delayPerM-meanDelay)**2,0),covariance=particles.reduce((s,p)=>s+p.weight*p.z0*(p.delayPerM-meanDelay),0);
 const minimumDistance=variance>0?clamp(-covariance/variance,0,2):0,minimumX=minimumDistance<=1?minimumDistance:1.7+minimumDistance-1;
 const r={params,theta,r56,particles,minimumX};
 r.sigmaOut=chicaneSection(r,CHICANE.exit).sigma;r.minimumSigma=chicaneSection(r,minimumX).sigma;
 r.history=Array.from({length:137},(_,i)=>{const s=chicaneSection(r,CHICANE.start+(CHICANE.end-CHICANE.start)*i/136);return {x:s.x,sigma:s.sigma};});
 r.metrics=[{label:'出口 R₅₆',value:(r56*1000).toFixed(2),unit:'mm'},{label:'出口 RMS 束长',value:(r.sigmaOut*1000).toFixed(3),unit:'mm'},{label:'σ出口 / σ入口',value:(r.sigmaOut/CHICANE.sigmaZ).toFixed(3),unit:''},{label:'通道内最短 RMS 束长',value:(r.minimumSigma*1000).toFixed(3),unit:'mm'}];return r;
}
