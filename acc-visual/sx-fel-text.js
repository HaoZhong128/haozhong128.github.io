import {screenBin} from './sx-fel-physics.js';
import {b46} from './sx-fel-physics.js';
export const felText={
 "sx-laser":["Two ultraviolet seeds","两道紫外种子光","SUD uses two 266 nm pulses to prepare the electron density before the main magnetic arrays. Follow one small longitudinal slice.","种子线先用两束 266 nm 的紫外光准备电子的密度分布。镜头跟随其中一小段电子。","SUD"],
 "sx-m80":["The first modulator","第一台调制器","A laser overlaps the wiggling electrons in M1. The transverse velocity reverses every half period, in step with the optical field.","在 M1 中，激光与摆动的电子重叠。横向速度每半个磁周期反向一次，和光场的变化合拍。","M1 · 80 mm"],
 "sx-phase":["Where each electron arrives","看每个电子的到达相位","Red marks the optical wave. Energy exchange changes sign between opposite optical phases. The vertical separation here encodes energy.","红色波形表示光场。光学相位差半个周期，能量交换就会反向。画面将能量差映射成上下间距。","φ"],
 "sx-mod":["Energy bands take shape","能量开始分层","Orange and violet mean above and below the reference energy. The sinusoidal energy shift leaves the line density nearly uniform.","橙色和紫色分别表示高于和低于参考能量。能量已经出现正弦起伏，沿束流方向的电子密度仍近似均匀。","A₁"],
 "sx-ds1":["The first dispersive section","第一段色散磁铁","Four dipoles turn the electrons away from the original axis and then back. Here the magnetic section occupies 12 m.","四块偏转磁铁先把电子引离直线，再将它们送回原轴。第一段色散区长 12 m。","DS1"],
 "sx-shear":["Unequal path lengths","不同能量走不同的路","A higher momentum means less curvature. The shorter path through this chicane advances those electrons toward the head.","动量越大，电子弯得越少，在这组磁铁中走的路径也越短。它们会相对移动到束团前方。","R₅₆"],
 "sx-stripe":["Wrap a single optical period","把相位卷回一个光周期","The particle display wraps phase at 2π. Each narrow slanted band contains a different set of initial phases.","粒子示意把相位折回到一个光周期内。每条狭窄的斜带都包含一组不同的初始相位。","B₁"],
 "sx-memory":["A hidden modulation","隐藏在相空间里的调制","The projected density looks smooth again. At a given optical phase, however, the energy distribution has split into fine layers.","只看沿束流方向的投影，电子又接近均匀分布。固定光学相位向上看，能量已经分成多条细带。","θ₁"],
 "sx-refold":["The return bends","反向偏转","The last pair of bends removes the transverse detour. The longitudinal shifts keep accumulating while the beam turns back.","后两块磁铁把横向偏移收回。在回到直线的过程中，纵向相位差仍在积累。","DS1"],
 "sx-first":["Back on axis","回到光轴","The orbit is straight again. The second seed meets an energy pattern that still carries the imprint of the first pulse.","电子恢复直行，能量分布仍保存着第一束种子光留下的细纹，等待第二次调制。","p₁"],
 "sx-second":["Inject a second seed","引入第二束种子光","A second pulse at the same wavelength enters M2. Each of the fine energy bands now samples another sinusoidal field.","同波长的第二束光进入 M2。每条细能带在不同相位下再次受到正弦场作用。","M2"],
 "sx-wave":["Bend the fine bands","弯折细能带","At one phase every band moves up together. Half a period away every band moves down. The band spacing stays visible.","同一相位的能带一起上移，相隔半个周期的能带一起下移，可以看到原有细带被同时弯折。","266 nm"],
 "sx-shift":["Two sine waves in sequence","两次调制的顺序","The second kick depends on the phase after DS1. Adding the two kicks at the original phase would erase the mechanism behind the echo.","第二次能量变化取决于经过 DS1 后的相位。先色散再调制的顺序决定了回声能否出现。","A₂"],
 "sx-ds2":["A much weaker shear","更弱的第二次剪切","DS2 spans 3 m. Its dispersion is only a small fraction of DS1. This time the fine bands can line up at closely spaced positions.","DS2 长 3 m，色散强度远低于第一段。这一次，细带开始在密集排列的位置重合。","DS2"],
 "sx-echo":["The echo condition","回声条件","For harmonic 46 the energy-dependent phase contains 46B₂ − B₁. Its small residual lets the layers add with a common phase.","第 46 次谐波的能量相关相位中出现 46B₂ − B₁。两项接近抵消，来自不同层的贡献便能同相叠加。","46B₂ − B₁"],
 "sx-comb":["Density at the 46th harmonic","第 46 次谐波的密度分量","Amber crests mark the selected harmonic across one seed period. The calculated bunching factor comes from the full distribution, independent of how many dots are shown.","一个种子周期内的金色波峰标出选定的谐波。聚束因子由连续分布计算，画面中的粒子只是一组抽样。","EEHG"],
 "sx-harmonic":["From 266 nm to 5.78 nm","从 266 nm 到 5.78 nm","Divide the seed wavelength by 46 to obtain the spacing. This harmonic was amplified in the U30 section during SXFEL experiments.","种子光波长除以 46 就得到相应的微结构间距。上海装置曾在 U30 段实现这一谐波的放大。","5.78 nm"],
 "sx-radiator":["The first radiator","进入第一段辐射器","Six 3 m planar U30 modules follow DS2. Their adjustable field brings the electron motion into resonance with the prepared harmonic.","第二色散段后布有六台长 3 m 的平面 U30。调节磁场让电子的摆动与已准备好的谐波共振。","U30"],
 "sx-wiggle":["Deflection and light","电子偏转与光传播","Follow one 30 mm magnetic period. The magnified electron path curves while radiation continues along each instantaneous tangent.","跟随电子走过一个 30 mm 磁周期。电子轨迹放大后可以看见弯曲，发出的光沿发射瞬间的切线前进。","30 mm"],
 "sx-seed":["A common starting phase","从共同的相位起步","The view now repeats two wavelengths of the selected harmonic. A density peak is already present as the electrons enter U30.","画面放大为选定谐波的两个波长。电子刚进入 U30 就有微弱的密度峰，为放大提供起点。","b₄₆"],
 "sx-phaseLock":["Coherent addition","同相叠加","Electrons one resonant wavelength apart contribute nearly in phase. The emerging field then changes the energy of later electrons.","相隔一个共振波长的电子近乎同相地贡献辐射。逐渐增强的光场反过来改变其他电子的能量。","E"],
 "sx-feedback":["Energy exchange","从能量交换到密度变化","The radiation creates energy differences. Electrons with different energies slip through the wave at different rates, sharpening the bunches.","辐射场造成能量差。能量不同的电子在光波中的滑移速度各异，使密度峰逐渐变尖。","ΔE"],
 "sx-train":["Collective amplification","集体放大","The same field crosses the breaks between modules. The graph follows a single resonant slice with its seed phase retained.","同一束光穿过模块间的间隙，继续与电子相互作用。图中跟随保留了种子相位的一个共振切片。","U30 × 4"],
 "sx-six":["Six U30 modules","六段 U30","The illustrated 46th harmonic has reached the last U30. The strength curve is normalized and does not assign a measured power to this pulse.","第 46 次谐波在最后一台 U30 完成示例放大。曲线只给出相对功率，实际脉冲能量需靠测量确定。","U30 × 6"],
 "sx-u235":["Another family of magnets","另一组周期磁铁","The following ten U235 units have 23.5 mm periods. Their gaps are drawn open for the 5.78 nm example. The pulse passes through.","后方十台 U235 的周期为 23.5 mm。此处为展示 5.78 nm 模式将磁隙打开，让脉冲直接通过。","U235"],
 "sx-bank":["Ten modules in reserve","十段备用辐射器","For shorter wavelengths these magnets can be retuned. Here neither the photon energy nor the accumulated gain changes in this bank.","这组磁铁可针对较短波长重新调谐。在当前演示中，光子能量和累计增益在这一区段保持不变。","U235 × 10"],
 "sx-apple":["Polarization hardware","偏振控制装置","Two EPU stations follow the planar radiators. Four arrays illustrate the small-bore APPLE-III concept installed at SXFEL in 2024.","平面辐射器后还有两处 EPU 位置。用四列磁阵示意上海装置 2024 年安装的小孔径 APPLE-III 结构。","EPU"],
 "sx-standby":["Hold the polarization","保持原有偏振","The EPU fields are left off in this example. A polarization change would require a new magnetic setting matched to the radiation.","本例关闭 EPU 的有效磁场，保留原有线偏振。如需改变偏振，还要另行调节磁阵并匹配出光条件。","SUD"],
 "sx-split":["Separate the two paths","分离电子与光","The separation magnet deflects charged particles. The photons leave on the straight axis. The electron branch is a schematic section.","分离磁铁使带电粒子转弯，光子沿直线走向光束线。电子终止段的布局按功能示意。","e⁻ / γ"],
 "sx-copper":["End of the electron trajectory","电子终止","Energy is deposited in a shielded absorber. A photon pulse can continue to the instruments after its source electrons have stopped.","电子在屏蔽体内的吸收器中沉积能量。即使这些电子已经停下，发出的光仍可继续到达实验站。","SUD"],
 "sx-return":["Back to the switch","回到分束处","The camera returns to the switch for a separate SASE example. A fresh bunch now goes straight. The sequence does not prescribe a pulse schedule.","镜头回到分束处，改看一次直通线出光。新的电子束团直行进入另一支路，两段演示的顺序不代表实际供光时序。","SBP"],
 "sx-sase":["Straight into SBP","沿直线进入 SBP","This second example uses 1.35 GeV electrons. The bunch enters ten IVU16 modules directly, without a seed laser.","第二个示例同样使用 1.35 GeV 电子。束团沿直线进入十台 IVU16，由自身的辐射起光。","SBP"],
 "sx-inVac":["Inside the vacuum vessel","波荡器磁阵在真空中","The magnet arrays sit inside an openable vacuum chamber. This permits a small pole gap without a separate thick vacuum wall between the poles.","磁阵布置在可开启的真空室内部。磁极之间省去了独立真空管壁的厚度，可以把工作间隙做得更小。","IVU16"],
 "sx-smco":["Hybrid magnetic structure","混合磁结构","Samarium–cobalt blocks and magnetic poles shape the field. The cutaway exposes a repeating pattern on either side of the beam.","钐钴永磁体与磁极共同形成交变磁场。剖开的结构露出束流两侧重复排列的磁阵。","SmCo"],
 "sx-period":["One period in 16 mm","16 mm 内完成一个周期","The transverse magnetic force alternates. An electron returns to its initial direction after one ideal period.","横向磁力交替反向。电子在一个理想磁周期内先向一侧转，再转回起始方向。","16 mm"],
 "sx-bend":["A narrow cone","很窄的辐射锥","The displayed ray follows the local tangent. The beam deflection is hundreds of microradians, so the drawing magnifies the wiggle.","画面中的光线沿电子运动的瞬时切线方向。偏角只有几百微弧度，电子的横向偏移已放大显示。","K / γ"],
 "sx-noise":["Shot noise starts the process","散粒噪声启动放大","The arrival phases have small random imbalances. A little spontaneous radiation can therefore get a head start at resonance.","电子到达相位有微小随机起伏。自发辐射中满足共振条件的成分得到最初的放大。","SASE"],
 "sx-slip":["Light slips forward","光向前滑移","The electron travels a longer, wavy path. Light moves ahead by one resonant wavelength per complete magnetic period.","电子走弯曲的路径。每经过一个完整磁周期，光就相对电子向前滑移一个共振波长。","λ"],
 "sx-field":["Feedback across the first module","第一段内的反馈","The resonant wave exchanges energy with the electrons. The small correlated energy variation starts to organize their phases.","共振光波与电子交换能量。随相位变化的微弱能量起伏开始改变电子的相位分布。","ΔE"],
 "sx-gap":["Between the magnetic arrays","波荡器之间","An intersection contains space for orbit diagnostics and a short delay section. This SASE example leaves any added delay at zero.","相邻磁阵间留有轨道诊断和短延迟段的空间。当前自放大自发辐射示例保持附加延迟为零。","Δs"],
 "sx-pickup":["Sense the offset","感知轨道偏移","The passing bunch induces signals on opposing electrodes. Their normalized difference indicates which side the orbit favors.","束团经过时，相对电极上产生信号。两侧信号的归一化差值反映轨道偏向哪一边。","BPM"],
 "sx-quad":["Keep electrons and light together","维持束光重叠","A quadrupole focuses in one transverse plane and defocuses in the other. Successive lenses help preserve overlap with the radiation.","四极铁在一个方向聚焦，同时在正交方向散焦。多台磁透镜配合，帮助电子束和光束保持重叠。","Q"],
 "sx-beat":["Energy follows phase","能量随相位变化","The wave accelerates one phase interval and decelerates another. Two displayed wavelengths show how the sign alternates.","光场使一个相位区间的电子增能，让另一区间的电子减能。画面放大两个波长，显示能量变化的符号。","φ"],
 "sx-phaseSpace":["Shearing through the wave","沿光波剪切","Faster electrons advance relative to slower ones. The phase distribution tilts as momentum modulation turns into density modulation.","动量较大的电子相对前移。随着动量调制转化为密度调制，相空间中的分布开始倾斜。","p"],
 "sx-density":["A visible density peak","密度峰逐渐显现","Count electrons in equal phase intervals. Growth of a peak around one preferred phase makes the fundamental bunching factor rise.","按相等的相位区间统计电子。电子在某一相位附近逐渐聚集，基波聚束因子随之增大。","b₁"],
 "sx-micro":["A train of microbunches","微束团列","Successive density peaks are separated by about 2.384 nm. The longitudinal view stretches them to show how the radiation adds in phase.","相邻密度峰相隔约 2.384 nm。动画沿束流方向展开这段结构，便于观察相邻微束团怎样同相辐射。","2.384 nm"],
 "sx-growth":["Gain along the line","沿线增益","Stronger radiation imprints larger energy changes. A larger density modulation then drives still stronger radiation.","辐射增强时，电子的能量变化更显著。随之增强的密度调制又会进一步激发辐射。","IVU16"],
 "sx-power":["Where the light gets its energy","光能来自哪儿","Watch the mean electron energy fall as optical power rises. Both quantities use the same normalized energy balance.","光功率上升时，电子平均能量下降。这里用同一个归一化能量平衡式跟踪两者。","P"],
 "sx-spectrum":["A spiky single shot","单次光谱的尖峰","Different parts of a long bunch amplify different noise fluctuations. Their interference produces fine spectral structure.","长束团中的不同区域放大了各自的随机起伏。辐射叠加后，单次光谱上出现细密的峰。","I(E)"],
 "sx-fluctuation":["Pulse-to-pulse variation","逐脉冲变化","Repeat the calculation with different noise phases. The spectral peaks move even when the central energy stays fixed.","改变噪声的初始相位再计算一次。即使中心能量保持不变，谱峰的位置也会变化。","SASE"],
 "sx-sat":["Approaching saturation","接近饱和","As the field grows, some electrons start to give energy back and forth. The gain can no longer grow exponentially forever.","光场增强后，部分电子开始与光场来回交换能量，功率无法持续按指数增长。","IVU16 × 9"],
 "sx-window":["In the water window","进入水窗波段","The example is tuned to 520 eV, or 2.384 nm. This lies between the carbon and oxygen K absorption edges.","本例调到 520 eV，对应波长 2.384 nm，位于碳和氧的 K 吸收边之间。","520 eV"],
 "sx-charge":["Bunch charge","束团电荷","A current transformer senses the passing electron pulse. Integrating the current over time gives the total bunch charge.","束流变流器感知通过的电子脉冲。电流对时间积分给出束团的总电荷。","600 pC"],
 "sx-tds":["A transverse RF kick","横向射频偏转","In a diagnostic shot, an RF deflector at zero crossing gives the bunch head and tail opposite transverse kicks.","诊断脉冲经过射频偏转腔时，让束团中心落在场过零点附近，头尾便受到方向相反的横向偏转。","TDS"],
 "sx-streak":["Map time to position","把时间映射为位置","The screen coordinate along the streak now represents arrival time. Its scale must be calibrated independently.","沿条纹方向的屏幕坐标现在代表到达时间。这个比例需要通过独立的标定得到。","t → x"],
 "sx-deflect":["Peel off the electrons","让电子离开光轴","This illustrative analyzing dipole bends electrons down. The X-ray pulse continues straight toward the optics.","示意中的分析磁铁让电子向下偏转。X 射线则沿原方向直行，进入光学系统。","D"],
 "sx-disperse":["Momentum dispersion","动量色散","Electrons that have lost more energy bend farther. Momentum now appears across the streak in the orthogonal direction.","失去较多能量的电子弯得更厉害。动量差由此映射到与时间条纹正交的方向。","δ → y"],
 "sx-screen":["Read the streak","读取时间条纹","A diagnostic screen samples the projected distribution. A vertical slice at each time gives a local energy centroid after calibration.","诊断屏接收投影分布。按时间逐列取样，标定后即可算出各时间切片的平均能量。","t × E"],
 "sx-reconstruct":["Compare lasing off and on","比较起光前后","Red marks a reference without lasing. Blue shifts down where electrons transferred energy to light. The cursor selects one synthetic 50 fs bin.","红色为关闭放大时的参考。蓝色分布下移的部分是电子向光场转移能量的位置。游标选中一个 50 fs 的合成时间切片。","ΔE(t)"],
 "sx-retract":["Recover pulse power","反演脉冲功率","Multiply the local energy loss per unit charge by the local beam current. The illustrative pulse occupies only part of the bunch. The screen retracts for normal delivery.","把每单位电荷的局部能量损失乘以相应束流电流，便可估算瞬时光功率。本例只有部分束团有效起光。正常供光时插屏退出。","I · ΔE/e"],
 "sx-shield":["Shield the electron branch","屏蔽电子终止段","Dense layers around the absorber attenuate secondary radiation. The cutaway gives a functional view of this separated branch.","吸收器周围的致密屏蔽层用于衰减次级辐射。这里用剖面示意电子终止支路的功能。","Fe"],
 "sx-stop":["Absorb the spent beam","吸收用后的电子束","The spent bunch ends in the absorber. A separate photon path remains clear above the electron trajectory.","用后的束团止于吸收器。电子轨道上方保留了独立的光子通道。","Cu"],
 "sx-exit":["Follow the 520 eV pulse","继续跟随 520 eV 光脉冲","Return to the straight photon axis to follow a 520 eV pulse into the coherent scattering and imaging beamline.","镜头回到直行的光子通道，跟随一束 520 eV 的光脉冲进入相干散射与成像光束线。","CSI"]
};
export function felReading(id,s,l){
 const {i,B,gain,x,demo,active:m}=s,E=[l('Beam energy','电子能量'),B.energy.toFixed(2)+' GeV'],P=[l('Photon energy','光子能量'),(B.hard?'520':'214.41')+' eV'],z=[l('From entry','距入口'),x.toFixed(3)+' m'];
 if(i===30)return [E,[l('Branch','支线'),'SUD → SBP'],[l('Charge','电荷'),'600 pC']];
 if(i<4||i>=10&&i<=12)return [z,[l('Seed','种子光'),'266 nm'],['ΔE / σ',s.strengths[i<4?0:2].toFixed(3)]];
 if(i<10||i===13||i===14)return [z,[l('Detour','横向偏移'),(demo.z*1000).toFixed(2)+' mm'],[i<10?'B₁':'B₂',s.strengths[i<10?1:3].toFixed(3)]];
 if(i<17)return [['b₄₆',(s.preview?s.b46:b46).toFixed(4)],['λ','5.783 nm'],P];
 if(i>=24&&i<=27)return [E,[l('Module','模块'),m.family+' · '+(s.count-(m.epu?16:6))],P];
 if(i===62)return [P,['λ','2.384 nm'],[l('Destination','目的站'),'CSI']];
 if(i>=57&&i<=59){const q=screenBin(s.u);return [['t',q.t+' fs'],['ΔE',q.energy.toFixed(3)+' MeV'],[i===59?'P':'Δy',i===59?q.power.toFixed(1)+' MW':(1e6*(q.off-q.on)).toFixed(1)+' μm']];}
 if(s.type==='dump')return [E,[l('After radiators','距辐射器末端'),s.dx.toFixed(3)+' m'],[l('Elevation','相对光轴高度'),s.dump.local(s.dx)[1].toFixed(3)+' m']];
 if([19,20,21,22,23,36,38,42,43,44,45,46,47,50].includes(i))return [[l('Module','段号'),s.count+' / '+B.active.length],['b₁',gain.bunching.toFixed(3)],[l('Scaled power','归一化功率'),gain.power.toFixed(4)]];
 return [E,P,['K',m.K.toFixed(3)]];
}
