import {injection} from './pls-ring.js';
import {PLS} from './pls-ring-orbit.js';
export const plsText={
 "pls-pass": [
  "The Lambertson exit",
  "兰伯森隔板出口",
  "The incoming beam has just climbed into the horizontal plane. Its centre lies 29 mm toward the inside of the ring. The circulating beam moves 15.5 mm in the same direction, leaving a 13.5 mm offset.",
  "注入束从下方进入水平面，中心位于环内侧 29 mm。循环束也向内侧移动 15.5 mm，两束中心仍相距 13.5 mm。",
  "29 mm"
 ],
 "pls-third": [
  "The third kicker",
  "第三只踢铁",
  "The first two kickers shifted the closed orbit toward the thin wall. After the new particles clear the septum, K3 turns both beams back toward the nominal axis.",
  "前两只踢铁已把闭轨推向隔板。新电子越过隔板后，K3 让两束都转向参考轴。",
  "K3"
 ],
 "pls-angle": [
  "A controlled return slope",
  "控制回程斜率",
  "Between K3 and K4, the two centroids drift back toward the axis at nearly the same angle. Changing the pulse height changes the return slope.",
  "两束中心在 K3 与 K4 之间以近似相同的角度向轴线靠拢。脉冲高度决定回程斜率。",
  "Δx′"
 ],
 "pls-close": [
  "Close the bump",
  "闭合局部凸轨",
  "K4 cancels the return slope of the circulating bunch. The injected electrons retain an offset and begin to oscillate around the closed orbit.",
  "K4 抵消循环束的回程斜率。注入电子仍带有偏移，开始围绕闭轨振荡。",
  "K4"
 ],
 "pls-four": [
  "Four kickers in one straight",
  "四只踢铁共用一条直线段",
  "All four horizontal kickers surround one vertically bending Lambertson. Their fields keep the circulating orbit displaced only inside this injection region in the ideal matched case.",
  "四只水平踢铁围绕一台竖直偏转的兰伯森磁铁。理想匹配下，循环束凸轨只在注入区内出现。",
  "K1 – K4"
 ],
 "pls-lens": [
  "First quadrupole",
  "第一只四极铁",
  "After leaving the straight, the new beam samples a field proportional to its horizontal offset. The local slope changes while its position stays continuous.",
  "离开直线段后，新束经过随水平位置线性变化的磁场。电子方向发生改变，位置保持连续。",
  "Q1"
 ],
 "pls-six": [
  "A chromatic correction",
  "用六极场修正色差",
  "Along the midplane, equal displacements on either side produce kicks of the same sign. Momentum-dependent dispersion turns this nonlinearity into a correction of the focusing error.",
  "在中平面上，两侧相同大小的偏移受到同向偏转。不同动量带来不同色散位移，由此可用六极场补偿聚焦误差。",
  "S1"
 ],
 "pls-pair": [
  "Alternating gradients",
  "交替聚焦",
  "The second quadrupole reverses the focusing plane. The horizontal and vertical envelopes reach their largest sizes at different points in the cell.",
  "第二只四极铁交换聚焦方向。一个磁格单元内，水平和竖直包络的最大值出现在不同位置。",
  "Q2"
 ],
 "pls-b1": [
  "The first gradient bend",
  "第一只梯度弯铁",
  "B1 turns the electrons anticlockwise through 15°. Its effective magnetic length is 1.8 m. The radiation follows a local tangent and the electrons continue along the arc.",
  "B1 使电子逆时针偏转 15°，磁有效长度 1.8 m。辐射光沿局部切线直行，电子继续沿圆弧运动。",
  "B1"
 ],
 "pls-gradient": [
  "Bending and focusing together",
  "同一块铁内的偏转与聚焦",
  "The pole gap varies across the beam. A central field near 1.456 T guides the orbit, and a transverse field gradient near 4 T/m changes the focusing. This frees space for another straight section.",
  "极间距沿横向改变。约 1.456 T 的中心场引导轨道，约 4 T/m 的场梯度同时改变聚焦，为另一条直线段留出空间。",
  "4 T/m"
 ],
 "pls-spread": [
  "Dispersion in the cell",
  "磁格中的色散",
  "An electron with slightly higher momentum bends less in the same magnetic field. Horizontal dispersion describes how its equilibrium position shifts with relative momentum.",
  "在同一磁场内，动量稍高的电子偏转较少。水平色散描述平衡位置随相对动量变化的规律。",
  "ηₓ"
 ],
 "pls-short": [
  "The short 1C straight",
  "1C 短直线段",
  "A compact in-vacuum undulator occupies the space between B1 and B2. Placing the magnetic arrays inside the chamber lets them approach the beam.",
  "两只弯铁之间的空间可放置紧凑型真空内波荡器。磁列安装在真空室内，可以更靠近束流。",
  "1C"
 ],
 "pls-b2": [
  "The second bend",
  "第二只梯度弯铁",
  "A second 15° bend completes a 30° double-bend cell. The lenses surrounding it match the beam envelope and dispersion into the next long straight.",
  "第二只弯铁再偏转 15°，完成一个 30° 双弯单元。两侧透镜将包络与色散匹配到下一条长直线段。",
  "B2"
 ],
 "pls-long": [
  "The long 2A straight",
  "2A 长直线段",
  "A longer straight makes room for a polarization-control device. The 2A beamline uses an elliptically polarizing undulator with a period of 72 mm.",
  "长直线段给偏振控制器件留出空间。2A 光束线采用磁周期为 72 mm 的椭圆偏振波荡器。",
  "2A"
 ],
 "pls-cell": [
  "Two straights per cell",
  "一个单元两条直线段",
  "One PLS-II cell combines two gradient bends, eight quadrupoles and eight sextupoles. The short and long straights provide separate opportunities for photon sources.",
  "PLS-II 每个单元含两只梯度弯铁、八只四极铁、八只六极铁。长短直线段分别为插入件提供位置。",
  "DBA"
 ],
 "pls-ring": [
  "Twelve repeated cells",
  "十二个双弯单元",
  "The twelve repeating cells close the orbit after 24 bends. The full circumference is about 281.8 m. Only one first-turn trajectory is highlighted in orange.",
  "12 个重复单元内的 24 只弯铁使轨道闭合，环周长约 281.8 m。橙色线跟随新束的首圈轨迹。",
  "12 DBA"
 ],
 "pls-loss": [
  "The radiation budget",
  "每圈的辐射损失",
  "In this design example the bends cost an electron about 1.042 MeV per turn. Contributions assigned to the insertion devices bring the total to 1.242 MeV. Actual losses depend on magnet gaps.",
  "示例中弯铁每圈带走约 1.042 MeV，加入插入件分摊的辐射损失后合计约 1.242 MeV。实际能损随磁隙变化。",
  "1.242 MeV"
 ],
 "pls-srf": [
  "A superconducting cell in sector 11",
  "第 11 区的超导单腔",
  "The first of three CESR-B type cryomodules contains a single accelerating cell. Its two beam ports and broad equator shape the resonant field around the beam axis.",
  "三座 CESR-B 型超导组件各含一个加速单元。第一座位于第 11 区，两个束流通口与宽阔的赤道区共同形成轴向谐振场。",
  "SRF · 11"
 ],
 "pls-bath": [
  "The cryogenic layers",
  "低温层次结构",
  "Liquid helium surrounds the superconducting niobium wall. An outer insulating vacuum limits heat transfer. Cyan markers indicate the cooling region around the resonator.",
  "液氦包围超导铌壁，外部绝热真空减少传热。青色标记显示谐振腔周围的冷却区域。",
  "He"
 ],
 "pls-field": [
  "When the force reverses",
  "射频力的方向反转",
  "At 499.96 MHz the accelerating force reverses about once a nanosecond. The moving markers follow the force on a negative electron. Its arrival time determines the net energy gain.",
  "499.96 MHz 下加速力约每纳秒反向一次。标记表示负电子受力方向，电子到达时刻决定净得能。",
  "499.96 MHz"
 ],
 "pls-phase": [
  "The synchronous phase",
  "同步相位",
  "A 4.5 MV total peak voltage can balance a 1.242 MeV loss at about 164° on the descending sine. Later particles see a smaller gain and tend to return toward the synchronous phase.",
  "总峰值电压 4.5 MV 时，正弦下降段约 164° 处可补回 1.242 MeV。晚到粒子获得较少能量，有向同步相位回归的趋势。",
  "φₛ"
 ],
 "pls-pairrf": [
  "Two modules in sector 12",
  "第 12 区的双腔",
  "Two more single cells share the last long straight before injection. Three separate RF stations deliver power to the three cryomodules.",
  "注入点前最后一条长直线段装有另外两座单腔。三套射频站分别向三座低温组件供能。",
  "SRF · 12"
 ],
 "pls-balance": [
  "Energy balance over a turn",
  "一圈的能量闭合",
  "Dividing the example gain equally among the three cells gives 414 keV per electron per cell. After the final cavity, radiation continues until the bunch completes its turn.",
  "将示例补能均分后，每座腔给单个电子补回 414 keV。离开最后一座腔后仍在辐射，直到一圈结束时收支相等。",
  "4.5 MV"
 ],
 "pls-lap": [
  "First return to the septum",
  "第一次返回注入点",
  "A turn takes about 940 ns. The injection pulse lasts 6.8 µs, so the beam still encounters a large part of the kicker field on this first return.",
  "回旋周期约 940 ns。注入脉冲宽 6.8 µs，第一圈返回时踢铁仍有较强的脉冲场。",
  "T₀"
 ],
 "pls-second": [
  "Second passage after injection",
  "注入后第二圈",
  "The shrinking bump and the new bunch's oscillation add together. At the septum the fractional horizontal tune of 0.375 advances the oscillation by 135° per turn.",
  "逐渐撤去的凸轨与新束横向振荡叠加。水平工作点的小数部分为 0.375，每圈返回注入点时相位前进 135°。",
  "2 T₀"
 ],
 "pls-thirdturn": [
  "Third passage",
  "第三圈",
  "At about 2.82 µs the half-sine pulse is on its falling edge. Compare the blue stored trajectory with the remaining orange offset.",
  "约 2.82 µs 时半正弦脉冲接近尾端。比较蓝色储存束轨迹和橙色新束的剩余偏移。",
  "3 T₀"
 ],
 "pls-clear": [
  "A clear straight",
  "第四圈凸轨撤去",
  "On the fourth return the pulse has ended. The stored bunch passes on the reference orbit. The new electrons retain their betatron oscillation.",
  "第四圈返回时脉冲已经结束。储存束沿参考轨道通过，新电子仍有横向振荡。",
  "4 T₀"
 ],
 "pls-damp": [
  "Damping the new charge",
  "新电荷振荡衰减",
  "Radiation carries momentum away while the cavities restore mainly longitudinal momentum. The coherent horizontal amplitude decays. The camera compresses many turns into a few oscillations.",
  "辐射带走动量，射频主要补回纵向动量。相干水平振幅逐渐减小，画面将许多圈压缩成几次振荡。",
  "τₓ"
 ],
 "pls-train": [
  "A train of 330 bunches",
  "330 个连续束团",
  "The storage ring has 470 RF time slots. A train in 330 consecutive slots leaves a wide empty arc. In this example the next step transfers part of the current into one isolated slot.",
  "储存环共有 470 个射频时间槽。连续填充 330 个后会留下一段长空档。下一幕将示意部分电流移到一个孤立桶的效果。",
  "330"
 ],
 "pls-isolated": [
  "One isolated bunch",
  "单个高电流束团",
  "A published hybrid-fill example combines a 390 mA train with one isolated 10 mA bunch. The latter carries more than eight times the average charge in a train bunch.",
  "文献中的混合填充示例把 390 mA 束列与单个 10 mA 孤立束团组合。孤立束团的电荷超过束列中单束团平均值的八倍。",
  "10 mA"
 ],
 "pls-dark": [
  "A time window for experiments",
  "隔离光脉冲的时间窗口",
  "A roughly 140 ns interval on each side of the isolated bunch permits time-selective detection even while the rest of the train delivers high average flux.",
  "孤立束团两侧分别留出约 140 ns 的间隔。其余束列继续提供高平均通量，实验站可以单独选取孤立脉冲。",
  "140 ns"
 ],
 "pls-topup": [
  "Top up an occupied slot",
  "向已占用的桶补注",
  "A 20 pC pulse enters an occupied RF bucket. Using a published 96% average capture efficiency as an example, 19.2 pC raises the stored current by about 0.0204 mA.",
  "20 pC 的脉冲进入已占用的射频桶。采用文献中平均 96% 的俘获效率作为示例，19.2 pC 新电荷令环流增加约 0.0204 mA。",
  "400 mA"
 ],
 "pls-strips": [
  "Narrow gaps and wakefields",
  "窄磁隙与尾场",
  "The narrow chambers needed by many in-vacuum undulators can increase transverse impedance. A displaced bunch excites wakefields that can act on later bunches.",
  "多台真空内波荡器使用的窄真空室会提高横向阻抗。离轴束团激发的尾场可能作用于后续束团。",
  "Z⊥"
 ],
 "pls-tail": [
  "An unstable train tail",
  "束列尾部的振荡",
  "Successive bunches experience different residual wakes. In an unstable example, vertical oscillation becomes more pronounced toward the tail of the train.",
  "依次经过的束团感受到不同的残余尾场。示例出现不稳定性时，束列尾部的竖直振荡更加明显。",
  "Δy"
 ],
 "pls-pick": [
  "Four buttons see the bunch",
  "四个电极感知束团",
  "As a bunch passes a position pickup, it induces a larger signal on the nearer electrodes. The pickup geometry in this feedback sequence is schematic.",
  "束团经过位置拾取器时，距离较近的电极上感应信号较强。反馈系统各部件的位置和尺寸按原理示意。",
  "BPM"
 ],
 "pls-sum": [
  "Sum and difference",
  "和信号与差信号",
  "The sum of opposing signals follows bunch charge. Their difference also carries position information. Dividing the difference by the sum separates the position estimate from bunch charge.",
  "相对电极的和信号反映电荷量，差信号还包含位置信息。将差除以和，可以在估算位置时消除电荷量的影响。",
  "Σ · Δ"
 ],
 "pls-gain": [
  "Small and large signals",
  "兼顾大小两种信号",
  "Parallel input channels with different gains cover the weak signals from the train and the strong signal from the isolated bunch. A sum channel identifies bunch current.",
  "并行输入通道采用不同增益，分别接收束列弱信号和孤立束团强信号。另一条和信号通道测量束团电流。",
  "ADC"
 ],
 "pls-sample": [
  "Sample each RF slot",
  "逐桶采样",
  "A converter sampling near 500 MHz can associate a signal with each 2 ns slot. On every return the processor can retrieve the history of the same bunch.",
  "约 500 MHz 的转换器为每个 2 ns 时间槽分配一次采样。每圈返回时，处理器都能取出同一束团的历史记录。",
  "500 MHz"
 ],
 "pls-fir": [
  "Nine previous turns",
  "读取前九圈的记录",
  "The digital filter adds weighted samples from the previous nine turns. The plot uses the published vertical coefficients and a synthetic oscillation to show how the filter changes phase.",
  "数字滤波器将前九圈采样按权重相加。图中用已发表的竖直滤波系数和合成振荡展示滤波后的相位变化。",
  "FIR"
 ],
 "pls-kick": [
  "A timed transverse correction",
  "定时横向校正",
  "After amplification the correction reaches a stripline kicker when the selected bunch passes. A properly phased transverse force acts against its oscillatory motion.",
  "经放大后的校正信号在选定束团通过时到达条带踢铁。相位适当的横向力可抑制束团振荡。",
  "TFS"
 ],
 "pls-feedback": [
  "The same bunch with feedback",
  "同一束团的反馈效果",
  "Follow one bunch for forty turns. Green uses the previous nine positions to update its vertical slope each turn. Violet shows free motion. The gain and vertical scale are illustrative.",
  "跟随同一束团四十圈。绿色轨迹每圈用前九圈的位置修正竖直斜率，紫色为自由振荡。反馈增益和竖直放大比例为示例。",
  "Δy"
 ],
 "pls-ports": [
  "Where photons leave",
  "光从哪里引出",
  "The ring contains 19 insertion devices and several bend sources. Some serve multiple beamlines. The 6C and 8D ports stay dark in this view of the first 2027 proposal cycle.",
  "全环设有 19 台插入件和多个弯铁光口，部分光源供多条支线共用。按 2027 年首轮机时申请情况，图中 6C 与 8D 不显示出光。",
  "PLS-II"
 ],
 "pls-epu": [
  "Controlling polarization at 2A",
  "2A 的偏振控制",
  "Four rows of magnetic material produce horizontal and vertical field components. A longitudinal displacement of opposing rows changes the relative phase of the electron oscillations.",
  "四组磁列产生水平和竖直磁场分量。相对磁列纵向错动，可以调节两个方向电子振荡的相对相位。",
  "2A"
 ],
 "pls-polar": [
  "An ellipse seen along the axis",
  "沿轴观察椭圆运动",
  "Two transverse oscillations separated by a quarter cycle trace an ellipse. Their amplitudes and relative phase set the polarization of the useful on-axis light.",
  "两个横向振荡相差四分之一周期时，沿轴可见椭圆轨迹。二者的振幅与相对相位决定轴上光的偏振状态。",
  "EPU72"
 ],
 "pls-revolver": [
  "The revolver at 3A",
  "3A 的转轮式波荡器",
  "The revolver device offers several magnetic periods on a single support. Opposed arrays select a period for a desired spectral range. The model shows the 20 mm setting.",
  "转轮式装置在同一支撑上提供多种磁周期。选择相对的一对磁列，可以切换光谱范围。模型以 20 mm 周期为例。",
  "RIVXUN"
 ],
 "pls-gap": [
  "Closing a magnetic gap",
  "缩小磁隙",
  "Moving the two arrays closer strengthens the field. The electron sweeps through a larger angle and emits a longer fundamental wavelength at the same beam energy.",
  "磁列靠近时磁场增强。电子的摆角增大，在相同束流能量下，基波波长随之增大。",
  "K"
 ],
 "pls-wiggle": [
  "The 10C multipole wiggler",
  "10C 的多极摆动器",
  "The MPW10 repeatedly deflects the electron with a 100 mm period. A large deflection parameter produces a broad fan and a wide usable photon-energy range.",
  "MPW10 以 100 mm 周期反复偏转电子。较大的偏转参数产生宽扇形辐射，可用光子能量范围较宽。",
  "MPW10"
 ],
 "pls-plane": [
  "Sweeping the tangent",
  "扫过不同切线方向",
  "In this wiggler example the angular excursion K/γ is many times the characteristic cone 1/γ. Follow the gold points spreading in the plane of the electron motion.",
  "在这个摆动器示例中，摆角 K/γ 远大于单点辐射锥角尺度 1/γ。金色标记沿电子运动平面向不同方向展开。",
  "K/γ"
 ],
 "pls-planar": [
  "The 8A planar device",
  "8A 的平面波荡器",
  "The longer 8A device is outside the vacuum vessel. A planar magnetic field gives a nearly horizontal trajectory. The on-axis electric field follows a fixed linear polarization.",
  "8A 的长波荡器磁列位于真空室外。平面磁场使电子主要在水平方向摆动，轴上电场沿固定方向线偏振。",
  "8A"
 ],
 "pls-taper": [
  "A tapered array at 8C",
  "8C 的渐变磁隙",
  "A small change in gap along the device changes the local deflection parameter. The resonance then varies along the electron path and can broaden the useful spectrum.",
  "磁隙沿纵向逐渐改变，局部偏转参数随之变化。电子沿途的共振能量不再相同，可拓宽有用光谱。",
  "8C"
 ],
 "pls-ivu": [
  "Inside the 9A IVU20B",
  "进入 9A 真空内波荡器",
  "The 9A source pairs a 1.8 m magnetic length with a 20 mm period. This gives 90 nominal periods for the model. The magnetic arrays surround the electron beam inside the vacuum chamber.",
  "9A 光源的磁长为 1.8 m，周期 20 mm。模型据此采用 90 个标称周期。上下磁列在真空室内夹住电子轨道。",
  "IVU20B"
 ],
 "pls-bank": [
  "A field reversal every 10 mm",
  "每 10 毫米反转一次",
  "Each new pole reverses the vertical magnetic field. With the upper row removed in the cutaway, the alternating horizontal deflection is visible between the poles.",
  "相邻磁极使竖直磁场反向。移开上排磁极后，就能看到电子在磁极间交替向左右偏转。",
  "10 mm"
 ],
 "pls-motion": [
  "Micrometre-scale motion",
  "微米尺度的摆动",
  "The example deflection parameter is 1.363. At 3 GeV the corresponding amplitude around the mean trajectory is about 0.74 µm. The model enlarges this displacement for visibility.",
  "示例偏转参数为 1.363。3 GeV 下电子相对平均轨道的摆幅约 0.74 µm。三维模型放大了这个位移。",
  "K = 1.36"
 ],
 "pls-cone": [
  "Light follows the tangent",
  "光沿切线出射",
  "The instantaneous radiation cone follows the moving electron tangent. The angular scale 1/γ is about 170 µrad. Waves arriving near the axis can overlap across many periods.",
  "瞬时辐射锥沿电子切线摆动，角尺度 1/γ 约为 170 微弧度。靠近轴线方向的辐射可在多个周期之间相互叠加。",
  "1/γ"
 ],
 "pls-slip": [
  "A wavelength of slippage",
  "每周期滑移一个波长",
  "The electron's axial speed is slightly below the speed of light. In one period, the resonant wave advances by a fundamental wavelength relative to the electron.",
  "电子的平均轴向速度略小于光速。每通过一个磁周期，共振光相对电子超前一个基波波长。",
  "λ₁"
 ],
 "pls-sumfield": [
  "Adding fields over 90 periods",
  "九十个周期的电场叠加",
  "Radiation from successive periods of a single electron adds constructively at resonance. Even a small phase mismatch accumulates and reduces the on-axis intensity.",
  "一个电子在不同磁周期发出的辐射在共振时同相叠加。微小的相位失配逐周期积累，就会削弱轴上强度。",
  "90"
 ],
 "pls-fifth": [
  "The fifth harmonic",
  "第五次谐波",
  "A 2.216 keV fundamental places the fifth, seventh and ninth harmonics near three standard energies of 9A. The selected case follows an 11.08 keV photon.",
  "2.216 keV 基波对应的五、七、九次谐波接近 9A 的三个标准工作能量。这次演示选择 11.08 keV 光子。",
  "11.08 keV"
 ],
 "pls-separate": [
  "A straight photon path",
  "光子沿直线传播",
  "At the exit of the periodic field, the electron again moves along the reference axis. Photons transmitted by the front end stay on a straight line as the ring approaches the next bend.",
  "离开周期磁场后，电子重新沿参考轴前进。前端接收的光子保持直行，储存环则逐渐接近下一只弯铁。",
  "9A"
 ],
 "pls-exit": [
  "Four metres downstream",
  "沿出光轴前进四米",
  "The electron and the selected 11.08 keV ray still share a straight axis here. The downstream gradient bend separates them. Follow the light toward the 9A scattering experiment.",
  "电子与所选 11.08 keV 光子在这里仍共用一条直线轴。下游梯度弯铁将使二者分开。接着沿光束线进入 9A 散射实验。",
  "9A U-SAXS"
 ]
};
export function plsReading(id,s,l){
 const {i,x,u,loc,X,hybrid:h}=s,z=[l('From septum','距隔板'),loc.toFixed(2)+' m'],e=[l('Beam energy','束流能量'),'3 GeV'];
 if(i<=4)return [z,[l('Bump inward','凸轨内移'),(-s.bump).toFixed(2)+' mm'],[l('Injected beam','注入束内移'),(-x).toFixed(2)+' mm']];
 if(i===8||i===9||i===12)return [z,[l('Radius','偏转半径'),'6.875 m'],[l('Bend','偏转角度'),'15°']];
 if(i<16)return [z,['βx',s.bx.toFixed(2)+' m'],['βy',s.by.toFixed(2)+' m']];
 if(i===19||i===20)return [[l('Frequency','射频频率'),'499.96 MHz'],[l('Phase','示例相位'),(i===19?720*u%360:s.phase*180/Math.PI).toFixed(1)+'°'],[l('Peak voltage','峰值电压'),'4.5 MV']];
 if(i<23)return [z,[l('RF gain','射频补能'),s.gain.toFixed(3)+' MeV'],[l('Radiated','辐射损失'),s.loss.toFixed(3)+' MeV']];
 if(i<=26)return [[l('Time','经过时间'),(s.t/1000).toFixed(3)+' µs'],[l('Pulse','脉冲'),(s.g*100).toFixed(1)+' %'],[l('New beam','新束内移'),(-x).toFixed(2)+' mm']];
 if(i===27)return [['t / τₓ',(5*u).toFixed(2)],[l('Amplitude','振幅'),(s.envelope*100).toFixed(1)+' %'],['νₓ','15.375']];
 if(i===31)return [[l('Incoming','注入电荷'),injection.charge+' pC'],[l('Captured','俘获电荷'),injection.captured.toFixed(1)+' pC'],[l('Ring current','环流'),s.current.toFixed(4)+' mA']];
 if(i<=30)return [[l('Train','束列'),s.buckets+' / 470'],[l('Isolated','孤立束团'),(h*10).toFixed(2)+' mA'],[l('Current','环流'),(i===28?400*s.buckets/330:s.current).toFixed(3)+' mA']];
 if(i>=34&&i<=36)return [['Σ',(s.fb.up+s.fb.down).toFixed(3)],['Δ',(s.fb.up-s.fb.down).toFixed(3)],[l('Position','归一化位置'),s.fb.position.toFixed(3)]];
 if(i===38)return [[l('Taps used','已累加抽头'),s.fb.done+' / 9'],[l('Subtotal','当前加权和'),s.fb.subtotal.toFixed(3)],[l('First delay','最短延迟'),'1 T₀']];
 if(i===39)return [[l('FIR output','滤波输出'),s.fb.out.toFixed(3)],[l('Model gain','示例增益'),'0.12'],['Δpᵧ',(s.fb.kick*s.u).toFixed(3)]];
 if(i===40)return [[l('Turn','圈数'),String(s.fb.n)],[l('Free','自由运动'),s.fb.free.toFixed(3)],[l('Feedback','闭环反馈'),s.fb.x.toFixed(3)]];
 if(i<=40)return [[l('Sampling','采样频率'),'≈ 500 MHz'],[l('Slot time','时间槽'),'2.00 ns'],['νᵧ','9.145']];
 if(i===41)return [e,[l('ID sections','插入件直线'),'19'],[l('Bends','弯铁数量'),'24']];
 if(i<=49)return [z,e,[l('Device','插入件'),i<44?'2A EPU72':i<46?'3A RIVXUN':i<48?'10C MPW10':i===48?'8A U7':'8C IVU']];
 if(i<=53)return [['9A',X.toFixed(3)+' m'],['K',PLS.K.toFixed(3)],[l('Amplitude','摆幅'),(PLS.amp*1e6).toFixed(3)+' µm']];
 if(i===54)return [['λ₁','0.5595 nm'],['λ₅','0.1119 nm'],[l('Lead','超前量'),s.light.slip.toFixed(4)+' nm']];
 if(i===55)return [['N','90'],['Δφ / 2π',s.light.error.toFixed(4)],['I / I₀',(s.light.factor**2).toFixed(3)]];
 return [[l('From source','距源点'),X.toFixed(2)+' m'],[l('Harmonic','谐波次数'),'5'],[l('Photon energy','光子能量'),'11.08 keV']];
}
