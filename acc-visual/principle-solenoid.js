// Paraxial hard-edge electron solenoid. x,y,s are right-handed; B>0 along +s.
// k=|e|B/(2p), so electrons rotate x toward +y for positive field.
export const SOLENOID=Object.freeze({restMeV:.51099895,entranceM:.08,exitM:.2,lengthM:.12,totalM:.4,majorM:.0015,minorM:.0007});
export const solenoidControls=[
 {key:'fieldMT',label:'轴向磁场 Bₛ',min:-60,max:60,step:2,value:60,unit:'mT'},
 {key:'kineticMeV',label:'电子动能',min:.5,max:2,step:.05,value:1,unit:'MeV'}
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function computeSolenoid(input={}){
 const params=Object.fromEntries(solenoidControls.map(c=>{const raw=input?.[c.key],n=raw==null||raw===''||typeof raw==='boolean'?NaN:Number(raw);return[c.key,Number.isFinite(n)?clamp(n,c.min,c.max):c.value];}));
 const momentumMeV=Math.sqrt(params.kineticMeV*(params.kineticMeV+2*SOLENOID.restMeV)),rigidityTm=momentumMeV/299.792458,k=params.fieldMT*.001/(2*rigidityTm),rotationRad=k*SOLENOID.lengthM;
 const r={params,momentumMeV,rigidityTm,k,rotationRad,focusM:null},ak=Math.abs(k);
 if(ak>1e-12){const firstInField=Math.PI/(2*ak);r.focusM=firstInField<=SOLENOID.lengthM?SOLENOID.entranceM+firstInField:SOLENOID.exitM+Math.cos(rotationRad)/(k*Math.sin(rotationRad));}
 r.envelope=Array.from({length:401},(_,i)=>solenoidAt(r,i*.001));
 r.metrics=[{label:'穿过全磁场的旋转 θL',value:rotationRad*180/Math.PI,unit:'°'},{label:'旋转系中的聚焦强度 k²',value:k*k,unit:'m⁻²'},{label:'末端椭圆长半轴 a',value:r.envelope.at(-1).majorM*1000,unit:'mm'},{label:'磁刚度 Bρ',value:rigidityTm*1000,unit:'mT·m'}];return r;
}
export function solenoidAt(r,distance){
 const sM=clamp(Number.isFinite(distance)?distance:0,0,SOLENOID.totalM),ell=clamp(sM-SOLENOID.entranceM,0,SOLENOID.lengthM),angle=r.k*ell;
 const factor=Math.cos(angle)-Math.max(0,sM-SOLENOID.exitM)*r.k*Math.sin(angle);
 const motion=r.k===0||sM<=SOLENOID.entranceM?'平行漂移':Math.abs(factor)<1e-9?'理想焦点':factor<0?'过焦后展开，标记倒像':sM<SOLENOID.exitM?'旋转并收束':'离场后继续会聚';
 return {sM,angle,factor,motion,majorM:Math.abs(factor)*SOLENOID.majorM,minorM:Math.abs(factor)*SOLENOID.minorM,region:sM<SOLENOID.entranceM?'入口漂移':sM<SOLENOID.exitM?'磁场内部':'出口漂移'};
}
export function solenoidSnapshot(r,time){return solenoidAt(r,clamp(Number.isFinite(time)?time:0,0,24)/24*SOLENOID.totalM);}
export function solenoidTransport(r,distance,initial){
 const s=clamp(Number.isFinite(distance)?distance:0,0,SOLENOID.totalM),[x0,xp0,y0,yp0]=initial;
 if(s<=SOLENOID.entranceM||r.k===0)return [x0+s*xp0,xp0,y0+s*yp0,yp0];
 const x=x0+SOLENOID.entranceM*xp0,y=y0+SOLENOID.entranceM*yp0,ell=Math.min(s-SOLENOID.entranceM,SOLENOID.lengthM),theta=r.k*ell,C=Math.cos(theta),S=Math.sin(theta),T=S/r.k;
 let u=C*x+T*xp0,v=C*y+T*yp0,up=-r.k*S*x+C*xp0,vp=-r.k*S*y+C*yp0;
 // In the field w'=exp(i theta)(u'+i*k*u); the exit edge removes i*k*w.
 if(s<SOLENOID.exitM){const a=up-r.k*v;vp+=r.k*u;up=a;}
 else{const d=s-SOLENOID.exitM;u+=d*up;v+=d*vp;}
 return [C*u-S*v,C*up-S*vp,S*u+C*v,S*up+C*vp];
}
export function solenoidSamples(){
 return Array.from({length:72},(_,i)=>{const shell=Math.floor(i/12),angle=(i%12+shell*.37)*Math.PI/6,r=Math.sqrt((shell+.5)/6);return[SOLENOID.majorM*r*Math.cos(angle),SOLENOID.minorM*r*Math.sin(angle)];});
}
