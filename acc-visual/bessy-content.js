import {STAGES} from './bessy-time.js';
import {injectorText,injectorReading} from './bessy-injector-text.js';
import {ringText,ringReading} from './bessy-rings-text.js';
import {lightText,lightReading,lightPlot} from './bessy-light-text.js';
import {speemText,speemReading} from './bessy-speem-text.js';
import {injectorPlot} from './bessy-injector-plots.js';
import {ringPlot} from './bessy-rings-plots.js';
import {speemPlot} from './bessy-speem-plots.js';
const copy={...injectorText,...ringText,...lightText,...speemText},pair=(en,zh)=>({en,zh});
export const bessyChapters=STAGES.map(c=>{
 const [en,zh,a,b,badge]=copy[c.id];return {...c,title:pair(en,zh),copy:pair(a,b),metric:pair(badge,badge)};
});
const readings={injector:injectorReading,rings:ringReading,optics:lightReading,experiment:speemReading};
const plots={injector:injectorPlot,rings:ringPlot,optics:lightPlot,experiment:speemPlot};
export const reading=(id,s,l)=>readings[s.system](id,s,l);
export const plot=(id,s,lang)=>plots[s.system](id,s,lang);
export const bessyNotes=pair(
 'BESSY II operates at a nominal 1.7 GeV. The HZB schedule lists user shifts and maintenance breaks. The model uses the 50 MeV linac commissioned in 2011. The two clockwise orbits and their relative positions follow published plans. Local offsets, flight times, turn counts and cross sections are rescaled. The booster ramp uses a published 1.72 GeV extraction example. Small bends near septa fit the drawings. The storage lattice shows the base magnet inventory and the extra EMIL quadrupole. The four main RF cavities replace 280 keV per turn in the example. Three new harmonic cavities were reported installed in 2026 and are omitted from this operating example. The 373 occupied buckets are normalized to 300 mA. A 0.34 nC pulse at 98% injection efficiency illustrates top-up. Only the UE49-PGMa branch is traced. The illustrated row shifts and field amplitudes set the resonance, with 90% circular polarization chosen separately. PGM internal spacing and ray samples are illustrative. The 30 µm slit is a selected setting. The unfolded electron column models two imaging lenses. The 5 µm field, 256 × 256 grid, 30 nm blur, two exposures and magnetic domains are synthetic. A single incidence direction measures only one magnetization projection.',
 'BESSY II 标称能量为 1.7 GeV，用户运行与例行停机时段见 HZB 日历。模型采用 2011 年投用的 50 MeV 直线注入器。两环的顺时针轨道和相对位置依据公开总图，局部横向偏移、时间、圈数与元件截面分别缩放。增强器采用文献中 1.72 GeV 引出的实例，切割磁铁附近部分弯角按图拟合。储存环含基准晶格和 EMIL 的额外四极铁。四座主腔按每圈补回 280 keV 演示。2026 年新安装的三座高次谐波腔未计入本例。373 个有束流的射频桶按 300 mA 归一化，补注示例取 0.34 nC、98% 注入效率。光路仅展示 UE49-PGMa 支路。磁排位移和场强用于演示共振条件，90% 圆偏振度另行选定。单色器内部距离、光线抽样为示意，出口狭缝示例为 30 微米。显微镜采用展开的双透镜电子光柱。5 微米视场、256 × 256 采样、30 纳米模糊、两次曝光及磁畴均为合成示例。单一入射方向只能得到磁化的一个投影。'
);
export const bessySources=[
 ["HZB · Operations calendar","https://www.helmholtz-berlin.de/user/apply-for-beamtime/proposal-submission/beamtime-schedule_en.html"],
 ["HZB · 2026 RF installation","https://www.helmholtz-berlin.de/pubbin/news_seite?nid=35306&seitenid=&sprache=en"],
 ["HZB · Operating modes","https://www.helmholtz-berlin.de/forschung/oe/be/operation-accelerator/betriebsmodi_en.html"],
 ["Kramer · Survey drawings and lattice","https://people.physik.hu-berlin.de/~fkramer/content/pubs/20160831_master_thesis.pdf"],
 ["IPAC 2011 · Linac acceptance","https://proceedings.jacow.org/IPAC2011/papers/thpc108.pdf"],
 ["IPAC 2010 · Injector dynamics","https://proceedings.jacow.org/IPAC10/papers/wepea009.pdf"],
 ["IPAC 2016 · Injector upgrades","https://proceedings.jacow.org/ipac2016/papers/wepow007.pdf"],
 ["IPAC 2024 · Booster BPMs","https://www.helmholtz-berlin.de/pubbin/oai_publication?ID=113078&VT=1"],
 ["PAC 1995 · Injection and extraction","https://epaper.kek.jp/p95/ARTICLES/WAQ/WAQ17.PDF"],
 ["EPAC 2006 · Transfer line","https://epaper.kek.jp/e06/PAPERS/TUPCH009.PDF"],
 ["IPAC 2024 · Conventional and nonlinear injection","https://proceedings.jacow.org/ipac2024/pdf/THPR35.pdf"],
 ["PAC 1997 · Magnet inventory","https://proceedings.jacow.org/pac97/papers/pdf/4B004.PDF"],
 ["IPAC 2016 · EMIL and RF","https://proceedings.jacow.org/ipac2016/papers/wepow012.pdf"],
 ["Kuske et al. · Energy loss and RF","https://www.helmholtz-berlin.de/pubbin/oai_publication?ID=102925&VT=1"],
 ["HZB · Active devices","https://helmholtz-berlin.de/user/infrastructure-at-hzb/bessy-ii/beamlines---stations/beamlines--devices_en.html"],
 ["HZB · UE49","https://helmholtz-berlin.de/forschung/oe/wi/undulators/geraete/ue49_en.html"],
 ["HZB · UE49-PGMa","https://www.helmholtz-berlin.de/pubbin/igama_output?gid=1638&modus=einzel&sprache=en&typoid="],
 ["HZB · SPEEM","https://www.helmholtz-berlin.de/pubbin/igama_output?gid=2508&modus=einzel&sprache=en&typoid=80196"],
 ["JLSRF · SPEEM optics","https://www.helmholtz-berlin.de/pubbin/oai_publication?ID=90690&VT=1"],
 ["HZB · Polarized flux","https://www.helmholtz-berlin.de/pubbin/igama_output?modus=datei&did=493"],
 ["Griggs et al. · XMCD-PEEM","https://www.helmholtz-berlin.de/pubbin/oai_publication?ID=113246&VT=1"]
];
