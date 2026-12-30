import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './ssrf-time.js';
import {feedStages,feedState} from './ssrf-feed.js';
import {feedText,feedReading} from './ssrf-feed-text.js';
import {feedPlot} from './ssrf-feed-plots.js';
import {ssrfStages,ssrfState} from './ssrf-ring.js';
import {ssrfText,ssrfReading} from './ssrf-ring-text.js';
import {ssrfPlot} from './ssrf-ring-plots.js';
import {endStages,endState} from './ssrf-end.js';
import {endText,endReading} from './ssrf-end-text.js';
import {endPlot} from './ssrf-end-plots.js';
import {laueWorld,laueDirection} from './ssrf-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/-(grid|velocity|catch|crest|integrate|achro|shared|kin|fodo|arc|turn|ramp|flat|syncslot|bump|fast|sp1|sp2b|waist|profile|h23|skin|endfoil)$/.test(id)?33:21};
const ring={part:'ring',state:ssrfState,text:ssrfText,reading:ssrfReading,plot:ssrfPlot,
 duration:id=>id==='ssrf-gamma'?64:id==='ssrf-scw'?52:/-(bump|pair|cell|canted|super|close|first|decay|merge|pattern|gap|station|phase|balance|flatten|length|twin|ports|critical|fan|separate)$/.test(id)?34:23};
const end={part:'end',world:laueWorld,dir:laueDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Channel|Second|KB|Spot|Goniometer|Silicon|Elastic|Harmonics|Sensor|Counts|Centroid|Turn|Normal|Rotate|Consensus|Fit|Holdout|Close/.test(id)?35:24};
const groups=[
 {...feed,system:'li',ids:feedStages.slice(0,24)},
 {...feed,system:'lt',ids:feedStages.slice(24,32)},
 {...feed,system:'bo',ids:feedStages.slice(32,49)},
 {...feed,system:'ht',ids:feedStages.slice(49)},
 {...ring,system:'inj',ids:ssrfStages.slice(0,5)},
 {...ring,system:'cell',ids:ssrfStages.slice(5,26)},
 {...ring,system:'rf',ids:ssrfStages.slice(26,36)},
 {...ring,system:'ports',ids:ssrfStages.slice(36,44)},
 {...ring,system:'hb',ids:ssrfStages.slice(44)},
 {...end,system:'optics',ids:endStages.slice(0,15)},
 {...end,system:'crystal',ids:endStages.slice(15,25)},
 {...end,system:'image',ids:endStages.slice(25,30)},
 {...end,system:'fit',ids:endStages.slice(30)}
];

export const ssrf={
 ...routeClock(groups,{focus:[3,0,-67],direction:unit([-.123,1,.632]),distance:262,span:321}),
 id:'ssrf',name:'SSRF',kicker:'SARI / SHANGHAI / CHINA',detailLimit:279,
 copy:{
  title:pair("SSRF · A rotation in the diffraction pattern","上海光源 · 从衍射斑点读出转角"),
  chart:pair("BL03HB · Laue diffraction","BL03HB · 劳厄衍射"),
  overview:pair("How far did the silicon crystal turn?","硅晶体转过了多大角度？"),
  about:pair("Start at the thermionic gun and follow one bunch to a high-field bend. At BL03HB, focus white X-rays onto silicon, compare two Laue patterns and test a rotation inferred from twelve pairs of spots on three more pairs.","从热阴极电子枪出发，跟随束团到达高场弯铁。BL03HB 把白光 X 射线聚焦到硅晶体上。对照两幅劳厄图，用 12 对斑点反推转角，再用另外 3 对检验结果。"),
  chain:'150 MeV → 3.5 GeV → BL03HB · 7–30 keV',
  systems:{li:pair("LINAC · 150 MeV","直线 · 150 MeV"),lt:pair("LT · MATCHING","低能输运与匹配"),bo:pair("BOOSTER · 180 m","增强器 · 180 m"),ht:pair("EXTRACTION · HT","引出与高能输运"),inj:pair("INJECTION","储存环注入"),cell:pair("20 CELLS","20 个双弯单元"),rf:pair("RF · HARMONICS","射频与谐波腔"),ports:pair("LIGHT PORTS","光源点"),hb:pair("BL03HB · 2.29 T","BL03HB · 2.29 T"),optics:pair("WHITE BEAM","白光光路"),crystal:pair("Si (111) · LAUE","硅 (111) · 劳厄衍射"),image:pair("PILATUS 2M","像素探测器"),fit:pair("ROTATION","转角反演")},
  captions:{li:pair("RF time enlarged · diagnostic pulse","射频时间放大 · 诊断脉冲"),lt:pair("Offsets enlarged","束流偏移放大"),bo:pair("2 Hz example · selected turns","2 Hz 示例 · 圈数抽样"),ht:pair("Screen intercepts a separate shot","荧光屏单独截束"),inj:pair("24.5 mm input · schematic bump","24.5 mm 入射 · 凸轨示意"),cell:pair("Phase II · representative fill","二期布局 · 混合填充示例"),rf:pair("Bunch profiles enlarged","束团纵向分布放大"),ports:pair("Selected ports · model optics","代表性光口 · 光学示意"),hb:pair("White beam · photon fan enlarged","白光 · 辐射扇角放大"),optics:pair("Materials branch · 7–30 keV","材料实验区 · 7–30 keV"),crystal:pair("Unit cell enlarged · elastic rays","晶胞放大 · 弹性散射"),image:pair("Simulated spots · module gaps","模拟斑点 · 模块缝隙"),fit:pair("12 pairs fitted · 3 held out","12 对拟合 · 3 对独立检验")}
 },
 notes:pair("The model uses the Phase II ring, nominally 432 m, with four high-field bends. Selected ports, magnet spacings, transverse offsets, apertures and time scales are illustrative. SLEGS and BL12SW use separate published examples. The white beam bypasses the first KB pair and uses the materials station. The single-axis rotation is fitted from matched simulated silicon spots. Intensities, point spread, counting fluctuations and centroid residuals are synthetic. The example assumes known indexing and geometry. It cannot measure real angular precision or crystal strain.","模型采用二期储存环，名义周长 432 米，含四块高场弯铁。代表性光口、磁铁间距、横向偏移、狭缝开口与时间尺度为示意。SLEGS 与 BL12SW 各取已发表的示例。白光绕过移出的第一组 KB 镜，在材料实验区聚焦。单轴转角由配对的模拟硅衍射斑点拟合。强度、点扩散、计数波动和质心残差均为合成。模型预先给定指标和几何条件，不能据此判断真实测角精度或晶格应变。"),
 sources:[["2026","https://ssrf.sari.ac.cn/tzgg_gb/202512/t20251209_804931.html"],["2027","https://ssrf.sari.ac.cn/tzgg_gb/202612/t20261216_869903.html"],["SSRF","https://e-ssrf.sari.ac.cn/accelerators/"],["Linac","https://proceedings.jacow.org/e08/papers/thpp124.pdf"],["Ring","https://e-ssrf.sari.ac.cn/accelerators/sr/machine_parameters/"],["Phase II","https://www.nst.sinap.ac.cn/article/id/951"],["SLEGS","https://ssrf.sari.ac.cn/dkxzz/tbfs/gsxz_gb/xzdl_tbfs/bl03ssid/xzjs/"],["BL12SW","https://www.nst.sinap.ac.cn/article/doi/10.1007/s41365-024-01468-4"],["BL03HB","https://ssrf.sari.ac.cn/tzgg_gb/202511/t20251106_794570.html"],["Laue","https://www.nst.sinap.ac.cn/article/doi/10.1007/s41365-024-01475-5?tab=2"]],
 additionalPhotons:['ssrf-canted','ssrf-gamma',...ssrfStages.slice(36),...endStages.slice(0,28)],
 noElectrons:['ssrf-port',...endStages],photonColour:()=>'#e69300',
 legendFor(id,l){
  if(ssrfStages.slice(0,23).includes(id))return [l('Injected','新注入'),'#df5814'];
  return null;
 },
 loadScene:async n=>{const [{mountSsrfScene},{mountFacilityScene}]=await Promise.all([import('./ssrf-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSsrfScene(host,opts,mountFacilityScene);}
};
export const mountSsrf=(host,options)=>mountFacilityTour(host,ssrf,options);
