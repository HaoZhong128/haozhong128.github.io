export const injectorText={
 gun:['From heat to pulses','热阴极与脉冲选择',
  'Heat frees electrons at the RG2 cathode. The RF field draws them forward in packets. A fast kicker sends unwanted charge into a stop, leaving a short train for the linac. RG1 is the spare.',
  '加热使电子从 RG2 阴极逸出，射频场把它们一小团一小团地拉出。快速偏转器把不需要的电子送入挡块，只让一列短脉冲通过。RG1 是备用枪。','RG2 · S-band'],
 alpha:['Compress in the α magnet','α 磁铁压缩微束团',
  'Follow one selected micropulse. The blue head has higher momentum. It travels deeper into the field and takes a longer path. The teal tail catches up before both slices return to the same opening and enter L2.',
  '跟随选中的一个微束团。蓝色的束头动量较高，深入磁场，绕行距离更长。青色的束尾走较短的路，逐渐追上束头。两部分从同一个开口离开，转入 L2。','α · RG2 → L2'],
 linac:['Ride the travelling wave','沿行波加速',
  'A klystron feeds four 3 m structures through a pulse compressor. Watch a packet stay in the accelerating part of the RF wave. Its energy rises inside the copper cells and levels off in each gap.',
  '速调管通过脉冲压缩器为四根各长 3 米的加速结构供电。电子微束团随射频行波的加速相位前进，在铜腔内增能，在结构之间的漂移段能量不变。','L2 · 4 × 3 m'],
 chicane:['Remove the low-energy tail','弯转分能与刮束',
  'At the middle of the four bends, the low-momentum tail in orange has moved farther out. A scraper intercepts it. The selected electrons return to the axis in the last two bends.',
  '四块弯铁让不同动量的电子在中间分开。橙色的低动量尾部偏得更远，撞上刮束器。通过的电子经后两块弯铁回到原轴线。','L3 · FS1'],
 ltp:['Send 425 MeV electrons to PAR','将 425 MeV 电子送往累积环',
  'L4 and L5 add energy in eight more structures. At the end of the linac, dipole LTP:B1 directs the pulse toward the accumulator. The straight branch is idle in this mode.',
  '电子依次通过 L4、L5 的八根加速结构。在直线末端，弯铁 LTP:B1 把脉冲导向粒子累积环 PAR。本模式下，直行支路不走束。','L4 → L5 → LTP'],
 parStack:['Four pulses, one bucket','四次注入同一个桶',
  'Each new pulse arrives beside the stored charge. Two kickers and a septum bring the orbits together. Radiation damps the residual oscillation while the fundamental cavity holds all four pulses in one RF bucket.',
  '每个新脉冲都从已存电子团的侧面进入。两台冲击磁铁配合切割磁铁合并轨迹，同步辐射逐渐阻尼残余振荡。基波腔把四次注入的电子都留在同一个射频桶里。','PAR · 30.666 m'],
 parRF:['Shorten the stored bunch','十二次谐波压缩',
  'The fundamental cavity already holds one bunch. Raising RF12 steepens the restoring voltage near its centre. The same charge now fits in a shorter time window for booster capture.',
  '基波腔已捕获单个束团。升高十二次谐波腔的电压，束心附近的恢复电压斜率变陡。相同电荷被压入更短的时间窗，方便增强器捕获。','RF1 + RF12'],
 ptb:['Out through the same septum','从共用切割磁铁引出',
  'The extraction kicker launches the bunch off the closed orbit. It leaves through the shared PAR septum. Two bends on the PTB line steer it toward the upper straight of the booster.',
  '引出冲击磁铁使束团偏离闭轨，束团通过与注入共用的切割磁铁离开 PAR。PTB 输运线上的两块弯铁将它送往增强器上方的直线段。','PAR → PTB'],
 boCapture:['Catch a single bunch','增强器单束捕获',
  'The septum bends the incoming bunch toward the circulating orbit. A timed kick trims the remaining angle. The first pair of RF cavities captures the bunch in one of 432 buckets.',
  '切割磁铁让入射束团接近增强器闭轨。定时触发的冲击磁铁修正剩余角度，第一对射频腔把这一个束团捕获到 432 个桶中的一个。','425 MeV · h = 432'],
 boRamp:['Ramp to 6 GeV','同步升能至 6 GeV',
  'One bunch circulates. The bending field rises with momentum to keep the orbit fixed. Four RF cavities supply the energy gain and replace a rapidly growing radiation loss. The electrons already travel close to light speed.',
  '环中只有一个束团。弯铁磁场随动量升高，使轨道保持不变。四台射频腔一边加速，一边补偿迅速增长的辐射损失。电子在注入时就已接近光速。','368 m · 190 ms'],
 boSync:['Meet the target bucket','对准目标射频桶',
  'Replay the timing correction during the ramp. A small temporary RF frequency increase advances a late bunch. It reaches the teal timing marker as the frequency offset returns to zero.',
  '重放爬升过程中的一次定时修正。增强器暂时略微提高射频频率，让原本晚到的束团逐渐提前。频率偏移回到零时，电子团与青色的目标时刻标记重合。','IETS · RF']
};
const fixed=(a,n=2)=>a.toFixed(n);
export function injectorReading(stage,s,l){
 switch(stage){
  case 'gun':return [[l('Packets passed','已放行微束团'),s.accepted+' / 29'],[l('Pulse window','脉冲宽度'),'~10 ns'],[l('Repetition','重复频率'),'30 Hz']];
  case 'alpha':return [[l('Head path','束头路程'),l('Longer','较长')],[l('Tail path','束尾路程'),l('Shorter','较短')],[l('RMS example','均方根示例'),fixed(s.widthPS,1)+' ps']];
  case 'linac':return [[l('Structure','已通过结构'),s.sectionsPassed+' / 4'],[l('Length each','每根长度'),'3 m'],[l('Example energy','示例能量'),fixed(s.energyMeV,0)+' MeV']];
  case 'chicane':return [[l('Section','位置'),'L3'],[l('Dipoles','弯铁数'),'4'],[l('Tail','尾部'),s.tailGone?l('Stopped','已截去'):l('In flight','在途')]];
  case 'ltp':return [[l('L4 + L5 passed','已过 L4、L5'),(s.sectionsPassed-4)+' / 8'],[l('Energy','能量'),fixed(s.energyMeV,0)+' MeV'],[l('Pulse','脉冲电荷'),'~1 nC']];
  case 'parStack':return [[l('Injections','注入次数'),s.n+' / 4'],[l('Spacing','注入间隔'),'33.3 ms'],[l('Example charge','示例电荷'),fixed(s.charge)+' nC']];
  case 'parRF':return [[l('Harmonic voltage','谐波电压'),fixed(s.rf12,1)+' kV'],[l('RF12','十二次谐波'),'117.31 MHz'],[l('RMS reference','均方根参考值'),fixed(s.sigmaPS,0)+' ps']];
  case 'ptb':return [[l('Direction','输运方向'),'PAR → BO'],[l('Energy','能量'),'425 MeV'],[l('Example charge','示例电荷'),fixed(s.charge)+' nC']];
  case 'boCapture':return [[l('Stored bunches','捕获束团数'),s.f<.4?'0':'1'],[l('RF frequency','射频频率'),'~352 MHz'],[l('Bunch charge','束团电荷'),fixed(s.charge)+' nC']];
  case 'boRamp':return [[l('Ramp time','爬升时间'),fixed(s.tMS,0)+' ms'],[l('Beam energy','束流能量'),fixed(s.energyMeV/1000,3)+' GeV'],[l('Loss per turn','每圈损失'),fixed(s.loss,3)+' MeV']];
  case 'boSync':return [[l('RF correction','频率修正'),'+'+fixed(Math.max(0,s.offsetHz),1)+' Hz'],[l('Delay','到达延迟'),fixed(Math.max(0,s.errorNS),2)+' ns'],[l('Exit energy','引出能量'),'6 GeV']];
 }
}
