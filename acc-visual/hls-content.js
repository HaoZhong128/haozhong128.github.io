import {STAGES} from './hls-time.js';
import {linacText,linacReading} from './hls-linac-text.js';
import {linacPlot} from './hls-linac-plots.js';
import {transferText,transferReading} from './hls-transfer-text.js';
import {transferPlot} from './hls-transfer-plots.js';
import {injectionText,injectionReading} from './hls-injection-text.js';
import {injectionPlot} from './hls-injection-plots.js';
import {ringText,ringReading} from './hls-ring-text.js';
import {ringPlot} from './hls-ring-plots.js';
import {lightText,lightReading} from './hls-light-text.js';
import {lightPlot} from './hls-light-plots.js';
import {vuvText,vuvReading} from './hls-vuv-text.js';
import {vuvPlot} from './hls-vuv-plots.js';
import {tofText,tofReading} from './hls-tof-text.js';
import {tofPlot} from './hls-tof-plots.js';
const pair=(en,zh)=>({en,zh}),copy={...linacText,...transferText,...injectionText,...ringText,...lightText,...vuvText,...tofText};
export const hlsChapters=STAGES.map(c=>{
 const [en,zh,a,b,badge]=copy[c.id];return {...c,title:pair(en,zh),copy:pair(a,b),metric:pair(badge,badge)};
});
const readings={linac:linacReading,transfer:transferReading,injection:injectionReading,ring:ringReading,light:lightReading,optics:vuvReading,experiment:tofReading},plots={linac:linacPlot,transfer:transferPlot,injection:injectionPlot,ring:ringPlot,light:lightPlot,optics:vuvPlot,experiment:tofPlot};
export const reading=(id,s,l)=>readings[s.system](id,s,l);
export const plot=(id,s,lang)=>plots[s.system](id,s,lang);
export const hlsNotes=pair(
 'The model follows the existing 800 MeV Hefei Light Source. The 2024 engineering report gives about 74.5 m from gun to switch and 55 m of transfer line. The rise is fitted to a floor-height difference of about 2.9 m. The ring has a circumference of 66.13 m. Injection, magnet positions, ports and mirror spacings are fitted to published diagrams. Only BL03U is traced through a detailed experiment. The other ten beamlines show their locations and representative equipment. The 500 mA fill with 35 and 2 bunches comes from a 2026 measurement. Individual charges, feedback, timing, drift and capture fractions are illustrative. The BL03U source uses an ideal helical field. Electron excursions are enlarged 360 times, slit height and dispersion 18 times. Particle sizes and time scales vary by scene. Synthetic ion spectra use published thresholds with illustrative intensities and ion optics. An illustrative 20 meV step and 0.85 μs readout delay link each scan point to its detector response. The curves alone cannot determine a unique mixture.',
 '本模型对应在役的 800 MeV 合肥光源。按 2024 年工程报告，从枪到开关磁铁约 74.5 m，输运线约 55 m。抬升高度参考约 2.9 m 的地坪高差。储存环周长 66.13 m。进束路径、磁铁位置、光口和镜距按公开图纸拟合。BL03U 展开到实验内部，其余十条线站展示相对位置和代表性设备。500 mA、35＋2 束团分串取自 2026 年测量，逐束电荷、轨道反馈、时序、漂移和俘获比例为示意。BL03U 采用理想螺旋场，横向摆幅放大 360 倍，狭缝高度和色散放大 18 倍。各段粒子大小和时间分别缩放。质谱由公开电离阈值、示例强度和离子光学参数合成，逐步扫能取 20 毫电子伏步长，抵达探测器后另加 0.85 微秒读出延迟，两者均为演示值。这组曲线无法单独确定混合物组成。'
);
export const hlsSources=[
 ["NSRL · User schedule","https://www.nsrl.ustc.edu.cn/42103/list.htm"],
 ["USTC · 2026 operation review","https://www.nsrl.ustc.edu.cn/2026/1221/c41788a763181/page.htm"],
 ["HLS-II · Engineering report and layout","https://www.nsrl.ustc.edu.cn/_upload/article/files/fa/bc/50affa494b6a9baab5d212da8126/c4ddbc0f-2ca0-4610-bbdc-3188d72a1bfe.pdf#page=73"],
 ["NSRL · Linac","https://www.nsrl.ustc.edu.cn/41854/list.htm"],
 ["100 kV thermionic gun and 45-cell buncher","https://proceedings.jacow.org/LINAC2014/papers/thpp139.pdf#page=2"],
 ["Linac energy measurements · Three BPMs","https://www.hplpb.com.cn/cn/article/pdf/preview/10.11884/HPLPB202335.230144.pdf#page=3"],
 ["Injection and ring magnets","https://proceedings.jacow.org/IPAC2014/papers/tupro097.pdf"],
 ["Vertical displacement · Alignment survey","https://files.sciengine.com/pdfs/0253-3219/3CBEE9DFADE04B4C89984D2EE2BD9CF7.pdf#page=2"],
 ["HLS-II · Lattice and instrumentation","https://indico.slri.or.th/event/22/contributions/137/attachments/69/181/S6%20-%20ACC%20Facilities%20of%20USTC-2025.08.06.pdf#page=10"],
 ["Linac and ring · Beam position monitors","https://www.i-tech.si/wp-content/uploads/2023/07/INTRODUCTION-OF-THE-BPM-SYSTEM-IN-HLS-II-STORAGE-RING-AND-APPLICATION-RESEARCH-Junhao-Wei_compressed-1.pdf#page=4"],
 ["NSRL · Storage ring","https://www.nsrl.ustc.edu.cn/41855/list.htm"],
 ["Local bump and septum","https://proceedings.jacow.org/IPAC2013/papers/mopwa013.pdf#page=1"],
 ["Bump leakage and turn-by-turn response","https://inspirehep.net/files/efb73d48659e326145aaaeb902a9226c#page=1"],
 ["2026 · Installed four-kicker bump and proposed alternative","https://chinarxiv.org/items/chinaxiv-202602.00190"],
 ["Lattice and radiation damping","https://proceedings.jacow.org/ipac2024/pdf/WEPC37.pdf"],
 ["2026 · Time-resolved 35 + 2 fill pattern","https://indico.jacow.org/event/95/contributions/14025/attachments/2157/8077/MOP6636_edited_version.pdf#page=3"],
 ["Harmonic cavity and beam lifetime","https://doi.org/10.1007/s41365-018-0497-7"],
 ["RF systems","https://proceedings.jacow.org/ipac2016/papers/mopow054.pdf"],
 ["BPM response","https://inspirehep.net/files/8c88891c8f098b48680b46b1571905f3"],
 ["Beamline map","https://www.nsrl.ustc.edu.cn/_upload/article/files/fa/bc/50affa494b6a9baab5d212da8126/c4ddbc0f-2ca0-4610-bbdc-3188d72a1bfe.pdf#page=67"],
 ["NSRL · Operating beamlines","https://www.nsrl.ustc.edu.cn/41856/list.htm"],
 ["BL05U-B · Resonant soft X-ray scattering","https://lssf.cas.cn/xwzx/zyxw/202603/t20260310_5103789.html"],
 ["BL03U · Parameters","https://www.nsrl.ustc.edu.cn/41859/list.htm"],
 ["Zhou et al. · VUV optics and reflectron TOF","https://journals.iucr.org/s/issues/2016/04/00/vv5130/"],
 ["NIST · Allene ionization energy","https://webbook.nist.gov/cgi/cbook.cgi?ID=C463490&Mask=20#Ion-Energetics"],
 ["NIST · Propyne ionization energy","https://webbook.nist.gov/cgi/cbook.cgi?ID=C74997&Mask=20#Ion-Energetics"]
];
