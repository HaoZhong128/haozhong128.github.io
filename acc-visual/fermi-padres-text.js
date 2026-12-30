import {first,wavelength,detector,pm2,front} from './fermi-padres.js';
export const padresText={
 aperture:['Set the angular acceptance','用光阑限定接收角',
 'Two hollow copper tapers slide in opposite directions. Only the overlap of their openings transmits both colours. Watch the red hits move inward as the gap narrows.',
 '两只中空的锥形铜光阑相向错开。两种颜色的光都只能通过开口重叠的部分。随着水平间隙收窄，红色的截光位置逐渐移向中心。','BDA · 25.7 m'],
 bpm:['Locate the photon beam','从边缘信号确定光束位置',
 'Four copper blades sample the edges of the light spot. As it drifts to one side, that blade draws more current. Compare the two horizontal signals while the centre stays clear.',
 '四片铜刃只截取光斑边缘。光斑向一侧偏移，那一侧的光电流就变大。比较左右两片铜刃的信号，同时留意中央通光的区域。','BPM · 26.1 m'],
 gas:['Count ions without stopping the pulse','用少量电离测量光强',
 'A few photons ionise dilute nitrogen in this example of an I₀ monitor. The field separates the electrons and positive ions. Count the ions reaching the lower plate as most photons pass through.',
 '这里以氮气强度计为例。极少量光子使低压氮气电离，电场将电子和正离子分开。观察下方极板收集的离子数，绝大多数光子仍继续前进。','I₀ · 27.3 m'],
 attenuation:['Adjust the transmitted intensity','用气体调节透射光强',
 'The next vessel deliberately absorbs light. Gas pressure sets the attenuation in this six-metre cell. Pumps at each end maintain the surrounding vacuum without windows in the beam.',
 '接下来的六米气室主动吸收光子，改变气压就能调节衰减程度。两端的差分抽气装置维持相邻管道的真空，光路上无需安装隔离窗。','GA · 6 m'],
 merge:['Select the FEL-2 path','将 FEL-2 接入公共光路',
 'PM2a steers the two colours by 5° towards the common line. PM1b has moved out of their way. With PM1b inserted, this section instead carries the light reflected from FEL-1.',
 'PM2a 把双色光偏转 5°，送往公共光路。此时 PM1b 已经移出。插入 PM1b 时，这段公共光路接收的是由 FEL-1 反射过来的光。','PM2a · 2.5°'],
 presto:['Send a sample to the spectrometer','用一级衍射光测量光谱',
 'The gold G2 grating reflects both colours in zero order towards TIMER. A small fraction diffracts. The detector is set for the 13.3 nm first order. At 39.9 nm the first order falls outside its travel.',
 '镀金的 G2 光栅把两种波长的零级反射光送往 TIMER。少量光发生衍射。探测器对准 13.3 nm 的一级衍射光，39.9 nm 的一级衍射角超出探测器移动范围。','G2 · 1800 mm⁻¹'],
 sampler:['Turn a detector image into a spectrum','把探测器图像变成光谱',
 'A Ce:YAG screen converts the diffracted light into visible light for a CCD. Wavelength varies horizontally. Sum each column vertically to trace the spectrum, then return to the zero-order beam.',
 'Ce:YAG 闪烁屏将衍射光转成可见光，由 CCD 成像。横向位置对应不同波长。沿竖直方向逐列求和得到光谱，随后镜头回到零级反射光。','Ce:YAG · CCD']
};
const pct=x=>(100*x).toFixed(1)+'%',mm=x=>x.toFixed(2)+' mm';
export function padresReading(id,s,l){
 switch(id){
  case 'aperture':return [[l('Horizontal opening','水平开口'),mm(s.gap)],[l('Full acceptance','水平全接收角'),s.acceptance.toFixed(3)+' mrad'],[l('From virtual source','距虚光源'),'25.7 m']];
  case 'bpm':return [[l('Left · relative current','左侧相对电流'),pct(s.bpm.left)],[l('Right · relative current','右侧相对电流'),pct(s.bpm.right)],[l('Beam offset','光斑偏移'),mm(s.bpm.offset)]];
  case 'gas':return [[l('Example pressure','示例气压'),'≈ 10⁻⁵ mbar'],[l('Collected N₂⁺','已收集的 N₂⁺'),String(s.ions)],[l('Monitor position','强度计位置'),'27.3 m']];
  case 'attenuation':return [[l('Inside absorber','气室内光程'),s.length.toFixed(2)+' m'],['T · 13.3 nm',pct(s.T)],['T · 39.9 nm',pct(s.pumpT)]];
  case 'merge':return [[l('FEL-2 path length','FEL-2 光程'),s.d.toFixed(2)+' m'],[l('Transverse shift','横向位移'),((front(s.d)[2]-pm2[2])*1000).toFixed(0)+' mm'],['PM1b',l('Retracted','已移出')]];
  case 'presto':return [[l('From FEL-2 source','距 FEL-2 虚光源'),s.d.toFixed(2)+' m'],['β · 13.3 nm',(first.beta*180/Math.PI).toFixed(2)+'°'],[l('Grating to screen','光栅至闪烁屏'),first.r.toFixed(3)+' m']];
  case 'sampler':return [[l('Display column','图中列序号'),(s.col+1)+' / '+detector().cols],[l('Wavelength','波长'),wavelength(s.col).toFixed(4)+' nm'],[l('Column sum · model','列和 · 模拟'),String(s.counts)]];
  default:return null;
 }
}
