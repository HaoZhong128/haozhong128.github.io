import {SI as G,rays,endStages} from './siam-end.js';
const rows=[
 ["A fan from a bending magnet","从弯转磁铁取光","The 1.2 GeV electron beam changes direction in a dipole. Radiation leaves along a range of tangents. BL2.2 accepts a small horizontal fan.","1.2 GeV 电子束在二极磁铁中改变方向，辐射沿一系列切线发出。BL2.2 接收其中很小的一束水平光扇。","BL2.2"],
 ["Intercept excess power","截住多余的辐射功率","The absorber intercepts the outer part of the radiation fan. The transmitted region continues through its opening.","吸热器截住光扇外侧的辐射，保留的部分从中央通道继续向前。","ABS"],
 ["Define the accepted angles","限定接收角","A fixed mask selects the angular range. The coloured guide rays show the narrower subset that reaches the active detector in this Ti K-edge geometry.","固定光阑限定接收角。彩色光线标出钛 K 边配置下能够到达探测器有效区的更窄角域。","Mask"],
 ["Keep two vacuum levels","维持两级真空","A narrow tube restricts gas flow. Pumping along it protects the ring vacuum while keeping an open X-ray path to the monochromator.","细管限制气体流动。沿途抽气既能保护储存环真空，也能让 X 射线沿开放通道到达单色器。","Δp"],
 ["Pass the shutter","通过光闸","The shutter is open in this view. Its solid blocks stay clear of the accepted X-rays.","当前光闸处于开启状态，两侧实体挡块让出有效光束的通道。","BS"],
 ["Protect the crystal","减轻弯晶热负荷","A retractable, water-cooled beryllium foil removes much of the incoming power. The commissioning test found only about 5% loss of photon flux near 5 keV.","可移入的水冷铍箔吸收大部分入射热功率。调试测量中，5 keV 附近的光子通量仅损失约 5%。","25 µm Be"],
 ["Monitor the beam position","监测光束位置","Signals from opposite sides respond differently when the beam shifts. Their balance indicates whether the beam is centred.","光束偏移时，两侧信号会发生不同变化。比较两侧的信号便可判断光束是否居中。","BPM"],
 ["Choose the illuminated width","选择照明宽度","The first pair of movable slits sets the accepted width and height. A wider fan illuminates a longer part of the crystal.","第一组活动狭缝控制接收的宽度和高度。光扇越宽，弯晶被照亮的部分越长。","Slit 1"],
 ["Trim the fan near the crystal","在弯晶前修整光扇","The second slit removes rays outside the selected fan. This short beamline brings white radiation straight to the crystal without a focusing mirror.","第二组狭缝去除角域以外的光线。这条短光束线把白光直接引到晶体，途中没有聚焦镜。","Slit 2"],
 ["Bend a thin silicon wafer","弯曲薄硅晶片","The bender curves a 1 mm thick Si(111) wafer. Its three-axis mount sets the orientation for the desired absorption edge.","弯晶机构将 1 mm 厚的 Si(111) 晶片弯曲，三轴测角台按所需吸收边调整晶体方向。","EDM"],
 ["A different angle at each point","各处的入射角不同","Both the incident ray and the local crystal plane change direction across the wafer. Each point therefore diffracts a different narrow energy band.","沿晶片移动时，入射光方向和局部晶面方向都在变化。各处满足布拉格条件的窄能带因此不同。","Si (111)"],
 ["Follow one energy through the fan","沿光扇追踪不同能量","The marker follows different rays for inspection. In the experiment all these energies travel at once, without stepping the crystal through an energy scan.","标记逐条追踪不同光线，便于观察。实验中各能量同时传播，晶体无须逐点转动扫描。","E(θ)"],
 ["Bring the fan to one focus","让光扇汇聚到同一点","The source and the sample are the two foci of the model ellipse. Rays from different points on the crystal meet at the same sample position.","模型中光源和样品位于椭圆的两个焦点。晶体各处衍射出的光线在同一个样品位置相交。","p + q"],
 ["Align the sample arm","对准样品臂","The sample and the linear detector share a rotating arm. For this Ti measurement the sample sits about 68.5 cm from the crystal.","样品和线阵探测器安装在同一旋转臂上。测量钛时，样品距离晶体约 68.5 cm。","2θ"],
 ["Open the heating cell","剖开原位加热池","Six cartridge heaters surround a small hole in the steel body. Two mica windows separate the sample atmosphere from the optical path.","不锈钢池体的小孔周围布置六根加热棒。两片云母窗隔开样品气氛与外部光路。","6 heaters"],
 ["Centre a TiO₂ pellet","对准二氧化钛压片","The 4 mm pellet spans the opening. A typical 1 × 2 mm X-ray spot probes its centre, with all energies sampling the same region.","直径 4 mm 的压片覆盖通光孔。典型的 1 × 2 mm 光斑照射中央，使各能量探测相同区域。","TiO₂"],
 ["Heat the same sample","原位升温","The published experiment heated the pellet at 2 K per minute. The animation compresses this slow ramp and pauses at the temperature points used for spectra.","原实验按每分钟 2 K 的速度加热压片。动画压缩了这一缓慢过程，并显示记录光谱的温度点。","2 K/min"],
 ["Inspect local disorder","观察局部无序","In the low-temperature material the environments around titanium differ. The model exaggerates variations in the Ti–O distances and angles.","低温样品中的钛原子并不都处在相同的局部环境。模型放大了钛氧键长和键角的差异。","TiO₆"],
 ["Anatase features emerge","锐钛矿特征出现","From 623 to 673 K the absorption spectrum acquires features of anatase. The moving octahedra illustrate increasing local order, without prescribing an atomic mechanism.","从 623 K 升至 673 K 时，吸收谱逐渐显出锐钛矿特征。八面体变化示意局部有序度增加，具体的原子迁移机制仍需其他证据。","Anatase"],
 ["A titanium K-shell transition","钛 K 壳层跃迁","The photon excites a Ti 1s electron. Violet marks the excited state and a gold ring marks the vacancy. Nearby oxygen atoms influence which states are available.","X 射线激发钛的 1s 电子。紫色标记代表激发态，金色圆圈标出留下的空穴。周围氧原子会影响可占据的空态。","Ti K"],
 ["Compare transmission","观察透射变化","Different photon energies are absorbed by different amounts. Their transmitted intensities carry a record of the electronic structure.","不同能量的光子被吸收的比例不同。透射强度随能量的变化记录了电子结构信息。","I / I₀"],
 ["Let the colours separate","让不同能量重新分开","After crossing the focus the rays diverge again. Each position on the detector now receives a different part of the spectrum.","穿过焦点后，光线重新发散。此时探测器的不同位置分别接收光谱的不同部分。","Dispersion"],
 ["Convert X-rays into light","将 X 射线转换为光信号","A scintillator in front of the sensor produces visible light. Brighter regions correspond to larger transmitted X-ray signals.","传感器前的闪烁体把 X 射线转成可见光。透射 X 射线信号较强的区域会更亮。","Scintillator"],
 ["Store charge in each pixel","各像素积累电荷","Light generates charge in the silicon photodiodes. Each diode integrates over the exposure and stores its signal in the junction capacitance.","光在硅光电二极管中产生电荷。各二极管在曝光期间积分，把信号储存在结电容中。","NMOS"],
 ["Read the complete spectrum","读出整条光谱","The detector integrates all 1,024 channels simultaneously and reads them out sequentially. A geometric calibration converts each channel number to energy.","探测器同时对 1,024 个通道积分，再按顺序读出。通过几何标定把各个通道编号换算成能量。","1024"],
 ["Measure a blank","记录空白参考","The blue bars record a matched blank. Sweep back across the array to see how source intensity and each pixel’s sensitivity shape the reference.","蓝柱记录匹配的空白参考。回看整排通道，光源强度与像素灵敏度都会改变每个通道的基准。","I₀"],
 ["From intensities to absorption","从强度求吸收","Compare teal sample bars with the blue blank at the same pixel. Remove the dark offset D from each signal, then take the negative log of the ratio. Gold traces the absorption below the array.","在同一像素比较青色样品柱和蓝色空白线。两者分别扣除暗场 D，再对透射比取负对数。探测器下方的金线记录反演的吸收谱。","−ln T"],
 ["Trade speed for precision","比较速度与精度","Compare 25 ms, 200 ms and an average of ten 200 ms readouts. More counts reduce the fluctuations that obscure small features.","比较 25 ms、200 ms 和十次 200 ms 读数的平均结果。积累更多计数后，掩盖细小结构的起伏会减弱。","10 × 200 ms"],
 ["Separate the pre-edge peaks","分辨吸收边前峰","Look between 4965 and 4975 eV. Three weak peaks depend on available Ti 3d states and the local symmetry of the TiO₆ units.","观察 4965 至 4975 eV。三个弱峰与钛 3d 空态和 TiO₆ 单元的局部对称性有关。","A₁ – A₃"],
 ["Compare the main edge","比较主吸收边","The main-edge peaks have different relative heights in anatase and rutile. The rutile-like central feature stays weak in this example.","锐钛矿和金红石主边峰的相对高度不同。本例中，金红石较突出的中央峰始终较弱。","C₁ – C₃"],
 ["Fit three reference shapes","拟合三种参考谱形","Fit the spectrum with non-negative weights for disordered material, anatase and rutile. Requiring the weights to sum to one makes the model easier to interpret.","用无序态、锐钛矿和金红石三种参考谱拟合。权重均为非负且总和为一，便于比较它们在模型中的贡献。","Σw = 1"],
 ["Trace the heating series","串联升温光谱","The simulated anatase weight rises between 623 and 673 K. Its exact interpolation is illustrative. The paper identified this transition interval from spectral features.","模拟中的锐钛矿权重在 623 至 673 K 之间上升。精确曲线是示意插值，论文依据光谱特征判断转变温区。","T ↑"],
 ["Cool the pellet","冷却压片","Cooling retains the anatase features. The structure does not return to the original disordered state along this temperature path.","冷却过程中，锐钛矿的光谱特征得以保留。沿这条温度路径降温，材料没有回到起初的无序态。","T ↓"],
 ["Compare the two room-temperature states","比较两次室温状态","At the same temperature, the initial and cooled spectra differ. The heating history has changed the local structure. The fitted weights here describe synthetic spectra.","同为室温，初始光谱与冷却后的光谱明显不同。热历史改变了局部结构。页面上的拟合权重来自合成光谱。","TiO₂"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));
export function endReading(stage,s,l){
 const {i,temp,channel,data,result,ms,n}=s;
 const x=[l('Model path','模型光程'),s.s.toFixed(2)+' m'],energy=[l('Energy','光子能量'),data.E.toFixed(1)+' eV'];
 const spot=[l('Spot H × V','光斑水平 × 竖直'),'1 × 2 mm'],T=[l('Temperature','温度'),temp+' K'];
 const pix=[l('Channel','通道'),String(channel+1)],time=[l('Integration','单次积分'),ms+' ms'];
 const percent=w=>(w*100).toFixed(1)+'%';
 if(i<=4)return [x,[l('Electron energy','电子束能量'),'1.2 GeV'],[l('Source','光源'),l('Dipole','二极磁铁')]];
 if(i===5)return [x,[l('Foil','铍箔厚度'),'25 µm'],[l('Power absorbed','吸收功率比例'),'≈ 60%']];
 if(i<=8)return [x,[l('Source to crystal','源至弯晶'),'9.7 m'],spot];
 if(i<=12)return [energy,[l('Local angle','局部布拉格角'),(rays[channel].angle*180/Math.PI).toFixed(3)+'°'],[l('Centre radius','中心曲率半径'),G.radius.toFixed(2)+' m']];
 if(i<=15)return [spot,[l('Crystal to focus','晶体至焦点'),'685 mm'],[l('Arm angle','旋臂角度'),'46.64°']];
 if(i<=18)return [T,[l('Heating rate','升温速率'),'2 K/min'],[l('Heaters','加热棒数量'),'6']];
 if(i<=20)return [T,energy,[l('Transmission','透射率'),percent(Math.exp(-data.absorbance))]];
 if(i<=24)return [pix,energy,[l('Pitch','像元间距'),'25 µm']];
 if(i===25)return [pix,['I₀',String(data.I0)],['D',data.dark.toFixed(1)]];
 if(i===26)return [pix,['T = (I−D)/(I₀−D)',s.ratio.toFixed(3)],['μt = −ln T',data.absorbance.toFixed(3)]];
 if(i===27)return [time,[l('Readouts','平均次数'),String(n)],['RMS',result.rms.toFixed(4)]];
 if(i<=29)return [T,energy,['μt',data.absorbance.toFixed(4)]];
 return [T,[l('Anatase fit','锐钛矿权重'),percent(result.weights[1])],[l('Rutile fit','金红石权重'),percent(result.weights[2])]];
}
