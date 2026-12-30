export const storageText={
 extraction:['Leave the booster','从增强器引出',
  'A fast kicker deflects the only bunch. The pulsed AC septum separates it from the circulating orbit. A DC septum bends it further into the transfer line.',
  '快速冲击磁铁偏转环内唯一的束团。交流脉冲隔板磁铁把它从原轨道分出，直流隔板磁铁再把束团送入输运线。','6 GeV · K → AC → DC'],
 bts:['Cross between tunnels','跨越两座环的隧道',
  'The transfer line narrows on the storage-ring side. Follow the green flashes up to the septum. Three monitors each measure one plane, then eleven measure both.',
  '进入储存环隧道后，输运线的孔径收窄。从本节到隔板磁铁，绿色闪光标出依次经过的探头。上游三台各测一个平面，下游十一台同时测量两个平面。','BTS · 3 + 11 BPM'],
 exchange:['Exchange two emittances','交换水平和竖直发射度',
  'Six skew quadrupoles couple horizontal and vertical motion. The wide, flat bunch becomes tall and narrow. A smaller horizontal emittance helps it clear a 2.8 mm gap at injection.',
  '六台斜四极磁铁耦合水平和竖直运动，原本宽扁的束斑逐渐变得窄而高。水平发射度减小，便于束团通过注入区约 2.8 毫米的水平间隙。','6 × EXQ · 2.8 mm'],
 select:['Find the weakest bunch','选择电荷最少的束团',
  'Rewind to the preparation for this shot. Compare nine charges at the same pickup. The red bunch has lost more electrons than its neighbours. Only its RF bucket will be renewed.',
  '回看本次注入前的准备。比较九个束团经过同一探头时的电荷，红色束团流失的电子比相邻束团更多。此次只替换它所在射频桶里的电子。','216 × 6 · h = 1296'],
 decohere:['Spread out the old bunch','让旧束团退相干',
  'About 250 turns before the exchange, a vertical kick starts a common oscillation. Slightly different tunes spread the phases. A wider footprint lowers the energy density at the absorber.',
  '交换前约 250 圈，竖直冲击使旧束团开始集体振荡。粒子之间的振荡频率略有差异，相位逐渐散开。束斑变大，打在吸收器上的能量密度随之降低。','ΔN ≈ 250'],
 septum:['Approach from inside','从储存环内侧靠近',
  'Follow the blue bunch through the last two bends and the pulsed septum. The blade shields the stored orbit. The red bunch reaches the stripline kickers on the same turn.',
  '跟随蓝色新束团穿过最后两块弯铁和脉冲隔板磁铁。隔板使储存束避开强磁场，红色旧束团和新束团在同一圈到达带状线冲击磁铁。','S39B → S39C · 1.493 m'],
 swap:['One pulse, two paths','同向踢，分两路',
  'All three striplines kick both bunches horizontally inward. This cancels the incoming angle of the blue bunch and deflects the red one off orbit. Their projected paths cross.',
  '三台带状线冲击磁铁同时把两团电子水平向环内侧踢。蓝色新束团的入射角被抵消，沿闭轨前进。红色旧束团偏离闭轨，两条轨迹在投影中交叉。','SL1 → SL2 → SL3'],
 absorber:['Intercept the old bunch','拦截旧束团',
  'The red bunch reaches an absorber in the first bending magnet of sector 40. Gold marks show where the same red particles land after the vertical kick. The blue bunch continues on the design orbit.',
  '红色旧束团进入第 40 扇区第一块弯铁内的吸收器，金色落点对应刚才因竖直冲击而散开的红色粒子。蓝色新束团留在设计轨道上继续运行。','S40 · BM-A'],
 pickups:['Read the passing charge','读出同一圈的电荷',
  'Replay the exchange at five pickups. Between the septum and the absorber, the same time gate sees both bunches. After the absorber, it sees only the new one.',
  '沿五个探头回放这次交换。隔板磁铁和吸收器之间，同一个时间窗内能看到两团电子。经过吸收器之后，只剩新束团的信号。','3.10 → 6.51 → 3.41 nC'],
 stored:['Fill every sixth bucket','每六个桶放一束',
  'In brightness mode, 216 bunches occupy every sixth RF bucket. Follow the new blue bunch past its unchanged neighbours. The net current rises only by the charge difference times the revolution frequency.',
  '亮度模式下，216 个束团等间距排列，每六个射频桶占一个。蓝色新束与邻束的间隔保持不变。环流增量等于新旧束团的电荷差乘以回旋频率。','200 mA · 216 × 17.04 ns'],
 lattice:['Trace a seven-bend arc','走过七弯铁磁结构',
  'Seven red magnets bend forward. Six purple magnets bend slightly back to shape the dispersion. Each arc turns the beam by 9°. Forty arcs close the orbit.',
  '七块红色主弯铁正向偏转，六块紫色反向弯铁小幅回折，调节色散。每个磁周期净偏转 9°，四十个周期构成闭合轨道。','7BA · 7 + 6'],
 rf:['Restore the radiated energy','补回辐射损失',
  'At the four gaps in sector 36, orange arrows mean forward force and purple arrows mean reverse force. Two more banks sit in sectors 37 and 40. Each centre samples the same phase. The three banks compensate the example dipole losses.',
  '第 36 扇区内四台腔的箭头表示电子受力，橙色向前，紫色向后。第 37 和 40 扇区各有另一组。过各腔中心时同步相位相同，三组腔合计补回示例中的弯铁辐射损失。','3 × 4 · 352 MHz'],
 lengthen:['Flatten the RF slope','让束团沿纵向展宽',
  'The beam excites a passive fourth-harmonic cavity in sector 38. Its voltage reduces the restoring slope near the bunch centre. The same charge occupies a longer bunch with a lower peak density.',
  '电子束激励第 38 扇区的被动四次谐波腔。谐波电压减小中心附近的纵向恢复斜率，同样多的电子分布到更长的束团内，峰值线密度降低。','4 × 352 MHz · S38']
};
const fmt=(x,n=2)=>x.toFixed(n);
export function storageReading(stage,s,l){
 switch(stage){
  case 'extraction':return [[l('Bunches leaving','引出束团数'),'1'],[l('Energy','能量'),'6 GeV'],[l('From kicker','距冲击磁铁'),fmt(s.m)+' m']];
  case 'bts':return [[l('BPMs passed','已过探头'),s.seen+' / 14'],[l('Last station','上一元件'),s.active],[l('Beam energy','束流能量'),'6 GeV']];
  case 'exchange':return [[l('Skew quads','已过斜四极'),s.passed+' / 6'],[l('Shares εx / εy','投影发射度占比'),fmt(s.profile.ex/17*100,0)+'% / '+fmt(s.profile.ey/17*100,0)+'%'],[l('BPMs passed','已过探头'),s.seen+' / 14']];
  case 'select':return [[l('Bunches','环内束团'),'216'],[l('Weakest seen','已见最低电荷'),fmt(s.minimum)+' nC'],[l('RF bucket step','射频桶间距'),'6']];
  case 'decohere':return [[l('Turns to swap','距交换圈数'),String(s.remaining)],[l('Centroid / A','质心 / A'),fmt(s.mean)],[l('RMS width / A','均方根束宽 / A'),fmt(s.rms)]];
  case 'septum':return [[l('BPMs passed','已过探头'),s.seen+' / 14'],[l('Peak field','峰值磁场'),'1.42 T'],[l('Blade exit','出口刃厚'),'3 mm']];
  case 'swap':return [[l('New bunch','新束团'),'3.41 nC'],[l('Old bunch','旧束团'),'3.10 nC'],[l('Inward kick','向内偏转'),fmt(s.totalKick)+' mrad']];
  case 'absorber':return [[l('Absorber','吸收器'),'S40 BM-A'],[l('Old bunch','旧束团'),s.old?l('In flight','飞行中'):l('Stopped','已吸收')],[l('Stored charge','留存电荷'),'3.41 nC']];
  case 'pickups':return [[l('Pickups passed','已过探头'),s.n+' / 5'],[l('Gated charge','门控电荷'),s.n?fmt(s.signal)+' nC':'—'],[l('Current change','环流变化'),'+'+fmt(s.deltaMA,3)+' mA']];
  case 'stored':return [[l('Circumference','储存环周长'),'1103.609 m'],[l('Bunch spacing','束团间隔'),'17.04 ns'],[l('Current','环流'),fmt(s.current,0)+' mA']];
  case 'lattice':return [[l('Element','元件'),s.active],[l('Net angle','累计弯角'),fmt(s.turn,3)+'°'],[l('Magnets per arc','每周期磁铁数'),'33']];
  case 'rf':return [[l('S36 cavities','已过 S36 基频腔'),s.pass+' / 4'],[l('Energy gained','本段补能'),fmt(s.gain*1000,1)+' keV'],[l('Turn loss','每圈损失'),'2.935 MeV']];
  case 'lengthen':return [[l('Harmonic voltage','谐波电压'),fmt(s.profile.v4)+' MV'],[l('RMS length','均方根束长'),fmt(s.ratio)+' σ₀'],[l('Relative peak','相对峰值'),fmt(s.profile.peak*Math.sqrt(2*Math.PI)*100,1)+'%']];
 }
}
