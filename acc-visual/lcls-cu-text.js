import {cu,hardware} from './lcls-orbit.js';
import {cuStages,refOffset,compressors} from './lcls-cu.js';
import {rad} from './lcls-time.js';

const chapters=[
 ['A UV pulse returns to the gun','紫外脉冲射向电子枪',
  'The steering mirror sends a 253 nm pulse back toward the copper disk. The violet trace follows the light. Electrons will leave the disk in the opposite direction.',
  '转向镜把一束 253 nm 紫外光送回铜盘。紫色光迹指向阴极，稍后电子将从铜盘迎着入射光飞出。','253 nm'],
 ['Electrons leave the copper','电子从铜表面逸出',
  'Each ultraviolet photon carries about 4.90 eV. Absorption near the surface can release an electron. The illuminated patch sets the initial transverse size of this 180 pC example.',
  '每个紫外光子携带约 4.90 eV 能量。在铜表面附近吸收光子的电子有机会逸出。受光区域决定了这束 180 pC 示例电子的初始横向尺寸。','180 pC'],
 ['The first 1.6 cells','最初的 1.6 个腔室',
  'A short cell next to the cathode and a full cell share an S-band field. Emission is timed so that the electric force accelerates the electrons through both gaps to about 6 MeV.',
  '阴极旁的短腔与后面的整腔共同工作。选择合适的发射时刻，让电子通过两个间隙时都受到向前的电场力，出枪时达到约 6 MeV。','2.856 GHz'],
 ['Solenoid focusing','螺线管约束束斑',
  'At low energy, mutual repulsion rapidly expands the beam. The axial magnetic field turns transverse motion into focusing. Watch the outline reach a waist after the coil.',
  '低能电子之间的排斥使束斑迅速膨胀。螺线管的轴向磁场使横向运动发生旋转并产生聚焦，束斑在离开线圈后收缩到束腰。','SOL1'],
 ['A travelling wave in L0A','L0A 中的行波',
  'The phase of an accelerating crest advances down the copper structure. Electrons stay near that crest through successive cells, gaining 58 MeV along L0A.',
  '加速电场的波峰沿铜结构向前传播。电子连续通过一系列腔室时保持在波峰附近，在 L0A 中获得 58 MeV 能量。','6 → 64 MeV'],
 ['A pair of quadrupoles','一对四极铁匹配束斑',
  'QA01 focuses vertically and defocuses horizontally. QA02 reverses those forces. The two widths evolve together as the beam enters L0B.',
  'QA01 在竖直方向聚焦，在水平方向散焦。QA02 交换这两个方向的作用，让束流以合适的宽度和发散角进入 L0B。','QA01 / QA02'],
 ['L0B reaches the heater energy','L0B 升至加热器入口能量',
  'A second 3.095 m structure raises the beam to 135 MeV. Its energy and the heater magnet gap set which laser wavelength can interact coherently with the electrons.',
  '第二根长约 3.095 m 的加速结构将电子升至 135 MeV。束流能量和加热器磁隙共同决定哪种波长的激光能与电子持续交换能量。','135 MeV'],
 ['An offset for the infrared pulse','为红外光让出共线空间',
  'The first two dipoles shift the beam sideways by 35 mm and restore its direction. A mirror steers infrared light along this displaced line, through the gap between the magnet arrays.',
  '前两块弯铁使电子束侧移约 35 mm，再恢复原来的方向。反射镜把红外光送上这条偏移轴线，让光和电子共同穿过两排磁极之间的间隙。','35 mm'],
 ['Laser heating in nine periods','九个周期内的激光加热',
  'In the 54 mm-period undulator the electrons wiggle through a 758 nm light field. Optical phase decides which gain energy and which lose it. Amber and teal mark the two signs of this modulation.',
  '在周期长 54 mm 的波荡器中，电子横向摆动并与 758 nm 光场交换能量。光学相位决定电子得能还是失能，橙色和青色分别标出这两类电子。','9 × 54 mm'],
 ['Phase mixing removes the stripes','相位混合抹去周期条纹',
  'The last two dipoles give particles with different transverse coordinates different flight times. The optical stripes smear out, leaving a local energy spread that suppresses unwanted density ripples during compression.',
  '后两块弯铁让横向坐标不同的电子经历不同的飞行时间。规则的光学条纹逐渐混合，留下局部能散，抑制压缩过程中不希望出现的密度起伏。','BXH3 / BXH4'],
 ['Reading the beam without intercepting it','不拦截束流的位置测量',
  'Passing charge induces signals on opposite electrodes. Their difference changes with beam offset. The transverse deflector and intercepting screens stay out of this delivery pulse.',
  '电子通过时，在两侧电极上感应出信号。两侧信号之差反映横向偏移。本次输运保持横向偏转腔关闭，拦截式荧光屏和过渡辐射靶也退出束路。','BPM8–12'],
 ['Joining the main linac','转入主直线',
  'The gun line meets the main axis at 35°. BX01 and BX02 turn the beam in the same sense through 17.5° each. The intervening quadrupole controls the transverse match.',
  '电子枪所在的注入线与主直线相交成 35°。BX01 和 BX02 各向同一侧偏转 17.5°，中间的四极铁调节横向匹配。','2 × 17.5°'],
 ['Three structures in L1S','L1S 的三根加速结构',
  'The bunch now rides on the rising side of the RF wave. The teal head arrives first. The amber tail arrives slightly later and sees more accelerating voltage.',
  '束团进入射频波的上升沿。青色束头先到，橙色束尾稍晚抵达，感受到更高的加速电压。跟着这两种颜色可以辨认后面的纵向压缩。','−21.5°'],
 ['Writing an energy chirp','把到达时间写进能量',
  'The third S-band section finishes the energy ramp. Plot energy against delay and the bunch tilts upward. The highest-energy slices are at the back. This correlation will shorten the bunch in BC1.',
  '第三根 S 波段结构继续拉开首尾能量差。以延迟为横轴作图，束团向右上方倾斜，能量最高的切片位于后方。这种相关性使后面的 BC1 可以压缩束团。','238.79 MeV'],
 ['An X-band correction','X 波段修正相空间弯曲',
  'L1X runs at four times the S-band frequency. At −160° its 20 MV field subtracts 18.79 MeV on axis. The opposing curvature helps compensate nonlinear compression downstream.',
  'L1X 的频率是 S 波段的四倍。20 MV 的场在 −160° 让中心电子减速约 18.79 MeV。反向弯曲的能量调制有助于补偿后续压缩的非线性。','11.424 GHz'],
 ['BC1 separates the paths','BC1 让首尾分路',
  'The higher-energy tail bends less in the first magnet. It takes the inside, shorter route through the four-dipole offset and starts closing the gap to the head.',
  '束尾能量较高，在第一块磁铁中偏转较小，沿四弯铁内侧较短的路径前进，开始追上较早到达的束头。','BC1 · 220 MeV'],
 ['Energy becomes position','在色散处看见能量差',
  'Near CE11 and OTR11 the same relative energy error produces the largest transverse displacement. A jaw can trim the extremes here. The screen is retracted for this pulse.',
  '在 CE11 和 OTR11 附近，相同的相对能量偏差对应最大的横向位置差。准直器可以在这里切除极端偏能粒子，本次演示中屏幕保持退出。','CE11 / OTR11'],
 ['The first compressed bunch','第一次压缩后的束团',
  'The fourth magnet closes the horizontal separation. The time gained by the tail remains. At fixed charge, shortening the rms length from 550 to 95 µm raises the peak current almost sixfold in this example.',
  '第四块磁铁使不同能量的电子回到共同轴线，束尾节省的飞行时间却保留下来。示例中的均方根束长从 550 µm 缩到 95 µm，电荷不变，峰值电流接近原来的六倍。','550 → 95 µm'],
 ['The long copper run through L2','穿过 L2 铜直线',
  'Repeated groups of accelerating sections, quadrupoles and position pickups fill sectors 21 to 24. The reference lattice contains 111 powered copper structures here. The current largely follows the compressed profile from BC1.',
  '从 21 区到 24 区，加速管、四极铁和束流位置探头一组组重复排列。参考磁格在 L2 含 111 根工作的铜加速结构，束流仍大致保持 BC1 出口的电流分布。','L2 · 111'],
 ['A steeper tilt before BC2','为第二次压缩加大倾斜',
  'The L2 phase is −33.5° in this setting. By 5 GeV the tail has acquired an additional energy advantage. The figure uses an effective linear slope for the following compressor.',
  '这一工况的 L2 相位为 −33.5°。升至 5 GeV 的过程中，束尾继续比束头多获得能量。图中用等效线性斜率演示下一级压缩。','5 GeV'],
 ['The second four-bend compressor','第二组四弯铁压缩器',
  'At higher beam rigidity the second chicane needs a longer footprint. The bend sequence occupies about 23 m. Again the higher-energy tail follows a shorter route.',
  '电子能量提高后磁刚度增大，第二级压缩器沿束路展开得更长。四块弯铁从入口到出口跨越约 23 m，能量较高的束尾再次走较短的路径。','BC2 · 23 m'],
 ['The centre of BC2','BC2 中部的色散',
  'The reference orbit is about 385 mm off the incoming axis. The much smaller separation of coloured slices around it is magnified. Its sign records which electrons carry extra momentum.',
  '参考轨道偏离原轴线约 385 mm。彩色切片在参考轨道两侧的间隔远小于这个数值，图中将间隔放大，位置偏移的正负反映动量偏差。','CE21 / OTR21'],
 ['A kiloampere pulse','千安量级的短脉冲',
  'The same 180 pC now occupies a much shorter interval. A Gaussian bunch with 10 µm rms length lasts 33 fs rms and peaks near 2.15 kA. The X-ray pulse will form later.',
  '同样的 180 pC 电荷现在集中在更短的时间内。取均方根束长 10 µm，示例高斯束团的均方根时长约为 33 fs，峰值电流约 2.15 kA。X 射线脉冲还要到下游才形成。','95 → 10 µm'],
 ['The selected L3 stations','L3 选择性供电',
  'Only 61 of the 180 L3 structures add energy in this 8 GeV reference setting. Powered cells are copper-coloured. The final plateau starts well before the physical end of the linac.',
  '在这份 8 GeV 参考磁格中，L3 的 180 根加速结构仅有 61 根提供净增益。铜色标出供能部分。电子达到目标能量时，距直线末端还有很长一段距离。','61 / 180'],
 ['Wakefields behind the head','束头激发的尾场',
  'The head excites electromagnetic fields in the conducting cells. Later electrons see a stronger retarding voltage. This reduces the positive energy slope left by compression, even as the reference energy rises.',
  '束头经过导电腔室时激发电磁场。后到达的电子受到较强的减速电压，使压缩留下的正能量斜率减小。与此同时，参考能量仍在上升。','LI26'],
 ['Coasting through idle cells','穿过未供能的加速管',
  'The lattice reaches 8 GeV near the end of sector 26. Downstream cells have zero net RF gain in this setting. Their walls can still support wakefields, so the energy difference within the bunch can continue to change.',
  '参考磁格在 26 区末段达到 8 GeV。下游加速管在这一工况中没有净射频增益，腔壁仍可激发尾场，因此束团内部的能量差还能继续变化。','8 GeV'],
 ['Passing the collimator jaws','穿过准直器狭缝',
  'Pairs of jaws surround the clear aperture in sectors 29 and 30. Particles far from the design orbit can hit a jaw. The central pulse shown here passes through with no simulated charge loss.',
  '29 区和 30 区的成对准直器叶片围出通光孔。远离设计轨道的粒子可能撞上叶片，本例只跟踪穿过孔径的核心束流，不模拟电荷损失。','LI29–30'],
 ['Matching into the switchyard','匹配到束流分配区',
  'The copper structures end and the magnetic transport continues. Q50Q1 and Q50Q2 shape the transverse envelope as the reference trajectory remains on the main axis.',
  '铜加速结构在这里结束，后面由磁铁接力输运。Q50Q1 和 Q50Q2 调节横向包络，参考轨道仍沿主直线前进。','BSY'],
 ['One pulse approaches the switch','一发脉冲抵达分束点',
  'At 120 Hz the next pulse is 8.33 ms behind this one. A pulsed magnet downstream can choose a different destination for that later bunch. This pulse is still on the common line.',
  '120 Hz 对应相邻脉冲间隔 8.33 ms。下游脉冲磁铁可给下一束电子选择不同的去向。此刻跟踪的这一发仍在两条线共用的直线段上。','120 Hz']
];
export const cuText=Object.fromEntries(cuStages.map((id,i)=>[id,chapters[i]]));
const pct=v=>(v*100).toFixed(0)+'%',mm=v=>v.toFixed(2)+' mm';
const structures=hardware.shared.filter(d=>d.kind==='Lcavity'&&d.Ein!==d.Eout);
export function cuReading(id,v,l){
 const {i,s,energy,heater,mixing,sigma,peak,wake}=v;
 const distance=[l('From cathode','阴极起算'),s.toFixed(3)+' m'];
 const E=[l('Beam energy','束流能量'),energy>=1000?(energy/1000).toFixed(3)+' GeV':energy.toFixed(2)+' MeV'];
 const current=[l('Peak current','峰值电流'),peak>1000?(peak/1000).toFixed(2)+' kA':peak.toFixed(0)+' A'];
 const rms=[l('RMS length','均方根束长'),sigma.toFixed(1)+' µm'];
 const head=[l('Tail at +1σ','束尾 +1σ'),(v.dE>0?'+':'')+v.dE.toFixed(2)+' MeV'];
 if(i===0)return [[l('UV wavelength','紫外波长'),'253 nm'],[l('Photon energy','光子能量'),'4.90 eV'],[l('Axial distance left','剩余轴向距离'),mm(490.61*(1-v.u))]];
 if(i===1)return [[l('Spot diameter','光斑直径'),'1.2 mm'],[l('Charge emitted','已发射电荷'),(180*v.power).toFixed(0)+' pC'],[l('Electrons','电子数'),(1.12347*v.power).toFixed(3)+' × 10⁹']];
 if(i===2)return [E,distance,[l('Gun frequency','电子枪频率'),'2.856 GHz']];
 if(i===3||i===5)return [distance,['σₓ',mm(v.sx)],['σᵧ',mm(v.sy)]];
 if(i===4||i===6)return [E,[l('Energy added','已获能量'),(energy-(i===4?6:64)).toFixed(2)+' MeV'],distance];
 if(i===7)return [distance,[l('Side offset','横向偏移'),mm(refOffset(s,0))],E];
 if(i===8||i===9)return [[l('IR wavelength','红外波长'),'758 nm'],i===8?[l('Modulation','调制峰值'),(28*heater).toFixed(1)+' keV']:[l('Mixing model','混合进度'),pct(mixing)],[l('Local RMS spread','局部能散'),v.heatRms.toFixed(1)+' keV']];
 if(i===10)return [distance,[l('Deflector','偏转腔'),l('Off','关闭')],E];
 if(i===11)return [distance,[l('To main axis','与主轴夹角'),(Math.atan2(cu.dir(s)[2],cu.dir(s)[0])/rad).toFixed(1)+'°'],E];
 if(i===12||i===13)return [E,[l('S-band phase','S 波段相位'),'−21.5°'],head];
 if(i===14)return [E,[l('X-band voltage','X 波段峰压'),'20 MV'],[l('Energy removed','中心能量降低'),(18.7938524*v.lin).toFixed(2)+' MeV']];
 if(i===16||i===21)return [[l('Axis offset','轨道偏移'),mm(refOffset(s,i===16?1:2))],[l('Local dispersion','局部色散'),v.eta.toFixed(3)+' m'],[l('Tail offset at +1σ','束尾 +1σ 偏移'),mm(v.eta*v.delta*1000)]];
 if(i===15||i===20)return [E,[l('R₅₆ magnitude','R₅₆ 幅值'),mm(compressors[i===15?0:1].r56*1000)],[l('Tail path at +1σ','束尾 +1σ 路程差'),(v.path*1e6).toFixed(1)+' µm']];
 if(i===17||i===22)return [rms,[l('RMS duration','均方根时长'),(sigma/.299792458).toFixed(1)+' fs'],current];
 if(i===18||i===23)return [E,[l('RF sections passed','已通过的供能管'),structures.filter(d=>d.s>(i===18?45:423)&&d.b<=s+.00001).length+' / '+(i===18?111:61)],distance];
 if(i===19)return [E,[l('L2 phase','L2 相位'),'−33.5°'],head];
 if(i===24||i===25)return [E,head,[l('Slope reduction','斜率降幅'),pct(.8*wake)]];
 if(i===26)return [distance,[l('Charge tracked','跟踪电荷'),'180 pC'],E];
 if(i===27)return [distance,E,current];
 return [E,[l('Pulse interval','相邻脉冲间隔'),'8.33 ms'],[l('Repetition rate','重复频率'),'120 Hz']];
}
