import {allFeedStages,SwissFEL,compression,BC1,BC2,separator} from './swiss-feed.js';
import {rad} from './swiss-time.js';
const rows=[
 ["Ultraviolet trigger","紫外光触发","A laser pulse starts each bunch. Frequency conversion takes 1040 nm light to 260 nm at the photocathode.","每束电子由一次激光脉冲触发。1040 nm 光经过倍频转换，以 260 nm 紫外光照到光阴极。","260 nm"],
 ["Release surface electrons","表面电子逸出","A UV photon transfers its energy to a surface electron. The fraction that escapes depends on the cathode and the laser profile.","紫外光子把能量交给表面电子。阴极材料和光斑分布共同决定能逸出多少电子。","e⁻"],
 ["Ride the gun field","电子枪的射频场","Emission is timed to the accelerating half-cycle. The S-band gun gives the electrons a few MeV, here shown at 6 MeV.","发射时刻对准加速半周期。S 波段电子枪把电子推到数 MeV，图中采用 6 MeV。","6 MeV"],
 ["Hold the expanding beam","抑制横向膨胀","The gun solenoid rotates the transverse motion and focuses the diverging low-energy bunch. The smaller coil behind the cathode trims its local field.","枪线圈使横向运动旋转，聚焦低能束团。阴极后方的小线圈修正阴极处的磁场。","Bz"],
 ["Wall-current pickup","壁电流拾取","A moving charge induces an image current in the chamber wall. A pickup samples the pulse without stopping the electrons.","电子束在真空室壁感应出镜像电流，探头可从壁电流取样，电子继续前进。","WCM"],
 ["Laser access","激光入射口","The drive laser reaches the cathode from downstream. At this port the UV light travels upstream while the electrons travel downstream.","驱动激光从下游引入。在入射口，紫外光逆着电子前进的方向射向阴极。","UV"],
 ["Count the charge","电流互感器测电荷","An integrating current transformer measures charge through the area of its output pulse. The example uses 200 pC per bunch.","积分电流互感器用脉冲面积测量电荷。示例中每束取 200 pC。","ICT"],
 ["Choose the gun path","电子枪诊断支路","A 30° magnet can divert gun shots to a nearby dump. It stays off as the operational pulse passes straight through.","开启 30° 偏转磁铁可把枪测试束引向附近的收集器。供光束通过时关闭该磁铁，电子直行。","30°"],
 ["Two drive pulses","同一射频脉冲中的两束电子","The lasers can produce two bunches 28 ns apart in the same RF pulse. A position monitor senses each in succession.","两次激光触发可以在同一个射频脉冲内产生相隔 28 ns 的两束电子，位置探头依次感应到它们。","28 ns"],
 ["First S-band structure","首根 S 波段加速管","Successive cells keep an accelerating field in step with the bunch. The two long S-band structures upstream of the heater share the initial energy gain.","相邻腔室保持加速场与电子同步。加热器前有两根长 S 波段加速管，共同完成第一轮升能。","S1"],
 ["Distributed focusing","沿加速管布置的聚焦线圈","Four solenoids surround each of the first two structures. Focusing along the accelerating section limits the beam envelope.","前两根加速管各有四个螺线管。加速过程中连续调节聚焦，限制束流包络。","Bz"],
 ["Prepare for heating","到达加热器的能量","At about 125 MeV in this example, the electrons move close to c. Further acceleration mainly increases momentum.","示例束团到达约 125 MeV，速度已接近光速。继续加速时，变化明显的是动量。","125 MeV"],
 ["Arrival-time monitor","束团到达时间监测","The pickup pulse can be compared with an optical timing reference. An earlier bunch shifts the sampled voltage on the rising edge.","把探头脉冲和光学时钟比较，束团早到或晚到时，上升沿的采样电压随之改变。","BAM"],
 ["Open a laser path","为激光让出通道","The first two heater bends move the electron axis sideways by about 20 mm. The laser can now overlap it in the central straight.","加热器前两块弯铁将电子轴平移约 20 mm，使激光能在中间直段与束流重合。","4.1°"],
 ["Energy modulation in U50","U50 中的能量调制","The short undulator makes electrons wiggle through an infrared wave. Relative optical phase determines the sign of the small energy kick.","短波荡器使电子在红外光场中横向摆动。电子与光场的相对相位决定它获得还是失去少量能量。","U50"],
 ["Mix the optical phases","微观相位混合","The last two bends bring the orbit back. Phase mixing turns the fine modulation into local energy spread that weakens later microbunching growth.","末两块弯铁使电子回到主轴。相位混合把细密调制转为局部能散，抑制下游微束团不稳定性的增长。","σE"],
 ["Offset the RF phase","离峰加速","Four more S-band structures operate away from the crest. Later electrons now gain more energy than those near the head.","接下来的四根 S 波段管偏离波峰运行，使晚到的束尾比束头获得更多能量。","S3"],
 ["Shape a correlated spread","形成相关能散","The desired energy slope comes with curvature from the sinusoidal RF voltage. Here the S-band gain leaves room for a small energy loss in the next section.","正弦射频场形成能量斜率，也带来曲率。示例中 S 波段先多加一些能量，留出下一段减速的余量。","335 MeV"],
 ["Fourth harmonic","四次谐波腔","Two X-band structures near 12 GHz operate close to a decelerating phase. Their curvature opposes that of the S-band voltage.","两根约 12 GHz 的 X 波段管在减速相位附近工作，电压曲率与 S 波段相反。","12 GHz"],
 ["Straighten the chirp","拉直能量与时间关系","The reference energy reaches 320 MeV. A more linear energy slope lets the compressor shorten a larger part of the bunch uniformly.","参考能量到达 320 MeV。能量随时间的变化更接近直线，有利于压缩器均匀压缩束团。","320 MeV"],
 ["Timing ahead of BC1","一级压缩前校时","A second timing pickup measures arrival before the beam enters the long magnetic detour. Phase errors upstream change compression downstream.","另一只时间探头在束流进入长磁压缩段前测量到达时间。上游相位误差会影响后续压缩。","Δt"],
 ["First magnetic detour","一级压缩器入口","The first 3.82° bend starts BC1. Lower-momentum particles curve more strongly in the same field.","首块 3.82° 弯铁开启 BC1。相同磁场下，低动量粒子的轨道弯曲得更多。","BC1"],
 ["Resolve head and tail","分开束头和束尾","The low-energy head in green moves farther from the axis than the high-energy tail in orange. The lateral separation is enlarged for clarity.","绿色低能束头比橙色高能束尾偏离主轴更远，图中放大了横向分离。","η"],
 ["Trim energy tails","截去能量尾部","At high dispersion the scraper jaws can intercept outlying momentum classes. The red sample rays stop at the jaw faces.","色散较大的位置可以用刮束器拦截动量偏离过大的粒子。红色示例轨迹终止于钳口。","δ"],
 ["Take a shorter path","束尾抄近路","The third bend starts the return. With negative longitudinal transport R₅₆, the high-energy tail takes less time to reach the exit.","第三块弯铁把电子引回。纵向传输系数 R₅₆ 为负，能量较高的束尾能更早抵达出口。","R₅₆"],
 ["A shorter electron pulse","一级压缩后的短脉冲","The fourth bend closes the lateral excursion. In this example the rms duration falls from 2.9 ps to 360 fs while the central energy stays fixed.","第四块弯铁消除横向偏移。示例中脉宽均方根从 2.9 ps 缩至 360 fs，中心能量保持不变。","360 fs"],
 ["Coherent THz signal","太赫兹相干信号","A shorter bunch radiates more coherently at high frequency. The compression monitor compares radiation in a selected band.","束团越短，高频成分越容易相干叠加。压缩度探头比较特定波段的辐射强度。","THz"],
 ["Streak a diagnostic shot","诊断束团的时间展开","For a dedicated test shot the transverse RF deflector gives an early and a late slice opposite vertical kicks.","一次专用诊断脉冲通过横向射频偏转腔，先到与后到的切片受到方向相反的竖直偏转。","TDS"],
 ["Time becomes height","时间映射为高度","After the drift the streak makes a vertical trace on the inserted screen. This diagnostic pulse ends at the screen.","经过漂移后，各个时间切片在插入的观察屏上形成竖向条纹。这次诊断脉冲到屏为止。","DSCR"],
 ["Clear the channel","移出观察屏","The screen retracts and the streak field switches off. The next RF pulse supplies a fresh bunch pair for acceleration.","观察屏退出，偏转场关闭。下一个射频脉冲送来新的一对束团，继续加速。","RF off"],
 ["C-band acceleration","转入 C 波段加速","The RF wavelength drops to about 52.5 mm. Smaller cells support the high accelerating gradient of the main linac.","射频波长缩短到约 52.5 mm。较小的腔室便于主直线加速器获得高加速梯度。","5.7 GHz"],
 ["Four structures per station","每站四根加速管","A C-band station supplies four structures. RF energy enters each copper structure through a waveguide.","每个 C 波段站驱动四根加速管。微波能量经波导馈入铜制加速结构。","S10CB01"],
 ["Straight past the dump","经过第二条诊断支路","An optional 20° spectrometer line ends at an absorber. The transport magnet stays off for the through-going beam.","可切换的 20° 能谱诊断线末端安装吸收体。正常输运时偏转磁铁关闭，束流沿直线前进。","20°"],
 ["Nine stations of Linac 1","第一段主直线的九个站","The nine S10 stations accelerate both bunches. They also preserve the correlated energy difference needed by BC2.","S10 的九个站为两束电子加速，并保留二级压缩需要的相关能差。","L1"],
 ["Reach 2.1 GeV","能量升至 2.1 GeV","At the end of the 36 structures the reference bunch reaches 2.1 GeV. The second compressor can now work at higher rigidity.","通过 36 根加速管后，参考束团升至 2.1 GeV，以较高磁刚度进入第二个压缩器。","2.1 GeV"],
 ["BC2 opens","二级磁压缩器入口","The four BC2 bends use smaller angles of 2.15°. Higher energy reduces several collective effects that can spoil a short bunch.","BC2 的四块弯铁采用较小的 2.15° 偏转角。较高能量有助于减轻影响短束团质量的部分集体效应。","BC2"],
 ["Momentum fan at BC2","二级压缩器中的动量展开","The reference trajectory is now about 282 mm from the linac axis. Energy differences spread slices across this displaced orbit.","参考轨道此处偏离直线轴约 282 mm。不同能量的切片在这条偏移轨道两侧展开。","η"],
 ["Optional slotted foils","可选的开缝薄膜","A foil can spoil emittance away from a narrow time slice selected by its slot. The foil stays parked for the full-bunch example.","开缝薄膜可增大缝外粒子的发射度，只留下窄时间片保持良好质量。全束团示例中薄膜位于束外。","Δt"],
 ["Collective radiation","弯转处的相干辐射","The shortest part of the bunch can radiate coherently through a bend. The resulting fields can alter energies along the bunch.","极短的束团在弯铁内可发出相干辐射，其场反过来影响各时间切片的能量。","CSR"],
 ["Peak current rises","峰值电流上升","For a Gaussian 200 pC bunch with 20 fs rms duration, the peak current is close to 4 kA. The pulse profile here is synthetic.","200 pC、均方根脉宽 20 fs 的高斯束团峰值电流接近 4 kA。图中使用合成脉形。","20 fs"],
 ["An infrared check","红外压缩度监测","The infrared compression monitor samples higher frequencies than the THz station at BC1. The signal is sensitive to the very short core.","红外压缩度监测器的采样频率高于 BC1 的太赫兹探头，对极短的核心部分更敏感。","IR"],
 ["Refocus before Linac 2","第二段主直线前的匹配","A sequence of quadrupoles sets beam size and convergence in both transverse planes before the next RF stations.","一组四极磁铁在进入下一批射频站前，调整两个横向平面的束斑与收敛角。","Q"],
 ["Accelerate both bunches","两束共同升能","Linac 2 adds four C-band stations. The two bunches still use the same path and are separated in time.","第二段主直线有四个 C 波段站。两束电子仍沿同一条轨道通过，彼此在时间上分开。","L2"],
 ["Convert time to distance","两束在空间中的间隔","At nearly light speed, a 28 ns interval corresponds to about 8.39 m along the beamline. Each bunch has its own 200 pC charge.","电子接近光速时，28 ns 相隔约 8.39 m。示例中两束分别携带 200 pC 电荷。","8.39 m"],
 ["End of common acceleration","共用加速段末端","Both pulses reach the switchyard at 3.15 GeV in this example. Only the straight branch will receive the final large energy gain.","在这个示例中，两束都以 3.15 GeV 抵达分束区。后续只有直行支路还要大幅升能。","3.15 GeV"],
 ["Pick the second bunch","跟随第二束","Bunch one continues to Aramis. We follow bunch two to Athos first, then return for the first bunch of a later RF pulse.","第一束直行去 Aramis。先跟随第二束前往 Athos，随后回到分束处观察下一周期的第一束。","28 ns"],
 ["A half-cycle later","半个周期之后","The resonant kicker oscillates near 17.85 MHz. Bunch two arrives half a cycle after bunch one and sees the opposite field.","共振踢轨磁铁的频率约为 17.85 MHz。第二束比第一束晚半个周期抵达，经历相反方向的磁场。","17.85 MHz"],
 ["Three steady correctors","三块直流补偿磁铁","Three DC units interleave with the two resonant magnets. They add a constant offset to the alternating vertical deflection.","三块直流磁铁与两块共振磁铁交错布置，为交变竖直偏转加上固定偏置。","DC"],
 ["Add the kicks","偏转相加","For bunch two the two AC contributions add to the DC bias. The net kick is about 1.8 mrad upward.","第二束经历的两次交流偏转与直流偏置同向叠加，合成约 1.8 mrad 向上偏转。","1.8 mrad"],
 ["Resolve two heights","两束拉开高度差","Optical transport turns the angle into vertical separation. Position monitors before the septum distinguish the two arrival slots.","传输光学把角度差变成高度差。隔板前的位置探头可分辨两次到达时的高度。","Δy"],
 ["The upper channel","隔板的上通道","At the Lambertson the two trajectories are 10 mm apart vertically. The upper beam enters a magnetic gap above the copper divider.","进入 Lambertson 隔板磁铁时，两条轨迹在竖直方向相隔 10 mm。上束进入铜隔层上方的磁场间隙。","10 mm"],
 ["Turn toward Athos","转向 Athos","A vertical field now turns the elevated electron bunch horizontally by 2°. A small vertical kick has selected a much larger horizontal bend.","竖直磁场把抬高后的电子束水平偏转 2°。较小的竖直偏转由此选中了更大的水平转角。","2°"],
 ["The next degree","再转一度","A second dipole adds another degree as the branches diverge. Quadrupoles between the bends control dispersion.","第二块弯铁再增加 1°，两支路逐渐分开。弯铁之间的四极磁铁控制色散。","1°"],
 ["Build a 5° heading","累积到 5°","Another 2° bend sets the maximum heading of the Athos transfer. The height is still 10 mm above the linac.","再次偏转 2° 后，Athos 输运线达到最大 5° 方向差。束流仍比主直线高 10 mm。","5°"],
 ["Lower the orbit","降低轨道高度","A short vertical dipole tilts the beam down by about 0.108°. Its small angle removes the height difference over several metres.","短竖直弯铁将电子束向下偏转约 0.108°，利用几米漂移把高度差消掉。","0.108°"],
 ["Recover level flight","恢复水平","The opposite vertical bend cancels the slope. Both branches are back at the same height while the horizontal separation keeps growing.","反向竖直弯铁消除竖直斜率。两支路回到同一高度，水平间隔继续增大。","Δy = 0"],
 ["Return toward parallel","向平行方向折回","The first 2.5° return bend halves the horizontal angle. Dispersion here also creates a place for energy selection.","第一块 2.5° 回弯磁铁把水平夹角减半。这里的色散也为能量选择创造了条件。","2.5°"],
 ["Energy aperture","能量准直器","At the Athos energy collimator, particles with excessive relative momentum offset can hit a jaw. The reference beam clears both sides.","在 Athos 能量准直器处，动量偏差过大的粒子可能撞上钳口。参考束流从中间通过。","δ"],
 ["Parallel at 3.759 m","两轴相隔 3.759 m","The last 2.5° bend restores the original direction. The PSI station coordinates place the two parallel axes about 3.759 m apart.","最后一块 2.5° 弯铁恢复原方向。按 PSI 设备坐标，两条平行轴线相距约 3.759 m。","3.759 m"],
 ["First modulator bank","第一组调制器","The station list includes nine U200 periods. A synchronized laser can imprint fine energy structure here in seeded modes.","设备表在这里列出九个 U200 周期。采用种子模式时，同步激光可在电子束上写入细密的能量调制。","U200"],
 ["Wake in a vertical gap","竖直间隙中的尾场","The head excites wakefields in corrugated metal plates. Trailing slices sample a stronger decelerating voltage.","束头在带波纹的金属板内激发尾场，后续切片经历更强的减速电压。","V"],
 ["Rotate the gap","转过九十度的间隙","A second pair of jaws is rotated by 90°. Combining both orientations helps control transverse focusing from the wakes.","第二对板旋转了 90°。两种方向配合，有助于控制尾场产生的横向聚焦效应。","H"],
 ["Athos trim station","Athos 微调加速站","Four C-band structures in SATCB01 allow independent adjustment after separation. Their net voltage is set to zero in this 3.15 GeV example.","分束后，SATCB01 的四根 C 波段管允许单独调整能量。本例为保持 3.15 GeV，将净加速电压设为零。","SATCB01"],
 ["Compensate residual slope","补偿剩余斜率","Two more orthogonal pairs of corrugated plates can vary the tail energy by changing the gap. The graph uses normalized wake strength.","另外两对正交波纹板可以通过间距改变束尾能量。图中尾场强度经过归一化。","V + H"],
 ["Open the beam stop","打开束流通道","The retracted stop leaves a clear aperture. A fault or a setup change can require independent interruption of this branch.","束流挡块退出后留下净空。发生故障或改变运行方式时，这条支路可以单独停止送束。","SSTP"],
 ["Athos delay chicane","Athos 延迟磁压缩段","A four-dipole chicane offers a longer electron path. The shown 2.3° survey trajectory illustrates a possible setting.","四块弯铁让电子走过较长路径。这里采用设备表中的 2.3° 轨迹，展示一种可选设定。","2.3°"],
 ["Close the excursion","消除延迟段偏移","The fourth bend returns the electrons to the Athos axis. Closing position and angle still permits a path-length delay.","第四块弯铁使电子回到 Athos 轴线上。位置和角度恢复后，仍可保留路程差产生的延迟。","0°"],
 ["Second U200 bank","第二组 U200 调制器","A second group of nine long periods can interact with a seed laser near the undulator entrance. Such modulation is optional.","靠近波荡器入口的第二组九个长周期可以与种子激光相互作用。这是按运行方式选用的调制功能。","U200"],
 ["A small final delay","末端微小延迟","A compact four-bend unit with a 0.1° survey angle adjusts the electron path on a finer scale.","紧凑的四弯铁组件按设备表取 0.1° 示例角度，可在更细尺度上调整电子路程。","0.1°"],
 ["Athos entrance","进入 Athos","The last position pickup and quadrupole bring the 3.15 GeV bunch onto the first Athos undulator axis.","末端位置探头与四极磁铁配合，将 3.15 GeV 束团送到 Athos 第一台波荡器轴线。","Athos"],
 ["First bunch of a new pair","新一对中的第一束","At 100 Hz a fresh pair is available every 10 ms. Bunch one arrives with the opposite AC polarity at the switch.","100 Hz 运行时，每 10 ms 有一对新束团。这次跟随第一束，它抵达开关时交流场极性相反。","100 Hz"],
 ["Cancel the resonant kick","抵消共振偏转","The two negative resonant kicks total about −0.9 mrad. The three DC correctors together supply the opposite deflection.","两次共振偏转合计约 −0.9 mrad，三块直流磁铁合计提供相反的偏转。","0 mrad"],
 ["A field-free bore","穿过无场孔","The lower trajectory passes through an 8 mm bore in the iron. At the same longitudinal station the upper trajectory bends toward Athos.","下方轨迹穿过铁芯中的 8 mm 孔道。相同纵向位置的上方轨迹会被弯向 Athos。","Ø 8 mm"],
 ["Keep the axis straight","保持主轴直行","The lower channel shields the first bunch from the septum field. It leaves on the original linac axis.","下方通道屏蔽隔板磁场，第一束离开后继续沿主直线原轴线前进。","B ≈ 0"],
 ["See the two branches separate","两条支路逐渐分离","The separation grows as the other branch bends away. Aramis follows the original horizontal direction toward Linac 3.","另一支路偏转后，横向间隔越来越大。Aramis 沿原水平方向进入第三段主直线。","Δz"],
 ["The last accelerating section","最后一段主加速器","Only the straight branch enters the thirteen S30 C-band stations. They add about 2.65 GeV in this example.","只有直行支路通过 S30 的十三个 C 波段站。示例中这些站共增加约 2.65 GeV 能量。","L3"],
 ["Build momentum station by station","逐站增加动量","Each group contains four copper structures. The energy trace rises during acceleration and flattens in the intervening matching sections.","每组包含四根铜制加速管。能量曲线在加速管内上升，在其间的匹配段保持平坦。","S30CB06"],
 ["Clean vertical halo","清理竖直束晕","Vertical collimators in the later stations remove particles far outside the core, protecting narrow downstream apertures.","后段的竖直准直器拦下远离核心的粒子，保护下游的小孔径设备。","V"],
 ["Arrive at 5.8 GeV","到达 5.8 GeV","The last of the 52 accelerating structures completes the nominal hard-X-ray energy gain. The bunch remains relativistic throughout.","52 根加速管中的最后一根完成硬 X 射线支路的标称升能。电子在整个过程中都处于相对论状态。","5.8 GeV"],
 ["Two transverse deflectors","两根横向偏转管","Two C-band transverse structures can map time into transverse angle on diagnostics shots. They stay off for a pulse bound for the FEL.","两根 C 波段横向管可在诊断时把时间映射成横向角度。送往自由电子激光的束团通过时偏转场关闭。","TDS"],
 ["Horizontal wake correction","水平波纹板修正","A horizontal plate pair can reduce the remaining energy chirp. Tail slices feel the wake left by earlier electrons.","一组水平波纹板可以减小剩余能量啁啾，束尾切片经历前面电子留下的尾场。","H"],
 ["Vertical wake correction","竖直波纹板修正","The next pair is rotated. Its transverse quadrupolar effect has the opposite orientation while the longitudinal wake adds.","下一对板转过 90°。横向四极效应方向相反，纵向尾场仍能叠加。","V"],
 ["Time check at full energy","全能量下的时间校验","A femtosecond arrival monitor samples bunch timing ahead of the last dispersive section. The reference clock is common to the facility.","飞秒级到达时间探头在最后的色散段前取样，使用装置共用的参考时钟。","BAM"],
 ["Aramis energy chicane","Aramis 能量选择弯段","The first 1° dipole opens a four-bend detour. Here the principal role is momentum selection before the undulators.","首块 1° 弯铁引出四弯铁绕行段。此处主要用于波荡器上游的动量选择。","1°"],
 ["Expose momentum differences","放大动量差","The second bend produces a displaced straight about 100 mm from the axis. Dispersion maps momentum spread onto transverse position.","第二块弯铁形成离轴约 100 mm 的平移直段。色散把动量差映射为横向位置差。","η"],
 ["Protect the small aperture","保护小孔径","The energy collimator admits the central momentum window. Sample off-momentum rays stop at the front surfaces of the jaws.","能量准直器允许中心动量窗口内的粒子通过。示例中的大动量偏差粒子止于钳口前表面。","E-COL"],
 ["Correct nonlinear transport","修正非线性输运","A sextupole samples the dispersed beam. Its quadratic field can modify the second-order energy dependence of the transport.","六极磁铁作用于已经展开的束流，利用二次场分布调整输运对能差的二阶依赖。","S"],
 ["Reverse the angle","反转横向角度","The third bend points the electrons toward the Aramis axis. Focusing elements control how the energy classes converge.","第三块弯铁让束流转向 Aramis 轴线。聚焦元件控制各动量切片重新汇合的方式。","η′"],
 ["Return to the main axis","回到主轴","The fourth bend completes the return. The reference angle and lateral offset both vanish before matching.","第四块弯铁完成回弯。进入匹配段前，参考轨道角度和横向偏移都回到零。","η ≈ 0"],
 ["Confirm transmitted charge","核对通过电荷","The downstream current transformer allows comparison with the injector. The animation treats the red halo rays as separate examples.","下游电流互感器可与注入端读数比较。动画中红色束晕轨迹单独示意，不计入参考电荷损失。","ICT"],
 ["Match into Aramis","匹配至 Aramis","Quadrupoles and position monitors condition the beam for the small undulator aperture. The protection stop stays retracted.","四极磁铁和位置探头配合，为小孔径波荡器调整束斑和轨道。保护挡块保持退出。","Q"],
 ["Aramis entrance","进入 Aramis","The 5.8 GeV bunch now reaches the first Aramis undulator on the same axis as the gun. The Athos branch remains physically separate.","5.8 GeV 束团沿与电子枪相同的轴线到达 Aramis 第一台波荡器。Athos 位于另一条独立支路。","Aramis"]
];
export const feedText=Object.fromEntries(allFeedStages.map((id,i)=>[id,rows[i]]));
const fmt=(a,n,u='')=>(Math.abs(a)<.5*10**-n?0:a).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {i,x,t,E,span,charge,heading,peak,kick}=s;
 const e=[l('Kinetic energy','动能'),E<1000?fmt(E,2,'MeV'):fmt(E/1000,3,'GeV')];
 const z=[l('Side offset','横向偏移'),fmt(s.point[2]*1e3,2,'mm')];
 const y=[l('Beam height','束流高度'),fmt(s.point[1]*1e3,2,'mm')];
 const b=[l('Plan angle','俯视转角'),fmt(heading/rad,3,'°')];
 const a=[l('Projected x','纵向坐标'),fmt(x,2,'m')];
 const d=[l('RMS example','均方根脉宽'),span>=1000?fmt(span/1000,2,'ps'):fmt(span,1,'fs')];
 const q=[l('Per bunch','单束电荷'),fmt(charge,0,'pC')],p=[l('Peak estimate','估计峰值'),peak<1000?fmt(peak,0,'A'):fmt(peak*.001,2,'kA')];
 if(i===0||i===1)return [[l('UV pulse','紫外光'),'260 nm'],[l('Photon energy','光子能量'),'4.77 eV'],q];
 if(i===28||i===29)return [e,[l('Screen','屏幕'),i===28?l('In beam','已插入'):t<.71?l('Retracting','移出中'):l('Clear','已退出')],[l('Pulse','脉冲'),l('Diagnostic','诊断专用')]];
 if(i===8||i>=43&&i<=45)return [e,[l('Bunch spacing','束间距'),'28 ns'],[l('RF pulses','射频重复率'),'100 Hz']];
 if(i>=46&&i<=48||i===70||i===71)return [[l('DC total','直流合计'),fmt(kick.dc,2,'mrad')],[l('AC total','交流合计'),fmt(kick.ac,2,'mrad')],[l('Vertical kick','竖直偏转'),fmt(kick.total,2,'mrad')]];
 if(i>=49&&i<=51||i>=72&&i<=73)return [y,z,[l('Bunch slot','束团时刻'),fmt(kick.ns,0,'ns')]];
 if(i>=52&&i<=58||i===74)return [y,z,b];
 if(i>=21&&i<=25||i>=35&&i<=39)return [d,z,p];
 if(i>=65&&i<=68||i>=83&&i<=88||i>=13&&i<=15)return [a,z,b];
 if(i===69||i===91)return [e,d,q];
 if([6,7,26,40,89].includes(i))return [a,p,q];
 return [a,e,d];
}
