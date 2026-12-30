import {PL as G,endStages,measure,hit,scatter} from './pls-end.js';
const rows=[
 ["An undulator beam for 9A","9A 的波荡器光束","The 3 GeV electrons pass through a 1.8 m in-vacuum undulator with a 20 mm period. Its intense X-rays enter the ultra-small-angle scattering beamline.","3 GeV 电子经过长度 1.8 m、周期 20 mm 的真空内波荡器。高亮度 X 射线进入极小角散射光束线。","IVU20B"],
 ["Choose the central fan","截取光束中央","The white-beam slit admits only a narrow part of the radiation cone. The red rays terminate at the blades.","白光狭缝只允许辐射锥中心附近的光通过，红色光线在叶片处被截住。","White slit"],
 ["Cross the vacuum boundary","穿过真空分界","The gate valve is open. Hard X-rays cross a thin beryllium window separating sections of the beamline.","闸阀保持开启。硬 X 射线穿过薄铍窗，铍窗让光束线的两段真空环境彼此隔开。","Be"],
 ["Select 11.08 keV","选取 11.08 keV","A Si(111) crystal selects a narrow band by Bragg diffraction. Liquid nitrogen cooling reduces heat distortion. The Si(311) option is parked beside the beam.","第一块 Si(111) 晶体通过布拉格衍射选出窄能带。液氮冷却减轻热变形，备用的 Si(311) 晶体位于光路旁。","Si (111)"],
 ["A parallel exit","平行出射","The second crystal diffracts the selected beam back parallel to the incoming direction. A single wavelength scale links each spot on the detector to a scattering vector.","第二块晶体使选出的光束与入射方向平行。确定波长后，就能将探测器上的位置换算成散射矢量。","DCM"],
 ["Focus the vertical fan","垂直方向聚焦","The first member of the Kirkpatrick–Baez mirror pair bends the rays in the vertical plane. The beam is still wide horizontally.","Kirkpatrick–Baez 镜对的第一块镜在竖直平面内聚焦。此时光束在水平方向仍然较宽。","VFM"],
 ["Turn through the second plane","水平方向聚焦","The second mirror focuses the other axis. Keeping the direct beam narrow helps separate weak nearby scattering from its bright centre.","第二块镜聚焦另一方向。将直通光束收窄，便于从明亮中心附近分辨微弱散射。","HFM"],
 ["Open a path downstream","打开下游通道","With the photon stopper retracted the monochromatic beam continues to the attenuator. The model shows the open configuration.","光挡退出光路后，单色光继续传播至衰减器。此处显示光路畅通时的状态。","Stopper"],
 ["Protect the detector","控制探测器入射强度","Attenuator blades reduce the intensity for alignment. A short exposure later helps choose the acquisition setting.","用衰减片降低对准时的光强。随后通过短时间试曝光选择测量条件。","Attenuator"],
 ["Reject stray scattering","拦截杂散光","A guard aperture just upstream of the sample intercepts off-axis rays. This matters when the desired signal is only a small angle away from the direct beam.","样品上游的防散射狭缝拦截偏轴光线。待测信号离直通光束很近，因此需要压低这一背景。","Guard slit"],
 ["Mount a thin film","装载薄膜","The six-axis stage positions a coated wafer in the X-ray path. Here we show the height and pitch adjustments in a partly automated alignment.","六轴台把镀膜基片送到光路中。这里展示半自动对准中的高度和俯仰角调整。","6 axes"],
 ["Find the beam centre","确定束流中心","Raise the sample through the beam. When its edge blocks half the signal, the surface passes through the centre of the beam.","提升样品，使其边缘扫过光束。透射信号降至一半时，样品表面经过束流中心。","Height 1"],
 ["Set angular zero","标定角度零点","Rock the wafer about the beam centre. The throughput is largest when neither edge tilts into the beam.","围绕束流中心轻微摆动基片。当前后边缘都不额外遮挡光束时，透射信号最大。","θ = 0"],
 ["Refine the height","精调样品高度","Changing the tilt can move the beam relative to the surface. Repeat the half-intensity scan over a smaller height range.","调角可能改变光束与样品表面的相对位置。在更小的高度范围内再次寻找半强度点。","Height 2"],
 ["Enter at a grazing angle","设定掠入射角","Tilt the aligned wafer by 0.12° in this example. The specular reflection now separates from the direct beam by twice that angle.","示例中将对准好的基片倾斜 0.12°。此时镜面反射光与直通光束的夹角为入射角的两倍。","αᵢ"],
 ["Stretch the footprint","拉长照射足迹","A 60 µm tall beam illuminates nearly 29 mm of surface at this angle. A shorter sample would intercept only part of the beam.","在这一入射角下，60 µm 高的光束沿样品表面延伸近 29 mm。如果样品更短，就只能截取部分光束。","h / sin αᵢ"],
 ["Resolve the lamellae","进入层状薄膜","Zoom into an illustrative block-copolymer film. Equal-width A and B domains alternate perpendicular to the surface, with their interfaces parallel to the beam direction.","进入示例嵌段共聚物薄膜。等宽的 A、B 微区交替排列，界面竖直并沿着入射方向延伸。","A / B"],
 ["Compare adjacent periods","比较相邻周期的相位","Scattered waves from neighbouring repeats differ in phase by qᵧd. Each gold tip follows one period in the complex plane. Misaligned arrows weaken the outgoing violet rays.","相邻周期的散射波相位相差 qᵧd。每个金色箭头端点对应一个周期在复平面中的相位。朝向分散时，紫色出射线变弱。","qᵧd"],
 ["Add in phase","同相叠加","At qᵧd = 2π the waves scattered by equivalent points add in phase. The first-order peak becomes bright.","当 qᵧd 等于 2π 时，各周期内相同位置发出的散射波同相叠加，形成明亮的一级峰。","n = 1"],
 ["Why order two vanishes","二级峰为什么消失","Within each period the two halves have opposite contrast relative to their mean. At second order the green and red contributions point opposite ways. Their sum vanishes.","一个周期内，两个等宽微区相对于平均电子密度的反差符号相反。二级衍射时传播相位相同，带符号的绿色和红色箭头反向，合成振幅为零。","n = 2"],
 ["Higher odd orders","更高的奇数级峰","Odd orders survive. Their intensities fall with order for an ideal square-wave density profile. Finite thickness spreads scattering vertically.","奇数级峰仍然存在。理想方波密度分布下，级次越高峰强越弱。薄膜厚度有限，散射沿竖直方向展开。","±1 · ±3 · ±5"],
 ["Trace outgoing rays","追踪出射方向","For the chosen slice, each order leaves at a distinct horizontal angle. The displayed rays spread apart as they travel downstream.","在选取的横向切片上，各级衍射沿不同水平方向出射。光线传播得越远，横向分离越明显。","αf"],
 ["Use a long camera length","拉开样品与探测器","The sample and detector are 4.5 m apart. A few milliradians of deflection now produce a measurable separation of several millimetres.","样品与探测器相距 4.5 m。只有几毫弧度的偏转，在探测面上也会变成数毫米的距离。","4.5 m"],
 ["Shield the bright beams","遮挡强光","A narrow stop masks the direct and specular beams in this model. The off-axis diffraction orders pass beside it.","模型中的窄挡片遮住直通光和镜面反射光，偏离中轴的衍射峰从两侧通过。","Beam stop"],
 ["Collect a two-dimensional pattern","记录二维散射图","The SX165 detector records the scattered intensity. The horizontal separation encodes the spacing of repeating domains in the film.","SX165 探测器记录散射强度。左右亮纹的间距包含薄膜横向重复结构的周期信息。","SX165"],
 ["Read the pixel grid","读取像素网格","At the first positive order each displayed cell corresponds to one binned detector pixel. Its calibrated pitch converts column numbers to distance.","放大正一级峰，每格对应一个合并后的探测器像素。标定的像素间距把列号换成实际距离。","79.016 µm"],
 ["Choose an exposure","选择曝光时间","Use the dark-subtracted peak of a short preview to estimate the exposure needed for a target count. The simulation keeps the brightest pixels below saturation.","利用试曝光中扣除暗场的峰值估算达到目标计数所需的曝光时间。模拟中最亮的像素仍低于饱和上限。","Preview"],
 ["Correct the detector response","校正像素响应","Subtract the dark offset and divide by the gain of each pixel. The synthetic background becomes weaker while the vertical scattering remains.","逐像素减去暗场偏置，再除以各自的增益。合成的探测器背景减弱，竖直方向的散射亮纹仍然存在。","Dark · gain"],
 ["Cut across the streaks","横切散射条纹","Average 13 rows around a model Yoneda enhancement band. This horizontal cut retains the lateral peak positions while reducing pixel fluctuations.","围绕模型中的 Yoneda 增强带平均 13 行像素。这条水平切线保留横向峰位，同时减小逐像素起伏。","13 rows"],
 ["Convert position to qᵧ","将位置换算成 qᵧ","For each pixel take the transverse component of the outgoing unit vector and multiply it by 2π/λ. The incident beam has zero lateral component.","取每个像素对应的出射单位矢量横向分量，再乘以 2π/λ。入射方向的横向分量为零。","nm⁻¹"],
 ["Locate six peaks","定位六个峰","Find local maxima, reject weak sidelobes and refine the centres by intensity weighting. The equal-domain model assigns the odd orders ±1, ±3 and ±5.","先找局部极大值，剔除弱旁瓣，再按强度加权精修峰心。等宽微区模型给出 ±1、±3、±5 的奇数级索引。","±n"],
 ["Recover the repeat distance","反演结构周期","Fit qᵧ against signed order through the origin. The slope is 2π/d. Treating adjacent bright peaks as consecutive integer orders would give the wrong spacing.","让 qᵧ 随带符号级次作过原点的直线拟合，斜率为 2π/d。若把相邻亮峰误认为连续整数级，就会算错周期。","2π / slope"],
 ["Check the reconstruction","核对反演结果","The known input pitch is 41.7 nm. Compare it with the value recovered from synthetic detector counts. Real films can have unequal widths and disordered domains.","输入的薄膜周期为 41.7 nm。将它与合成探测器计数反演出的结果对照。真实薄膜可能存在宽度不等及排列无序的微区。","≈ 42 nm"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));
export function endReading(stage,s,l){
 const {i,tilt,height,fraction,phase,order,scanX,scanQ,exposure}=s;
 const m=measure(),e=[l('Photon energy','光子能量'),'11.08 keV'],w=[l('Wavelength','波长'),G.lambda.toFixed(5)+' nm'];
 const x=[l('Model path','模型光程'),s.s.toFixed(2)+' m'],angle=r=>(r*180/Math.PI).toFixed(3)+'°';
 const a=[l('Tilt','倾角'),angle(tilt)],d=[l('Camera length','样品至探测面'),'4.5 m'];
 const p=[l('Input pitch','输入周期'),'41.7 nm'],px=[l('Pixel pitch','像素间距'),'79.016 µm'];
 const n=[l('Order','级次'),String(order)],q=v=>v.toFixed(4)+' nm⁻¹';
 if(i<3)return [x,[l('Electrons','电子束'),'3 GeV'],[l('Period','波荡器周期'),'20 mm']];
 if(i<=4)return [e,w,[l('Bragg angle','布拉格角'),angle(G.bragg)]];
 if(i<=9)return [x,e,[l('At CCD · H × V','探测面水平 × 竖直'),'300 × 30 µm']];
 if(i<=13)return [a,[l('Height','高度'),(height*1e6).toFixed(1)+' µm'],[l('Transmission','透射比例'),(fraction*100).toFixed(1)+'%']];
 if(i<=15)return [a,[l('Beam height','光束高度'),'60 µm'],[l('Footprint','照射长度'),tilt>.00001?(G.vertical*1e3/Math.sin(tilt)).toFixed(2)+' mm':l('Parallel','平行入射')]];
 if(i<=20)return [p,[l('Periods','模型周期数'),'18'],['qᵧd',((phase/Math.PI)).toFixed(2)+'π']];
 if(i<=23)return [d,[l('First order','一级横向距离'),(hit(scatter(1)).x*1e3).toFixed(2)+' mm'],[l('Specular height','镜面反射高度'),(G.spec*1e3).toFixed(2)+' mm']];
 if(i<=25)return [d,px,[l('Binned array','合并后阵列'),'2048 × 2048']];
 if(i===27)return [[l('Dark offset','暗场偏置'),'159–185'],[l('Gain','增益'),'0.908–1.092'],[l('Correction','校正进度'),(100*s.t).toFixed(0)+'%']];
 if(i<=27)return [[l('Test exposure','试曝光'),'20 ms'],[l('Preview maximum','试曝峰值'),String(m.peak)],[l('Exposure','曝光时间'),(1e3*exposure).toFixed(1)+' ms']];
 if(i<=29)return [[l('Strip height','切片行数'),'13 px'],['x',(scanX*1e3).toFixed(2)+' mm'],['qᵧ',q(scanQ)]];
 if(i===30)return [n,['qᵧ',q(m.peaks.find(p=>p.n===order).q)],['qᵧ / n',q(m.peaks.find(p=>p.n===order).q/order)]];
 return [i===31?[l('Peaks used','参与拟合峰数'),String(s.peaks.length)]:p,[l('Fitted slope','拟合斜率'),q(s.slope)],[l('Recovered','反演周期'),s.result.toFixed(3)+' nm']];
}
