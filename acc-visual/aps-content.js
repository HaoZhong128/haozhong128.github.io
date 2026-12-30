import {STAGES} from './aps-time.js';
import {injectorText,injectorReading} from './aps-injector-text.js';
import {storageText,storageReading} from './aps-storage-text.js';
import {lightText,lightReading,lightPlot} from './aps-light-text.js';
import {xpcsText,xpcsReading} from './aps-xpcs-text.js';
import {injectorPlot} from './aps-injector-plots.js';
import {storagePlot} from './aps-storage-plots.js';
import {xpcsPlot} from './aps-xpcs-plots.js';
const copy={...injectorText,...storageText,...lightText,...xpcsText},pair=(en,zh)=>({en,zh});
export const apsChapters=STAGES.map(c=>{
 const [en,zh,a,b,badge]=copy[c.id];return {...c,title:pair(en,zh),copy:pair(a,b),metric:pair(badge,badge)};
});
const readings={injector:injectorReading,storage:storageReading,optics:lightReading,experiment:xpcsReading};
const plots={injector:injectorPlot,storage:storagePlot,optics:lightPlot,experiment:xpcsPlot};
export const reading=(id,s,l)=>readings[s.system](id,s,l);
export const plot=(id,s,lang)=>plots[s.system](id,s,lang);
export const apsNotes=pair(
 'This model follows the upgraded 6 GeV APS in 216-bunch brightness mode. Operating records checked on 28 December 2026 document recent user delivery. The model has no live signal. The three ring circumferences and the sequence of magnets, horizontal injection and diagnostics follow published sources. Positions between drawings are estimated. Cross sections, transverse offsets and time are enlarged or compressed separately. Four input pulses, transmission, timing error, gated BPM signals and bunch charges illustrate a swap. Skew-quadrupole coupling and harmonic bunch lengthening are qualitative models. The RF example accounts for bending-magnet losses. Only the 8-ID-I small-angle path is traced to a detector. Optical distances follow design drawings. U21 tuning, sampled rays, lens counts and the 6 µm waist illustrate one setting. The interference plot sums radiation from one electron. The synthetic XPCS example uses 64 independent Brownian scatterers, 640 frames spaced 5 ms apart, one coherent mode, a cropped 137 × 137 pixel area and an 11.5 m flight path. Edge weighting, module gaps and photon noise are omitted. The fitted diffusion coefficient can differ from the input because the sample is finite.',
 '以升级后 6 GeV APS 的 216 束团亮度模式为例。2026 年 12 月 28 日核查了近期用户供束记录，页面不读取实时信号。三座环的周长、磁铁顺序、水平交换注入和诊断位置按公开资料构建，图纸之间的站位仅为估计。元件横截面、横向偏移和时间分别示意缩放。四次叠加、传输效率、定时误差、束团电荷和门控信号为示例，斜四极耦合与谐波展束为定性模型，射频补能只计弯铁损失。只沿 8-ID-I 小角光路追踪至探测器，光学距离采用公开设计图。U21 调谐、抽样光线、透镜片数及 6 微米束腰为示意工况。相干叠加图只计算同一电子在不同周期的辐射。合成实验包含 64 个独立布朗散射体，按 5 毫秒间隔取 640 帧，使用单相干模、137 × 137 像素局部窗口和 11.5 米飞行距离。未计光斑边缘权重、模块缝隙与光子噪声。有限采样使扩散系数拟合值与输入值略有差异。');
export const apsSources=[
 ['APS · Run history','https://ops.aps.anl.gov/FillHistory.html'],
 ['APS · Site map','https://www.aps.anl.gov/Beamlines'],
 ['IPAC 2026 · Injector','https://indico.jacow.org/event/95/contributions/12379/attachments/2044/7487/TUO2M04_edited_version.pdf'],
 ['RG2 · S-band linac','https://proceedings.jacow.org/ipac2021/papers/thpab082.pdf#page=2'],
 ['PAR · RF and bunch length','https://ops.aps.anl.gov/ParParameters/parParametersse1.html'],
 ['PAR · lattice','https://ops.aps.anl.gov/ParParameters/parParametersse2.html'],
 ['Booster · 190 ms','https://ops.aps.anl.gov/BoosterParameters/BoosterParametersse1.html'],
 ['BTS · optics','https://proceedings.jacow.org/medsi2020/papers/wepb06.pdf#page=2'],
 ['NAPAC · commissioning','https://proceedings.jacow.org/napac2025/pdf/MOXP02.pdf'],
 ['IBIC · swap-out BPMs','https://proceedings.jacow.org/ibic2025/pdf/WEPMO18.pdf'],
 ['SR · parameters','https://ops.aps.anl.gov/SRparameters/SRparameters.html'],
 ['SR · magnet assemblies','https://www.aps.anl.gov/sites/www.aps.anl.gov/files/APS-Uploads/MD/AcceleratorMagnets/APSU_Storage_Ring_Magnets.pdf#page=3'],
 ['RF · sectors 36–40','https://proceedings.jacow.org/ipac2024/pdf/WEPC26.pdf'],
 ['8-ID · XPCS','https://www.aps.anl.gov/Sector-8/8-ID'],
 ['8-ID-I · equipment','https://www.aps.anl.gov/Beamlines/Beamline-Directory/243'],
 ['8-ID-I · layout','https://7id.xray.aps.anl.gov/~dufresne/Talks/169281-ClearedPDF-Nick.pdf#page=22'],
 ['APS-U · optics','https://www.aps.anl.gov/sites/www.aps.anl.gov/files/APS-Uploads/Aps-Upgrade/FDR/Chapter%204%20-%20Experimental%20Facilities.pdf#page=69'],
 ['DECTRIS · EIGER2','https://media.dectris.com/TechnicalSpecifications_EIGER2_X_CdTe_4M.pdf#page=9'],
 ['XPCS · dynamics','https://journals.iucr.org/j/issues/2022/01/00/jl5029/']
];
