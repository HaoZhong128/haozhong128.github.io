import {forwardLine,FF,density,wavelength,plateData,selectedRow} from './flash-forward.js';
export const forwardText={
 ffBranch:['Take the plasma branch','转入等离子体支线',
 'In a separate machine setting, two 4° dipoles send the whole bunch into FLASHForward. The straight path towards FLASH2 is idle. Follow the electrons that will drive the wake in an argon plasma.',
 '换到独立的等离子体实验设置。两块二极磁铁各偏转 4°，把整束电子送往 FLASHForward。此时通往 FLASH2 的直线路径没有出束。接下来跟随这束电子，看它如何在氩等离子体中驱动尾场。','FLASH3 · 4° + 4°'],
 ffMatch:['Return to parallel and focus','回正并聚焦驱动束',
 'Two reverse bends restore the original heading four metres to the side. Quadrupoles focus the 689 MeV driver at the plasma cell. Its measured peak current was about 1.9 kA and its rms duration was 96 fs.',
 '两次反向偏转后，束流与原方向平行，横向相距 4 米。四极磁铁把 689 MeV 驱动束聚焦到等离子体靶。实验测得束流峰值电流约 1.9 kA，均方根脉宽约 96 飞秒。','689 MeV · 304 pC'],
 ffArgon:['Prepare the argon plasma','沿轴电离氩气',
 'Look back to just before the driver arrives. A laser pulse travels along the capillary and frees electrons from some argon atoms. Positive ions and mobile electrons now share a plasma column about 50 mm long.',
 '回看驱动束到达前的准备过程。激光沿毛细管轴向传播，使部分氩原子电离。留下的正离子与自由电子一同形成约 50 毫米长的等离子体柱。','Ar → Ar⁺ + e⁻'],
 ffSpike:['Create a density peak','用横向激光制造密度峰',
 'A second laser enters through a side opening 20 mm from the entrance. Its focus strips several electrons from some argon atoms. As the plasma expands, the local density peak develops a steep falling edge.',
 '第二束激光从距入口 20 毫米的侧孔射入。焦点处部分氩原子失去多个电子，局部电子密度升高。随着等离子体膨胀，密度峰后方形成陡峭的下降沿。','20 mm · Ar⁴⁺'],
 ffCavity:['Drive a wake','驱动束激起尾场',
 'The driver repels nearby plasma electrons. Positive ions barely move on this time scale. Their field pulls the displaced electrons back towards the axis, forming a moving cavity followed by further oscillations.',
 '驱动束排斥附近的等离子体电子，较重的正离子在这一时间尺度上几乎不动。离子的电场又将电子拉回轴线，形成随束团前进的空腔，后方还会继续振荡。','λₚ ∝ nₑ⁻¹ᐟ²'],
 ffCapture:['Trap new electrons','在密度下降沿俘获电子',
 'On the falling edge the wake stretches and its rear slows. Some returning plasma electrons catch up and stay in an accelerating phase. Follow these electrons in teal as a distinct bunch forms behind the blue driver.',
 '穿过密度下降沿时，尾场拉长，空腔后缘减速。部分回流的等离子体电子追上后缘，留在加速相位。留意青绿色电子，它们在蓝色驱动束后方形成一个新的束团。','DDRI · nₑ ↓'],
 ffGain:['Ride the accelerating field','新生束从尾场获得能量',
 'The driver gives energy to the wake. The newly trapped bunch gains energy in the field behind it. The example follows a 30 MeV peak at the exit. The local gain curve and the residual driver energy are illustrative.',
 '驱动束向尾场传递能量，新生束在后方的电场中加速。示例以出口处 30 MeV 的能谱峰为参照，沿途增能曲线和驱动束剩余能量采用示意值。','≈ 30 MeV · 19 pC'],
 ffBend:['Separate the two energies','用磁铁分开两种能量',
 'Three quadrupoles image the beam onto a spectrometer screen. In the dipole the lower-momentum electrons bend farther down. The drive bunch stays near the upper edge while the newly accelerated bunch hits much lower.',
 '三块四极磁铁将电子束成像到能谱仪屏上。动量较低的电子在二极磁铁中向下偏转得更多。驱动束靠近屏幕上沿，新生束则在下方留下记录。','ESPEC · Bρ = p / |e|'],
 ffImage:['Read the spectrum from a screen','把荧光屏位置换算成能量',
 'Calibrate each row of the LANEX screen by the magnetic deflection and sum across its width. This simulated narrow peak is 0.39 MeV wide at half its height, or 1.3% of its central energy.',
 '按磁偏转关系将 LANEX 荧光屏的每一行换算为电子能量，再沿水平方向累加。模拟窄峰在峰高一半处的宽度为 0.39 MeV，相当于中心能量的 1.3%。','ΔE / E · 1.3% FWHM'],
 ffSeries:['Compare a thousand shots','比较一千发能谱',
 'Each column is one synthetic spectrum. The peak shifts between shots by more than its own width. The published run at 2 Hz found a peak energy of 30 ± 2 MeV and an injected charge of 19 ± 7 pC across 1,000 shots.',
 '每一列是一发合成能谱。不同发次之间的峰位起伏大于单个峰的宽度。论文报告的 2 Hz 实验共采集 1000 发，峰值能量为 30 ± 2 MeV，注入电荷量为 19 ± 7 pC。','1,000 / 2 Hz · 500 s']
};
export function scanEnergy(f){return selectedRow(f).E;}
export function forwardReading(id,s,l){
 const step=[l('In plasma','等离子体内位置'),s.mm.toFixed(3)+' mm'],path=[l('Beam offset','束线偏移'),forwardLine.at(s.s)[2].toFixed(3)+' m'];
 const nm=n=>[l('Plasma wavelength','等离子体波长'),wavelength(n).toFixed(1)+' μm'];
 switch(id){
  case 'ffBranch':{const [a,,b]=forwardLine.dir(s.s);return [[l('Deflection','偏转角'),(Math.atan2(b,a)*180/Math.PI).toFixed(2)+'°'],path,[l('Branch','支线'),'FLASH3']];}
  case 'ffMatch':return [path,[l('Driver','驱动束'),'689 MeV'],[l('Charge','电荷量'),'304 pC']];
  case 'ffArgon':return [[l('Ionized length','已电离长度'),s.column.toFixed(1)+' mm'],[l('Gas','气体'),'Ar'],[l('Cell length','等离子体长度'),'≈ 50 mm']];
  case 'ffSpike':return [[l('Peak position','峰位'),'20 mm'],[l('Peak / baseline','峰高与本底比'),(density(20,s.spike)/density(20,0)).toFixed(2)+' ×'],nm(density(20,s.spike))];
  case 'ffCavity':return [nm(density(s.mm)),step,[l('Peak current','峰值电流'),'1.9 kA']];
  case 'ffCapture':return [[l('Capture progress','俘获进度'),(100*s.captured).toFixed(0)+'%'],step,nm(density(s.mm))];
  case 'ffGain':return [[l('New bunch','新生束'),s.witnessEnergy.toFixed(1)+' MeV'],step,[l('Driver model','驱动束示例'),s.driverEnergy.toFixed(1)+' MeV']];
  case 'ffBend':return [[l('Vertical split','竖直间距'),(1000*(s.driver[1]-s.witness[1])).toFixed(1)+' mm'],[l('Dipole field','示意磁场'),'42 mT'],[l('Pole length','磁极长度'),'1.07 m']];
  case 'ffImage':{const E=s.row.E;return [[l('Selected row','当前行'),E.toFixed(2)+' MeV'],[l('Vertical drop','向下偏移'),(s.row.drop*1000).toFixed(2)+' mm'],[l('Peak FWHM','半高全宽'),plateData.fwhm.toFixed(2)+' MeV']];}
  case 'ffSeries':return [[l('Shots','发数'),s.shot+' / 1000'],[l('Mean peak','平均峰位'),s.stats.energy.toFixed(2)+' MeV'],[l('Mean charge','平均电荷量'),s.stats.charge.toFixed(2)+' pC']];
 }
}
