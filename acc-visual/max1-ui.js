import {mountFacilityTour} from './facility-tour.js';
import {R1} from './maxiv-orbit.js';
import {tour,pair,linacLegend,lab,commonSources} from './maxiv-tour.js';
import {smallStages,smallState} from './maxiv-small.js';
import {smallText,smallReading} from './maxiv-small-text.js';
import {smallPlot} from './maxiv-small-plots.js';
import {blochWorld,blochDirection} from './maxiv-small-orbit.js';
import {blochStages,blochState} from './maxiv-bloch.js';
import {blochText,blochReading} from './maxiv-bloch-text.js';
import {blochPlot} from './maxiv-bloch-plots.js';
const ring={system:'r1',ids:smallStages,state:smallState,text:smallText,reading:smallReading,plot:smallPlot,
 duration:id=>/-(lap|return|idle|capture|slots|loss|balance|flex|spot)$/.test(id)?31:/-(topup|second|damp|ports|tangent|add)$/.test(id)?26:21};
const station={system:'bloch',ids:blochStages,state:blochState,text:blochText,reading:blochReading,plot:blochPlot,world:blochWorld,dir:blochDirection,
 duration:id=>/Focus|Drift|Counts|Deflector|Fermi/.test(id)?29:/Hemispheres|Dispersion|Camera|Band/.test(id)?25:21};
export const max1={
 ...tour(R1,ring,station),id:'max-iv-1p5',name:'MAX IV · 1.5 GeV',
 copy:{
  title:pair('MAX IV · 1.5 GeV to Bloch','MAX IV · 从 1.5 GeV 环到 Bloch'),
  chart:pair('From a train of electrons to a band map','从电子束列到能带图'),
  overview:pair('Which electrons reach the detector?','探测器记录的电子来自哪里？'),
  about:pair('Take the first exit from the shared linac into the smaller ring. The circulating electrons emit 21 eV light at Bloch. Follow that light to a sample and trace the electrons it releases to a detector. The pale ring shows the separate 3 GeV route.','从共用直线的第一个出口进入小环。环内电子在 Bloch 波荡器发出 21 eV 的光。跟随这束光抵达样品，再追踪从样品逸出的光电子，观察它如何落到探测器上。浅色大环标出另一条 3 GeV 路线。'),
  chain:'Linac → R1 → Bloch A',
  systems:{linac:pair('LINAC / TR1','直线与 TR1'),r1:pair('1.5 GeV RING','1.5 GeV 环'),bloch:pair('BLOCH A','Bloch A 站')},
  captions:{linac:pair('Example pulse · time rescaled','脉冲示例 · 时间缩放'),r1:pair('Offsets and oscillations enlarged','轨道偏移与摆幅放大'),bloch:pair('Synthetic ARPES · enlarged angles','合成光电子谱 · 角度放大')}
 },
 notes:pair('The two rings share a schematic coordinate frame. The overview thickens the hardware. The spacing of the rings, individual linac stations and selected optics are fitted to published layouts. The ten-packet train, kicker waveform and orbit damping are illustrative. Times, beam widths, angular dispersion and the undulator motion are rescaled. The radiation calculation uses 28 ideal periods. The analyser uses an ideal radial field and an illustrative sensor calibration. Only the simulated camera pixels and deflector settings are used to reconstruct the band. The 2,200 hits and 23 cuts show a synthetic band, with no material-specific measurements.','两环使用同一坐标系，总览加粗了元件。环间距、直线各站和部分光学元件位置按公开布局拟合。十组束团、脉冲磁铁波形与阻尼轨迹为示例。时间、束宽、角色散与波荡幅度分别缩放。辐射计算采用 28 个理想周期，分析器采用理想径向电场和示意标定，按模拟相机像元中心与偏转角重建能带。2,200 个落点和 23 个角度切面展示合成能带，未用具体材料的实测数据。'),
 sources:[['MAX IV · 1.5 GeV',lab+'accelerators/1-5-gev-storage-ring/'],...commonSources,
  ['MAX IV · DBA lattice','https://proceedings.jacow.org/IPAC2011/papers/wepo016.pdf'],
  ['MAX IV · Multipole kicker','https://inspirehep.net/files/af06cf4a11b0ee8700df3b574a0b4791'],
  ['MAX IV · RF cavities','https://proceedings.jacow.org/ipac2017/papers/thpab135.pdf'],
  ['Bloch · Optics','https://blochdocs.maxiv.lu.se/beamline.html'],
  ['Bloch · DA30-L','https://blochdocs.maxiv.lu.se/analyzerDA30.html'],
  ['Stanford · ARPES','https://arpes.stanford.edu/research/tool-development/angle-resolved-photoemission-spectroscopy']],
 noElectrons:[...blochStages.slice(0,16),...blochStages.slice(24)],
 additionalPhotons:['r1-ports','r1-quiet','r1-gradient','r1-loss','r1-flex','r1-species',...smallStages.slice(36),...blochStages.slice(0,17)],
 photonColour:id=>id==='r1-exit'||id.startsWith('bl')?'#794acc':'#ed960e',
 legendFor(id,l){
  if(smallStages.indexOf(id)>=0&&smallStages.indexOf(id)<17)return [l('Injected','注入电子'),'#db5916'];
  if(/^r1-(slip|add|cone)/.test(id))return [l('Wave field','辐射场'),'#753cbd'];
  if(/^bl(Mcp|Camera|Counts)/.test(id))return [l('Signal','信号'),'#008778'];
  return linacLegend(id,l);
 },
 loadScene:async n=>{const [{mountMax1Scene},{mountFacilityScene}]=await Promise.all([import('./max1-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountMax1Scene(host,opts,mountFacilityScene);}
};
export const mountMax1=(host,options)=>mountFacilityTour(host,max1,options);
