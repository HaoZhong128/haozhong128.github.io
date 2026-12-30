import {allFeedStages,SXFEL,phaseAdvance,dbaDelay,sled,trigger} from './sx-feed.js';
import {rad} from './sx-time.js';
const rows=[
 ["Trigger the photoinjector","触发光阴极注入器","The violet UV pulse approaches the cathode. Follow its 10 ps intensity envelope as the leading edge arrives.","紫色光点表示向阴极表面靠近的紫外光。光脉冲强度的半高全宽为 10 ps，前沿先抵达表面。","UV"],
 ["Emit one electron bunch","发射一个电子束团","The blue electrons emerge as the UV pulse arrives. The example integrates the local emission rate to 600 pC.","紫外光抵达表面，蓝色光电子从受光区域陆续逸出。按光脉冲强度累加发射电荷，示例总量为 600 pC。","e⁻"],
 ["The 1.6-cell RF gun","1.6 腔射频电子枪","The extraction field reverses every RF half-cycle. Emission is phased so electrons accelerate away from the surface.","引出电场每半个射频周期反向一次。电子的发射时刻对准使它们远离阴极的加速场。","1.6"],
 ["Compensate divergence","补偿低能束流发散","The main solenoid focuses the newly formed bunch. A smaller coil behind the cathode limits the residual magnetic field on its surface.","主螺线管聚焦新产生的束团。阴极后方的小线圈用于限制阴极表面的残余磁场。","Bz"],
 ["Measure the pulse charge","测量脉冲电荷","The area of an integrating current transformer signal measures the charge that crossed the pickup.","对电流互感器信号积分，可以得到通过探头的电子束电荷。","600 pC"],
 ["Let the laser in","驱动激光入射","An optical port admits the laser toward the cathode. The diagram separates light from the electrons already moving downstream.","光学入口把驱动激光引向阴极。图中分别显示入射光和正向下游运动的电子。","UV"],
 ["Centre the bunch","检查束流中心","Opposite pickup signals balance for a centred beam. Their normalized difference senses a horizontal offset.","束流居中时两侧电极信号平衡。两侧信号差除以总和，可用于判断水平偏移。","BPM"],
 ["Check the transverse profile","观察横向束斑","An intercepting screen can measure beam size on separate setup shots. It remains retracted as this pulse continues.","插入式观察屏可以用独立调试束测量横向尺寸。当前脉冲通过时，屏幕保持退出。","σx"],
 ["Symmetric RF inputs","对称射频馈入","The first S-band accelerating structure receives power from two sides. Symmetry reduces the unwanted transverse kick near the coupler.","第一根 S 波段管从两边馈入功率。对称结构有助于减小耦合器附近额外的横向偏转。","2 × RF"],
 ["Travel with the RF wave","跟随射频行波","The first 3 m structure in L0 uses a travelling wave at 2.856 GHz. Appropriately phased cells keep accelerating the bunch.","L0 首根 3 m 长加速管采用 2.856 GHz 行波，通过相邻腔室的相位关系持续加速束团。","2.856 GHz"],
 ["Keep the envelope small","控制束流包络","Focusing coils surround the accelerating structures. They restrain the early expansion when space charge is particularly important.","加速管外布置聚焦线圈，抑制空间电荷效应较强的低能阶段的束流膨胀。","Bz"],
 ["Exit L0 at 125 MeV","以 125 MeV 离开 L0","Two long S-band structures have raised the beam energy to 125 MeV. The initial duration is about 10 ps at half maximum.","两根 S 波段长管把束流升至 125 MeV。初始脉宽按半高全宽约为 10 ps。","125 MeV"],
 ["Steer onto the heater laser","进入激光加热器","A short four-bend chicane moves the beam onto the infrared laser axis, opening optical access to the middle straight.","短四弯铁段把电子移到红外激光轴上，给中间直段留出光学入口。","LH"],
 ["Trade energy with light","电子与激光交换能量","An undulator makes electrons oscillate across the optical field. Electrons at different phases gain and lose small amounts of energy.","波荡器让电子在光场中横向摆动。不同光学相位的电子分别得到或失去少量能量。","ΔE"],
 ["Mix the phases","混合细密相位","Energy-dependent path differences smear the optical modulation. The local, uncorrelated energy spread increases.","能量相关的路程差使细密的光学调制逐渐混合。局部不相关能散随之增大。","σE"],
 ["Reduce microbunching gain","降低微束团增长","A controlled increase in slice energy spread weakens the conversion of fine energy ripples into density peaks downstream.","适当增加切片能散，可减轻下游细密能量起伏向密度尖峰的转换。","MBI"],
 ["Set the accelerating phase","设定加速相位","L1 runs off crest. The published design uses −30.5° so the later part of the bunch receives a higher energy gain.","L1 采用离峰加速。设计相位为 −30.5°，使晚到部分获得更大的能量增益。","−30.5°"],
 ["Build the energy slope","建立能量斜率","Two additional S-band structures bring the centre to 250 MeV. The slope of the longitudinal phase space will drive compression.","另外两根 S 波段管把中心能量提高到 250 MeV。纵向相空间的斜率为后续压缩提供条件。","250 MeV"],
 ["Reverse the curvature","反向曲率补偿","The X-band linearizer operates near the decelerating crest. At four times the S-band frequency, a small voltage has a strong curvature effect.","X 波段线性化腔在减速峰附近运行。频率为 S 波段的四倍，较小的电压就能提供明显的曲率修正。","11.424 GHz"],
 ["Reach 235 MeV","降到 235 MeV","With four times the frequency, a 15 MeV loss offsets nearly all the quadratic curvature of the 244 MeV S-band gain. The graph isolates the even terms.","频率提高四倍，曲率权重放大到 16 倍。15 MeV 的能量损失可抵消前面 244 MeV 增益产生的大部分二次弯曲。图中只取偶次项。","235 MeV"],
 ["Open the first compressor","进入第一磁压缩器","The first 3.968° dipole sends the beam into a four-bend excursion. Its field changes direction while conserving kinetic energy.","首块 3.968° 弯铁引导电子进入四弯铁绕行段。磁场改变电子的运动方向，同时保持动能。","3.968°"],
 ["Separate energy slices","分离能量切片","The lower-energy head in green bends farther than the higher-energy tail in orange. The transverse offsets are magnified.","绿色低能束头比橙色高能束尾弯得更远。图中放大了横向分离。","η"],
 ["Momentum window","动量窗口","In a dispersive region transverse position carries information about energy. Red sample rays illustrate loss outside a narrow aperture.","在色散区，横向位置含有能量信息。红色示例轨迹表示窄孔径外的粒子损失。","Δp"],
 ["Time of flight in BC1","一级压缩中的飞行时间","With R₅₆ = −48 mm the high-energy tail follows a shorter path. A positive energy slope is converted into a shorter bunch.","纵向传输系数 R₅₆ 为 −48 mm，高能束尾路径更短。正的能量斜率由此转为束团压缩。","−48 mm"],
 ["Restore the direction","恢复主轴方向","At the fourth bend the reference orbit closes. The example pulse has narrowed from 10 ps to about 0.81 ps at half maximum.","第四块弯铁使参考轨道闭合。示例脉冲的半高全宽从 10 ps 缩到约 0.81 ps。","0.81 ps"],
 ["Charge into current","从电荷到峰值电流","For this Gaussian example the 600 pC bunch now has a peak current near 700 A. A real current profile can include sharp horns.","600 pC 的高斯示例束团峰值电流已接近 700 A。实际电流轮廓还可能带有尖峰。","700 A"],
 ["Generate microwave power","产生微波功率","A C-band station uses a klystron to drive a microwave pulse compressor. The coloured markers now represent RF energy in the source.","C 波段站采用速调管驱动微波脉冲压缩器。此时彩色光点展示的是功率源内的射频能量。","5.712 GHz"],
 ["Store and release the field","谐振腔储能与释放","Two SLED resonators fill during the early part of a long RF pulse. A phase reversal lets the stored field reinforce the output.","两个 SLED 谐振腔在长射频脉冲前段储能。改变输入相位后，储存的场与输出同向叠加。","SLED"],
 ["Split the RF power","分配射频功率","Waveguides distribute the compressed microwave pulse to two accelerating structures. This process changes the RF envelope independently of bunch duration.","波导把压缩后的微波脉冲送往两根加速管。这里改变的是射频功率包络，与电子束团的脉宽分开处理。","2 × RF"],
 ["C-band cell phasing","C 波段腔室相位","At 5.712 GHz each 1.8 m structure advances RF phase by about 4π/5 per regular cell. The electrons travel with the accelerating part of the wave.","5.712 GHz 的 1.8 m 加速管内，常规腔室相移约为 4π/5。电子沿行波的加速相位前进。","4π / 5"],
 ["Energy after L2","L2 出口能量","The published lattice places the next compression station at 640 MeV. Separate C-band stations provide this part of the energy gain.","公开的设计把下一处压缩站放在 640 MeV。多组 C 波段站共同完成这一段升能。","640 MeV"],
 ["Leave BC2 idle","保留关闭的 BC2","There are two compressors on the machine. In this operating example the magnets of BC2 are off to help limit microbunching growth.","机器上装有两个压缩器。所示工况关闭 BC2 的磁场，以减轻微束团增长。","BC2"],
 ["Zero additional compression","直行通过第二压缩器","With zero bend angle and zero R₅₆ the second station leaves the bunch duration unchanged. The magnets remain visible in their installed order.","第二压缩器的弯转角和 R₅₆ 均为零，束团脉宽保持不变。磁铁仍按安装顺序显示。","0°"],
 ["Finish acceleration in L3","在 L3 完成升能","The longer C-band section supplies the final energy gain. Its voltage is chosen here to reproduce a 1.35 GeV commissioning example.","较长的 C 波段加速段完成最后升能。这里选择的加速电压对应 1.35 GeV 调试示例。","L3"],
 ["The head leaves a wake","束头留下尾场","A high-current bunch excites longitudinal wakefields in each RF structure. The tail sees a different voltage than the head.","高峰值电流束团在加速结构内激发纵向尾场。束尾和束头感受到的电压不同。","ΔE"],
 ["Select the 1.35 GeV example","选取 1.35 GeV 工况","The design energy is 1.5 GeV. Both branches here use 1.35 GeV, a setting reported with roughly 600 pC and a pulse of order 1 ps.","设计能量为 1.5 GeV。本例两支路均采用 1.35 GeV，公开调试中该工况电荷约 600 pC，脉宽为 1 ps 量级。","1.35 GeV"],
 ["Streak a diagnostic bunch","展开专用诊断束团","A C-band deflecting structure gives different times different vertical kicks. We now follow a dedicated measurement pulse.","C 波段横向偏转结构使不同到达时间的电子获得不同竖直偏转。现在跟踪一次独立测量脉冲。","TDS"],
 ["Separate the energies","按能量分开","The spectrometer bends the diagnostic shot into a side arm. Its horizontal dispersion converts momentum differences into transverse positions.","能谱弯铁将诊断束引往支路。水平色散把动量差转化为横向位置差。","Δp"],
 ["Read a two-dimensional image","读取二维诊断图像","Height encodes arrival time and horizontal position encodes energy. This diagnostic shot terminates at the screen and downstream absorber.","纵向高度对应到达时间，水平位置对应能量。这次诊断束最终由观察屏和下游吸收体接收。","t × E"],
 ["Return to normal transport","恢复正常输运","The deflecting RF field and spectrometer bend switch off. A new shot travels along the central axis into the long transport line.","横向射频偏转场与能谱弯铁关闭，新脉冲沿主轴进入长输运线。","RF off"],
 ["Through a 35 mm aperture","穿过 35 mm 孔径","The transport chamber has a 35 mm aperture. Orbit control and focusing must keep the beam comfortably inside it.","输运束管孔径为 35 mm。轨道控制与聚焦使电子束保持在孔径范围内。","Ø 35 mm"],
 ["Alternating-gradient transport","交替梯度输运","A FODO sequence alternately focuses the two transverse planes. Their beam envelopes reach maxima at different positions.","FODO 磁格交替聚焦两个横向平面，两个方向的束流包络在不同位置达到峰值。","FODO"],
 ["Resistive wall wakefields","电阻壁尾场","Image currents encounter the finite conductivity of the long chamber. The resulting wake can add energy variation across a bunch.","镜像电流经过有限导电率的长束管，产生的尾场会使束内不同位置出现额外能差。","RW"],
 ["A curved phase space","纵向相空间弯曲","Accelerating-structure and wall wakes combine. The figure exaggerates how the tail can bend away from a straight energy slope.","加速结构尾场与电阻壁尾场叠加。图中放大了束尾偏离直线能量斜率的过程。","δ(t)"],
 ["Correct the incoming orbit","修正分束前的轨道","Position monitors identify an incoming error. Steering magnets reduce the residual offset before the switchyard.","位置探头测出入口轨道偏差，校正磁铁在分束前减小剩余偏移。","BPM"],
 ["Program the pulse pattern","设置脉冲分配顺序","A 50 Hz example sends consecutive electron pulses 20 ms apart. The kicker can be programmed to select which pulses enter the seeded line.","50 Hz 示例中，相邻电子脉冲间隔 20 ms。可编程踢轨磁铁选择哪些脉冲进入种子线。","50 Hz"],
 ["One pulse, one destination","每个脉冲只去一条线","An alternating schedule gives 25 Hz per branch. We follow a kicked pulse into SUD, then return for a later straight pulse to SBP.","交替分配时两支路各为 25 Hz。先跟随一次偏转脉冲前往 SUD，再返回观察下一次直行脉冲进入 SBP。","SUD · SBP"],
 ["Energize the kicker","开启踢轨磁铁","One pulsed magnet has two jobs. It selects SUD and supplies the first main bend of its double-bend achromat.","同一块脉冲磁铁既选择 SUD 支路，又承担第一个双弯消色散单元的首块主弯铁功能。","K"],
 ["Make the first horizontal turn","第一次水平偏转","The selected bunch turns about 3.087° in the horizontal plane. The off-state straight reference remains visible alongside it.","选中的束团在水平面偏转约 3.087°。旁边保留关闭磁场时的直行参考轨迹。","3.087°"],
 ["Limit beam size in bends","控制弯铁内束斑","The optics keep the horizontal beta function small near bends. This helps reduce projected emittance growth from coherent synchrotron radiation.","磁铁光学在弯转处保持较小的水平 β 函数，减轻相干同步辐射引起的投影发射度增长。","βx"],
 ["A reverse micro-bend","反向微弯铁","A −0.174° bend near the middle of the first cell changes the energy dependence of path length. The timing comparison magnifies the effect.","首个单元中部有一块 −0.174° 弯铁，用于调整路程对能差的依赖。时间对比图放大了这一效应。","−0.174°"],
 ["Close the first achromat","第一消色散单元闭合","B1 adds 3.087°, bringing the heading to 6°. The quadrupoles are chosen to recover both position and angle for nearby momenta.","B1 再增加 3.087°，累积方向差达到 6°。四极磁铁使动量稍有差异的粒子在位置与角度上重新接近。","6°"],
 ["Radiation changes the orbit","辐射引起的轨道变化","Coherent radiation in a bend can change slice energies and orbits. The gold trace represents a magnified transverse response.","弯转中的相干辐射会改变各切片的能量和轨道。金色轨迹表示经过放大的横向响应。","CSR"],
 ["Rotate in phase space","横向相空间旋转","Matching quadrupoles advance the betatron phase between the achromats. A transverse error rotates in normalized position and angle.","匹配四极磁铁控制两消色散单元间的振荡相位推进。横向误差在归一化位置与角度平面内旋转。","π / 2"],
 ["Bring errors out of phase","让两次误差反相","A phase advance near π lets similar kicks from the two cells partially cancel. The plotted cancellation uses ideal equal kicks.","相位推进接近 π 时，两单元相似的偏转误差可以部分抵消。图中采用两次等强偏转的理想示例。","π"],
 ["Begin the mirrored cell","进入镜像单元","B2 bends the beam back by 3.087°. The second achromat reverses the first angular excursion while preserving the lateral displacement.","B2 反向偏转 3.087°。第二消色散单元将抵消第一单元的方向变化，同时保留横向平移。","−3.087°"],
 ["Compensate the return path","补偿回程路程差","The second micro-bend supplies +0.174°. The published calculation reduces the total R₅₆ magnitude from over 700 µm to below 1 µm.","第二块微弯铁提供 +0.174° 修正。文献计算中，总 R₅₆ 的绝对值从超过 700 µm 降到 1 µm 以下。","+0.174°"],
 ["Reach the parallel line","进入平行支路","B3 completes the dogleg with a −3.087° turn. The SUD line now runs parallel to the main axis, 3 m to its side.","B3 以 −3.087° 的偏转完成折线。此后 SUD 与主轴平行，横向相隔 3 m。","3 m"],
 ["Check pulse-to-pulse jitter","检查逐脉冲抖动","Kicker field jitter changes the horizontal position at the seed laser. Cavity pickups can compare consecutive arrivals at fixed settings.","踢轨磁场抖动会改变电子抵达种子激光处的水平位置。腔式探头可在相同设定下比较各次到达。","BPM"],
 ["Measure residual dispersion","测量剩余色散","A small energy scan reveals any residual slope of orbit versus momentum. Commissioning found less than 1 mm of horizontal dispersion.","小幅扫描能量后，轨道随动量变化的斜率给出剩余色散。调试实验测得出口水平色散低于 1 mm。","η"],
 ["Keep the bunch profile","保留束团轮廓","Low longitudinal dispersion limits conversion of residual energy modulation into new density ripples. The input and output profiles nearly coincide.","较小的纵向色散限制残余能量调制转化为新的密度起伏，入口和出口的脉形接近重合。","R₅₆"],
 ["Meet the seed laser","抵达种子调制器","The first SUD modulator lies on the displaced axis. The 1.35 GeV beam must overlap the optical seed in space and time.","首台 SUD 调制器位于平移后的轴线上。1.35 GeV 电子束必须在时间和空间上都与种子激光重合。","SUD"],
 ["A new 20 ms slot","下一次 20 ms 时隙","We are back at the same switch with a later bunch. The illustrative pulse pattern now selects the straight SASE branch.","镜头回到同一块开关磁铁，下一束电子抵达。示例脉冲模式这次选择直行的 SASE 支路。","20 ms"],
 ["No horizontal kick","关闭水平偏转","The pulsed field is off. This bunch remains on the original linac tangent as it traverses the shared magnet gap.","脉冲场关闭，束团通过共用磁铁间隙时仍沿原直线加速器切向前进。","K off"],
 ["Clear the first achromat","直行越过首个消色散单元","The straight channel has its own focusing elements. Farther to the side, the small reverse bend belongs only to SUD.","直行通道有独立聚焦元件。一旁的反向微弯铁只作用于 SUD 支路。","0°"],
 ["Compare the routes","比较两条路径","The direct beam continues under its own optics while the SUD line runs at a 6° angle nearby. Only one path carries this pulse.","直行束团在独立光学元件中前进，附近 SUD 支路以 6° 夹角斜行。这次脉冲只经过其中一条路径。","SUD · SBP"],
 ["Stay on the linac axis","沿主轴直接输运","The SUD bends return to parallel on the displaced axis. This SBP pulse has accumulated no dogleg deflection.","一旁 SUD 的弯铁把该支路恢复到平行方向。当前 SBP 脉冲始终沿主轴直行。","SBP"],
 ["Verify transmitted charge","核对输运后的电荷","An integrated current signal gives a final check of the charge carried downstream. The illustrated bunch retains 600 pC.","积分电流信号用于核对向下游传送的电荷。示例束团保持 600 pC。","ICT"],
 ["Match the direct line","直行支路束流匹配","The last quadrupoles shape the incoming beam envelope for the small aperture of the in-vacuum undulators.","末端四极磁铁调整入射束流包络，使其适应真空内波荡器的小孔径。","Q"],
 ["Align for SASE","校准 SASE 入口轨道","The final pickup constrains beam position. A straight trajectory lets the electron bunch overlap its own emerging radiation.","入口前的位置探头用于约束束流位置。平直轨道有利于电子束与逐渐形成的辐射重合。","BPM"],
 ["Enter the SBP line","进入 SBP 波荡器线","A fresh 1.35 GeV bunch enters the first IVU16. The following SASE example leads to a 520 eV experiment at the imaging station.","新的 1.35 GeV 束团进入首台 IVU16。随后演示的 SASE 过程将衔接成像站的 520 eV 实验。","SBP"]
];
export const feedText=Object.fromEntries(allFeedStages.map((id,i)=>[id,rows[i]]));
const fmt=(a,n,u='')=>(Math.abs(a)<.5*10**-n?0:a).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {i,x,t,E,span,charge,peak,heading,shot}=s;
 const e=[l('Kinetic energy','动能'),E<1000?fmt(E,2,'MeV'):fmt(E/1000,3,'GeV')];
 const z=[l('Side offset','横向偏移'),fmt(s.point[2]*1000,2,'mm')];
 const b=[l('Plan angle','水平转角'),fmt(heading/rad,3,'°')];
 const a=[l('Projected x','纵向坐标'),fmt(x,2,'m')];
 const d=[l('FWHM example','半高全宽'),fmt(span,3,'ps')];
 const q=[i<2?l('Emitted charge','已发射电荷'):l('Per bunch','单束电荷'),fmt(charge,0,'pC')],p=[l('Peak estimate','估计峰值'),fmt(peak,0,'A')];
 if(i<2)return [[l('Trigger','触发'),l('UV pulse','紫外光脉冲')],q,d];
 if(i>=20&&i<=24||i===31||i===32)return [d,z,p];
 if(i===26||i===27||i===28)return [[l('Frequency','微波频率'),'5.712 GHz'],[l('Stored field','相对储场'),fmt(sled(s.rfTime).stored,3)],[l('Relative power','相对功率'),fmt(sled(s.rfTime).power,2)]];
 if(i>=36&&i<=39)return [a,[l('Pulse','脉冲'),i<39?l('Diagnostic','诊断专用'):l('New shot','下一脉冲')],e];
 if(i===45||i===46||i===62||i===63)return [[l('Slot','时隙'),fmt(shot.ms,0,'ms')],[l('Branch','目标支路'),shot.port],[l('Kick','偏转角'),fmt(shot.deg,3,'°')]];
 if(i>=52&&i<=54)return [z,b,[l('Phase advance','相位推进'),fmt(phaseAdvance(x)/rad,1,'°')]];
 if(i===50||i===56||i===60)return [b,[l('With trim','修正后示例'),fmt(dbaDelay(x)*1000,1,'µm')],[l('No trim','未修正示例'),fmt(dbaDelay(x,false)*1000,1,'µm')]];
 if(i===61||i===70)return [e,d,q];
 if(i>=47&&i<=59||i>=64&&i<=66||i>=12&&i<=14)return [a,z,b];
 if([4,7,11,25,40,67].includes(i))return [d,p,q];
 return [a,e,d];
}
