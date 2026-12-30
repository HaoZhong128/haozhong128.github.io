import {SA as G,endStages,powder,edge,recover,sensitivities} from './sac-end.js';
const rows=[
 ["A hard X-ray pulse on BL3","BL3 的硬 X 射线脉冲","A single SASE pulse from the BL3 undulators will probe a rapidly compressed mineral. The experiment selects one pulse per target.","BL3 波荡器产生的硬 X 射线将用于观察快速压缩的矿物。每个靶只选取一个自放大自发辐射脉冲。","SASE"],
 ["Trim the radiation cone","截取辐射锥","The front-end aperture defines the accepted cone. Rays outside its opening strike the blades.","前端光阑限定接收角，开口之外的光线在叶片处被截住。","FE"],
 ["Isolate the upstream vacuum","分隔上游真空","A thin beryllium window separates vacuum sections while transmitting much of the hard X-ray beam.","薄铍窗隔开两段真空环境，让大部分硬 X 射线通过。","Be"],
 ["Select the mirror branch","选择反射镜光路","At 10.01 keV the pulse uses the 2 mrad grazing branch. The first plane mirror deflects the X-rays in the vertical plane.","10.01 keV 脉冲采用 2 mrad 掠入射支路。第一块平面镜在竖直面内偏折光束。","M₁"],
 ["Keep the SASE bandwidth","保留 SASE 带宽","The crystal monochromator is parked out of the beam. The shock experiment uses a relative bandwidth of about 0.2%.","双晶单色器退出光路。这项冲击实验使用相对带宽约为 0.2% 的脉冲。","ΔE / E"],
 ["Offset the X-ray axis","让光轴平移","M₂b restores the original direction with a 20 mm vertical offset. Higher-energy harmonics reflect less efficiently.","M₂b 使光束恢复原方向，同时在竖直方向平移 20 mm。高次谐波的反射效率较低。","M₂b"],
 ["Clear the beam edges","清除光束边缘杂散光","A second slit downstream of the offset mirrors selects the transported beam. The two pairs of blades act on separate axes.","第二组狭缝位于平移光路之后。两对叶片分别限制水平和竖直方向的光束。","Slit"],
 ["Record each pulse","记录单发强度","A small fraction of the photons scatter in the monitor gas. Side detectors use this signal to follow pulse-to-pulse variations.","少量光子被监视器中的气体散射。侧向探测器利用这些光子记录脉冲间的强度起伏。","Gas monitor"],
 ["Adjust transmission","调节透射强度","Silicon plates can be inserted to attenuate the beam. The illustrated combination explains the mechanism, with no shot-specific setting assumed.","将硅片插入光路可以衰减光束。这里的组合只演示衰减原理，实际选片取决于每次测量。","Si"],
 ["Pass the upstream stations","穿过上游实验站","BL3 serves several experimental stations in sequence. For an EH5 shot, upstream equipment leaves the transport axis clear.","BL3 沿线依次布置多个实验站。向 EH5 送光时，上游设备让出传输通道。","BL3"],
 ["Reach the long-pulse facility","抵达长脉冲激光实验区","The beam crosses a long transport section to the EH5 area. This shot uses the dedicated focusing system for nanosecond laser experiments.","光束穿过长距离传输段，到达 EH5 区域。本例使用纳秒激光实验的专用聚焦系统。","EH5"],
 ["Focus in the diffraction plane","在衍射平面内聚焦","The first rhodium-coated Kirkpatrick–Baez mirror focuses vertically. Limiting the angular spread in this plane helps resolve neighbouring diffraction lines.","第一块镀铑聚焦镜在竖直方向聚焦。控制衍射平面内的发散角，有助于分辨相邻衍射线。","KB-V"],
 ["Set the horizontal focus","设定水平焦斑","The second mirror focuses the horizontal axis. This example uses a 40 × 10 µm X-ray spot from the reported 2025 measurements.","第二块镜负责水平方向的聚焦。这里采用论文中 2025 年测量所用的 40 × 10 µm X 射线焦斑。","KB-H"],
 ["Two beams, one target","两束光会聚到同一个靶","The green drive laser and orange X-rays approach from different directions. The target face sits at 45° to each beam. The flat panel above collects diffraction.","绿色驱动激光与橙色 X 射线从不同方向入射。靶面与两束光各成 45°，上方的平板探测器收集衍射信号。","HERMES"],
 ["Cut through the target","剖开靶层","This shot uses a polyimide ablator, a thin adhesive layer and 15 µm of polycrystalline wollastonite. A reflective aluminium coating forms the free rear surface.","本例依次为聚酰亚胺烧蚀层、薄胶层和 15 µm 厚的多晶硅灰石。背面镀铝，形成可反光的自由表面。","CaSiO₃"],
 ["Apply the optical drive","施加光学驱动","A 532 nm pulse deposits energy at the front of the target over about 5 ns. Its illuminated area covers the much smaller X-ray spot.","532 nm 脉冲在约 5 ns 内将能量沉积到靶的前表面。激光照射区覆盖更小的 X 射线焦斑。","532 nm"],
 ["Ablation launches a shock","烧蚀产生冲击波","Material escapes from the front surface. Recoil pushes the remaining layers in the opposite direction, launching a compression wave.","物质从前表面向外喷出。反冲将其余靶层推向相反方向，在靶内激起压缩波。","Ablation"],
 ["Watch the front cross CaSiO₃","冲击前沿穿过硅酸钙","The red front separates compressed and uncompressed material. Its arrival at the aluminium-coated rear defines time zero. Travel times here are schematic.","红色前沿分隔已压缩和未压缩区域。前沿到达镀铝背面的时刻定义为零时刻，动画中的传播用时为示意。","t = 0"],
 ["Read the rear surface","读取背面运动","A separate 515 nm probe reflects off the aluminium. Delayed and undelayed light interfere in the VISAR instrument, converting surface motion into fringe displacement.","另一束 515 nm 探测光从铝面反射。VISAR 仪器让延迟光和未延迟光干涉，将表面运动转为条纹位移。","515 nm"],
 ["Compare two sensitivities","对照两种条纹灵敏度","One fringe corresponds to 2.874 km/s in the first channel and 1.077 km/s in the second. Replay the synthetic recording from left to right. Both columns come from one shot.","第一通道每条纹对应 2.874 km/s，第二通道对应 1.077 km/s。现在从左到右回读同一发的两路合成记录。","VISAR"],
 ["Recover a surface velocity","反演自由表面速度","The vertical cursor reads 64 pixels per channel. Fit the fringe phase and test three possible integer orders in channel one against channel two.","竖线在每个通道读出 64 个像素，从中提取条纹相位。第一路尝试三种整周数，再用第二路判断哪个速度更吻合。","u"],
 ["Time the X-ray snapshot","对准探针时刻","Zoom into the instant of breakout. A 7 fs pulse spans about 2.1 µm along the beam at half maximum. Watch its centre cross the target.","放大冲击前沿抵达背面的瞬间。7 fs 脉冲的半高全宽沿光路只占约 2.1 µm，观察它的中心如何穿过矿物靶。","Δt"],
 ["A separate lower-drive shot","另一发较弱驱动","In a lower-pressure shot the lattice can lose long-range order. Diffuse bands replace distinct peaks. An amorphous pattern alone does not establish melting.","较低压力的另一发实验中，晶格可能失去长程有序，尖峰变成宽散射带。仅凭非晶图样无法判定材料已经熔化。","CaSiO₃"],
 ["Compare a stronger drive","比较更强驱动下的结构","At stronger drive, separate shots revealed sharp perovskite peaks. The interpolated atomic positions illustrate changes in order across shots.","更强驱动下的独立曝光显示出清晰的钙钛矿相衍射峰。这里用原子位置插值示意不同曝光间有序度的变化。","Davemaoite"],
 ["Inspect the cubic model","观察立方晶胞模型","In a cubic CaSiO₃ perovskite cell, six oxygen atoms surround the central silicon. Calcium sits at the corners. The experiment did not resolve a tetragonal splitting.","在立方 CaSiO₃ 钙钛矿晶胞中，六个氧原子环绕中心的硅原子，钙位于顶角。原实验没有分辨出四方畸变造成的峰分裂。","SiO₆"],
 ["Freeze the arrangement","冻结结构快照","The 10.01 keV pulse samples the high-pressure state. Its duration is far shorter than the nanosecond drive pulse.","10.01 keV 脉冲探测高压状态。它的持续时间远短于纳秒驱动激光的脉宽。","7 fs"],
 ["Which planes diffract?","哪些晶面产生衍射","For the selected crystal planes, the path difference is a whole wavelength at the Bragg angle. The incident and diffracted rays are separated by 2θ.","选定晶面的相邻散射波在布拉格角处相差一个波长。入射光与衍射光的夹角为 2θ。","(211)"],
 ["From grains to cones","从晶粒到衍射锥","Many grain orientations satisfy the same Bragg angle. Their rays form cones around the incident beam. The animation follows three representative sectors.","许多取向不同的晶粒满足同一个布拉格角。衍射光围绕入射方向形成锥面，动画追踪其中三个代表性扇区。","2θ"],
 ["Record arcs on a flat panel","平板记录衍射弧","Each diffraction cone cuts an arc across the tilted detector. One exposure covers scattering angles from 14° to 72°.","各个衍射锥与倾斜探测平面相交形成弧线。一幅曝光覆盖 14° 至 72° 的散射角。","XRD"],
 ["Convert pixel to angle","把像素换算成散射角","Trace a line from the sample to each pixel. Its angle to the incoming beam gives 2θ. The experiment used a reference powder to calibrate the detector geometry.","从样品向每个像素连线，它与入射方向的夹角就是 2θ。实际实验以标准样品标定探测器几何。","14° – 72°"],
 ["Average along each arc","沿衍射弧平均","Gather pixels at the same scattering angle and average over azimuth. This turns the two-dimensional frame into a one-dimensional intensity profile.","汇集散射角相同的像素并沿方位角平均，将二维图样化为一维强度曲线。","I(2θ)"],
 ["Assign the six lines","标定六条衍射线","The chosen cubic indexing accounts for six peaks, including the 200 and 211 reflections. Residual diffuse scattering can coexist with crystalline peaks.","示例的立方晶格索引解释了六个峰，其中包括 200 和 211。剩余的弥散散射可以与晶体衍射峰共存。","hkl"],
 ["Fit the cubic edge","拟合立方晶胞边长","Convert each fitted peak position to d using Bragg’s law. For a cubic lattice the slope of 1/d² against h² + k² + l² is 1/a².","用布拉格定律把各个峰位换算成晶面间距 d。立方晶格下，1/d² 随 h² + k² + l² 变化的斜率为 1/a²。","a"],
 ["Calculate the density","计算晶体密度","The model cell contains one CaSiO₃ formula unit. Divide its mass by a³ to estimate the crystalline density. The recovered values come from the synthetic frame.","示例晶胞含一个 CaSiO₃ 化学式单元。用它的质量除以 a³ 得到晶体密度。此处结果来自合成衍射图。","ρ"],
 ["Compare separate shots","比较不同发次","Compare the diffuse pattern and the sharper perovskite arcs. The study observed well-defined davemaoite patterns at about 91–127 GPa. The overlap of regimes matters.","比较宽散射带与清晰的钙钛矿相衍射弧。研究在约 91–127 GPa 范围记录到明确的钙硅钙钛矿相图样，不同相区之间有重叠。","CaSiO₃"],
 ["Release changes the evidence","卸载改变衍射证据","Later shots probed decompression. The study reported transient low-symmetry features followed by amorphization. This simplified fade shows why an in-place snapshot matters.","延后曝光可以观察卸载。研究报告了短暂的低对称结构，随后出现非晶化。这里简化显示衍射弧消退，说明为什么要在高压下原位记录。","Release"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));
export function endReading(stage,s,l){
 const {i,record,time,pressure,energy,order,q}=s;
 const x=[l('Model path','模型光程'),Math.min(G.C,s.s).toFixed(2)+' m'],e=[l('Photon energy','光子能量'),'10.01 keV'],fs=[l('X-ray width','X 射线脉宽'),'≈ 7 fs'];
 const w=[l('Wavelength','波长'),G.lambda.toFixed(4)+' Å'],p=[l('Model pressure','示例压力'),pressure.toFixed(1)+' GPa'];
 const t=[l('Relative time','相对时刻'),time.toFixed(2)+' ns'],u=[l('Surface speed','表面速度'),record.x.toFixed(3)+' km/s'];
 const j=[l('Model drive','示例激光能量'),energy.toFixed(1)+' J'];
 if(i<3)return [x,e,fs];
 if(i<6)return [x,[l('Offset','偏移'),'20 mm'],[l('Grazing angle','掠入射角'),'2 mrad']];
 if(i<11)return [x,e,[l('Bandwidth','相对带宽'),'≈ 0.2%']];
 if(i<=12)return [x,[l('Focal length','焦距'),i===11?'1200 mm':'800 mm'],[l('Grazing angle','掠入射角'),i===11?'4.0 mrad':'3.7 mrad']];
 if(i<=14)return [['CaSiO₃','15 µm'],[l('Polyimide','聚酰亚胺'),'27 µm'],['Al','200 nm']];
 if(i<=17)return [j,p,[l('Drive duration','激光脉宽'),'5 ns']];
 if(i===18||i===19)return [[l('Probe','光学探针'),'515 nm'],...sensitivities.map((d,j)=>[l('Channel ','通道 ')+(j+1),d.toFixed(3)+l(' km/s/fringe',' km/s 每条纹')])];
 if(i===20)return [t,u,[l('Whole fringes','整条纹数'),String(record.integer)]];
 if(i===21)return [[l('Probe delay','探针相对时刻'),s.probe.fs.toFixed(1)+' fs'],e,fs];
 if(i<=24)return [j,p,['CaSiO₃',l('Model','模拟')]];
 if(i<=27)return [e,w,fs];
 if(i<=30)return [w,['2θ',q.toFixed(2)+'°'],[l('Angular bin','角区间'),'0.1°']];
 const m=recover(),a=[l('Model edge','模拟边长'),m.a.toFixed(4)+' Å'],rho=[l('Crystal density','晶体密度'),m.rho.toFixed(3)+' g/cm³'];
 if(i===31||i===32){
  const row=m.peaks[order];
  return [['hkl',row.id],['d',row.d.toFixed(4)+' Å'],['a',row.a.toFixed(4)+' Å']];
 }
 if(i===33)return [[l('Input edge','输入边长'),edge.toFixed(3)+' Å'],a,rho];
 return [e,fs,[l('Recorded range','记录角范围'),'14° – 72°']];
}
