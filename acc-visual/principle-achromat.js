export const achromatControls=[{key:'strength',label:'中央四极铁积分强度 K',min:0,max:1.5,step:.025,value:1,unit:'m⁻¹'},{key:'delta',label:'代表粒子的 |δ|',min:.1,max:1,step:.05,value:1,unit:'%'}];
export const normalizedControls=(controls,input={})=>Object.fromEntries(controls.map(c=>{const raw=input?.[c.key],n=raw==null||raw===''?NaN:Number(raw);return[c.key,Math.max(c.min,Math.min(c.max,Number.isFinite(n)?n:c.value))];}));
// Two thin equal bends at 0 and 2ℓ, with a thin quad K at ℓ.
// Values at an element are immediately AFTER its kick; D itself is continuous.
export function thinDispersion(s,ell,theta,K){
 if(s<0)return {d:0,dp:0};
 if(s<ell)return {d:s*theta,dp:theta};
 const center=ell*theta,slope=theta-K*center;
 if(s<2*ell)return {d:center+(s-ell)*slope,dp:slope};
 const end=center+ell*slope,dp=slope+theta;return {d:end+(s-2*ell)*dp,dp};
}
export function thinTransport(s,ell,K){
 if(s<ell)return [1,s,0,1];
 const z=s-ell;return [1-z*K,ell+z*(1-K*ell),-K,1-K*ell];
}
export function computeAchromat(input={}){
 const params=normalizedControls(achromatControls,input),r={params,ell:2,theta:.08,delta:params.delta/100};
 r.path=Array.from({length:241},(_,i)=>achromatAt(r,-1+i/240*6));
 r.exit=achromatAt(r,4);r.closed=Math.abs(r.exit.d)<1e-12&&Math.abs(r.exit.dp)<1e-12;
 r.metrics=[{label:'出口色散 D',value:r.exit.d,unit:'m'},{label:'出口色散斜率 D′',value:r.exit.dp,unit:''},{label:'出口 ±δ 位置间距',value:2*Math.abs(r.exit.d)*r.delta*1000,unit:'mm'},{label:'出口 ±δ 角度间距',value:2*Math.abs(r.exit.dp)*r.delta*1000,unit:'mrad'}];
 return r;
}
export function achromatAt(r,s){const q=thinDispersion(s,r.ell,r.theta,r.params.strength);return {s,...q,particles:[-1,0,1].map(sign=>({delta:sign*r.delta,x:q.d*sign*r.delta,xp:q.dp*sign*r.delta}))};}
export const achromatState=(r,time)=>achromatAt(r,-1+Math.max(0,Math.min(24,Number.isFinite(time)?time:0))/4);
