export const radiationExcitationControls=[
 {key:'dispersion',label:'局部水平色散 D',min:0,max:1,step:.025,value:.4,unit:'m'},
 {key:'slope',label:'局部色散斜率 D′',min:-.25,max:.25,step:.005,value:.15,unit:''},
 {key:'photon',label:'发射光子能量 u',min:0,max:60,step:1,value:40,unit:'keV'},
];
export function computeRadiationExcitation(input={}){
 const params=Object.fromEntries(radiationExcitationControls.map(c=>{const v=input?.[c.key];return[c.key,Number.isFinite(v)?Math.max(c.min,Math.min(c.max,v)):c.value];}));
 const beta=8,alpha=.6,gamma=(1+alpha*alpha)/beta,energyKeV=6e6,delta=-params.photon/energyKeV,D=params.dispersion,Dp=params.slope;
 const H=D*D/beta+beta*(Dp+alpha*D/beta)**2,actionNm=H*delta*delta*1e9;
 return{params,beta,alpha,gamma,energyKeV,delta,H,actionNm,metrics:[
  {label:'色散不变量 H',value:H.toFixed(4),unit:'m'},
  {label:'发光后的动量偏差 δ',value:(delta*1e6).toFixed(3),unit:'ppm'},
  {label:'本次激发的 2J',value:actionNm.toFixed(5),unit:'nm·rad'},
 ]};
}
export function radiationExcitationState(r,time=0){
 const t=Math.max(0,Math.min(24,Number.isFinite(time)?time:0)),emitted=t>=6&&r.params.photon>0,delta=emitted?r.delta:0;
 const reference=[r.params.dispersion*delta,r.params.slope*delta].map(v=>v||0),betatron=reference.map(v=>-v||0);
 const normalized=[betatron[0]/Math.sqrt(r.beta), (r.alpha*betatron[0]+r.beta*betatron[1])/Math.sqrt(r.beta)].map(v=>v*Math.sqrt(1e9));
 return{time:t,emitted,physical:[0,0],reference,betatron,normalized,actionNm:emitted?r.actionNm:0,delta};
}
