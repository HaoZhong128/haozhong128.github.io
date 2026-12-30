import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './pls-time.js';
import {feedStages,feedState} from './pls-feed.js';
import {feedText,feedReading} from './pls-feed-text.js';
import {feedPlot} from './pls-feed-plots.js';
import {plsStages,plsState} from './pls-ring.js';
import {plsText,plsReading} from './pls-ring-text.js';
import {plsPlot} from './pls-ring-plots.js';
import {endStages,endState} from './pls-end.js';
import {endText,endReading} from './pls-end-text.js';
import {endPlot} from './pls-end-plots.js';
import {nineWorld,nineDirection} from './pls-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/switch|feedback|chain|exchange|lambertson|climb/.test(id)?32:/driver|gap|drift|buncher|first|scan|charge|tune|energycut|slit|join/.test(id)?26:20};
const ring={part:'ring',state:plsState,text:plsText,reading:plsReading,plot:plsPlot,
 duration:id=>/-(ring|loss|lap|second|thirdturn|clear|train|topup|feedback|ports|epu|wiggle|planar|sumfield)$/.test(id)?35:
 /-(four|cell|pairrf|damp|phase|isolated|fir|kick|gain|revolver|polar|taper|ivu|motion|fifth|slip|separate)$/.test(id)?28:22};
const beam={part:'end',world:nineWorld,dir:nineDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Pattern|Deflect|Flight|Phase|Cancel|Strip|Peaks|Pitch|Verify/.test(id)?33:
 /Bragg|Vertical|Horizontal|Height|Refine|Tilt|Reinforce|Pixel|Exposure|Blank|Map/.test(id)?27:22};
const groups=[
 {...feed,system:'gun',ids:feedStages.slice(0,14)},
 {...feed,system:'rf',ids:feedStages.slice(14,27)},
 {...feed,system:'btl',ids:feedStages.slice(27)},
 {...ring,system:'orbit',ids:plsStages.slice(0,16)},
 {...ring,system:'store',ids:plsStages.slice(16,32)},
 {...ring,system:'control',ids:plsStages.slice(32,41)},
 {...ring,system:'sources',ids:plsStages.slice(41)},
 {...beam,system:'gisaxs',ids:endStages.slice(0,16)},
 {...beam,system:'film',ids:endStages.slice(16)}
];
const base='https://pal.postech.ac.kr/en/',jac='https://proceedings.jacow.org/';
export const pls={
 ...routeClock(groups,{focus:[-95,0,-43],direction:unit([.38,1,.7]),distance:362,span:494}),
 id:'pls-ii',name:'PLS-II',kicker:'PAL / POHANG / KOREA',detailLimit:195,
 copy:{
  title:pair('PLS-II · Reading a thin film','浦项光源二期 · 读出薄膜周期'),
  chart:pair('PLS-II · 9A U-SAXS','浦项光源 · 9A 超小角散射'),
  overview:pair('How far apart are the layers?','薄膜中的条纹相距多远？'),
  about:pair('Electrons climb six metres to enter the storage ring. See how a feedback circuit steadies each bunch. At 9A, skim a thin film with X-rays and work back from six peaks on a detector to the spacing inside the film.','电子沿输运线上升六米，注入储存环。观察反馈系统如何逐个稳定束团，再到 9A 让 X 射线掠过薄膜，从探测器上的六个峰反推层片的重复周期。'),
  chain:'80 kV → 3 GeV → 9A · 11.08 keV',
  systems:{gun:pair('PULSED GUN','脉冲电子枪'),rf:pair('S-BAND LINAC','S 波段直线'),btl:pair('TRANSFER','输运与爬升'),orbit:pair('INJECTION · DBA','注入与双弯铁消色散单元'),store:pair('RF · TOP-UP','补能与补注'),control:pair('BUNCH FEEDBACK','逐束团反馈'),sources:pair('19 SOURCES','19 台插入件'),gisaxs:pair('9A · OPTICS','9A · 光学与对准'),film:pair('GISAXS · PITCH','掠入射散射与周期')},
  captions:{gun:pair('250 ps · timing example','250 ps · 脉冲示例'),rf:pair('Scaled station gains','各站增能按比例调整'),btl:pair('Fitted slopes · apertures enlarged','爬升路径拟合 · 孔径放大'),orbit:pair('Fitted optics · model offsets','拟合光学 · 模拟轨道偏移'),store:pair('Illustrative fill · time compressed','填充示例 · 时间压缩'),control:pair('Synthetic pickup · nine taps','合成探头信号 · 九抽头'),sources:pair('9A orbit excursion ×5800','9A 横向摆幅放大 5800 倍'),gisaxs:pair('11.08 keV · schematic optics','11.08 keV · 光路示意'),film:pair('Ideal stripes · simulated counts','理想等宽条纹 · 合成计数')}
 },
 notes:pair('Equipment widths and beam offsets are enlarged. The slopes, magnet positions and optical distances fit published layouts. The 17 RF stations use scaled gains. We use the 86 m transfer line in commissioning reports. The PAL overview quotes 96 m and 22 quadrupoles. The 20 pC shot assumes 96% capture. The injection and damping cycle compresses time. The 330-bunch train and 10 mA isolated bunch illustrate one fill. Nine published filter weights act on a simulated vertical signal. 6C and 8D are unlit for the first 2027 call. At 9A the fifth harmonic is an inferred example. A simplified scattering model uses equal-width stripes, a 4.5 m camera distance and synthetic counts. The fitted pitch checks the simulation. It does not measure instrument accuracy.',
 '总览放大设备宽度，局部镜头放大束流偏移。坡度、磁铁位置和光路间距按公开图纸拟合。17 个射频站按比例分配增能。输运长度采用调试资料的 86 米，官网概览另列 96 米和 22 台四极铁。示例注入 20 pC，俘获率取 96%。注入与阻尼时间经过压缩。330 个连续束团与 10 mA 孤立束团展示一种填充模式。已发表的九个滤波权重用于模拟垂直信号。按 2027 年首轮征集范围，6C、8D 不显示光束。9A 采用推算的五次谐波示例。散射模型假设层片等宽，相机距样品 4.5 米。周期由合成计数拟合，不能据此判断仪器精度。'),
 sources:[['PAL · Linac','https://www-linac.kek.jp/seminar/2015/pal-choi-pls2linac.pdf'],['BTL · PLS-II',jac+'IPAC2013/papers/mopea049.pdf'],['BTL · PLS',jac+'p91/PDF/PAC1991_2700.PDF'],['PLS-II',base+'pls/accelerator.do'],['Injection',jac+'ipac2016/papers/thpmb030.pdf'],['DBA',jac+'PAC2011/papers/tuocs4.pdf'],['SRF',jac+'IPAC2012/papers/weppc024.pdf'],['Feedback','https://journals.iucr.org/s/issues/2021/05/00/ve5144/'],['9A',base+'pls/plsbeamLineMap/beam9A/selectView.do'],['9A · SX165','https://pal.postech.ac.kr/ko/pls/plsbeamLineMap/beam9A/selectView.do'],['Alignment','https://doi.org/10.1021/photonsci.6c00010'],['2027',base+'bbs/use/TYhCqnQDVrpQz3X9/selectView.do?nttId=90005013']],
 additionalPhotons:['feed-otr','pls-b1','pls-b2','pls-ports','pls-wiggle','pls-plane',...plsStages.slice(53),...endStages.slice(0,24)],
 noElectrons:['pls-exit',...endStages],photonColour:()=>'#eb9200',
 legendFor(id,l){
  if(/^pls-(isolated|dark)$/.test(id))return [l('Isolated bunch','孤立束团'),'#c64453'];
  if(plsStages.slice(0,28).includes(id)||id==='pls-topup')return [l('Injected','新注入'),'#df5814'];
  if(id==='pls-feedback')return [l('Uncorrected','校正前'),'#7342ac'];
  if(/pl(Pitch|Peaks|Verify)/.test(id))return [l('Peak centres','峰位'),'#2069bc'];
  return null;
 },
 loadScene:async n=>{const [{mountPlsScene},{mountFacilityScene}]=await Promise.all([import('./pls-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountPlsScene(host,opts,mountFacilityScene);}
};
export const mountPls=(host,options)=>mountFacilityTour(host,pls,options);
