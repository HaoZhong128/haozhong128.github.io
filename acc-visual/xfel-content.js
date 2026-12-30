import {XFEL_STAGES,XFEL_STARTS} from './xfel-physics.js';
import {clamp,mix,opticalPoint,experimentPoint,routePoint,sample,linacPoint} from './xfel-layout.js';
const pair=(en,zh)=>({en,zh});
export const xfelChapters=[
 ['Laser releases electrons','激光释放电子','PHOTOCATHODE',
 'A UV laser pulse reaches the photocathode, releasing electrons. The RF field extracts and accelerates them through the gun aperture. The blue packet is a bunch of negative electrons; the violet pulse is the driving laser. GUN5 entered operation in 2026.',
 '紫外激光脉冲照到光阴极，释放电子。射频电场将它们引出并加速穿过电子枪孔径。蓝色束团由负电子组成，紫色脉冲是驱动激光。GUN5 于 2026 年投入运行。','GUN5 · 1.3 GHz'],
 ['Inside a superconducting cavity','进入超导射频腔','A1 / 2 K',
 'Eight nine-cell cavities sit in the A1 cryomodule. Their axial electric fields do work on the passing bunch. Adjacent cell fields alternate; the RF timing keeps the relativistic electrons on an accelerating phase. Cooling niobium to about 2 K reduces RF surface losses. The cutaway exposes the beam channel.',
 'A1 冷模组包含八个九单元腔。束团穿过时，轴向电场对电子做功；相邻单元电场交替变化，电子按合适的相位经过腔隙而持续加速。铌腔冷却到约 2 K，以降低射频表面损耗。剖面显示贯通的束流通道。','A1 · 8 × 9 cells · 1.3 GHz'],
 ['Prepare an energy chirp','准备能量啁啾','AH1 / THIRD HARMONIC',
 'Off-crest acceleration correlates energy with longitudinal position. The trailing electrons are given more energy for the following compressor. AH1 adds a third-harmonic voltage to reduce RF curvature. The two fixed-scale curves compare the fundamental curvature with harmonic compensation; the blue/purple bunch colours show lower/higher energy.',
 '偏离波峰的加速相位使能量与束团纵向位置相关，为后面的压缩准备高能量尾部。AH1 叠加三次谐波电压，减小射频曲率。固定尺度的两条曲线比较基频曲率与谐波补偿；束团的蓝色／紫色分别表示较低／较高能量。','AH1 · 8 × 9 cells · 3.9 GHz'],
 ['Shorter paths compress the bunch','用路程差压缩束团','BC0 / VERTICAL CHICANE',
 'Four bends form a vertical chicane. Higher-energy electrons bend less and travel a shorter path, allowing the tail to approach the head. All particles move at approximately c: compression comes mainly from path length, not a large change in speed. BC0 is shown in detail; BC1 and BC2 repeat the process at higher energies.',
 '四个弯铁构成竖直磁压缩段。高能量电子偏转较小、路程较短，使尾部接近头部。所有电子都近似以光速前进，压缩主要来自路程差，而非显著速度差。这里展开 BC0，BC1、BC2 在更高能量处继续压缩。','BC0 / BC1 / BC2 · 130 / 700 / 2400 MeV'],
 ['Accelerate through L1, L2 and L3','穿过 L1、L2、L3 加速','SUPERCONDUCTING LINAC',
 'The bunch gains energy once along the linac. L1, L2 and L3 contain 4, 12 and 80 installed cryomodules, each with eight nine-cell cavities. Compression is interleaved with acceleration. The illustrative nominal sequence ends at 17.5 GeV; actual user runs choose an operating energy.',
 '束团沿直线加速器单次前进并获得能量。L1、L2、L3 分别实装 4、12、80 个冷模组，每个含八个九单元腔；压缩过程穿插在加速之间。示例标称能量序列终点为 17.5 GeV，实际用户运行按需要选择工作能量。','96 main-linac modules · 768 cavities'],
 ['Distribute pulses to two branches','将脉冲分配到两条支路','KS / KL',
 'Ten fast KS kickers select individual bunches for the TLD dump. Six longer KL kickers switch train sections. With KL off, electrons traverse SASE1 and SASE3. On the flat top they enter SASE2. KS removes bunches during the rise.',
 '十台快踢 KS 把指定束团送入 TLD。六台长脉冲踢轨器 KL 按束列分段切换。无偏转时电子依次通过 SASE1 和 SASE3，平顶期间进入 SASE2，升场间隙的束团由 KS 剔除。','KS × 10 · KL × 6 · TLD / T4D / T5D'],
 ['Electrons oscillate and radiate','电子波荡并辐射','PLANAR UNDULATOR',
 'Alternating poles force a small transverse oscillation. Radiation from each period travels forward and overlaps radiation emitted earlier. The upper array opens to reveal the beam. The oscillation, wavelength and visible pole count are enlarged or reduced for inspection; each SASE1 segment is physically 5 m long with a 40 mm period.',
 '交替磁极使电子产生小幅横向波荡。每个周期的辐射向前传播，并与先前发出的光重叠。上磁铁阵列打开以展示束流。振幅、波长和可见磁极数经过缩放；SASE1 每段实际磁长为 5 m、周期为 40 mm。','SASE1 · 35 segments · 175 m magnetic length'],
 ['Microbunching amplifies the light','微聚束放大光场','SASE / COLLECTIVE GAIN',
 'Shot noise starts a weak field. In the undulator, that field modulates electron energies; their relative phases then change, forming density peaks spaced by the radiation wavelength. These microbunches emit coherently and amplify the field until saturation. The magnified moving window uses a coupled, scaled 1D FEL calculation; power is relative, not a prediction for this machine.',
 '散粒噪声激发弱光场。光场在波荡器内调制电子能量，相对相位随后变化，形成按辐射波长排列的密度峰。微束团相干辐射，使光场增长并趋于饱和。放大的随束观察窗口采用耦合的一维缩放 FEL 计算；功率为相对值，不是该装置的输出预测。','Energy modulation → density modulation → gain'],
 ['Separate photons from electrons','分开光子与电子','PHOTON TRANSPORT / DUMPS',
 'SASE1 photons continue straight toward the photon optics, while magnets turn electrons into T4 and SASE3. Electrons reach the north dump after SASE3; the SASE2 branch ends at the south dump. Photons travel to instruments. The detailed tour follows a SASE1 pulse selected for SPB/SFX; beamtime selection is not a simultaneous split into every instrument.',
 'SASE1 光子沿直线进入光学输运系统，磁铁则把电子转向 T4 和 SASE3。电子通过 SASE3 后进入北侧收集器，SASE2 支路的电子进入南侧收集器，光子继续前往实验装置。后续跟随送往 SPB/SFX 的 SASE1 脉冲，不能把分时选择理解为同时均分到所有装置。','SASE1 → SPB/SFX · e⁻ → T4 → SASE3 → T4D'],
 ['Focus with two orthogonal mirrors','用正交反射镜聚焦','SPB/SFX / KB OPTICS',
 'An aperture limits the accepted beam. In the simplified nanofocus path, two grazing-incidence Kirkpatrick–Baez mirrors focus in perpendicular planes, bringing the pulse to a small spot at the sample. The two-plane paraxial construction magnifies deflections; rays turn at their mirror surfaces. This upstream SPB/SFX example uses the SASE bandwidth; a monochromator is not inserted into this optical chain.',
 '纳米聚焦光路中，孔径限定接收光束。两面掠入射 Kirkpatrick–Baez 反射镜分别在相互垂直的平面内聚焦，使脉冲在样品处会聚。两平面的近轴构图放大了偏转角度，光线在实际镜面交点处转向。此处展示 SPB/SFX 上游实验，使用 SASE 带宽，未在这条光学链中加入单色器。','KB1: vertical / KB2: horizontal'],
 ['A fresh crystal for each pulse','每个脉冲遇到新晶体','SERIAL FEMTOSECOND CRYSTALLOGRAPHY',
 'A liquid jet delivers crystals through the focus. A femtosecond X-ray pulse scatters before substantial radiation-driven structural change; the exposed crystal is replaced by fresh material. Different crystal orientations give different Bragg-spot patterns. The three illustrated exposures are synthetic and greatly slowed down.',
 '液体射流把晶体送过焦点。飞秒 X 射线脉冲在辐射引起显著结构变化前完成散射，曝光后的晶体由新鲜样品替换。晶体取向不同，布拉格斑点图样也不同。这里的三次曝光为合成示例，时间大幅放慢。','Illustration · 3 orientations · 3 pulses'],
 ['Keep separate detector frames','保存独立的探测帧','AGIPD / RECORDS',
 'The AGIPD stores each exposure in a different analogue memory cell. Review the three saved patterns. A highlighted module and ray connect a measured position to a scattering direction. These frames are synthetic.',
 'AGIPD 把每次曝光写入不同的模拟存储单元。依次读取三帧合成图样，亮起的传感器模块与回溯线标出像素位置对应的散射方向。三帧不足以重建晶体结构。','AGIPD · 16 × 512 × 128 · 352 frames/train']
].map((a,i)=>({id:XFEL_STAGES[i],start:XFEL_STARTS[i],title:pair(a[0],a[1]),tag:String(i+1).padStart(2,'0')+' / '+a[2],copy:pair(a[3],a[4]),metric:pair(a[5],a[5])}));
export function xfelCamera(stage,t=0,aspect=1.6){let target,offset,points=[];
 switch(stage){
 case 'gun':target=[1,3,0];offset=[-1.8,2.5,7];break;
 case 'cavity':target=[mix(4,16,clamp(t/16)),3,0];offset=[-.8,1.8,5.5];break;
 case 'chirp':target=[22.5,3.7,0];offset=[0,4,21];points=[[15,3,0],[30,3,0]];break;
 case 'compression':target=[38,-1.2,0];offset=[0,4,26];points=[[28,0,0],[49,0,0],[38,-4,0]];break;
 case 'linac':target=[153,0,0];offset=[0,48,150];points=[linacPoint(46),linacPoint(259)];break;
 case 'distribution':target=[328,0,0];offset=[-12,95,135];points=[[248,0,0],...['south','north','t4','northDump','tld'].flatMap(n=>sample(u=>routePoint(n,u),20))];break;
 case 'undulator':target=[mix(291,304,clamp(t/18)),.3,0];offset=[-1,3,7.5];break;
 case 'sase':target=[mix(304,334,clamp(t/24))+1,.3,0];offset=[-1,3,9];break;
 case 'separation':target=[374,0,-10];offset=[-10,65,98];points=[routePoint('north',1),routePoint('northDump',1),[411,0,0]];break;
 case 'optics':target=opticalPoint(419);offset=[-3,14,37];points=[opticalPoint(400,-.6,-.6),opticalPoint(437,1,1)];break;
 case 'records':target=experimentPoint(9);offset=[-12,-3.6,-2.7];points=[-3.4,3.4].flatMap(y=>[-3.4,3.4].map(z=>experimentPoint(9,y,z)));break;
 case 'sample':target=experimentPoint(4);offset=[-14,8,12];points=[experimentPoint(-5,0,0),...[-3.5,3.5].flatMap(y=>[-3.5,3.5].map(z=>experimentPoint(9,y,z)))];break;
 default:target=[225,0,0];offset=[-15,145,255];points=[[0,3,0],[455,5,49],[408,-5,-49]];
 }
 const d=Math.hypot(...offset),back=offset.map(v=>v/d),h=Math.hypot(back[0],back[2]),right=[back[2]/h,0,-back[0]/h],up=[-back[1]*back[0]/h,h,-back[1]*back[2]/h],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);let scale=Math.max(1,1.1/aspect);
 for(const p of points){const delta=p.map((v,i)=>v-target[i]),required=dot(delta,back)+Math.max((Math.abs(dot(delta,right))+.7)/(Math.tan(Math.PI/9)*aspect*.82),(Math.abs(dot(delta,up))+.7)/(Math.tan(Math.PI/9)*.82));scale=Math.max(scale,required/d);}
 return {target,position:target.map((v,i)=>v+offset[i]*scale)};
}
export const xfelNotes=pair('Connected topology, not survey coordinates: the 2.1 km accelerator, approximately 1.7 km accelerating section and 3.4 km facility length have different meanings. Longitudinal distances, fan angles, cavity sizes, vertical offsets, magnetic periods, wavelengths, energy spread and times are rescaled. The 784 installed nine-cell cavities include A1 and AH1; 768 belong to L1/L2/L3. Segment counts are literal (35/35/21 plus four APPLE-X); visible poles, matching magnets and diagnostics are representative. Six instruments refer to the 2026 regular user programme; SXP is outside this model. SPB/SFX is developed in detail. The FEL solver is a scaled 1D illustration, not a 3D facility simulation. Diffraction uses ideal synthetic crystals and an illustrative finite reciprocal-space acceptance, not measured intensities. Detector pixels are representative; the 1Mpx sensor is not drawn pixel by pixel.','连通关系示意，非测绘坐标：2.1 km 加速器、约 1.7 km 加速段、3.4 km 设施全长含义不同。纵向距离、支路角度、腔体大小、竖直偏移、磁周期、波长、能散和时间均经过缩放。784 个实装九单元腔包含 A1 和 AH1，其中 768 个位于 L1/L2/L3。波荡器段数保留实际值（35／35／21 段及四段 APPLE-X），可见磁极、匹配磁铁和诊断元件为代表性示意。六个实验装置指 2026 年常规用户计划，SXP 不在本模型范围内。详细展开 SPB/SFX；FEL 为一维缩放演示，不是装置三维仿真。衍射采用理想合成晶体及示意性的有限倒空间接收范围，非实测强度。探测像素为代表性网格，并未逐个绘制一百万像素。');
export const xfelSources=[
 ['DESY · KS and KL timing','https://proceedings.jacow.org/fel2019/doi/JACoW-FEL2019-WEP013.html'],
 ['SPB/SFX · AGIPD data acquisition','https://www.nature.com/articles/s41597-022-01266-w'],
 ['DESY · AGIPD geometry and memory','https://journals.iucr.org/s/issues/2016/01/00/xl5020/'],
 ['European XFEL · how it works','https://www.xfel.eu/facility/overview/how_it_works/index_eng.html'],
 ['Installed linac & commissioning','https://bib-pubdb1.desy.de/record/394127/files/XFEL%20Commissioning.pdf'],
 ['Electron branches & dumps','https://proceedings.jacow.org/srf2019/papers/mofaa2.pdf'],
 ['SASE1 / SASE3 lasing modes','https://proceedings.jacow.org/fel2022/pdf/MOP34.pdf'],
 ['Installed APPLE-X afterburner','https://proceedings.jacow.org/ipac2022/papers/thpopt061.pdf'],
 ['SPB/SFX optics & instruments','https://www.xfel.eu/facility/instruments/spb_sfx/index_eng.html'],
 ['2026 instrument parameters','https://www.xfel.eu/facility/instruments/spb_sfx/instrument_parameters_for_2026_01/index_eng.html']
];
