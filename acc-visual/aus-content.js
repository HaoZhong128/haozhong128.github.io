import {STAGES} from './aus-time.js';
import {injectorText,injectorReading} from './aus-injector-text.js';
import {ringText,ringReading} from './aus-rings-text.js';
import {lightText,lightReading,lightPlot} from './aus-light-text.js';
import {maiaText,maiaReading} from './aus-maia-text.js';
import {injectorPlot} from './aus-injector-plots.js';
import {ringPlot} from './aus-rings-plots.js';
import {maiaPlot} from './aus-maia-plots.js';
const copy={...injectorText,...ringText,...lightText,...maiaText},pair=(en,zh)=>({en,zh});
export const ausChapters=STAGES.map(c=>{
 const [en,zh,a,b,badge]=copy[c.id];return {...c,title:pair(en,zh),copy:pair(a,b),metric:pair(badge,badge)};
});
const readings={injector:injectorReading,rings:ringReading,optics:lightReading,experiment:maiaReading};
const plots={injector:injectorPlot,rings:ringPlot,optics:lightPlot,experiment:maiaPlot};
export const reading=(id,s,l)=>readings[s.system](id,s,l);
export const plot=(id,s,lang)=>plots[s.system](id,s,lang);
export const ausNotes=pair(
 'The Australian Synchrotron is in service. ANSTO schedules a routine year-end break between user runs. Drawings set the orientation of both clockwise rings, the injector and the S05 beamline. Intermediate positions are estimated. Cross sections, transverse deflections, time and optical angles are scaled separately. Magnet counts follow the design lattice. The 103 MeV injector, energy ramp, damping, four-kicker bump and 300-bucket fill illustrate selected settings. Four RF cavities are installed. The ANSTO operating example uses three. The energy balance includes dipole radiation only. On XFM we follow the Si(111) and KB path. The 18.5 keV harmonic setting, sampled rays, monitor signals and slit adjustments are illustrative. The interference calculation follows one electron. The ore scan is inspired by a Mount Isa study. The 504 spectra and relative iron and copper intensities are synthetic. Background windows and incident monitor counts illustrate a simplified analysis. They cannot give absolute concentrations or identify minerals by themselves.',
 '澳大利亚同步辐射光源在役，年末按 ANSTO 日历例行停机。两座顺时针环、注入器和 S05 光束线的相对方位依据公开图纸，部分位置为估算。元件截面、横向偏移、时间和掠射角分别示意缩放。磁铁数目依据设计晶格。103 MeV 注入、升能与阻尼、四踢凸轨和 300 桶填充采用示例工况。储存环安装四座射频腔，ANSTO 表中运行示例使用三座。能量收支仅计弯铁辐射。XFM 选用 Si(111) 双晶和 KB 聚焦支路。18.5 keV 的谐波设置、抽样光线、监测器信号和狭缝调节均作示意。干涉计算只针对单电子。矿样扫描参考 Mount Isa 研究情境。504 个位置的能谱及铁、铜相对强度均为合成数据。相邻能窗扣本底和入射计数归一化是简化处理，无法单独确定绝对含量或矿物种类。'
);
export const ausSources=[
 ["ANSTO · Operating schedules","https://www.ansto.gov.au/operations"],
 ["ANSTO · 2025–26 annual report","https://www.ansto.gov.au/media/9655/download?inline=#page=24"],
 ["ANSTO · Accelerator systems","https://www.ansto.gov.au/accelerator-systems-overview"],
 ["APAC 2007 · Site layout","https://proceedings.jacow.org/a07/PAPERS/THZMA02.pdf"],
 ["Weber · Injector and transport","https://isa.au.dk/documentation/theses/weber08.pdf#page=18"],
 ["PAC 2007 · Booster","https://proceedings.jacow.org/p07/PAPERS/TUPMN007.PDF"],
 ["Giansiracusa · Machine and injection system","https://minerva-access.unimelb.edu.au/server/api/core/bitstreams/56f23f90-46ad-5d48-988d-b80ac2bd05f0/content#page=52"],
 ["PAC 2005 · Ring magnet inventory","https://proceedings.jacow.org/p05/PAPERS/WOAB001.PDF#page=3"],
 ["EPAC 2004 · Lattice","https://proceedings.jacow.org/e04/PAPERS/THPKF005.PDF"],
 ["PAC 2007 · RF installation","https://proceedings.jacow.org/p07/PAPERS/TUPMN052.PDF#page=2"],
 ["IBIC 2016 · Sector locations","https://proceedings.jacow.org/ibic2016/papers/wepg20.pdf#page=2"],
 ["IPAC 2019 · Four-kicker bump","https://inspirehep.net/files/675b26da9bab9de0c44f7dd9ed592d62"],
 ["ANSTO · XFM user modes","https://www.ansto.gov.au/user-access/instruments/australian-synchrotron-beamlines/x-ray-fluorescence-microscopy/beamtime"],
 ["Howard et al. · XFM optics and Maia","https://journals.iucr.org/s/issues/2020/05/00/ok5024/index.html"],
 ["Mount Isa · Microprobe study","https://doi.org/10.1080/08827508.2024.2349204"],
 ["RIKEN · X-ray energies","https://beamline.harima.riken.jp/bl26/BL45PX/Manuals/absorp.html"]
];
