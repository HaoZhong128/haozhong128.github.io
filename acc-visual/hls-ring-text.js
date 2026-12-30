import {C,ring} from './hls-orbit.js';
import {RF,rho,rigidity,pair,sext,sextStrength,cavitySlope,bunchWidth,syncPhase} from './hls-ring.js';
export const ringText={
 ringOrbit:['One turn at 800 MeV','800 兆电子伏的一圈',
  'Follow bucket 40 in the 35 + 2 fill around the 66.13 m orbit. Four repeating sections each contain two bends. The eight gaps between magnet groups alternate between long and short straights.',
  '沿用 35＋2 排布，跟随第 40 桶的束团绕行 66.13 米。环分成四个几何单元，每个单元有两块弯铁。磁铁组之间留出八个长短交替的直线节。','4 × 2 · 66.13 m'],
 ringDipole:['Inside a 45° dipole','在一块弯铁内转过 45°',
  'A vertical magnetic field steers electrons sideways. The field changes the direction of momentum. At 800 MeV the design orbit follows a radius of about 2.16 m through this 1.70 m magnet.',
  '竖直磁场让电子受到横向力，改变动量方向。800 兆电子伏电子在这块有效长度为 1.70 米的弯铁内沿半径约 2.16 米的圆弧行进。','1.233 T · 45°'],
 ringFan:['Light leaves along a tangent','弯铁辐射沿切线射出',
  'The electron keeps turning. Forward radiation from each point leaves almost tangent to the orbit. The changing direction of the electron spreads successive rays into a horizontal fan.',
  '电子继续转弯，每个位置发出的光集中在当地的切线方向附近。随着电子前进，切线方向不断变化，先后发出的光铺成一片水平扇面。','ρ ≈ 2.16 m'],
 ringQuad:['Opposite action in two planes','四极磁场的两个方向',
  'Follow the coloured edges of a narrow bundle. This quadrupole bends the horizontal edges outward and the vertical edges inward. An electron on the magnetic axis sees no ideal quadrupole kick.',
  '跟随两组不同颜色的束流边缘。此处四极磁铁让水平边缘向外张开，竖直边缘向内收拢。恰好沿磁轴通过的电子，在理想四极场中没有横向偏转。','Q · 32'],
 ringDoublet:['Reverse the focusing plane','交换聚焦方向',
  'The second quadrupole reverses the two kicks. By the time the electrons reach it their offsets have changed, so the two magnets do not cancel. Alternating gradients can confine both planes around the ring.',
  '下一块四极磁铁交换两个平面的聚焦方向。此时电子离轴距离已经改变，两次作用不会简单抵消。全环交替变化的磁场梯度能同时约束两个方向。','Q · Q'],
 ringDispersion:['Sort by momentum in a bend','不同动量分出不同轨迹',
  'Three groups enter a bend together. Higher momentum gives a larger bending radius and carries the orange group outward. The teal group bends farther inward. Their separation reveals horizontal dispersion.',
  '三组电子一起进入弯铁。橙色一组动量偏高，弯曲半径较大，轨道向外偏移。青绿色一组动量偏低，向内偏得更多。组间分离显示了水平色散。','Δp/p = ±1%'],
 ringSextupole:['Correct a momentum-dependent focus','用六极磁铁修正色差',
  'Off-momentum groups cross different parts of the sextupole. The local field gradient changes sign across its centre. This lets the sextupole add focusing for one group and remove it for the other.',
  '动量不同的电子经过六极磁铁的不同横向位置。局部磁场梯度在中心两侧符号相反，一组电子得到额外聚焦，另一组则减少聚焦。这种作用可以补偿色差。','S · 32'],
 ringButtons:['Read the four button electrodes','读取四个纽扣电极',
  'The passing bunch induces a signal on each electrode. The closer pair sees a stronger pulse. Comparing right and left sums gives a horizontal position while the electrons continue through the aperture.',
  '束团经过时在四个电极上感应出信号，靠得近的一侧响应更强。比较左右两组信号就能估计水平位置，束团继续从中间的通孔穿过。','BPM · 13'],
 ringFeedback:['Close the orbit feedback loop','让闭轨回到参考位置',
  'A steering kick affects many monitors around the ring. The feedback system compares 32 position readings with a reference and adjusts correction coils. Watch three simulated updates reduce the residual orbit error.',
  '一处校正磁场会影响环上多处探头。反馈系统比较 32 个位置读数与参考轨道，再调整校正线圈。这里演示三次模拟修正怎样逐步减小残余偏差。','32 BPM · 32 × 2'],
 ringLoss:['Eight contributions to the energy loss','八处弯铁能损',
  'Photons carry energy away in every bend. Follow the eight small drops from one RF passage to the next. The reference loss of 16.73 keV per turn includes only the dipoles. Insertion devices add further radiation.',
  '光子在每处弯铁带走能量。从一次射频补能到下一次，可以看到八个小台阶。每圈 16.73 千电子伏是只计弯铁的基准值，插入件还会贡献额外能损。','16.73 keV'],
 ringMainRF:['Restore the lost energy','主射频腔补回能量',
  'The moving crest traces RF phase. The bunch crosses a narrow gap. At the synchronous phase the reference electron gains 16.73 keV. Earlier and later arrivals sample different voltages, providing longitudinal focusing.',
  '波形中心标出到达相位。束团穿过主腔的加速间隙。同步电子在选定相位得到 16.73 千电子伏。早到、晚到的电子感受到不同的电压，产生纵向聚焦作用。','204 MHz'],
 ringHarmonic:['Let the beam excite a second cavity','束流激发四次谐波腔',
  'The circulating beam excites the passive cavity at four times the main frequency. Choose the harmonic phase to oppose part of the main voltage slope. The sum is flatter near the synchronous arrival.',
  '循环束流激发被动腔，振荡频率是主腔的四倍。选取合适的谐波相位后，谐波电压斜率会抵消一部分主腔斜率，同步时刻附近的总电压更平缓。','816 MHz'],
 ringLength:['Same charge in a longer bunch','同样的电荷分布得更长',
  'Weaker longitudinal focusing allows a longer equilibrium bunch. With the total charge held fixed the central density falls. The animation compares successive equilibrium profiles as the harmonic setting changes over many turns.',
  '纵向聚焦变弱时，平衡束长可以增加。总电荷不变，束团中心的密度随之降低。画面比较多个谐波设置下经许多圈才形成的平衡分布。','σz · 14.8 mm'],
 ringToSource:['Back to the BL03U straight','回到 BL03U 直线节',
  'Follow the bunch past the injection straight and through one more bend. On the right-hand straight its trajectory aligns with the BL03U undulator. The light will continue on this axis when the electrons turn again.',
  '跟随束团越过注入直线节，再转过一块弯铁。到达右侧直线节时，束流方向与 BL03U 波荡器轴线重合。电子下次转弯时，光将继续沿这条轴线向前。','BL03U']
};
export function ringReading(id,s,l=(a,b)=>a){
 if(!s||!Object.hasOwn(ringText,id))return null;
 const location=[l('Orbit coordinate','沿环坐标'),s.s.toFixed(2)+' m'];
 const angle=[l('Deflection','已偏转角度'),s.angle.toFixed(1)+'°'],width=[l('RMS length','均方根束长'),s.width.toFixed(2)+' mm'];
 switch(id){
  case 'ringOrbit':return [location,[l('Elapsed time','已过时间'),s.elapsed.toFixed(1)+' ns'],[l('Revolution','回旋频率'),(1000/RF.period).toFixed(3)+' MHz']];
  case 'ringDipole':return [angle,[l('Bending radius','弯曲半径'),rho.toFixed(4)+' m'],[l('Field magnitude','磁场强度'),(rigidity/rho).toFixed(3)+' T']];
  case 'ringFan':return [angle,[l('Fan since centre','从弯铁中点起'),Math.max(0,s.angle-22.5).toFixed(2)+'°'],location];
  case 'ringQuad':case 'ringDoublet':return [location,[l('Horizontal size','水平相对尺寸'),s.magnification[0].toFixed(3)+' ×'],[l('Vertical size','竖直相对尺寸'),s.magnification[1].toFixed(3)+' ×']];
  case 'ringDispersion':return [location,[l('Local dispersion','局部色散'),s.spread.toFixed(3)+' m'],[l('Separation','两侧间距'),(20*s.spread).toFixed(2)+' mm']];
  case 'ringSextupole':return [[l('Correction','校正量'),(100*s.correction).toFixed(1)+'%'],[l('Lower momentum','低动量组'),sextStrength(-.01,s.correction).toFixed(4)+' m⁻¹'],[l('Higher momentum','高动量组'),sextStrength(.01,s.correction).toFixed(4)+' m⁻¹']];
  case 'ringButtons':return [location,[l('Integrated signal','累计感应信号'),(100*s.pass).toFixed(1)+'%'],[l('Estimated offset','估计偏移'),s.pass>.01?s.pickup.toFixed(3)+' mm':l('Waiting','待测')]];
  case 'ringFeedback':return [[l('Corrector passes','反馈轮次'),Math.floor(s.feedback*3)+' / 3'],[l('RMS error','均方根误差'),(1000*s.rms).toFixed(2)+' µm'],[l('Monitor count','位置探头数'),'32']];
  case 'ringLoss':return [[l('Distance travelled','已行距离'),s.lossDistance.toFixed(2)+' m'],[l('Energy deficit','能量缺口'),Math.abs(s.error).toFixed(2)+' keV'],[l('Bend loss at 0.5 A','0.5 安时弯铁辐射功率'),'8.37 kW']];
  case 'ringMainRF':return [[l('Energy returned','已补能量'),(s.gap*RF.loss).toFixed(2)+' keV'],[l('Synchronous phase','同步相位'),(syncPhase*180/Math.PI).toFixed(2)+'°'],[l('Peak voltage','示例峰值电压'),'250 kV']];
  case 'ringHarmonic':return [[l('Harmonic voltage','谐波峰值电压'),(s.harmonic*RF.maxH).toFixed(1)+' kV'],[l('Net slope','合成电压斜率'),cavitySlope(s.harmonic).toFixed(1)+' kV/rad'],[l('Excitation','激励来源'),l('Stored beam','储存束')]];
  case 'ringLength':return [width,[l('Duration','均方根时长'),(s.width/.299792458).toFixed(1)+' ps'],[l('Relative peak','相对峰值'),(100*bunchWidth(0)/s.width).toFixed(1)+'%']];
  case 'ringToSource':return [location,[l('Path to BL03U','距 BL03U'),Math.max(0,C+C/8-s.progress).toFixed(2)+' m'],[l('Energy','能量'),'800 MeV']];
 }
}
