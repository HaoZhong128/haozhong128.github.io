import {BLOCH as G,blochStages,events,fermiMap,coords,orbitRadius,passband,spectrum} from './maxiv-bloch.js';
import {rad} from './maxiv-time.js';
const text=[
 ['The beam leaves straight 10','光从第 10 长直段引出',
 'The stored electrons turn back into the ring. The extreme ultraviolet light continues straight along Bloch. The oscillating green line shows the horizontal electric field of a 21 eV component.',
 '储存电子在下游弯回环内。极紫外光沿 Bloch 光束线直行。绿色波形示意其中 21 eV 分量的水平电场。','LS10 · 21 eV'],
 ['Limit the heat load','截去外围光线',
 'A front-end aperture accepts the central part of the expanding cone. Outlying rays strike the cooled edges. The selected light still contains a range of photon energies.',
 '前端光阑接收发散光锥的中心部分，外围光线打在带冷却的边缘上。通过的光仍包含一段连续的光子能量。','VUV'],
 ['Two curvatures on M1','M1 的两种曲率',
 'At 14 m the beam grazes a toroidal mirror. Two different curvatures let one surface bend horizontal and vertical rays by different amounts. The mirror absorbs much of the heat load.',
 '光束在距光源 14 m 处掠过环面镜。镜面沿两个方向的曲率不同，水平方向和竖直方向的光线因此分别受控。M1 也承受了主要热负荷。','M1 · 14 m'],
 ['Collimate in the dispersion plane','把竖直方向准直',
 'After M1 the vertical envelope stays nearly parallel. The horizontal rays already aim toward the exit slit. This prepares a collimated beam for the grating in its vertical dispersion plane.',
 '离开 M1 后，竖直边缘光线基本平行，水平光线已经朝出射狭缝会聚。光栅在竖直面内分光，需要这一方向的入射光先准直。','H / V'],
 ['Raise the optical axis','M2 抬高光轴',
 'The monochromator uses a plane mirror followed by a grating. M2 tips the beam up to the grating. Their angles are linked so that the selected ray exits parallel to the input, 42 mm higher.',
 '单色器内先是平面镜，随后是光栅。M2 使光束向上到达光栅。两者角度相互配合，让选中的光线与入射方向平行，光轴高度增加 42 mm。','M2 · 42 mm'],
 ['Resolve the grooves','看清光栅刻线',
 'The standard plane grating has 800 grooves per millimetre. At 21 eV the wavelength is about 59 nm. Light from adjacent grooves reinforces a particular direction when the path difference is one wavelength.',
 '标准平面光栅每毫米有 800 条刻线。21 eV 光子的波长约 59 nm。相邻刻线发出的光在某一方向上光程相差一个波长时，该方向的一级衍射光相互增强。','800 mm⁻¹ · cff 2.25'],
 ['Separate nearby wavelengths','相邻波长沿不同方向出射',
 'The central 21 eV ray travels horizontally. Slightly different photon energies leave at different vertical angles. Their colours and separation are exaggerated to show the dispersion.',
 '选中的 21 eV 光线沿水平方向传播，能量略有不同的光线以不同竖直角度出射。颜色和间距经示意放大，方便观察色散。','m = 1'],
 ['Select branch A at M3','M3 选通 A 支线',
 'The carriage moves M3b out and brings M3a onto the optical axis. The cylindrical mirror focuses the dispersed rays vertically toward the A exit slit. Only one mirror intercepts this beam.',
 '镜架横移，M3b 移出，M3a 进入光轴。圆柱镜在竖直方向上把各能量光线聚向 A 支线的出射狭缝。同一时刻只有一块镜面截获光束。','M3a · A'],
 ['Focus each colour at a different height','不同能量落在不同高度',
 'Over the next 10.2 m the coloured rays separate by height. M1 brings the horizontal envelope to its waist at the slit while M3a finishes the vertical focus.',
 '光束继续行进 10.2 m，不同颜色的光在高度上逐渐分开。M1 让水平包络在狭缝处形成束腰，M3a 完成竖直聚焦。','M3a → slit'],
 ['Pass a narrow energy interval','狭缝选出窄能段',
 'Only rays within the opening pass. At 21 eV MAX IV reports about 1 meV photon resolution with an 800 line/mm grating and a 20 µm slit. Source size and optical errors also broaden the response.',
 '只有落在开口内的光线能够通过。MAX IV 在 21 eV、800 线/mm 光栅和 20 µm 狭缝条件下测得的光子能量分辨约为 1 meV。有限光源尺寸和光学误差也会造成展宽。','20 µm · 1 meV'],
 ['Keep higher orders in check','抑制高次光',
 'Light at integer multiples of the selected energy can share the same diffraction angle in higher orders. The slit unit includes gas and thin-film filters to reduce this background. The filter rack is shown retracted.',
 '能量为目标值整数倍的高能光可经更高衍射级次沿同一方向出射。狭缝组件内的气体和薄膜滤片可降低这类本底。画面中滤片架处于退出位置。','21 / 42 / 63 eV'],
 ['Try a wider slit image','换用较大的狭缝开口',
 'For a separate imaging example, open the slit to 100 × 200 µm. Its shape sets the geometric image at the sample. The earlier 1 meV figure applies to the narrower 20 µm test.',
 '接着单独演示成像，把狭缝调至 100 × 200 µm。开口形状决定样品上的几何像。前述 1 meV 数据对应 20 µm 的窄缝测试。','100 × 200 µm'],
 ['Expand toward M4a','从狭缝向 M4a 展开',
 'After the slit the accepted bundle spreads again. The slit acts as an object for the final ellipsoidal mirror ten metres downstream.',
 '经过狭缝后，被接收的光束重新展开。对下游 10 m 处的椭球镜而言，狭缝就是需要重新成像的物体。','10 m'],
 ['Demagnify by ten','把狭缝缩小十倍',
 'M4a redirects the beam toward the A chamber and focuses both planes. A 10 m object distance and 1 m image distance give a linear magnification of about one tenth.',
 'M4a 把光束转向 A 站真空室，并同时聚焦两个方向。物距为 10 m，像距为 1 m，得到约十分之一的线性放大率。','M4a · 10 ∶ 1'],
 ['Inspect the footprint','观察微米光斑',
 'The wider aperture gives a geometric image of about 10 × 20 µm in a plane perpendicular to the ray. Oblique incidence stretches the footprint on the sample. Mirror quality limits the smallest achievable spot.',
 '较大开口在垂直光轴的平面上形成约 10 × 20 µm 的几何像。斜入射会把光斑沿样品表面拉长，镜面质量限制了最小光斑。','10 × 20 µm'],
 ['Align a clean crystal surface','对准洁净晶体表面',
 'The six-axis holder positions a clean surface at the lens focus. Two magnetic shields reduce deflections of slow photoelectrons. Here the surface normal points along the analyzer axis.',
 '六轴样品台让洁净表面对准电子透镜焦点。两层磁屏蔽减小杂散磁场对低能光电子的偏折。本例让表面法线指向分析器轴线。','Bloch A · UHV'],
 ['An electron leaves the sample','样品释放光电子',
 'One 21 eV photon liberates an electron 0.35 eV below the Fermi level. Using a common 4.34 eV work function gives 16.31 eV kinetic energy. This electron comes from the crystal in the chamber.',
 '一个 21 eV 光子释放出原来位于费米能级下方 0.35 eV 的电子。两端功函数按 4.34 eV 匹配，得到动能 16.31 eV。这颗电子来自真空室中的晶体。','hν = Eₖ + Φ + Eᵦ'],
 ['Distinguish emission angles','分辨不同的发射角',
 'Electrons of the same energy leave in a fan of directions. The highlighted trajectory starts 8° from the surface normal. The lens entrance is 34 mm from the sample.',
 '相同动能的电子可以沿不同方向飞出。高亮轨迹的初始方向与表面法线夹角为 8°。从样品到电子透镜入口的工作距离为 34 mm。','θ = 8°'],
 ['Preserve the angle along the slit','用狭缝长边保留角度',
 'Electrostatic lenses bring different emission angles to different positions along the analyzer slit. The height will provide one coordinate on the detector.',
 '静电透镜把发射方向不同的电子带到分析器狭缝长边的不同位置。狭缝上的高度会成为探测器的一个坐标。','DA30-L'],
 ['Retard to the pass energy','减速到通能',
 'The lens removes 6.31 eV from the central electron. It enters the hemispheres at a pass energy of 10 eV. Nearby energies retain their small differences.',
 '透镜让中心电子减少 6.31 eV 动能，以 10 eV 通能进入半球。其他电子也发生相应的能量变化，彼此之间的微小差异保留下来。','Eₚ = 10 eV'],
 ['Cross a straight entrance slit','通过分析器入口直缝',
 'The long direction carries the angular information. The narrow 0.2 mm opening limits uncertainty in the starting radius. This slit selects photoelectrons inside the analyzer.',
 '狭缝长边保留角度信息，0.2 mm 的窄边限制起始半径的不确定度。这道狭缝位于分析器内，接收的是光电子。','DA30-L · 0.2 mm'],
 ['Curve through the electric field','在同心半球间弯转',
 'The two hemispheres create an inward force on electrons. At 10 eV the central trajectory follows a semicircle of 200 mm radius. Faster and slower electrons start to separate.',
 '两层同心半球电极之间的电场让电子受到指向球心的力。10 eV 中心轨迹沿半径 200 mm 的半圆前进。速度不同的电子逐渐分离。','R₀ = 200 mm'],
 ['Separate energies at the exit','在出口处分开不同动能',
 'The faster trajectory reaches a larger radius after half a turn. The slower one arrives inside the reference orbit. Their emission angles are equal, so their detector heights agree.',
 '转过半圈后，较快的电子到达较大半径，较慢的电子落在参考轨迹内侧。由于这三条轨迹的发射角相同，探测器上的高度相同。','180°'],
 ['Detect one photoelectron','记录一个光电子',
 'After the field termination mesh the selected electron reaches the microchannel plate. Secondary electrons multiply the signal and a phosphor converts it into a localized flash.',
 '被选中的电子穿过终止电场的网栅，到达微通道板。次级电子使信号倍增，再由荧光屏将其转换为一个局域亮点。','MCP'],
 ['Read the flash with the CCD','相机读取荧光',
 'A camera behind the screen records the spot. One sensor coordinate resolves kinetic energy. The other retains the angle along the entrance slit. The screen and camera are opened here to show the optical path.',
 '荧光屏背面的相机记录亮点。传感器的一个方向分辨动能，另一个方向保留入口狭缝上的角度信息。这里剖开屏和相机以显示光路。','CCD · 1392 × 1040'],
 ['Accumulate the raw spectrum','累积角度与动能图',
 'Many photoelectrons trace a curved band. In fixed mode the 10 eV pass energy spans a 0.79 eV window. The 1392 × 1040 CCD image uses a model calibration. Pixel centres set the measured angle and energy.',
 '许多光电子逐渐勾出弯曲的能带。固定模式下，10 eV 通能对应 0.79 eV 的能窗。1392 × 1040 CCD 使用模拟标定。像元中心决定测得的角度与能量。','2,200 · θ / Eₖ'],
 ['Set the Fermi level to zero','把费米能级设为零',
 'An electron from the Fermi level would arrive with 16.66 eV. Subtract each measured kinetic energy from this reference. The selected event lies 0.35 eV below the Fermi level.',
 '来自费米能级的电子对应动能 16.66 eV。用该参考值减去每个事件的动能，得到束缚能。选中的落点位于费米能级下方 0.35 eV。','Eᵦ = hν − Φ − Eₖ'],
 ['Convert angle into momentum','把发射角换算为动量',
 'Scan both sides of the normal at 16.31 eV. Opposite angles give opposite momenta. At 8° the in-plane wave number is about 0.288 Å⁻¹.',
 '在 16.31 eV 固定动能下扫过法线两侧。相反的发射角对应相反的面内动量。在 8° 处，平行波矢约为 0.288 Å⁻¹。','k∥ = √(2mEₖ) sin θ / ℏ'],
 ['Trace the occupied band','沿占据态追踪色散',
 'Convert every hit from angle and kinetic energy to wave vector and binding energy. A bright ridge follows the model band. The occupied part ends where the band crosses the Fermi level.',
 '把每个落点的角度和动能换算为波矢与束缚能。亮带沿着示例色散延伸，已占据部分在穿过费米能级的位置终止。','Eᵦ(k∥)'],
 ['Steer into the next angular cut','用电偏转选取相邻切面',
 'Deflector voltages admit a different polar direction without moving the sample. The slit still resolves the other direction. Each new setting supplies another angle–energy image.',
 '改变偏转电极电压，样品保持不动，分析器接收另一个极角方向。狭缝仍分辨与之垂直的方向。每次设置都会记录一张新的角度与能量图。','DA · ±11°'],
 ['Combine slices near the Fermi level','拼合费米能级附近的切片',
 'The two orange lines on the detector select the first 35 meV below the Fermi level at each polar setting. The arcs approach a circular contour in this model. The finite deflection range leaves two portions unsampled.',
 '每次改变极角，都只保留探测面两条橙线之间、费米能级下方 35 meV 内的事件。在这个模型中，弧线接近圆形轮廓。受偏转角范围限制，有两段区域没有取样。','k₁ / k₂ · 35 meV']
];
export const blochText=Object.fromEntries(blochStages.map((id,i)=>[id,text[i]]));
const ev=x=>x.toFixed(2)+' eV',mm=x=>x.toFixed(2)+' mm',K=x=>x.toFixed(3)+' Å⁻¹';
export function blochReading(id,s,l){
 const {i,s:x,target:q}=s;
 const station=[l('From qEPU','距波荡器中心'),x.toFixed(3)+' m'],hv=[l('Photon','光子能量'),'21 eV'];
 const kin=[l('Initial kinetic energy','初始动能'),ev(q.kinetic)],binding=[l('Binding energy','束缚能'),ev(q.binding)];
 const peak=[l('Pass energy','通能'),'10 eV'],theta=[l('Emission angle','发射角'),s.theta.toFixed(1)+'°'];
 if(i===0)return [station,hv,[l('Wavelength','波长'),G.lambda.toFixed(2)+' nm']];
 if(i<=3||i===8||i===12||i===13)return [station,[l('Horizontal half-width','水平半宽'),mm(s.horizontal*1000)],[l('Vertical half-width','竖直半宽'),mm(s.vertical*1000)]];
 if(i===4)return [station,[l('Axis rise','光轴抬升'),mm(s.offAxis)],['cff','2.25']];
 if(i===5)return [hv,[l('Pitch','刻线间距'),'1.25 µm'],[l('Grazing incidence','掠射角'),(G.gi/rad).toFixed(2)+'°']];
 if(i===6)return [station,[l('Exit grazing angle','出射掠角'),(G.go/rad).toFixed(2)+'°'],[l('Spectral rays','示例谱线'),String(spectrum.length)]];
 if(i===7)return [station,[l('Mirror selected','选通镜面'),s.m3Select===1?'M3a':s.m3Select===0?'M3b':'…'],[l('To slit','距狭缝'),(G.slit-x).toFixed(2)+' m']];
 if(i===9)return [[l('Slit setting','狭缝开口'),'20 µm'],[l('Accepted sample rays','通过的示例谱线'),spectrum.filter(E=>passband(E,20)).length+' / '+spectrum.length],[l('Reported resolution','公布分辨率'),'≈ 1 meV']];
 if(i===10)return [station,hv,[l('Second order','二级重叠'),'42 eV']];
 if(i===11)return [[l('Slit width','水平开口'),'100 µm'],[l('Slit height','竖直开口'),Math.round(s.vgap)+' µm'],[l('Geometric image','几何像'),'10 × '+(s.vgap*.1).toFixed(1)+' µm']];
 if(i===14||i===15)return [station,[l('Object distance','物距'),'10 m'],[l('Image distance','像距'),'1 m']];
 if(i===16)return [hv,[l('Work function','功函数'),'4.34 eV'],kin];
 if(i===17||i===18)return [kin,theta,[l('Working distance','工作距离'),'34 mm']];
 if(i===19||i===20)return [kin,[l('Lens exit target','透镜出口目标'),'10 eV'],[l('Current energy','当前动能'),ev(s.passE)]];
 if(i===21||i===22)return [peak,[l('Bend angle','弯转角'),(180*s.phi).toFixed(1)+'°'],[l('Radius','轨道半径'),mm(1000*orbitRadius(q,Math.PI*s.phi))]];
 if(i===23||i===24)return [kin,theta,[l('Detector','探测器'),i===23?'MCP':'CCD']];
 if(i===25)return [[l('Synthetic hits','合成计数'),s.written+' / '+events.length],peak,[l('Window','能窗'),'0.79 eV']];
 if(i===26)return [kin,[l('Fermi reference','费米参考值'),ev(G.photon-G.work)],binding];
 if(i<=28)return [theta,binding,['k∥',K(coords(q.kinetic,s.theta).k)]];
 return [[l('Polar setting','偏转极角'),s.polar+'°'],[l('Cut','切面'),(s.scan+1)+' / '+fermiMap.length],[l('Energy slice','能量切片'),'0–35 meV']];
}
