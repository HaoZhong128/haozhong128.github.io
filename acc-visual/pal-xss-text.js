import {XSS as G,xssStages,delays,diffraction,retrieve,dcm} from './pal-xss.js';
const rows=[
 ["A self-seeded probe","自种子探针脉冲","From the final HX1 undulator, follow the 9 keV pulse into the experimental hall. The XSS instrument and the downstream NCI instrument share this line.","从 HX1 最后一段波荡器出发，跟随 9 keV 脉冲进入实验区。这次使用前方的 XSS 实验站，下游 NCI 与它共用光路。","HX1"],
 ["Locate the beam","定位光束","A retractable YAG screen converts X-rays to visible light for alignment. The screen withdraws before the next pulse continues.","对光时插入 YAG 屏，把 X 射线转成可见光。屏幕退出后，下一发脉冲继续前进。","YAG"],
 ["Read the beam position","读取光斑位置","A thin foil backscatters a small signal to four photodiodes. The difference between opposing diodes indicates beam motion.","薄箔把少量光反向散射到四个光电二极管。比较相对两侧的信号，便能判断光斑偏向。","QBPM-1"],
 ["Pass the parked mirrors","从退避的反射镜旁通过","The pink-beam setting uses a pair of mirrors. For this narrow-band measurement, M1, M2 and M3 stay clear of the beam.","宽带模式使用一对反射镜。本次实验需要窄能带，M1、M2 和 M3 都退出光路，光束直接到达双晶。","OH"],
 ["Select with Si(111)","用硅晶体选能","A family of silicon planes diffracts the chosen wavelength upwards. The Bragg angle depends on the spacing of those planes.","硅晶面把满足布拉格条件的波长向上衍射。选定能量时，所需角度由晶面间距决定。","Si(111)"],
 ["Separate the exit axis","抬高出射光轴","The second crystal restores the original direction 30 mm higher. This shift separates the useful beam from radiation traveling straight ahead.","第二块晶体把传播方向调回水平，光轴比原来高 30 mm。沿直线前进的背景辐射与有用光束因此分开。","30 mm"],
 ["Keep the seeded peak","保留自种子窄峰","The 1.22 eV window passes most of the 0.50 eV seed peak and rejects the broad SASE background.","双晶的 1.22 eV 通带保留大部分宽约 0.50 eV 的自种子峰，抑制较宽的 SASE 背景。","ΔE"],
 ["Measure each incident pulse","逐发记录入射强度","The sum of four diode signals estimates pulse intensity. Dividing a diffraction signal by its matching incident signal reduces the effect of pulse variations.","四路信号之和可估计入射强度。将每发衍射信号除以同发的入射信号，能减小脉冲强弱波动的影响。","I₀"],
 ["Focus with beryllium","铍透镜聚焦","A selected stack of concave beryllium lenses brings the beam to a focus 8.1 m downstream. The lens profiles and count are illustrative.","选定一组铍凹透镜，在下游 8.1 m 处聚焦。透镜数量和轮廓为示意。","Be CRL"],
 ["Check the focused beam","核对焦斑","A final monitor follows the converging beam. At the sample, the focused spot and its coherent area both cover a single nanocrystal.","最后一组监视器测量正在会聚的光束。到达样品时，焦斑与横向相干范围都足以覆盖一颗纳米晶体。","QBPM-3"],
 ["Center the crystal","把晶体移到轴心","The camera above the sample and three piezo stages align a single crystal with the X-rays at the center of rotation.","上方显微相机配合三轴压电台，把一颗晶体移到 X 射线与衍射仪转动中心的交点。","FXS"],
 ["Set the reflection","选定衍射方向","The four-circle diffractometer orients the sample and points the detector along the (020) reflection. The pump–probe sequence keeps these angles fixed.","四圆衍射仪调整样品取向，让探测器对准 (020) 反射。接下来的时间扫描中，角度保持固定。","θ · 2θ"],
 ["Match the two spots","让两个光斑重合","Center the wider ultraviolet spot on the smaller X-ray spot. The probe then sees a nearly uniformly excited region.","把较大的紫外光斑移到较小的 X 射线光斑中心。探针照到的部分便处于近似均匀的激发中。","UV + X"],
 ["Set the optical delay","设置相对延迟","Change the optical path to let the pump arrive first. A delay of 30 ps corresponds to about 9 mm of light travel.","调节光程，让泵浦光先到达。30 ps 延迟相当于光在真空中传播约 9 mm。","Δt"],
 ["Excite a zeolite grain","激发沸石晶体","A 266 nm laser pulse reaches a zeolite crystal roughly 500 nm across. Its lattice begins to deform. The motion is magnified.","266 nm 激光照到一颗约 500 nm 的沸石晶体上，晶格开始形变。画面放大了位移。","266 nm"],
 ["Watch the lattice contract","观察晶格收缩","The colored blocks represent groups of lattice planes. Watch opposite sides approach in this synthetic early response. The cyan guides stay fixed.","彩色小块代表多层晶面。观察两侧如何向中间靠近，青色参考线保持不动。这里模拟的是早期收缩。","30 ps"],
 ["Probe the changed lattice","用短脉冲探测形变","An ultrashort hard X-ray pulse arrives after the pump. It probes the lattice before the structure can change appreciably during exposure.","硬 X 射线短脉冲在泵浦光之后到达。在这次极短的曝光中，晶体结构几乎不变。","9 keV"],
 ["Interfere near Bragg","布拉格方向附近的干涉","Light scattered from different parts of the same crystal interferes. A small displacement changes the relative phase and shifts the diffraction pattern.","来自同一晶体不同部位的散射光相互干涉。微小位移会改变相对相位，使衍射图样移动。","CXD"],
 ["Follow the diffracted beam","跟随衍射光","The direct beam ends at a stop. The selected reflection travels along an evacuated arm to reduce scattering by air.","直射光由挡光器截住。选定的衍射光沿抽真空的飞行管前进，减少空气散射。","1.3 m"],
 ["Collect charge","收集像元电荷","Each absorbed X-ray releases charge in silicon. Follow the central 13 × 9 pixels of the synthetic 30 ps exposure as JUNGFRAU integrates their signals.","硅传感器每吸收一颗 X 射线光子，就会产生电荷。跟随这一发延时 30 ps 的合成曝光，观察 JUNGFRAU 中央 13 × 9 个像元积累电荷。","JUNGFRAU"],
 ["Resolve the fringes","分辨干涉条纹","Several pixels span each fringe. This sampling preserves information about the finite crystal shape in the central detector crop.","每个条纹跨越多个像元。探测器中央的局部图像因此保留了晶体有限尺寸的信息。","75 µm"],
 ["Establish a reference","建立参考峰","Now compare with a separate, zero-delay reference exposure. Follow the yellow centroid relative to the white reference.","现在切换到另一次独立采集的零延迟参考曝光。观察黄色质心相对白色基准线的位置。","0 ps"],
 ["A shift to higher q","峰移向较大 q","After 30 ps the peak moves upward. A smaller plane spacing increases the scattering vector.","延迟 30 ps 时，衍射峰向上移动。晶面间距减小，散射矢量随之增大。","30 ps"],
 ["Reverse the shift","峰位反向移动","At 80 ps the peak crosses to the other side of the reference. The synthetic crystal has expanded.","延迟 80 ps 时，峰位移到参考线另一侧。合成晶体此时已经膨胀。","80 ps"],
 ["Approach equilibrium","逐渐弛豫","At 130 ps the peak is closer to its initial position. The model retains a small residual strain.","延迟 130 ps 时，峰回到初始位置附近。模型中仍保留少量残余应变。","130 ps"],
 ["Measure the shift","量化峰位偏移","Use the intensity-weighted centroid around the peak. The fractional change in lattice spacing is approximately the negative fractional change in q.","在峰附近按强度加权求质心。晶面间距的相对变化近似等于散射矢量相对变化的相反数。","−Δq/q"],
 ["Intensity lacks phase","强度中缺少相位","Return to 30 ps. The square root of the measured intensity supplies the magnitude of each complex Fourier component. Its phase is still unknown.","回到 30 ps 的图像。探测强度的平方根给出傅里叶分量的模，相位仍然未知。","√I"],
 ["Constrain the crystal outline","限定晶体轮廓","The overlay now shows the assumed crystal outline in real space. Set the reconstructed field outside it to zero.","叠图切换为实空间里假定的晶体轮廓。把轮廓之外的重建场设为零。","S"],
 ["Recover phase iteratively","迭代恢复相位","Alternate between the measured Fourier magnitudes and the real-space outline. The amplitude map changes as the mismatch falls.","交替施加衍射振幅约束和实空间轮廓约束。随误差减小，重建的振幅分布逐渐稳定。","ER"],
 ["Read the phase map","读出相位图","The recovered complex field has a phase at every site inside the support. One common phase offset is arbitrary.","恢复的复场在轮廓内每个位置都有相位。整体相位可以相差同一个常数。","φ"],
 ["Map projected motion","换算投影位移","Divide the phase by the Bragg vector magnitude with the chosen sign convention. One reflection gives only the displacement component along that vector.","按本演示的符号约定，将相位除以布拉格矢量的模并取负号。一次反射只能给出沿该矢量的位移分量。","u∥"],
 ["Differentiate displacement","由位移求局部应变","Neighboring points moving by the same amount do not change their separation. A displacement gradient reveals where the crystal changes shape.","相邻点若移动相同距离，间距保持不变。比较相邻位置的位移差，就能看出局部应变。","ε∥"],
 ["Compare all four delays","对照四个延时","Read left to right, top to bottom. These projections use one synthetic model and a shared color scale. A full 3D reconstruction would require an angular scan.","从左到右、从上到下，四幅位移投影使用同一合成模型与色标。若要重建三维结构，还需要扫描角度。","0 → 130 ps"]
];
export const xssText=Object.fromEntries(xssStages.map((id,j)=>[id,rows[j]]));
export function xssReading(id,s,l){
 const {i,f,t,pass,frame}=s,A=[l('From HX1 exit','距 HX1 出口'),s.s.toFixed(2)+' m'];
 const e=[l('Photon energy','光子能量'),'9.0 keV'],w=[l('Wavelength','波长'),G.lambda.toFixed(4)+' nm'];
 const p=[l('Pixel pitch','像元间距'),'75 µm'],delay=[l('Delay','延迟'),s.delay.toFixed(1)+' ps'];
 const count=[l('Iteration','迭代轮次'),pass+' / 36'],angle=[l('Model angle 2θ','示意角 2θ'),(G.theta*360/Math.PI).toFixed(2)+'°'];
 if(i<2||i===3)return [A,e,w];
 if(i===2||i===7)return [A,[l('Diodes','二极管数'),'4'],[l('Offset ratio','位置差比'),(.18*Math.sin(t*2*Math.PI)).toFixed(3)]];
 if(i===4||i===5)return [e,[l('Bragg angle','布拉格角'),(G.bragg*180/Math.PI).toFixed(2)+'°'],[l('Elevation','竖直抬升'),(s.point[1]*1e3).toFixed(2)+' mm']];
 if(i===6)return [[l('Seed FWHM','自种子峰宽'),'0.50 eV'],[l('DCM FWHM','双晶通带'),'1.22 eV'],[l('Relative transmission','相对透过率'),(dcm(s.photonShift)*100).toFixed(1)+'%']];
 if(i===8)return [A,[l('Lens material','透镜材料'),'Be'],[l('Working distance','工作距离'),'8.1 m']];
 if(i===9||i===10)return [A,['σ H',s.lensWidth.toFixed(2)+' µm'],['σ V',s.lensHeight.toFixed(2)+' µm']];
 if(i===11)return [angle,[l('Reflection','晶面指数'),'(020)'],[l('Detector arm','探测臂长'),'1.3 m']];
 if(i===12||i===13)return [delay,[l('Path difference','光程差'),(s.delay*.299792458).toFixed(2)+' mm'],[l('Pump','泵浦光'),'266 nm']];
 if(i===14||i===15)return [delay,[l('Pump fluence','泵浦能量面密度'),'2 mJ/cm²'],[l('Crystal width','晶体宽度'),'≈ 500 nm']];
 if(i===16||i===17)return [delay,e,[l('Probe duration','探针时长'),'≈ 30 fs']];
 if(i===18)return [angle,[l('From sample','距样品'),(s.s-G.C).toFixed(3)+' m'],p];
 if(i===19)return [delay,[l('Central crop','中央裁切'),'13 × 9'],[l('Integrated','积分进度'),(100*s.exposure).toFixed(1)+'%']];
 if(i<21)return [[l('Detector','探测器'),'0.5 M'],[l('Pixel array','像素阵列'),'1024 × 512'],p];
 const r=diffraction(frame),strain=[l('Mean strain','平均应变'),(r.strain*1e3).toFixed(3)+' ‰'];
 if(i<=25)return [delay,[l('Peak shift','质心偏移'),(Math.abs(r.center)<1e-6?0:r.center).toFixed(2)+' px'],strain];
 if(i<28)return [delay,[l('Crop','采样窗口'),'64 × 64'],[l('Grid spacing','实空间网格'),G.dx.toFixed(2)+' nm']];
 if(i===28)return [count,[l('Modulus error','振幅误差'),(retrieve(frame)[pass].error*100).toFixed(3)+'%'],delay];
 if(i===29||i===30)return [delay,[l('Model |G|','示意 |G|'),G.G+' nm⁻¹'],[l('Per radian','每弧度位移'),(1/G.G).toFixed(3)+' nm']];
 return [delay,strain,[l('Projection','投影方向'),'(020)']];
}
