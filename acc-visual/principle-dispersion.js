import {ensemble} from './principle-transverse-state.js';
import {normalizedControls,thinDispersion,thinTransport} from './principle-achromat.js';
export const dispersionControls=[{key:'delta',label:'平均动量偏差 δ',min:-.25,max:.25,step:.01,value:.2,unit:'%'},{key:'dispersion',label:'峰值色散 Dmax',min:0,max:.5,step:.01,value:.4,unit:'m'},{key:'spread',label:'rms 动量展宽 σδ',min:.01,max:.12,step:.01,value:.1,unit:'%'}];
export function computeDispersion(input={}){
 const params=normalizedControls(dispersionControls,input),delta=params.delta/100,spread=params.spread/100,eps=.5e-9,beta=5;
 const r={params,delta,spread,eps,beta,theta:params.dispersion/6,K:1/3};
 r.cohort=ensemble([eps*beta,0,0,0,eps/beta,0,0,0,spread**2]);
 r.path=Array.from({length:121},(_,i)=>dispersionAt(r,i/10));const mid=dispersionAt(r,6);
 Object.assign(r,{centroid:mid.x,sigma:mid.sigma,betatronSigma:mid.betatronSigma});
 r.metrics=[{label:'中点质心偏移',value:mid.x*1000,unit:'mm'},{label:'中点 rms 束斑',value:mid.sigma*1000,unit:'mm'},{label:'中点横向振荡束斑',value:mid.betatronSigma*1e6,unit:'μm'},{label:'色散束斑贡献',value:params.dispersion*spread*1000,unit:'mm'}];return r;
}
export function dispersionAt(r,s){
 const {d,dp}=thinDispersion(s,6,r.theta,r.K),m=thinTransport(s,6,r.K),betatronSigma=Math.sqrt(r.eps*(r.beta*m[0]**2+m[1]**2/r.beta));
 return {s,d,dp,x:d*r.delta,sigma:Math.hypot(betatronSigma,d*r.spread),betatronSigma,matrix:m};
}
export function dispersionState(r,time=0){
 const q=dispersionAt(r,Math.max(0,Math.min(24,Number.isFinite(time)?time:0))/2),m=q.matrix;
 return {...q,particles:r.cohort.map(([x,xp,offset])=>{const delta=r.delta+offset;return {delta,x:m[0]*x+m[1]*xp+q.d*delta,xp:m[2]*x+m[3]*xp+q.dp*delta};})};
}
