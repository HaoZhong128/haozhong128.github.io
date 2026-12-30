import {geometry as G} from './aus-injector.js';
export const injectorText={
 gun:['The grid releases a pulse','栅极放行电子脉冲',
  'Heat frees electrons at the tungsten cathode. The grid holds them back until its voltage changes. During the open interval the 90 kV potential draws a packet through the anode aperture.',
  '加热钨阴极，电子从表面逸出。栅极起初把电子挡回，电压改变后短暂放行。一群电子在 90 kV 电势差下加速，穿过阳极中心孔。','90 kV · DC'],
 subharmonic:['The tail catches the head','束尾追上束头',
  'The early blue electrons cross the gap while it slows them down. The late teal electrons cross as the voltage reverses and gain speed. In the drift that follows, the gap between the two groups shrinks.',
  '先到的蓝色电子穿过间隙时受到减速作用。轮到青色电子时，电压已反向，它们获得加速。在后面的漂移段，束尾逐渐追上束头。','500 MHz · SHB'],
 bunchers:['Two waves compress the bunch','两级行波聚束',
  'The first four cells carry a slower wave. The next sixteen carry a faster one as the electrons gain energy. The two ends of the packet draw together along the axis. Fifteen solenoids confine the beam across it.',
  '前 4 个单元中的行波较慢，后 16 个单元用更高的相速跟上已经提速的电子。束头与束尾沿轴向靠拢，外围的 15 个螺线管则限制束流横向扩张。','4 + 16 · S-band'],
 linac:['Stay with the accelerating field','跟随行波加速',
  'Each copper cell shifts the RF phase by 120°. The accelerating crest in violet advances by three cells per cycle. A bunch travelling close to the speed of light crosses successive gaps at nearly the same phase.',
  '铜制结构中相邻单元的射频相位相差 120°。紫色表示加速场的波峰，每周期前进三个单元。电子已接近光速，到达下一道间隙时仍处于近似相同的加速相位。','2,998 MHz · 156'],
 triplet:['Refocus between structures','三联四极与第二段加速',
  'A quadrupole focuses in one plane and defocuses in the other. The middle magnet swaps the two roles. Together the three guide the beam into the second 5.2 m structure, where acceleration resumes.',
  '四极磁铁在一个方向聚焦，在另一个方向散焦。中间一块磁铁把两个方向的作用互换。三块磁铁共同调整束流包络，送入第二段 5.2 米的行波结构继续加速。','F · D · F → 103 MeV'],
 analyser:['Separate electrons by momentum','色散与能量狭缝',
  'The first bend deflects lower momenta farther. At the offset jaws the two orange samples hit metal. Three samples pass through the opening. The second bend and nearby quadrupole bring their paths back together.',
  '第一块弯铁使低动量电子偏转得更多。两片沿纵向错开的狭缝刀口分别拦下橙色的两个样本，其余三个穿过开口。在邻近四极磁铁与第二块弯铁的作用下，轨迹重新靠拢。','LTB · EDS'],
 ltb:['Match the beam to the booster','输运线与入环匹配',
  'The linac-to-booster line uses three bends and eleven quadrupoles. The final bend aims the beam at the septum. Pickups monitor charge and position while the fluorescent screen stays clear of the beam.',
  '从直线到增强器的输运线有三块弯铁和十一块四极磁铁。最后一块弯铁让电子对准切割磁铁的入口。电流与位置探头在线读出，荧光屏收在束流通道之外。','LTB · 3 B / 11 Q'],
 capture:['Merge onto the booster orbit','切割与单圈注入',
  'The septum bends the incoming train by 139.1 mrad beside the circulating path. The fast kicker removes the last 18 mrad. Its pulse ends before the train can return one turn later.',
  '切割磁铁在环轨道旁将注入束偏转 139.1 mrad，薄隔板把两个通道分开。注入冲击磁铁再消除剩余的 18 mrad 夹角，脉冲在这列电子绕行一圈回来前结束。','139.1 + 18 mrad']
};
const percent=x=>Math.round(x*100)+'%';
export function injectorReading(stage,s,l){
 switch(stage){
  case 'gun':return [[l('Grid','栅极'),s.gate>.5?l('Open','放行'):l('Closed','截止')],[l('Kinetic energy','电子动能'),(1000*s.energy).toFixed(1)+' keV'],[l('Bunch spacing','束团间隔'),'2 ns']];
  case 'subharmonic':return [[l('Standing wave','驻波频率'),'500 MHz'],[l('Relative length','相对束长'),percent(s.width/.086)],[l('Head / tail','束头 / 束尾'),s.chirp>.05?l('Slower / faster','减速 / 加速'):l('Approaching','接近间隙')]];
  case 'bunchers':return [[l('Phase velocity','行波相速'),s.s<1.28||s.section<0?'—':s.section===0?'0.60 c':'0.95 c'],[l('Cell in section','段内单元'),s.section<0?'—':s.cell+' / '+G.sections[s.section].cells],[l('Relative length','相对束长'),percent(s.width/.086)]];
  case 'linac':return [[l('Cell','单元序号'),s.cell+' / 156'],[l('Phase advance','逐单元相移'),'120°'],[l('Example energy','示例动能'),s.energy.toFixed(1)+' MeV']];
  case 'triplet':return [[l('Quadrupoles passed','经过四极磁铁'),G.triplet.filter(x=>x<=s.s).length+' / 3'],[l('Second section','第二段单元'),(s.section===3?s.cell:0)+' / 156'],[l('Example energy','示例动能'),s.energy.toFixed(1)+' MeV']];
  case 'analyser':return [[l('Example half-gap','示例半开口'),'±'+G.gap+' mm'],[l('Momentum cut','动量偏差限值'),'±1.0%'],[l('Samples in flight','在途样本'),s.rays.filter(r=>!r.blocked).length+' / 5']];
  case 'ltb':return [[l('Bends passed','已过弯铁'),G.bends.filter(x=>x<=s.u).length+' / 3'],[l('Quadrupoles passed','已过四极磁铁'),G.match.filter(x=>x<=s.u).length+' / 11'],[l('Screen','荧光屏'),l('Retracted','已收回')]];
  case 'capture':return [[l('Angle to orbit','与环轨道夹角'),s.angle.toFixed(1)+' mrad'],[l('Kicker field','冲击磁铁磁场'),s.pulse>.01?percent(s.pulse):l('Off','关断')],[l('One turn','回旋周期'),'434.3 ns']];
 }
}
