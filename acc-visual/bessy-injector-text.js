import {geometry as G,velocity,offset,delay} from './bessy-injector.js';
export const injectorText={
 gun:['Open a Pierce gun','皮尔斯电子枪放行',
 'Heat releases electrons from a cathode. The grid initially sends them back. A brief voltage pulse opens the grid, and the electric field accelerates them through the anode aperture. Follow one short pulse.',
 '加热阴极使电子逸出。栅极先把电子挡回，一次短电压脉冲使它短暂放行。电子在电场中加速，穿过阳极小孔。这里跟随一次短脉冲。','90 kV · ≈ 1 ns'],
 pb1:['Give the tail more speed','让束尾跑得更快',
 'Follow two parts of the pulse. Early blue electrons lose energy in the first gap. Late teal electrons gain energy there. Watch the distance between them shrink as they drift towards the second gap.',
 '观察脉冲中前后两组电子。先到的蓝色电子在第一个间隙减速，后到的青色电子在同一间隙增能。进入漂移段后，束尾逐渐追上束头，两组间距缩小。','PB1 · 499.625 MHz'],
 pb2:['A second, faster modulation','第二次速度调制',
 'The second cavity oscillates six times faster. It further modulates the energy of electrons near the middle of the pulse. The next drift compresses that group into one short S-band packet.',
 '第二个腔的频率是第一个腔的六倍。它继续调制脉冲中部电子的能量。随后的漂移把这些电子压进一个短的 S 波段束团。','PB2 · 2,997.75 MHz'],
 standing:['Catch the standing wave','驻波聚束与捕获',
 'The first two of 22 cells are shorter to suit the lower electron speed. The field changes sign in place. When the bunch reaches the next accelerating gap, the force there has turned forward. Two shielded coils keep it centred.',
 '22 个单元中，前两个较短，用来适应电子起初较低的速度。驻波电场在原地反向。束团到达下一个加速间隙时，那里作用于电子的力已转向前方。两只屏蔽螺线管约束横向运动。','π/2 · 5 MW'],
 glazer:['Refocus in both planes','Glazer 透镜聚焦',
 'The beam expands after the standing-wave section. Track the teal electron as the Glazer lens rotates the beam and turns diverging trajectories inwards in both transverse planes.',
 '束流离开驻波段后逐渐扩展。跟随青色标记的电子，看 Glazer 透镜如何使束流截面旋转，并让两个横向平面内的发散轨迹都转向内侧。','Glazer · 0.41 T'],
 travelling:['Follow a moving RF crest','随行波波峰前进',
 'Successive cells shift the RF phase by 120°. The crest advances three cells per period. A bunch near light speed travels with it and gains energy. The shrinking iris helps maintain the accelerating gradient as RF power flows downstream.',
 '相邻单元的射频相位相差 120°，波峰每周期前进三个单元。接近光速的束团随波峰前进并增能。沿途光阑逐渐缩小，有助于在射频功率沿程衰减时保持加速梯度。','2π/3 · 15 → 50 MeV'],
 junction:['Separate nearby momenta','弯铁把不同动量分开',
 'The beam leaves the linac at 50 MeV. The first bend steers the lower-momentum teal sample more sharply than the higher-momentum violet one. The three paths spread apart before the shared section of the injection line.',
 '束流以 50 MeV 离开直线加速器。第一块弯铁使低动量的青色电子偏转更多，高动量的紫色电子偏转较少。到达共用注入线前，三条轨迹逐渐分开。','LTB · δ = ±0.25% · Δx ×35'],
 achromat:['Cancel the separation','抵消色散偏移',
 'The quadrupole between the first two bends changes the slopes of the separated trajectories. At the second bend they converge. The beam then crosses the matching section. Dispersion rises again in the final bends.',
 '前两块弯铁之间的四极铁改变各条轨迹的斜率，使它们在第二块弯铁出口重新靠拢。束流随后穿过匹配段。接近增强器时，末端弯铁再次产生色散。','LTB · 7 + 16 Q · Δx ×35'],
 capture:['Enter the booster in one turn','增强器单圈注入',
 'The septum directs the incoming pulse alongside the booster orbit. A brief kicker pulse removes the remaining angle. Its field falls in less than 100 ns, well before these electrons return after one turn.',
 '切割磁铁将入射电子引到增强器环轨近旁。一次快踢消去剩余夹角，随后磁场在不到 100 纳秒内回落。等同一束电子转完一圈回到这里，快踢已经结束。','50 MeV · 0.34 nC']
};
const fmt=(x,n=1)=>Number(x).toFixed(n);
export function injectorReading(stage,s,l){
 const energy=[l('Kinetic energy','电子动能'),fmt(s.energy,2)+' MeV'],pos=[l('Along the LTB','注入线位置'),fmt(s.u,2)+' m'];
 switch(stage){
 case 'gun':return [[l('Kinetic energy','电子动能'),fmt(1000*s.energy)+' keV'],[l('Speed','速度'),fmt(velocity(s.energy),3)+' c'],[l('Grid','栅极'),s.gate>.5?l('Open','放行'):l('Closed','截止')]];
 case 'pb1':case 'pb2':{
  const g=G.pb[stage==='pb1'?0:1];
  return [[l('Core interval','核心时间跨度'),Math.round(s.width)+' ps'],[l('RF amplitude','射频幅值'),g.kv+' kV'],[l('Tail − head','束尾减束头'),fmt(1000*(delay(s.s,205).e-delay(s.s,-205).e))+' keV']];
 }
 case 'standing':return [energy,[l('Cell','单元编号'),s.cell+' / 22'],[l('Design β','设计 β'),fmt(G.sw.cells[s.cell-1].beta,2)]];
 case 'glazer':return [[l('Relative radius','相对半径'),fmt(100*s.size/.019,0)+'%'],[l('Peak axial field','峰值轴向磁场'),'0.41 T'],energy];
 case 'travelling':return [energy,[l('Cell','单元编号'),s.cell+' / 96'],[l('Iris diameter','光阑直径'),fmt(2000*G.tw.cells[s.cell-1].r)+' mm']];
 case 'junction':return [[l('Full separation','两侧间距'),fmt(s.dispersion*5,2)+' mm'],pos,[l('Pulse charge','脉冲电荷'),'0.34 nC']];
 case 'achromat':return [[l('Dispersion','水平色散'),fmt(s.dispersion,3)+' m'],pos,[l('Quadrupoles passed','已过四极铁'),s.quads+' / 23']];
 case 'capture':return [[l('Offset remaining','剩余偏移'),Math.round(100*s.offset/offset(16.03))+'%'],[l('Kicker field','快踢磁场'),Math.round(100*s.pulse)+'%'],[l('Return time','回旋周期'),'320.22 ns']];
 default:return null;
 }
}
