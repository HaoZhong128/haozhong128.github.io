import {feedStages,layout as P,gun as G,micro,arrive,rigidity,invert,scan,sigma,sliceAt,turns,dispDump,dispLt,dispTr,tracks,probe,read,bucket} from './tps-feed.js';
import {rad} from './tps-time.js';
const rows=[
 ["Electrons from a hot surface","热阴极发射","The heater supplies energy to the cathode. Electrons near the surface can escape into the vacuum.","灯丝加热阴极，表面一部分电子获得足够能量逸入真空。","e⁻"],
 ["One pulse through the grid","栅极放行一个脉冲","An electric pulse opens a short emission window. Follow a 1 ns example from the single-bunch gun mode.","栅极电压短暂改变，允许电子通过。这里选取单束团模式下约 1 ns 的发射窗口。","1 ns"],
 ["A 90 kV gap","直流枪加速间隙","Electrons move toward the higher potential. A 90 kV potential difference adds 90 keV to each electron.","电子朝高电势一侧运动，穿过 90 kV 电势差后，每个电子获得 90 keV 动能。","90 kV"],
 ["Image current at the wall","管壁镜像电流","Moving charge induces a return current on the pipe. A wall current monitor samples its timing without intercepting the pulse.","电子脉冲经过时，真空管壁产生回流。壁电流监测器利用这个信号读取脉冲到达时间。","WCM"],
 ["Confine a slow beam","约束低能电子束","In the solenoid fringe the trajectories start to rotate. The axial field helps keep the beam narrow while its speed is still low.","电子在螺线管边缘开始旋转，轴向磁场帮助约束低能电子束的横向扩张。","Bz"],
 ["One low-frequency gap","次谐波预聚束","The 499.654 MHz gap gives early electrons less energy and late ones more. The 15 keV modulation amplitude is illustrative.","499.654 MHz 单腔让早到电子少得能量、晚到电子多得能量。示例能量调制幅度为 15 keV。","SHPB"],
 ["The tail catches up","束尾追上束头","Follow the orange late slice as it gains on the blue early slice. Each time offset is propagated with the speed calculated from its energy.","橙色束尾追近蓝色束头。动画按各切片获得的能量计算速度，并更新到达时间。","β"],
 ["Compare arrival times","比较到达时刻","Compare two input slices at ±0.30 ns. Their time separation shrinks during the drift to the primary buncher.","比较初始时刻为 ±0.30 ns 的两层电子。随着束流漂向初聚束器，两者的到达时差逐渐缩小。","Δt"],
 ["Four primary cells","四腔初聚束器","The field advances by 120° per cell. The primary buncher brings the beam from 90 to about 300 keV.","初聚束器中相邻两腔的场相位差为 120°，束流动能从 90 keV 提升到约 300 keV。","PBU"],
 ["Sixteen final cells","十六腔末聚束器","A 160° phase advance per cell suits the next velocity range. The final buncher raises the beam toward 3 MeV.","末聚束器采用相邻腔相差 160° 的模式，配合逐渐提高的束流速度，将能量推向 3 MeV。","FBU"],
 ["Ready for the long tubes","进入高速加速段","At 3 MeV the electron already travels at about 99% of light speed. The downstream cells can now have nearly uniform spacing.","电子达到 3 MeV 时，速度已接近光速的 99%。后面的长加速管可以采用近似等间距的腔节。","3 MeV"],
 ["Three RF stations","三套射频功率源","In normal service the first RF station also feeds the S-band bunchers. Follow the waveguide from the klystron into the first section.","常规模式下，第一套功率源还向 S 波段聚束器供电。沿波导可看到速调管如何把功率送入第一加速段。","RF 1"],
 ["Disc-loaded waveguide","盘荷波导","Each 5.2 m accelerating section contains 156 cells. Copper irises couple the wave from one cell to the next.","每根 5.2 m 加速管有 156 个腔节。铜盘中心的小孔让射频场从一节耦合到下一节。","156"],
 ["Run with the RF wave","电子与行波同步","An electron travels about one cell during a third of a 3 GHz cycle. A 120° phase advance keeps it near the accelerating crest.","在约 3 GHz 射频的三分之一周期内，电子前进约一节。每节 120° 的相移让电子持续接近加速波峰。","2π/3"],
 ["First accelerating section","第一加速段","For this illustration the three long tubes share the 147 MeV gain equally. The first takes the 3 MeV input to 52 MeV.","示例把 147 MeV 的能量增益均分给三根长加速管。第一根将电子从 3 MeV 加速至 52 MeV。","ACC 1"],
 ["Observe between sections","段间观察屏","A retractable screen can reveal a transverse profile during a test shot. It stays clear during acceleration to the booster.","调试时可插入荧光屏观察束斑。正常向增强器供束时，屏幕收回，让脉冲继续前进。","SM4"],
 ["More momentum at nearly c","第二段增加动量","The second structure adds another 49 MeV in the example. Energy grows rapidly even as the speed approaches a limit.","示例第二段再增加 49 MeV。速度已接近光速，继续加速的效果主要体现在能量和动量上。","ACC 2"],
 ["Reach 150 MeV","达到注入能量","The third section reaches the nominal booster injection energy. The three pulse colours distinguish a main peak and two possible satellites.","第三段达到增强器标称注入能量。三种颜色区分一个主峰和可能伴随它的两个小峰。","ACC 3"],
 ["Resolve the small peaks","分辨相邻小峰","A 3 GHz cycle lasts about 334 ps. A central bunch with two smaller neighbours was reported at TPS. Their relative weights here are synthetic.","约 3 GHz 的周期为 334 ps。TPS 文献曾观察到主束团两侧各有小束团。这里的相对强度为示意值。","FCT"],
 ["Time shape and total charge","脉冲形状与总电荷","A fast transformer resolves the pulse shape. An integrating transformer records its total charge. The displayed waveform is synthetic.","快电流互感器读出脉冲形状，积分电流互感器读出总电荷。图中波形由示例脉冲合成。","ICT · FCT"],
 ["Change one lens","改变一块四极铁","Scan the strength of Q1A and let different test pulses drift toward the screen. The thin-lens example leaves the other lenses in this interval off.","逐次改变 Q1A 强度并观察不同调试脉冲。本段采用薄透镜示例，区间内其余透镜暂时关闭。","Q1A"],
 ["Measure the spot size","记录横向束宽","A screen intercepts one test pulse per setting. The spot narrows and then broadens as the waist moves past the screen. Its width is magnified.","每个强度用一个调试脉冲成像。束腰越过屏幕时，束斑先收缩再展开。横向宽度已放大。","σ²"],
 ["Recover emittance","由束宽反推发射度","The quadratic dependence of squared width on lens strength gives three independent second moments. Their determinant gives the squared geometric emittance.","束宽平方随透镜强度呈二次变化，可反推出三个二阶矩。束流协方差矩阵的行列式等于几何发射度的平方。","ε"],
 ["One magnet with two routes","一块磁铁选通两路","The same wide dipole selects either the linac diagnostic line or the normal injection line. Each setting takes a separate pulse.","同一块宽极面二极铁按励磁电流选择诊断支路或正常注入线。两种设置分别使用不同脉冲。","LTB · LTD"],
 ["Turn to the dump line","转入诊断支路","At the 232 A design setting the dipole bends the diagnostic pulse by 31°. Electrons with higher momentum turn less.","设计电流 232 A 对应 31° 偏转，脉冲进入诊断支路。动量较大的电子偏转较少。","31°"],
 ["Read momentum on a screen","屏上读出动量偏差","The bend converts momentum offsets into horizontal shifts. The example screen position uses first-order sector dispersion with a downstream drift.","弯铁把动量偏差变成水平位置差。示例按扇形磁铁和后续漂移的一阶色散计算屏上偏移。","SME"],
 ["Absorb a test pulse","吸收诊断脉冲","With the screen withdrawn a diagnostic shot terminates in the absorber. Its deposited energy is transferred to the material.","收起观察屏后，另一个诊断脉冲到达吸收体，束流能量沉积在材料中。","LTD"],
 ["Return to the switch","回到分支磁铁","The camera returns to the dipole while the diagnostic branch goes dark. A fresh pulse waits at the entrance.","诊断支路熄灭，镜头沿支路回到分支磁铁。入口上游等待的是新一发电子脉冲。","83 A"],
 ["Turn toward the booster","转向增强器","At the 83 A design setting the same pole bends the new pulse by 11°. Its effective magnetic length is 442.2 mm for this route.","设计电流改为 83 A，新脉冲在同一块磁铁内转过 11°。这一路的有效磁长为 442.2 mm。","11°"],
 ["Momentum fans out","分开不同动量","The LTB optics enlarge the separation of equal and opposite momentum offsets near the slit. The coloured paths are schematic dispersion samples.","低能输运线在狭缝附近放大不同动量电子的位置差。彩色轨迹采用示例色散函数。","ηₓ"],
 ["Select the central band","狭缝选择中心动量带","The horizontal jaws clip the outer rays at large dispersion. Compare the inner and outer momentum slices at the gap.","水平狭缝放在色散较大处。比较内外两组电子，最外侧轨迹被狭缝挡下。","HS"],
 ["Translate opening to momentum","把开口换成动量范围","For a narrow incident beam, divide the example half-opening of 5.5 mm by 1.23 m of dispersion to estimate the accepted relative momentum range.","忽略实际束宽时，用示例半开口 5.5 mm 除以色散 1.23 m，可估算接收的相对动量范围。","δ"],
 ["Restore the beam envelope","恢复输运包络","The downstream quadrupoles match the transverse envelope to the booster. The separated colours move closer together in this optical example.","下游四极铁把束流横向包络与增强器匹配。示例中动量不同的轨迹逐渐靠近。","Q3"],
 ["Check the injection trajectory","核对注入轨迹","Position monitors compare signals around the chamber. Corrector coils steer the centroid before the injection septum.","束流位置监测器比较真空室周围的电极信号，校正线圈在注入隔板前修正束流中心。","BPM"],
 ["Count the transmitted charge","测量通过的电荷","An integrating transformer near the end of the LTB compares delivered charge with the upstream reading. The charge pair is illustrative.","在低能输运线末端，积分电流互感器把送达的电荷与上游读数比较。数值采用合成示例。","ICT"],
 ["Bend into the straight","隔板引向直线段","The 0.8 m injection septum turns the incoming pulse by about 12°. A remaining 16 mrad angle aims it toward the booster axis.","长 0.8 m 的注入隔板将脉冲转过约 12°，留下约 16 mrad 的入射角，使束流朝增强器轴线靠近。","SI"],
 ["Cross the remaining distance","跨过剩余横向间距","The incoming trajectory approaches the reference line. Its small angle closes the offset in the drift toward the kicker.","入射轨迹沿小角度逐渐接近参考轨道。束流向冲击磁铁漂移时，横向距离不断减小。","−16 mrad"],
 ["Cancel the angle","消除剩余夹角","The 0.5 m kicker supplies the remaining change in angle. At its exit the pulse is on the booster orbit with a parallel tangent.","长 0.5 m 的冲击磁铁抵消入射夹角。束流到达出口时，位置和方向都与增强器轨道匹配。","KI"],
 ["Turn off before the return","在下一圈前退磁","A 1 µs flat pulse and a 350 ns falling edge fit inside the 1.657 µs revolution period. The returning bunch sees no second kick.","1 µs 的平顶和 350 ns 的下降沿短于约 1.657 µs 的回旋周期，电子再次到达时磁场已经消退。","350 ns"],
 ["End of the straight","直线段末端","Q1 and Q2 adjust the beam waist near the centre of the 6.02 m straight. Their paired lenses control both transverse planes.","Q1 和 Q2 调节长 6.02 m 直线段中央附近的束腰，用成对透镜控制两个横向平面的包络。","Q1 · Q2"],
 ["A half-length bend","半长弯铁","A BH magnet begins the matching section. Its 0.8 m magnetic length gives a 3.75° turn, half the turn of a full BD magnet.","入口匹配段以一块 BH 磁铁起弯。0.8 m 的磁长产生 3.75° 偏转，等于全长 BD 磁铁的一半。","BH"],
 ["Four position signals","四路位置读数","A beam closer to one electrode produces a stronger signal there. Compare opposite pairs at one of 60 booster monitors.","束流靠近某个电极时，该路信号更强。这里选取增强器 60 个位置监测器中的一个，比较两对信号。","BPM 1"],
 ["Correct momentum dependence","修正色品","Sextupoles at a dispersive location give off-momentum particles a different effective focusing gradient. Their strength controls the tune slope.","在有色散的位置，六极铁让不同动量的粒子感受到不同的有效聚焦梯度，从而调节工作点对动量的斜率。","SM"],
 ["Combined-function focusing","组合功能聚焦铁","QF contains quadrupole and sextupole field terms. The linear term focuses in one plane while the quadratic term changes focusing with position.","QF 同时包含四极和六极场分量。线性项在一个平面聚焦，二次项使聚焦强度随横向位置变化。","QF"],
 ["Bend and focus together","弯转与聚焦共用磁铁","A 1.6 m BD turns the reference orbit by 7.5°. Its gradient also provides part of the alternating focusing in the arc.","1.6 m 长的 BD 让参考轨道偏转 7.5°。它的场梯度同时承担部分交替聚焦作用。","BD"],
 ["Nine bends per sector","每个超周期九块弯铁","Seven full bends lie between two half bends. Each sector turns through 60°. Six identical sectors close the booster orbit.","两块半长弯铁之间排列七块全长弯铁，每个超周期偏转 60°，六个超周期闭合增强器轨道。","9BA"],
 ["Five coupled cells","五腔常温加速腔","A five-cell PETRA structure supplies the booster RF voltage. The model places it in a representative straight and keeps its axis tangent to the ring.","五腔 PETRA 常温结构向增强器提供射频电压。模型把它放在示例直线段，腔轴与轨道切线平行。","PETRA"],
 ["A half-cycle between cells","相邻腔间飞过半个周期","Adjacent cells have opposite axial fields at any instant. The field reverses during the flight to the next gap, so the energy kicks add.","相邻腔内瞬时电场方向相反。电子飞到下一个间隙时，电场也反向，各间隙的加速作用因此相加。","π"],
 ["One RF bucket, three peaks","一个射频桶内的三个峰","The main bunch and its two neighbours fit inside one 500 MHz period. Cyan arrives early and orange late. Height now represents energy error.","一个 500 MHz 周期覆盖主束团和两侧小峰。青色先到，橙色后到。从这里起，竖直位移表示能量偏差。","3 → 1"],
 ["Same time, different energies","时间接近，能量分开","Watch successive passages at the same cavity. Near turn 15 the time offsets nearly vanish while opposite energy offsets are largest.","在同一射频腔逐圈观察。约第 15 圈时，两个小峰的到达时差接近零，但正负能量偏差接近最大。","15"],
 ["The order reverses","前后次序交换","The higher-energy slice takes a longer path above transition. The early and late slices swap places by about turn 30 in the example.","在过渡能量以上，高能切片绕行的路程较长。示例约第 30 圈，原先早到和晚到的两个峰交换位置。","30"],
 ["Longitudinal capture","纵向相空间中的捕获","The two satellite centroids remain bounded over 300 model turns. Their loops use a low-current RF map. Individual losses and collective fields are omitted.","两个小峰的中心在 300 圈内保持有界运动。轨迹来自低流强射频映射，未模拟单粒子损失和集体场。","300"],
 ["Two concentric machines","同一隧道内的两座环","The 496.8 m booster sits inside the 518.4 m storage ring. Both run clockwise. Each visible lap represents many physical turns.","496.8 m 增强器位于 518.4 m 储存环内，两束电子均沿顺时针运行。画面一圈代表实际许多圈。","496.8 m"],
 ["A 3 Hz magnet cycle","磁场按 3 Hz 循环","Follow a half-cosine example from the minimum to maximum field. The rising half-cycle takes about 167 ms.","示例用半个余弦周期表示磁场从最低值上升至最高值的过程，升场历时约 167 ms。","3 Hz"],
 ["Keep the radius fixed","保持弯转半径","Beam momentum rises while magnetic rigidity grows. Increasing the dipole field in step keeps the orbit on the same 12.22 m bending radius.","电子动量和磁刚度同时增大，二极铁磁场随之上升，使弯转半径保持约 12.22 m。","Bρ"],
 ["Highest gain near mid-ramp","升能中段每圈增益最大","The slope of the energy curve sets the net gain per turn. It peaks near the midpoint and decreases toward extraction.","能量曲线的斜率决定每圈净增益。增益在升能中段附近最大，接近引出时逐渐减小。","ΔE"],
 ["Radiation on a bend","弯铁中的辐射损失","The photons leave near the instantaneous tangent. Radiated energy per turn scales as the fourth power of beam energy at fixed radius.","光子沿瞬时切线附近飞出。弯转半径固定时，每圈辐射损失随电子能量的四次方快速增长。","U₀"],
 ["Find a stable RF phase","寻找稳定同步相位","The RF kick covers both the desired ramp and radiation loss. On the falling slope a late electron receives less energy.","射频既要补偿辐射损失，也要提供目标净增益。选取下降沿时，晚到电子获得的能量较少。","φₛ"],
 ["Ready at 3 GeV","达到 3 GeV","The ramp reaches its crest. The net gain approaches zero but each turn still costs about 586 keV in synchrotron radiation.","升能到达峰值后，每圈净增益接近零，同步辐射损失仍约为每圈 586 keV。","3 GeV"],
 ["Two harmonic numbers","两个谐波数的对齐","Sample once per booster turn at the same azimuth. With a shared 499.654 MHz clock, the outer marker falls back 36 slots per sample. It realigns after 24 booster turns and 23 storage turns.","两环共用 499.654 MHz 时钟。每当增强器转完一圈，就在同一方位采样一次。外环标记每次落后 36 个桶位，增强器 24 圈、储存环 23 圈后重新对齐。","24 / 23"],
 ["Raise the extraction field","引出场提前上升","Time the rising edge in the empty gap before the arriving pulse. Both extraction kickers must reach their flat tops before the beam passes.","两块引出冲击磁铁在电子到达前的空隙内升场，束流通过时都应处在脉冲平顶。","KE"],
 ["First outward kick","第一次向外偏转","The first half-metre kicker changes the direction by 1.3 mrad in this model. The position starts to move away from the booster orbit.","第一块半米长冲击磁铁在模型中改变方向 1.3 mrad，电子开始偏离增强器参考轨道。","KE1"],
 ["Add the second kick","叠加第二次偏转","The second kicker bends in the same direction. Together they create a 2.6 mrad launch angle toward the septum.","第二块冲击磁铁向同一侧偏转，合计形成约 2.6 mrad 的出射角，指向引出隔板。","KE2"],
 ["Build a separation","积累横向间距","The extracted trajectory passes through the last arc toward the septum. The offset is a geometric estimate using integrated kicker angles.","引出轨迹经过弧段向隔板靠近。图中横向偏移按冲击磁铁的积分偏转角作几何估算。","BD41"],
 ["Pass outside the blade","从隔板外侧通过","Compare the central reference trajectory and the orange extracted path. The field region begins across a thin separating plate.","比较参考轨道与橙色引出路径。薄隔板把参考轨道和引出磁场区分开。","SE"],
 ["First extraction septum","第一块引出隔板","The upstream type A AC septum bends the extracted pulse away from the booster by 55.5 mrad over 0.8 m.","上游 A 型交流隔板在 0.8 m 磁长内让引出束继续向外偏转 55.5 mrad。","A"],
 ["Longer type C septum","加长的 C 型交流隔板","The upgraded 1 m type C adds a 76.8 mrad turn. The transfer line now occupies the narrow space between the two rings.","改造后的一米长 C 型交流隔板再偏转 76.8 mrad，束流进入两座环之间狭窄的输运通道。","C"],
 ["Check the outgoing centroid","核查引出束中心","The first position reading compares opposing electrodes. A linear difference-over-sum example recovers both transverse coordinates.","在第一处位置监测器比较相对电极的读数，用归一化信号差的线性示例反推横、纵向位置。","BPM 1"],
 ["Refocus in the corridor","在两圈之间重新聚焦","Seven quadrupoles share this short link. Four use 0.30 m magnetic lengths and the other three use 0.40 m.","两圈之间的短输运线共有七块四极铁。前四块磁长为 0.30 m，后三块为 0.40 m。","Q3"],
 ["Compare off-momentum rays","比较偏离中心动量的轨迹","Near the first large dispersion peak the example momentum slices are farthest apart. The reference trajectory remains centred.","示例中，两个不同动量的切片在色散第一处峰值附近分开最远，参考轨迹仍位于中心。","ηₓ"],
 ["First BTS dipole","高能输运线第一块弯铁","D1 rotates the outgoing tangent back toward the storage straight. The two bend angles are fitted to the published layout and septum angles.","D1 让出射切线转向储存环直线段。两块弯铁的角度依据公开总图与隔板偏转角拟合。","D1"],
 ["Separate matching from bending","在两次弯转间匹配包络","A quadrupole between D1 and D2 changes the envelope. The coloured rays approach a smaller separation before the second bend.","D1 与 D2 之间的四极铁调节包络，彩色轨迹先靠近，再进入第二次弯转。","Q5"],
 ["Second BTS dipole","高能输运线第二块弯铁","D2 continues the rotation. The remaining heading now equals the negative of the two downstream septum turns combined.","D2 沿相同方向继续偏转。此时剩余夹角恰好与下游两块隔板总偏转角大小相等、方向相反。","D2"],
 ["Last quadrupole","最后一块四极铁","The final 0.4 m quadrupole adjusts the input envelope while the dispersion sample shrinks toward the injection straight.","最后一块 0.4 m 四极铁调节入射包络。示例色散随束流靠近注入直线段而减小。","Q7"],
 ["Read the final offset","读取末端偏移量","Compare the first and last position pickups. The small example residual is shown in the local transfer-line coordinates.","比较高能输运线首末两个位置读数。合成示例的末端残余偏移采用输运线局部坐标。","BPM 6"],
 ["Compare the two currents","比较首末电荷","The ratio of two integrated pulse charges estimates transmission through the BTS. The example readings are synthetic.","首末两处脉冲积分电荷之比给出高能输运线的传输效率。所示读数为合成示例。","ICT"],
 ["Approach the storage ring","靠近储存束","The type B injection septum turns the beam by 62.8 mrad. The navy stored beam already runs on a local bump.","B 型注入隔板将入射束偏转 62.8 mrad。深蓝色储存束已在局部凸轨上运行。","B"],
 ["Two channels across one wall","一块薄壁分开两条通道","A 3 mm effective wall separates the two paths at the final type A septum. Its 55.5 mrad bend completes the rotation.","末级 A 型隔板的有效壁厚为 3 mm，两侧分别通过入射束和储存束。55.5 mrad 的偏转补齐剩余夹角。","3 mm"],
 ["Parallel, with an offset","平行进入储存环","The injected centroid finishes 24.5 mm inward from the nominal orbit. Compare it with the bumped stored beam before the downstream kickers act.","注入束中心到达标称轨道内侧 24.5 mm 的位置。此时可与凸轨上的储存束比较，随后由下游冲击磁铁接手。","24.5 mm"]
];
export const feedText=Object.fromEntries(feedStages.map((id,i)=>[id,rows[i]]));

export function feedReading(id,s,l){
 const {i,E,z,t}=s,F=(n,d,u='')=>n.toFixed(d)+(u?' '+u:'');
 const energy=[l('Energy','能量'),E<1?F(E*1000,1,'keV'):F(E,2,'MeV')];
 const station=[l('Station','里程'),F(z,3,'m')],angle=[l('Heading','平面角'),F((s.heading/rad+540)%360-180,3,'°')];
 const offset=[l('Inward','向内'),F(s.off*1000,2,'mm')],rigid=['Bρ',F(rigidity(E),3,'T m')];
 if(i===1)return [[l('Gun gate','栅极窗口'),'1 ns'],[l('Time','时刻'),F(2*t-1,3,'ns')],[l('Grid','栅极'),Math.abs(2*t-1)<.5?l('Open','选通'):l('Closed','截止')]];
 if(i<5)return [energy,['v / c',s.beta.toFixed(5)],['DC','90 kV']];
 if(i<=7)return [energy,['RF','499.654 MHz'],['Δt',F(1000*(arrive(.3,z)-arrive(-.3,z)),2,'ps')]];
 if(i<=17)return [energy,['v / c',s.beta.toFixed(6)],['RF','2.998 GHz']];
 if(i<=19)return [energy,['Δt',F(micro*1000,2,'ps')],[l('RF period','桶间隔'),F(P.period,4,'ns')]];
 if(i<=22){
  const k=.05+(i===20?.5:t);
  return [['1 / f',F(k,3,'m⁻¹')],['σₓ',F(sigma(k),3,'mm')],['εₓ',F(invert(scan).eps,3,'mm mrad')]];
 }
 if(i<=28)return i>=24&&i<=26?[['LTD','31°'],['I','232 A'],['D',F(dispDump(z),3,'m')]]:[['LTB','11°'],['I','83 A'],angle];
 if(i===34)return [['ICT 1','1.50 nC'],['ICT 2','1.32 nC'],[l('Ratio','传输率'),'88.0 %']];
 if(i<=33)return [station,energy,['D',F(dispLt(z),3,'m')]];
 if(i===35)return [energy,station,angle];
 if(i<=38||i>=60&&i<=64)return [station,offset,energy];
 if(i<=47)return [energy,station,rigid];
 if(i<=51){
  const n=i===48?0:i===49?15*t:i===50?15+15*t:30+270*t,v=sliceAt(2,n);
  return [[l('Turn','圈数'),F(n,1)],['Δt',F(1000*v.dt,1,'ps')],['δ',F(100*v.delta,3,'%')]];
 }
 if(i===55||i===56||i===57)return [['U₀',F(s.loss,2,'keV')],['eV',F(s.voltage,1,'keV')],['φₛ',F(s.phase/rad,2,'°')]];
 if(i<=58)return [energy,['B',F(s.field,3,'T')],[l('Turns','圈数'),String(turns(s.elapsed))]];
 if(i===59)return [['BR','828'],['SR','864'],[l('SR index','储存桶序号'),String(bucket(Math.round(24*t)))]];
 if(i===67||i===74){
  const j=i===67?0:5,[x,y]=read(probe(...tracks[j]));
  return [['BPM',String(j+1)],['x',F(x,3,'mm')],['y',F(y,3,'mm')]];
 }
 if(i===75)return [['ICT 1','1.10 nC'],['ICT 2','1.03 nC'],[l('Ratio','传输率'),'93.6 %']];
 if(i>=76)return [[l('Inward','向内'),F(s.point[2]*1e3,2,'mm')],[l('Bump','凸轨'),'16.2 mm'],angle];
 return [station,['D',F(dispTr(z),3,'m')],angle];
}

