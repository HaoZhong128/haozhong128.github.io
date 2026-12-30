import {CXI as G,cxiPort,rayWidth,fitSpacing,residual,fitPair} from './lcls-cxi.js';
import {rad} from './lcls-time.js';
export const cxiText={
 cxiFee:['Hard X-rays enter the front end','硬 X 射线进入前端',
  'The electrons have already turned down into the dump. The 8 keV photons continue through vacuum. Four jaws at the entrance to the front-end enclosure trim the edges of the beam.',
  '电子已向下偏转进入收集器，8 keV 光子沿切线继续在真空中前进。前端入口的四片狭缝挡板限制束流边缘，中央部分继续向下游传播。','FEE · 8 keV'],
 cxiGas:['Measure the pulse with nitrogen','用氮气监测脉冲',
  'A small fraction of the beam excites dilute nitrogen. Two light collectors look across the gas cell and measure the fluorescence. A calibration relates this signal to the energy carried by the whole pulse.',
  '稀薄氮气吸收少量 X 射线后产生荧光。两侧的光电探测器从横向收集这些光。经过标定，荧光信号可以换算成整个脉冲携带的能量。','N₂ · FEE'],
 cxiH1:['The first grazing reflection','第一块偏移镜掠入射反射',
  'At M1H the X-ray beam skims a polished surface. An incidence angle of 2.1 mrad from the surface turns the central ray through twice that angle. The straight grey guide continues along the incoming axis.',
  'X 射线在 M1H 镜面上掠过。入射光与镜面夹角取 2.1 mrad，反射后光线方向改变两倍的角度。灰色参考线沿来光方向延伸，方便比较。','M1H · 2.1 mrad'],
 cxiH2:['Restore the original direction','第二块镜面恢复来光方向',
  'M2H reverses the angular change made by M1H. The outgoing beam is parallel to the original ray but laterally displaced. The two reflections separate the delivered beam from radiation continuing straight ahead.',
  'M2H 抵消第一块镜面产生的偏转。出射光与原来的光轴平行，同时保留横向偏移。这样能把送往实验站的光束与径直向前传播的辐射分开。','M1H → M2H'],
 cxiXPP:['Two orders at the near hall','近厅光栅的两级衍射光',
  'In the Run 27 sharing scheme, the transmission grating sends a first order to a Si(111) crystal for XPP. The zero order goes straight towards the far hall. This example follows the latter.',
  'Run 27 的共用光束方案采用透射光栅。一级光送往 XPP 的 Si(111) 晶体选能，零级光沿主线直通远厅。接下来跟随零级光继续前进。','XPP · 0 / +1'],
 cxiTunnel:['Through the X-ray transport tunnel','穿过 X 射线输运隧道',
  'Inside the XRT the pulse travels through a long vacuum pipe. Even a few microradians of divergence change the beam width over hundreds of metres. This width sets the footprint on the next optics.',
  '脉冲沿 XRT 隧道中的长真空管传播。即使发散角只有几微弧度，经过几百米后，光束宽度的变化也能影响下游镜面的受光范围。','XRT · 2 µrad'],
 cxiHutches:['One route to Hutch 5','选择通往五号实验厅的光路',
  'The far hall has several experimental branches. XCS, MFX and MEC can receive photons through other optical arrangements. Here the pulse stays on the direct path to CXI in Hutch 5.',
  '远厅有多条独立实验支线。XCS、MFX 和 MEC 可由其他光学配置供光。本例中，脉冲沿直通光路进入五号实验厅的 CXI 站。','CXI · 5'],
 cxiAttenuate:['Set the intensity with silicon','用硅片调整脉冲强度',
  'Ten independently movable foils make up the attenuator. In this example 20 and 80 µm of silicon are in the path. Their transmissions multiply, reducing the pulse intensity while keeping its central photon energy at 8 keV.',
  '这组衰减器有十片可分别插入的硅片。示例选用 20 和 80 微米两片。两片的透射率相乘，使脉冲强度降低，中心光子能量保持在 8 keV。','20 + 80 µm Si'],
 cxiPick:['Choose which pulses to pass','选择通过的脉冲',
  'For a 60 Hz hard-X-ray sequence, a mechanical shutter can pass every other pulse at 30 Hz. The optional beryllium lenses farther along are parked for the KB1 focusing example.',
  '硬线以 60 Hz 收到脉冲时，机械快门可以隔一发放行一发，得到 30 Hz 的序列。本例由 KB1 聚焦，下游可选的铍透镜组移出光路。','60 → 30 Hz'],
 cxiGuards:['Trim stray light before focusing','聚焦前限制杂散光',
  'Near the experiment, two pairs of guard jaws define a clean opening. They intercept off-axis light before it can contribute background at the detector. The central beam continues to the KB mirrors.',
  '实验区附近的两对防散射狭缝限定通光窗口，拦下可能给探测器带来背景的离轴光。光束中央部分继续前往 KB 聚焦镜组。','CXI · KB1'],
 cxiKB1:['Focus in the first plane','第一面 KB 镜压缩一个方向',
  'The first elliptical mirror redirects rays in one transverse plane towards a common focus. The orthogonal width still grows. The two focusing axes in this model are rolled by 45° relative to the laboratory axes.',
  '第一块椭圆镜让一个横向平面内的光线向共同焦点会聚。与之正交的方向仍在展开。模型采用两条聚焦轴相对实验室坐标旋转 45° 的布置。','KB1a · 3.35 mrad'],
 cxiKB2:['Bring both planes to one focus','两块镜面共用一个焦点',
  'The second mirror focuses in the perpendicular plane. Its working distance is shorter because it sits closer to the sample. The two projected waists must coincide at the interaction point.',
  '第二块镜面负责与第一块垂直的方向。它离样品更近，所需的工作距离也更短。两束投影的最窄处需要在同一个相互作用点重合。','KB1b · 8.5 m'],
 cxiWaist:['A micrometre-scale waist','微米级束腰',
  'At the sample the ideal 8 keV focus is about 1.3 µm wide at half maximum in both directions. Outside the waist the beam opens again. Optical errors and the incoming wavefront change the real spot.',
  '在样品位置，8 keV 光束两个方向的理想半高全宽都约为 1.3 微米。离开束腰后光束重新展开。实际焦斑还受镜面误差和入射波前影响。','1.3 × 1.3 µm²'],
 cxiInject:['Deliver a fresh particle pair','把一对新颗粒送入焦点',
  'An aerodynamic lens stack guides particles across the beam in vacuum. Follow an example pair of identical 8 nm radius spheres, separated by 50 nm in the plane perpendicular to the X-rays.',
  '空气动力学透镜组将颗粒送入真空中的光束。示例采用两个半径均为 8 nm 的球体，球心连线位于与光束垂直的平面上，初始中心距为 50 nm。','R = 8 nm · d = 50 nm'],
 cxiExpose:['The pulse reaches the pair','飞秒脉冲照亮双球',
  'The leading edge illuminates both spheres almost simultaneously. The model follows a Gaussian pulse with a 40 fs full width at half maximum. One photon has 8 keV of energy. A pulse contains many photons.',
  '脉冲前沿几乎同时照亮两个球体。这里采用半高全宽为 40 飞秒的高斯脉冲。8 keV 是单个光子的能量，一个脉冲中含有许多这样的光子。','8 keV · 40 fs'],
 cxiScatter:['Two coherent amplitudes add','两个球的散射振幅相加',
  'Each sphere scatters the incoming wave. In a chosen direction their path difference sets the relative phase. Matching phases give a bright fringe, while a half-cycle difference gives a dark one.',
  '两个球都会散射入射波。沿某个观察方向，两路光程差决定它们的相位差。同相时出现亮纹，错开半个周期时相互抵消，形成暗纹。','I ∝ |A₁ + A₂|²'],
 cxiDamage:['Diffraction before destruction','在结构破坏前形成衍射',
  'The pulse deposits energy and ionizes the particles. Scattered photons already carry information about their earlier arrangement while the material expands. A later exposure needs fresh particles.',
  '脉冲把能量沉积到颗粒中并引起电离。物质随后膨胀时，先前散出的光子已携带原有排列的信息离开。下一次曝光需要新的颗粒。','CXI · SC1'],
 cxiFlight:['From scattering angle to radius','从散射角到探测器半径',
  'The direct beam goes through the central opening. Deflected photons reach different positions on the surrounding sensor. For a small angle θ, a sample-to-detector distance L gives radius r ≈ Lθ.',
  '直通光通过中心孔，偏离光轴的光子落在周围传感器的不同位置。样品到探测器的距离为 L 时，小角度 θ 对应的落点半径近似为 Lθ。','L = 500 mm'],
 cxiSensor:['A frame on eight sensor modules','八个探测模块记录一帧',
  'Jungfrau 4M uses eight silicon modules around a central opening. Each active pixel integrates charge from absorbed photons. The opening and seams have no data. Dark pixels within an active module can still be real measurements.',
  'Jungfrau 4M 由围绕中心孔的八个硅模块构成。有效像素积分吸收光子产生的电荷。孔和模块缝内没有数据，感光区域内的暗像素则可能是实际测得的弱信号。','4M · 75 µm'],
 cxiFringes:['Rings and stripes carry different information','圆环和条纹各自说明什么',
  'The spherical shape produces a radial envelope. Interference between the two centres adds parallel stripes. At 50 nm separation, neighbouring bright fringes are about 1.55 mm apart on this detector.',
  '球形决定径向起伏的包络，两球间的干涉在其上叠加平行条纹。两球中心距取 50 nm 时，探测器上相邻亮纹约相隔 1.55 mm。','Δr ≈ λL / d'],
 cxiRotate:['Rotate the next pair','改变下一对颗粒的朝向',
  'Compare fresh pairs with the same separation and different orientations. The fringe normal follows the line joining the two centres. The spherical envelope stays fixed. Reversing the pair leaves the intensity unchanged.',
  '用中心距相同、朝向不同的新颗粒对作比较。条纹法线跟随球心连线旋转，球形包络保持不变。球心连线反向 180° 后，强度图样相同。','18° → 68°'],
 cxiSpacing:['Larger separation, closer fringes','中心距增大，条纹变密',
  'Keep the radius, photon energy and detector distance fixed across examples. Increasing the separation from 50 to 72 nm makes the phase change faster with angle. More fringes fit into the same area.',
  '各示例的半径、光子能量和探测距离保持不变。中心距从 50 增至 72 nm 后，相位随角度变化得更快，同一片区域能容纳更多条纹。','50 → 72 nm'],
 cxiFit:['Estimate the spacing from valid pixels','用有效像素估计中心距',
  'Violet points sample the active detector area. Fit a two-sphere model for direction and spacing. The orange cut follows the inferred normal. Reversing the pair by 180° gives the same intensity.',
  '紫点标出探测器上的有效采样位置。固定球半径，同时拟合朝向和间距。橙色剖线沿拟合的条纹法线方向。把双球转过 180° 会得到相同强度。','CXI · Δr → d']
};
const metres=x=>x.toFixed(2)+' m';
const pct=x=>(100*x).toFixed(1)+'%';
const um=x=>(x*1e6).toFixed(2)+' µm';
export function cxiReading(id,s,l){
 const {i,x,d,phi,t,fs}=s,travel=[l('From HXR exit','距波荡器出口'),metres(x)];
 const colour=[l('Photon energy','光子能量'),'8 keV'],wl=[l('Wavelength','波长'),G.lambda.toFixed(4)+' nm'];
 const step=[l('Fringe period','条纹周期'),s.width.toFixed(3)+' mm'];
 const spacing=[l('Separation','中心距'),d.toFixed(1)+' nm'],angle=[l('Normal angle','条纹法线角度'),(phi/rad).toFixed(1)+'°'];
 const width=[[l('Width in U','U 向宽度'),um(s.width0)],[l('Width in V','V 向宽度'),um(s.width1)]];
 if(!i)return [travel,colour,wl];
 if(i===1)return [travel,[l('Example pulse','示例脉冲能量'),'1.0 mJ'],[l('Photons','光子数'),'7.8 × 10¹¹']];
 if(i===2||i===3)return [travel,[l('Grazing angle','掠入射角'),'2.1 mrad'],[l('Horizontal offset','水平偏移'),(cxiPort(x)[2]*1000).toFixed(2)+' mm']];
 if(i===4)return [travel,[l('First order','一级光占比'),'≈ 10%'],[l('Bragg angle','布拉格角'),(G.bragg/rad).toFixed(2)+'°']];
 if(i===5)return [travel,[l('From source','距等效光源'),metres(x-G.source)],[l('Free width','自由传播宽度'),um(rayWidth(x))]];
 if(i===6)return [travel,[l('Destination','目的站') ,'CXI • 5'],[l('To target','距样品'),metres(G.ip-x)]];
 if(i===7)return [[l('Si inserted','已穿过硅片'),s.filter+' µm'],[l('Transmission','透射率'),pct(s.transmission)],colour];
 if(i===8)return [[l('Incident','入射频率'),'60 Hz'],[l('Selected','选出频率'),'30 Hz'],[l('Gate time','选发时间'),s.pulseTime.toFixed(1)+' ms']];
 if(i===9)return [travel,[l('To focus','距焦点'),metres(G.ip-x)],colour];
 if(i===10||i===11)return [[l('To focus','距焦点'),metres(G.ip-x)],...width];
 if(i===12)return [[l('At waist','束腰处宽度'),'1.3 µm'],...width];
 if(i===13)return [[l('Radius','半径'),'8 nm'],spacing,[l('Approach','接近进度'),pct(t)]];
 if(i===14)return [[l('From peak','相对峰值'),fs.toFixed(1)+' fs'],[l('Relative intensity','相对强度'),pct(s.pulse)],['FWHM','40 fs']];
 if(i===15)return [[l('Time after peak','峰值后时间'),fs.toFixed(1)+' fs'],wl,spacing];
 if(i===16)return [[l('Exposure','脉冲半高全宽'),'40 fs'],[l('Initial radius','初始半径'),'8 nm'],[l('Next pair','下一发'),l('Fresh sample','新样品')]];
 if(i===17)return [[l('Along axis','沿光轴前进'),(s.flight*1000).toFixed(1)+' mm'],[l('Time of flight','飞行时间'),(s.flight/.299792458).toFixed(3)+' ns'],[l('Detector distance','探测距离'),'500 mm']];
 if(i===18)return [[l('Modules','模块数量'),'8 × 0.5M'],[l('Pixel pitch','像素间距'),'75 µm'],[l('Opening','直通孔'),'9 mm']];
 if(i===19)return [spacing,step,[l('Fringe pitch','每周期像素数'),(s.width/G.pitch).toFixed(1)+' px']];
 if(i===20)return [angle,spacing,step];
 if(i===21)return [spacing,step,[l('Fringe pitch','每周期像素数'),(s.width/G.pitch).toFixed(1)+' px']];
 return [[l('Trial separation','候选中心距'),s.trial.toFixed(1)+' nm'],[l('RMS residual','均方根残差'),residual(s.trial).toFixed(2)],s.f<.74?[l('Fitted normal','拟合法线角'),(fitPair.phi/rad).toFixed(2)+'°']:[l('Best fit','最佳拟合'),fitSpacing().toFixed(1)+' nm']];
}
