import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './sac-time.js';
import {feedStages,bl2FeedStages,bl3FeedStages,feedState} from './sac-feed.js';
import {feedText,feedReading} from './sac-feed-text.js';
import {feedPlot} from './sac-feed-plots.js';
import {softStages,softText,softState,softReading,softPlot} from './sac-soft.js';
import {bl2Stages,bl3Stages,felState} from './sac-fel.js';
import {felText,felReading} from './sac-fel-text.js';
import {felPlot} from './sac-fel-plots.js';
import {bl3World,bl3Direction} from './sac-fel-orbit.js';
import {endStages,endState} from './sac-end.js';
import {endText,endReading} from './sac-end-text.js';
import {endPlot} from './sac-end-plots.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/streak|clock|gated|selector|bank|phase|shear|filter|counter/.test(id)?31:/chirp|out|choke|slow|sled|cband|screen|arc|dba|clear|reverse|combine|dark|delay|newpulse|collimate/.test(id)?26:21};
const soft={part:'linac',state:softState,text:softText,reading:softReading,plot:softPlot,duration:id=>/source|drift|train|return/.test(id)?35:26};
const fel={part:'fel',state:felState,text:felText,reading:felReading,plot:felPlot,
 duration:id=>/-(return|micro|transfer|sat2|split2|split3|centroid|noise|lag|spectrum|exit)$/.test(id)?33:
 /period|bend|sase|lock|energy|density|gain|graphite|pulse|swing|preview|closure|bunch|width|sweep|stop/.test(id)?27:22};
const end={part:'end',state:endState,text:endText,reading:endReading,plot:endPlot,world:bl3World,dir:bl3Direction,
 duration:id=>/Bridge|Drive|Fringes|Velocity|Amorphous|Order|Probe|Cone|Collect|Edge|Compare|Release/.test(id)?35:
 /Mirror|Stack|Wave|Time|Cell|Planes|Panel|Calibrate|Index|Density/.test(id)?28:22};
const groups=[
 {...feed,system:'injector',ids:feedStages.slice(0,16)},
 {...feed,system:'compress',ids:feedStages.slice(16,33)},
 {...feed,system:'linac',ids:feedStages.slice(33)},
 {...soft,system:'scss',ids:softStages},
 {...feed,system:'route2',ids:bl2FeedStages},
 {...fel,system:'bl2',ids:bl2Stages},
 {...feed,system:'route3',ids:bl3FeedStages},
 {...fel,system:'bl3',ids:bl3Stages},
 {...end,system:'eh5',ids:endStages.slice(0,14)},
 {...end,system:'drive',ids:endStages.slice(14,22)},
 {...end,system:'lattice',ids:endStages.slice(22)}
];
const xfel='https://xfel.riken.jp/',iucr='https://journals.iucr.org/s/issues/',sacla='https://sacla.xfel.jp/?lang=en&page_id=';
export const sac={
 ...routeClock(groups,{focus:[440,0,5],direction:unit([.39,1,1.52]),distance:892,span:1472}),
 id:'sacla',name:'SACLA',kicker:'RIKEN / SAYO / JAPAN',detailLimit:329,
 copy:{
  title:pair('SACLA · A mineral under shock','SACLA · 冲击下的矿物'),
  chart:pair('SACLA · BL3 / EH5','SACLA · BL3 / EH5'),
  overview:pair('What can a seven-femtosecond flash reveal?','七飞秒能看清什么？'),
  about:pair('See how an independent source feeds BL1. Follow two pulses from the main linac into BL2 and BL3. At EH5 a laser drives a shock through calcium silicate. One seven-femtosecond X-ray flash records the crystal structure.','看独立的电子源怎样向 BL1 供束，再跟随主直线的两个脉冲分别进入 BL2 和 BL3。在 EH5，激光驱动冲击波穿过硅酸钙。一次七飞秒的 X 射线闪光记录下晶体结构。'),
  chain:'500 kV → BL2 / BL3 → EH5 · 10.01 keV',
  systems:{injector:pair('INJECTOR','热阴极与速度聚束'),compress:pair('THREE COMPRESSORS','三级磁压缩'),linac:pair('MAIN LINAC','主直线与脉冲选择'),scss:pair('BL1 · SCSS+','BL1 · 独立软 X 射线源'),route2:pair('BL2 · SWITCH','BL2 · 脉冲分配'),bl2:pair('BL2 · SASE','BL2 · 自放大自发辐射'),route3:pair('BL3 · STRAIGHT','BL3 · 直行支路'),bl3:pair('BL3 · HARD X-RAYS','BL3 · 硬 X 射线'),eh5:pair('EH5 · OPTICS','EH5 · 光路'),drive:pair('SHOCK · VISAR','冲击与干涉测速'),lattice:pair('SINGLE-SHOT XRD','单发衍射')},
  captions:{injector:pair('Pulse timing example','脉冲时序示例'),compress:pair('First-order optics · offsets enlarged','一阶光学 · 偏移放大'),linac:pair('Illustrative RF programme','分时射频示例'),scss:pair('BL1 · 780 MeV example','BL1 · 780 MeV 示例'),route2:pair('Alternating pulses · 30 Hz each','脉冲交替 · 各 30 Hz'),bl2:pair('1D model · 6.5 GeV example','一维模型 · 6.5 GeV 示例'),route3:pair('Independent pulse · 7.8 GeV','下一脉冲 · 7.8 GeV'),bl3:pair('1D model · illustrative shot noise','一维模型 · 散粒噪声示例'),eh5:pair('Schematic optics · 7 fs probe','光路示意 · 7 fs 探针'),drive:pair('Synthetic fringes · free surface','合成条纹 · 自由表面'),lattice:pair('Separate shots · simulated pixels','独立发次 · 合成像素')}
 },
 notes:pair('The overview widens branch spacing. Detail views use fitted station positions. The independent SCSS+ accelerator supplies BL1. Only the beginning of the transfer to SPring-8 is shown. The BL2 and BL3 settings combine published examples into one tour. Pulse lengths, oscillation amplitudes and relative times are enlarged. The 40 fs delay is a separate demonstration and is reset before the EH5 shot. A reduced one-dimensional calculation illustrates FEL gain. Each shock state represents a different exposure. The fringes, crystal motion and diffraction pixels are synthetic. The cubic fit illustrates an inference and cannot resolve small distortions or establish experimental accuracy.',
 '总览放大支路间距，局部元件位置按公开布局拟合。BL1 由独立的 SCSS+ 供束，前往 SPring-8 的输运线仅展示入口。BL2、BL3 的工作点组合自不同公开案例。脉宽、电子摆幅和相对时间按可见度放大。40 fs 延迟为独立演示，进入 EH5 实验前已复位。自由电子激光增益采用简化一维计算。不同冲击状态代表不同发次。条纹、晶体运动和衍射像素为模拟数据。立方晶格拟合用于说明反演过程，无法分辨细小畸变或评估实验精度。'),
 sources:[['SACLA · 2026B',sacla+'20341'],['2027A',sacla+'20549'],['Injector','https://doi.org/10.1103/PhysRevAccelBeams.20.080702'],['BC1–3','https://proceedings.jacow.org/FEL2011/papers/tupa26.pdf'],['SCSS+',iucr+'2018/01/00/ay5505/'],['DBA','https://doi.org/10.1103/PhysRevAccelBeams.21.040701'],['BL2 / BL3',iucr+'2019/02/00/xa5015/'],['Undulators',xfel+'usersmeeting2025/pdf/SACLAUM2025_SACLAProspects_Accelerator.pdf'],['Optics','https://doi.org/10.1088/1367-2630/15/8/083035'],['EH5','https://www.nature.com/articles/s41467-026-76624-y']],
 additionalPhotons:[...softStages.slice(9),...bl2Stages.slice(4),...bl3Stages.slice(2),...endStages.slice(0,14),...endStages.slice(25,32)],
 noElectrons:[...bl2Stages.slice(22,-1),'sf-exit',...endStages],photonColour:()=>'#e69300',
 legendFor(id,l){
  if(id==='soft-source'||id==='soft-return')return [l('SCSS+','独立光源'),'#008871'];
  if(/soft-cut|feed-filter|feed-dark/.test(id))return [l('Rejected','被拦截'),'#d33549'];
  if(/sf-(preview|lag|closure)/.test(id))return [l('Delay','延迟路径'),'#7348ab'];
  if(/sa(Drive|Ablate|Wave|ReturnLight|Fringes)/.test(id))return [l('Laser','激光'),'#008871'];
  return null;
 },
 loadScene:async n=>{const [{mountSacScene},{mountFacilityScene}]=await Promise.all([import('./sac-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSacScene(host,opts,mountFacilityScene);}
};
export const mountSac=(host,options)=>mountFacilityTour(host,sac,options);
