import {allFeedStages,gate,trigger,SACLA,pulsePeak,rfEnvelope,layout,turnTime,eta,profile,timingResidual} from './sp8-feed.js';
import {rad,lerp} from './sp8-time.js';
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
 ['Select the useful core','选择可用的束团核心','The BC1 energy slit removes electrons near the longitudinal extremes. An illustrative 200 pC core continues toward the storage ring.','BC1 能量狭缝挡住纵向分布两端的一部分电子。示例让约 200 pC 的核心继续向储存环前进。','δ'],
 ['Exit with a shorter bunch','以更短的束团出射','The last pair restores the straight direction. A 9 ps input narrows to about 3 ps in this example without an energy gain in the bends.','后两块弯铁恢复直行方向。示例将 9 ps 缩短至约 3 ps，弯铁内不增加束流能量。','3 ps'],
 ['Feed eight S-band columns','驱动八根 S 波段加速管','Four stations each power two 3 m S-band structures. Their 2856 MHz field accelerates the compressed bunch.','四组射频站各自驱动两根 3 m 的 S 波段结构。2856 MHz 加速场继续给压缩后的束团升能。','S band'],
 ['Reset the chirp for BC2','重设第二级所需的能量斜率','The S-band phase is offset from the crest. The reference energy rises to about 400 MeV while the tail gains more energy than the head.','S 波段相位偏离波峰。参考能量升至约 400 MeV，束尾获得的能量比束头更多。','400 MeV'],
 ['Enter the second chicane','进入第二组压缩器','BC2 uses a smaller bending angle and a longer drift. Its longitudinal dispersion remains strong enough to compress a picosecond bunch.','BC2 采用更小的偏转角和更长的漂移距离，仍可获得足够的纵向色散来压缩皮秒束团。','3.13°'],
 ['Exchange energy for arrival time','把能量差转成到达时差','A momentum offset changes the arrival time through the chicane. Positive offsets bring the late slices closer to the centre.','压缩器内，动量偏差改变飞行时间。较晚到达而动量较高的切片向束团中部靠拢。','R₅₆'],
 ['Preserve a longer pulse','保留较长脉宽','A different RF phase upstream of BC2 limits compression for storage-ring injection. The example leaves a width of 1.32 ps.','储存环注入模式调整 BC2 上游的射频相位，适当降低压缩程度。示例在出口保留 1.32 ps 的脉宽。','1.32 ps'],
 ['Inspect a choke-mode cell','观察扼流式加速腔格','The radial choke confines the accelerating mode. Higher-order wakefields can propagate toward an absorbing silicon carbide ring.','径向扼流结构约束加速模式，高阶尾场则可以向外传播，到达用于吸收能量的碳化硅环。','SiC'],
 ['Compress a microwave pulse','压缩微波功率脉冲','Two resonant cavities store energy from the klystron. Reversing the drive phase near 2 µs releases a strong peak into the C-band structures.','两只谐振腔储存速调管送来的能量。约 2 µs 时翻转驱动相位，将高功率峰送入 C 波段结构。','SLED'],
 ['Use the first twelve C-band units','前十二组 C 波段单元','Each unit feeds two 1.8 m structures. The first twelve units work off crest upstream of the last magnetic compressor.','每组单元驱动两根 1.8 m 加速管。前十二组在末级磁压缩之前偏离波峰工作。','5712 MHz'],
 ['Prepare the final compression','准备最后一级压缩','The bunch reaches about 1.4 GeV. The C-band phase sets the energy slope across a bunch with a picosecond duration.','束团升到约 1.4 GeV。此时脉宽处于皮秒量级，C 波段相位决定其头尾能量斜率。','1.4 GeV'],
 ['Enter BC3','进入末级压缩器','The last chicane uses small bends. Its weaker longitudinal dispersion acts on the steeper momentum slope prepared upstream.','末级压缩器的弯角更小。上游形成的动量斜率更陡，因此较小的纵向色散也能继续压缩。','1.41°'],
 ['Match the residual dispersion','匹配剩余色散','Quadrupoles near the dispersive centre help control momentum-dependent orbit offsets. The plotted separation is magnified.','色散区中部的四极铁帮助控制不同动量电子的轨道偏移。示例放大了轨迹间距。','BC3 · Q'],
 ['Sense coherent radiation','感应相干同步辐射','A short bunch emits strong coherent radiation at wavelengths comparable to or longer than its length. The BC3 signal can help optimise compression.','波长接近或大于束长时，短束团可产生明显的相干同步辐射。BC3 的辐射信号可用于优化压缩。','CSR'],
 ['Limit the peak current','限制峰值电流','The selected 200 pC example has 720 fs FWHM. Its Gaussian peak is around 260 A, below the 1 kA specification for XSBT.','示例取 200 pC 电荷和 720 fs 半高全宽。高斯分布的峰值约为 260 A，低于 XSBT 要求的 1 kA。','720 fs'],
 ['Streak a diagnostic bunch','偏转独立的诊断束团','During a diagnostic shot, a transverse RF field sends earlier and later slices in opposite directions. The spatial offset encodes time.','独立诊断脉冲经过横向射频场时，先到和后到的切片向相反方向偏转。空间位置由此携带时间信息。','RF-TDS'],
 ['Read the diagnostic screen','读取诊断屏','The inserted screen intercepts the test shot. Its elongated image reveals the time profile after calibration. The spatial scale here is enlarged.','插入的观测屏截住测试脉冲。标定后可以从拉长的光斑读取时间分布。图中横向尺寸经过放大。','YAG'],
 ['Return to user pulses','恢复用户供束','The screen retracts and the streaking field is off. A fresh, undeflected pulse can now continue into the main accelerator.','观测屏撤出，横向偏转场关闭。下一束未受偏转的电子沿轴线继续进入主加速段。','RF off'],
 ['Accelerate near the crest','回到波峰附近加速','After BC3 the first twelve of the remaining 52 C-band units bring the reference energy near 3 GeV. Little additional chirp is needed.','BC3 后还有 52 组 C 波段单元。先经过其中的十二组，参考能量接近 3 GeV，此时无需再建立很大的头尾斜率。','3 GeV'],
 ['Take an intermediate energy reading','测量中段能量','A shallow chicane near 3 GeV creates an energy-sensitive orbit offset. The angle is much smaller than in BC1, BC2 or BC3.','3 GeV 附近的小折线形成对能量敏感的横向偏移。弯角远小于前三组磁压缩器。','0.16°'],
 ['Restore the main axis','回到主轴线','The exit pair cancels the orbit offset. The next acceleration bank receives a beam parallel to the original axis.','出口的一对弯铁消除轨道偏移。进入下一组加速管时，电子沿主轴线前进。','ΔE'],
 ["Build the requested momentum","按需设置束团动量","Most pulses go to the XFEL. For injection, the last C-band stations raise the selected bunch to the 8 GeV energy already circulating in SPring-8.","多数脉冲供自由电子激光使用。收到注入请求后，末段 C 波段单元把选中的束团加速至环内电子已有的 8 GeV。","C band"],
 ["One injection and a reset","一次补注与一次复位","Watch the six slots above the beam. An occasional XSBT request interrupts BL2 and BL3. In the next slot the kicker reverses current with no bunch to suppress hysteresis.","观察束流上方的六个时隙。偶发补注请求会打断 BL2、BL3 交替运行，先送一束到 XSBT，下一时隙反向励磁以减小磁滞，此时没有电子束。","60 Hz"],
 ["Reach 8 GeV in one pass","单程加速至 8 GeV","Station settings are loaded before the selected bunch arrives. It reaches storage energy on the linac without a separate booster ramp.","所选束团抵达前，各站已经切换设置。束团在直线上达到储存能量，可直接进入高能输运线。","8 GeV"],
 ["Align two independent clocks","对准两套独立时钟","The storage ring uses a 508.58 MHz RF reference. SACLA uses a 238 MHz clock. The moving rings illustrate the arrival error that must be removed before launch.","储存环采用 508.58 MHz 射频基准，SACLA 使用 238 MHz 时钟。彩色圆环示意发射前必须消除的到达时差。","XSBT"],
 ["Switch to the transport line","切换到储存环输运线","Replay the orange slot. A 0.95 m kicker bends its bunch 1.5° into XSBT. The other two paths indicate the XFEL routes.","回放橙色时隙。长 0.95 m 的踢铁把束团偏转 1.5° 送往 XSBT，另外两条支线通向自由电子激光装置。","1.5°"],
 ["Choose the launch turn","选择发射圈次","Replay the launch decision. Waiting up to 40 ring turns shifts the clock error. The rings move closer whenever a better timing match appears.","回放发射前的决策。最多等待 40 圈，每多等一圈，时差就会改变。找到更接近零的时差时，画面中的两个圆环会靠拢。","ΔN"],
 ["Trim the final picoseconds","修正最后几皮秒","During that delay a small frequency adjustment of the SACLA clock removes the fine error. A published test achieved 3.3 ps rms against a 6 ps requirement.","等待期间，微调 SACLA 时钟频率消除剩余误差。一次公开测试达到 3.3 ps 均方根抖动，满足 6 ps 要求。","Δt"],
 ["First large bend","第一块主弯铁","The pulsed selection is followed by a stronger horizontal magnet. Its curvature immediately produces a momentum-dependent path length.","快速选线后，较强的水平弯铁进一步改变方向。不同动量的电子开始经历不同路程。","BH1"],
 ["A longer bunch helps","适当拉长束团","The first bends lengthen a bunch with an energy spread. Its lower peak current reduces the coherent radiation acting back on following electrons.","有能散的束团经过前几块弯铁后变长。峰值电流降低，作用于后续电子的相干辐射减弱。","Δt"],
 ["Pairs of dipoles","双弯消色散单元","Pairs of dipoles turn the beam into the tunnel. Quadrupoles between them bring opposite momentum slices back together.","成对弯铁把束团转向连接隧道。中间的四极铁使正负动量偏差轨迹重新靠近。","DBA"],
 ["Close the dispersion","收拢色散轨迹","Compare the orange and green rays through a complete pair. Their horizontal separation shrinks near the achromat exit.","观察橙、绿轨迹经过整对弯铁。接近消色散单元出口时，两者的水平距离缩小。","η"],
 ["Repeat the optical pattern","重复的光学结构","The four compact pairs alternate focusing and turning. Focusing limits beam size while the dipoles keep changing its direction.","四组紧凑双弯单元交替完成聚焦和转向。聚焦限制束斑大小，弯铁继续改变前进方向。","β"],
 ["Photon recoil","光子反冲","Synchrotron photons leave nearly tangentially. Random photon emission changes individual momenta, contributing to transverse emittance growth in dispersive regions.","同步辐射光子近似沿切线飞出。随机发射使各个电子动量改变，在色散区会引起横向发射度增长。","ħω"],
 ["A 55.2° change of heading","累计转向 55.2°","The selected beam has turned through the horizontal arc toward the former synchrotron. The following section must also change elevation.","电子经过水平弧段，转向原增强器所在方向。下一段还要改变高度。","55.2°"],
 ["Tilt into the lower tunnel","进入下坡隧道","Two vertical bends tilt the trajectory down by 10° in total. Watch the beam plane tip relative to the original linac level.","两块垂直弯铁使轨迹合计向下倾斜 10°。电子运动平面开始偏离原直线高度。","BV1 · 2"],
 ["Nine metres down","下降九米","The inclined drift carries the bunch toward the lower synchrotron floor. Height changes continuously along the same three-dimensional orbit.","倾斜段沿同一条三维轨迹把束团送往较低的原增强器楼层，高度连续变化。","−10°"],
 ["Restore a level orbit","恢复水平运动","A second pair of vertical bends removes the downward angle, leaving the beam nine metres below the storage ring.","另一对垂直弯铁抵消向下倾角，束团在储存环下方九米处恢复水平运动。","BV3 · 4"],
 ["Match the next lattice","匹配后续磁格","Quadrupoles reset the transverse envelopes for the long lower transport section. Small correctors recenter the beam.","四极铁重新调整横向包络以适应下方的长输运段，小型校正铁微调束流中心。","Q"],
 ["Observe without intercepting","不拦截地测位置","Twenty-five stripline monitors sample the XSBT trajectory. Opposite electrodes respond differently to displacement from the centre.","XSBT 的 25 个条带式监测器采样束流轨迹。束团偏离中心时，相对电极感应出不同信号。","BPM"],
 ["A profile test pulse","独立的束斑测试脉冲","One of 43 profile monitors moves into the line. A diagnostic pulse ends on its screen and the visible spot is imaged from the side.","43 个束斑监测站之一将屏移入束路。独立诊断束在屏上结束，侧向相机读取亮斑。","SCM"],
 ["Read transverse size","读取横向尺寸","A sequence of separate shots illustrates how a change in focusing affects the horizontal profile. The camera scale stays fixed.","连续独立脉冲演示聚焦变化怎样影响水平束斑。相机标尺保持固定。","σₓ"],
 ["Withdraw the screen","诊断屏退出","The screen retracts before the next requested 8 GeV pulse proceeds. No particle is shown emerging from the plate.","观测屏撤出后，下一束 8 GeV 电子才继续前进。打到屏上的电子在此结束。","SCM"],
 ["Long matching section","长匹配段","The quadrupole sequence transports the bunch through the link between SACLA and the former injector complex.","一系列四极铁把电子输送到 SACLA 和原注入器设施之间的连接处。","β"],
 ["Charge at the junction","合流前测量电荷","A current transformer reports the charge reaching the junction. Seven current stations along the full line help isolate transport losses.","电流变压器测量抵达合流点的电荷。整条线上有七个电流监测站，可据此判断传输损失发生的区间。","CT3"],
 ["Enter the old line","接入原输运线","The switching magnet feeds the existing synchrotron-to-ring line. The short idle branch marks the former 8 GeV synchrotron connection.","切换磁铁把束团接入原增强器至储存环输运线。未点亮的短支路表示原 8 GeV 增强器的连接方向。","6.8°"],
 ["Transport through SSBT","沿 SSBT 输送","The following magnets align the bunch with the reused line. SACLA has supplied the 8 GeV electrons since 2020.","后续磁铁将束团对准重新利用的输运线。自 2020 年起，8 GeV 电子由 SACLA 提供。","SSBT"],
 ["Reuse the second half","沿用后半程设施","Roughly half of the 603 m route reuses the former transfer line. The beam remains at full energy throughout.","603 米路径中，约一半沿用旧输运线。束团在输运过程中始终保持全能量。","300 m"],
 ["Alternating lenses","交替聚焦透镜","The reused section is based on a FODO lattice. Horizontal and vertical envelopes expand and contract at different longitudinal positions.","复用段采用 FODO 磁格。水平和垂直包络沿程在不同位置扩张和收缩。","FODO"],
 ["Cross underneath the ring","从环轨道下方穿越","The incoming pipe crosses the storage-ring footprint a floor below it. Compare both elevations before following the beam inward.","入射管道在储存环下方穿过环形区域。先看清两层的高差，再跟随电子进入环内。","−9 m"],
 ["Turn inside the footprint","在环内转向","The downstream horizontal bends rotate the line toward the injection straight. Momentum-dependent orbit separation grows and then falls again.","下游水平弯铁把输运线转向注入直线段。动量引起的轨迹分离先增大，再重新收拢。","η"],
 ["Before climbing","上坡前的电荷检查","The fifth transformer samples charge just before the final elevation change. A lower reading than upstream would indicate particle loss.","第五只电流变压器在最后一次高度变化前测量电荷。读数低于上游意味着沿途有电子损失。","CT5"],
 ["Rise toward the ring","向储存环爬升","Vertical magnets turn the beam upwards. The model connects two known levels using a fitted pair of bends on each end of the slope.","垂直弯铁把束团引向上方。模型在斜段两端各用一对拟合弯铁衔接两个已知高度。","10°"],
 ["Vertical dispersion","垂直色散","Momentum differences now separate particles vertically. The optics must suppress that separation before the injection straight.","此时动量差会使粒子在垂直方向分离。进入注入直线前必须压低这种位置差。","ηᵧ"],
 ["Same elevation","回到储存环高度","The last vertical bends remove the slope. The orbit is horizontal at the storage-ring height again.","最后一组垂直弯铁消除坡度，轨道重新回到储存环所在高度并保持水平。","0 m"],
 ["Penultimate charge sample","倒数第二次电荷采样","The sixth transformer samples the packet after the rise. Its waveform is compared with upstream readings.","第六只变压器在爬升完成后采样，可将波形与上游读数比较。","CT6"],
 ["Final horizontal match","最后一次水平匹配","Approaching the ring, the line bends toward its tangent. The orange and green rays indicate a magnified dispersion fan.","接近储存环时，输运线转向环的切线方向。橙、绿轨迹放大显示色散引起的分离。","ηₓ"],
 ["Check the launch position","检查入射位置","The final position monitor constrains the orbit approaching the septa. Last-stage steering controls the aim.","末端位置监测器约束隔板前的轨道，最后的校正磁铁调整入射方向。","BPM"],
 ["The last current reference","最后的电荷基准","The seventh transformer gives the injected charge reference. The actual captured charge must be inferred from the ring-current increment.","第七只变压器提供入射电荷基准。实际俘获电荷要从环流增量反推。","CT7"],
 ["First DC septum","第一块直流隔板","Septum 5 begins the final approach from the inside of the ring. The stored orbit already occupies an adjacent protected channel.","直流隔板 5 从环内侧开始最后的接近过程。邻近的受保护通道中已有储存束运行。","DC5"],
 ["Direct the field","约束磁场","Septum 6 bends the new pulse closer. Symmetric coil ends help suppress non-horizontal kicks experienced by an off-centre beam.","隔板 6 使新束团进一步接近。对称线圈端部可抑制偏轴电子遇到的非水平偏转。","DC6"],
 ["Reduce leakage","抑制漏场","The final DC septum uses shielding near the stored orbit. Leakage fields here could disturb electrons on every turn.","末块直流隔板在储存束附近设置屏蔽。这里若有漏场，储存电子每圈经过都会受到扰动。","DC7"],
 ["Two thin boundaries","两道薄壁","The 8 GeV machine uses an external pulsed septum with a conductor and a separate vacuum-chamber wall between the two beams.","这台 8 GeV 装置采用真空室外的脉冲隔板。两束之间既有导体，也有独立的真空室壁。","PS8"],
 ["A pulsed final bend","末级脉冲偏转","Septum 8 turns the incoming beam parallel to the stored orbit during its current pulse. The displayed pulse shape is schematic.","隔板 8 在电流脉冲作用期间使新束转向与储存轨道平行的方向。脉冲波形为示意。","B(t)"],
 ["Clear the conducting wall","越过隔板边缘","The injected and stored channels remain distinct. A local bump brings the stored beam toward the wall without crossing it.","入射与储存通道仍然分开。局部凸轨使储存束靠近隔板，但不穿过隔板。","Cu"],
 ["A parallel launch","平行入射","At the launch plane the example trajectory is 21.7 mm inward from the nominal orbit. The ring's pulsed bump completes the capture.","在注入平面，示意入射轨迹位于参考轨道内侧 21.7 mm 处。随后由环内脉冲凸轨完成俘获。","21.7 mm"]
];
export const feedText=Object.fromEntries(allFeedStages.map((id,i)=>[id,rows[i]]));
const fmt=(a,n,u='')=>(Math.abs(a)<.5*10**-n?0:a).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {idx,i,x,t,E,span,charge,heading,phase}=s;
 const e=[l('Kinetic energy','动能'),E<1?fmt(E*1e3,1,'keV'):E<1000?fmt(E,2,'MeV'):fmt(E/1000,3,'GeV')];
 const z=[l('Lateral offset','侧向偏移'),fmt(s.point[2],4,'m')],y=[l('Heading','方向角'),fmt(heading/rad,3,'°')];
 const a=[l('Projected x','纵向坐标'),fmt(x,2,'m')],d=[l('Width example','示例脉宽'),span<1?fmt(span*1000,1,'fs'):fmt(span,2,'ps')];
 const q=[l('Charge example','示例电荷'),fmt(charge,1,'pC')],p=[l('Peak estimate','估计峰值'),fmt(pulsePeak(charge,span)*.001,1,'kA')];
 if(i===0)return [[l('Crystal','阴极材料'),'CeB₆'],[l('Diameter','直径'),'3 mm'],[l('Temperature','温度'),'≈1500 °C']];
 if(i<=2)return [e,[l('Speed','速度'),fmt(s.beta,4,'c')],[l('Gun pulse','枪脉冲时宽'),'3 µs']];
 if(i<=4)return [[l('Selection','选取宽度'),'1 ns'],[l('Transmission','通过比例'),fmt(100*gate(i===3?lerp(-1.29,-.5,t):lerp(-.5,1.25,t)),1,'%')],e];
 if(i<=15)return [e,d,a];
 if(i===18)return [q,e,d];
 if(i===26){const r=rfEnvelope(2.5*t);return [[l('RF time','射频时间'),fmt(t*2.5,2,'µs')],[l('Stored field','储能场'),fmt(r.cavity,2)],[l('Output field','输出场'),fmt(r.out,2)]];}
 if(i===32||i===33||i===34)return [e,d,p];

 if(i===40||i===43){
  const {clock:c}=s;
  return [[l('Destination','目的地'),c.blank?l('Blank · reset','空时隙 · 复位'):c.id===8?'XSBT':'BL'+c.id],[l('Slot','时隙'),fmt(c.ms,2,'ms')],c.blank?[l('Bunches','束团数'),'0']:i===43?[l('Deflection','偏转角'),fmt(c.angle,1,'°')]:[l('Target','目标能量'),fmt(c.E*.001,1,'GeV')]];
 }
 if(i===42||i===44){
  const {current,best}=s.sync;
  return [[l('Candidate turn','候选圈次'),String(current.turn)],[l('Best so far','当前最佳圈次'),String(best.turn)],[l('Residual','剩余时差'),fmt(best.ps,2,'ps')]];
 }
 if(i===45)return [[l('Example error','示例时差'),fmt(s.sync.ps,2,'ps')],[l('Target rms','目标均方根'),'< 6 ps'],[l('Test rms','实测均方根'),'3.3 ps']];
 if(i<=41)return s.comp?[e,d,['R₅₆',fmt(s.comp.R,1,'mm')]]:[e,d,a];
 const pos=['XSBT',fmt(x,2,'m')],height=[l('Elevation','相对高度'),fmt(s.point[1],2,'m')];
 if(i===47||i===51)return [pos,d,p];
 if(i===53||i===54||i===55||i===67||i>=70&&i<=72)return [pos,height,[l('Slope','坡度角'),fmt(s.p.tilt(x)/rad,2,'°')]];
 if([48,49,68,74].includes(i))return [pos,['ηₓ',fmt(eta(x)[0],3,'m')],['ηᵧ',fmt(eta(x)[1],3,'m')]];
 if(i>=77)return [e,[l('To exit','距出口'),fmt(603-x,2,'m')],[l('Inward','向内'),fmt(-s.point[2]*1000,2,'mm')]];
 return [pos,e,y];
}
