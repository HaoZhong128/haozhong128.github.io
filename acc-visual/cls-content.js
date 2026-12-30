import {STAGES} from './cls-time.js';
import {injectorText,injectorReading} from './cls-injector-text.js';
import {ringText,ringReading} from './cls-rings-text.js';
import {lightText,lightReading,lightPlot} from './cls-light-text.js';
import {ctText,ctReading} from './cls-ct-text.js';
import {injectorPlot} from './cls-injector-plots.js';
import {ringPlot} from './cls-rings-plots.js';
import {ctPlot} from './cls-ct-plots.js';
const copy={...injectorText,...ringText,...lightText,...ctText},pair=(en,zh)=>({en,zh});
export const clsChapters=STAGES.map(c=>{
 const [en,zh,a,b,badge]=copy[c.id];return {...c,title:pair(en,zh),copy:pair(a,b),metric:pair(badge,badge)};
});
const readings={injector:injectorReading,rings:ringReading,optics:lightReading,experiment:ctReading};
const plots={injector:injectorPlot,rings:ringPlot,optics:lightPlot,experiment:ctPlot};
export const reading=(id,s,l)=>readings[s.system](id,s,l);
export const plot=(id,s,lang)=>plots[s.system](id,s,lang);
export const clsNotes=pair(
 'This model follows the 152 MeV return-to-service setting documented in 2026. The linac design goal is 250 MeV. CLS normally schedules a winter break. The underground line rises by 6.582 m to a 102.528 m booster. Both rings follow the injection drawing. Local distances, bending lengths, orbit offsets, secondary insertion devices and elapsed times are schematic. Horizontal excursions are magnified near extraction (×5) and storage injection (×4). Charge, tune corrections and timing waveforms are examples. S05 is shown at 3.7 T with 25 main and two end poles. The radiation curve is the peak-field bending spectrum. Filter transmission uses NIST mass attenuation data and representative densities. Only the 05ID-2 Mono1 line is followed. A central-ray construction shows the 16 mm vertical offset upwards. Optical housings, crystal curvature, cooling and the beam stop are illustrative. A folded camera is represented by an equivalent straight lens path. The synthetic cell uses a parallel-beam absorption model. It reconstructs one slice from 180 angles and 176 channels. The published scan used 700 projections at each of nine heights. Phase retrieval and fluid motion are omitted.',
 '采用 2026 年调试报告所述的 152 MeV 恢复供束设置，直线设计目标为 250 MeV。CLS 年末有例行停机。地下输运线抬升 6.582 m，进入周长 102.528 m 的增强器。双环参考注入总图，局部距离、磁长、轨道偏移、其他插入件和时间均作示意。增强器引出和储存环注入附近的水平偏移分别放大 5 倍和 4 倍。电荷、工作点校正和定时波形为示例。S05 采用 3.7 T 工况，含 25 个主极和两个端极。谱线表示峰值场处单次弯转的辐射谱。滤片透射率按 NIST 质量衰减系数和代表性密度估算。仅跟随 05ID-2 的 Mono1 光路，按中心光线把 16 mm 竖直偏移画向上方。光学支架、弯晶曲率、冷却及吸收器位置为示意，相机按等效直线光路展开。合成电芯按平行束吸收模型计算，以 180 个角度、176 个通道重建一层，原实验在 9 个高度分别采集 700 幅投影。未模拟相位恢复和液体运动。');
export const clsSources=[
 ["CLS · Return to operation","https://www.lightsource.ca/documents/operations-update-2025.pdf"],
 ["CLS · Operating cycles 42 and 43","https://www.lightsource.ca/users/operations-schedule.php"],
 ["CLS · Ring parameters and insertion devices","https://www.lightsource.ca/facilities/machine.php"],
 ["Le Pimpec et al. · 2026 injector and the 152 MeV setting","https://doi.org/10.3390/instruments10010017"],
 ["IPAC 2026 · Retuning booster injection","https://doi.org/10.18429/JACoW-IPAC2026-TUP2355"],
 ["EPAC 2004 · Injection layout and timing","https://proceedings.jacow.org/e04/PAPERS/THPKF008.PDF"],
 ["IPAC 2021 · Optical transition radiation and halo scraping","https://proceedings.jacow.org/ipac2021/papers/wepab120.pdf"],
 ["PAC 2001 · Booster structure","https://proceedings.jacow.org/p01/PAPERS/FPAH117.PDF"],
 ["IPAC 2023 · Replacement linac","https://proceedings.jacow.org/ipac2023/pdf/TUPL108.pdf"],
 ["IPAC 2018 · Booster recommissioning","https://proceedings.jacow.org/ipac2018/papers/tupmf039.pdf"],
 ["Hunchak · Injection dynamics","https://harvest.usask.ca/server/api/core/bitstreams/b04a38ea-82c7-44b2-91a8-6ff16d2df2ca/content"],
 ["IBIC 2023 · Tune measurement and correction","https://proceedings.jacow.org/ibic2023/papers/mop037.pdf"],
 ["PAC 2003 · Storage lattice","https://proceedings.jacow.org/p03/PAPERS/TOPA001.PDF"],
 ["CLS · BMIT","https://www.lightsource.ca/facilities/beamlines/cls/beamlines/bmit.php"],
 ["BMIT · Operating modes","https://bmit.lightsource.ca/biomedical-imaging-and-therapy-facility/tech-info"],
 ["NRC · Beamline plan","https://cirms.org/wp-content/uploads/cirms2022/presentations/monday/CIRMS2022_Elgamal_Calorimetry.pdf"],
 ["Wysokinski et al. · BMIT-ID","https://doi.org/10.1063/1.4952805"],
 ["BINP · Superconducting wiggler","https://inspirehep.net/files/24b1c57374485e7aee42599c32c6c9cc"],
 ["Gasilov et al. · Heat load and filters","https://journals.iucr.org/s/issues/2024/05/00/ye5043/"],
 ["Wysokinski et al. · Laue crystal geometry","https://journals.iucr.org/s/issues/2018/05/00/ig5058/index.html"],
 ["MEDSI 2025 · Monochromator assembly","https://proceedings.jacow.org/medsi2025/pdf/WEP28.pdf"],
 ["Bond et al. · Operando CT of cylindrical cells","https://doi.org/10.1149/1945-7111/adba8f"],
 ["NIST · Be attenuation","https://physics.nist.gov/PhysRefData/XrayMassCoef/ElemTab/z04.html"],
 ["NIST · C attenuation","https://physics.nist.gov/PhysRefData/XrayMassCoef/ElemTab/z06.html"],
 ["NIST · Si attenuation","https://physics.nist.gov/PhysRefData/XrayMassCoef/ElemTab/z14.html"]
];
