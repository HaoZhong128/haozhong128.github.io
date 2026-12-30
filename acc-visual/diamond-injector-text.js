import {geometry as G,disperse,envelope} from './diamond-injector.js';
export const injectorText={
 gun:['Release a single pulse','热阴极放出一个脉冲',
 'Heating frees electrons from the cathode. A short voltage pulse lets them pass the grid. The grounded anode draws them away from the cathode at −90 kV. Follow this one pulse into the booster.',
 '阴极受热后逸出电子。一个短电脉冲使电子穿过栅极。阴极电位为 −90 kV，接地阳极将电子引出。接下来跟随这个脉冲进入增强器。','−90 kV · 1 ns'],
 subharmonic:['Speed up the tail','让束尾追上束头',
 'At the 500 MHz gap, the blue head loses energy and the teal tail gains it. The difference in speed appears first. The pulse then shortens in the drift as the late electrons catch up.',
 '在 500 MHz 预聚束腔间隙，先到的蓝色电子减速，后到的青色电子加速。过腔时先产生速度差，随后束尾在漂移段追上束头，脉冲逐渐变短。','SHPB · 500 MHz'],
 satellites:['Suppress satellite bunches','抑制卫星束团',
 'Compare two settings. With the prebuncher off, the long pulse can fill neighbouring S-band buckets. Switch it on and most electrons arrive in one bucket. The orange satellite packets fade from this comparison.',
 '对比两种设置。关闭预聚束腔时，长脉冲会占据相邻的 S 波段射频桶。开启后，大多数电子落在同一个桶中，橙色卫星束团逐渐消失。','SHPB · WCM2'],
 buncher:['Change the wave speed','提高聚束行波的相速',
 'Four PBU cells capture the electrons in a 3 GHz wave. The sixteen FBU cells have a faster wave. Watch the gap spacing and the distance between the blue head and the teal tail as the pulse gains energy.',
 '初聚束段的四个单元把电子俘获到 3 GHz 行波中。末聚束段有十六个单元，行波相速更高。观察间隙的间距，以及脉冲增能时蓝色束头和青色束尾的距离。','PBU · FBU'],
 first:['Stay with the RF crest','跟随射频波峰',
 'In AS1 the accelerating phase moves one cell every third of a cycle. Violet arrows show forward force on electrons, orange arrows show the reverse. A bunch travelling with the crest gains energy cell after cell.',
 '第一段加速管中，每过三分之一个射频周期，加速相位就前进一个单元。紫箭头表示电子受力向前，橙箭头表示受力向后。束团紧跟波峰，逐格增能。','AS1 · 156 × 120°'],
 triplet:['Focus in two planes','交替聚焦两个平面',
 'The first quadrupole narrows the horizontal envelope and widens the vertical one. The middle magnet reverses the action. The last restores horizontal focusing to match the beam to the second structure.',
 '第一块四极铁收拢水平方向的束流，竖直方向随之张开。中间一块的作用相反。第三块恢复水平聚焦，把束流匹配到第二段加速管。','QF · QD · QF'],
 second:['Reach the transfer energy','达到输运能量',
 'A separate klystron feeds AS2. The bunch reaches 100 MeV at its end. At the exit WCM2 senses the pulse through the image current in the pipe wall, leaving the electrons free to continue.',
 '第二段加速管由独立的速调管供能。束团在出口达到 100 MeV。壁流监视器 WCM2 借助管壁上的镜像电流读出脉冲，电子仍能继续前进。','AS2 · 100 MeV'],
 dispersionLTB:['Sort electrons by momentum','按动量分开电子',
 'Three colours follow different parts of one bunch. D1 bends the higher-momentum violet electrons less and the lower-momentum teal ones more. The blue reference passes between them. The grey branch leads to a commissioning dump.',
 '三种颜色代表同一束团内动量不同的电子。经过第一块弯铁，动量较高的紫色电子偏转较小，动量较低的青色电子偏转较大。蓝色参考电子从中间通过。灰色支路通往调试用束流收集器。','D1 · Δp/p'],
 slitLTB:['Cut the momentum tails','截去动量分布两翼',
 'The outer groups strike the two jaws. The centre passes. At OTR3 a screen can measure dispersion on a separate diagnostic shot. It stays retracted during this transfer.',
 '动量偏差较大的两组电子分别打在狭缝的两侧，中心部分通过。诊断时可插入 OTR3 屏测量色散。输运这束电子时，屏幕保持撤出。','OTR3 · D ≈ 0.27 m'],
 match:['Turn towards the booster','转向增强器',
 'D2 redirects the selected bunch. Quadrupole pairs control its transverse size and beam position monitors sample its path. The grey continuation past D2 is the second commissioning dump.',
 '第二块弯铁改变选出束团的方向。双联四极铁调整横向尺寸，束位监视器沿途读出位置。沿弯铁入射方向延伸的灰色支路通往第二个调试用束流收集器。','LTB · 30.9 m'],
 capture:['Remove the last crossing angle','消除最后的注入夹角',
 'The septum steers the incoming bunch close to the booster axis. One fast kicker removes the last 4.5 mrad. Its field has to fall before the same bunch returns about 528 ns later.',
 '切割磁铁使来束靠近增强器闭轨。一块快踢磁铁消除最后 4.5 mrad 的夹角，使电子沿闭轨前进。约 528 ns 后同一束电子返回，届时快踢场必须已经回落。','BIS · BIK']
};
const fmt=(v,n=1)=>v.toFixed(n);
export function injectorReading(id,s,l){
 const energy=[l('Model energy','示意动能'),fmt(s.energy,2)+' MeV'];
 const width=[l('Model FWHM','示意半高全宽'),fmt(s.width,0)+' ps'];
 const cell=[l('RF cell','射频单元'),s.cell+' / '+s.section?.n];
 const pos=[l('From AS2 exit','距第二段出口'),fmt(s.s-15,2)+' m'];
 switch(id){
 case 'gun':return [[l('Kinetic energy','动能'),fmt(1000*s.energy,1)+' keV'],[l('Grid','栅极'),s.gate>.5?l('Open','放行'):l('Closed','截止')],[l('Drive FWHM','驱动半高全宽'),'1 ns']];
 case 'subharmonic':return [width,[l('Modulation','速度调制'),fmt(100*s.chirp,0)+'%'],[l('Gap frequency','间隙频率'),'500 MHz']];
 case 'satellites':return [[l('Prebuncher','预聚束腔'),s.mode<.01?l('Off','关闭'):s.mode>.99?l('On','开启'):l('Comparing','对比中')],[l('S-band spacing','S 波段周期'),'≈ 333 ps'],[l('WCM2 · on','WCM2 · 开启后'),'≈ 185 ps']];
 case 'buncher':return [[l('Wave speed','行波相速'),s.section===G.pbu?'0.60 c':'0.95 c'],cell,width];
 case 'first':return [cell,energy,[l('Phase step','相位步长'),'120°']];
 case 'triplet':return [[l('Horizontal · rel.','水平尺寸 · 相对值'),fmt(envelope(s.s,1),2)],[l('Vertical · rel.','竖直尺寸 · 相对值'),fmt(envelope(s.s,-1),2)],energy];
 case 'second':return [energy,cell,[l('Structure length','单段长度'),'5.2 m']];
 case 'dispersionLTB':return [[l('Dispersion','示意色散'),fmt(100*disperse(s.s,.6).D,2)+' cm'],[l('Outer separation','两翼间距'),fmt(2*disperse(s.s,.6).mm,2)+' mm'],pos];
 case 'slitLTB':return [[l('Outer groups','两翼电子'),s.s<G.slit?l('Approaching','接近狭缝'):l('Intercepted','已截获')],[l('Model cut','示意动量限幅'),'±0.30%'],[l('OTR3 screen','OTR3 屏'),l('Retracted','已撤出')]];
 case 'match':return [pos,[l('To kicker exit','距快踢出口'),fmt(G.K-s.s,2)+' m'],energy];
 case 'capture':return [[l('Field strength','快踢场强'),fmt(5*s.pulse,2)+' mT'],[l('Field fall','下降时间'),'150 ns'],[l('Booster turn','增强器单圈'),'≈ 528 ns']];
 default:return null;
 }
}
