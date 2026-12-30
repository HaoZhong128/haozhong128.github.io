import {stations as st} from './cls-rings.js';
export const ringText={
 lattice:['A ring with missing bends','缺弯铁的增强器',
 'The first blue quadrupole focuses horizontally. The green one focuses vertically. Eight of 28 possible bend positions are left open to make space for injection, acceleration and extraction. The other 20 each turn the beam by 18°.',
 '第一块蓝色四极铁使电子在水平方向聚焦，绿色四极铁则在竖直方向聚焦。28 个候选弯铁位置留出 8 个空位，供注入、加速和引出使用。其余 20 块弯铁各偏转 18°。','BR · 102.528 m'],
 doris:['Ten accelerating gaps','两座腔，十个加速间隙',
 'Two DORIS cavities share a power source. Each has five cells with alternating fields. In half an RF cycle the bunch advances one cell. The force in the next gap has reversed just in time to accelerate the electrons again.',
 '两座 DORIS 腔共用一套功率源，每座有五个场向交替的单元。束团用半个射频周期到达下一个间隙，场恰好反向，电子再次获得向前的加速力。','2 × 5 · 500 MHz'],
 rampBR:['Raise the bending field','提高弯铁磁场',
 'Track one train on the same orbit. Each RF passage adds momentum. The dipole field rises with it, so the bending radius stays fixed. The electrons already travel very close to light speed at injection.',
 '沿同一条轨道跟随一串电子。射频多次加速，电子动量逐步增大，弯铁磁场随之升高，让弯转半径保持不变。注入时电子就已接近光速。','152 MeV → 2.9 GeV'],
 bump:['Approach the septum','靠近引出隔片',
 'Three slow bumper magnets ease the circulating orbit outward over the last 15 ms. At full strength the beam is 9.5 mm closer to a blade whose inner edge is 18 mm from the reference orbit. It still circulates on this side.',
 '最后约 15 ms，三块慢凸轨磁铁把循环轨道向外推移。隔片内缘距参考轨道 18 mm，束心向它靠近 9.5 mm，仍从环内一侧通过。','BR · Δx ×5'],
 extract:['Kick across the divide','快踢越过隔片',
 'On the selected turn a fast kicker acts 7.47 m upstream of the septum centre. The bunch clears the 1.5 mm sheet and enters the field of the thin septum. Its 7.62° deflection sends the beam out of the booster.',
 '在选定的一圈，快踢磁铁从引出切割铁中心上游 7.47 m 处给出偏转。束团绕过厚 1.5 mm 的隔片，进入薄切割铁的有场区，偏转 7.62° 后离开增强器。','BR → BTS · Δx ×5'],
 halo:['Trim the horizontal tails','截去横向束晕',
 'The red electrons lie far from the centre. Two staggered copper blades intercept them from opposite sides. The inclined faces send optical transition radiation down to a camera. The core and a second, tilted population pass.',
 '红色电子离轴较远。沿束向略微错开的两片铜刃从左右截住它们，斜面产生的光学渡越辐射向下进入相机。束核和另一组角度较大的电子继续通过。','BTS · 45°'],
 scrape:['Rotate the phase space','旋转相空间，再刮束',
 'The second pair of blades is horizontal too. The transport optics advance the horizontal betatron phase by a quarter turn. Electrons with a large initial angle now lie far from the centre and hit the second pair.',
 '第二对刮板同样沿水平方向开合。输运光学使水平 betatron 相位前进四分之一周期，原来角度较大的紫色电子变为横向离轴较大的电子，被第二对刮板截住。','BTS · Δμₓ = π/2'],
 bts:['Four bends between the rings','环间四次偏转',
 'After the initial doublet the line repeats a defocusing quadrupole, an 18° bend and a focusing quadrupole four times. Ten separate supplies let operators adjust the incoming beam size and divergence at the storage ring.',
 '入口双联组之后，散焦四极铁、18° 弯铁和聚焦四极铁依次组成四个单元。十台独立电源可分别调节四极铁，使束流尺寸和发散角匹配储存环入口。','BTS · 4 × 18°'],
 clock:['Find a common bucket time','两环的同步时刻',
 'The dots mark RF buckets on a common clock. The booster has 171 and the storage ring 285. A chosen pair returns to the two gold markers together every 855 ticks. Timing the gun against this coincidence selects the receiving bucket.',
 '圆点标记由同一射频时钟驱动的参考桶。增强器有 171 个桶，储存环有 285 个。每隔 855 拍，选定的一对桶同时回到两个金色标记处。按此信号安排电子枪触发，就能选择接收束团的桶。','5 BR = 3 SR'],
 kickers:['A bump across three straights','跨三个直段的局部凸轨',
 'Four kickers span S12, S01 and S02. Two intervening arcs reshape the orbit. The rising half of a six-turn pulse moves the stored bunch 15 mm inward at injection. The rest of the ring stays close to the reference orbit.',
 '四块冲击磁铁分布在 S12、S01 和 S02，轨道在中间两段弧区改变形状。六圈长的半正弦脉冲升至峰值，已存束团在注入点内移 15 mm。环上其余位置仍接近参考轨道。','K1 → K4 · Δx ×4'],
 inject:['Arrive parallel to the orbit','平行进入储存环',
 'First a thick septum turns the new train by 8.38°, then a thin one adds 7.62°. The blue electrons emerge parallel to the nominal orbit, 26 mm inside it. At peak bump they are still 11 mm from the green stored bunch.',
 '新束先经厚切割铁偏转 8.38°，再经薄切割铁偏转 7.62°。蓝色电子在参考轨道内侧 26 mm 处平行出射，与凸轨峰值处绿色的已存束相距 11 mm。','S01 · Δx ×4'],
 damp:['Clear the blade on return','下一圈避开隔片',
 'Watch the same point on successive returns. The kickers relax while the injected bunch oscillates about the moving orbit. It clears the septum on its first return. Later, radiation damping reduces the residual motion.',
 '在同一位置观察连续几圈。凸轨逐渐撤去，新束绕移动中的轨道振荡，第一次返回时已经避开隔片。随后辐射阻尼逐步减小残余振幅。','S01 · Δx ×4'],
 current:['Follow the missing charge','补入了多少电荷',
 'Gold flashes mark the three measurements. Multiply each ring’s current step by its revolution period to compare charges. Losses at the scrapers reduce the overall yield even when the ring captures nearly all arrivals.',
 '三个金色光圈依次标出测量时刻。将各环的流强变化量乘以各自的回旋周期，再比较三处电荷。储存环可以接住大部分到达的电子，但刮束损耗会降低总效率。','PCT → ICT → PCT'],
 gradient:['Bend and focus vertically','弯转同时竖直聚焦',
 'The three main quadrupole families focus horizontally. The dipole field also varies across the gap, providing vertical focusing. Each of the twelve cells has two of these bends. The straight retains a little horizontal dispersion.',
 '三族主四极铁都在水平方向聚焦。弯铁磁场沿横向变化，承担竖直聚焦。每个单元有两块这样的弯铁，全环共有 12 个单元。直线段仍保留少量水平色散。','SR · 12 × 2'],
 rf:['Restore the radiation loss','超导腔补回能量',
 'The single CESR-B cell in S12 supplies an RF voltage that changes during the transit. Here the bunch samples the falling side of the wave. This example replaces only the energy radiated by the bending magnets.',
 'S12 的 CESR-B 单单元超导腔提供交变射频电压。束团在波形下降沿到达。本例只补回电子在弯铁中辐射的能量，插入件还会产生额外损失。','S12 · 2.4 MV'],
 tune:['A notch in each spectrum','频谱凹口指示工作点',
 'Changing the field of a wiggler can shift the transverse tunes. With bunch feedback active, the two fractional tunes appear as dips in the averaged spectra. The electronics sample just before the 1 Hz injection trigger to avoid the kick.',
 '扭摆器磁场变化会使横向工作点漂移。逐束团横向反馈开启时，平均频谱中的两个凹口分别指示水平和竖直工作点的小数部分。系统在每秒一次的注入触发前采样，避开踢束瞬态。','S02 · iGp12'],
 feedback:['Correct two tunes together','两族四极铁协同校正',
 'The controls combine small changes to QFA and QFB across the ring. Each family affects both tunes differently. Every four seconds the next correction removes a fraction of the remaining errors. We now follow the stored beam into S05.',
 '控制系统组合调节全环 QFA 和 QFB 两族四极铁。它们对两个方向工作点的影响不同。每隔四秒校正一次，逐次消除部分剩余偏差。接下来跟随已存电子进入 S05。','QFA + QFB → S05']
};
const n=(v,d=2)=>v.toFixed(d);
export function ringReading(id,s,l){
 switch(id){
 case 'lattice':return [['βₓ',n(s.tw.x)+' m'],['βᵧ',n(s.tw.y)+' m'],[l('Bending magnets','弯铁总数'),'20 / 28']];
 case 'doris':return [[l('Gaps crossed','通过间隙'),n(s.count,1)+' / 10'],[l('Cavity','射频腔'),s.i?'II':'I'],[l('Cell transit','单元渡越时间'),'≈ 1 ns']];
 case 'rampBR':return [[l('Beam energy','电子能量'),n(s.energy/1000,3)+' GeV'],[l('Dipole field','弯铁磁场'),n(s.field,3)+' T'],[l('Ramp time','爬升时间'),n(s.ms,0)+' ms']];
 case 'bump':return [[l('Outward shift','外移量'),n(s.strength*9.5)+' mm'],[l('Space to blade','距隔片'),n(18-s.strength*9.5)+' mm'],[l('Time to extraction','距引出'),n(15*(1-s.f),1)+' ms']];
 case 'extract':return [[l('Kicker passed','经过快踢'),s.u<st.kick?l('No','否'):l('Yes','是')],[l('Septum entered','进入切割铁'),s.m<0?l('No','否'):l('Yes','是')],[l('From kicker','距快踢中心'),n(s.u-st.kick)+' m']];
 case 'halo':case 'scrape':return [[l('Charge remaining','剩余电荷'),n(s.charge)+' nC'],[l('Markers transmitted','通过标记'),s.rays.length+' / 86'],[l('Line position','输运里程'),n(s.m)+' m']];
 case 'bts':return [[l('Bends crossed','经过弯铁'),s.passed+' / 4'],[l('Main bend sum','主弯累计角'),18*s.passed+'°'],[l('Line position','输运里程'),n(s.m)+' m']];
 case 'clock':return [[l('Clock ticks','时钟计数'),n(s.n,0)+' / 855'],[l('Booster turns','增强器圈数'),n(s.br,2)],[l('Storage turns','储存环圈数'),n(s.sr,2)]];
 case 'kickers':return [[l('Stored at S01','S01 已存束位置'),n(-15*s.strength,1)+' mm'],[l('Pulse length','脉冲长度'),'3.42 µs'],[l('Turns elapsed','已过圈数'),n(s.turn,2)]];
 case 'inject':return [[l('Through last septum','末级切割进度'),n(Math.max(0,1-(st.inj-s.u)/1.16)*100,0)+'%'],[l('Exit offset','出口偏移'),'−26 mm'],[l('Final separation','出口间距'),'11 mm']];
 case 'damp':return [[l('Injected bunch','新束位置'),n(s.offset,1)+' mm'],[l('Stored bunch','已存束位置'),n(s.old,1)+' mm'],[l('Residual amplitude','残余振幅'),n(s.amp,1)+' mm']];
 case 'current':{
  const [br,bts,sr]=s.meters;
  const ratio=m=>sr.fill===1?n(100*sr.q/m.q,1)+'%':'—';
  return [[l('SR current','储存环流强'),n(s.current,3)+' mA'],[l('Captured · SR / BTS','俘获率 · SR / BTS'),ratio(bts)],[l('Overall · SR / BR','总效率 · SR / BR'),ratio(br)]];
 }
 case 'gradient':return [[l('Cell position','单元里程'),n(s.pos,2)+' m'],[l('Dipole field','弯铁磁场'),'1.354 T'],[l('Field gradient','磁场梯度'),'−38.7 T/m']];
 case 'rf':return [[l('Replaced energy','补回能量'),n(s.gain,1)+' keV'],[l('Phase at centre','中心到达相位'),n(s.phase*180/Math.PI,2)+'°'],[l('Cavity voltage','腔压峰值'),'2.4 MV']];
 case 'tune':case 'feedback':return [['Qₓ',n(10+s.x,4)],['Qᵧ',n(4+s.y,4)],id==='tune'?[l('Sampling','采样率'),'1 Hz']:[l('Corrections','已校正次数'),s.n+' / 4']];
 default:return null;
 }
}
