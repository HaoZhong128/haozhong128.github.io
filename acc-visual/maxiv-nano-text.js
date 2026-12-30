import {nanoStages,NANO} from './maxiv-nano.js';
import {grid,positions,simulation,iterates} from './maxiv-nano-imaging.js';
import {TAU} from './maxiv-time.js';
const text=[
 ['Light on the tangent','切线上的光',
 'Electrons bend back into the 3 GeV ring. X-rays from the NanoMAX undulator continue into three fixed heat masks. Orange marks the core and red marks intercepted rays.',
 '电子弯回 3 GeV 环，NanoMAX 波荡器发出的 X 射线沿切线进入三道固定热掩模。橙色表示光束中心，红色表示被截去的外围光线。','LS03 · MA'],
 ['The edge of the beam','从边缘测位置',
 'Four blades sample the halo. If the beam drifts toward one blade, photoemission increases there. The difference of opposite currents divided by their sum follows the displacement.',
 '四片电极伸入光束边缘。光束靠近哪一片，哪一片的光电流就上升。对置电流的差除以两者之和，可以跟踪光斑的偏移。','XBPM 1'],
 ['Displacement or tilt?','平移还是倾斜',
 'A single reading cannot tell these apart. Compare the two blade monitors. Equal displacements indicate translation. A change with distance reveals a pointing error.',
 '单个读数分不清平移和倾斜。比较两台刃片式光束位置监测器的示数，等量偏移对应平移，偏移随距离改变则说明指向有偏差。','XBPM 2'],
 ['Keep the absorber clear','移开吸收体',
 'Two more masks intercept outer rays. A movable absorber can stop the heat load before the safety shutters. It stays out of the beam during this exposure.',
 '后两道热掩模继续截去外围光线。活动吸收体可在安全快门前承接热负荷，本次通光时它保持移开。','MA · HA'],
 ['Set the opening angle','限定接收角',
 'Two L-shaped masks select a 100 × 100 µrad cone. Its width grows with distance. The front end limits the power entering the first optics hutch to 500 W.',
 '两块 L 形掩模限定 100 × 100 µrad 的全接收角。相同的开角，离源越远，光斑越宽。前端允许进入第一光学棚屋的功率上限为 500 W。','S1'],
 ['Two safety shutters','串联安全快门',
 'The accepted cone clears both shutters. Closing the beam path requires stopping the heat load first. Both shutter blocks are shown parked above the illuminated aperture.',
 '光束依次穿过两道开启的安全快门。需要关闭光路时，须先拦下热负荷。这里两块闸体都停在通光孔上方。','SS1'],
 ['Across the shielding','穿过屏蔽墙',
 'A deflector sweeps out charged particles. A collimator restricts the direct radiation path. A fast valve can isolate the ring vacuum during a leak. X-rays pass through its open bore.',
 '偏转器扫开带电粒子，准直器限制直射辐射的通道。快阀可在泄漏时隔离储存环真空。X 射线穿过开启的阀孔。','ED · BC · FV'],
 ['Protect the optics','给光学元件减热',
 'A smaller fixed mask reduces the full angular acceptance to 50 µrad horizontally and 40 µrad vertically. The power ceiling falls to 100 W before the primary mirrors.',
 '固定热掩模进一步将水平、竖直全接收角分别缩到 50 和 40 µrad，主镜前的功率上限降到 100 W。','50 × 40 µrad'],
 ['Remove the fundamental','滤去基频光',
 'At this setting the fifth harmonic is near 10 keV. Water-cooled diamond filters absorb the much softer 2 keV fundamental more strongly. Several harder harmonics can still pass.',
 '此处第五谐波约为 10 keV。水冷金刚石对 2 keV 基频光的吸收更强。滤片之后仍有多种较高能量的谐波。','FL · C'],
 ['Focus vertically on M1','M1 竖直聚焦',
 'The platinum surface bends the central ray horizontally. Its curvature across the beam also redirects the upper and lower rays toward a common vertical image at 51 m.',
 '镀铂镜面让中心光线在水平面内转向。镜面横截面的弧度还让上下两侧的光线向中间靠拢，竖直方向成像于 51 m 处。','M1 · Pt'],
 ['Focus horizontally on M2','M2 水平聚焦',
 'M2 bends the central ray back. A slight bend along the mirror focuses the horizontal fan. Moving the mirror vertically selects a Si, Rh or Pt stripe for harmonic rejection.',
 'M2 把中心光线折回。沿镜长方向的微小弯曲使水平扇形光束会聚。上下移动镜体还可以选择硅、铑或铂条带，抑制高次谐波。','M2 · 9.44 km'],
 ['A parallel offset','平行错开',
 'The two 2.7 mrad grazing reflections cancel the net steering of the central ray. The distance between the mirrors leaves a sideways shift of about 3 mm. The envelope keeps shrinking.',
 '两次 2.7 mrad 掠入射反射让中心光线恢复原方向。两镜之间的距离产生约 3 mm 横向错位。光束包络仍继续收缩。','M1 + M2'],
 ['Select the fifth harmonic','选出第五谐波',
 'At a Bragg angle near 11.4°, adjacent Si(111) planes scatter the 10 keV component in phase. The beam turns horizontally through twice this angle. Copper blocks cool the first crystal.',
 '布拉格角约 11.4° 时，硅 (111) 相邻晶面散射的 10 keV 光同相叠加。光路在水平面内转过两倍布拉格角。铜块为第一块晶体导冷。','Si(111)'],
 ['Return to a fixed exit','固定出射高度和方向',
 'The second parallel crystal reflects the selected band back to the original direction. It adds 10 mm of horizontal offset. Thermal braids help the crystals maintain the same lattice spacing.',
 '第二块平行晶体再次衍射，让选出的窄带光恢复原方向，同时横移 10 mm。导冷编织带有助于两块晶体保持相同的晶面间距。','HDCM · 10 mm'],
 ['Separate direct radiation','分开两条辐射路径',
 'Bremsstrahlung follows the original straight line. The two mirrors and two crystals have moved the selected X-rays sideways by about 13 mm. The collimator can now stop one path while clearing the other.',
 '轫致辐射沿原来的直线前进。两镜和两晶体已将选出的 X 射线横移约 13 mm。准直器挡住前者，为后者留下通孔。','BC'],
 ['Image the source again','重新成像光源',
 'The horizontal and vertical fans converge over the long transport section. A position monitor near the image checks its location before the secondary aperture.',
 '水平和竖直两个方向的光束在长距离输运中逐渐会聚。次级光源光阑前的位置监测器用来检查像的位置。','BPM · SSA'],
 ['Choose the secondary source','选择次级光源',
 'At 51 m a variable aperture selects part of the source image. A smaller opening favors spatial coherence at the final mirrors but transmits less light. The moving gap is illustrative.',
 '在 51 m 处，可调光阑截取光源像的一部分。缩小开口有利于末级镜面的空间相干照明，也会损失通量。动画中的开度仅作示意。','SSA · 51 m'],
 ['A new diverging cone','从次级光源重新发散',
 'After the secondary source the wavefront expands again. The fast shutter sets exposure timing. The two safety shutters remain clear during transport to the imaging station.',
 '光通过次级光源后重新发散。快速快门控制曝光时序，两道安全快门在光束送往成像站时保持开启。','FS · SS2'],
 ['Enter imaging station EH1','进入 EH1 成像站',
 'At the end of the long tube, a diamond monitor checks beam position. Attenuators control the flux. Retractable diodes can sample the intensity before the final optics.',
 '长管末端的金刚石监测器检查光束位置。衰减片调节通量，可移入的光电二极管用于检查末级光学元件前的光强。','EH1 · AT'],
 ['Match the polished surfaces','匹配有效镜面',
 'Four independent blades trim the pupil to the usable areas of the two mirrors. Reducing the accepted width reduces the convergence angle and enlarges the focus.',
 '四片可独立移动的狭缝将入射光束限制在两块镜子的有效抛光区。进一步收窄开口会减小会聚角，放大焦斑。','525 × 210 µm'],
 ['The downward reflection','向下反射',
 'The first fixed elliptical cylinder focuses vertically. Rays from the secondary source reach different places on the 150 mm active surface and travel equal optical paths to the vertical focus.',
 '第一块固定椭圆柱面镜沿竖直方向聚焦。来自次级光源的光线落在 150 mm 有效镜面的不同位置，经过等长光程抵达竖直焦点。','VFM · 200 mm'],
 ['The rightward reflection','向右反射',
 'The second cylinder acts in the perpendicular plane. Its 60 mm active length and shorter focal distance give the same numerical aperture as the first mirror. Both axes focus on the sample.',
 '第二块柱面镜在正交方向起作用。60 mm 有效镜长配合较短的焦距，使两镜的数值孔径相同。两个方向都聚焦在样品面上。','HFM · 80 mm'],
 ['A crossed diffraction focus','相交的衍射焦斑',
 'At 10 keV the design scale λ/(2 NA) is 47.2 nm. Two rectangular pupils give a product of two sinc functions. The light has side lobes even when the geometrical rays meet at one point.',
 '10 keV 下，设计焦斑尺度 λ/(2 NA) 为 47.2 nm。两道矩形孔径产生相乘的 sinc 波形。即使几何光线会聚于一点，衍射光斑仍有旁瓣。','47.2 nm'],
 ['The sample moves in vacuum','真空中的样品台',
 'A vertical-axis rotation stage sits on a three-axis scanner. It holds the orientation fixed here. The two side detectors are parked while the forward detector records coherent diffraction.',
 '三轴扫描台上安装了竖轴转台，本次演示固定其转角。两侧的荧光探测器退开，前向探测器记录相干衍射。','nPoint · EH1'],
 ['A synthetic test pattern','合成测试图案',
 'This enlarged test object has absorbing spokes and a weak phase step. The center of the orange circle stays fixed in the lab. The sample stage positions the first patch of the pattern under the beam.',
 '放大的合成样品有吸收辐条和微弱的相位台阶。橙圈中心在实验室坐标中固定，样品台将图案的第一小块移到光束下。','O(r)'],
 ['Illuminate a single patch','照亮一个局部',
 'The probe P has a bright core and weaker side lobes. The same calibrated probe will illuminate every patch. The circle marks a nominal width and the field continues outside it.',
 '探针光场 P 有明亮的中心和更弱的旁瓣。所有位置使用同一个已知探针。圆圈标出名义宽度，圈外仍然有光场。','P(r)'],
 ['Multiply the wave by the object','出射波怎样形成',
 'Thin-object approximation. Each illuminated point changes the amplitude and phase of the incoming wave. Multiply the complex probe by the local transmission to obtain the exit wave ψ.',
 '薄样品近似下，照明区域的每一点都会改变入射波的振幅和相位。探针与局部复透射函数逐点相乘就得到出射波 ψ。','ψ = P O'],
 ['From near field to far field','由近场到远场',
 'The diffracted wave expands through a segmented vacuum tube. At 7.1 m, rays going in different directions reach different pixels. The scattered field interferes across the sensor.',
 '衍射波沿分段真空管展开。传播 7.1 m 后，方向不同的光落到不同像素上，散射场在传感器平面上干涉。','7.1 m'],
 ['Record the diffraction pattern','记录衍射图',
 'An in-vacuum EIGER2 X 4M counts photons in a silicon sensor. The central crop displays the simulated far-field intensity. Color follows a fixed logarithmic scale.',
 '真空内的 EIGER2 X 4M 用硅传感器进行光子计数。中央裁剪区域显示模拟远场强度。所有帧采用同一对数色标。','EIGER2 X 4M'],
 ['Sample reciprocal space','采样倒空间',
 'The sensor pitch is 75 µm. This calculation samples every 32 pitches on a 64 × 64 grid over a 2048-pitch crop. It uses ideal expected counts and omits gaps and counting noise.',
 '传感器像素间距 75 µm。演示取中央 2048 个像素间距的视野，每隔 32 个间距采样一次，得到 64 × 64 网格。合成期望计数忽略缝隙和计数噪声。','64 × 64'],
 ['Return to the scanner','回到扫描台',
 'One frame belongs to one known position. Follow the camera back to the sample. The radiation still travels downstream. The next exposure needs a small displacement of the object.',
 '每帧衍射图都对应一个已知位置。镜头沿光路回到样品，辐射仍然向下游传播。下一帧曝光前需要小幅移动样品。','EH1'],
 ['Translate by one step','平移一步',
 'The object moves against the scan direction while the probe stays fixed. The next center is 17.2 nm away in object coordinates. Most of the illuminated patch is shared.',
 '探针固定，样品向扫描方向的反向移动。以样品为参照，下一个照明中心移动约 17.2 nm，两次照明覆盖的区域大部分重合。','Δx ≈ 17 nm'],
 ['Compare adjacent frames','比较相邻两帧',
 'The shift changes the illuminated features and their interference pattern. The two overlapping patches will have to agree on the same complex transmission in the shared region.',
 '平移改变了被照亮的细节和干涉图案。后续重建时，两次照明对重合区域的复透射函数必须给出一致结果。','I₁ · I₂'],
 ['Complete the first row','完成第一行',
 'At each position store one diffraction frame and its sample coordinates. A detector pixel labels a scattering direction. A scan coordinate labels where the probe met the object.',
 '每个位置保存一帧衍射图及其样品坐标。探测器像素标记散射方向，扫描坐标标记探针落在样品的什么地方。','7 × 1'],
 ['Scan back and forth','折返扫描',
 'Reverse horizontal direction after every seven positions. This 7 × 7 example generates 49 diffraction patterns from one synthetic object and a common probe.',
 '每扫完七个位置就反转水平移动方向。这个 7 × 7 的例子用同一个合成样品和同一束探针产生 49 幅衍射图。','7 × 7'],
 ['What the detector misses','探测器缺少的信息',
 'Intensity gives the squared magnitude of the Fourier field. A change of overall phase leaves every intensity unchanged. Overlapping measurements help recover relative phase.',
 '强度给出傅里叶场的模平方。改变整体相位不会改变任何一个强度值。利用重叠测量，可以恢复相对相位。','|Fψ|²'],
 ['Start from a blank object','从空白样品开始',
 'Set the estimated object to unit transmission and zero phase. At the central scan position the initial predicted exit wave is simply the known probe.',
 '先把待求样品设为透射振幅为 1、相位为 0 的空白。此时在扫描中心预测的出射波就是已知探针。','O₀ = 1'],
 ['Replace the modulus','替换傅里叶模长',
 'Fourier transform the estimated exit wave. Keep the estimated angle of each complex value and replace its length by the square root of the recorded intensity after normalization.',
 '把预测的出射波做傅里叶变换。保留每个复数的估计辐角，将长度替换为归一化后记录强度的平方根。','√I'],
 ['Return to the exit surface','回传到样品面',
 'An inverse transform brings the corrected field back to the sample. Compare it with the exit wave predicted for the same patch. Their complex difference determines the correction.',
 '逆傅里叶变换把修正后的波传回样品面。将它与同一位置的原出射波对比，二者的复数差决定接下来的修正。','F⁻¹'],
 ['Write a local correction','写回局部修正',
 'Weight the difference by the conjugate probe and normalize by its peak intensity. Add a fraction to the object estimate. Nearby measurements will update some of the same pixels.',
 '用探针的复共轭给差值加权，再按探针峰值强度归一化。将一部分修正写回样品估计。邻近测量还会更新其中的部分像素。','PIE · 0.84'],
 ['Repeat over all frames','遍历全部帧',
 'The known-probe ptychographic iterative engine cycles through all 49 frames in changing order. Each pass starts from the preceding object. The curve measures agreement with all diffraction amplitudes.',
 '已知探针的叠层成像迭代算法按变化的顺序遍历 49 帧。每轮沿用上一轮的样品估计。曲线反映它与全部衍射振幅的一致程度。','PIE · 14'],
 ['Recover transmission amplitude','恢复透射振幅',
 'The reconstructed spokes reduce the field amplitude. The weak phase step outside the spokes has nearly unit amplitude and is difficult to see here. Compare the recovered map with the synthetic input.',
 '重建出的辐条降低了透射振幅。辐条间的弱相位台阶振幅接近 1，在这里不易辨认。图中可以对照合成输入与重建结果。','|O|'],
 ['Read relative phase','读取相对相位',
 'Switch the same complex reconstruction to its argument. A phase shift becomes visible where the amplitude changed little. Only the display uses the mean complex signal in the clear 3 × 3 centre patch to set zero phase.',
 '将同一复数重建结果切换为辐角显示。振幅变化很小的地方显出了相位差。显示时用中央 3 × 3 透明区域的复振幅均值作为零相位参考，不参与迭代。','arg O'],
 ['Test the reconstruction','检验重建结果',
 'Compare the estimated object with the synthetic input. Residual differences survive finite sampling and 14 passes. The 5.73 nm grid spacing is a calculation step and does not establish experimental resolution.',
 '比较重建结果和合成输入。有限采样和 14 轮迭代之后仍有差异。5.73 nm 是计算网格间距，不能据此认定实验分辨率。','PIE · EH1']
];
export const nanoText=Object.fromEntries(nanoStages.map((id,j)=>[id,text[j]]));
export function nanoReading(id,s,l){
 const {i,f,u,x,frame:j}=s;
 const pos=[l('Axial position','轴向位置'),x.toFixed(2)+' m'],beam=[l('Photon energy','光子能量'),'10 keV'];
 const meter=[l('Center offset','水平错位'),(s.focus[2]*1000).toFixed(2)+' mm'];
 const scope=[l('KB optics','末级聚焦镜'),'EH1'];
 const frame=[l('Frame','帧序号'),(j+1)+' / 49'],step=[l('Scan step','扫描步长'),grid.step.toFixed(1)+' nm'];
 if(i===1||i===2)return [pos,['XBPM',String(i)],[l('Test imbalance','示例不平衡度'),(21*Math.sin(TAU*f)).toFixed(1)+'%']];
 if(i<8)return [pos,[l('Full angle','全接收角'),i===7?'50 × 40 µrad':'100 × 100 µrad'],[l('Power limit','功率上限'),i===7?'100 W':'500 W']];
 if(i===8)return [pos,[l('Fundamental','基频'),'2 keV'],[l('5th harmonic','第五谐波'),'10 keV']];
 if(i<=11)return [pos,[l('Grazing angle','掠入射角'),'2.7 mrad'],i===11?meter:[l('Radius','曲率半径'),i===9?'68.9 mm':'9.44 km']];
 if(i<=14)return [beam,['θᴮ',(NANO.theta*180/Math.PI).toFixed(2)+'°'],meter];
 if(i<=18)return [pos,beam,i===16?[l('Opening · demo','示意开口'),(70+2730*s.open).toFixed(0)+' µm']:[l('Secondary source','次级光源'),'51 m']];
 if(i<=21)return [pos,[l('Aperture','接收宽度'),i===19?'525 × 210 µm':i===20?'525 µm':'210 µm'],['NA','1.312 mrad']];
 if(i===22)return [beam,[l('Design spot','设计焦斑'),'47.2 nm'],[l('Depth of field','景深'),'72 µm']];
 if(i===23)return [scope,[l('Travel','水平行程'),'200 µm'],[l('Vertical travel','竖直行程'),'100 µm']];
 if(i<=26)return [beam,[l('Sampling','计算网格'),grid.dx.toFixed(2)+' nm'],frame];
 if(i<=30)return [pos,[l('Flight tube','飞行距离'),'7.1 m'],i===29?[l('Model grid','模拟网格'),'64 × 64']:[l('Pixel pitch','像素间距'),'75 µm']];
 if(i===35){
  const [a,b]=s.rotation.pair;
  return [[l('Common rotation','整体转角'),(360*s.u).toFixed(1)+'°'],[l('Orange pixel','橙色像元'),a.counts.toFixed(2)],[l('Violet pixel','紫色像元'),b.counts.toFixed(2)]];
 }
 if(i<=35)return [frame,step,[l('Expected sum','期望计数'),String(Math.round(simulation().counts[j]))]];
 if(i<=39)return [frame,[l('Probe','探针'),l('Known','已知')],[l('Update weight','更新权重'),'0.84']];
 const q=iterates(s.iteration)[s.iteration];
 return [[l('PIE pass','迭代轮次'),s.iteration+' / 14'],[l('RMS residual','相对均方根残差'),(q.error*100).toFixed(2)+'%'],[l('Sampling','计算网格'),grid.dx.toFixed(2)+' nm']];
}
