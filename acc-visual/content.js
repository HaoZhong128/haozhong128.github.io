export const devices = [
 {id:'linac',name:'直线加速器',en:'LINAC',short:'产生与初步加速',number:'01',color:'#008e96',title:'一束电子的\n旅程起点。',intro:'电子从这里诞生。经过聚束与射频加速，它们成为整齐的束团，奔向增强器。',stats:[['500','MeV','输出能量'],['48.85','m','装置长度']],steps:[['电子枪','热阴极释放电子，电场把电子引出，形成最初的电子束。'],['聚束单元','利用射频电场调整电子的纵向分布，让电子聚集成一串束团。'],['加速结构','电子与行波电场同步运动，持续获得能量，最终达到 500 MeV。']],note:'电场负责增加电子能量；磁铁主要负责引导和聚焦。',next:'booster'},
 {id:'booster',name:'增强器',en:'BOOSTER',short:'循环与升能',number:'02',color:'#1763d5',title:'每一次循环，\n都积蓄能量。',intro:'电子束团在增强器中一圈圈运行，与射频电场同步获得能量，直到满足储存环的注入要求。',stats:[['6','GeV','引出能量'],['454.066','m','环周长']],steps:[['注入','500 MeV 束团先经过隔板磁铁，再由短脉冲踢轨器并入闭合轨道。'],['同步升能','同一个束团逐圈获得能量，弯转磁场同步增强。演示转速逐渐加快，轨道半径保持不变。'],['引出与下一轮','达到 6 GeV 后，踢轨器将束团推向隔板磁铁与引出线。上一束完全离开后，下一束才注入。']],note:'此处用单束团演示正常升能周期。HEPS 的束团回收与积累，另见储存环的 B01 多轮补充。',next:'storage'},
 {id:'storage',name:'储存环',en:'STORAGE RING',short:'稳定储存与出光',number:'03',color:'#008e96',title:'让电子循环，\n让光向前。',intro:'高能电子在储存环中稳定循环。精密磁场控制它们的轨迹，插入件使电子振荡，产生高品质同步辐射光。',stats:[['1360.4','m','环周长'],['6','GeV','电子能量']],steps:[['BOOSTER 注入','6 GeV 满能束团经过高能输运线、隔板磁铁和快速踢轨器，进入储存环的预留空桶位。'],['磁铁引导','二极磁铁弯转轨道，四极磁铁聚焦束流，多类磁铁协同保持束流品质。'],['插入件出光','在紧凑波荡器的磁隙中，观察青色电子左右摆动，金色辐射波包沿发射方向离开。'],['射频补能','打开与束流管同轴的多腔结构，观察电场反向、电子受力与逐个间隙补能。']],note:'环中运动的是电子。进入光束线的是电子辐射出的光子。',next:'beamlines'},
 {id:'beamlines',name:'光束线',en:'BEAMLINES',short:'选择与塑造光',number:'04',color:'#b87816',title:'把一束光，\n变成一把探针。',intro:'从光源点到样品之间，精密光学元件对 X 射线进行限束、选能和聚焦，满足不同科学实验的需求。',stats:[['14','条','首期公共线站'],['X-ray','','同步辐射光']],steps:[['接收同步辐射','观察源点发出的前向光束。前端挡光孔只接收有限角度，外围辐射被吸收。'],['限束与准直','狭缝限制光束范围，曲面掠入射准直镜改变光线方向，形成近似平行的光束。'],['选能与聚焦','双晶单色器从宽谱光中选择窄能带，聚焦镜再让光束向样品收敛。'],['输送至样品','被接收、准直、选能与聚焦的同步辐射成为实验探针；电子继续留在环中。']],note:'这里展示通用光路原理，不代表某条 HEPS 线站的完整工程配置。',next:'endstations'},
 {id:'endstations',name:'用户装置',en:'END STATIONS',short:'从样品到发现',number:'05',color:'#c45159',title:'看见内部，\n理解物质。',intro:'在实验站，光与样品相遇。样品运动、环境控制和探测器协同工作，将微观变化转化为可分析的数据。',stats:[['ID21','','成像案例'],['180','°','示意扫描范围']],steps:[['定位样品','把样品放到旋转台上，使感兴趣的区域进入 X 射线光束。'],['采集投影','样品逐步旋转，探测器记录不同角度的透射投影。'],['重建结构','将合成投影交给滤波反投影算法，逐步重建内部切片。改变切片高度可探索三维样品的不同层。']],note:'成像场景与数据为教学演示，非 ID21 实际设备复刻或真实测量结果。',next:'overview'}
];
export function getLessonSteps(device,variant='ring'){
 const entry=typeof device==='string'?devices.find(d=>d.id===device):device;
 if(entry.id==='storage'){
  if(variant==='injection')return Array.from({length:3},(_,i)=>[`第 ${i+1} 轮回收补充`,'回收旧束团，在增强器内补充电荷，再回注同一空桶位。']);
  if(variant==='heps')return [['主要弯转','BLG 与 BD 提供主要弯转。'],['反向偏转','ABF 提供反向偏转与聚焦。'],['聚焦与校正','多极磁铁共同调控束流。']];
  if(variant==='lattice')return entry.steps.slice(1);
 }
 return entry.steps;
}
export {tourShots as guideSteps} from './tour.js';
export const references=[
 ['HEPS 储存环注入硬件','高能所：条带冲击磁铁与 Lambertson 切割磁铁','https://heps.ihep.ac.cn/xwdt/2024/202406/t20240611_7186968.html'],
 ['同步辐射前端区','Diamond：切向接收、热负荷与束流隔离','https://www.diamond.ac.uk/Science/Machine/Components/frontend.html'],
 ['准直、选能与聚焦','Diamond B18：准直镜、双晶单色器与聚焦镜的光路示例','https://www.diamond.ac.uk/default/Instruments/Spectroscopy/B18/Specification.html'],
 ['注入与引出的磁铁','CERN 加速器学校：隔板磁铁与快速踢轨器','https://e-publishing.cern.ch/index.php/CYRSP/article/view/1589'],
 ['波荡器出光原理','Diamond：交替磁场、电子摆动与向前辐射','https://www.diamond.ac.uk/Public/For-School/Resources/Simulations-and-Worksheets/Undulator.html'],
 ['射频腔如何补能','Diamond：循环束流的射频能量补偿','https://www.diamond.ac.uk/Science/Machine/Components/rfcavity.html'],
 ['HEPS 束团回收与积累','高能所：增强器内合并新旧束流后回注','https://www.ihep.ac.cn/xwdt2022/rd/202503/t20250327_7566133.html'],
 ['HEPS 注入方案与设计','项目论文：swap-out、束团回收及同一桶位回注','https://journals.iucr.org/s/issues/2018/06/00/xe5043/'],
 ['HEPS 7BA 单元','高能所公开的磁铁类型与单元数量','https://www.ihep.cas.cn/dkxzz/HEPS/xwdt/2022/202207/t20220707_6472594.html'],
 ['HEPS 聚束系统','两级 SHB、预聚束器与行波聚束器的公开介绍','https://indico.jacow.org/event/63/contributions/3372/'],
 ['HEPS 加速器介绍','三台加速器、三条输运线与主要设计参数','https://heps.ihep.ac.cn/zzjs/jsq/'],
 ['HEPS 光束线站','首期线站目录与各线站资料','https://heps.ihep.ac.cn/zzjs/gsxz/'],
 ['HEPS 项目概况','装置定位、科学目标与建设内容','https://heps.ihep.ac.cn/xmgk/'],
 ['同步辐射如何工作','Diamond Light Source 的同步辐射原理介绍','https://www.diamond.ac.uk/Home/About/How-Diamond-Works.html'],
 ['晶体单色器','ESRF 的 Si(111) 单色器与选能说明','https://www.esrf.fr/home/UsersAndScience/Experiments/ID09/OpticsHutch/mono.html'],
 ['层析重建原理','ESRF tomotools：投影、处理与重建流程','https://tomotools.esrf.fr/en/latest/'],
 ['加速与聚焦','CERN 加速器教学：电场加速和磁铁聚焦','https://videos.cern.ch/record/3010604']
];
