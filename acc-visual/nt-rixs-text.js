import {rixsStages,RIXS as G,events,scanData,gate} from './nt-rixs.js';
const topics=[
 ['Along the BL02U tangent','沿 BL02U 切线出光',
  'The electrons bend back into the ring. Follow a horizontally polarized soft X-ray band near the nickel L₃ edge. The green wave shows the electric field direction.',
  '电子随下游磁铁转回环内。沿切线追踪镍 L₃ 边附近的水平线偏振软 X 射线。绿色波形表示电场方向。','BL02U · 853 eV'],
 ['Trim the outer rays','前端限束',
  'The copper jaws intercept the outer cone. The central rays pass through the opening toward the first two focusing mirrors.',
  '铜制挡块截去外侧光线，中央部分穿过开口，进入两面聚焦镜。','FE'],
 ['Bring the vertical rays together','M0 竖直聚焦',
  'The sagittal curvature of M0 brings the top and bottom of the beam together at the vertical entrance slit, six metres downstream.',
  'M0 的矢状曲率使上、下两侧光线向中间会聚，在下游 6 米处形成竖直焦点。','M0 · 20 m'],
 ['Set the horizontal focus','M1 水平聚焦',
  'The second mirror bends along its length. Its curvature sets a separate horizontal waist, farther downstream than the vertical one.',
  '第二面镜子沿长度方向弯曲。镜面曲率控制水平束腰，位置比竖直束腰更靠下游。','M1 · 22 m'],
 ['A narrow source in height','竖直入口狭缝',
  'The orange envelope reaches its vertical minimum at S1V. This narrow image serves as the source for the grating monochromator.',
  '橙色包络在 S1V 处竖直收至最窄。这个狭窄的像成为下游光栅单色器的等效光源。','S1V · 26 m'],
 ['A separate horizontal waist','水平入口狭缝',
  'At S1H the horizontal width is smallest. A pair of mirrors close to the sample will form a much smaller image of this opening.',
  '在 S1H 位置，水平光斑收至最窄。靠近样品的双反射镜组将把这个开口缩小成像。','S1H · 31.1 m'],
 ['From the slits to the grating','从狭缝到光栅',
  'Past their separate waists the two envelopes expand. Follow the beam through the vacuum line to the plane mirror and diffraction grating.',
  '经过各自的束腰，两个方向的光束包络重新展开。光束沿真空管前往平面镜和衍射光栅。','FVLSPGM'],
 ['Turn the beam onto the grooves','平面镜引向光栅',
  'M2 sends the beam upward at grazing incidence. Its angle and the grating angle work together to select the central photon energy.',
  '光线从 M2 表面掠过，向上转向光栅。平面镜与光栅的角度配合，决定中心光子能量。','M2'],
 ['Diffract in the vertical plane','光栅沿竖直方向分光',
  'The BL-G900 grating works in second order. A slight change of line spacing along the surface focuses the dispersed rays onto the sample.',
  'BL-G900 使用二级衍射。沿表面逐渐变化的刻线间距把分开的各能量分量聚焦至样品。','900 mm⁻¹'],
 ['Different energies, different heights','不同能量到达不同高度',
  'Small angular differences grow over the 21.5 m flight to the sample. The colors distinguish nearby soft X-ray energies.',
  '光栅至样品有 21.5 米光程，微小的出射角差逐渐变为高度差。颜色标出彼此接近的软 X 射线能量。','Eᵢₙ'],
 ['Two grazing reflections','沃尔特镜两次掠反射',
  'The elliptical section of M3 starts refocusing the horizontal fan. The following hyperbolic section redirects it toward the same narrow line.',
  'M3 的椭圆段开始将水平方向的光线收拢，随后双曲段再次反射，使它们朝同一条细线会聚。','M3 · I'],
 ['A line only a micrometre wide','微米宽的线焦点',
  'M3 images S1H onto the sample. The horizontal focus is about a micrometre wide while the vertical spread retains the incoming energy information.',
  'M3 将 S1H 缩小成像到样品上。水平方向约一微米宽，竖直方向仍然保留入射能量信息。','M3 · II'],
 ['The sample at the focal plane','样品放在出口焦面',
  'The sample occupies the usual exit-slit position. Several incident energies illuminate a vertical stripe together and can be read separately.',
  '样品直接放在通常安装出口狭缝的位置。多个入射能量同时照亮一条竖线，随后仍可逐行读出。','76 m'],
 ['A nickel-bearing flake','镍化合物薄片',
  'In this simulated NiPS₃ sample, the stripe cuts across both flake and substrate. Follow the highlighted site above the center of the image.',
  '这里模拟 NiPS₃ 薄片和衬底，照明竖线同时穿过两者。接下来观察中心上方高亮的镍位点。','NiPS₃'],
 ['Create a core hole','形成内壳层空穴',
  'At the Ni L₃ resonance an absorbed photon promotes a 2p₃/₂ electron into an available 3d state. The red marker shows the vacancy.',
  '在镍 L₃ 共振附近，镍吸收光子，2p₃/₂ 电子跃迁到空的 3d 态。红色标记显示留下的空穴。','2p → 3d'],
 ['Leave an excitation behind','留下一个 d–d 激发',
  'Another electron fills the hole and a new photon leaves. Here the final 3d configuration retains 1.10 eV. An elastic event would return the full incident energy.',
  '另一电子填补空穴，发出新的光子。此例中最终 3d 组态保留 1.10 eV。若是弹性事件，出射光子能量将与入射相同。','3d → 2p'],
 ['Collect the scattered photon','接收散射光子',
  'The sample faces the beam at normal incidence. The analyzer accepts a small cone centered 150° from the incoming direction, on the way back toward M4.',
  '入射光垂直照射样品。谱仪接收与入射方向成 150° 的一小束回散光，送往 M4。','2θ = 150°'],
 ['Project the stripe through M4','M4 放大样品上的竖线',
  'The hyperbolic and elliptical parts of M4 make two grazing reflections. Together they image each source height onto its own row of the CCD.',
  'M4 的双曲段和椭圆段让光线两次掠反射，把样品的不同高度分别成像到 CCD 的不同行。','M4'],
 ['Keep track of height','保留高度坐标',
  'The vertical image is magnified by 43. Adjacent heights stay distinguishable while the scattered photons travel toward the second grating.',
  '竖直方向的像放大 43 倍。散射光子飞向第二块光栅时，仍能区分它们来自样品上的哪个高度。','43×'],
 ['Disperse the outgoing energies','沿水平方向分析出射能量',
  'A second variable-line-spacing grating disperses horizontally, perpendicular to the first grating. The modeled setup uses third-order diffraction.',
  '第二块变线距光栅沿水平方向分光，与入射分光方向正交。这里演示三级衍射配置。','Spec-G1000'],
 ['From energy to detector column','出射能量映射到探测列',
  'Photons emitted at one height now separate sideways. A tilted CCD follows the focal plane at the end of the 12 m optical path.',
  '从同一高度发出的光子横向分开。光程达到 12 米时，倾斜的 CCD 在焦面上接收它们。','Eₒᵤₜ'],
 ['Two coordinates for one photon','一个光子，两个坐标',
  'The column encodes outgoing energy and the row records sample height. The incident energy at that height comes from the upstream grating calibration.',
  '列坐标携带出射能量，行坐标记录样品高度。这个高度处的入射能量由上游光栅标定得到。','CCD'],
 ['Charge spreads across pixels','电荷分布在多个像元',
  'One absorbed X-ray deposits charge in neighboring pixels. Brighter cells receive a larger fraction of this simulated charge packet.',
  '一个被吸收的 X 射线光子在相邻像元形成电荷团。越亮的方格分到的模拟电荷越多。','16 μm'],
 ['Find the center of charge','求电荷质心',
  'A charge-weighted average locates the event between pixel centers. This cluster contributes one photon count to the image.',
  '按电荷量加权平均，可把事件定位到像元中心之间。这个电荷团只给图像贡献一次光子计数。','Σwᵢxᵢ / Σwᵢ'],
 ['Accumulate photon events','累积单光子事件',
  'Many arrivals form sloping bands. Even elastic scattering changes column with height because the illumination energy changes along the stripe.',
  '光子陆续落下形成倾斜条带。照明能量随高度变化，即使弹性散射也会落在不同列上。','2D RIXS'],
 ['Recover energy loss by row','逐行换算能量损失',
  'Follow the orange elastic event. Its CCD column stays fixed. Replacing the 853 eV centre energy with the incident energy at its row brings the apparent loss close to zero.',
  '观察橙色弹性事件。CCD 记录的列坐标不变。把统一采用的 853 eV 换成这一行对应的入射能量后，表观能损趋近于零。','ΔE'],
 ['Choose the inelastic window','选取非弹性能窗',
  'The highlighted interval counts photons that left energy in the 3d shell. Rejecting the elastic peak suppresses the substrate background.',
  '高亮区间选出在 3d 壳层留下能量的事件。避开弹性峰后，衬底背景减弱。','0.65–4.60 eV'],
 ['Scan one line at a time','逐列扫描薄片',
  'The sample translates across the fixed stripe. Each exposure captures a whole vertical line. Only a horizontal scan is needed to build the map.',
  '样品横向穿过固定的光斑。每次曝光同时采集整条竖线，只需水平扫描就能拼出二维图。','X'],
 ['Reconstruct an elastic map','重建弹性散射图',
  'Count events close to zero energy loss for every position. Both the flakes and the substrate scatter elastically, so their contrast is weak.',
  '在每个位置累计零能损附近的事件。薄片与衬底都产生弹性散射，图中反差较弱。','|ΔE| < 80 meV'],
 ['Isolate the nickel signal','突出镍的信号',
  'Switch to the d–d window in the same event list. The nickel-rich islands stand out. The sample shape, counts and intensity scale are synthetic.',
  '用同一批光子事件切换到 d–d 能窗，含镍的薄片区域变得清楚。样品形状、计数和强度标度均为合成示例。','Ni L₃']
];
export const rixsText=Object.fromEntries(rixsStages.map((id,i)=>[id,topics[i]]));
export function rixsReading(id,s,l){
 const {i,s:x,target:q}=s,ev=e=>e.toFixed(3)+' eV';
 const loc=[l('From source','距光源'),x.toFixed(2)+' m'],a=[l('From sample','距样品'),(x-76).toFixed(2)+' m'];
 const h=[l('Sample height','样品高度'),q.y+' µm'],hv=[l('Incident energy','入射能量'),ev(q.ein)],out=[l('Outgoing energy','出射能量'),ev(q.eout)];
 const loss=[l('Energy loss','能损'),ev(q.loss)];
 if(i<=1)return [loc,[l('Band center','中心能量'),'853 eV'],[l('Wavelength','波长'),'1.454 nm']];
 if(i<=6||i===10||i===11)return [loc,[l('Horizontal radius','水平半宽'),s.horizontal.toFixed(1)+' µm'],[l('Vertical radius','竖直半宽'),s.vertical.toFixed(1)+' µm']];
 if(i<=9)return [loc,[l('Central density','中心刻线密度'),'900 mm⁻¹'],[l('Order','衍射级次'),'2']];
 if(i<=14)return [hv,h,[l('Line width','线宽'),'≈ 1 µm']];
 if(i===15)return [hv,out,loss];
 if(i===16)return [a,[l('Incidence','入射角'),'90°'],[l('Scattering','散射角'),'150°']];
 if(i<=18)return [a,h,[l('Image offset','像面偏移'),(-43*q.y/1e3).toFixed(3)+' mm']];
 if(i===19)return [a,[l('Central density','中心刻线密度'),'1000 mm⁻¹'],[l('Order','衍射级次'),'3']];
 if(i<=21)return [a,out,[l('Column','列坐标'),q.col.toFixed(2)]];
 if(i<=23)return [[l('Pixel pitch','像元间距'),'16 µm'],[l('Column','列坐标'),G.center[0].toFixed(2)],[l('Row','行坐标'),G.center[1].toFixed(2)]];
 if(i===24)return [[l('Photon hits','光子计数'),s.written+' / '+events.length],[l('Columns','列数'),'1608'],[l('Rows','行数'),'1650']];
 if(i===25){
  const p=s.probe,ei=G.energy+(p.ein-G.energy)*s.correct;
  return [[l('CCD row','CCD 行号'),p.row.toFixed(2)],[l('Input used','采用的入射能量'),ev(ei)],[l('Apparent loss','表观能损'),((ei-p.eout)*1000).toFixed(1)+' meV']];
 }
 if(i===26)return [[l('Lower edge','下限'),'0.65 eV'],[l('Upper edge','上限'),(.65+3.95*s.cut).toFixed(2)+' eV'],[l('Selected hits','窗内计数'),String(events.filter(q=>gate(q.loss,1)&&q.loss<=.65+3.95*s.cut).length)]];
 const c=scanData[s.scan];
 if(i===27||i===28)return [[l('Position','横坐标'),c.x+' µm'],[l('Stripe','竖线序号'),(s.scan+1)+' / '+G.nx],[l('Hits in stripe','本列计数'),String(c.events.length)]];
 return [[l('Position bins','空间分箱'),G.nx+' × '+G.ny],[l('Step','扫描步长'),G.step+' µm'],[l('Energy window','能窗'),s.mode<.5?'±0.08 eV':'0.65–4.60 eV']];
}
