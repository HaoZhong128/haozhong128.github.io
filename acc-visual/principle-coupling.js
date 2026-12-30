import {matMul,applyMatrix,transportCov,particlesFor,determinant} from './principle-transverse-state.js';
export const couplingControls=[{key:'strength',label:'积分归一化梯度 K',min:0,max:.6,step:.02,value:.3,unit:'m⁻¹'},{key:'roll',label:'四极铁转角 θ',min:-45,max:45,step:1,value:45,unit:'°'}];
const drift=s=>[1,s,0,0,0,1,0,0,0,0,1,s,0,0,0,1];
export function computeCoupling(input={}){
 const params=Object.fromEntries(couplingControls.map(c=>{const v=input?.[c.key];return [c.key,Math.max(c.min,Math.min(c.max,v!==null&&v!==''&&Number.isFinite(Number(v))?Number(v):c.value))];}));
 const {strength:K,roll}=params,theta=roll*Math.PI/180,normal=K*Math.cos(2*theta),skew=K*Math.sin(2*theta);
 const epsX=1e-9,epsY=.1e-9,beta=5,covariance=[epsX*beta,0,0,0,0,epsX/beta,0,0,0,0,epsY*beta,0,0,0,0,epsY/beta];
 const kick=[1,0,0,0,-normal,1,-skew,0,0,0,1,0,-skew,0,normal,1];
 const result={params,epsX,epsY,beta,covariance,kick,normal,skew};
 const out=couplingState(result,24);
 result.metrics=[{label:'出口投影 εₓ',value:out.emittanceX*1e9,unit:'nm·rad'},{label:'出口投影 εᵧ',value:out.emittanceY*1e9,unit:'nm·rad'},{label:'四维相空间体积 √detΣ',value:out.volume4D*1e18,unit:'(nm·rad)²'},{label:'斜四极强度 Ksin2θ',value:skew,unit:'m⁻¹'}];
 return result;
}
export function couplingState(r,time=0){
 const u=Math.max(0,Math.min(24,Number.isFinite(time)?time:0))/24,s=-1+5*u,afterLens=s>=-1e-14;
 const matrix=afterLens?matMul(drift(Math.max(0,s)),r.kick):drift(s),covariance=transportCov(r.covariance,matrix),c=covariance;
 return {s,afterLens,matrix,covariance,particles:particlesFor(r).map(p=>applyMatrix(matrix,p)),emittanceX:Math.sqrt(Math.max(0,c[0]*c[5]-c[1]*c[4])),emittanceY:Math.sqrt(Math.max(0,c[10]*c[15]-c[11]*c[14])),volume4D:Math.sqrt(Math.max(0,determinant(c)))};
}
