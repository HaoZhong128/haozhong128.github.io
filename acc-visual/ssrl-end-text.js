import {endStages} from './ssrl-end.js';
const rows=[
 ["The wiggler fan","摆动器的辐射扇","At SPEAR3, a 20-pole, 2 T wiggler supplies beamline 4. Light emitted at several angles fills a horizontal fan.","SPEAR3 的 20 极、2 T 摆动器为 4 号线供光。不同方向发出的光形成水平辐射扇。","BL4"],
 ["One fan, three stations","一束扇形光供三个站","BL4-2 takes the middle. The two side stations sample the wings. Follow BL4-1 on an illustrative ray 4 mrad off center.","4-2 取中心光，两侧实验站各取一翼。这里用偏离中轴 4 mrad 的示意光线跟随 4-1。","BL4-1"],
 ["Limit the opening","限制接收角","The BL4-1 aperture accepts at most 0.75 mrad horizontally. Narrowing the angular interval reduces the power sent to the monochromator.","4-1 的水平接收角不超过 0.75 mrad。缩小角度范围会减少传给单色器的功率。","≤ 0.75 mrad"],
 ["Vacuum window","真空窗","A thin window isolates two pressure regions. The drawing keeps the white beam visible through the window assembly.","薄窗将两个压力区域隔开。图中让白光穿过窗组件的路径保持可见。","BL4-1"],
 ["Vertical divergence","垂直发散角","A 0.5 mm slit at 19.12 m would subtend about 26 μrad at the source. This limits variation in the incidence angle on the crystals.","取 19.12 m 处狭缝高度为 0.5 mm，对应约 26 μrad 的垂直接收角。这样能限制晶体上的入射角分布。","19.12 m"],
 ["Cool the crystals","冷却晶体","Liquid nitrogen cooling stabilizes the silicon lattice under beam heating. The two supports face opposite sides of the optical path.","液氮冷却帮助受热的硅晶体维持稳定的晶格间距。两套支撑分居光路两侧。","LN₂"],
 ["First Bragg reflection","第一次布拉格反射","For Si(220), d is about 1.920 Å. A grazing angle near 21.1° selects photons close to the copper K edge.","Si(220) 晶面间距约为 1.920 Å。约 21.1° 的掠角选出铜 K 边附近的光子。","2d sin θ = λ"],
 ["Parallel exit","平行出射","A second, parallel crystal turns the selected beam back into the incident direction. The exit ray is offset vertically.","第二块平行晶体让选中的光束恢复入射方向，出射位置在竖直方向有偏移。","Si(220)"],
 ["Scan through the edge","扫描吸收边","Both crystals turn together. For the illustrative fixed normal gap, the beam height follows 2g cos θ. Watch the exit point shift as the energy rises.","两块晶体一起转动。在示意的固定法向间隙下，出射高度为 2g cos θ。能量升高时观察出射点移动。","2g cos θ"],
 ["An unfocused beam","非聚焦光束","BL4-1 delivers an unfocused beam. The nominal 4 × 12 mm² footprint can be reduced with slits for a particular measurement.","4-1 提供非聚焦光束。标称光斑为 4 × 12 mm²，具体测量可以用狭缝缩小。","5–38 keV"],
 ["Monitor the input","记录入射光强","The first ion chamber samples the incident beam while transmitting most of it. Its current will normalize the signal downstream.","第一只电离室取样入射光，同时让大部分光通过。稍后用它的电流对下游信号归一化。","I₀"],
 ["Collect charge","收集电荷","X-rays ionize the chamber gas. Electrons and positive ions drift toward opposite plates. The measured charge scales with incident intensity.","X 射线使气体电离，电子和正离子向相反的极板漂移。收集的电荷量随入射光强变化。","e⁻ / M⁺"],
 ["A copper foil","铜箔上样","A motorized holder presents a copper foil to the beam. The foil stays fixed while the incident energy changes.","电动样品架把铜箔送到光束中。扫描入射能量时铜箔保持固定。","Cu"],
 ["Cross the K edge","跨过 K 吸收边","At the copper K edge the incident photon can excite a 1s electron into the continuum. Here 8979 eV defines the energy origin.","在铜 K 边，光子可以把 1s 电子激发到连续态。示例采用 8979 eV 作为能量原点。","8979 eV"],
 ["A vacancy remains","留下内壳空穴","The atom at the center has lost one 1s electron. The outward wave describes this photoelectron. The vacancy subsequently relaxes.","中心原子少了一个 1s 电子。向外传播的波描述这个光电子，随后内壳空穴会弛豫。","1s"],
 ["Energy into wavelength","能量决定波长","Above threshold the kinetic energy is approximately E − E₀. Increasing it raises the wave number k and shortens the electron wavelength.","超过阈值后，光电子动能近似为 E − E₀。动能增加，波数 k 增大，电子波长缩短。","k = √(ΔE/3.81)"],
 ["Twelve nearest neighbors","十二个最近邻","In face-centered cubic copper, twelve neighboring sites surround one absorber at the same distance. Only this first shell enters the synthetic signal.","面心立方铜中一个吸收原子周围有 12 个等距近邻。合成信号只考虑第一壳层。","FCC · 12"],
 ["An outgoing electron wave","出射光电子波","Follow the expanding fronts from the absorber to the nearest atoms. The blue trace unwraps one radial path into a wave profile.","从吸收原子跟随外扩波面到近邻原子。蓝线把其中一条径向路径展开成波形。","kR"],
 ["A returning component","返回的散射波","Each neighbor scatters part of the electron wave back toward the absorber. The pink trace shows the return path and its phase shift.","近邻把光电子波的一部分散射回吸收原子。粉色波形标出返回路径及相移。","Cu → Cu"],
 ["A round trip of 2R","往返距离为 2R","The path contributes 2kR to the phase. Scattering adds a further phase δ(k). The absorption modulation follows the sine of their sum.","传播相位是 2kR，散射又贡献 δ(k)。吸收调制取两者和的正弦。","2kR + δ"],
 ["Positive modulation","吸收增强","At this energy the returning wave gives a positive absorption modulation. Relative to a smooth atomic background, less light gets through.","这个能量下返回波带来正的吸收调制。相对于平滑原子背景，透过的光更少。","χ > 0"],
 ["Negative modulation","吸收减弱","Raise the energy and the electron wavelength shortens. Nearly half a cycle later the absorption modulation changes sign.","提高光子能量，光电子波长缩短。相位前进约半个周期后，吸收调制变为负值。","χ < 0"],
 ["Distance fluctuations","原子间距涨落","Keep the distance spread fixed as k increases. The pink returns fall out of step. Compare the violet phase vectors with the shrinking orange Gaussian average.","原子间距的分布保持不变。波数越大，粉色返回波越不同步。对照展开的紫色相位矢量与缩短的橙色高斯平均振幅，原子位移已放大。","exp(−2σ²k²)"],
 ["The surviving photons","透过铜箔的光子","Only transmitted photons enter the second ion chamber. The copper photoelectron stays in the material at the scale of this measurement.","只有透过铜箔的光子到达第二只电离室。在此测量尺度上，光电子留在材料中。","Iₜ"],
 ["Sample the exit beam","测量透射光","A second ion chamber converts the remaining X-ray flux into charge. Its gas and electronics need their own response calibration.","第二只电离室把剩余 X 射线通量转换成电荷。它的气体和电子学响应需要单独校准。","Iₜ"],
 ["Subtract offsets","扣除零点","The synthetic channels have different dark offsets and gains. Subtract the offsets before scaling their ratio.","模拟的两个通道有不同暗电流和增益。先扣掉各自零点，再按增益修正比值。","I₀ · Iₜ"],
 ["A logarithm gives absorption","取对数得到吸收","After calibration the transmission T is the downstream signal divided by the upstream signal. The optical depth through the foil is −ln T.","经过校准，透射率 T 是下游信号与上游信号之比。铜箔的光学厚度等于 −ln T。","μt = −ln T"],
 ["Cancel common drift","消除共同漂移","The synthetic source intensity varies during the scan. Both chambers see this variation, which largely cancels in the ratio.","模拟光源在扫描时存在强度波动。两只电离室都能看到共同波动，取比值时大部分会抵消。","Iₜ / I₀"],
 ["Absorption versus energy","能量扫描谱","A sharp edge is followed by smaller oscillations. The near-edge profile here is a smooth step so that the extended oscillations stand out.","陡峭吸收边之后是较弱的振荡。此处用平滑台阶代替近边精细结构，突出远边振荡。","Cu K"],
 ["Remove the atomic baseline","扣除原子背景","Subtract the synthetic smooth background and normalize with the local edge amplitude. In a real measurement this background must be estimated.","减去合成模型的平滑背景，再除以当地边跃幅度。真实测量需要从数据中估计背景。","χ"],
 ["Sample uniformly in k","在 k 空间等间隔采样","The scan switches to equal k steps at 3 Å⁻¹. Use those 221 pairs of chamber counts through 14 Å⁻¹ to recover χ(k).","在 3 Å⁻¹ 处切换为等波数间隔采集。用这次扫描到 14 Å⁻¹ 为止的 221 对电离室读数还原 χ(k)。","Δk = 0.05 Å⁻¹"],
 ["Weight the weak tail","提高高波数段权重","Multiply χ by k² so the weak high-k oscillations contribute more. This operation also boosts their noise.","给 χ 乘上 k²，增加高波数弱振荡的贡献。这样也会放大这一段的噪声。","k²χ"],
 ["Taper the endpoints","平滑截断端点","A Hann window reduces both ends to zero. This limits artificial ripples caused by cutting off a finite scan.","汉宁窗让两端逐渐降到零，减小有限扫描区间硬截断带来的伪振荡。","Hann"],
 ["Search by path length","按路径长度搜索","Try a distance r. Contributions at different k add coherently when their phases match the trial factor exp(−2ikr).","试取一个距离 r。各波数分量与试探因子 exp(−2ikr) 的相位匹配时，求和幅度变大。","FT"],
 ["Why is the peak short?","为什么峰位偏小","The raw maximum is near 2.20 Å. A varying scattering phase has shifted it away from the geometric neighbor distance.","原始峰位约 2.20 Å。随波数变化的散射相位让它偏离几何近邻距离。","Rₐₚₚ"],
 ["Include the scattering phase","计入散射相移","Use the same model phase as in the synthetic signal. Multiplying the summand by exp(−iδ) brings the main peak toward the true radius.","采用生成合成信号时的模型相移。给求和项乘上 exp(−iδ)，主峰回到真实半径附近。","δ(k)"],
 ["Estimate one distance","估计近邻距离","Interpolate around the corrected maximum to estimate the Cu–Cu spacing. The synthetic input was 2.556 Å.","在相位校正后的峰顶附近插值，估计铜原子之间的距离。合成数据预设 2.556 Å。","Cu–Cu"],
 ["Return to the foil","回到铜箔","The two chambers measured light, yet their energy-dependent ratio encodes local atomic spacing. Real copper spectra also contain additional shells and multiple scattering.","两只电离室测量的是光，但随能量变化的比值包含近邻原子间距信息。真实铜谱还会出现其他壳层和多重散射。","BL4-1"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));

export function endReading(id,s,l){
 const {i,m,cr,data,trial}=s;
 const e=[l('Photon','光子能量'),m.e.toFixed(1)+' eV'],k=['k',m.k.toFixed(2)+' Å⁻¹'];
 const a=[l('Bragg','布拉格角'),(cr.theta*180/Math.PI).toFixed(2)+'°'],h=[l('Exit height','出射高度'),(1000*cr.height).toFixed(3)+' mm'];
 const mu=['μt',m.mu.toFixed(4)],chi=['χ',m.chi.toFixed(4)],trans=['T',(100*m.ratio).toFixed(2)+'%'];
 const apparent=[l('Apparent','表观距离'),data.naive.peak.toFixed(3)+' Å'],fit=[l('Corrected','校正后'),data.cal.peak.toFixed(3)+' Å'];
 if(i<=4)return [[l('Wiggler','摆动器'),'2 T'],[l('Acceptance','接收角'),'≤ 0.75 mrad'],[l('Slit','狭缝'),'19.12 m']];
 if(i<10)return [e,a,h];
 if(i<=12)return [e,['I₀',String(m.I0)],[l('Spot','光斑'),'4 × 12 mm²']];
 if(i<19)return [e,k,['E − E₀',(m.e-8979).toFixed(1)+' eV']];
 if(i===22)return [k,['σ',Math.sqrt(.0072).toFixed(4)+' Å'],[l('Coherent amplitude','相干振幅'),(s.spread.coherent*100).toFixed(1)+'%']];
 if(i<=22)return [k,[l('Phase','相位'),(s.delta/Math.PI).toFixed(2)+'π'],chi];
 if(i<28)return [['I₀',String(m.I0)],['Iₜ',String(m.I1)],trans];
 if(i<=30)return [e,mu,chi];
 if(i<=32)return [k,chi,['k²χ',m.weighted.toFixed(3)]];
 if(i===33||i===35)return [[l('Trial','试探距离'),trial.r.toFixed(3)+' Å'],[l('Amplitude','幅度'),trial.A.toFixed(3)],i===35?fit:apparent];
 if(i===34)return [apparent,[l('Model input','模型输入'),'2.556 Å'],['ΔR',(data.naive.peak-2.556).toFixed(3)+' Å']];
 return [apparent,fit,[l('Input','输入'),'2.556 Å']];
}
