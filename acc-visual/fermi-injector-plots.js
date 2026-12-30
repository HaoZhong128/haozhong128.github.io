import {geometry as G,energyAt,envelope,linearize,noiseRatio,backward,gain} from './fermi-injector.js';
import {injectorReading,bpmSignal,chirpLevel} from './fermi-injector-text.js';
import {clamp,smooth} from './fermi-time.js';
const red='#cf434e',tau=2*Math.PI;
const ink='#204860',muted='#516d82',grid='#d7e5ef',blue='#106bcc',teal='#008577',violet='#813cca',amber='#c26011',pale='#8faabd';
const q=n=>+n.toFixed(2),each=(a,f)=>a.map(f).join('');
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const text=(x,y,s,c=muted,align='start',size=14,bold=false)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-size:'+size+'px;font-weight:'+(bold?630:440)+'">'+s+'</text>';
const curve=(ps,c=grid,w=1.1,d='none')=>ps.length<2?'':'<polyline points="'+ps.map(p=>p.map(q).join(',')).join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+d+'" fill="none"/>';
const dot=(x,y,c=blue,r=4)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width=".8"/>';
const box=(x,y,w,h,c,r=2)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
function axes(xs,ys,hor,vert){
 const x=v=>56+387*(v-xs[0])/(xs.at(-1)-xs[0]),y=v=>187-149*(v-ys[0])/(ys.at(-1)-ys[0]);
 const base=text(55,20,vert,ink,'start',14,true)+text(250,235,hor,ink,'middle')+
  each(xs,h=>curve([[x(h),38],[x(h),187]])+text(x(h),209,h,muted,'middle'))+
  each(ys,v=>curve([[56,y(v)],[443,y(v)]])+text(46,y(v)+4,v,muted,'end'));
 return {x,y,base};
}

export function injectorPlot(stage,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,rows=injectorReading(stage,s,l);
 if(!rows)return null;
 const panel=(title,description,note,base,plot,stats=rows)=>{
  const info=box(483,9,213,224,'#eaf2f7',11)+each(stats,([name,value,c],i)=>{
   const y=34+72*i;
   return (i?curve([[500,y-18],[678,y-18]],'#ccdee9'):'')+text(500,y,name,muted,'start',13)+text(500,y+27,value,c||[blue,teal,ink][i],'start',18,true);
  });
  return {title,description,note,svg:'<g class="fermi-axes">'+base+'</g>'+plot+'<g class="fermi-readout">'+info+'</g>'};
 };
 const lineAt=(x,c=pale)=>curve([[x,38],[x,187]],c,1.6);
 const run=(x,y,a,b,fn,c,w=2.5)=>curve(sample(105,t=>{const u=a+(b-a)*t;return [x(u),y(fn(u))];}),c,w);


 const mark=(a,b,x,y,c=blue)=>lineAt(a(x))+dot(a(x),b(y),c,4.9);
 const compare=(x,y,a,b,fn)=>curve(sample(120,t=>[x(a+t*(b-a)),y(fn(a+t*(b-a)))]),muted,1.85,'5 5');
 const sAxis=l('Path from cathode (m)','距阴极路径长 (m)');
 if(stage==='cathode'){
  const {x,y,base}=axes([-15,-10,-5,0,5,10,15],[0,25,50,75,100],l('Time from pulse onset (ps)','相对光脉冲前沿的时间 (ps)'),l('UV intensity and emitted charge (%)','紫外光强与已发射电荷量 (%)'));
  const h=t=>t<0||t>10?0:4*t/10*(1-t/10),z=clamp((s.f-.49)/.31*10,-15,15);
  const light=run(x,y,-15,15,t=>100*h(t),violet);
  const charge=run(x,y,-15,z,t=>100*smooth(t/10),blue,3.3);
  return panel(l('From light to charge','从光强到电荷量'),l('Violet shows a 10 ps drive pulse. The blue curve accumulates the charge emitted so far.','紫线表示 10 ps 驱动光脉冲，蓝线记录累计发射电荷量。'),
   l('Each trace uses its own maximum. Time and pulse shape are schematic.','两条曲线分别按各自峰值归一化。时间与脉冲形状为示意。'),base,light+charge+mark(x,y,z,100*s.shape)+dot(x(z),y(100*h(z)),violet));
 }
 if(['gun','l0','l2','k15'].includes(stage)){
  const [xs,ys,scale,sections,title,desc,note]={
   gun:[[0,20,40,60,80,100,110],[0,1,2,3,4,5],1000,[[2,28],[31,79]],
   l('Where the gun adds energy','电子枪在哪些位置增能'),l('The two shaded gaps accelerate the same bunch on successive half cycles. The short plateau marks the iris.','相邻两个半周期依次在两个浅色区域内给束团加速，中间的小平台对应腔间小孔。'),l('The curve illustrates about 5 MeV at the gun exit.','曲线示意出枪时约 5 MeV 的动能。')],
   l0:[[0,2,4,6,8,10],[0,25,50,75,100],1,G.acc.slice(0,2),
   l('Two travelling-wave sections','两段行波加速管'),l('Energy rises inside the shaded copper structures. In the drift between them the bunch keeps its energy.','阴影表示铜制加速管，束团在管内增能，在管间漂移段保持能量。'),l('Each plotted slope represents an average accelerating gradient.','各段斜率表示平均有效加速梯度。')],
   l2:[[45,50,55,60,65,70,75,80],[275,325,375,425,475],1,G.acc.slice(6,10),
   l('Three long sections and a short one','三段长管和一段短管'),l('Compare the width and height of each step. The final 3.2 m section delivers less energy than each of the 4.5 m sections.','对照每级台阶的宽度和高度。最后一段长 3.2 m，比前三段各长 4.5 m 的管子提供的增能少。'),l('Equal effective gradient in all four sections for this comparison.','示例中四段使用相同的有效梯度。')],
   k15:[[148,150,152,154,156],[1170,1220,1270,1320],1,G.acc.slice(17,19),
   l('Energy added by K15','K15 的能量贡献'),l('The two shaded structures each add 75 MeV in this example. The gap between them leaves the energy unchanged.','示例中两段加速管各增能 75 MeV，段间的空隙对应能量不变的平台。'),l('The example assumes 25 MV/m effective gain. The reported high-power test reached 27 MV/m.','本例采用 25 MV/m 的有效增益，高功率测试曾达到 27 MV/m。')]
  }[stage];
  const {x,y,base}=axes(xs,ys,scale===1?sAxis:l('From cathode (mm)','距阴极 (mm)'),l('Kinetic energy (MeV)','电子动能 (MeV)'));
  const bg=each(sections,c=>{
   const [a,b]=c.a?[c.a,c.b]:c;
   return box(x(a),38,x(b)-x(a),149,'#f9ede0');
  });
  const E=z=>energyAt(z/scale),z=s.s*scale;
  const a=stage==='l0'?G.acc[0].a:xs[0],b=stage==='l2'?G.acc[10].a:xs.at(-1);
  return panel(title,desc,note,bg+base,compare(x,y,a,b,E)+run(x,y,a,z,E,blue,3.3)+mark(x,y,z,s.energy));
 }
 if(stage==='solenoid'){
  const {x,y,base}=axes([0,.3,.6,.9,1.2,1.5,1.8],[0,3,6,9,12],sAxis,l('Beam radius (mm)','束斑半径 (mm)'));
  const u=s.s;
  return panel(l('Compare the beam envelopes','对比束流包络'),l('The dashed beam expands freely. The green beam passes through the solenoid and shrinks towards a waist.','虚线对应自由发散的电子束，绿线表示经过螺线管后逐步收束的包络。'),
   l('Illustrative radial envelope. The 3D view enlarges the radius.','示意横向包络。三维模型中半径另行放大。'),
   box(x(.23),38,x(.45)-x(.23),149,'#e1f2ec')+base,
   compare(x,y,0,1.8,t=>envelope(t,false))+run(x,y,0,1.8,t=>envelope(t),teal)+mark(x,y,u,s.field,teal)+dot(x(u),y(envelope(u,false)),muted));
 }
 if(stage==='heater'){
  const {x,y,base}=axes([0,.5,1,1.5,2,2.5,3],[-20,-10,0,10,20],l('Optical cycles inside the bunch','束团内的光学周期数'),l('Energy deviation (keV)','相对中心能量的偏差 (keV)'));
  const E=u=>10*Math.SQRT2*s.modulation*Math.sin(tau*u);
  const pts=each(sample(181,i=>i*3),(u,i)=>dot(x(u),y(E(u)+2.5*Math.SQRT2*Math.cos(2.4*i)),blue,2.1));
  return panel(l('Laser phase selects the energy kick','光学相位决定能量变化'),l('The red curve follows the near-infrared wave. Blue electrons acquire alternating positive and negative energy shifts.','红线表示近红外激光引入的能量调制，蓝点表示电子，能量变化随相位正负交替。'),
   l('Three optical cycles are enlarged. The added spread reaches 10 keV rms.','放大展示三个光学周期，附加能散的均方根达到 10 keV。'),base,
   curve([[x(0),y(0)],[x(3),y(0)]],pale)+pts+run(x,y,0,3,E,red,2));
 }
 if(stage==='spread'){
  const {x,y,base}=axes([0,1,2,3,4],[-1,-.5,0,.5,1],l('Periods of a test ripple','测试扰动的周期数'),l('Density ripple after BC1 (relative)','BC1 后的相对密度起伏'));
  const delta=(u,v)=>noiseRatio(v)*Math.sin(tau*u);
  const u=4*s.f;
  return panel(l('How energy spread damps noise','能散如何削弱密度噪声'),l('Follow one test ripple through BC1. The dashed curve shows the heater off. The blue curve includes the spread produced as optical phases mix.','预览一项密度扰动经过 BC1 的变化。虚线为关闭加热器的结果，蓝线加入相位混合形成的能散。'),
   l('Gaussian smearing of a 3.75 µm test mode. Collective amplification is omitted.','示意能散对 3.75 µm 测试扰动的高斯展宽效应，未计集体放大。'),base,
   compare(x,y,0,4,t=>delta(t,0))+run(x,y,0,4,t=>delta(t,s.mixing),blue,2.8)+mark(x,y,u,delta(u,s.mixing)));
 }
 if(stage==='chirp'){
  const {x,y,base}=axes([-5,-2.5,0,2.5,5],[-10,-5,0,5,10],l('Arrival time relative to centre (ps)','相对中心的到达时间 (ps)'),l('Energy relative to centre (MeV)','相对束团中心的能量 (MeV)'));
  const D=t=>285*G.bc1.h*t*299792458e-12,v=chirpLevel(s),E=t=>v*(D(t)+linearize(t/5,0));
  return panel(l('Energy versus arrival time','能量随到达时间的变化'),l('The early teal head gains less than the late orange tail. The dashed line is the desired linear slope at the first compressor.','早到的青色束头增能较少，晚到的橙色束尾增能较多。虚线标出第一级压缩器入口所需的线性斜率。'),
   l('Time increases towards the tail. The chirp is quoted relative to the 285 MeV reference.','时间向束尾方向增加。能量斜率按 285 MeV 参考能量折算。'),base,
   compare(x,y,-5,5,D)+run(x,y,-5,5,E,blue)+dot(x(-5),y(E(-5)),teal,5)+dot(x(5),y(E(5)),amber,5));
 }
 if(stage==='xband'){
  const {x,y,base}=axes([-5,-2.5,0,2.5,5],[-1,-.75,-.5,-.25,0],l('Arrival time relative to centre (ps)','相对中心的到达时间 (ps)'),l('Departure from a straight line (MeV)','偏离线性斜率的能量 (MeV)'));
  const E=t=>linearize(t/5,s.linear);
  return panel(l('Isolate the curvature','单独看能量曲率'),l('Subtract the desired slope. Compare the dashed S-band residual with the blue residual as the X-band correction builds up.','扣除理想斜率后，虚线为 S 波段造成的能量残差。随着 X 波段修正增强，蓝线逐渐接近零。'),
   l('Equivalent full L1 waveform. A fourth harmonic at 1/16 amplitude cancels the quadratic term.','示意整段 L1 的等效波形。四次谐波振幅取基波同相分量的 1/16，可抵消二次项。'),base,
   compare(x,y,-5,5,t=>linearize(t/5,0))+run(x,y,-5,5,E,blue)+dot(x(-5),y(E(-5)),teal)+dot(x(5),y(E(5)),amber));
 }
 if(stage==='bc1'||stage==='bc2'){
  const first=stage==='bc1',w=first?10:2.5,I=700/w;
  const {x,y,base}=axes((first?[-6,-4,-2,0,2,4,6]:[-1.5,-1,-.5,0,.5,1,1.5]),first?[0,75,150,225,300]:[0,250,500,750],l('Arrival time relative to centre (ps)','相对中心的到达时间 (ps)'),l('Current (A)','电流 (A)'));
  const profile=(d,i)=>[[-w*.6,0],[-d/2,0],[-d/2,i],[d/2,i],[d/2,0],[w*.6,0]].map(([a,b])=>[x(a),y(b)]);
  return panel(first?l('First compression','第一级压缩'):l('Second compression','第二级压缩'),
   l('Compare the dashed input with the blue pulse. The same 700 pC occupies less time, so the current rises.','虚线为入口脉冲，蓝线为压缩中的脉冲。相同的 700 pC 电荷通过所需时间变短，电流随之升高。'),
   l('Flat-top example with late arrival positive. C = 1 / |1 + h R₅₆|.','平顶束团示例，晚到为正。压缩比 C = 1 / |1 + h R₅₆|。'),
   box(x(-s.ps/2),y(s.current),x(s.ps/2)-x(-s.ps/2),y(0)-y(s.current),'#deefff')+base,
   curve(profile(w,I),muted,2,'5 5')+curve(profile(s.ps,s.current),blue,2.8)+dot(x(-s.ps/2),y(s.current),teal,5)+dot(x(s.ps/2),y(s.current),amber,5));
 }
 if(stage==='l3'){
  const {x,y,base}=axes([0,.25,.5,.75,1],[0,1.6,3.2,4.8,6.4],l('Time along each path (relative)','各自的相对传播时间'),l('Position along one section (m)','单段管内纵向位置 (m)'));
  const u=1-backward(s.f);
  return panel(l('Power and phase travel opposite ways','功率与相位反向传播'),l('The orange marker tracks power from the downstream coupler. The blue marker follows a forward phase crest alongside the electrons.','橙点跟随下游耦合器馈入的功率向上游移动。蓝点跟随射频波峰，与电子一同前进。'),
   l('Each transit is normalised independently. The slopes show direction only.','两种传播时间分别归一化，斜率仅表示方向。'),base,
   run(x,y,0,1,t=>6.4*t,blue)+run(x,y,0,1,t=>6.4*(1-t),amber)+mark(x,y,u,6.4*u)+dot(x(u),y(6.4*(1-u)),amber,5));
 }
 if(stage==='sled'){
  const {x,y,base}=axes([0,.25,.5,.75,1],[0,1,2,3,4,5],l('Time within a drive pulse (relative)','驱动脉冲内的相对时间'),l('RF power (relative)','微波功率 (相对值)'));
  const power=gain;
  return panel(l('Store, then release microwave energy','储存并释放微波能量'),l('The dashed line marks the drive level. The phase changes at the orange line, and a short peak appears in the blue output trace.','虚线为驱动功率，橙色竖线标出相位翻转时刻，蓝色输出曲线随即出现短暂峰值。'),
   l('Lossy resonator model. The horizontal axis is independent of the electron bunch duration.','采用有损谐振腔模型，横轴与电子束团时宽无关。'),base,
   lineAt(x(.68),amber)+compare(x,y,0,1,()=>1)+run(x,y,0,.68-1e-9,power,blue)+curve([[x(.68),y(power(.68-1e-9))],[x(.68),y(power(.68))]],blue,2.5)+run(x,y,.68,1,power,blue)+mark(x,y,s.sledTime,power(s.sledTime)));
 }
 if(stage==='diagnose'){
  const {x,y,base}=axes([155,160,165,170,175],[0,.5,1,1.5,2],sAxis,l('Opposite pickup signals (relative)','相对的两块电极信号 (相对值)'));
  const positions=G.bpm,signals=[.78,0,0];
  const p=each(positions,(z,j)=>each([-1,1],v=>{
   const w=1+v*signals[j];
   return box(x(z)+v*6-5,y(w),10,y(0)-y(w),v>0?amber:teal,2);
  }));
  return panel(l('Compare three position monitors','对比三处束流位置监测器'),l('The first pair is unequal. At the two later monitors the signals match. Dividing their difference by their sum reduces sensitivity to charge.','第一对电极的信号强弱不同，后两处的信号恢复平衡。把电极信号之差除以两者之和，可减小束团电荷量的影响。'),
   l('Synthetic electrode pairs and an enlarged orbit offset. Dots follow a virtual pickup.','柱形为模拟电极信号，轨道偏移已放大。圆点表示随束团移动的虚拟探头。'),base,
   p+mark(x,y,s.s,1+bpmSignal(s),amber)+dot(x(s.s),y(1-bpmSignal(s)),teal,4.9));
 }
 return null;
}
