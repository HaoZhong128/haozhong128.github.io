import {LIGHT,lightAxes,lambda,radius,firstZero,deflection} from './hls-light.js';
const {gamma}=LIGHT;
export const lightText={
 lightMap:['Eleven paths out of the ring','从储存环引出十一条光束线',
  'Six light sources sit in straight sections. Five more beamlines collect light from bending magnets. BL12B serves two branches. Trace the tangents around the hall, then return to BL03U on the right-hand straight.',
  '六条光束线从直节上的插入件引出，另外五条接收弯铁辐射。BL12B 分成两个支路。沿储存环寻找这些切线，再回到右侧直节上的 BL03U。','6 + 5 = 11'],
 qpuField:['A rotating magnetic field','沿光轴旋转的磁场',
  'Look between the magnet rows of the BL03U undulator. The orange arrows show the field at successive positions. In the ideal helical example its direction makes one turn every 250 mm. There are nine periods.',
  '看 BL03U 波荡器磁排之间的橙色箭头，它们表示不同位置的磁场方向。在理想螺旋场示例中，沿光轴每前进 250 毫米，磁场方向转一圈，共九个周期。','BL03U · 9 × 250 mm'],
 qpuHelix:['Follow a single electron','跟随一个电子的螺旋运动',
  'The magnetic force acts sideways. As the field rotates, so does the direction of the force. A single 800 MeV electron follows a narrow helix around the straight axis. Its transverse radius is only tens of micrometres.',
  '电子所受的磁力垂直于运动方向。磁场方向不断旋转，磁力方向也跟着变。一个 800 MeV 电子沿细小的螺旋线前进，实际横向半径只有几十微米。','e⁻ · 800 MeV'],
 vuvCone:['Light follows the local tangent','光沿电子轨迹的瞬时切线发出',
  'Watch the violet ray swing with the electron velocity. Relativistic motion concentrates radiation into a narrow cone around that direction. A photon keeps its direction after emission while the electron keeps turning.',
  '紫色光线跟随电子速度方向摆动。相对论效应使辐射集中在这个方向附近的窄锥内。已经发出的光子继续沿原方向飞行，电子仍不断改变方向。','1 / γ ≈ 0.64 mrad'],
 vuvPhase:['Nine periods reinforce one wave','九个周期怎样叠加成强光',
  'Follow the radiation from one electron through all nine periods. On axis at resonance, successive fields arrive in step. Their amplitudes add. At the green comparison angle, the same nine contributions cancel in this ideal model.',
  '跟踪同一个电子经过九个周期发出的光。沿轴观察共振频率时，各周期的场同相到达，振幅逐次相加。在绿色标记的对照角度，这九份场在理想模型中恰好抵消。','I ∝ |Σ Eⱼ|²'],
 vuvPeak:['Shift the VUV peak','调节真空紫外辐射峰',
  'Compare settings at the same electron energy. As the magnetic field weakens, the transverse excursion shrinks. The on-axis peak moves from 9.4 to 10.8 eV. The grating downstream will select a much narrower band.',
  '比较电子能量相同的几种设置。磁场减弱，电子横向摆动减小，轴上辐射峰从 9.4 eV 移至 10.8 eV。下游光栅还会从中选出更窄的能带。','9.4 → 10.8 eV'],
 vuvSplit:['Light goes straight, electrons turn','光子直行，电子转弯',
  'The two paths coincide through the straight section. In the next dipole the blue electron turns back into the ring. The violet photons feel no magnetic force and continue into the beamline along the original tangent.',
  '在直节中，光子与电子的平均轨道重合。到下一块弯铁时，蓝色电子沿弯转轨道继续绕环运动。紫色光子不受磁力，沿原先的切线进入光束线。','45° · BL03U'],
 vuvFront:['A tangent into the front end','沿切线进入光束线前端',
  'The BL03U front end accepts a narrow part of the emitted light. The edges span 1 mrad in each plane. Follow that cone into the vacuum pipe toward the first mirror.',
  'BL03U 前端接收辐射中很窄的一部分。水平和竖直接收全角各为 1 毫弧度。跟随这束光沿真空管道前进，接近第一块反射镜。','BL03U · 10.8 eV']
};
const mrad=x=>(x*1000).toFixed(3)+' mrad';
export function lightReading(id,s,l){
 const {K,z,energy:E}=s;
 const nm=lambda(K).toFixed(2)+' nm',energy=E.toFixed(2)+' eV';
 switch(id){
  case 'lightMap':return [[l('Beamlines','光束线'),'11'],[l('Selected route','当前路线'),lightAxes[s.selected].id],[l('Sources','光源组成'),l('6 IDs + 5 bends','6 插入件 + 5 弯铁')]];
  case 'qpuField':return [[l('Period','磁周期'),'250 mm'],[l('Field Bₓ','水平场 Bₓ'),(1000*s.field[0]).toFixed(1)+' mT'],[l('Field Bᵧ','竖直场 Bᵧ'),(1000*s.field[1]).toFixed(1)+' mT']];
  case 'qpuHelix':return [[l('Helix radius','螺旋半径'),(radius(K)*1e6).toFixed(1)+' μm'],[l('Tilt to axis','速度倾角'),mrad(deflection(K))],[l('Axial position','轴向位置'),z.toFixed(3)+' m']];
  case 'vuvCone':return [[l('Cone scale','特征张角'),mrad(1/gamma)],[l('Velocity tilt','速度倾角'),mrad(deflection(K))],['γ',gamma.toFixed(1)]];
  case 'vuvPhase':return [[l('On-axis signal','轴上相对强度'),(100*s.intensity).toFixed(1)+'%'],[l('Periods','已过周期'),s.n+' / 9'],[l('First minimum','首个零点'),mrad(firstZero(K))]];
  case 'vuvPeak':return [[l('Peak energy','峰值能量'),energy],['K',K.toFixed(3)],[l('Wavelength','波长'),nm]];
  case 'vuvSplit':return [[l('Lateral gap','横向距离'),(s.separation*1000).toFixed(1)+' mm'],[l('Photon travel','光子轴向位置'),z.toFixed(2)+' m'],[l('Electrons','电子能量'),'800 MeV']];
  case 'vuvFront':return [[l('VUV peak','真空紫外峰'),energy],[l('Full angle','接收全角'),'1 mrad'],[l('Accepted span','接收范围'),z.toFixed(2)+' mm']];
 }
}
