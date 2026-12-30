import {linacHardware as H,packetTime} from './hls-linac.js';
export const linacText={
 hotCathode:['Electrons leave a hot surface','电子从热阴极逸出',
  'Heat gives some electrons enough energy to escape the cathode. The gun releases them in short pulses. A 1 ns pulse carrying 2 nC contains about 12.5 billion electrons.',
  '加热后，部分电子有足够的能量逸出阴极表面。电子枪以短脉冲供束。这里取 1 纳秒、2 纳库的一发，约含 125 亿个电子。','1 ns · 2 nC'],
 dcGap:['Across the DC gap','穿过静电加速间隙',
  'The cathode is about 100 kV below the anode. Each electron gains 100 keV on its way to the opening. At the exit it travels at about 55% of light speed.',
  '阴极电势比阳极低约 100 千伏。电子向阳极小孔运动时，动能增加约 100 千电子伏，出孔时的速度约为光速的 55%。','−100 kV'],
 gunFocus:['A solenoid draws the beam in','螺线管约束横向发散',
  'The bunch spreads after leaving the gun. In the solenoid, electrons away from the axis turn as their trajectories bend inward. The field changes their direction while the kinetic energy stays constant.',
  '电子离开枪口后向外发散。进入螺线管时，偏离束轴的电子一边旋转一边向内收拢。磁场改变运动方向，电子的动能保持不变。','100 keV'],
 prebunch:['Give late electrons a head start','让晚到的电子快一些',
  'The pre-buncher voltage changes sign as each group passes. Early electrons in teal lose a little energy. Late electrons in orange gain some. At the gap their arrival times have barely changed.',
  '电子通过预聚束间隙时，射频电压正在过零。青绿色的早到电子略微减速，橙色的晚到电子略微加速。刚出间隙时，先后次序还没有明显变化。','2.856 GHz'],
 catchUp:['The tail catches the head','后面的电子追了上来',
  'The next 35 cm have no accelerating voltage. A faster electron covers the same distance sooner. Watch the teal and orange parts of each RF period draw together before the buncher.',
  '接下来 35 厘米的漂移段没有加速电压。速度较快的电子用更短的时间走过同一距离，每个射频周期内的橙色与青绿色电子逐渐聚拢。','0.35 m'],
 buncher:['Capture three short pulses','形成相邻的微脉冲',
  'The first five cells are spaced for a wave that speeds up with the electrons. Its phase velocity rises from 0.70c to 0.99c. The full 45-cell buncher delivers micro-pulses about 10 ps long.',
  '聚束器前五个腔室的间距逐渐变大，行波相速度从 0.70 倍光速升至 0.99 倍光速，跟上加速中的电子。经过全部 45 个腔室后，微脉冲长度约为 10 皮秒。','45 · 1.63 m'],
 klystron:['Microwave power enters the tube','速调管把微波送入加速管',
  'KLY1 amplifies the RF signal. Follow the violet pulse along the rectangular waveguide to the input coupler. The guide carries microwave power. The electrons stay in the axial vacuum channel.',
  '第一台速调管 KLY1 放大射频信号。紫色脉冲沿矩形波导传播，经输入耦合器进入加速管。波导传输微波功率，电子沿真空管轴线前进。','KLY1 · 80 MW'],
 wavefront:['One cell in a third of a cycle','三分之一周期前进一格',
  'Each cell delays the travelling wave by 120°. In a third of an RF period a relativistic electron travels about 35 mm. The accelerating crest arrives at the next cell with the electron.',
  '相邻腔室的行波相位相差 120°。在三分之一射频周期内，接近光速的电子前进约 35 毫米。电子抵达下一格时，加速波峰也刚好到达。','2π/3 · 35 mm'],
 pairTubes:['Two tubes share a power feed','两根加速管组成一段',
  'Two 3 m copper tubes form one accelerating section. The apertures gradually narrow to help maintain the accelerating gradient as RF power falls. The short drift to the next section adds no energy.',
  '两根 3 米铜制行波管组成一个加速段。沿途微波功率逐渐衰减，盘片孔径逐渐收小，帮助维持近似恒定的加速梯度。两段间的漂移区不增加能量。','2 × 3 m'],
 hotSpare:['Through the standby section','穿过热备用段',
  'The third installed section sits between A2 and A3. It is ready to replace an active section. In this setting the bunch coasts through all six metres, leaving a plateau in the energy trace.',
  '第三个实体段位于 A2 与 A3 之间，供工作段故障时替用。在当前配置下，电子靠惯性穿过整段 6 米，能量曲线上留下清楚的平台。','A2 · A-standby · A3'],
 activeString:['Four more steps in energy','连续穿过 A3 到 A6',
  'Separate klystrons feed A3 through A6. The slopes of the four ramps depend on their RF settings. By now the speed hardly changes, even as the electrons gain hundreds of MeV.',
  'A3 到 A6 分别由独立速调管供能。各段的射频设置决定能量曲线的斜率。电子的能量又增加了数百兆电子伏，速度却已几乎不变。','A3–A6'],
 phaseScan:['Find the crest of A7','扫描 A7 的加速相位',
  'Compare successive test pulses arriving at different phases. A7 gives the largest energy gain at the crest. Either side of it the gain falls as the cosine of the offset. The reference bunch waits at the entrance during this comparison.',
  '比较不同试验脉冲的到达相位。波峰处 A7 提供的能量增益最大，向两侧偏离时，增益按余弦规律下降。比较过程中，参考束团的位置固定在 A7 入口。','KLY7 · 96.16 MeV'],
 phasePair:['Trim the last two sections','末两段反向调相',
  'A7 advances and A8 lags by the same phase angle relative to their own crests. Both give a little less energy. In this example the pair removes 4 MeV from the maximum attainable gain and sets the exit energy to 800 MeV.',
  'A7 和 A8 相对各自峰值相位向相反方向偏移相同角度，两段提供的能量增益都略有下降。示例将峰值总增益降低 4 兆电子伏，出口能量调到 800 兆电子伏。','A7 + A8 · 800 MeV'],
 tailMatch:['Prepare the beam for transport','调整出口束斑',
  'In each quadrupole one plane focuses while the other defocuses. Successive magnets alternate the two roles. Compare the horizontal and vertical beam envelopes before the first position monitor.',
  '每块四极磁铁在一个平面聚焦，在另一个平面散焦。相邻磁铁交换这两个作用方向。比较第一只位置探头前水平、竖直束流包络的变化。','LQ9–11'],
 dualBPM:['Two position readings before the switch','开关磁铁前的两次测位',
  'Opposite electrodes respond differently to an off-centre bunch. BPM1 and BPM2 measure horizontal offsets on either side of LQ12. Its optics must be included to reconstruct the entrance trajectory. A third reading downstream will distinguish energy errors.',
  '束团偏心通过时，对置电极的信号强弱不同。BPM1 和 BPM2 在 LQ12 的两侧测量水平偏移。结合中间磁铁的传输关系可以还原入射轨道，能量偏差还需要下游第三次测位。','BPM1 · BPM2']
};
export function linacReading(id,s,l=(en,zh)=>en){
 if(!s||!Object.hasOwn(linacText,id))return null;
 const E=[l('Kinetic energy','动能'),s.energy.toFixed(2)+' MeV'],x=[l('Axial position','轴向位置'),s.x.toFixed(2)+' m'];
 const q=[l('Pulse charge','脉冲电荷量'),s.charge.toFixed(2)+' nC'];
 const dt=[l('Core duration','核心时宽'),s.width.toFixed(1)+' ps'];
 switch(id){
  case 'hotCathode':return [q,[l('Electrons','电子数'),(s.charge/.1602176634).toFixed(2)+' × 10⁹'],[l('Macro-pulse','宏脉冲长度'),'1 ns']];
  case 'dcGap':return [[l('Kinetic energy','动能'),(s.energy*1000).toFixed(1)+' keV'],[l('Speed','速率'),s.beamBeta.toFixed(3)+' c'],x];
  case 'gunFocus':return [[l('Beam radius','示意半径'),(s.focusRadius*1000).toFixed(1)+' mm'],[l('Kinetic energy','动能'),'100 keV'],x];
  case 'prebunch':return [[l('Tail energy gain','尾部增能'),(s.modulation*1000).toFixed(2)+' keV'],[l('Speed difference','头尾速度差'),(100*s.dv).toFixed(2)+'% c'],[l('RF period','射频周期'),H.period.toFixed(1)+' ps']];
  case 'catchUp':return [dt,[l('Early arrival','早到电子'),packetTime(s.x,-60).toFixed(1)+' ps'],[l('Late arrival','晚到电子'),packetTime(s.x,60).toFixed(1)+' ps']];
  case 'buncher':return [dt,[l('Cells passed','已通过腔室'),s.cells+' / 45'],E];
  case 'klystron':return [[l('Peak rating','额定峰值功率'),'80 MW'],[l('Pulse progress','脉冲行程'),Math.round(100*s.progress)+'%'],[l('Frequency','微波频率'),'2.856 GHz']];
  case 'wavefront':return [[l('Cell position','行波格数'),s.wave.toFixed(1)],[l('Cell transit','单格时间'),(H.period/3).toFixed(1)+' ps'],E];
  case 'pairTubes':case 'hotSpare':case 'activeString':return [x,[l('Section','所在加速段'),s.current<0?l('Drift','漂移段'):H.sections[s.current].id],E];
  case 'phaseScan':return [[l('Phase offset','相位偏移'),s.probePhase.toFixed(1)+'°'],[l('A7 test gain','A7 试验增益'),s.probeGain.toFixed(2)+' MeV'],[l('Fraction of crest','峰值占比'),(100*s.probeGain/96.16).toFixed(1)+'%']];
  case 'phasePair':return [[l('A7 / A8 offsets','两段相位偏移'),'±'+s.delta7.toFixed(2)+'°'],[l('Combined gain','已获增益'),s.pairGain.toFixed(2)+' MeV'],E];
  case 'tailMatch':return [[l('Horizontal','水平包络'),(s.envelope[0]*1000).toFixed(2)+' mm'],[l('Vertical','竖直包络'),(s.envelope[1]*1000).toFixed(2)+' mm'],E];
  case 'dualBPM':return [...s.monitors.map((m,i)=>['BPM'+(i+1),m.hit?m.offset.toFixed(2)+' mm':l('Waiting','待测')]),x];
 }
}
