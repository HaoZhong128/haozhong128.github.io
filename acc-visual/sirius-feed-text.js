import {feedStages,gate,emitted,SR,rigidity,tunes,deltaS} from './sirius-feed.js';
import {layout,section} from './sirius-feed-orbit.js';
import {rad} from './sirius-time.js';
const rows=[
 ['Emit from the filament gun','热阴极发射电子','The heater lets electrons escape from a cathode. The grid immediately downstream controls which electrons enter the accelerating field.','加热使电子从阴极表面逸出。紧靠阴极的栅极控制哪些电子进入加速电场。','EGun'],
 ['Select one source pulse','选取单次发射脉冲','Watch the grid open briefly. The Sirius linac model includes a 1 ns single-bunch example as well as a much longer multibunch setting.','观察栅极短暂开启。Sirius 直线模型包含 1 ns 单束团示例和更长的多束团模式。','1 ns'],
 ['Accelerate across the gun gap','穿过电子枪加速间隙','The anode draws electrons through a central opening. This example uses the documented 90 kV gun supply ceiling.','阳极引导电子穿过中心小孔。演示取公开电子枪电源上限 90 kV。','90 kV'],
 ['Measure the emitted charge','测量发射电荷','An integrating current transformer surrounds the beam pipe. Its response to the whole pulse gives charge even when individual electrons are unresolved.','积分电流互感器环绕束管。它读取整段脉冲的响应，得到总电荷。','ICT'],
 ['Use the 500 MHz subharmonic','用约 500 MHz 次谐波聚束','One gap applies a time-dependent voltage. Late electrons in amber gain speed while early electrons in green slow down.','腔隙施加随时间变化的电压。晚到的橙色电子加速，早到的绿色电子减速。','SHB'],
 ['Link two RF clocks','衔接两种射频时钟','Six cycles near 3 GHz fit into one period of the subharmonic buncher. The precompressed packet arrives inside the faster RF window.','次谐波预聚束器的一个周期内约有六个 3 GHz 周期。预压缩后的电子进入更短的射频时间窗。','6 ×'],
 ['Let arrival times converge','让到达时刻靠拢','Velocity differences narrow the packet during the drift. Magnetic lenses limit the transverse spreading of this low-energy beam.','漂移中，速度差使束团纵向收缩。磁透镜同时限制低能电子的横向扩散。','Lens'],
 ['Transfer into S-band buckets','进入 S 波段射频桶','The S-band buncher captures a short phase interval. The surrounding windings provide a longitudinal guide field.','S 波段聚束器捕获处于一小段相位区间内的电子。外侧绕组提供纵向引导磁场。','Bun'],
 ['Read the compressed packet','观察压缩后的束团','The green front and amber rear now occupy a shorter time span. The display follows a sample of the gun pulse.','绿色前沿与橙色后沿占据的时间缩短。动画跟踪枪脉冲中的一个示例片段。','Δt'],
 ['Guide the low-energy beam','约束低能束流','Solenoid packages surround the buncher and the first accelerating structure. Their axial fields couple horizontal and vertical motion.','螺线管包围聚束器和第一段加速结构。轴向磁场使水平与竖直运动相互耦合。','Slnd'],
 ['Follow one traveling crest','跟随一个行进的波峰','In the disk-loaded tube a traveling field gives a forward impulse to electrons arriving in the accelerating phase.','在盘荷加速管内，处于加速相位的电子受到沿前进方向的作用力。','S-band'],
 ['Accelerate in section one','第一段加速','The first of four accelerating structures takes the bunch to relativistic speed. Intermediate energies use a simplified equal-gain model.','四段加速结构中的第一段使电子接近光速。中间能量按等增益示例分配。','AccStr 1'],
 ['Add momentum in section two','第二段继续增加动量','The second structure adds energy with very little change in speed. The magnetic rigidity grows almost in proportion to energy.','第二段继续增加能量，速度变化已经很小。磁刚度近似随能量成比例增长。','AccStr 2'],
 ['Refocus with a triplet','三联四极磁铁再聚焦','The QF1–QD1–QF1 sequence alternates the focusing plane. Watch the two envelopes narrow at different positions.','QF1、QD1、QF1 依次改变聚焦平面。两种颜色的包络在不同位置收窄。','QF1'],
 ['Enter the third structure','进入第三段结构','The matched beam enters the third S-band section. Its momentum rises again while the bunch stays near the chosen RF phase.','匹配后的束流进入第三段 S 波段结构。束团保持在选定的射频相位附近，动量继续增加。','AccStr 3'],
 ['Reach 150 MeV','达到 150 MeV','The last structure completes the linac energy gain. The booster now requires a beam with the correct angle, size and arrival time.','末段结构完成直线加速。进入增强器前，束流的角度、尺寸和到达时刻还需满足匹配条件。','150 MeV'],
 ['Set the launch conditions','设定输运线入口条件','A second triplet and QF3 set the transverse beam conditions. Matching changes beam shape without supplying longitudinal energy.','第二组三联四极磁铁和 QF3 设定横向束流条件。匹配改变束流形状，纵向能量保持不变。','QF3'],
 ['Compare the exit charge','比较直线出口电荷','A second ICT samples the pulse ahead of the spectrometer. Comparing two integrated currents tests the transmission through the linac.','第二只积分互感器在分析磁铁前读取脉冲。对比前后电荷积分，可检查直线段传输效率。','ICT'],
 ['Choose the injection bend','选择注入偏转角','The spectrometer selects the 15° path into the linac-to-booster transfer line. The bend occurs only once at the LI–TB boundary.','分析磁铁将电子偏转 15°，送往增强器输运线。这块弯铁位于直线与低能线的边界。','Spect'],
 ['Read position without a screen','无需插屏即可测位置','The first pickup compares signals from opposite electrodes. The position can be measured while the beam stays in the transfer line.','首只位置监测器比较相对电极的信号。束流继续前进时就能测出束心位置。','BPM'],
 ['Prepare the dispersive section','准备进入色散段','The QD1–QF1 pair changes the beam size ahead of two slits. A corrector steers the central trajectory through their openings.','QD1、QF1 调整两道狭缝前的束斑尺寸，校正磁铁使中心轨迹通过开口。','QD1 · QF1'],
 ['Intercept the horizontal tails','截去水平方向的束尾','The spectrometer has separated different momenta horizontally. Two jaws stop rays outside the selected horizontal window.','分析磁铁在水平方向分开不同动量的电子。两片狭缝挡住选定水平窗口以外的轨迹。','SlitH'],
 ['Apply the vertical aperture','限制竖直孔径','The next pair of jaws restricts the vertical extent independently. Red points show where rejected rays stop.','下一对狭缝独立限制竖直尺寸。红点标出被阻挡轨迹的终点。','SlitV'],
 ['Begin the transfer bend','进入低能线第一弯','A second negative 15° bend carries the electrons farther from the linac axis. Two later bends turn in the opposite sense.','另一块负向 15° 弯铁使电子进一步偏离直线方向。后续两块弯铁的偏转方向相反。','TB B1'],
 ['Control the drift entrance','控制长漂移入口','QD2A and QF2A set the slopes carried into the central drift. The beam evolves for several meters before the next pair.','QD2A 和 QF2A 设置进入中央漂移段时的发散角。经过数米漂移后，电子到达下一组透镜。','QD2A'],
 ['Catch the diverging rays','收拢漂移后的束流','The downstream QF2B–QD2B pair refocuses the beam. The two transverse widths reach their minima at different stations.','下游 QF2B、QD2B 使束流再次聚焦。两个平面的束宽在不同站位达到最小值。','QD2B'],
 ['Reverse the bend sense','反向偏转','The second TB dipole bends by +15°. The downstream optics must also control position errors caused by momentum spread.','低能线第二块弯铁正向偏转 15°。下游光学还要控制动量分散带来的位置差。','TB B2'],
 ['Complete the three-bend line','完成低能线三次偏转','The third TB magnet adds another +15°. Together with the initial spectrometer these bends restore the original heading before the septum.','第三块低能弯铁再正向偏转 15°。连同最初的分析磁铁，四次转向使隔板前方向恢复到直线方向。','TB B3'],
 ['Distinguish charge from timing','分辨电荷与时序','A fast current transformer resolves the pulse shape. The nearby integrating transformer measures its area.','快电流互感器分辨脉冲形状，邻近的积分互感器测量波形面积。','FCT · ICT'],
 ['Remove an unwanted tilt','校正束斑倾斜','The skew quadrupole is rotated relative to the regular lenses. A horizontal offset can now produce a vertical kick and vice versa.','斜四极磁铁相对常规透镜转过角度。水平偏移可以产生竖直偏转，竖直偏移也会引起水平响应。','QS'],
 ['Pass the booster septum','穿过增强器隔板','A 0.50 m septum bends the trajectory by 21.75°. The incoming bunch emerges inside the nominal booster orbit.','0.50 m 隔板磁铁将轨迹偏转 21.75°。新束团从增强器参考轨道内侧进入。','InjSept'],
 ['Approach the orbit through QF','经过 QF 靠近轨道','The incoming trajectory starts about 30 mm inside the reference path. Its angle and the first quadrupole bring it toward the central orbit.','入射轨迹从参考轨道内侧约 30 mm 处开始。初始角度和第一只四极磁铁使它逐步靠近中心轨道。','QF'],
 ['Cancel the incoming angle','抵消入射角','The short injection kicker acts as the bunch approaches the reference orbit. Its field pulse removes the residual angle.','束团靠近参考轨道时，短注入踢铁发出磁场脉冲，抵消剩余角度。','InjKckr'],
 ['Clear the kicker for the next turn','下一圈到达前撤去脉冲','The beam leaves on the booster orbit. The injection field must be gone by the time the electrons return.','电子沿增强器轨道离开。再次经过注入区时，注入踢铁的脉冲应已消失。','BO'],
 ['Inspect a combined-function bend','观察联合功能弯铁','The first of fifty booster dipoles turns the beam through 7.2°. Its shaped poles also provide transverse focusing terms.','增强器的第一块弯铁使束流转过 7.2°。全环共有五十块，磁极形状还提供横向聚焦分量。','7.2°'],
 ['Resolve the field gradient','分辨磁场梯度','A change in field across the gap makes the angular kick depend on transverse position. The colored rows indicate the local field variation.','间隙内磁场随横向位置变化，粒子得到的偏转角因位置而异。彩色行列表示局部场差异。','∂B/∂x'],
 ['Correct momentum-dependent focus','修正随动量变化的聚焦','At nonzero dispersion, a sextupole produces a different effective focusing strength for particles of different momenta.','在色散不为零的位置，六极磁铁为不同动量的电子提供不同的等效聚焦强度。','SF'],
 ['Excite a tune measurement','激发工作点测量信号','A weak transverse excitation creates a measurable oscillation for a diagnostic cycle. The orbit pickup downstream samples the response.','诊断周期中的弱横向激励产生可测振荡。下游位置监测器随后读取响应。','TuneShkr'],
 ['Alternate the gradient','交替梯度','A QD lens and the next combined-function bend form part of the modified FODO lattice. The two envelope colors exchange width.','QD 透镜和后续联合功能弯铁构成改进 FODO 磁格的一部分。两种颜色的包络交替变宽与变窄。','QD'],
 ['Repeat the booster cell','沿增强器重复磁格','The bend pattern repeats fifty times in 496.78745 m. Separate correctors and sextupoles occupy selected drifts.','496.78745 m 周长内重复五十次弯转单元。校正磁铁和六极磁铁分布在选定的漂移段内。','BO'],
 ['Measure a fractional tune','测量工作点小数部分','The turn-by-turn displacement reveals the number of oscillations per turn modulo one. Nominal tunes differ in the two planes.','逐圈位置揭示每圈振荡次数的小数部分。水平和竖直两个平面的标称工作点不同。','TunePkup'],
 ['Enter the five-cell cavity','进入五腔射频结构','The PETRA-type five-cell cavity runs near 500 MHz. Each gap contributes to the energy transfer at the appropriate phase.','PETRA 型五腔结构工作在约 500 MHz。电子在合适的相位通过各个间隙，逐段获得能量。','P5Cav'],
 ['Choose the accelerating phase','选择加速相位','The voltage sampled at arrival sets the energy gained on this pass. During the ramp it must also cover synchrotron radiation loss.','到达相位决定这一次通过时实际获得的能量。升能期间，射频还要补偿同步辐射损失。','RF'],
 ['Two rings in one tunnel','同一隧道中的两个环','The booster follows the inner circumference and the storage ring sits outside it. The rings have different revolution periods but share an RF reference.','增强器沿内圈布置，储存环在外圈。两环的回转周期不同，共用射频参考。','BO · SI'],
 ['Ramp the same stored packet','同一份束流逐圈升能','RF voltage and bending fields rise together. The nominal 2 Hz cycle includes an approximately 300 ms energy ramp, shown in a few turns.','射频电压和弯转磁场同步上升。标称 2 Hz 周期含约 300 ms 升能过程，动画将其压缩到少数几圈。','2 Hz'],
 ['Watch the circulating current','观察循环电流','A DC transformer measures charge times revolution frequency. This measurement can track survival through the booster ramp.','直流互感器测得的电流等于环内电荷乘以回转频率。由此可以跟踪升能期间保留下来的电荷。','DCCT'],
 ['Approach 3 GeV','接近 3 GeV','Radiation loss rises as the fourth power of energy at fixed curvature. The booster RF model approaches its 950 kV ceiling.','在固定曲率下，辐射损失随能量四次方增加。增强器射频模型接近 950 kV 上限。','3 GeV'],
 ['Change the QD ramp near extraction','引出前调整 QD 电流','In a published Sirius study a small change to the QD ramp brought the fractional tunes together about 1 ms before extraction.','在 Sirius 的一项已发表实验中，研究人员微调 QD 电流，在引出前约 1 ms 使两个平面的工作点小数部分相互靠近。','QD'],
 ['Approach the coupling resonance','接近耦合共振','With transverse coupling, the two measured normal-mode tunes approach one another and split again. The modes exchange their dominant planes.','存在横向耦合时，两条测得的本征模式工作点先靠近再分开。两个模式分别占主导的平面发生交换。','ν₁ · ν₂'],
 ['Exchange transverse emittances','交换横向发射度','The blue bunch narrows horizontally and grows vertically. The amber outline preserves the original footprint for comparison.','蓝色束团在水平方向收窄、竖直方向变高。橙色轮廓保留原来的束斑，便于比较。','TEE'],
 ['Fit the nonlinear kicker window','减小非线性踢铁处的展宽','A narrower horizontal footprint samples a smaller range of the downstream nonlinear kick. The vertical aperture still limits the acceptable exchange.','水平束斑缩小后，电子在下游非线性踢铁中经历的踢角差减小。交换程度还受竖直孔径限制。','σₓ'],
 ['Launch toward the extraction channel','启动引出偏转','The extraction kicker changes the trajectory angle. The displacement grows through the following booster bend.','引出踢铁先改变轨迹角度。经过后面的增强器弯铁，轨迹的横向位移逐渐增大。','EjeKckr'],
 ['Convert angle to displacement','从角度到位移','One booster bend separates the kicker and thin extraction septum. Compare the displaced path with the green reference.','踢铁和薄引出隔板之间隔着一块增强器弯铁。对照绿色参考线观察引出轨迹逐步分离。','B'],
 ['Arrive beyond the blade','到达隔板外侧','The extracted pulse reaches the side facing the outer storage ring. The nominal circulating orbit stays on the other side of the blade.','引出脉冲到达朝向外圈储存环的一侧。原循环轨道留在隔板另一边。','Δx'],
 ['Cross the thin extraction septum','经过薄引出隔板','The first 0.5773 m unit bends the displaced electrons by 3.6° away from the booster. The thin partition leaves room for the neighboring orbit.','第一块 0.5773 m 的隔板磁铁朝增强器外侧偏转 3.6°。薄隔板为邻近的循环轨道留出空间。','EjeSeptF'],
 ['Add the thick septum bend','厚引出隔板继续转向','The next unit adds another 3.6° in the same sense. The pulse now follows the 26.893 m transfer line to the storage ring.','第二块磁铁同向追加 3.6°。电子脉冲沿总长约 26.893 m 的高能输运线前往储存环。','EjeSeptG'],
 ['Check extracted charge','检查引出电荷','The first BTS current transformer samples charge after extraction. It provides a reference for the second ICT near the end.','高能线第一只积分互感器测量引出后的电荷，作为靠近末端的第二只互感器的比较基准。','ICT'],
 ['Image a separate YAG shot','用独立脉冲拍摄束斑','In the 2022 study a scan at the first BTS screen showed a horizontal size reduction by about 1.5×. Each of these synthetic shots is intercepted separately. The corrected image uses 0.25 mm per division. Orange shows the first profile and teal the current one.','2022 年的研究在高能线首块诊断屏上扫描，水平束宽减至原来的约三分之二。逐次截取独立脉冲，以合成束斑作比较。校正投影后每格为 0.25 mm，橙色为首发轮廓，青色为本发。','YAG'],
 ['Retract the diagnostic screen','撤回诊断屏','The YAG screen clears the vacuum path. The next full-energy beam passes through QF1B toward the first transfer bend.','YAG 屏撤出束流通道。下一份满能量束流经过 QF1B，前往高能线第一弯。','QF1B'],
 ['Begin the return bend','开始转向外环切线','The first BTS dipole turns toward the receiving tangent. The edge-field slices gradually change the local curvature.','高能线第一块弯铁开始转向接收环切线。两端的边缘场使局部曲率逐渐变化。','BTS B1'],
 ['Turn again between lenses','在透镜之间再次偏转','The second bend adds another 5.01°. Lenses upstream and downstream shape the momentum-dependent spread.','第二块弯铁再偏转约 5.01°。前后的透镜共同控制动量差造成的轨迹分散。','BTS B2'],
 ['Complete the three main bends','完成三块主弯铁的转向','The third BTS dipole finishes the main bending sequence. Three injection septa still separate this line from the storage orbit.','高能线第三块主弯铁完成主体转向。抵达储存轨道前还需经过三块注入隔板。','BTS B3'],
 ['Synchronize 828 and 864 slots','同步 828 与 864 个槽位','The shared RF clock advances 828 periods in one booster turn. The storage ring has 864 slots. The relative labels repeat after 24 booster turns.','增强器一圈经过 828 个共用射频周期，储存环有 864 个槽位。两者相对编号经过 24 个增强器周期重复。','FCT'],
 ['Enter the first thick septum','进入第一块厚注入隔板','The first thick injection magnet bends the beam 3.6° toward the storage orbit. A short drift separates it from the second magnet.','第一块厚注入隔板向储存轨道偏转 3.6°。经过一段短漂移，电子抵达下一块磁铁。','InjSeptG 1'],
 ['Pass the second thick septum','通过第二块厚注入隔板','Another 3.6° bend reduces the approach angle. The beam remains on the inner side of the storage orbit.','再偏转 3.6° 后，接近储存环的夹角减小。此时束流仍在储存轨道内侧。','InjSeptG 2'],
 ['Enter the final thin septum','进入末端薄注入隔板','The 0.50 m thin septum contributes a 3.118° turn. At the exit a few millimeters of steering matter to the later nonlinear kick.','末端薄隔板长 0.50 m，偏转 3.118°。出口处毫米量级的位置差会影响后续非线性踢角。','InjSeptF'],
 ['Launch into the receiving straight','进入储存环注入直线节','The trajectory uses the published nonlinear-kicker design example. It leaves the blade 19.35 mm inward with a 2.84 mrad slope toward the reference orbit.','轨迹采用公开的非线性踢铁设计示例。电子在参考轨道内侧 19.35 mm 处离开隔板，并以 2.84 mrad 斜率朝参考轨道靠近。','SI']
];
export const feedText=Object.fromEntries(feedStages.map((id,i)=>[id,rows[i]]));
const fmt=(v,n=2,u='')=>(Math.abs(v)<.5*10**-n?0:v).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {i,x,t,E,f,p,ex,delay,dtime}=s;
 const e=[l('Energy','能量'),E<1?fmt(E*1e3,1,'keV'):fmt(E,2,'MeV')];
 const pos=[l('Station','里程'),fmt(p.wrap(x),2,'m')];
 const rigidityLine=['Bρ',fmt(rigidity(E),3,'T m')],time=[l('Sample span','示例时宽'),fmt(s.span,1,'ps')];
 const cap=[l('RF voltage','射频电压'),fmt(s.voltage,1,'kV')],u=['U₀',fmt(s.loss,s.loss<1?3:1,'keV')];
 const off=[l('Offset','偏移'),fmt(s.off*1000,2,'mm')];
 if(i===0)return [[l('Gun','电子枪'),l('Thermionic','热阴极')],[l('Emission','发射比例'),fmt(t*100,1,'%')],['LI','EGun']];
 if(i===1)return [[l('Example','示例'),'1 ns'],[l('Gate','门控'),fmt(100*gate(delay),1,'%')],[l('Transmitted','累计通过'),fmt(100*emitted(delay),1,'%')]];
 if(i===2)return [e,['HV','90 kV'],['v / c',fmt(s.beta,4)]];
 if(i<9)return [e,time,[l('Period','周期'),fmt(SR.period,3,'ns')]];
 if(i<18)return [e,pos,['v / c',fmt(s.beta,7)]];
 if(i===57)return [[l('Shot','独立取样'),s.f<.64?'—':(s.scanIndex+1)+' / 17'],['σₓ',s.f<.64?'—':fmt(s.shot.rms[0],3,'mm')],['σᵧ',s.f<.64?'—':fmt(s.shot.rms[1],3,'mm')]];
 if(i<30||i>=54&&i<65)return i===62?[['BO','828'],['SI','864'],[l('Beat','重复周期'),l('24 turns','24 圈')]]:[pos,e,[l('Plan angle','平面方位角'),fmt(s.heading/rad,3,'°')]];
 if(i<34||i>=51&&i<54)return [pos,e,off];
 if(i<41)return [pos,e,rigidityLine];
 if(i===42)return [cap,[l('Sampled gain','本次增能'),fmt(s.voltage*Math.cos(Math.PI*(2*t-1)),1,'keV')],u];
 if(i===46)return [e,[l('Needed / turn','每圈所需'),fmt(s.need,1,'keV')],cap];
 if(i<43)return [e,cap,u];
 if(i<47)return [e,[l('Ramp','升能'),fmt(s.elapsed,1,'ms')],[l('Mean B','平均磁场'),fmt(s.field,3,'T')]];
 if(i<49)return [[l('To extraction','距引出'),fmt(-dtime,2,'ms')],['ν₁',fmt(tunes(dtime)[0],4)],['ν₂',fmt(tunes(dtime)[1],4)]];
 if(i<51)return [['σₓ / σₓ₀',fmt(ex.h,3)],['σᵧ / σₓ₀',fmt(ex.v*.88,3)],[l('Exchange','交换比例'),fmt(100*ex.fraction,1,'%')]];
 return [e,[l('To exit','距出口'),fmt(p.C-x,3,'m')],[l('Inward','向内'),fmt(1000*s.point[2],2,'mm')]];
}
