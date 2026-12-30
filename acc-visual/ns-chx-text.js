import {CHX as G,chxStages,qBands,analyse,intensity,diffusion} from './ns-chx.js';
const topics=[
  ["From 11-ID to CHX","从 11-ID 到 CHX","Electrons turn back into the ring. Their hard X-rays continue along the tangent to the Coherent Hard X-ray Scattering beamline.","电子在弯铁处继续绕环，硬 X 射线则沿切线进入 11-ID 相干硬 X 射线散射光束线。","11-ID"],
 ["The fifth harmonic","第五谐波","Radiation adds in phase in preferred directions. This setting puts the fifth harmonic at 9.65 keV. The blue wave is enlarged.","波荡器不同周期发出的光在特定方向相长干涉。此处第五谐波的中心能量为 9.65 keV，蓝色波形已放大。","IVU20"],
 ["Select the central cone","截取中央锥","Two opposing pairs of white-beam blades define the first angular window. Red rays strike a blade. The selected light passes between the edges.","白光狭缝的两对叶片限制水平和垂直接收角。红色光线被叶片截住，中央部分从开口通过。","WBS"],
 ["A grazing reflection","掠入射反射","A long mirror turns the beam horizontally at a small grazing angle. The dashed reference in the plot follows the undeflected axis.","长镜以极小的掠入射角水平偏转光束。图中虚线沿未偏转的入射轴延伸。","HDM"],
 ["Clean the pink beam","清理粉光束","The mirror still passes a range of energies. A second aperture removes stray light before it reaches the crystals.","反射后光束仍含一段连续能谱。第二组狭缝拦下杂散光，保留通往晶体的光束。","PBS"],
 ["Bragg selection","布拉格选能","Si(111) planes diffract a narrow band upwards. The graph scans candidate photon energies while the two physical crystals stay fixed.","Si(111) 晶面将窄能带的光向上衍射。图中逐一比较不同光子能量对应的角度，实体双晶保持固定。","Si(111)"],
 ["Restore the direction","恢复出射方向","The second set of parallel planes sends that energy forward again. The outgoing axis is raised and parallel to the incoming beam.","第二块硅晶体的晶面与第一块平行，光束再次衍射，沿抬高后的平行轴线出射。","2θᴮ"],
 ["Limit the illuminated area","限定照明范围","The monochromatic beam slit limits the light entering the focusing optics. Its horizontal opening is one quarter of the vertical one.","单色光狭缝限制进入聚焦光学系统的光束。水平开口仅为垂直开口的四分之一。","MBS"],
 ["A coherent wavefront","相干波前","Restricting the angular spread can preserve fringe visibility at the expense of flux. The plotted example compares two degrees of coherence.","减小角度范围有助于保留干涉条纹的反差，也会损失光通量。图中比较两种相干程度。","|μ|"],
 ["A concave X-ray lens","凹透镜聚焦 X 射线","Beryllium has a refractive index just below one at this energy. A lens thinner on its axis bends rays towards the axis in the vertical plane.","在这一能量下，铍的折射率略小于 1。中间薄、边缘厚的凹透镜使竖直方向的光线向轴线会聚。","Be"],
 ["Eight lenses in series","八片铍透镜串联","Watch the active lenses turn gold. Their optical powers add, bringing the vertical focus towards the sample.","光经过的透镜依次变成金色。一片曲率半径 1.5 mm、七片 0.5 mm，叠加的光焦度把竖直焦点移近样品。","CRL"],
 ["Guard the lens","清理透镜前的杂散光","The vertical fan has narrowed on its way to the kinoform. A guard aperture intercepts off-axis light before the horizontal optic.","经过长段传播，竖直光束已收窄。透镜前狭缝拦下偏轴光线，中央光束继续进入水平聚焦元件。","PKS"],
 ["A stepped silicon lens","阶梯式硅透镜","Cutting away material with whole cycles of phase delay reduces absorption. The remaining steps shape the horizontal wavefront at the design energy.","把相位延迟相差整数个周期的多余材料去掉，可减少吸收。保留的台阶在设计能量下塑造水平波前。","Si"],
 ["Bring the two waists together","让两个方向同时聚焦","Be controls vertical focusing and the silicon kinoform controls horizontal focusing. The two beam widths approach their minima just before the sample.","铍透镜控制竖直聚焦，硅透镜控制水平聚焦。两条宽度曲线在样品前同时接近最小值。","H × V"],
 ["A 29 µm square window","29 µm 方形开口","Four edges intercept parasitic scattering. The accepted beam is smaller than the opening and expands slightly before reaching the sample.","四片挡板拦下寄生散射。主光束比开口小，出射后稍微发散，到达样品。","PSS"],
 ["Illuminate the suspension","照亮悬浮液","A spot about 10 µm across illuminates silica particles in water. Zoom into the small illuminated volume in the capillary.","约 10 µm 的光斑照在水中的二氧化硅微球上。镜头深入毛细管里受照的微小体积。","CHX"],
 ["Silica in water","水中的二氧化硅微球","The synthetic sample contains 52 identical spheres. Their radius, the water viscosity and the temperature set the diffusion coefficient.","合成样品包含 52 个等大的微球。半径、水的黏度和温度共同决定扩散系数。","SiO₂"],
 ["Watch Brownian motion","观察布朗运动","Track the three highlighted beads. Each coordinate receives an independent random step every 100 µs. The graph averages all 52 tracks.","观察三个高亮微球留下的轨迹。每隔 100 µs，各坐标独立地随机变化。图中统计全部 52 个微球。","Δt"],
 ["Scattered waves","微球散射波","Each bead scatters the incident field. The colored arcs show how waves spread from three sites. Relative phase depends on position and scattering direction.","每个微球都散射入射场。彩色圆弧示意三处发出的波，波之间的相位差取决于位置和散射方向。","q·r"],
 ["Add amplitudes first","先叠加振幅","At one detector position, each bead adds a complex amplitude. Follow the vector sum. Squaring its length gives the coherent intensity before applying the sphere form factor.","固定一个探测位置，让每个微球的复振幅依次首尾相加。矢量和的模平方给出相干强度，还需计入微球形状因子。","Σ A"],
 ["Small-angle flight","小角散射飞行段","Over 16.715 m, a small scattering angle becomes a measurable shift. Colored rays fan out at exaggerated angles and meet their detector coordinates.","经过 16.715 m 飞行，微小的散射角变为可测的横向位移。彩色光线的夹角在途中放大，到探测面时恢复对应位置。","SAXS"],
 ["Stop the direct beam","挡住直射光","The intense beam along the axis ends at the beamstop. Scattered light can reach pixels outside its shadow. The masked center is excluded from the analysis.","强直射光在挡光器处终止，散射光可落到阴影外的像元。后续计算排除被遮挡的中心。","q ≈ 0"],
 ["A photon-counting pixel","光子计数像元","The EIGER X 500K counts individual X-rays. The highlighted site lies 48 pixel pitches from the beam center. This demonstration uses relative intensities.","EIGER X 500K 可逐个计数 X 射线光子。高亮位置离光轴 48 个像元间距。本演示显示相对强度。","75 µm"],
 ["An interference fingerprint","干涉形成散斑","Bright grains mark constructive interference. The broader radial envelope follows the form factor of a sphere. A central crop is shown in false color.","相长干涉处出现亮斑，整体的径向强度包络受微球形状因子调制。画面用伪彩色显示探测器中央区域。","I(q)"],
 ["Play the speckle sequence","播放散斑序列","Replay the same Brownian paths as 168 diffraction frames. One detector coordinate stays fixed while its intensity fluctuates.","把同一批布朗轨迹重放为 168 帧衍射图。探测点固定不动，读出的强度却不断变化。","I(t)"],
 ["Select one length scale","选取同一长度尺度","Pixels at nearly equal radii probe similar q. Sample a semicircle to avoid counting opposite points twice in this real-density projection.","半径接近的像元对应相近的 q。实密度投影在相反方向给出相同强度，因此只取半圈，避免重复计入。","q₁"],
 ["Compare two frames","比较任意两帧","The detector image gives way to a computed map. Each cell correlates the selected intensities at two times after normalization. Nearby frames form a bright diagonal.","探测器图像切换到计算出的二时图。每格比较两个时刻归一化后的环上强度，邻近帧相似，在对角线附近形成亮带。","C(t₁,t₂)"],
 ["Average a diagonal","沿对角线取平均","The two guides mark pairs separated by the same delay. Average one diagonal to get one point on the intensity autocorrelation curve.","两条亮线标出时间差相等的帧对。对其中一条线取平均，就得到强度自相关曲线上的一点。","g₂(τ)"],
 ["How fast does the signal fade?","散斑多快失去相关性","Repeat the calculation on four rings. Higher q resolves shorter distances, so less particle motion is needed to change the pattern.","在四个半径分别计算相关曲线。较大 q 对应更小的空间尺度，微球只需移动很短距离就能改变散斑。","Γ"],
 ["Recover the diffusion law","还原扩散规律","Fit each intensity decay with an exponent of −2Γτ. For free diffusion the field decay rate Γ increases linearly with q².","用指数项 −2Γτ 拟合各条强度衰减曲线。自由扩散下，场衰减率 Γ 随 q² 线性增大。","Γ = Dq²"],
 ["Compare input and inference","比较输入值与反演值","Fit a line through the origin to infer D. A short record and a small number of particles leave a visible difference from the input. All frames are synthetic.","直线过原点拟合，斜率给出 D。采集时间短、模拟粒子少，拟合结果与输入值仍有可见差异。全部图像均为合成数据。","XPCS"]
];
export const chxText=Object.fromEntries(chxStages.map((id,i)=>[id,topics[i]]));
export function chxReading(id,s,l){
 const {i,frame,band,lag}=s,A=[l('From source','距光源'),s.s.toFixed(2)+' m'];
 const energy=[l('Photon energy','光子能量'),'9.65 keV'],wave=[l('Wavelength','波长'),G.lambda.toFixed(4)+' nm'];
 const B=[l('From sample','距样品'),(s.s-G.sample).toFixed(3)+' m'],pixel=[l('Pixel pitch','像元间距'),'75 µm'];
 const time=[l('Time','时刻'),(frame*G.dt*1e3).toFixed(1)+' ms'],D=[l('Input D','输入 D'),G.D.toFixed(3)+' µm²/s'];
 const h=[l('Horizontal span','水平宽度'),s.horizontal.toFixed(1)+' µm'],v=[l('Vertical span','竖直宽度'),s.vertical.toFixed(1)+' µm'];
 if(i<2)return [A,[l('Harmonic','谐波阶次'),'5'],energy];
 const slit=G.apertures[[2,4,7,11,14].indexOf(i)];
 if(slit)return [A,[l('Horizontal gap','水平缝宽'),slit[2]+' µm'],[l('Vertical gap','竖直缝宽'),slit[3]+' µm']];
 if(i===3)return [A,[l('Grazing angle','掠入射角'),'≈ 3.14 mrad'],[l('Turn','偏转角'),'≈ 6.28 mrad']];
 if(i===5||i===6)return [energy,[l('Lattice spacing','晶面间距'),G.spacing+' nm'],[l('Bragg angle','布拉格角'),(G.bragg*180/Math.PI).toFixed(2)+'°']];
 if(i===8)return [A,energy,wave];
 if(i===9||i===10)return [A,[l('Lens count','透镜数'),s.count+' / 8'],[l('Current radius','当前曲率半径'),G.curvature[s.count-1]+' mm']];
 if(i===12)return [A,energy,[l('Focus distance','像距'),'≈ 3 m']];
 if(i<=15)return [A,h,v];
 if(i===16)return [[l('Radius','微球半径'),'125 nm'],[l('Temperature','温度'),'297.15 K'],D];
 if(i===17)return [time,[l('Step RMS per axis','单轴步长 RMS'),(G.sigma*1e3).toFixed(1)+' nm'],[l('Mean square shift','均方位移'),G.measuredMSD[frame].toFixed(3)+' µm²']];
 const q=['q',qBands[band].q.toFixed(2)+' µm⁻¹'],r=[l('Pixel radius','像元半径'),qBands[band].r+' px'];
 if(i===18||i===19)return [q,r,[l('Contributions','叠加数'),(i===18?3:Math.round(G.size*s.t))+' / '+G.size]];
 if(i===20||i===21)return [B,energy,[l('Detector distance','探测距离'),'16.715 m']];
 const I=[l('Relative intensity','相对强度'),intensity(frame,48,0).toFixed(3)];
 if(i===22||i===23)return [pixel,r,I];
 if(i===24)return [time,[l('Frame','帧序号'),(frame+1)+' / '+G.frames],I];
 if(i===25)return [q,r,[l('Angular samples','角度采样'),String(analyse(0).px.length)]];
 if(i===26){
  const a=Math.round(s.t*(G.frames-1)),b=G.frames-1-a;
  return [['t₁',(a*.1).toFixed(1)+' ms'],['t₂',(b*.1).toFixed(1)+' ms'],['C(t₁,t₂)',analyse(0).C[a][b].toFixed(3)]];
 }
 if(i===27)return [q,['τ',(lag*.1).toFixed(1)+' ms'],['g₂(τ)',analyse(0).g2[lag].toFixed(3)]];
 if(i===28||i===29)return [q,[l('Field rate Γ','场衰减率 Γ'),analyse(band).rate.toFixed(1)+' s⁻¹'],[l('Contrast β','反差 β'),analyse(band).beta.toFixed(3)]];
 const d=diffusion();
 return [D,[l('Fitted D','拟合 D'),d.toFixed(3)+' µm²/s'],[l('Difference','相对偏差'),((d/G.D-1)*100).toFixed(1)+'%']];
}

