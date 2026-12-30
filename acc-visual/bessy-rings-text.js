import {boOffset,stations,top,pattern,bucketPeriod,btsSize} from './bessy-rings.js';
export const ringText={
 fodo:['Focus in alternating planes','交替聚焦的 FODO 单元',
 'Two quadrupoles flank each long bending magnet. The first narrows a horizontal fan of trajectories. The next focuses vertically. Watch the pale blue envelope change shape as the beam passes through one of 16 cells.',
 '每块长弯铁两端各有一块四极铁。第一块使水平方向的轨迹趋向会聚，第二块在竖直方向聚焦。观察浅蓝色包络经过一个单元时如何变形。增强器一共有 16 个这样的单元。','FODO · 6 m'],
 position:['Locate the bunch without a screen','四个按钮测出束流位置',
 'Four electrodes sense a passing bunch through the electric field it induces at the chamber wall. A nearby button gives a stronger signal. Compare opposite pairs as the beam centre moves over successive passages.',
 '束团经过时，四个按钮电极感应到腔壁上的电信号。离束团越近，信号越强。观察同一探头连续多圈的读数，比较相对两侧信号，可以推算束团中心的偏移。','31 BPMs · 4 × 90°'],
 synchrotron:['Cross three accelerating gaps','三次过隙加速',
 'Inside the booster RF cavity, adjacent cells have opposing fields. It takes the electrons about half a radio-frequency cycle to reach the next gap. The force has reversed by then and points forward again as the bunch crosses.',
 '增强器射频腔相邻腔室的场方向相反。电子飞到下一个间隙需要约半个射频周期，其间电场也刚好反向。因此束团抵达每个间隙时，受到的纵向力都朝前。','DESY · 499.65 MHz'],
 white:['Extract before the field peaks','在磁场到顶之前引出',
 'The RF cavity raises the momentum. Three resonant White circuits drive the dipoles and both quadrupole families in step. The bunch reaches its extraction energy before the field peaks. Only a few representative turns are drawn.',
 '射频腔提高电子动量。三套 White 谐振电路分别驱动弯铁、聚焦与散焦四极铁，使磁场同步增强。磁场尚未达到峰值，束流已达到引出能量。画面只选取少数圈次。','10 Hz · 50 MeV → 1.72 GeV'],
 prebump:['Bring the orbit to the blade','预凸轨靠近切割片',
 'Three magnets move part of the circulating orbit towards the outer edge of the booster. The blue bunch still passes on the ring side of the thin septum blade. The pulsed kicker is waiting for a later passage.',
 '三块磁铁将局部闭轨推向增强器外侧。即使到达最大偏移，蓝色束团也仍然从切割片的环内侧经过。冲击磁铁要等到后续指定的圈次才触发。','3 × pre-bump'],
 extract:['Clear the septum in one turn','快踢跨过切割片',
 'On the selected turn the fast kicker adds a small outward angle. By the time the bunch reaches the blade it has crossed to the extraction side. The pre-septum and main septum guide it clear of the green circulating path.',
 '指定圈次到来，冲击磁铁给束团一个向外的小偏角。飞到切割片入口前，束团已越过分界线。随后预切割磁铁和主切割磁铁将它引向输运线，离开绿色的循环轨道。','Kicker → septa'],
 transfer:['Thread the first 22° bend','通过第一块 22° 弯铁',
 'A quadrupole triplet reshapes the bunch before the first of two main bends. The 22° magnet changes the direction of the beam. Following the beam along the transfer line reveals where an aperture can remove its outer tail.',
 '四极三联组先调节束团的横向形状。随后，两块主弯铁中的第一块让束流转过 22°。沿全能量输运线继续前进，留意可以截去束流外围粒子的开口。','BTS · B1'],
 collimate:['Take out the halo','用刮束器截去束晕',
 'The two opposing jaws intercept the red outliers. The central blue core fits through the gap. Downstream, the second bend and final quadrupoles steer and match the surviving beam to the storage ring.',
 '相对放置的两片挡块拦下红色的外围粒子。蓝色的束芯穿过开口。下游第二块弯铁改变方向，末段四极铁将剩余束流的横向形状调到适合注入储存环的状态。','BTS · B2'],
 kickers:['Make room in straight H01','H01 直段的四踢凸轨',
 'Four pulsed magnets move the green stored beam towards the incoming channel. The first pair creates a parallel offset at the septum. The second pair returns the orbit to its original position and direction beyond H01.',
 '四块冲击磁铁使绿色的储存束向注入通道靠近。第一对磁铁在切割片旁形成一段平移的轨道，第二对消去这一偏移，使电子离开 H01 直段时恢复原来的位置和方向。','H01 · K1–K4'],
 inject:['Meet in the same RF bucket','同一射频桶内会合',
 'A blue bunch enters from inside the ring as a stored green bunch reaches H01. They arrive in the same time slot, but at different horizontal positions. The orbit bump collapses after the injection pulse.',
 '蓝色新束从环内侧进入时，绿色的已有束团也正好抵达 H01。它们落在同一个时间槽内，但水平位置还有差别。随着注入脉冲结束，局部凸轨回落。','H01 · e⁻ + e⁻'],
 damp:['Damp the injection oscillation','注入振荡逐渐衰减',
 'Look at the same pickup on successive turns. The fresh charge oscillates around the stored beam. Radiation removes momentum along each electron’s direction of travel. RF replaces longitudinal momentum, so the transverse oscillation shrinks.',
 '固定在同一探头观察多个圈次。新注入的电子在储存束两侧来回振荡。同步辐射使电子沿运动方向损失动量，射频主要补回纵向动量，横向振荡振幅因而逐渐减小。','H01 · x / x′'],
 topUp:['Replace the lost charge','补回损失的电荷',
 'Stored current slowly falls between injections. Follow the blue pulse to H01. Of the 0.34 nC reaching the storage ring in this example, 98% remains captured. That small addition brings the current back to 300 mA.',
 '两次补注之间，储存流强缓慢下降。跟随蓝色脉冲来到 H01。示例中抵达储存环的电荷为 0.34 nC，其中 98% 被俘获。这一点增量使流强回到 300 mA。','Top-up · 300 mA'],
 hybrid:['Read the hybrid fill','混合填充的 373 个束团',
 'A single red bunch sits in a long gap. Two purple bunches can be excited transversely for pulse picking. Seven amber bunches support laser slicing. They share the same ring with the green main train.',
 '一个红色单团位于长间隙中。两个紫色束团可以受到横向激励，用于挑选光脉冲。七个橙色束团用于激光切片。它们与绿色的主束列一起在同一储存环中运行。','373 / 400'],
 timing:['A single bunch in the gap','间隙里的一束脉冲',
 'At one observation point, each RF bucket passes about 2 ns after its neighbour. The main train stops, bunch 201 arrives alone and the train resumes. Watch the teal jaws open for 10 ns. Only this bunch gives a gold signal in the simulated detector.',
 '在固定观测点，相邻射频桶约相差 2 纳秒。主束列暂时中断，201 号束团单独到达，随后主束列恢复。青色标记张开时，示例探测器接收光子。10 纳秒时间窗内只有这个束团点亮金色信号。','Bucket 201 · 56 ns'],
 beta:['Alternate wide and narrow waists','高低 β 直段交替',
 'Track the beam from a high-beta straight to a low-beta straight through two bends. The quadrupoles reshape the horizontal envelope. For the same emittance, a lower beta gives a smaller beam width and a larger angular spread at a waist.',
 '沿两块弯铁，从高 β 直段移动到低 β 直段，观察四极铁如何改变水平包络。发射度相同时，束腰处的 β 越小，束斑越窄，角度分布越宽。','H03 → L04'],
 rf:['Repay one turn of radiation','四座主腔补回辐射损失',
 'Teal arrows push the electrons forward and purple ones push them back. At each gap centre the bunch sees a forward force at one quarter of its peak. The four kicks restore 280 keV per turn in this example.',
 'L16 四座主腔的箭头表示电子受力方向，青色向前，紫色向后。每次到达间隙中心，束团受到的力都朝前，大小为峰值的四分之一。四次合计补回示例中每圈辐射掉的 280 keV。','4 × RF · 1.12 MV']
};
const d=(x,p=2)=>x.toFixed(p),r=(a,b)=>Math.round(100*a/b)+'%';
export function ringReading(id,s,l){
 const {u,f,m}=s;
 switch(id){
 case 'fodo':return [['βx',d(s.tw.x)+' m'],['βy',d(s.tw.y)+' m'],[l('Cell position','单元内位置'),d(u-30)+' m']];
 case 'position':return [[l('Horizontal','水平位置'),d(s.x)+' mm'],[l('Vertical','竖直位置'),d(s.y)+' mm'],[l('Button sum','信号总和'),'1.000']];
 case 'synchrotron':return [[l('Gap progress','过隙进度'),d(s.gaps,1)+' / 3'],[l('Half period','半周期'),'1.001 ns'],[l('RF buckets','射频桶数'),'160']];
 case 'white':return [[l('Beam energy','电子能量'),s.energy<999.5?d(s.energy,0)+' MeV':d(s.energy/1000,3)+' GeV'],[l('Cycle time','周期内时刻'),d(s.ms,3)+' ms'],[l('Dipole field','弯铁磁场'),d(s.field,3)+' T']];
 case 'prebump':return [[l('Bump strength','凸轨强度'),r(s.strength,1)],[l('At the blade','切割片处'),r(s.strength*boOffset(-.82),stations.boBlade)],[l('Fast kicker','快踢状态'),l('Off','未触发')]];
 case 'extract':return [[l('Fast kick applied','快踢已施加'),s.kick?l('Yes','是'):l('No','否')],[l('Past the blade','已过切割片入口'),u>=-.82?l('Yes','是'):l('No','否')],[l('Extraction time','引出时刻'),'38.192 ms']];
 case 'transfer':return [[l('Along transfer','沿输运线'),d(m)+' m'],[l('Main bends passed','已过主弯'),(m>=6.345?'1':'0')+' / 2'],[l('Width index','相对束宽'),d(btsSize(m)/.04)]];
 case 'collimate':return [[l('Outer tail','束晕'),s.stopped?l('Stopped','已截去'):l('Incoming','正接近')],[l('Along transfer','沿输运线'),d(m)+' m'],[l('Main bends passed','已过主弯'),(m>=17.548?'2':'1')+' / 2']];
 case 'kickers':return [[l('Bump strength','凸轨强度'),r(s.strength,1)],[l('Design offset','设计凸轨偏移'),d(17*s.strength,1)+' mm'],[l('Inside H01','H01 冲击磁铁'),'4']];
 case 'inject':return [[l('Bump remaining','剩余凸轨'),r(s.strength,1)],[l('New charge','新束电荷'),'0.34 nC'],[l('Injection energy','注入能量'),'1.72 GeV']];
 case 'damp':return [[l('Amplitude left','剩余振幅'),d(100*s.residual,1)+'%'],['x / A₀',d(s.x,3)],['x′ / A′₀',d(s.xp,3)]];
 case 'topUp':return [[l('Ring current','储存流强'),d(s.current,3)+' mA'],[l('Refill increment','补注增量'),d(top.delta,3)+' mA'],[l('Capture','俘获效率'),'98%']];
 case 'hybrid':return [[l('Occupied buckets','占用桶数'),'373 / 400'],[l('Main train','普通束团'),'363'],[l('Revolution','回旋周期'),d(400*bucketPeriod,2)+' ns']];
 case 'timing':{
  const a=pattern[s.bucket-1];
  return [[l('Bucket at pickup','探头处的桶号'),'#'+a.n],[l('Bunch current','单团流强'),d(a.mA,2)+' mA'],[l('Detector','探测器'),s.pass?l('Pulse','收到脉冲'):s.gateOpen?l('Open','开窗'):l('Closed','关闭')]];
 }
 case 'beta':return [['βx',d(s.b)+' m'],['σx / σ₀',d(Math.sqrt(s.b/17),3)],[l('Along H03 → L04','单元内位置'),d(m)+' m']];
 case 'rf':return [[l('Energy regained','已补能量'),d(s.gain,1)+' keV'],[l('Gaps crossed','已过间隙'),s.gaps+' / 4'],[l('Synchronous phase','同步相位'),d(s.phase*180/Math.PI,1)+'°']];
 default:return null;
 }
}
