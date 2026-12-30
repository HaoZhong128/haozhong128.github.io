import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './soleil-time.js';
import {feedStages,feedState} from './soleil-feed.js';
import {feedText,feedReading} from './soleil-feed-text.js';
import {feedPlot} from './soleil-feed-plots.js';
import {soleilStages,soleilState} from './soleil-ring.js';
import {soleilText,soleilReading} from './soleil-ring-text.js';
import {soleilPlot} from './soleil-ring-plots.js';
import {endStages,endState} from './soleil-end.js';
import {endText,endReading} from './soleil-end-text.js';
import {endPlot} from './soleil-end-plots.js';
import {desirWorld,desirDirection} from './soleil-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/-(grid|clean|rf|velocity|catch|phase|loading|pulse|divide|firstsept|kickin|missing|lattice|harmonic|ramp|top|fast|bumped|screen|scan|flight|induce|endfoil)$/.test(id)?32:21};
const ring={part:'ring',state:soleilState,text:soleilText,reading:soleilReading,plot:soleilPlot,
 duration:id=>/-(bump|achromat|quarter|canted|turn|return|release|cool|train|replenish|cm|phase|power|ledger|desirs|vertical|helicity|add|angular)$/.test(id)?34:23};
const end={part:'end',world:desirWorld,dir:desirDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Pair|Switch|Cell|Absorb|Split|Mobile|Delay|Laser|Rejoin|Fringe|Envelope|Scan|FT|Divide|Window|Position|Compare|Close/.test(id)?36:24};
const groups=[
 {...feed,system:'li',ids:feedStages.slice(0,23)},
 {...feed,system:'lb',ids:feedStages.slice(23,33)},
 {...feed,system:'bo',ids:feedStages.slice(33,49)},
 {...feed,system:'lt',ids:feedStages.slice(49)},
 {...ring,system:'inject',ids:soleilStages.slice(0,7)},
 {...ring,system:'cell',ids:soleilStages.slice(7,27)},
 {...ring,system:'rf',ids:soleilStages.slice(27,38)},
 {...ring,system:'hu',ids:soleilStages.slice(38)},
 {...end,system:'desirs',ids:endStages.slice(0,9)},
 {...end,system:'gas',ids:endStages.slice(9,16)},
 {...end,system:'fts',ids:endStages.slice(16,24)},
 {...end,system:'fft',ids:endStages.slice(24)}
];

export const soleil={
 ...routeClock(groups,{focus:[-13,0,56],direction:unit([-.138,1,.761]),distance:221,span:251}),
 id:'soleil',name:'SOLEIL',kicker:'SYNCHROTRON SOLEIL / SAINT-AUBIN / FRANCE',detailLimit:239,
 copy:{
  title:pair("SOLEIL · From a fringe to a spectrum","SOLEIL · 从干涉条纹到吸收谱"),
  chart:pair("DESIRS · VUV spectroscopy","DESIRS · 真空紫外光谱"),
  overview:pair("How can a single diode distinguish wavelengths?","一只二极管如何分辨不同波长？"),
  about:pair("Follow the HELIOS linac and booster to the 2.75 GeV ring. At DESIRS, pass vacuum ultraviolet light through nitrogen. Watch a roof mirror move and reconstruct the missing wavelengths from the signal that reaches one detector.","从 HELIOS 直线加速器和增强器进入 2.75 GeV 储存环。在 DESIRS，让真空紫外光穿过氮气。观察屋脊镜移动时探测信号怎样变化，再从干涉图还原被氮气吸收的波长。"),
  chain:'100 MeV → 2.75 GeV → DESIRS · 100 nm',
  systems:{li:pair("HELIOS · 100 MeV","HELIOS · 100 MeV"),lb:pair("LT1","低能输运线 LT1"),bo:pair("BOOSTER · 3 Hz","增强器 · 3 Hz"),lt:pair("EXTRACTION · LT2","引出与 LT2 输运"),inject:pair("INJECTION · SDL01","注入 · SDL01"),cell:pair("16 CELLS","16 个双弯单元"),rf:pair("RF · 352 MHz","超导射频 · 352 MHz"),hu:pair("SDL05 · HU640","SDL05 · HU640"),desirs:pair("DESIRS · 100 nm","DESIRS · 100 nm"),gas:pair("N₂ · ABSORPTION","氮气吸收池"),fts:pair("INTERFEROMETER","波前分割干涉仪"),fft:pair("SPECTRUM","傅里叶变换与吸收谱")},
  captions:{li:pair("Gate timing enlarged · model train","门宽放大 · 模拟束列"),lb:pair("Reconstructed apertures","孔径与屏像示意"),bo:pair("184 RF buckets · selected turns","184 个射频桶 · 圈数抽样"),lt:pair("Screen intercepts a separate pulse","诊断屏单独拦截一次脉冲"),inject:pair("21 mm example · bump enlarged","21 mm 示例 · 凸轨放大"),cell:pair("Linear optics · times compressed","一阶光学 · 时间压缩"),rf:pair("3 MV design example","3 MV 设计工况"),hu:pair("Vertical excursion ×437","竖直位移放大 437 倍"),desirs:pair("VUV shown in false colour","真空紫外光以伪彩色表示"),gas:pair("Three synthetic R(0) lines","三条合成 R(0) 谱线"),fts:pair("Two rays · displacement enlarged","代表光路 · 位移放大"),fft:pair("16,385 samples · simulated data","16,385 个采样点 · 模拟数据")}
 },
 notes:pair("The operating SOLEIL ring is reconstructed from published lattice and magnet data. Selected ports, effective lengths, the four-kicker bump and time scales are illustrative. The 500 mA uniform-fill table lists 2.80 MV. The two cryomodules illustrate a separate 3 MV case. RF demand includes ramping and radiation. The folded light path measures 47.7 m. Beam separation is schematic. The moving roof follows the simulated optical delay at half its value. Three nitrogen line centres come from published energy levels. Widths, depths, interferograms and noise are synthetic. The shortened scan and fitted centres illustrate spectral recovery and do not measure DESIRS resolution.","在役 SOLEIL 环按公开磁格和磁铁资料重建。代表性光口、等效磁长、四踢磁铁凸轨与时间尺度为示意。500 mA 均匀填充参数表列 2.80 MV，两台低温模组另取 3 MV 工况演示。增强器逐圈能量需求包括升能与辐射损失。折返光路的光程为 47.7 米，光线间隔为示意，移动镜位移取示例光程差的一半。三条氮气谱线的中心依据已发表能级，线宽、吸收深度、干涉图与噪声均为合成。缩短的扫描与谱线拟合用于说明反演过程，不能衡量 DESIRS 实际分辨率。"),
 sources:[["SOLEIL · Users","https://www.synchrotron-soleil.fr/en/users/current-call-proposals"],["HELIOS","https://proceedings.jacow.org/e06/PAPERS/TUPCH112.pdf"],["Booster","https://proceedings.jacow.org/e06/PAPERS/THPLS008.pdf"],["Kickers","https://proceedings.jacow.org/e06/PAPERS/THPLS099.pdf"],["LT2","https://github.com/atcollab/MML/tree/c49a4b4da30a98a882b486b5ed269fa2f6ad5f13/machine/Soleil/LT2"],["Ring","https://www.synchrotron-soleil.fr/en/research/sources-and-accelerators/parameters-accelerators-storage-ring"],["RF","https://www.synchrotron-soleil.fr/en/research/sources-and-accelerators/parameters-accelerators-storage-ring/parameters-rf-system"],["Fill","https://www.synchrotron-soleil.fr/en/research/sources-and-accelerators/electron-beam-parameters/bunch-length"],["Lattice","https://github.com/atcollab/at/blob/master/machine_data/soleil.m"],["HU640","https://www.synchrotron-soleil.fr/en/news/new-optics-soleil-storage-ring"],["DESIRS","https://www.synchrotron-soleil.fr/en/beamlines/desirs"],["FTS","https://www.synchrotron-soleil.fr/sites/default/files/lignes_de_lumieres/desirs/ndo_naturephotonics2011_fts_0.pdf#page=2"],["VUV FT","https://journals.iucr.org/s/issues/2016/04/00/ve5054/"],["N₂","https://www.nat.vu.nl/~wimu/Publications/Niu-Synch-900.pdf#page=4"]],
 additionalPhotons:['soleil-tangent','soleil-canted','soleil-wsv',...soleilStages.slice(43),...endStages.slice(0,24)],
 noElectrons:['soleil-port',...endStages],photonColour:id=>endStages.includes(id)?'#734bc7':'#e69300',
 legendFor(id,l){
  if(soleilStages.slice(0,25).includes(id))return [l('Injected','新注入'),'#df5814'];
  if(id==='dsLaser'||id==='dsSteps')return [l('He–Ne','氦氖激光'),'#df4744'];
  if(endStages.slice(16,24).includes(id))return [l('Return arm','返回光束'),'#d23875'];
  return null;
 },
 loadScene:async n=>{const [{mountSoleilScene},{mountFacilityScene}]=await Promise.all([import('./soleil-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSoleilScene(host,opts,mountFacilityScene);}
};
export const mountSoleil=(host,options)=>mountFacilityTour(host,soleil,options);
