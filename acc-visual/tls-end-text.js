import {endStages} from './tls-end.js';
const rows=[
 ["A 50 mm undulator","50 mm 周期波荡器","TLS beamline 09A starts at the U5 undulator. Follow linearly polarized light toward its spectroscopy branch.","台湾光源 09A 线从 U5 波荡器取光。跟随线偏振光前往光谱实验支路。","U50"],
 ["Focus onto the slit","聚焦到入口","The first vertical mirror directs the light downward toward the entrance slit. Its vertical image defines the source seen by the grating.","第一块垂直聚焦镜让光线向下到达入射狭缝。垂直方向的像成为光栅看到的光源。","VFM"],
 ["Set the source height","限定光源高度","Narrowing the entrance slit reduces the range of input positions reaching the monochromator. The illuminated height matters for energy resolution.","收窄入射狭缝会缩小进入单色器的光源位置范围。照明高度会影响能量分辨率。","S₁"],
 ["Select a spherical grating","选择球面光栅","The beamline has four interchangeable gratings. This example uses 400 lines per millimeter and the first diffraction order near 265 eV.","束线可换用四块光栅。示例采用每毫米 400 线的光栅，在 265 eV 附近取一级衍射。","400 mm⁻¹"],
 ["Separate nearby energies","分开相邻能量","Different wavelengths leave at different angles. The colored rays separate vertically before they reach the second slit.","不同波长以不同角度离开光栅。彩色光线在到达第二道狭缝前沿竖直方向分开。","SGM"],
 ["Transmit a narrow band","选出窄能带","The exit slit passes the central ray near 265 eV. Neighboring energies hit the blades above or below the opening.","出射狭缝让约 265 eV 的中心光线通过。邻近能量的光线打到开口上下的挡片。","S₂"],
 ["Restore vertical focus","垂直再聚焦","A bendable mirror images the exit slit toward the sample. The beam now slopes slightly downward again.","可弯曲反射镜把出射狭缝成像至样品。主光线又略微向下倾斜。","VRFM"],
 ["Choose 09A2","选择 09A2","The horizontal refocusing optics direct light to one branch at a time. We follow the spectroscopy port for user-supplied instruments.","水平再聚焦光学元件一次将光送往一条支路。这里选择可以接入用户仪器的光谱端口。","HRFM"],
 ["A visiting spin instrument","外接自旋谱仪","The U5 beamline can accept visiting instruments. This example uses a published HA150 and Mott arrangement. The site's listed surface station has a separate R3000 analyzer.","U5 光束线允许外接仪器。这里展示论文中的 HA150 和 Mott 组合。官网列出的常驻表面站另配 R3000 分析器。","09A2"],
 ["A magnetic thin film","磁性薄膜","The reference experiment studied Fe on W(110). The beam strikes at 60° to the surface normal and electrons are collected along the normal.","参考实验研究 W(110) 基底上的铁膜。示例中光束与样品法线夹角为 60°，沿法线方向收集电子。","Fe / W(110)"],
 ["Prepare remanence","准备剩磁状态","A pair of coils sets the film magnetization. The photoelectron measurement takes place after the magnetizing field is switched off.","一对线圈设定薄膜磁化方向。磁化场关断后，在剩磁状态下测量光电子。","+M"],
 ["Excite the Fe 3s level","激发铁的 3s 电子","A 265 eV photon supplies enough energy to eject an Fe 3s electron. The initial magnetic state affects the final-state spectrum.","265 eV 光子的能量足以使铁的 3s 电子逸出。样品的磁性会影响终态谱。","hν = 265 eV"],
 ["Leave a core vacancy","留下内壳空穴","The remaining 3s spin can couple to the 3d shell in different ways. This produces final states with distinct binding energies.","剩余的 3s 自旋可以和 3d 壳层以不同方式耦合，产生结合能不同的终态。","3s¹"],
 ["Relate two energy scales","换算能量标尺","Subtract the measured kinetic energy and the analyzer work function from the photon energy to obtain binding energy. The example assumes a 4.5 eV work function.","光子能量减去测得的动能和分析器功函数，得到结合能。演示取功函数为 4.5 eV。","Eᵦ = hν − Eₖ − Φ"],
 ["Retard before selection","先减速再选能","An electrostatic lens retards the selected photoelectrons toward a 20 eV example pass energy. The kinetic energy at emission is much higher.","静电透镜把选定的光电子减速到示例通能 20 eV 附近。光电子刚逸出时的动能要高得多。","20 eV"],
 ["Half a circle","半圆形轨道","Between concentric hemispherical electrodes, the central kinetic energy gives a semicircle of radius 150 mm.","在同心半球电极之间，具有中心通能的电子沿半径 150 mm 的半圆轨道运动。","HA150"],
 ["Sort by energy","按能量分开","A higher-energy electron turns less and reaches farther outward. A lower-energy electron lands inward. Compare their exit radii.","高能电子偏转较小，落在出口外侧。低能电子落在内侧。比较它们的出口半径。","±0.52 eV"],
 ["Measure the total signal","测量总强度","Electron multipliers around the exit provide a spin-integrated spectrum. That spectrum later sets the scale of the two spin components.","出口周围的电子倍增器提供不分辨自旋的总谱。稍后用它确定两种自旋分量的强度标尺。","I"],
 ["One central aperture","中央取样口","Electrons within a narrow energy slice pass through the rectangular central opening into the spin-analysis channel.","落在窄能量范围内的电子穿过中央矩形开口，进入自旋分析通道。","ΔE"],
 ["Transport to gold","传输至金靶","Cylindrical electrostatic lenses relay the selected electrons to the Mott polarimeter. A second acceleration prepares them for scattering.","圆柱形静电透镜把选出的电子送到 Mott 偏振计，再次加速后进行散射。","Mott"],
 ["Scatter at 23 keV","在 23 keV 下散射","The published instrument test used a thin gold target and 23 keV scattering energy. The strong spin–orbit interaction produces a small angular asymmetry.","原仪器测试采用薄金靶和 23 keV 散射能量。较强的自旋轨道耦合会造成小幅角分布不对称。","Au"],
 ["Two sides of the target","金靶两侧","Two opposing detectors view scattering near 120°. Both receive electrons for either spin orientation. Their relative probabilities carry the signal.","相对的一对探测器接收约 120° 方向的散射。两种自旋取向都可能打到任意一侧，信号藏在相对概率里。","120°"],
 ["Which spin component?","测哪个自旋分量","One opposed pair measures the spin projection normal to its scattering plane. The second pair lies in a perpendicular plane.","一对相对探测器测量垂直于其散射面的自旋投影。另一对安装在正交平面内。","P⊥"],
 ["Reject large energy losses","排除大能损电子","Retarding fields reject electrons that lost too much energy in the foil. The reference test used a 700 eV loss window.","减速电场拦截在靶内损失能量过多的电子。参考测试采用 700 eV 能损窗口。","ΔE ≤ 700 eV"],
 ["Count left and right","记录左右计数","For positive magnetization, record L₊ and R₊ in matched detector arms. Counts in the visualization are synthetic.","在正向磁化状态，记录对称探测臂的 L₊ 与 R₊。演示读数为合成计数。","L₊ · R₊"],
 ["Unequal detector gains","探测器增益不同","Simply subtracting and dividing by the sum mixes physical asymmetry with gain imbalance. Here the two gains differ deliberately.","直接用左右计数之差除以和，会把物理不对称与增益差混在一起。示例故意设定了不同增益。","A raw"],
 ["Reverse the magnetization","反转磁化方向","Reverse the film magnetization, then measure the remanent state again. The spin-dependent contribution reverses while detector efficiencies stay fixed.","反转薄膜磁化方向，再次在剩磁状态下测量。自旋相关的贡献反向，探测效率保持不变。","−M"],
 ["Measure the second pair","再测一组左右计数","Collect L₋ and R₋ at the same binding energy. Common beam intensity can change between exposures.","在相同结合能下记录 L₋ 与 R₋。两次曝光的共同入射强度允许不同。","L₋ · R₋"],
 ["Cancel common factors","约去共同因子","Form the square roots of L₊R₋ and R₊L₋. Both contain the same flux and gain factors, which cancel in their normalized difference.","分别对 L₊R₋ 和 R₊L₋ 开平方。两项含有相同的通量和增益因子，取归一化差时可约去。","√(LR)"],
 ["Calibrate the asymmetry","校准不对称度","Divide the corrected asymmetry by the effective Sherman function. The 0.13 value here comes from the published gold-target instrument test.","把校正后的不对称度除以有效谢尔曼函数。这里的 0.13 取自论文中金靶仪器测试。","P = A / S"],
 ["Scan binding energy","扫描结合能","Repeat both magnetizations for each energy setting. The synthetic scan spans 88 to 98 eV in binding energy.","每个能量点都测量两种磁化方向。合成谱的结合能范围是 88 至 98 eV。","ΔE = 0.05 eV"],
 ["Set the total scale","恢复总谱标尺","The spin-integrated spectrum gives the sum I. The Mott measurement supplies the fractional difference P at each energy.","不分辨自旋的谱提供强度之和 I，Mott 测量在每个能量给出相对差 P。","I = I↑ + I↓"],
 ["Majority channel","多数自旋分量","Combine I and P as I(1 + P)/2. The blue curve contains a main feature and a second peak near 95 eV.","用 I(1 + P)/2 得到蓝色分量。它包含一个主峰及约 95 eV 附近的第二个峰。","I↑"],
 ["Minority channel","少数自旋分量","The complementary curve is I(1 − P)/2. In the example it peaks slightly below the majority main line.","互补分量由 I(1 − P)/2 给出。示例中它的主峰位置比多数自旋主峰略低。","I↓"],
 ["Resolve the pair","分辨相邻主峰","Compare the minority feature near 90.4 eV with the majority feature near 91 eV. Their separation is difficult to see in the summed profile.","比较约 90.4 eV 的少数自旋峰和约 91 eV 的多数自旋峰。它们的间隔在总谱中较难辨认。","≈ 0.6 eV"],
 ["A different final state","不同的终态","The lower-spin final state produces the higher-binding-energy feature near 95 eV. Compare it with the majority component near 91 eV.","低自旋终态对应约 95 eV 的较高结合能结构。把它与约 91 eV 的多数自旋分量比较。","≈ 4 eV"],
 ["Recombine the spectra","把两条谱加回去","The recovered spin channels must sum to the original integrated spectrum. This checks the decomposition without independently calibrating the Sherman function.","恢复的两种自旋分量之和应回到原始总谱。这个检查能验证分解关系，不能独立标定谢尔曼函数。","I↑ + I↓"],
 ["What a Mott detector reads","Mott 探测器读到什么","Polarization follows from a statistical imbalance among many electrons. Peak positions follow the reference study, while counts and line shapes are synthetic.","偏振来自大量电子的统计不平衡。模型中的峰位参考论文，计数与线形为合成数据。","U5 · 09A2"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));

export function endReading(id,s,l){
 const {i,data,m}=s;
 const e=[l('Photon','光子能量'),'265 eV'],g=[l('Grating','光栅'),'400 mm⁻¹'];
 const B=['Eᵦ',m.e.toFixed(2)+' eV'],K=['Eₖ',m.kin.toFixed(2)+' eV'],p=['P',(m.p*100).toFixed(1)+'%'];
 const a=['A',(m.asym*100).toFixed(2)+'%'],S=['S','0.13'];
 if(i<=5)return [[l('Energy','能量'),s.E.toFixed(1)+' eV'],g,[l('Period','周期'),'50 mm']];
 if(i<=9)return [e,[l('Branch','支路'),'09A2'],[l('Spot','光斑'),'0.10 × 0.15 mm']];
 if(i<14)return [B,K,e];
 if(i<20)return [K,[l('Pass energy','通能'),'20 eV'],[l('Radius','半径'),'150 mm']];
 if(i===23)return [[l('Loss window','能损窗口'),'700 eV'],[l('Blue · remaining','蓝色 · 剩余动能'),(s.filter[0].kinetic*.001).toFixed(2)+' keV'],[l('Pink · remaining','粉色 · 剩余动能'),(s.filter[1].kinetic*.001).toFixed(2)+' keV']];
 if(i<23)return [[l('Target','靶'),'Au'],[l('Scattering','散射能量'),'23 keV'],['θ','120°']];
 if(i<=26)return [['L₊',String(m.Lp)],['R₊',String(m.Rp)],['A₊',(100*m.raw).toFixed(1)+'%']];
 if(i===27)return [['L₋',String(m.Lm)],['R₋',String(m.Rm)],['A₋',(100*s.counts.raw).toFixed(1)+'%']];
 if(i<30)return [a,S,p];
 if(i<34)return [B,['I',m.I.toFixed(3)],p];
 return [[l('Minority','少数峰'),data.minor.toFixed(2)+' eV'],[l('Majority','多数峰'),data.high.toFixed(2)+' eV'],[l('Second peak','第二峰'),data.low.toFixed(2)+' eV']];
}
