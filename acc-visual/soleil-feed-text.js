import {feedStages,gate,layout,feedBooster as R,dispersive,loadWidth,timing,turns,h0} from './soleil-feed.js';
import {rad} from './soleil-time.js';
const rows=[
 ["Thermionic emission","热阴极发射","Heat lets electrons escape the replaceable cathode of the HELIOS triode. The mesh ahead controls their passage.","HELIOS 三极枪的可更换阴极受热，电子从表面逸出。前方的栅网控制电子通过。","e⁻"],
 ["Open a short gate","打开短脉冲窗口","For a short pulse, a grid signal selects about 2 ns. This example follows one of the packets leaving the gun.","短脉冲模式下，栅极信号选出约 2 ns 的窗口。这里跟随其中一束电子。","2 ns"],
 ["Reach 90 keV","加速至 90 keV","The accelerating gap transfers electrical potential energy into kinetic energy. Electrons leave through the opening in the anode.","电子在加速间隙把电势能转化为动能，从阳极开口飞出。","90 kV"],
 ["A replaceable gun","可独立维护的电子枪","Two ion pumps maintain the gun vacuum. Isolation valves allow the source to be replaced without venting the downstream accelerating structures.","两台离子泵维持电子枪真空。隔离阀关闭后可以更换电子枪，同时保持下游加速管真空。","65 L/s"],
 ["Electrostatic cleaning","静电清束","A 700 V deflector steers dark current sideways between short pulses. During the selected time window the beam passes straight through.","短脉冲之间，700 V 偏转器将暗电流扫向侧面。选定时间窗内的束流沿直线通过。","700 V"],
 ["Aperture and dark current","小孔截除暗电流","The red trajectory reaches the metal around a circular aperture. Electrons inside the timed window clear its centre.","红色轨迹打在圆孔周围的金属上。处在时间窗内的电子从孔中心通过。","Ø"],
 ["Switch to a long train","切换到长脉冲列","For the following example the gun delivers 1.4 ns pulses about 2.84 ns apart over 300 ns. The nominal linac output is 8 nC per train.","以下采用长脉冲模式。电子枪以约 2.84 ns 的间隔产生宽 1.4 ns 的脉冲，持续 300 ns，直线出口标称总电荷 8 nC。","300 ns"],
 ["A 3 GHz gap","3 GHz 预聚束间隙","The TM₀₁₀ cavity shifts the energy of successive slices. Follow one S-band interval inside a longer gun pulse.","TM₀₁₀ 腔改变不同时间切片的能量。这里观察长枪脉冲内的一个 S 波段时间区间。","TM₀₁₀"],
 ["Faster electrons catch up","束尾追赶束头","Small differences in kinetic energy matter at 90 keV. Late orange electrons drift faster than the early green ones.","90 keV 时微小的能量差会产生明显速度差，后到的橙色电子逐渐追上先到的绿色电子。","Δv"],
 ["A standing wave","驻波聚束","The field oscillates at fixed positions. In the π/2 structure, accelerating cells alternate with coupling cells.","电场在固定位置振荡。π/2 模式下，加速腔格与耦合腔格交替排列。","π/2"],
 ["Count the active cells","区分两种腔格","The metre-long buncher contains 43 cells. Its 22 accelerating cells act on the beam while the intervening cells couple the RF fields.","一米长的聚束段含 43 格，其中 22 格用于加速，中间的耦合格传递射频场。","43"],
 ["Leave the buncher","离开聚束器","The standing wave raises the kinetic energy to about 15 MeV while the surrounding solenoid guides the beam.","驻波把动能提高至约 15 MeV，外部螺线管同时约束横向运动。","15 MeV"],
 ["One final axial lens","最后一只轴向透镜","A Glaser lens sets the beam size entering the first long accelerating structure. The section itself has no continuous focusing solenoid.","格拉泽透镜调节第一支长加速管入口的束宽，管身周围没有连续聚焦螺线管。","Bz"],
 ["Split the RF power","分配射频功率","The first 35 MW klystron feeds S1 and the bunching stages through separate waveguides. A second unit powers S2.","第一台 35 MW 速调管通过不同波导向 S1 和聚束段馈电，第二台负责 S2。","TH2100"],
 ["Follow the crest","随行波波峰前进","In the travelling-wave structures the accelerating phase advances by 120° per cell. Compare the moving phase with the fixed standing-wave pattern upstream.","行波加速管中每格相位推进 120°。可以与上游位置固定的驻波图样比较。","2π/3"],
 ["A reused accelerating tube","再次服役的加速管","The two 4.5 m tubes came from CERN's LIL injector. The demonstration divides the remaining energy gain between them.","两支 4.5 米加速管来自欧洲核子研究中心的 LIL 注入器。演示将后续能量增益分配给两支管。","S1"],
 ["Measure the pulse train","测量脉冲列","A fast current transformer senses the time structure without intercepting the beam. Integrating its waveform gives charge.","快速电流变压器能在不拦截束流的情况下测出时间结构，波形的积分可换算为电荷。","FCT"],
 ["Match into the second tube","匹配第二支加速管","The interstage triplet reshapes the two transverse envelopes so the entire train can enter S2.","管间的三联四极铁分别调整水平、垂直包络，使整列电子进入 S2。","QT"],
 ["The head sees more voltage","束头看到更高电压","Earlier electrons extract stored energy from the structure. Later slices see less accelerating field and leave with lower energy.","先到的电子从加速管提取储能，使后续电子遇到的加速场减弱，束尾能量降低。","ΔE"],
 ["Compensate while filling","在填充过程中补偿","Send the head into S2 before the RF has fully filled the tube. Rising field strength then offsets the energy taken by earlier slices.","让束头在 S2 射频场尚未填满时进入。持续增长的场强补偿先到电子提取的能量。","S2"],
 ["A narrower spectrum","能谱收窄","For a published 9.3 nC commissioning case, compensation reduced the measured FWHM from 3.75 to 0.77 MeV. The curves illustrate that comparison.","公开调试中有一组 9.3 nC 数据，补偿使能谱半高全宽从 3.75 MeV 降至 0.77 MeV。图形按这两个宽度示意。","100 MeV"],
 ["Sum the pulses","对脉冲求和","The transformer at the linac exit measures the transmitted charge. The following 300 ns train uses the nominal 8 nC example again.","直线出口的变压器读出通过的电荷。后续回到标称 8 nC、300 ns 脉冲列的例子。","FCT"],
 ["Exit HELIOS","离开 HELIOS","The 100 MeV electrons enter LT1. Only a representative part of the train is enlarged in local views.","100 MeV 电子进入 LT1。局部画面放大脉冲列中有代表性的一小段。","HELIOS"],
 ["Set the first waist","设置第一处束腰","The first LT1 quadrupole acts in opposite senses on the two planes, setting the waist together with the next lens.","LT1 第一只四极铁对两个方向的作用相反，与下一只透镜共同调节束腰。","QP1"],
 ["Four input quadrupoles","入口四只四极铁","QP1 to QP4 shape the beam reaching the first bend. A horizontal shift here would bias momentum selection downstream.","QP1 至 QP4 控制第一弯前的束流。这里的水平偏移会影响下游动量筛选。","QP4"],
 ["Turn by fifteen degrees","偏转十五度","With D1 on, electrons take the curved branch to the booster. With it off, a diagnostic pulse would reach the emittance monitor straight ahead.","D1 通电时，电子进入通往增强器的弯曲支路。关闭时，诊断脉冲可以直达前方发射度监测站。","D1"],
 ["A momentum image","把动量映射到位置","At the analysing slit, different momenta land at different horizontal positions. The displayed dispersion is illustrative.","分析狭缝处，不同动量的电子对应不同的水平位置。图中采用示意色散。","η"],
 ["Reject the wings","截去能谱两翼","Particles outside the gap strike the jaws. During HELIOS commissioning the slit could also scan the energy spectrum at 0.25% resolution.","开口外的电子被两侧狭缝截住。HELIOS 调试时还利用狭缝以 0.25% 的分辨率扫描能谱。","COLL"],
 ["Prepare a second turn","准备第二次转向","QP5 and QP6 sit between two bends of the same sign. They control how the separation of the momentum slices evolves.","QP5 与 QP6 位于两个同向弯铁之间，调节各动量切片的分离程度。","QP5 · 6"],
 ["Another fifteen degrees","再转十五度","D2 adds a second 15° deflection. The narrow aperture of the injection line is now directly ahead.","D2 再偏转 15°，前方就是注入段的狭窄通道。","D2"],
 ["The seventh lens","第七只透镜","The final quadrupole of LT1 works with a shared booster quadrupole to match the incoming beam.","LT1 的最后一只四极铁与增强器共用四极铁配合，匹配入射束流。","QP7"],
 ["Last screen before injection","注入前最后一块屏","The profile screen stays retracted for the train that will enter the booster. Steering coils place the centroid in the septum channel.","真正送往增强器的脉冲列通过时，束斑屏保持退出。校正线圈把束团中心引向隔板通道。","ECR3"],
 ["The 7.5° septum","7.5° 注入隔板","A 300 mm septum bends the incoming beam by another 7.5°. The adjoining aperture provides an unobstructed path on later turns.","300 mm 长的注入隔板再偏转 7.5°。相邻通道为后续循环电子保留净空。","SEPI"],
 ["Off-centre in QPD","偏轴穿过 QPD","The incoming train crosses a shared defocusing lens off-centre. Its gradient changes the slope before the line meets the circulating orbit.","入射脉冲列偏轴穿过共用散焦透镜，梯度使斜率改变，随后轨迹逐渐与闭轨相交。","QPD"],
 ["Remove the final angle","消除最后的入射角","A fast kicker supplies the nominal 12.95 mrad deflection at 100 MeV. Each packet in the train needs the same kick.","快速踢铁在 100 MeV 时提供标称 12.95 mrad 偏转。列中每束电子都要受到同样的作用。","12.95 mrad"],
 ["A gap for switching","利用空档关断","The train lasts 300 ns. The first electrons return after about 522 ns, leaving a short interval for the injection field to fall.","脉冲列持续 300 ns，最先到达的电子约 522 ns 后返回，剩余空档供注入场关断。","Δt"],
 ["The first return signal","首次回转信号","A nearby position pickup reports the centroid on successive turns. Overlapping arrivals indicate the launch angle is well matched.","位置拾取器逐圈报告束团中心。多圈位置接近重合说明入射角匹配良好。","BPM"],
 ["One of 36 dipoles","36 块弯铁中的一块","Each main dipole bends 10° over 2.16 m. Its field must follow momentum closely throughout the ramp.","每块主弯铁长 2.16 米，偏转 10°。升能过程中磁场必须紧随动量变化。","10°"],
 ["A space left open","为设备留出的空位","Some FODO half-cells omit the dipole. The empty drift provides room for injection, extraction and RF hardware.","部分 FODO 半单元省去弯铁，保留漂移空间放置注入、引出及射频设备。","D"],
 ["Focusing alternates","交替聚焦","Focusing and defocusing quadrupoles alternate around the booster. The blue and green envelopes reach their maxima at different locations.","聚焦与散焦四极铁沿环交替排列。蓝、绿包络各自在不同位置达到最大值。","QPF"],
 ["Compensate chromaticity","补偿色品","SXD and SXF provide momentum-dependent focusing. The booster lattice uses 28 sextupoles in two families.","SXD 和 SXF 提供与动量有关的聚焦作用。增强器使用两族共 28 只六极铁。","SXD"],
 ["Sample distorted orbits","采样畸变轨道","Each of the 22 position monitors samples a different azimuth. Steering magnets reduce the measured position errors.","22 个位置监测器分布在不同方位，校正磁铁根据这些读数减小轨道误差。","BPM"],
 ["Count transverse oscillations","测量横向振荡","At one reading per turn, the 0.4 and 0.6 signals have identical samples. The nominal horizontal tune of 6.6 selects the 0.6 branch.","每圈采样一次，0.4 和 0.6 两个频率得到相同的样本。结合磁格给出的水平工作点 6.6 选择 0.6 这一支。","νₓ"],
 ["Two matching halves","两个对称半环","The two 78.31 m halves each contain eleven FODO cells. In total, 44 quadrupoles alternate around the booster.","两个约 78.31 米的半环各含 11 个 FODO 单元，合计 44 只四极铁交替分布。","FODO"],
 ["Five copper cells","五个铜腔格","A 352 MHz LEP-type cavity accelerates the train through five gaps. The cells have opposite instantaneous signs, and electrons advance half a period between centres.","352 MHz 的 LEP 型铜腔含五个加速间隙。相邻格瞬时符号相反，电子在两格中心之间恰好前进约半个周期。","352 MHz"],
 ["An intentionally incomplete turn","特意留出空桶","The long pulse occupies about 106 of 184 RF buckets. The empty arc gives both fast kickers time to switch.","长脉冲列约占 184 个射频桶中的 106 个。留下的空弧段供两只快速踢铁切换。","184"],
 ["Raise the field together","磁场同步上升","The RF supplies energy each lap. Dipole and quadrupole currents rise with beam rigidity during the 3 Hz cycle.","射频逐圈提供能量。3 Hz 周期内，弯铁与四极铁的电流跟随磁刚度上升。","3 Hz"],
 ["Eddy currents in the chamber","真空室中的涡流","The changing field induces current in the metal chamber. Its opposing field can change orbit and focusing during the ramp.","变化磁场在金属真空室内激起涡流。感应磁场阻碍原磁场变化，可能引起轨道和聚焦变化。","B(t)"],
 ["Extract at 2.75 GeV","在 2.75 GeV 引出","The nominal dipole field reaches about 0.74 T. Synchrotron radiation now removes approximately 409 keV per turn.","主弯铁磁场达到约 0.74 T。此时同步辐射每圈带走约 409 keV。","2.75 GeV"],
 ["Three slow bump magnets","三只慢凸轨磁铁","DOF1 to DOF3 form a local closed bump. The circulating beam approaches the thin extraction septum while the orbit elsewhere remains nearly unchanged.","DOF1 至 DOF3 形成局部闭合凸轨，使循环束靠近引出薄隔板，其余区域轨道基本不变。","DOF"],
 ["Kick the whole train","一次踢出整列电子","The fast extraction kick is only 1.5 mrad because the closed bump has already supplied much of the displacement. Its pulse covers the whole train.","闭合凸轨已提供大部分位移，因此快速引出只需约 1.5 mrad。脉冲平台覆盖整列电子。","KEX"],
 ["Past the last dipole","离开最后一块弯铁","The kicked trajectory and bumped orbit separate through the following dipole and quadrupole. The finite slope difference creates clearance at the blade.","受踢后的轨迹和凸轨在后续弯铁、四极铁中分开。斜率差让束团能从隔板另一侧通过。","Δx"],
 ["A narrow passage","隔板前的狭窄通道","The illustrative extraction orbit reaches about 19 mm outside the reference line. The unextracted orbit stays on the near side of the blade.","示意引出轨迹到达参考轨道外侧约 19 mm，尚未引出的凸轨位于隔板靠近闭轨的一侧。","19 mm"],
 ["First extraction bend","第一段引出偏转","An in-vacuum eddy-current septum adds 7 mrad. The separated train can now reach the thick septum upstream of LT2.","真空内涡流隔板再偏转约 7 mrad，分离的电子列随即进入 LT2 前的厚隔板区域。","7 mrad"],
 ["A growing gap","间距逐渐增大","Watch the outgoing ray diverge from the closed path. Sufficient separation is needed for the conductor of the second septum.","引出轨迹逐渐远离闭轨。两者之间要留出足够空间，容纳第二级隔板的导体。","QPF"],
 ["Main extraction field","引出主偏转场","The active extraction septum provides a further 110 mrad over one metre, directing the packet into LT2.","有源引出隔板在一米内再偏转约 110 mrad，将束团送入 LT2。","110 mrad"],
 ["Independent vertical trims","独立的垂直微调","Two vertical correctors near the LT2 entrance help control the height and slope of the incoming beam.","LT2 入口附近的两只垂直校正铁调节入射束流的高度与斜率。","CV"],
 ["Start the LT2 match","开始 LT2 匹配","The first quadrupole pair controls the phase ellipse approaching the energy-sensitive part of LT2.","第一对四极铁约束束流相椭圆，使其进入对能量敏感的输运区段。","QP1"],
 ["The first LT2 dipole","LT2 第一弯","Each of four LT2 bends turns the trajectory by about 11.1°. Momentum slices trace different radii in the common field.","LT2 四块弯铁各偏转约 11.1°。不同动量的切片在相同磁场中形成不同弯曲半径。","B1"],
 ["Pause at the emittance station","在发射度站取样","A separate diagnostic shot reaches the inserted screen in the first drift between bends. Light from the spot is directed to a camera.","独立的诊断脉冲打到第一对弯铁之间插入的屏上。束斑发出的光被引向相机。","ECR"],
 ["Move the waist","移动束腰","A quadrupole scan uses many diagnostic pulses. The measured widths constrain the input beam matrix once the dispersion term is accounted for.","四极扫描需要多次诊断打束。扣除色散贡献后，可用束宽数据约束入射束流矩阵。","σₓ"],
 ["Take the screen out","退出诊断屏","The screen retracts before the next train advances. Particles which struck it do not reappear farther down the line.","屏完全撤出后，下一列电子才继续前进。已经撞到屏上的电子在此结束。","LT2"],
 ["Complete the first pair","完成第一对弯转","The second dipole continues the same turn. Downstream quadrupoles reshape the momentum-dependent separation.","第二块弯铁沿相同方向继续偏转。下游四极铁重新调节不同动量电子之间的距离。","B2"],
 ["The central doublet","中部双联透镜","QP3 and QP4 form a doublet between the two groups of dipoles. Both plane sizes must fit the next chamber.","QP3 和 QP4 在两对弯铁之间组成双联透镜。两个横向方向都要适应下一段管径。","QP3 · 4"],
 ["A long baseline","长漂移后的读数","The first LT2 BPM sits beyond a long drift. A small angular error becomes a larger position error over this distance.","LT2 第一只 BPM 位于长漂移段之后。很小的角度误差经过这段距离会转化为较大的位置误差。","BPM1"],
 ["The close pair of bends","紧邻的最后两弯","B3 and B4 occupy a much shorter interval than the first pair. Together they bring LT2 close to the storage-ring tangent.","B3 和 B4 的间距远小于第一对弯铁。两弯合力把 LT2 方向带到接近储存环切线。","B3 · 4"],
 ["Three lenses near the ring","环前的三只透镜","QP5, QP6 and QP7 control the optical match at the off-axis injection point. The centroid must also clear the blade.","QP5、QP6、QP7 控制偏轴注入点的光学匹配，同时要使束流中心避开隔板边缘。","QP7"],
 ["Last trajectory check","最后一次轨迹检查","BPM3 checks the trajectory without intercepting this train. The adjacent profile screen remains retracted.","BPM3 在不截断电子列的情况下检查轨迹，邻近束斑屏保持撤出。","BPM3"],
 ["First active half","有源厚隔板前半段","The LT2 lattice represents the main injection septum as two half-metre sections. The first contributes 55 mrad.","LT2 磁格将注入主隔板分为两段，每段半米。第一段提供 55 mrad 偏转。","55 mrad"],
 ["Complete the active bend","完成主偏转","The second section adds another 55 mrad. The narrowing gap leaves room for a much thinner final septum.","第二段再提供 55 mrad。此时两轨间距已经收窄，最后一级需要更薄的隔板。","110 mrad"],
 ["A thin shield in vacuum","真空中的薄屏蔽层","A passive septum uses a thin conductive screen inside the vacuum chamber. The effective wall including shielding is about 3.5 mm.","无源隔板在真空内设置薄导电屏，加上屏蔽层的有效壁厚约 3.5 mm。","3.5 mm"],
 ["Shield by induction","利用感应电流屏蔽","Eddy currents circulate in the screen during the pulse. Their field suppresses the changing field in the nearby storage channel.","脉冲作用期间，薄屏中形成闭合涡流。感应场抑制旁边储存通道内的磁场变化。","Iₑ"],
 ["Merge directions","入射束与环轨道平行","The last 600 mm provide 23.74 mrad. The train exits parallel to the storage orbit at an illustrative inward displacement of 21 mm.","最后 600 mm 提供 23.74 mrad 偏转。电子列平行于储存环参考轨道离开，在本例中向环心偏移 21 mm。","21 mm"]
];
export const feedText=Object.fromEntries(feedStages.map((id,i)=>[id,rows[i]]));
const fmt=(v,n=2,u='')=>(Math.abs(v)<.5*10**-n?0:v).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {i,x,t,E,f,p,ex,delay,dtime}=s;
 const e=[l('Energy','能量'),E<1?fmt(E*1e3,1,'keV'):fmt(E,2,'MeV')];

 const pos=[l('Station','里程'),fmt(p===R&&x>=0?x%R.C:x,2,'m')];
 const time=[l('Model width','示例时宽'),fmt(s.span,1,'ps')];
 const cap=[l('RF voltage','射频电压'),fmt(s.voltage,1,'kV')],u=['U₀',fmt(s.loss,s.loss<1?3:1,'keV')];
 const off=[l('Offset','偏移'),fmt(s.off*1000,2,'mm')];
 const angle=[l('Heading','平面角'),fmt((s.heading/rad+540)%360-180,3,'°')];
 if(i===0)return [[l('Source','电子源'),l('Heated','热阴极')],[l('Emission','发射比例'),fmt(t*100,1,'%')],['SOLEIL','HELIOS']];

 if(i===1||i===4||i===5)return [[l('Time','时间'),fmt(delay,2,'ns')],[l('Gate','门控'),fmt(100*gate(delay),1,'%')],['FWHM','2 ns']];
 if(i<=3)return [e,['HV','90 kV'],['v / c',fmt(s.beta,4)]];
 if(i===6||i===21||i===22)return [[l('Train','脉冲列'),'300 ns'],[l('Spacing','间隔'),fmt(layout.period,3,'ns')],[l('Charge','电荷'),'8 nC']];
 if(i<12)return [e,time,['RF','2998.3 MHz']];
 if(i>=18&&i<=20)return [e,['FWHM',fmt(loadWidth(s.comp),2,'MeV')],[l('Test charge','测试电荷'),'9.3 nC']];
 if(i<23)return [e,pos,['v / c',fmt(s.beta,7)]];
 if(i<32)return [pos,e,['η',fmt(dispersive(x),3,'m')]];
 if(i===32)return [pos,e,angle];
 if(i<35||i>=50&&i<=52)return [pos,e,off];
 if(i===35)return [e,['Δt',fmt(s.trigger,1,'ns')],[l('Field','场强'),fmt(timing(s.trigger)*100,1,'%')]];
 if(i===42)return [['νₓ','6.6'],[l('Turn','圈次'),String(s.orbitSample)],[l('Mirror peaks','镜像峰'),'0.4 / 0.6']];
 if(i===48)return [e,[l('Ramp / turn','每圈升能'),fmt(s.ramp.kinetic,2,'keV')],[l('Total needed','总需求'),fmt(s.ramp.required,2,'keV')]];
 if(i===60)return [[l('Lens scan','透镜扫描'),s.lens.toFixed(3)],['σₓ',fmt(Math.hypot(.352,1.35*s.lens-.19),3,'mm')],['σᵧ','0.660 mm']];
 if(i<44)return [pos,e,['Bρ',fmt(E/299.792458,3,'T m')]];
 if(i===44||i===48)return [e,cap,u];
 if(i<49)return [e,[l('Ramp','升能'),fmt(s.elapsed,1,'ms')],['B',fmt(s.field,3,'T')]];
 if(i===49)return [e,['DOF','3'],['KEX','1.5 mrad']];
 if(i<68)return [e,[x<h0?l('After extraction','引出后'):'LT2',fmt(x<h0?x:x-h0,2,'m')],angle];
 return [e,[l('To exit','距出口'),fmt(p.C-x,3,'m')],[l('Inward','向内'),fmt(1000*s.point[2],2,'mm')]];
}
