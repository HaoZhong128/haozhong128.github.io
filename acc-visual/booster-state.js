// A deliberately slowed, single-bunch teaching cycle. This is not a claim about
// every HEPS operating mode. Relativistic electrons already travel near c;
// the changing angular rate below is demonstration speed, not physical speed.
export const BOOSTER_DURATION=36;
export const BOOSTER_AXIS_Y=8;
export const BOOSTER_RADIUS=48;
export const BOOSTER_TIMES=Object.freeze({septum:3,kicker:6.6,capture:8,ramp:12,fullEnergy:24,extract:28,extractionSeptum:29.2,transfer:31.2,empty:34,end:36});
const TAU=Math.PI*2,Y=BOOSTER_AXIS_Y,R=BOOSTER_RADIUS;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const point=(x,z)=>({x,y:Y,z});
const unit=(x,z)=>{const length=Math.hypot(x,z)||1;return {x:x/length,y:0,z:z/length};};
const smooth=u=>u*u*(3-2*u);
export function boosterInjectionPoint(progress){
 const t=clamp(progress)*8;
 if(t<3)return cubic3([-51,8,14],[-51,8,12.5],[-51,8.8,11.5],[-51,8.8,10],t/3);
 if(t<6.6)return cubic3([-51,8.8,10],[-51,8.8,8],[-48,8.45,4.5],[-48,8.3,3],(t-3)/3.6);
 return cubic3([-48,8.3,3],[-48,8.15,1.5],[-48,8,1],[-48,8,0],(t-6.6)/1.4);
}
export function boosterExtractionPoint(progress){
 const t=clamp(progress)*6;
 if(t<1.2)return cubic3([48,8,0],[48,8,1],[48,8.35,2],[48,8.55,3],t/1.2);
 if(t<3.2)return cubic3([48,8.55,3],[48,8.95,5],[49,9,8],[49.5,9,10],(t-1.2)/2);
 return cubic3([49.5,9,10],[50,9,12],[50.5,9,14],[51,9,16],(t-3.2)/2.8);
}
function cubic3(a,b,c,d,u){const v=1-u,p=a.map((x,i)=>v*v*v*x+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i]),t=a.map((x,i)=>3*v*v*(b[i]-x)+6*v*u*(c[i]-b[i])+3*u*u*(d[i]-c[i])),n=Math.hypot(...t)||1;return {position:{x:p[0],y:p[1],z:p[2]},tangent:{x:t[0]/n,y:t[1]/n,z:t[2]/n}};}
export function boosterRingPoint(angle){return {position:point(R*Math.cos(angle),R*Math.sin(angle)),tangent:unit(-Math.sin(angle),Math.cos(angle))};}

const LOW_OMEGA=.45;
// 4.5 revolutions put the bunch at the opposite straight's extraction kicker.
const HIGH_OMEGA=(9*Math.PI-4.5)/10;
function orbit(t){
 const elapsed=clamp(t,8,28)-8;
 if(elapsed<=4)return {angle:Math.PI+LOW_OMEGA*elapsed,omega:LOW_OMEGA};
 const ramp=clamp((elapsed-4)/12),delta=HIGH_OMEGA-LOW_OMEGA;
 // Integral of smoothstep, so changing the display rate cannot jump the phase.
 const angle=Math.PI+LOW_OMEGA*4+LOW_OMEGA*12*ramp+delta*12*(ramp**3-.5*ramp**4)+Math.max(0,elapsed-16)*HIGH_OMEGA;
 return {angle,omega:LOW_OMEGA+delta*smooth(ramp)};
}
const pulse=(t,start,end)=>t<=start||t>=end?0:Math.sin(Math.PI*(t-start)/(end-start))**2;
const phases=[
 [3,'injection-approach','单束团沿注入线前进'],[6.6,'injection-septum','隔板磁铁分开两条轨迹'],[8,'injection-kick','注入踢轨器短脉冲并轨'],
 [12,'capture','捕获后沿闭合轨道循环'],[24,'accelerating','射频升能 · 磁场同步增强'],[28,'full-energy','满能量等待引出时刻'],
 [29.2,'extraction-kick','引出踢轨器短脉冲离轨'],[31.2,'extraction-septum','隔板磁铁导向引出线'],[34,'transfer','同一束团离开增强器'],[Infinity,'empty','环内已空 · 本轮结束']
];

export function boosterFrame(seconds){
 const t=clamp(Number.isFinite(seconds)?seconds:seconds===Infinity?36:0,0,36);
 const step=Math.min(2,Math.floor(t/12)),progress=clamp((t-step*12)/12);
 const acceleration=smooth(clamp((t-12)/12)),energy=.5+5.5*acceleration;
 const {angle,omega}=orbit(t),onRing=t>=8&&t<28,visible=t<34;
 const location=t<8?boosterInjectionPoint(t/8):t<28?boosterRingPoint(angle):boosterExtractionPoint((t-28)/6);
 const [,phaseKey,phaseLabel]=phases.find(([end])=>t<end);
 const kickerPulses={injection:pulse(t,6.3,8.15),extraction:pulse(t,27.9,29.2)};
 return {
  seconds:t,elapsed:t,step,progress,cycleProgress:t/36,phaseKey,phaseLabel,phase:phaseLabel,
  bunchId:'booster-bunch-1',bunchCount:visible?1:0,visible,onRing,ringOccupancy:onRing?1:0,
  position:location.position,tangent:location.tangent,energy,energyGeV:energy,fieldRatio:energy/.5,fieldRamp:acceleration,
  visualSpeed:omega/LOW_OMEGA,visualSpeedLabel:'演示速度',angularVelocity:omega,unwrappedAngle:angle,lapPhase:((angle-Math.PI)/TAU%1+1)%1,laps:(angle-Math.PI)/TAU,
  kickerPulses,injectionKicker:kickerPulses.injection,extractionKicker:kickerPulses.extraction,
  septumActive:{injection:t>=3&&t<6.6,extraction:t>=29.2&&t<31.2}
 };
}
