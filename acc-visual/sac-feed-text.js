import {allFeedStages,gate,trigger,SACLA,pulsePeak,rfEnvelope,csr,dba} from './sac-feed.js';
import {BC1,BC2,BC3,BC4,mid,dogleg,columns} from './sac-feed-orbit.js';
import {rad,lerp} from './sac-time.js';
const rows=[
 ['Heat a single crystal','加热单晶阴极','SACLA uses a 3 mm cerium hexaboride cathode. At about 1500 °C the hot surface can supply electrons without a drive laser.','SACLA 采用直径 3 mm 的六硼化铈单晶阴极。加热到约 1500 °C 时，表面可以通过热发射提供电子。','CeB₆'],
 ['Apply a high-voltage pulse','施加高压脉冲','A pulsed 500 kV field extracts electrons. The gun emits for about three microseconds, much longer than the useful slice.','脉冲式 500 kV 电场把电子引出。枪的发射时间约为 3 微秒，远长于实际需要的片段。','500 kV'],
 ['Sense the current','感应电子束电流','The electron pulse threads a current transformer. It induces a signal without hitting a screen. The long central region provides a useful time window.','电子脉冲从电流互感器中央穿过，无需撞击荧光屏就能感应出信号。长脉冲的中部可用来选取时间窗。','CT'],
 ['Deflect unwanted electrons','偏开多余电子','Outside the selected time interval the chopper sends electrons away from the aperture. The red traces end at the collimator.','在选定的时间窗以外，切束器让电子偏离通孔。红色轨迹在准直器处终止。','Chopper'],
 ['Select a nanosecond','截取一纳秒','The brief on-axis passage selects about one nanosecond from the longer pulse. The aperture also removes part of the transverse halo.','短暂开放的轴上通道从长脉冲中央截取约 1 ns。孔径还挡住一部分横向束晕。','1 ns'],
 ['Give the tail more energy','增加束尾的相对能量','A 238 MHz subharmonic buncher changes energy with arrival time. The early teal electrons leave with less energy than the late orange electrons.','238 MHz 次谐波聚束腔让获得的能量随到达时间改变。先到的青色电子出腔能量低，后到的橙色电子出腔能量高。','SHB'],
 ['Decelerate while bunching','边减速边聚束','The same cavity reduces the reference energy from 500 to about 400 keV. At this energy a small energy change also produces a noticeable change of speed.','同一只腔使参考能量从 500 keV 降至约 400 keV。此时小幅能量变化也能造成明显的速度差。','400 keV'],
 ['Shorten the pulse in a drift','漂移时压缩脉冲','The faster tail catches the slower head between cavities. The three colours label arrival order within one pulse.','腔间漂移时，较快的束尾追上较慢的束头。三种颜色表示同一脉冲内的到达先后。','Δt'],
 ['Raise the energy near 1 MeV','把能量升到约 1 MeV','The 476 MHz booster reduces the influence of space charge as the electrons crowd together. Velocity bunching continues into the next drift.','476 MHz 提升腔提高电子能量，减弱密集电子间空间电荷的影响。速度聚束在后续漂移段继续。','476 MHz'],
 ['Remove RF curvature','校正射频曲率','The L-band correction cavity runs at a decelerating phase. Its third-harmonic curvature offsets the leading nonlinear term from the booster.','L 波段校正腔在减速相位工作。它相对提升腔的三次谐波曲率可以抵消主要的非线性项。','L-COR'],
 ['Compensate the local field','补偿环境磁场','At low momentum a small stray field can displace the beam. Long correction coils around the injector reduce the effect of the ambient magnetic field.','电子动量较低时，微弱的杂散磁场也会使束流偏移。包围注入段的长线圈用于减小环境磁场的影响。','B⊥'],
 ['Capture in an L-band structure','进入 L 波段驻波结构','The first 1428 MHz alternating periodic structure completes velocity bunching. Each structure has eighteen accelerating cells and a central coupler cell.','第一根 1428 MHz 交替周期驻波结构完成速度聚束。每根结构有 18 个加速腔格和一个中心耦合腔格。','L-APS'],
 ['Balance the coupling ports','平衡耦合口两侧的场','A matching port opposite the RF input improves field symmetry. The low-energy beam then experiences less transverse deflection in the coupler.','射频输入口对面设置补偿口，使电场分布更加对称，从而减小低能电子在耦合腔格内的横向偏转。','π / 2'],
 ['Set a head-to-tail energy slope','建立头尾能量斜率','Two L-band structures raise the energy to roughly 35 MeV. Off-crest acceleration also prepares the higher-energy tail needed for magnetic compression.','两根 L 波段结构把束流升到约 35 MeV。偏离波峰加速，还能让束尾能量更高，为磁压缩做准备。','35 MeV'],
 ['Straighten the energy profile','修直纵向能量分布','The 5712 MHz correction structure compensates RF and compressor nonlinearities. The injector delivers a bunch near 30 MeV.','5712 MHz 校正结构补偿射频和磁压缩带来的非线性。注入器输出约 30 MeV 的束团。','C-COR'],
 ['Read the arrival phase','读取束团到达相位','The bunch excites a cavity signal in the arrival-time monitor. Comparing its phase with a reference gives a precise timing error.','束团在到达时间监测腔中激起信号。与参考相位比较，可以测出束团到达时刻的偏差。','BATM'],
 ['Start the first magnetic fold','进入第一组磁压缩器','The four dipoles of BC1 bend the trajectory into a chicane. With the chosen chirp the higher-energy tail takes a shorter path.','BC1 的四块弯铁形成一条折线路径。配合预先设定的能量斜率，高能束尾走过的路更短。','BC1'],
 ['Spread momenta across the pipe','让不同动量的电子横向分开','The middle of the chicane has horizontal dispersion. The higher-energy ray bends less than the lower-energy ray.','折线中部存在水平色散。能量较高的电子弯转较少，能量较低的电子弯转较多。','η'],
 ['Select the useful core','选择可用的束团核心','The BC1 energy slit removes electrons near the longitudinal extremes. An illustrative 250 pC core continues toward the XFEL.','BC1 能量狭缝挡住纵向分布两端的一部分电子。示例让约 250 pC 的核心继续向自由电子激光段前进。','δ'],
 ['Exit with a shorter bunch','以更短的束团出射','The last pair restores the straight direction. A 9 ps input narrows to about 3 ps in this example without an energy gain in the bends.','后两块弯铁恢复直行方向。示例将 9 ps 缩短至约 3 ps，弯铁内不增加束流能量。','3 ps'],
 ['Feed eight S-band columns','驱动八根 S 波段加速管','Four stations each power two 3 m S-band structures. Their 2856 MHz field accelerates the compressed bunch.','四组射频站各自驱动两根 3 m 的 S 波段结构。2856 MHz 加速场继续给压缩后的束团升能。','S band'],
 ['Reset the chirp for BC2','重设第二级所需的能量斜率','The S-band phase is offset from the crest. The reference energy rises to about 400 MeV while the tail gains more energy than the head.','S 波段相位偏离波峰。参考能量升至约 400 MeV，束尾获得的能量比束头更多。','400 MeV'],
 ['Enter the second chicane','进入第二组压缩器','BC2 uses a smaller bending angle and a longer drift. Its longitudinal dispersion remains strong enough to compress a picosecond bunch.','BC2 采用更小的偏转角和更长的漂移距离，仍可获得足够的纵向色散来压缩皮秒束团。','3.13°'],
 ['Exchange energy for arrival time','把能量差转成到达时差','A momentum offset changes the arrival time through the chicane. Positive offsets bring the late slices closer to the centre.','压缩器内，动量偏差改变飞行时间。较晚到达而动量较高的切片向束团中部靠拢。','R₅₆'],
 ['Enter the femtosecond range','进入飞秒范围','The reference trajectory is straight again. This illustrative second compression leaves a width of about 300 fs.','参考轨道恢复直线。第二级示例压缩把脉宽缩短至约 300 fs。','300 fs'],
 ['Inspect a choke-mode cell','观察扼流式加速腔格','The radial choke confines the accelerating mode. Higher-order wakefields can propagate toward an absorbing silicon carbide ring.','径向扼流结构约束加速模式，高阶尾场则可以向外传播，到达用于吸收能量的碳化硅环。','SiC'],
 ['Compress a microwave pulse','压缩微波功率脉冲','Two resonant cavities store energy from the klystron. Reversing the drive phase near 2 µs releases a strong peak into the C-band structures.','两只谐振腔储存速调管送来的能量。约 2 µs 时翻转驱动相位，将高功率峰送入 C 波段结构。','SLED'],
 ['Use the first twelve C-band units','前十二组 C 波段单元','Each unit feeds two 1.8 m structures. The first twelve units work off crest upstream of the last magnetic compressor.','每组单元驱动两根 1.8 m 加速管。前十二组在末级磁压缩之前偏离波峰工作。','5712 MHz'],
 ['Prepare the final compression','准备最后一级压缩','The bunch reaches about 1.4 GeV. The C-band phase sets the energy slope across a bunch already only a fraction of a picosecond long.','束团升到约 1.4 GeV。此时脉宽已经小于 1 ps，C 波段相位决定其头尾能量斜率。','1.4 GeV'],
 ['Enter BC3','进入末级压缩器','The last chicane uses small bends. Its weaker longitudinal dispersion acts on the steeper momentum slope prepared upstream.','末级压缩器的弯角更小。上游形成的动量斜率更陡，因此较小的纵向色散也能继续压缩。','1.41°'],
 ['Match the residual dispersion','匹配剩余色散','Quadrupoles near the dispersive centre help control momentum-dependent orbit offsets. The plotted separation is magnified.','色散区中部的四极铁帮助控制不同动量电子的轨道偏移。示例放大了轨迹间距。','BC3 · Q'],
 ['Sense coherent radiation','感应相干同步辐射','A short bunch emits strong coherent radiation at wavelengths comparable to or longer than its length. The BC3 signal can help optimise compression.','波长接近或大于束长时，短束团可产生明显的相干同步辐射。BC3 的辐射信号可用于优化压缩。','CSR'],
 ['Reach kiloampere peak current','达到千安量级峰值电流','The example retains 250 pC in an 18 fs full width at half maximum. A Gaussian profile gives a peak current of about 13 kA.','示例束团带电量 250 pC，半高全宽 18 fs。若采用高斯分布，峰值电流约为 13 kA。','18 fs'],
 ['Streak a diagnostic bunch','偏转独立的诊断束团','During a diagnostic shot, a transverse RF field sends earlier and later slices in opposite directions. The spatial offset encodes time.','独立诊断脉冲经过横向射频场时，先到和后到的切片向相反方向偏转。空间位置由此携带时间信息。','RF-TDS'],
 ['Read the diagnostic screen','读取诊断屏','The inserted screen intercepts the test shot. Its elongated image reveals the time profile after calibration. The spatial scale here is enlarged.','插入的观测屏截住测试脉冲。标定后可以从拉长的光斑读取时间分布。图中横向尺寸经过放大。','YAG'],
 ['Return to user pulses','恢复用户供束','The screen retracts and the streaking field is off. A fresh, undeflected pulse can now continue into the main accelerator.','观测屏撤出，横向偏转场关闭。下一束未受偏转的电子沿轴线继续进入主加速段。','RF off'],
 ['Accelerate near the crest','回到波峰附近加速','After BC3 the first twelve of the remaining 52 C-band units bring the reference energy near 3 GeV. Little additional chirp is needed.','BC3 后还有 52 组 C 波段单元。先经过其中的十二组，参考能量接近 3 GeV，此时无需再建立很大的头尾斜率。','3 GeV'],
 ['Take an intermediate energy reading','测量中段能量','A shallow chicane near 3 GeV creates an energy-sensitive orbit offset. The angle is much smaller than in BC1, BC2 or BC3.','3 GeV 附近的小折线形成对能量敏感的横向偏移。弯角远小于前三组磁压缩器。','0.16°'],
 ['Restore the main axis','回到主轴线','The exit pair cancels the orbit offset. The next acceleration bank receives a beam parallel to the original axis.','出口的一对弯铁消除轨道偏移。进入下一组加速管时，电子沿主轴线前进。','ΔE'],
 ['Reach the lower pulse energy','达到较低的脉冲能量','A common group of C-band stations brings both pulse types to 6.5 GeV in this example. Additional stations can be selected separately.','在这组示例中，共用的 C 波段单元把两种脉冲都加速到 6.5 GeV，后面的单元可以单独选择。','6.5 GeV'],
 ['Choose a destination every pulse','逐个脉冲选择目的地','The main accelerator runs at 60 Hz in the example. Alternating requests send 30 pulses per second to each hard X-ray line.','示例采用 60 Hz 主直线频率。逐脉冲交替分配时，两条硬 X 射线支路各得到每秒 30 个脉冲。','60 Hz'],
 ['Gate the final stations','按需触发末段射频站','Some C-band stations are triggered at half rate. The selected BL2 pulse coasts through them. The alternate BL3 pulse receives another 1.3 GeV.','部分 C 波段站按一半频率触发。当前的 BL2 束团从中滑行通过，相邻的 BL3 束团则额外获得 1.3 GeV。','30 Hz'],
 ['Meet the three-way switch','到达三向分束开关','The pulsed magnet chooses BL2, straight BL3 or the SPring-8 transfer. The adjacent soft X-ray line BL1 has its own SCSS+ accelerator.','脉冲磁铁可选择 BL2、直行的 BL3 或通往 SPring-8 的输运线。旁边的软 X 射线 BL1 使用独立的 SCSS+ 加速器。','XSBT'],
 ['Kick the 6.5 GeV pulse','偏转 6.5 GeV 脉冲','For BL2 the kicker turns the bunch by 1.5°. The other two tracks indicate possible directions for different pulses.','选择 BL2 时，踢铁使束团偏转 1.5°。另外两条轨迹表示其他脉冲可能选择的方向。','+1.5°'],
 ['Separate the outgoing paths','拉开三个出口','A short drift turns an angular difference into physical separation. The next DC magnets can act on the side branches independently.','短漂移把不同的出射角转换成实际间距。后面的直流弯铁便能分别作用于侧向支路。','Δz'],
 ['Complete the first achromat','完成第一组双弯消色散','A second 1.5° magnet increases the heading to 3°. A quadrupole between the bends controls the horizontal dispersion.','第二块 1.5° 弯铁使方向角达到 3°。弯铁之间的四极铁帮助控制水平色散。','DBA 1'],
 ['Preserve the transverse match','维持横向匹配','The matched first double-bend achromat brings the dispersion near zero. The reference orbit continues diagonally across the hall.','第一组双弯消色散结构匹配后，色散接近零。参考轨道仍沿斜向穿过大厅。','η'],
 ['Advance the horizontal phase','推进水平振荡相位','Eleven quadrupoles between the two achromats tune the horizontal phase advance. The target is half an oscillation.','两组消色散结构之间的十一块四极铁调节水平相位推进，目标是半个振荡周期。','π'],
 ['Reverse a coherent orbit error','让相干轨道误差反向','Transport through a phase advance of π reverses a first-order deviation in normalised phase space. This prepares cancellation of the CSR-driven kick.','归一化相空间推进 π 后，一阶轨道偏差反向，为抵消相干同步辐射引起的偏转做准备。','CSR'],
 ['Bend back toward the axis','向主轴方向回转','The third 1.5° bend turns the beam toward the original direction. Its optics mirror the first pair.','第三块弯铁向相反方向偏转 1.5°，使轨迹朝原方向回转。后半段光学与前半段对应。','DBA 2'],
 ['Reduce the residual kick','减小剩余偏转','With matched optics, kicks produced in the second achromat oppose the transported error from the first. A phase error leaves a residual.','光学匹配时，第二组弯铁产生的偏转可以抵消第一组传来的误差。相位不准时，出口仍会留下偏差。','Δx′'],
 ['Run parallel to BL3','与 BL3 平行前进','The last dipole removes the remaining angle. This reconstruction places BL2 about three metres beside BL3, with both beams pointing forward.','最后一块弯铁消除剩余夹角。按公开布局拟合后，BL2 与 BL3 相距约 3 m，出射方向相同。','3 m'],
 ['Control the flight time','控制不同动量的飞行时间','The two-achromat transport is tuned close to zero longitudinal dispersion. This limits changes to an already short electron bunch.','双消色散输运段把纵向色散调到接近零，减小输运对极短束团的影响。','R₅₆'],
 ['Match into BL2','匹配 BL2 入口','Quadrupoles set the incoming size and divergence. Position monitors check that the electron trajectory coincides with the magnetic axis.','四极铁调节入射束斑和发散角。位置探头检查电子轨迹是否落在磁轴上。','BL2 · Q'],
 ['Deliver the BL2 pulse','送达 BL2 波荡器','The 6.5 GeV bunch enters the first in-vacuum undulator. The following section uses an example photon energy of 7 keV.','6.5 GeV 的电子束团进入第一段真空内波荡器。后续示例的光子能量为 7 keV。','BL2'],
 ['Take the next pulse','切换到下一脉冲','One 60 Hz clock interval later, the additional RF stations have supplied a fresh 7.8 GeV bunch for BL3.','一个 60 Hz 触发间隔后，附加的射频站已为新的 BL3 束团提供能量。它到达开关时为 7.8 GeV。','7.8 GeV'],
 ['Leave the kicker off','保持踢铁零偏转','The BL3 pulse crosses the central passage without a switching kick. The side paths remain clear.','BL3 束团通过中央通道时，分束踢铁不施加偏转。两侧通道保持空闲。','0°'],
 ['Clear the side magnets','通过两侧直流弯铁之间','The bunch remains on the central axis while the DC magnets sit on the two separated trajectories.','两侧直流弯铁位于已经分开的支路上。当前束团继续沿中央轴线通过。','DC'],
 ['Enter the BL3 spectrometer','进入 BL3 测能段','A weak chicane creates a dispersive position for energy analysis. It also separates unwanted electrons accelerated by the C-band fields.','小角度折线提供带色散的测能位置，还能让 C 波段场意外加速的电子与主束分开。','0.362°'],
 ['Remove dark current','截去暗电流','Electrons emitted by surfaces in a strong RF field can have a different energy. A slit intercepts the displaced trajectories shown in red.','强射频场可使金属表面发射额外电子。它们的能量与主束不同，红色偏离轨迹会被狭缝截住。','Δp'],
 ['Account for extra path length','计入额外路程','The BL3 chicane has about −0.75 mm of longitudinal dispersion. An energy offset produces a small but important arrival-time change.','BL3 折线段的纵向色散约为 −0.75 mm。能量偏差会引起虽小却重要的到达时刻变化。','R₅₆'],
 ['Set a separate compression point','单独选择压缩工作点','BL3 and BL2 have different longitudinal transport. The upstream timing and phase settings can be selected pulse by pulse to optimise each line.','BL3 与 BL2 的纵向输运不同。上游时序与射频相位可以逐脉冲切换，为各自支路选择合适的压缩设置。','ΔE'],
 ['Check the accepted core','检查通过的核心','The transmission monitor samples charge after the energy selection. Only the accepted pulse continues to the undulator line.','能量选择后的监测器读取通过的电荷。只有得到接收的束团进入后面的波荡器线。','CT'],
 ['Match into BL3','匹配 BL3 入口','The final quadrupoles and pickups align the high-energy bunch with the straight undulator line.','最后一组四极铁和位置探头使高能束团与直行的波荡器线对准。','BL3 · Q'],
 ['Deliver the BL3 pulse','送达 BL3 波荡器','The 7.8 GeV example enters the first BL3 undulator. The experiment downstream uses a photon energy of 10.01 keV.','示例中的 7.8 GeV 束团进入 BL3 第一段波荡器。下游实验采用 10.01 keV 的光子能量。','BL3']
];
export const feedText=Object.fromEntries(allFeedStages.map((id,i)=>[id,rows[i]]));
const fmt=(a,n,u='')=>(Math.abs(a)<.5*10**-n?0:a).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {idx,i,x,t,E,span,charge,heading,phase}=s;
 const e=[l('Kinetic energy','动能'),E<1?fmt(E*1e3,1,'keV'):E<1000?fmt(E,2,'MeV'):fmt(E/1000,3,'GeV')];
 const z=[l('Lateral offset','侧向偏移'),fmt(s.point[2],4,'m')],y=[l('Heading','方向角'),fmt(heading/rad,3,'°')];
 const a=[l('Projected x','纵向坐标'),fmt(x,2,'m')],d=[l('Width example','示例脉宽'),span<1?fmt(span*1000,1,'fs'):fmt(span,2,'ps')];
 const q=[l('Charge example','示例电荷'),fmt(charge,1,'pC')],p=[l('Peak estimate','估计峰值'),fmt(pulsePeak(charge,span)*.001,1,'kA')];
 if(idx===2&&i>=3&&i<=7)return [z,[l('Phase advance','相位推进'),fmt(phase/rad,1,'°')],[l('Residual kick','剩余偏转'),fmt(csr(x)[1],3)]];
 if(idx===2&&i===11||idx===3&&i===9)return [e,d,q];
 if(idx===3&&i===0)return [e,[l('Time step','脉冲间隔'),'16.67 ms'],[l('Line rate','支路频率'),'30 Hz']];
 if(idx===3&&i>=3&&i<=6)return [e,z,[l('Dispersion','纵向色散'),'−0.75 mm']];
 if(idx)return [e,z,y];
 if(i===0)return [[l('Crystal','阴极材料'),'CeB₆'],[l('Diameter','直径'),'3 mm'],[l('Temperature','温度'),'≈1500 °C']];
 if(i<=2)return [e,[l('Speed','速度'),fmt(s.beta,4,'c')],[l('Gun pulse','枪脉冲时宽'),'3 µs']];
 if(i<=4)return [[l('Selection','选取宽度'),'1 ns'],[l('Transmission','通过比例'),fmt(100*gate(i===3?lerp(-1.29,-.5,t):lerp(-.5,1.25,t)),1,'%')],e];
 if(i<=15)return [e,d,a];
 if(i===18)return [q,e,d];
 if(i===26){const r=rfEnvelope(2.5*t);return [[l('RF time','射频时间'),fmt(t*2.5,2,'µs')],[l('Stored field','储能场'),fmt(r.cavity,2)],[l('Output field','输出场'),fmt(r.out,2)]];}
 if(i===32||i===33||i===34)return [e,d,p];
 if(i===40)return [[l('Next line','目标支路'),'BL'+s.clock.id],[l('Slot time','时隙起点'),fmt(s.clock.ms,2,'ms')],[l('Target energy','目标能量'),fmt(s.clock.E*.001,1,'GeV')]];
 if(i>=41)return [e,[l('Line','目标支路'),'BL2'],[l('Line rate','支路频率'),'30 Hz']];
 if(s.comp)return [e,d,['R₅₆',fmt(s.comp.R,1,'mm')]];
 return [e,d,a];
}
