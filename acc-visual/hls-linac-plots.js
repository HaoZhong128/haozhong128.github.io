import {chart,line,dot,label,navy,teal,orange,blue,grey,violet} from './facility-chart.js';
import {clamp,lerp,TAU} from './hls-time.js';
import {linacHardware as H,linacEnergy,velocity,phaseGain,packetTime,packetKinetic,phaseField,gunWidth,beamEnvelope} from './hls-linac.js';
const each=(n,fn)=>Array.from({length:n},(_,j)=>fn(j/(n-1),j)).join('');
export function linacPlot(id,s,lang='en'){
 if(!s)return null;
 const l=(en,zh)=>lang==='zh'?zh:en;
 const metre=l('Position along the linac / m','直线轴向位置 / m'),example=l('Illustrative settings','示意工况');
 const card=(a,body,title,description,note=example)=>({title,description,note,svg:'<g class="hls-axes">'+a.svg+'</g>'+body});
 const peak=(a,x,c)=>line([[a.X(x),39],[a.X(x),193]],c,1.6,'5 4');
 if(id==='hotCathode'){
  const a=chart([0,.25,.5,.75,1],[0,.5,1,1.5,2],l('Time from gate opening / ns','开门后时间 / ns'),l('Released charge / nC','已发射电荷量 / nC'));
  return card(a,a.curve(x=>2*x,blue)+a.cursor(s.emitted,s.charge),l('Charge in one pulse','一发脉冲的电荷量'),l('For a flat 2 A example the accumulated charge rises by 2 nC in a nanosecond. The gun can repeat once per second.','以平顶 2 安脉冲为例，1 纳秒内累积发射 2 纳库。电子枪脉冲重复频率为 1 赫兹。'));
 }
 if(id==='dcGap'){
  const a=chart([0,25,50,75,100],[0,.2,.4,.6],l('Potential rise / kV','电势升高 / kV'),l('Speed / c','速率 / c'));
  return card(a,a.curve(x=>velocity(.001*x),blue)+a.cursor(s.energy*1000,s.beamBeta),l('From voltage to speed','电压与电子速度'),l('An electron gains 1 keV per kilovolt. Relativistic speed follows from the kinetic energy and the electron rest energy of 511 keV.','电势每升高 1 千伏，电子动能增加 1 千电子伏。用电子约 511 千电子伏的静能可以换算相对论速度。'),l('Relativistic calculation','相对论计算'));
 }
 if(id==='gunFocus'){
  const a=chart([.25,.35,.45,.55,.7],[-16,-8,0,8,16],metre,l('Transverse extent / mm','横向范围 / mm'));
  return card(a,a.curve(x=>gunWidth(x)*1000,teal)+a.curve(x=>-gunWidth(x)*1000,teal)+peak(a,s.x,blue)+dot(a.X(s.x),a.Y(s.focusRadius*1e3),blue),l('Outer trajectories turn inward','外侧轨迹向内偏转'),l('The two curves outline the same beam. Their separation changes as the solenoid focuses the spreading electrons.','上下两条曲线围出同一束电子。螺线管约束发散时，两条线的间距逐渐减小。'),l('Illustrative envelope','示意包络'));
 }
 if(id==='prebunch'){
  const a=chart([-150,-75,0,75,150],[94,97,100,103,106],l('Arrival within one RF period / ps','单周期内相对到达时间 / ps'),l('Kinetic energy / keV','动能 / keV'));
  const K=t=>packetKinetic(s.x,t)*1000;
  return card(a,a.curve(t=>packetKinetic(H.pre,t)*1e3,grey,2)+a.curve(K,blue)+dot(a.X(-60),a.Y(K(-60)),teal)+dot(a.X(60),a.Y(K(60)),orange),l('A small speed difference','把时间差变成速度差'),l('Teal arrives 60 ps early and orange 60 ps late. The example uses a 5.5 kV effective modulation. The voltage at the gap has a different amplitude.','青绿色提前 60 皮秒，橙色晚到 60 皮秒。示例中电子受到的等效调制为 5.5 千伏，与间隙峰值电压有区别。'));
 }
 if(id==='catchUp'||id==='buncher'){
  const a=chart([-450,-300,-150,0,150,300,450],[0,.5,1],l('Arrival time / ps','相对到达时间 / ps'),l('Sampled electrons · relative density','采样电子 · 相对密度'));
  // Count all the time-shifted markers on the same clock. A smoothing kernel
  // avoids thin spikes disappearing between plot pixels at full capture.
  const peaks=Array.from({length:3},(_,i)=>Array.from({length:41},(_,j)=>(i-1)*H.period+packetTime(s.x,-60+3*j)));
  const kernel=t=>Math.exp(-.5*(t/5)**2);
  const trace=peaks.map((times,i)=>line(Array.from({length:151},(_,j)=>{
   const x=(i-1)*H.period+j-75;return [a.X(x),a.Y(times.reduce((n,t)=>n+kernel(x-t),0)/41)];
  }),blue,2)).join('');
  return card(a,trace+peaks.map(ts=>dot(a.X(ts[0]),a.Y(.036),teal,3.8)+dot(a.X(ts.at(-1)),a.Y(.036),orange,3.8)).join(''),
   id==='catchUp'?l('Three groups compress in flight','三组电子在漂移中聚集'):l('The spacing between pulses survives','相邻微脉冲仍然分开'),
   id==='catchUp'?l('The same number of tracers now occupies a shorter time interval. The unchanging scale reveals the rising density within each group.','每组采样点总数保持不变，电子却集中到更短的时间里。固定的纵轴让密度变化清晰可见。'):l('The core narrows to about 10 ps while adjacent groups stay 350 ps apart. The dots track the early and late edges.','核心时宽逐渐减小到约 10 皮秒，相邻两组仍相隔约 350 皮秒。两色圆点表示早、晚到达的边缘。'),l('Three tracked cores · smoothed density','三个采样核心 · 平滑密度'));
 }
 if(id==='klystron'){
  const a=chart([0,.25,.5,.75,1],[-1,-.5,0,.5,1],l('Waveguide path / relative distance','沿波导路径 / 相对位置'),l('Microwave field / relative amplitude','微波场 / 相对幅度'));
  const wave=u=>Math.exp(-(((u-s.progress)/.15)**2))*Math.cos(TAU*8*(u-s.progress));
  return card(a,a.curve(wave,violet,2.7,231)+a.cursor(s.progress,1,violet),l('From amplifier to coupler','从放大器到耦合器'),l('Track the pulse in its own guide. The drawing stretches the RF wavelength and slows the pulse so the direction of energy flow can be seen.','沿独立的波导追踪微波脉冲。示意图拉长波长并放慢传播过程，以便看清能量流向。'));
 }
 if(id==='wavefront'){
  const a=chart([0,4,8,12,16,20],[-1,-.5,0,.5,1],l('Position in cell lengths','位置 / 腔室长度'),l('Accelerating field / relative amplitude','加速场 / 相对幅度'));
  return card(a,a.curve(x=>phaseField(x,s.wave),blue,2.1,282)+each(21,(_,j)=>dot(a.X(j),a.Y(phaseField(j,s.wave)),violet,3.3))+a.cursor(s.wave,1,orange),l('The bunch stays near a crest','束团跟随加速波峰'),l('The orange marker rides the wave. Purple dots sample the accelerating field one cell apart. Three cell lengths span a wavelength.','橙色标记随波峰移动，紫点给出每格的加速场。三个腔室的长度约为一个波长。'),l('Travelling wave · normalized','归一化行波'));
 }
 if(id==='phaseScan'){
  const a=chart([-60,-30,0,30,60],[40,60,80,100],l('A7 phase from crest / °','相对 A7 峰值相位 / °'),l('Gain in one test pulse / MeV','试验脉冲增益 / MeV'));
  return card(a,a.curve(t=>phaseGain(96.16,t),blue)+a.cursor(s.probePhase,s.probeGain,orange),l('A7 phase response','A7 的相位响应'),l('With a 96.16 MeV crest gain a 60° offset gives only 48.08 MeV. Both sides of the maximum are sampled on separate pulses.','峰值增益取 96.16 兆电子伏。偏离峰值 60° 时只剩 48.08 兆电子伏。曲线两侧由不同脉冲依次采样。'),l('Cosine model · published crest','余弦模型 · 采用论文峰值'));
 }
 if(id==='tailMatch'){
  const a=chart([66.5,67.5,68.5,69.5,70.5],[0,2,4,6,8],metre,l('Envelope / mm','束流包络 / mm'));
  return card(a,H.tail.slice(0,3).map(x=>peak(a,x,grey)).join('')+a.curve(x=>1e3*beamEnvelope(x)[0],teal)+a.curve(x=>1e3*beamEnvelope(x)[1],violet)+peak(a,s.x,blue)+dot(a.X(s.x),a.Y(1e3*s.envelope[0]),teal)+dot(a.X(s.x),a.Y(1e3*s.envelope[1]),violet),l('Two planes, one beam','同一束流的两个方向'),l('Teal follows the horizontal envelope. Purple follows the vertical one. Dashed lines locate the first three quadrupoles at the exit.','青绿色是水平包络，紫色是竖直包络。虚线标出出口前三块四极磁铁的位置。'),l('Illustrative optics','示意光学'));
 }
 if(id==='dualBPM'){
  const a=chart([70.4,71.4,72.4,73.4,74.5],[-.8,-.4,0,.4,.8],metre,l('Horizontal offset / mm','水平偏移 / mm'));
  return card(a,s.monitors.map((m,i)=>peak(a,m.at,grey)+label(a.X(m.at),34,'BPM'+(i+1))+(m.hit?dot(a.X(m.at),a.Y(m.offset),i?orange:teal,6):'')).join('')+peak(a,s.x,blue)+label(a.X(H.tail[3]),181,'LQ12',violet),l('Offsets before the switch','开关前的两次偏移读数'),l('In the linear approximation the position is proportional to the difference of the two electrode signals divided by their sum. Each dot appears only after the bunch passes.','线性近似下，位置与两侧信号的差除以信号之和成正比。每个测点都等到束团通过才出现。'),l('Simulated pickups','模拟电极信号'));
 }
 const cfg={
  pairTubes:[[3,6,9,12,15,17],[0,60,120,180,240],l('Two six-metre sections','前两个六米段'),l('The blue curve includes the short space between A1 and A2. Energy stays level where there is no accelerating field.','蓝线包含 A1 和 A2 之间的短漂移段。没有加速场的地方能量保持不变。')],
  hotSpare:[[15,18,21,24,27],[175,200,225,250],l('The six-metre plateau','六米长的能量平台'),l('The shaded interval is the installed spare. The level stretch also includes the drift at each end. A3 resumes acceleration.','底色标出了备用段。它两端的漂移区也没有增益，到 A3 才恢复加速。')],
  activeString:[[24,30,36,42,48,54],[180,300,420,540,660],l('A3 to A6','从 A3 到 A6'),l('Each ramp follows a separate RF station. The crest gains for these four sections come from a published HLS-II phase scan.','每段上升线对应独立的射频站。这里四段的峰值增益来自合肥光源发表的相位扫描结果。')],
  phasePair:[[53,56,59,62,65,67],[570,630,690,750,810],l('Arrive at 800 MeV','到达 800 兆电子伏'),l('The two offsets have opposite signs. The gain of each section falls by a factor of cos δ. The chosen angle sets the combined gain to 216.17 MeV.','两段相位偏移方向相反，各自的增益都乘上 cos δ。所选角度使两段总增益降到 216.17 兆电子伏。')]
 }[id];
 if(!cfg)return null;
 const [xs,ys,title,description]=cfg,a=chart(xs,ys,metre,l('Kinetic energy / MeV','动能 / MeV'));
 const spare=H.sections[2],shade=id==='hotSpare'?'<rect x="'+a.X(spare.a)+'" y="44" width="'+(a.X(spare.b)-a.X(spare.a))+'" height="149" fill="#d8e6f2" opacity=".54"/>'+label(a.X(spare.a+3),66,l('Standby','热备用'),navy):'';
 return card(a,shade+a.curve(linacEnergy,blue,2.6,201)+a.cursor(s.x,s.energy,orange),title,description,l('Illustrative energy profile','示意能量曲线'));
}
