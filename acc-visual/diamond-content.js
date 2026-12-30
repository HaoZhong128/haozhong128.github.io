import {STAGES} from './diamond-time.js';
import {injectorText,injectorReading} from './diamond-injector-text.js';
import {ringText,ringReading} from './diamond-rings-text.js';
import {lightText,lightReading,lightPlot} from './diamond-light-text.js';
import {rixsText,rixsReading} from './diamond-rixs-text.js';
import {injectorPlot} from './diamond-injector-plots.js';
import {ringPlot} from './diamond-rings-plots.js';
import {rixsPlot} from './diamond-rixs-plots.js';
const copy={...injectorText,...ringText,...lightText,...rixsText},pair=(en,zh)=>({en,zh});
export const diamondChapters=STAGES.map(c=>{
 const [en,zh,a,b,badge]=copy[c.id];return {...c,title:pair(en,zh),copy:pair(a,b),metric:pair(badge,badge)};
});
const readings={injector:injectorReading,rings:ringReading,optics:lightReading,experiment:rixsReading};
const plots={injector:injectorPlot,rings:ringPlot,optics:lightPlot,experiment:rixsPlot};
export const reading=(id,s,l)=>readings[s.system](id,s,l);
export const plot=(id,s,lang)=>plots[s.system](id,s,lang);
export const diamondNotes=pair(
 'This is Diamond’s 3 GeV ring before the Diamond-II upgrade. The equipment follows public plans, with fitted magnet positions and transfer lines. Beam offsets, time, magnet openings and photon paths are enlarged or compressed. The 100 ms example compresses about 189,000 turns. The per-turn RF budget includes the gain and the ideal dipole loss. Energy losses, fields and charge patterns illustrate representative operating cycles. The tour follows only I21. The HU56 trajectory is enlarged 5,200 times and wave crests are phase markers. Mirror angles and the slit image are expanded in 3D. Values on the plots use physical angles and first-order diffraction. We use a representative 0.4 m spacing in the monochromator. The sample shows a simplified copper excitation. The 57 meV phonon centre and 32,768 accepted detector events are synthetic. The tilted CCD unfolds for display. Rows are rebinned and do not correspond to individual CCD pixels. The three resolution settings compare equal counts. Actual throughput varies.',
 '演示采用 Diamond-II 升级前的 3 GeV 装置。元件参照公开平面图布置，磁铁位置与输运线为近似拟合。束流偏移、时间、磁隙及光路采用示意比例。100 毫秒的升能示例压缩了约 18.9 万圈。每圈射频供能按净升能和理想弯铁辐射相加。能量损失、场强和电荷分布用于说明典型过程。仅跟随 I21 光束线。HU56 电子横向位移放大 5200 倍，波峰用于标记相位。三维画面放大了镜面角度和狭缝处的色散，图表按物理角度和一级衍射计算。预镜与光栅相距 0.4 米为示例。晶体部分简化了铜的激发过程。57 毫电子伏的声子峰心和 32768 次有效探测事件为合成示例。倾斜的 CCD 为展示而展开。显示行经过重新分组，不对应单个 CCD 像素。三种分辨率按相同计数比较，实际通量会有差异。');
export const diamondSources=[
 ["Diamond · Operating calendars","https://www.diamond.ac.uk/Users.html"],
 ["Diamond · User call and proposal periods","https://www.diamond.ac.uk/Users/Apply-for-Beamtime.html"],
 ["Diamond · December 2026 upgrade update","https://www.diamond.ac.uk/Home/Events/2026/Diamond-User-webinar-December-2026.html"],
 ["Diamond · User storage ring and filling pattern","https://www.diamond.ac.uk/Science/Machine.html"],
 ["PAC 2007 · Original site plan","https://proceedings.jacow.org/p07/TALKS/MOYKI02_TALK.PDF"],
 ["Martin · Booster and storage ring layout","https://indico.psi.ch/event/6972/contributions/16589/attachments/13883/18599/LER_injection_2019_Martin.pdf"],
 ["Diamond · Thermionic source and accelerating sections","https://www.diamond.ac.uk/Science/Machine/Components/linac.html"],
 ["EPAC 2006 · Bunching and wall current monitor","https://proceedings.jacow.org/e06/PAPERS/THPCH167.pdf"],
 ["PAC 2007 · 100 MeV injector and transfer lines","https://proceedings.jacow.org/p07/PAPERS/TUPMN086.PDF"],
 ["EPAC 2006 · Booster commissioning","https://proceedings.jacow.org/e06/PAPERS/THPLS029.pdf"],
 ["LINAC 2004 · Bunchers, travelling wave sections and solenoids","https://proceedings.jacow.org/l04/PAPERS/MOP21.PDF"],
 ["EPAC 2006 · Injection and extraction pulsed magnets","https://proceedings.jacow.org/e06/PAPERS/THPLS028.pdf"],
 ["Patel et al. · Insertion devices and VMXm","https://proceedings.jacow.org/ipac2017/papers/tupab116.pdf"],
 ["EPAC 2008 · Transport to the storage ring","https://proceedings.jacow.org/e08/papers/wepc057.pdf"],
 ["Booster transfer line · Existing quadrupole doublets","https://inspirehep.net/files/72c20cc91ba9c04b251b352de56f6b85#page=3"],
 ["EPAC 2006 · Main magnets","https://proceedings.jacow.org/e06/PAPERS/WEPLS067.pdf"],
 ["Diamond · Off-axis top-up with the DDBA","https://publications.diamond.ac.uk/pubman/downloadpublicationdocument?publicationDocumentId=2430"],
 ["Bartolini et al. · The double DBA cell","https://publications.diamond.ac.uk/pubman/downloadpublicationdocument?publicationDocumentId=2312"],
 ["Diamond · Two normal and two superconducting cavities","https://publications.diamond.ac.uk/pubman/downloadpublicationdocument?publicationDocumentId=2553"],
 ["ESLS 2025 · Machine review","https://indico.synchrotron-soleil.fr/event/140/contributions/725/attachments/379/578/ESLS2025_Diamond.pdf"],
 ["Zhou et al. · I21 optical layout and Cu L₃ measurements","https://journals.iucr.org/s/issues/2022/02/00/rv5159/index.html"],
 ["I21 · Spot size and resolution at 930 eV","https://www.diamond.ac.uk/Instruments/Magnetic-Materials/I21/Facility-Specification.html"],
 ["I21 · Beamline diagram","https://www.diamond.ac.uk/Instruments/Magnetic-Materials/I21/Beamline-Schematic.html"]
];
