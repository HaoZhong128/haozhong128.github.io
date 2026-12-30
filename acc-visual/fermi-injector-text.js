import {geometry as G,noiseRatio,linearize,envelope,gain} from './fermi-injector.js';
import {clamp,fraction} from './fermi-time.js';
export const injectorText={
 cathode:['Light releases electrons','紫外光释放电子',
 'A violet pulse strikes the copper cathode. Electrons escape from the illuminated spot and the gun field pulls them into the first cell. This 700 pC example contains about 4.4 billion electrons.',
 '紫色的驱动激光打在铜阴极上，电子从光斑处逸出，随电子枪的电场进入第一个腔室。示例束团带电量为 700 pC，约含 44 亿个电子。','Cu · 262 nm'],
 gun:['Cross the two gun cells','穿过射频枪的两个腔室',
 'The first cell is shorter because the electrons are still slow. The forces in the two cells point in opposite directions. As the bunch crosses the iris, the second cell switches to push it forward.',
 '电子刚逸出时速度较低，因此枪的第一个腔室较短。两个腔室内电子受力方向相反。束团穿过中间小孔时，第二个腔室的力已转为向前。','1.6 · π'],
 solenoid:['Refocus the expanding bunch','收束发散的电子束',
 'Space charge makes the bunch expand. The solenoid rotates the electron trajectories and bends them towards the axis. Compare the narrowing envelope with the path the beam would take with the lens off.',
 '空间电荷力使束团横向膨胀。螺线管使电子轨迹旋转并逐步弯向轴线。对比收窄的束流包络和关闭磁场时继续张开的参考包络。','SOL · 5 MeV'],
 l0:['Ride the accelerating wave','沿行波逐格加速',
 'The accelerating phase advances one cell every third of a cycle. The bunch stays close to that phase in both copper structures. Its energy rises rapidly, while its speed is already close to the speed of light.',
 '加速相位每过三分之一个周期前进一个单元。束团在两段铜制加速管中都紧跟这个相位。此时电子速度已接近光速，能量仍在快速增加。','L0 · 2 × 93'],
 heater:['Imprint a small energy ripple','刻下微小的能量起伏',
 'A four-dipole chicane moves the electrons 30 mm sideways into the red near-infrared pulse. In the twelve undulator periods, the laser speeds up some electrons and slows down others according to optical phase.',
 '四块弯铁让电子束侧移 30 mm，与红色表示的近红外激光重合。电子穿过十二个波荡周期时，因所处光场相位不同，有的增能，有的减能。','783 nm · 12 × 40 mm'],
 spread:['Wash out unwanted structure','抑制非预期的微聚束',
 'The last two bends mix electrons from different laser phases. A thin slice now contains a range of energies. In the first compressor these electrons take slightly different paths and blur fine density ripples.',
 '最后两块弯铁让不同激光相位的电子混合，每个薄切片中因而有一定的能量分布。到达第一级压缩器后，这些电子经过的路径略有不同，削弱了细小的密度起伏。','LH · 100 MeV'],
 chirp:['Give the tail more energy','让束尾获得更多能量',
 'L1 accelerates the bunch on the rising slope of the radio-frequency wave. The orange tail arrives later than the teal head and gains more energy. The first compressor will turn this energy difference into a timing change.',
 'L1 让束团在射频加速电压的上升沿通过。橙色束尾晚于青色束头到达，获得更多能量。第一级压缩器将利用这份能量差改变电子的抵达时间。','L1 · 3 GHz'],
 xband:['Straighten the energy slope','用四次谐波修正曲率',
 'The short X-band cavity sits between the two pairs of L1 structures. Its field oscillates four times faster and decelerates the middle of the bunch most. This cancels much of the curvature left by the S-band wave.',
 '短小的 X 波段腔位于 L1 前后两对加速管之间。它以四倍频率振荡，让束团中部减能最多，从而抵消大部分由 S 波段加速场带来的曲率。','X · 12 GHz'],
 bc1:['Take a shorter path','束尾抄近路',
 'The higher-energy tail bends less in the four dipoles. Its shorter path brings it closer to the head. Watch the orange and teal groups converge and the pulse shrink from 10 to 2.5 ps at nearly fixed charge.',
 '高能的橙色束尾在四块弯铁中偏转较小，路程较短，逐渐靠近青色束头。束团的时间宽度从 10 ps 缩短为 2.5 ps，电荷量基本不变。','BC1 · −41 mm'],
 l2:['Accelerate after compression','压缩后再加速',
 'Four forward-wave sections raise the beam energy. The fourth section is shorter, so its energy step is smaller at the same gradient. In the gaps between structures the quadrupoles change the beam envelope.',
 '四段前向行波管继续给束团加速。第四段较短，在相同加速梯度下贡献的能量增量较小。段间的四极磁铁负责调节横向束流包络。','L2 · FTW'],
 l3:['Follow two wave directions','分清相速与功率流向',
 'Each long L3 structure receives microwave power from its downstream end. Power flows upstream while the accelerating phase travels downstream with the electrons. Two structures bring this example to 630 MeV.',
 'L3 的两段长加速管均从下游端馈入微波。功率向上游传输，加速相位则与电子一起向下游移动。两段加速后，示例束团的能量达到 630 MeV。','L3 · 2 × 6.4 m'],
 bc2:['Compress to one picosecond','压缩到一皮秒',
 'A renewed energy slope lets the tail take a shortcut again. The second compressor multiplies the current by 2.5. Both compressors together shorten the original pulse by a factor of ten.',
 '重新建立的能量斜率让束尾再次走较短的路径。第二级压缩使电流再提高到原来的 2.5 倍。两级压缩后，脉冲时宽只剩最初的十分之一。','BC2 · −35 mm'],
 sled:['Compress the RF pulse','压缩微波功率脉冲',
 'Two SLED cavities store microwave energy. A phase reversal makes the released field add to the drive, delivering a short burst to the accelerating structure. The electron pulse retains its 1 ps duration.',
 'SLED 的两个谐振腔先储存微波能量。驱动相位翻转后，腔内释放的场与驱动场同向叠加，形成送入加速管的短强脉冲。电子束团的时宽保持在 1 ps。','L4 · SLED'],
 k15:['Share one high-power pulse','一束微波驱动两段加速管',
 'At K15 a spherical pulse compressor feeds two 3 m high-gradient structures. Follow the power split, then the bunch crossing the two structures in sequence. Here 25 MV/m adds 150 MeV to reach 1.32 GeV.',
 'K15 的球形脉冲压缩器同时给两段 3 m 的高梯度加速管供能。先观察微波如何分路，再看束团依次穿过两段加速管。模型按 25 MV/m 计算，增加 150 MeV 后达到 1.32 GeV。','K15 · 2 × 3 m'],
 diagnose:['Read the beam position','从电极信号读出束位',
 'A displaced bunch induces a larger signal on the nearer electrode. Compare opposite pickups as the orbit returns to centre. This same 1.32 GeV example continues into FEL-1. A later run uses another bunch and a linac retuned for 0.90 GeV.',
 '偏离轴线的束团在较近的电极上感应出更强的信号。比较轨道回到中心前后两侧电极的读数。这一束电子将以 1.32 GeV 进入 FEL-1。稍后切换到另一次运行，直线段重新调节，给 FEL-2 送入另一束 0.90 GeV 的电子。','BPM · 1.32 GeV']
};
export const chirpLevel=s=>G.acc.slice(2,6).reduce((u,q)=>u+fraction(s.s,q.a,q.b)/4,0);
export const bpmSignal=s=>.78*s.kick/.009;
const fmt=(n,d=1)=>n.toFixed(d);
export function injectorReading(id,s,l){
 if(!Object.hasOwn(injectorText,id)||!s)return null;
 const e=[l('Kinetic energy','动能'),fmt(s.energy,s.energy<6?2:1)+' MeV'];
 const d=[l('Duration','脉冲时宽'),fmt(s.ps,2)+' ps'];
 const i=[l('Current','束流电流'),fmt(s.current,0)+' A'];
 const loc=[l('Path from cathode','距阴极路径长'),fmt(s.s,2)+' m'];
 const chirp=[l('Chirp at BC1','到 BC1 的能量斜率'),fmt(chirpLevel(s)*G.bc1.h,2)+' m⁻¹'];
 switch(id){
 case 'cathode':return [[l('UV wavelength','紫外波长'),'262 nm'],[l('Charge released','已发射电荷量'),fmt(700*s.shape,0)+' pC'],[l('Electrons','电子数'),fmt(4.369*s.shape,2)+' × 10⁹']];
 case 'gun':return [e,[l('From cathode','距阴极'),fmt(s.s*1000)+' mm'],[l('RF mode','射频模式'),'π']];
 case 'solenoid':return [[l('Lens on · model','开启磁场 · 示意'),fmt(s.field,2)+' mm'],[l('Lens off · model','关闭磁场 · 示意'),fmt(envelope(s.s,false),2)+' mm'],loc];
 case 'l0':return [e,[l('Cell in section','段内单元'),s.rf?.id==='l0'?clamp(1+Math.floor(s.phase),1,93)+' / 93':l('Drift','漂移段')],loc];
 case 'heater':return [[l('Induced rms','附加均方根能散'),fmt(10*s.modulation,2)+' keV'],[l('Total rms','总均方根能散'),fmt(s.spread,2)+' keV'],[l('Periods crossed','已过周期数'),fmt(12*s.modulation,1)+' / 12']];
 case 'spread':return [[l('Phase mixing','相位混合程度'),fmt(100*s.mixing,0)+'%'],[l('Heater off · ripple','关加热器 · 剩余起伏'),fmt(100*noiseRatio(0))+'%'],[l('With mixing · ripple','混合后 · 剩余起伏'),fmt(100*noiseRatio(s.mixing))+'%']];
 case 'chirp':return [e,chirp,d];
 case 'xband':return [[l('X-band correction','X 波段修正程度'),fmt(100*s.linear,0)+'%'],[l('Edge residual','边缘能量残差'),fmt(linearize(1,s.linear)*1e3,1)+' keV'],e];
 case 'bc1':case 'bc2':return [d,i,[l('Total compression','累计压缩比'),fmt(s.C,2)+' ×']];
 case 'l2':return [e,[l('L2 energy gain','L2 能量增量'),fmt(s.energy-285)+' MeV'],loc];
 case 'l3':return [e,[l('RF power','微波功率流向'),l('Upstream','向上游')],[l('RF phase','微波相位行进方向'),l('Downstream','向下游')]];
 case 'sled':return [[l('RF output · rel.','相对射频输出'),fmt(gain(s.sledTime),2)],[l('Drive phase','驱动相位'),s.sledTime>=.68?'180°':'0°'],d];
 case 'k15':return [e,[l('K15 gain','K15 能量增量'),fmt(s.energy-1170)+' MeV'],[l('K15 · model','K15 · 示例梯度'),'25 MV/m']];
 case 'diagnose':return [[l('Difference / sum','差比和'),fmt(bpmSignal(s),3)],loc,[l('Example energy','示例能量'),fmt(s.energy/1000,2)+' GeV']];
 }
}
