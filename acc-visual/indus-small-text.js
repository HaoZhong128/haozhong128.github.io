import {smallLine as L,smallGeometry as G,smallEnvelope,smallPulse} from './indus-small.js';
import {rad} from './indus-time.js';

export const smallText={
 smallMatch:['The final doublet into Indus-1','前往 Indus-1 的最后一对四极铁',
  'After the branch magnet turns the 450 MeV beam towards the smaller ring, two quadrupoles reshape the beam in both planes. Follow the blue bunch through the pair. The teal bunch trails it by 9.48 m.',
  '分支弯铁将 450 MeV 电子送向小环。最后两块四极铁共同调节两个方向的束流尺寸。观察蓝色束团穿过这对磁铁，青绿色束团在后方 9.48 米处跟随。','TL2 · 450 MeV'],
 smallSeptum:['Enter S1 outside the closed orbit','从闭轨外侧注入 S1',
  'The injection septum bends the incoming bunch through 18.3°. A thin blade separates its strong field from the circulating path. At the exit the injected bunch still has a small horizontal offset and an inward slope.',
  '注入隔板将来束偏转 18.3°，薄隔板把强磁场区和循环轨道分开。到达出口时，注入束仍在闭轨外侧，并带着一个朝向环内的小偏角。','S1 · 18.3°'],
 smallArrival:['One bunch is half a turn ahead','两个束团相隔半圈',
  'The first bunch travels counterclockwise from S1 towards S3. As it reaches the kicker across the ring, the second arrives at S1. Their 9.48 m separation is exactly half the 18.96 m circumference.',
  '第一束从 S1 出发，逆时针前往环对面的 S3。当它到达踢磁铁时，第二束刚好进入 S1。两束间距 9.48 米，恰好是小环 18.96 米周长的一半。','S1 → S3 · 9.48 m'],
 smallKicker:['Two arrivals, one kicker pulse','两束先后通过同一台踢磁铁',
  'A ferrite magnet surrounds the ceramic chamber at S3. The first bunch passes near the field maximum. The second arrives about 31.6 ns later on the falling edge and receives about 77% of the first kick.',
  'S3 的铁氧体磁铁包围着陶瓷真空室。第一束在磁场峰值附近通过，第二束约 31.6 纳秒后才到。此时脉冲正在下降，第二束得到的踢角约为第一束的 77%。','S3 · τ = 120 ns'],
 smallDecay:['The kick weakens on each return','再次经过时，踢角逐圈减小',
  'Both bunches sample the remaining field every turn. The kick changes their horizontal slope so they clear the septum on return. The last part skips ahead to the stored orbit after much slower radiation damping.',
  '两个束团每圈都会再次经过残余磁场。踢磁铁改变水平运动方向，让束团绕回 S1 时能从隔板内侧通过。末段跳到更久以后，展示横向振荡经辐射阻尼减弱后的储存轨道。','T ≈ 63.2 ns'],
 smallRF:['Keep the stored energy constant','S4 射频腔补回辐射损失',
  'At S4 the two bunches arrive one RF period apart. Both see the same accelerating phase. The cavity restores the energy radiated around the ring and keeps the stored beam near 450 MeV.',
  '两个束团到达 S4 射频腔的时间相隔一个射频周期，因而遇到相同的加速相位。腔场补回电子绕行一圈辐射损失的能量，使储存束流保持在约 450 MeV。','S4 · h = 2'],
 smallStore:['Four bends, two occupied buckets','四段弯转，两个射频桶',
  'Each blue 90° magnet bends and focuses the beam. Four quadrupoles and two sextupoles per cell control focusing and its momentum dependence. The two bunches stay on opposite sides of the ring.',
  '每块蓝色的 90° 联合功能磁铁同时提供弯转和聚焦。每个周期还有四块四极铁和两块六极铁，用来控制聚焦及其随动量的变化。两个束团始终分居环的两侧。','4 × 90° · 450 MeV'],
 smallTangent:['Pick up light along a tangent','沿弯铁切线接收辐射',
  'Watch the blue bunch reach a 50° light port in a bend. The magnet keeps curving the electron path. Radiation emitted along the instantaneous direction travels straight through the opening.',
  '观察蓝色束团经过弯铁内的 50° 出光口。磁场继续改变电子运动方向，沿电子瞬时速度方向发出的辐射则沿直线穿过出口，逐渐与电子轨道分离。','50° · 1.5 T'],
 smallVUV:['A vacuum ultraviolet example','真空紫外光示例',
  'A bending magnet emits a broad spectrum. Follow a 150 nm component through a vacuum aperture. It lies in the range used at Indus-1 for spectroscopy of atoms and molecules. The aperture limits angles, while a spectrometer separates wavelengths.',
  '弯铁辐射具有宽广的能谱。这里跟随其中 150 nm 的真空紫外光穿过光阑。这一波长位于 Indus-1 原子分子光谱实验的工作范围内。光阑限制传播角度，区分波长则要靠光谱仪。','150 nm · 8.27 eV']
};
const ns=x=>x.toFixed(1)+' ns',mm=x=>x.toFixed(2)+' mm',metre=x=>x.toFixed(2)+' m';
const turn=x=>Math.abs(Math.atan2(L.dir(x)[2],L.dir(x)[0])/rad).toFixed(1)+'°';
export function smallReading(id,s,l){
 const dt=G.spacing/G.speed;
 const distance=[l('Along branch','支线路程'),metre(s.u)];
 const spacing=[l('Bunch spacing','束团间距'),metre(G.spacing)];
 const kick=[l('Kicker / peak','相对踢角'),(100*s.kick).toFixed(1)+'%'];
 switch(id){
  case 'smallMatch':return [distance,['σₓ',mm(smallEnvelope(s.u))],['σᵧ',mm(smallEnvelope(s.u,-1))]];
  case 'smallSeptum':return [distance,[l('Septum bend','隔板偏转'),turn(s.u)],[l('Beam energy','束流能量'),'450 MeV']];
  case 'smallArrival':return [spacing,[l('First past S1','首束已过 S1'),metre(s.s)],[l('Second to S1','次束距 S1'),metre(G.spacing-s.s)]];
  case 'smallKicker':return [[l('From peak','距峰值时刻'),ns(s.t)],kick,[l('Instantaneous kick','瞬时踢角'),(G.theta*1000*s.kick).toFixed(2)+' mrad']];
  case 'smallDecay':return [[l('Fall constant','衰减时间常数'),'120 ns'],kick,[l('Last S3 sample','最近一次过 S3'),(100*smallPulse(Math.floor(s.t/dt)*dt)).toFixed(1)+'%']];
  case 'smallRF':return [[l('RF frequency','射频频率'),'31.6 MHz'],[l('Voltage / peak','相对腔压'),s.rfVoltage.toFixed(2)],[l('Loss per turn','每圈能损'),G.loss.toFixed(2)+' keV']];
  case 'smallStore':return [[l('Per turn','回转时间'),ns(dt*2)],spacing,[l('Reference current','参考流强'),'125 mA']];
  case 'smallTangent':return [[l('Port angle','出光口角度'),'50°'],[l('Photon distance','光子路程'),metre(Math.max(0,s.lightDistance))],[l('Bend radius','弯转半径'),metre(G.rho)]];
  case 'smallVUV':return [[l('Wavelength','波长'),'150 nm'],[l('Photon energy','光子能量'),G.photonEV.toFixed(2)+' eV'],[l('Flight time','飞行时间'),ns(s.lightDistance/G.speed)]];
 }
}
