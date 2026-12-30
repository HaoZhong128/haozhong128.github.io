import {cavityEnvelope} from './principle-cavity-state.js';
import {advanceTime,DEFAULT_PLAYBACK_SPEED} from './state.js';
import {RF_MOTION,INJECTION_MOTION,injectionArrival,undulatorMotion} from './principle-motion.js';
import {bunchSnapshot,bunchMinimum} from './principle-bunch-state.js';
import {feedbackDisplayState} from './principle-diagnostic-state.js';
import {transverseState} from './principle-transverse-state.js';

// Display seconds are the builders' 0–24 seek clock, not a physical flight time.
// Keep geometry-derived markers aligned with principle-models-*.js.
const DURATION=24;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const clock=t=>clamp(Number.isFinite(t)?t:0,0,DURATION);
const marker=(id,label,time)=>({id,label,time});
const sample=(a,t)=>a[Math.round(clock(t)/DURATION*(a.length-1))];
const signed=(n,d=2)=>`${n<0?'−':'+'}${Math.abs(n).toFixed(d)}`;
const at=(r,t)=>sample(r.path||r.envelope||r.orbit,t);
const metadata=(value,...args)=>typeof value==='function'?value(...args):value;
function extremumTime(values,key,max=false){
 let index=0;
 values.forEach((p,i)=>{if(max?p[key]>values[index][key]:p[key]<values[index][key])index=i;});
 return index/(values.length-1)*DURATION;
}
function knownEvents(id,r){
 switch(id){
  case 'rf': return [marker('enter','进入射频腔',r.arrivalTime-RF_MOTION.halfLength/RF_MOTION.speed),marker('cross','穿越射频间隙',r.arrivalTime),marker('exit','离开射频腔',r.arrivalTime+RF_MOTION.halfLength/RF_MOTION.speed)];
  case 'injection': {
   const arrival=injectionArrival(r),m=INJECTION_MOTION;
   return [marker('arrival','束包到达踢轨器入口',arrival-m.halfLength/m.speed),marker('pulse',r.params.amplitudeMrad===0?'脉冲关闭参考时刻':'踢轨脉冲达到峰值',12),marker('kick',r.params.amplitudeMrad===0?'束包经过踢轨器中心':'束包获得踢角',arrival),marker('target','束包到达目标桶截面',arrival+m.target/m.speed)];
  }
  case 'bunching': {
   const minimum=bunchMinimum(r),focus=minimum.fraction>1e-8?minimum.time:null;
   return [marker('enter','进入调制腔',2.8),marker('cavity','穿越调制腔中心',4),marker('drift','离开调制腔',5.2),focus===null?marker('midpoint','漂移中点',12):marker('compression','漂移中最短束长',focus),marker('exit','到达漂移出口',20)];
  }
  case 'cavity': return [marker('power','开启入射波',0),marker('tau','充场经过一个 τ',r.timeConstantUs*24/40),marker('enter','探针进入腔内场',8.64),marker('cross','探针穿越腔中心',12),marker('exit','探针离开腔内场',15.36),marker('filled','充场经过三个 τ',r.timeConstantUs*3*24/40)];
  case 'quadrupole': return [marker('enter','进入四极场',24/(r.params.length+4)),marker('exit','离开四极场',24*(1+r.params.length)/(r.params.length+4)),marker('screen','到达下游观察面',24)];
  case 'magnet': return [marker('enter','进入二极场',0),marker('half','弯转至一半弧长',12),marker('exit','离开二极场',24)];
  case 'fodo': return [marker('f','从 F 铁后出发',0),marker('d','经过首个 D 铁',12/r.params.cells),marker('cell','完成首个 FODO 周期',24/r.params.cells),marker('exit','到达磁格末端',24)];
  case 'emittance': return [marker('start','入口诊断',0),marker('waist','通道内最小束斑',clamp(r.params.alpha/r.gamma,0,10)*2.4),marker('exit','出口诊断',24)];
  case 'matching': return [marker('start','入口包络',0),marker('minimum','最小包络截面',extremumTime(r.envelope,'sigma')),marker('maximum','最大包络截面',extremumTime(r.envelope,'sigma',true)),marker('exit','通道出口',24)];
  case 'dispersion': return [marker('start','零色散入口',0),marker('midpoint','中点最大色散',12),marker('exit','零色散出口',24)];
  case 'orbit': return [marker('error','经过误差踢位置',0),...r.correctorPositions.map((s,i)=>marker(`corrector-${i+1}`,`经过校正铁 C${i+1}`,24*s/r.circumference)),marker('turn','完成一圈',24)];
  case 'rf-bucket': {
   const a=r.trajectory,index=a.findIndex((p,i)=>i>0&&a[i-1].p!==0&&Math.sign(p.p)!==Math.sign(a[i-1].p));
   return [marker('start','初始纵向状态',0),...(r.stationary?[marker('turning','同步平衡态',12)]:index>0?[marker('turning','能差过零 / 相位转折',24*index/(a.length-1))]:[marker('midpoint','中段滑相状态',12)]),marker('end','末段纵向状态',24)];
  }
  case 'wakefield': return [marker('enter','束首进入结构',24*(4-2.5)/12.5),marker('center','束首经过结构中心',24*4/12.5),marker('exit','束首离开结构',24*(4+2.5)/12.5),marker('tail-exit','束尾离开结构',24*(4+2.5+r.slices.at(-1).sMm*.18)/12.5)];
  case 'bpm': return [marker('enter','束团进入测量腔',3*(4-1.75)),marker('peak','束团经过电极中心',12),marker('exit','束团离开测量腔',3*(4+1.75))];
  case 'feedback': return [marker('start',r.params.disturbance===0?'初始轨道':'扰动前',0),marker('disturbance',r.params.disturbance===0?'零扰动参考时刻':'阶跃扰动出现',1.6),marker('correction',r.params.gain===0?'开环参考时刻':r.params.disturbance===0?'校正量保持零':'首个校正响应',1.6+.2*(r.params.delay+1)),marker('late','后半段采样',12),marker('end','末次采样',24)];
  case 'radiation-damping': return [marker('start','初始发射度',0),...(r.params.damping>0?[marker('decay',r.stationary?'平衡态参考时刻':'初值与平衡差缩小至 1/e',1/(2*r.params.damping))]:[]),marker('end','末时刻分布',24)];
  case 'undulator': {const {length,period}=undulatorMotion(r,0),start=(6-length/2)*2;return [marker('enter','进入波荡器',start),marker('period','完成首个磁周期',start+period*2),marker('middle','经过第六周期',12),marker('exit','离开波荡器',start+length*2)];}
  case 'vacuum': return [marker('start','参考电子位于入口',0),marker('center','参考电子经过压力最高处',12),marker('exit','参考电子完成整段并返回入口',24)];
  default:return [];
 }
}

export function getPrincipleEvents(entry,result){
 const supplied=metadata(entry.events,result)??metadata(result.events,result);
 const events=supplied??knownEvents(entry.id,result);
 return events.filter(e=>Number.isFinite(e.time)&&e.time>=0&&e.time<=DURATION).map(e=>({id:e.id,label:e.label,time:e.time})).sort((a,b)=>a.time-b.time);
}

// Each returned set includes every compute-normalized parameter, including fixed
// parameters. Callers can apply it directly or pass it through cleanParams.
const presets={
 rf:[['acceleration','加速',{phaseDeg:180}],['zero','零交换',{phaseDeg:90}],['deceleration','减速',{phaseDeg:0}]],
 matching:[['matched','匹配',{ratio:1,alpha:0}],['slight','轻度失配',{ratio:1.2,alpha:.2}],['large','明显失配',{ratio:2,alpha:1.5}]],
 injection:[['correct','正确到达',{timingNs:0,amplitudeMrad:1,widthNs:.6}],['early','提前到达',{timingNs:-.8,amplitudeMrad:1,widthNs:.6}],['late','延后到达',{timingNs:.8,amplitudeMrad:1,widthNs:.6}]],
 cavity:[['resonance','共振',{detuneKHz:0,loadedQ:5000}],['slight','轻度失谐',{detuneKHz:20,loadedQ:5000}],['large','明显失谐',{detuneKHz:100,loadedQ:5000}]],
 bunching:[['off','关闭调制',{voltageKeV:0,driftM:.65,phaseDeg:0}],['compress','漂移压缩',{voltageKeV:20,driftM:.65,phaseDeg:0}],['over','越过压缩点',{voltageKeV:30,driftM:1,phaseDeg:0}]],
 magnet:[['small','较小弯转',{energy:1,field:.4,length:1.8}],['large','较大弯转',{energy:1,field:1.2,length:1.8}]],
 quadrupole:[['positive','x 聚焦',{gradient:20}],['zero','零梯度',{gradient:0}],['negative','y 聚焦',{gradient:-20}]],
 fodo:[['stable','稳定输运',{focalLength:2,drift:1,cells:6}],['boundary','稳定区边界',{focalLength:1,drift:2,cells:6}],['unstable','不稳定输运',{focalLength:.6,drift:2,cells:6}]],
 emittance:[['waist','入口束腰',{emittance:.5,beta:5,alpha:0}],['converging','下游束腰',{emittance:.5,beta:5,alpha:1}],['large','较大发射度',{emittance:1,beta:5,alpha:1}]],
 dispersion:[['center','居中束流',{delta:0,dispersion:.4,spread:.03}],['offset','动量偏差',{delta:.25,dispersion:.4,spread:.03}],['spread','较大动量展宽',{delta:0,dispersion:.4,spread:.12}]],
 orbit:[['open','关闭校正',{correction:0}],['partial','部分校正',{correction:.5}],['full','完整校正',{correction:1}]],
 'rf-bucket':[['trapped','桶内振荡',{voltageMV:1,phaseDeg:50,momentum:.2}],['outside','越桶滑相',{voltageMV:1,phaseDeg:150,momentum:1.5}]],
 wakefield:[['zero','零电荷极限',{chargeNC:0}],['low','较低电荷',{chargeNC:1}],['high','较高电荷',{chargeNC:3}]],
 undulator:[['zero','零场极限',{field:0}],['weak','较弱磁场',{field:.4}],['strong','较强磁场',{field:1.2}]],
 'radiation-damping':[['damping','纯阻尼',{damping:.25,excitation:0,initial:6}],['balance','阻尼与激发',{damping:.25,excitation:.4,initial:6}],['diffusion','纯扩散',{damping:0,excitation:.4,initial:6}]],
 bpm:[['center','居中无噪声',{x:0,y:0,noise:0}],['offset','偏心无噪声',{x:3,y:-2,noise:0}],['noisy','偏心含噪声',{x:3,y:-2,noise:3}]],
 vacuum:[['baseline','基准真空',{gasLoad:2,conductance:100,pumpSpeed:300}],['flow','流导受限',{gasLoad:2,conductance:10,pumpSpeed:300}],['pump','增加抽速',{gasLoad:2,conductance:100,pumpSpeed:1000}]],
 feedback:[['open','开环',{gain:0,delay:1,disturbance:1}],['stable','稳定反馈',{gain:.45,delay:1,disturbance:1}],['unstable','延迟下的过高增益',{gain:1.5,delay:2,disturbance:1}]],
};
export function getPrinciplePresets(entry){
 const values=metadata(entry.presets)??(presets[entry.id]||[]).map(([id,label,params])=>({id,label,params}));
 return values.map(p=>({id:p.id,label:p.label,params:{...entry.compute({...p.params}).params}}));
}

export function getPrincipleMoment(entry,r,time){
 const t=clock(time),custom=metadata(entry.moment,r,t)??metadata(r.moment,t);
 if(custom!=null)return String(custom);
 const prefix=`t=${t.toFixed(2)} s · `;
 let text;
 switch(entry.id){
  case 'rf': {
   const x=(t-r.arrivalTime)*.68,f=clamp((x+.28)/.56,0,1),voltage=2*Math.cos(Math.PI/3*(t-12));
   text=`${x< -1.2?'尚未进入射频腔':x>1.2?'已离开射频腔':Math.abs(x)<=.28?'正在穿越射频间隙':'位于腔内、间隙外'}；此刻间隙电压 ${signed(voltage)} MV，电子动能 ${(3+f*r.deltaEnergyMeV).toFixed(2)} MeV；到达相位 ${r.params.phaseDeg}°。`;break;
  }
  case 'injection': {
   const arrival=12+.7*r.params.timingNs,x=(t-arrival)*.58,pulse=r.params.amplitudeMrad*Math.exp(-.5*((t-12)/.7/r.params.widthNs)**2);
   text=`${x<-.55?'束包正在接近踢轨器':x<0?'束包进入踢轨器':x<4.8?(r.params.amplitudeMrad===0?'束包未受踢轨，向目标截面运动':'束包已获得踢角、向目标空桶运动'):'束包到达目标桶截面'}；当前脉冲 ${pulse.toFixed(2)} mrad，到达时踢角 ${r.centralKickMrad.toFixed(2)} mrad，残余 ${signed(r.residualMrad)} mrad；目标时间偏差 ${signed(r.params.timingNs)} ns。`;break;
  }
  case 'bunching': {
   const {fraction,rmsPs:width,center}=bunchSnapshot(r,t);
   text=`${center< -4.6?'束团接近调制腔':center<=-3.4?'束团通过能量调制腔':fraction<1?'束团在漂移段运动':'束团已到达漂移出口'}；已漂移 ${(fraction*r.params.driftM).toFixed(3)} / ${r.params.driftM.toFixed(3)} m，此截面 σt=${width.toFixed(2)} ps，入口 ${r.rmsInPs.toFixed(2)} ps。`;break;
  }
  case 'cavity': {
   const s=cavityEnvelope(r,t),x=s.probeX;
   text=`充场时间 ${s.timeUs.toFixed(2)} μs（${s.u.toFixed(2)} τ）；场幅 ${s.field.toFixed(3)}，场相位 ${(Math.atan2(s.im,s.re)*180/Math.PI).toFixed(1)}°，反射 ${s.reflectedKW.toFixed(2)} kW；探针${Math.abs(x)<1.4?'位于腔内场中':'位于腔内场之外'}。`;break;
  }
  case 'magnet': {const p=at(r,t);text=`参考电子已走过 ${(p.s).toFixed(3)} / ${r.params.length.toFixed(3)} m 弧长，转向 ${(r.angle*t/24*1000).toFixed(2)} mrad；磁力改变方向，动能保持 ${r.params.energy.toFixed(2)} GeV。`;break;}
  case 'quadrupole': {const p=at(r,t);text=`参考电子 s=${p.s.toFixed(3)} m，${p.s<0?'尚未进入四极场':p.s<=r.params.length?'正在通过四极场':'已进入下游漂移'}；x=${(p.x*1000).toFixed(3)} mm，y=${(p.y*1000).toFixed(3)} mm；${r.k>0?'x 聚焦、y 散焦':r.k<0?'x 散焦、y 聚焦':'零梯度，两平面漂移'}。`;break;}
  case 'fodo': {const p=at(r,t);text=`参考电子 s=${p.s.toFixed(3)} m，经过 ${(p.s/(2*r.params.drift)).toFixed(2)} 个周期；x=${(p.x*1000).toFixed(3)} mm，y=${(p.y*1000).toFixed(3)} mm；${r.stable?'两平面稳定振荡':'位于不稳定区或边界'}。`;break;}
  case 'emittance': {const p=transverseState(r,'emittance',t);text=`诊断截面 s=${p.s.toFixed(3)} m，σx=${(p.sigma*1e6).toFixed(2)} μm；线性漂移后的相空间形状随位置变化，发射度保持 ${r.params.emittance.toFixed(2)} nm·rad。`;break;}
  case 'matching': {const p=transverseState(r,'matching',t);text=`参考截面 s=${p.s.toFixed(2)} m，σx=${(p.sigma*1e6).toFixed(2)} μm，是匹配束斑的 ${(p.sigma/r.matchedSigma).toFixed(3)} 倍；Bmag=${r.mismatch.toFixed(3)}。`;break;}
  case 'dispersion': {const p=at(r,t);text=`参考电子 s=${p.s.toFixed(2)} m，此处 D=${p.d.toFixed(3)} m；束流质心 ${(p.x*1000).toFixed(3)} mm，σx=${(p.sigma*1000).toFixed(3)} mm；不同动量组${p.d<1e-8?'在零色散处重合':'按动量差分开'}。`;break;}
  case 'orbit': {const p=at(r,t);text=`参考电子位于环上 s=${p.s.toFixed(2)} / ${r.circumference} m；该处闭轨偏移由 ${(p.before*1000).toFixed(3)} mm 校正至 ${(p.after*1000).toFixed(3)} mm，已施加 ${(r.params.correction*100).toFixed(0)}% 校正。`;break;}
  case 'rf-bucket': {const p=sample(r.trajectory,t);text=`当前归一化相位 ${(p.phase*180/Math.PI).toFixed(1)}°，能差 p=${signed(p.p,3)}，恢复项 −a sinφ=${signed(-r.a*Math.sin(p.phase),3)}；${r.stationary?'位于同步平衡点，相位与能差保持不变':r.trapped?'轨道被限制在射频桶内':'轨道处于分界或越桶滑相状态'}。`;break;}
  case 'wakefield': {
   const head=-4+t/24*12.5,progress=clamp((head+2.5)/5,0,1),tail=r.slices.at(-1),tailProgress=clamp((head-tail.sMm*.18+2.5)/5,0,1);
   text=`束首${head< -2.5?'尚未进入结构':head<=2.5?'正在通过结构':'已离开结构'}，穿越进度 ${(progress*100).toFixed(0)}%；束尾进度 ${(tailProgress*100).toFixed(0)}%，此刻束尾累积 ΔK=${signed(tail.energyKeV*tailProgress)} keV；尾场只作用于束首后方。`;break;
  }
  case 'bpm': {const x=-4+t/3,envelope=Math.exp(-.5*((t/2-6)/.8)**2);text=`束团中心位于电极中心${x<0?'上游':'下游'} ${Math.abs(x).toFixed(2)} 个示意单位；局部信号时间 ${(t/2).toFixed(2)} ns，右电极即时幅度 ${(r.signals[0].amplitude*envelope).toFixed(3)} a.u.，位置读数 (${r.measured.x.toFixed(3)}, ${r.measured.y.toFixed(3)}) mm。`;break;}
  case 'feedback': {const s=feedbackDisplayState(r,t),value=n=>Math.abs(n)<1e4?n.toFixed(3):n.toExponential(2);text=`第 ${s.index} 次采样：当前位移 ${value(s.current.closed)} mm；${s.measurementAvailable?`采用第 ${s.measurementIndex} 次读数（${s.age.toFixed(1)} s 前）`:'采用初始零历史'} ${value(s.measurement)} mm，算得增量 ${value(s.increment)} mm；当前已用校正 ${value(s.current.correction)} mm，下一步 u${s.nextIndex}=${value(s.nextCorrection)} mm。`;break;}
  case 'radiation-damping': {const p=r.params,e=p.damping===0?p.initial+p.excitation*t:p.initial*Math.exp(-2*p.damping*t)+p.excitation/(2*p.damping)*(-Math.expm1(-2*p.damping*t));text=`此刻 ε=${e.toFixed(3)} nm·rad；相对初值变化 ${(e-p.initial).toFixed(3)} nm·rad，${r.stationary?(p.damping===0?'阻尼与扩散均关闭，保持初值':'初值即平衡值，发射度保持不变'):r.equilibrium===null?'无有限阻尼平衡':`平衡值 ${r.equilibrium.toFixed(3)} nm·rad`}。`;break;}
  case 'undulator': {const {length,period,x}=undulatorMotion(r,t),periods=clamp((x+length/2)/period,0,r.periods);text=`参考电子${x< -length/2?'尚未进入波荡器':x>length/2?'已离开波荡器':'正在通过波荡器'}，已通过 ${periods.toFixed(2)} / 12 个磁周期；横向摆动幅度 ${r.amplitudeUm.toFixed(3)} μm，${r.params.field===0?'零磁场不产生波荡辐射':`轴上基频 ${r.photonKeV.toFixed(3)} keV`}。`;break;}
  case 'vacuum': {const z=(t/24%1)*10,u=z/10,p=r.pumpPressure+r.totalLoad/(2*r.conductanceSI)*u*(1-u);text=`参考电子到达 z=${z.toFixed(2)} / 10 m${t===24?'，已完成整段并返回入口':''}，该处稳态压力 ${p.toExponential(3)} Pa；电子前进时压力分布保持稳态，两端每泵排气 ${r.pumpFlow.toExponential(2)} Pa·m³/s。`;break;}
  default: {
   const events=getPrincipleEvents(entry,r),current=events.filter(e=>e.time<=t).at(-1),next=events.find(e=>e.time>t);
   text=`${current?`已到达「${current.label}」`:'正在接近首个观察事件'}${next?`；距「${next.label}」还有 ${(next.time-t).toFixed(2)} s`:'；当前观察段已完成'}。`;
  }
 }
 return prefix+text;
}

export function advancePrincipleLoop(time,dt,playing,speed=DEFAULT_PLAYBACK_SPEED,range=null){
 if(!playing)return time;
 const valid=Array.isArray(range)&&range.length===2&&range.every(Number.isFinite)&&range[0]>=0&&range[1]<=DURATION&&range[1]>range[0];
 if(!valid)return advanceTime(time,dt,true,speed)%DURATION;
 const [start,end]=range,width=end-start,base=time<start||time>end?start:time;
 const offset=advanceTime(base,dt,true,speed)-start;
 return start+((offset%width)+width)%width;
}
