import {LA as G,science as F,endStages,residual} from './ssrf-end.js';
const rows=[
 ['Light from a bend','弯铁取光','BL03HB views a 2.29 T bend at the Shanghai Synchrotron Radiation Facility. The stored electrons follow the arc while X-rays leave tangentially.','上海光源 BL03HB 从 2.29 T 高场弯铁取光。储存电子沿弧线走，X 射线沿切线离开。','BL03HB'],
 ['Many energies at once','同束白光中的多种能量','Three colors stand for different photon energies in the same X-ray fan. The materials station accepts a broad band from about 7 to 30 keV.','三种颜色代表同一扇形光束里不同能量的光子。材料实验区使用约 7 至 30 keV 的连续谱。','7–30 keV'],
 ['First aperture','第一组狭缝','Water-cooled blades at 18 m intercept the outside of the fan. Only the angular range between both pairs of blades reaches the mirrors.','18 m 处的水冷挡片拦截扇形光束边缘。只有落在两对挡片开口内的光线才能到达反射镜。','18 m'],
 ['Horizontal focus','水平聚焦','A toroidal mirror standing on edge bends the fan sideways. Its 20 m object distance and 16 m image distance place the horizontal image near the second slit.','竖装的环面镜让光束横向会聚。物距 20 m，像距 16 m，水平像落在第二组狭缝附近。','M1 · 20∶16'],
 ['Two channel cuts','两块槽切晶体','The four-bounce monochromator has two Si(111) channel cuts on separate rotation stages. Tilting them in opposite senses selects a narrow band.','四次反射单色器有两块 Si(111) 槽切晶体，分别装在两个转台上。沿相反方向倾转晶体可以选出窄能带。','Si(111)'],
 ['Keep the white beam','切到白光直通','For this measurement, both slots lie parallel to the incoming beam. Photons cross the two open channels without Bragg reflection.','这次测量使两道槽都与入射光平行。光子直接穿过开口，不发生布拉格反射。','23 m'],
 ['Vertical focus','垂直聚焦','The second focusing mirror at 26 m converges the vertical fan. The schematic exaggerates the beam envelope so that the two focusing directions can be compared.','26 m 处的第二块聚焦镜使光束在垂直面会聚。图中放大了光束包络，方便比较两个聚焦方向。','M2 · 2∶1'],
 ['An intermediate image','中间像面','Watch the bundle narrow before it reaches 36 m. Downstream optics view this intermediate image as their source.','光束在到达 36 m 之前逐渐收窄。下游聚焦镜把这个中间像当作自己的光源。','M1 + M2'],
 ['Define a smaller source','限定二次光源','A second water-cooled slit clips the image. Narrower gaps reduce the effective source size at the cost of transmitted flux.','第二组水冷狭缝截取中间像。缩小开口能减小有效光源尺寸，也会减少通过的光子。','36 m'],
 ['Park the first pair','移开第一组镜','Two experiments share the axis. With the beam off, the first focusing pair moves out of the through path. Translation direction and travel are illustrative.','两个实验区共用一条光轴。先停光，再把前组聚焦镜移出直通路径。移动方向和行程为示意。','46 m'],
 ['Continue downstream','接通下游','A vacuum link now carries white X-rays past the first focus position. Only the second focusing pair intercepts the beam in this configuration.','接上真空管后，白光越过前一个焦点的位置。这种设置下只有第二组聚焦镜截取光束。','BL03HB'],
 ['Two perpendicular mirrors','正交双镜','The materials branch uses two 40 cm platinum-coated mirrors near 51 m. Each works at 2.6 mrad grazing incidence in one focusing plane.','材料实验区在 51 m 附近使用两块 40 cm 长的镀铂镜。每块以 2.6 mrad 掠角在各自平面聚焦。','KB · Pt'],
 ['Reduce the height','压低光束高度','The first member of this Kirkpatrick–Baez pair sends upper and lower rays toward the same height at the wafer.','这组 KB 镜的第一块镜面让上下两侧光线在晶片处会聚到相同高度。','KB-V'],
 ['Reduce the width','收窄光束宽度','The second mirror acts across the beam. With both curvatures aligned, the two narrow waists coincide at the sample.','第二块镜在水平方向聚焦。两块镜的曲率和姿态匹配时，两个方向的束腰在样品上重合。','KB-H'],
 ['A microscopic probe','微米探针','The beamline paper reports a 0.9 × 1.3 μm white focus in the materials station. The colored beam has been widened for visibility.','束线论文给出的材料实验区白光焦斑为 0.9 × 1.3 μm。模型加宽了彩色束流，方便观察。','51.85 m'],
 ['Find the impact point','找到照射点','An on-axis microscope on its own XYZ slide views the point where the X-rays strike. Its central opening leaves the beam clear.','独立三轴滑台上的同轴显微镜对准 X 射线入射点。中心留孔让光束通过。','XYZ'],
 ['Translate the sample','平移样品','The lower three slides move the region of interest onto the beam. During the rotation comparison, the modeled surface point stays fixed.','底部三组滑台把待测区域移到束线上。随后的转角比较中，模型保持表面照射点固定。','X · Y · Z'],
 ['Set the crystal attitude','调节样品姿态','Three rotational axes orient the wafer relative to the incident beam. The circular detector arm can move independently of the wafer.','三根转轴决定晶片相对入射光的姿态。探测器所在的单圆臂可以独立于晶片运动。','3 + 3'],
 ['A tilted silicon wafer','倾斜的硅晶片','As in the published silicon example, the (111) surface meets the beam at 45° and the detector looks down from above. Here its distance is set to 213 mm for illustration.','按论文中的硅片实例，(111) 表面与入射光成 45°，面探测器从上方向下看。演示中样品到探测器距离设为 213 mm。','Si(111)'],
 ['Diamond cubic silicon','硅的金刚石结构','Two face-centered cubic sublattices are displaced by a quarter of the body diagonal. The magnified conventional cell uses a = 0.543102 nm.','两套面心立方子晶格沿体对角线错开四分之一。放大的常规晶胞取晶格常数 0.543102 nm。','a · Si'],
 ['One family of planes','一族晶面','Follow the (224) planes. Their spacing is a/√24. The silicon basis suppresses some orders, including (222), even when geometry alone would permit them.','沿 (224) 晶面观察，面间距是 a/√24。即便几何方向合适，硅的晶胞基元也会让 (222) 等反射消光。','(224)'],
 ['An elastic turn','弹性衍射','The incident and outgoing wavevectors have equal length. Their difference is a reciprocal lattice vector g normal to the reflecting planes.','入射和出射波矢等长。两者之差是垂直于反射晶面的倒格矢 g。','Δk = g'],
 ['Which color diffracts?','哪种能量发生衍射','For a fixed incoming unit vector and plane, the elastic condition fixes one wavelength. The (224) reflection here selects 9.113 keV from the white beam.','给定入射单位矢量和晶面，弹性条件就限定了波长。此处 (224) 反射从白光中选出 9.113 keV。','λ = −2s·g/|g|²'],
 ['Three orders share a spot','三阶反射重合','Doubling or tripling g divides the required wavelength by two or three. The outgoing direction is unchanged, so a single spot can contain several energies.','倒格矢加倍或增至三倍，所需波长相应减半或变为三分之一。出射方向不变，同一斑点可以含多种能量。','224 · 448 · 6 6 12'],
 ['The Laue fan','劳厄衍射扇','Many other planes find their own wavelengths in the same exposure. Only directions that land inside an active detector module contribute to the simulated pattern.','其他晶面也能在同一次曝光中找到满足条件的波长。模型只保留打在探测器有效模块内的方向。','7–30 keV'],
 ['A panel overhead','上方面探测器','The one-circle arm holds a PILATUS 2M above the wafer. A four-element fluorescence head sits to the side. This analysis uses the diffraction panel alone.','单圆臂把 PILATUS 2M 托在硅片上方，旁边还有四单元荧光探头。这里仅用面探测器的衍射数据。','PILATUS 2M'],
 ['Dead space matters','模块之间也有空隙','Follow the (555) ray to the center of the panel. It hits the gap between two rows of modules and contributes no count in this example.','跟随 (555) 光线到达面板中央。它落在两排模块之间的缝隙中，这次模拟不会记录这个斑点。','3 × 8'],
 ['Count around a spot','斑点周围的计数','Zoom into a 7 × 7 pixel patch around the (224) direction. The synthetic image includes a background and small deterministic count fluctuations.','放大 (224) 方向周围 7 × 7 个像素。合成图像含均匀背景和可复现的计数起伏。','172 μm'],
 ['Subpixel position','亚像素定位','Subtract seven background counts, floor at zero and weight each pixel center by its remaining counts. The cross marks the weighted centroid.','扣除 7 个本底计数，负值置零，再用剩余计数给每个像素中心加权。十字标示计算得到的质心。','Σwx / Σw'],
 ['Save the reference','记录参照斑图','Keep fifteen matched directions with known indices. Twelve pairs will estimate the rotation. The last three remain outside the fit.','保留 15 个已知指标且可匹配的方向。其中 12 对用来估计转角，另外 3 对单独验证。','12 + 3'],
 ['Turn about [111]','绕 [111] 转动','Rotate the wafer 1.37° about its surface normal. The beam and detector remain fixed while the reciprocal lattice turns with the crystal.','晶片绕表面法线转动 1.37°。束线和探测器保持不动，倒格子跟随晶片转动。','φ'],
 ['Read the moving pattern','比较两张斑图','Pink marks the initial centroids and gold the second exposure. Both positions and selected photon energies can change when a plane rotates.','粉色是起始质心，金色是第二次曝光的位置。晶面转动后，斑点位置和满足条件的光子能量都可能变化。','Δu · Δv'],
 ['From a spot to a pole','由斑点找晶面极点','Draw a unit ray from the sample to a measured centroid. Subtract the incoming unit vector and normalize to obtain the plane normal without knowing the photon energy.','从样品指向实测质心，取单位矢量。减去入射单位矢量后归一化，就能在未知能量时得到晶面法向。','n ∝ s′ − s'],
 ['Measure the azimuth','求方位角','Project each normal into the wafer surface and normalize. Signed angles about [111] compare these projections without confusing detector shifts with crystal rotations.','把晶面法向投影到晶片表面并归一化。绕 [111] 比较投影的有向夹角，避免把像素位移直接当成晶体转角。','atan2'],
 ['Combine twelve pairs','综合十二对斑点','Accumulate the sine and cosine of each signed angle. Their sums determine a circular mean, so no single reflection sets the answer.','逐对累加有向夹角的正弦和余弦，再由两项和求圆周均值。每一对斑点都参与估计。','12 × φ'],
 ['One rotation predicts all','用一次转动预测所有斑点','Apply the fitted rotation to the indexed reciprocal lattice and project each predicted ray back onto the panel. Compare the predicted and measured centroids in pixels.','按照拟合转角旋转已标定的倒格子，把预测光线重新投到探测器平面。用像素比较预测和测量质心。','RMS · px'],
 ['Test three unused spots','用三对留出斑点检验','Predict the three held-out directions using the same angle. Their residuals test the inference on spots that had no part in estimating it.','用同一个转角预测留出的三个方向。它们没有参加拟合，残差可以独立检验这次反演。','3 × Δr'],
 ['What the pattern tells us','斑图能告诉我们什么','The synthetic pair recovers one known-axis rotation. General orientation or strain mapping would need calibrated geometry, indexing and more unknowns.','这组合成斑图反演的是绕已知轴的一次转动。一般的取向或应变成像还需要几何标定、指标化和更多待求参数。','BL03HB · Laue']
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));
export function endReading(id,s,l){
 const {i,data,theta,fit,hit,E,n,count}=s;
 const S=[l('Path','光程'),s.s.toFixed(2)+' m'],B=[l('Band','能量范围'),'7–30 keV'],F=[l('Focus','焦斑'),'0.9 × 1.3 μm'];
 const pixel=[l('Pixel','像素'),'172 μm'],r=x=>(x*180/Math.PI).toFixed(4)+'°';
 const A=[l('Rotation','转角'),r(theta)],Q=[l('Recovered','反演角'),r(fit)],u=data.selected.a;
 if(i===2)return [[l('Horizontal ray','水平角'),s.probe.qh.toFixed(3)+' mrad'],[l('Vertical ray','竖直角'),s.probe.qv.toFixed(3)+' mrad'],[l('At the slit','狭缝处'),s.probe.plane==='open'?l('Transmitted','通过'):s.probe.plane==='H'?l('Side blade','侧挡片'):l('Top or bottom','上下挡片')]];
 if(i<2)return [S,B,[l('Field','磁场'),'2.29 T']];
 if(i<9)return [S,B,[l('Secondary source','二次光源'),'36 m']];
 if(i<15)return [S,F,[l('Grazing angle','掠角'),'2.6 mrad']];
 if(i<19)return [F,[l('Wafer','晶片'),'Si(111)'],[l('Incidence','入射角'),'45°']];
 if(i<25)return [[l('Planes','晶面'),['(224)','(448)','(6 6 12)'][s.order]],[l('Energy','能量'),E.toFixed(3)+' keV'],['λ',(hit.w*1000/(s.order+1)).toFixed(2)+' pm']];
 if(i<27)return [pixel,[l('Modules','模块'),'3 × 8'],[l('Distance','距离'),'213 mm']];
 if(i<30)return [pixel,['u',u.x.toFixed(3)+' px'],['v',u.y.toFixed(3)+' px']];
 if(i<34)return [A,[l('Energy','能量'),E.toFixed(3)+' keV'],[l('Shift','位移'),(Math.hypot(hit.x-data.selected.p.x,hit.y-data.selected.p.y)/G.pitch).toFixed(2)+' px']];
 if(i===36)return [Q,[l('Test pair','验证斑点对'),String(n+1)+'/3'],[l('Offset','偏差'),residual(data.hold[n],fit).toFixed(3)+' px']];
 return [i===34?[l('Pairs','斑点对'),String(count)]:A,Q,[i===37?l('Test RMS','验证均方根'):l('Fit RMS','拟合均方根'),(i===37?data.check:data.error).toFixed(3)+' px']];
}
