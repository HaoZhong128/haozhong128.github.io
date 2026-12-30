import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './sp8-time.js';
import {feedStages,feedState} from './sp8-feed.js';
import {feedText,feedReading} from './sp8-feed-text.js';
import {feedPlot} from './sp8-feed-plots.js';
import {sp8Stages,sp8State} from './sp8-ring.js';
import {sp8Text,sp8Reading} from './sp8-ring-text.js';
import {sp8Plot} from './sp8-ring-plots.js';
import {endStages,endState} from './sp8-end.js';
import {endText,endReading} from './sp8-end-text.js';
import {endPlot} from './sp8-end-plots.js';
import {nrsWorld,nrsDirection} from './sp8-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/-(deflect|slice|slow|flight|chirp|filter|shear|csr|streak|crest|gated|choice|lengthen|couple|drop|downhill|size|switch2|join|transport|under|up|match|dc7|wall|injected)$/.test(id)?31:21};
const ring={part:'ring',state:sp8State,text:sp8Text,reading:sp8Reading,plot:sp8Plot,
 duration:id=>/-(bp3|bump|cell|lssa|lssd|close|first|decay|merge|pattern|gap|station|phase|balance|quadrants|nrs|swing|waves|resonance|isolated|time)$/.test(id)?34:23};
const end={part:'end',world:nrsWorld,dir:nrsDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Gate|Select|Inner|Fold|Target|Nucleus|Pair|Prompt|Decay|Beat|Wave|Cascade|Window|Stack|Hist|Search|Energy|Close/.test(id)?35:24};
const groups=[
 {...feed,system:'gun',ids:feedStages.slice(0,13)},
 {...feed,system:'li',ids:feedStages.slice(13,40)},
 {...feed,system:'xs',ids:feedStages.slice(40,57)},
 {...feed,system:'tie',ids:feedStages.slice(57,74)},
 {...feed,system:'septa',ids:feedStages.slice(74)},
 {...ring,system:'inj',ids:sp8Stages.slice(0,12)},
 {...ring,system:'cell',ids:sp8Stages.slice(12,28)},
 {...ring,system:'rf',ids:sp8Stages.slice(28,36)},
 {...ring,system:'u20',ids:sp8Stages.slice(36)},
 {...end,system:'mono',ids:endStages.slice(0,14)},
 {...end,system:'iron',ids:endStages.slice(14,25)},
 {...end,system:'count',ids:endStages.slice(25,32)},
 {...end,system:'fit',ids:endStages.slice(32)}
];

export const sp8={
 ...routeClock(groups,{focus:[-346,0,-189],direction:unit([.202,1,.774]),distance:1220,span:1782}),
 id:'spring-8',name:'SPring-8',kicker:'RIKEN / JASRI / HARIMA / JAPAN',detailLimit:918,
 copy:{
  title:pair("SPring-8 · Light after the flash","SPring-8 · 闪光之后的信号"),
  chart:pair("BL35XU · Nuclear resonance","BL35XU · 核共振"),
  overview:pair("What can we see between X-ray pulses?","两次 X 射线脉冲之间能看见什么？"),
  about:pair("Ride an 8 GeV injection pulse from SACLA to SPring-8. Follow an isolated bunch to BL35XU and let the prompt flash pass. In the quiet interval, count delayed photons and recover an energy splitting from the spacing of the beats.","跟随 8 GeV 注入脉冲从 SACLA 进入 SPring-8。追踪孤立束团在 BL35XU 产生的 X 射线，等瞬发闪光过去，记录随后抵达的光子，再从拍频间隔反推能级分裂。"),
  chain:'SACLA → XSBT → 8 GeV → BL35XU',
  systems:{gun:pair("SACLA · SOURCE","SACLA · 电子源"),li:pair("SACLA · LINAC","SACLA · 直线加速器"),xs:pair("XSBT · 8 GeV","XSBT · 8 GeV"),tie:pair("XSBT · JUNCTION","XSBT · 汇合段"),septa:pair("SEPTA · DC5–8","切割磁铁 · 5–8"),inj:pair("C01 · INJECTION","C01 · 注入"),cell:pair("48 SECTIONS","48 个区段"),rf:pair("4 RF STATIONS","4 组射频站"),u20:pair("BL35XU · 20 mm","BL35XU · 20 mm"),mono:pair("BL35XU · NRS1","核共振光路 · NRS1"),iron:pair("⁵⁷Fe · DELAY","铁-57 · 延迟辐射"),count:pair("APD · TIMING","雪崩光电二极管"),fit:pair("QUANTUM BEATS","量子拍频")},
  captions:{gun:pair("Gate timing enlarged","门控时间放大"),li:pair("Injection pulse · 200 pC example","注入工况 · 200 pC 示例"),xs:pair("Transfer bends reconstructed","输运线偏转近似重建"),tie:pair("9 m drop · illustrative profile","9 米高差 · 纵断面示意"),septa:pair("Transverse offsets enlarged","横向偏移放大"),inj:pair("21.7 mm input · illustrative bump","21.7 mm 入射 · 凸轨示意"),cell:pair("H mode · sampled turns","H 模式 · 圈数抽样"),rf:pair("16 MV · example balance","16 MV · 能量收支示例"),u20:pair("Transverse excursion ×16,380","横向摆幅放大 16,380 倍"),mono:pair("14.4125 keV · optics schematic","14.4125 keV · 光路示意"),iron:pair("Thin absorber · two model lines","薄吸收体 · 两条模拟谱线"),count:pair("20–300 ns · synthetic arrivals","20–300 ns · 合成到达时间"),fit:pair("140 time bins · simulated counts","140 个时间箱 · 模拟计数")}
 },
 notes:pair("The 8 GeV ring uses the SACLA linac. Its upgrade shutdown is scheduled for August 2027. The older synchrotron connection is inactive. Selected ports, individual drifts, beam dimensions and time scales are schematic. The H-mode gap is about 1,486 ns. The nested monochromator is drawn with fitted spacings. A thin absorber model uses two coherent lines and a mean lifetime of 141 ns. The 15,155 accepted tags are synthetic. The 0.52 m sample-to-detector path, threshold and gate are illustrative. The fitted splitting tests the model and does not establish an experimental uncertainty, the line ordering or the absolute energy.","8 GeV 储存环由 SACLA 直线加速器注入，原同步加速器接口不通束。计划于 2027 年 8 月停机升级。部分光口、漂移段间距、束流尺寸和时间为示意。H 模式中长间隔约 1,486 纳秒。嵌套单色器间距按光路拟合。薄吸收体采用两条相干谱线和 141 纳秒平均寿命。样品至探测器的 0.52 m 光程、阈值和时间门采用示意参数。通过门选的 15,155 个模拟时刻用于反演，不能给出实验不确定度、谱线次序或绝对能量。"),
 sources:[["RIKEN","https://www.riken.jp/en/news_pubs/news/2026/20260814_1/index.html"],["2027A","https://user.spring8.or.jp/?lang=en&p=57004"],["H mode","https://spring8.jp/en/for-users/operation-status/operation-mode-schedule/several-bunch-modes/"],["Injection","https://proceedings.jacow.org/ipac2021/papers/frxa01.pdf"],["XSBT","https://proceedings.jacow.org/napac2022/talks/thyd1_talk.pdf"],["Ring","https://spring8.jp/archive/en/about_us/whats_sp8/facilities/accelerators/storage_ring/"],["RF","https://www.pasj.jp/web_publish/pasj2025/proceedings/PDF/FRP0/FRP003.pdf"],["IDs","https://spring8.jp/archive/ja/about_us/whats_sp8/facilities/bl/sources/insertion_device/intro_insertion_devices/"],["BL35XU","https://spring8.jp/archive/wkg/BL35XU/instrument/lang-en/INS-0000000516/instrument_summary_view/"],["NRS","https://journals.iucr.org/s/issues/2002/04/00/az2009/index.html"],["Beats","https://doi.org/10.1103/PhysRevLett.57.1141"]],
 additionalPhotons:['sp8-quadrants',...sp8Stages.slice(43),...endStages.slice(0,26)],
 noElectrons:['sp8-port',...endStages],photonColour:()=>'#e69300',
 legendFor(id,l){
  if(id==='feed-clock')return [l('Reset · no bunch','复位 · 无束流'),'#d33549'];
  if(id==='sp8-sum')return [l('Gain','补能'),'#c64453'];
  if(sp8Stages.slice(0,25).includes(id))return [l('Injected','新注入'),'#df5814'];
  if(endStages.slice(19,32).includes(id))return [l('Delayed','延迟响应'),'#7142c7'];
  return null;
 },
 loadScene:async n=>{const [{mountSp8Scene},{mountFacilityScene}]=await Promise.all([import('./sp8-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSp8Scene(host,opts,mountFacilityScene);}
};
export const mountSp8=(host,options)=>mountFacilityTour(host,sp8,options);
