import {BTS} from './aus-rings.js';
import {smooth,fraction} from './aus-time.js';
const fmt=(x,n=1)=>Number(x).toFixed(n);
const count=(list,x)=>list.filter(v=>v.s<=x).length;
export const ringText={
 combined:['Bend and focus in one magnet','同一块磁铁既偏转又聚焦',
  'Follow the blue bunch into the alternating red BD and blue BF magnets. Each steers the reference orbit. A field gradient spreads the bunch horizontally in BD and focuses it in BF, with the opposite effect vertically.',
  '跟随蓝色束团穿过交替排列的红色 BD 和蓝色 BF。两种磁铁都使参考轨道弯曲。磁场梯度让束流在 BD 中水平散焦、在 BF 中水平聚焦，竖直方向的作用相反。','32 BD · 28 BF'],
 boRF:['Five gaps, one RF wave','五个间隙接力加速',
  'Adjacent cells have opposite field directions. The electrons take half an RF period to reach the next gap. The field reverses in that time, so the green force arrows point forward again as the bunch arrives.',
  '相邻腔室内的电场方向相反。电子飞到下一个间隙恰好约用半个射频周期，场的方向同时反转。束团抵达每个间隙时，表示电子受力的绿色箭头再次指向前方。','PETRA · 499.654 MHz'],
 ramp:['Raise momentum on the same orbit','在同一轨道上升能',
  'Each passage through the cavity adds energy. The bending fields rise with momentum to hold the same orbit. Watch a single train make representative turns. Even at injection the electrons already move at almost the speed of light.',
  '每次过腔都增加能量。弯转磁场与动量同步增大，让这一串电子沿相同轨道运行。动画抽取少数圈次演示。即使在注入时，电子也已接近光速。','103 MeV → 3.03 GeV'],
 flatTop:['Let the beam settle','高能平台上的束流阻尼',
  'At full energy the beam continues around the booster. Synchrotron radiation removes momentum along the direction of motion. RF restores the longitudinal component. Compare repeated images of the contracting bunch at one observation point.',
  '达到引出能量后，束流仍在增强器内循环。电子沿运动方向辐射并损失动量，射频腔主要补回纵向动量。在同一个观测点反复取样，可见束斑逐渐收缩。','150 ms · 3 GeV'],
 bump:['Move close to the septum','慢凸轨靠近切割片',
  'Four magnets shift the circulating orbit outwards. The thin gold blade separates the two channels. At the largest bump, the beam centre is still 3.5 mm short of crossing into the extraction channel.',
  '四块磁铁使局部闭轨向环外移动。金色薄片把循环通道和引出通道隔开。凸轨达到最大值时，束流中心离切割片仍有 3.5 毫米。','14.5 mm / 18 mm'],
 extract:['Clear the blade in one turn','一次快踢越过切割片',
  'The kicker changes the direction of the train. A short drift turns the angle into enough separation to clear the blade. The thin septum then bends the extracted electrons away from the green orbit. The thick septum steers them into the transfer line.',
  '冲击磁铁先改变整串电子的方向。经过一段漂移，角度差转化为足够的横向间距。薄切割磁铁使电子偏离绿色循环轨道，后面的厚切割磁铁把这串电子送入输运线。','4.9 mrad → 120 mrad'],
 bts:['Thread the space between rings','沿两环之间的通道输运',
  'Follow the extracted train around the first three of four main bends. Each bend redirects the beam. Position pickups flash green as the train passes, while current transformers sense its charge without intercepting it.',
  '出环后，电子串依次经过四个主弯中的前三个。每块弯铁都改变束流方向。电子通过时，位置拾取器闪绿，电流互感器可在不截断束流的情况下测量电荷。','BTS · 4 × BA-3'],
 match:['Fit the incoming beam','匹配入环束流',
  'The last bend aims at the storage ring. Twelve quadrupoles in five groups set the beam widths and convergence in both transverse planes. The pre-septum starts the final approach from the inside of the ring.',
  '最后一块主弯把束流指向储存环。沿线五组共十二块四极磁铁调节两个横向平面的束宽和会聚程度。预切割磁铁让电子从储存环内侧靠近注入点。','2 + 3 + 2 + 2 + 3'],
 srBump:['Open the injection orbit','四踢形成注入凸轨',
  'The green bunches are already stored. Two kickers in S14 and two in S02 move their orbit inwards at S01. The displacement is confined to the two arcs between the outer kickers, leaving the rest of the ring nearly unchanged.',
  '绿色束团已经在环中循环。S14 和 S02 各有两台冲击磁铁，一起将 S01 的闭轨向环内推近切割片。轨道偏移局限于最外侧两台冲击磁铁之间的两个弧区，环上其他位置基本不受影响。','S14 → S01 → S02'],
 inject:['Join a circulating bunch','从侧面补入已有束团',
  'The main septum brings blue electrons alongside a green bunch at the same energy and arrival time. They leave on parallel paths. As the bump falls, the stored orbit returns to its original position and the new electrons remain off axis.',
  '主切割磁铁把蓝色电子送到同能量、同时到达的绿色束团旁。两路电子沿平行方向离开。凸轨撤去，原有束团回到参考轨道，新电子仍偏离中心。','S01 · SEI-3'],
 damp:['Watch the injected motion fade','新注入电子的振荡衰减',
  'At the same pickup on successive turns, the new electrons appear on alternate sides of the green beam. Their oscillation shrinks as they radiate. The blue and green populations eventually overlap in the same RF bucket.',
  '在固定位置逐圈观察，新注入的电子在绿色束流两侧来回振荡。辐射阻尼让振幅逐渐减小。两组电子最终在同一个射频桶里重合。','S01 · x / x′'],
 topUp:['Replace lost charge','用补注恢复电流',
  'The stored current drifts down to 200 mA. Follow a single blue train through the transfer line. Its 75 bunches join 75 occupied buckets in about 150 ns, restoring 0.5 mA in this example.',
  '储存电流逐渐降到 200 毫安。蓝色束团串沿输运线过来，75 个束团在约 150 纳秒内依次进入已经有电子的 75 个桶位。本例补回 0.5 毫安。','200 → 200.5 mA'],
 stored:['Read the filling pattern','读懂储存环填充图样',
  'The gold marker follows the head of a train. In this example, 300 of the 360 possible RF buckets contain electrons. The empty interval rotates with the train. One complete revolution takes about 720 ns.',
  '金色标记跟随束团串的头部。这里用 360 个射频桶中的 300 个存放电子，其余空桶形成的缺口随束团串一起移动。电子绕行一圈约需 720 纳秒。','215.991 m · h = 360'],
 achromat:['Separate and reunite momenta','动量不同，先分开再会合',
  'Blue electrons have more momentum and bend less, so they run on the outside. Green electrons bend farther inward. The second bend and the surrounding optics bring the paths back together with the same direction at the next straight.',
  '蓝色电子动量较高，转弯较小，在外侧通过。绿色电子动量较低，轨迹靠近环心。第二块弯铁与周围的磁铁共同作用，让两条轨迹在下一直段入口处重新重合，方向也恢复一致。','14 DBA · 28 B'],
 rf:['Restore the radiated energy','用射频补回辐射能损',
  'Two installed cavities in S06 and two in S07 flank a radiating arc. For the dipoles alone, a synchronous electron needs 932 keV back per turn. It samples the combined RF voltage away from its crest, gaining only the energy it needs.',
  'S06、S07 各安装两座射频腔，中间隔着一段产生辐射的弧区。仅计弯铁辐射，同步电子每圈需补回 932 千电子伏。电子在偏离波峰的相位通过射频系统，从合成电压中得到所需能量。','499.677 MHz · 2 MV']
};
export function ringReading(stage,s,l){
 const {f,u,m}=s;
 switch(stage){
 case 'combined':return [[l('Booster position','沿环位置'),fmt(u,2)+' m'],[l('BD bend','BD 弯角'),'8.25°'],[l('BF bend','BF 弯角'),'3.43°']];
 case 'boRF':return [[l('Gaps crossed','已过间隙'),Math.floor(s.kicks+.001)+' / 5'],[l('Half period','半周期'),'1.001 ns'],[l('Harmonic number','谐波数'),'217']];
 case 'ramp':return [[l('Energy','能量'),fmt(s.energy/1000,3)+' GeV'],[l('BD field','BD 磁场'),fmt(s.bd,3)+' T'],[l('Peak voltage','峰值电压'),fmt(s.voltage,2)+' MV']];
 case 'flatTop':return [[l('Time at full energy','平台时间'),fmt(s.ms,2)+' ms'],[l('Relative width','相对束宽'),fmt(100*s.size)+'%'],[l('Revolutions','循环圈数'),Math.round(s.ms*1e6/434.3).toLocaleString('en-US')]];
 case 'bump':return [[l('Outward bump','向外凸轨'),fmt(s.mm)+' mm'],[l('Blade radius offset','切割片偏移'),'18.0 mm'],[l('Clearance','剩余间距'),fmt(18-s.mm)+' mm']];
 case 'extract':return [[l('Kick delivered','已获偏转角'),(s.kick?'4.9':'0.0')+' mrad'],[l('Offset at drift end','漂移末端偏移'),s.x<.26?'—':fmt(s.mm)+' mm'],[l('Thin septum','薄切割磁铁'),'120 mrad']];
 case 'bts':return [[l('Main bends passed','已过主弯'),count(BTS.bends,m)+' / 4'],[l('Quadrupoles passed','已过四极'),count(BTS.quads,m)+' / 12'],[l('Beam energy','束流能量'),'3.03 GeV']];
 case 'match':return [[l('Quadrupoles passed','已过四极'),count(BTS.quads,m)+' / 12'],[l('Pre-septum angle','预切割设计角'),'87.3 mrad'],[l('Main septum angle','主切割设计角'),'123.9 mrad']];
 case 'srBump':return [[l('Bump strength','凸轨幅度'),fmt(100*s.strength,0)+'%'],[l('Upstream kickers','上游冲击磁铁'),'S14 · K1/K2'],[l('Downstream','下游冲击磁铁'),'S02 · K3/K4']];
 case 'inject':return [[l('Bump remaining','剩余凸轨'),fmt(100*s.strength,0)+'%'],[l('Arrival energy','注入能量'),'3.03 GeV'],[l('Stored energy','储存能量'),'3.03 GeV']];
 case 'damp':return [[l('Displacement / A₀','位移 / 初始振幅'),fmt(s.x,3)],[l('Angle / A′₀','角度 / 初始角幅'),fmt(s.xp,3)],[l('Amplitude left','剩余振幅'),fmt(s.residual*100)+'%']];
 case 'topUp':return [[l('Stored current','储存电流'),fmt(s.current,3)+' mA'],[l('Bunches joined','已接收束团'),s.caught+' / 75'],[l('Charge restored','累计补入电荷'),fmt(s.charge,1)+' pC']];
 case 'stored':return [[l('Occupied buckets','占用桶数'),'300 / 360'],[l('Empty interval','空桶时长'),fmt(720.467/6)+' ns'],[l('Revolution','回旋周期'),'720.467 ns']];
 case 'achromat':return [[l('Cell coordinate','单元内位置'),fmt(s.h,2)+' m'],[l('Relative separation','相对间距'),fmt(s.dispersion/.155*100,0)+'%'],[l('Bend per dipole','单块弯铁偏转'),'12.86°']];
 case 'rf':return [[l('RF phase scan','射频相位扫描'),fmt(s.phase)+'°'],[l('Energy at this phase','该相位下的增能'),fmt(s.gain*1000,0)+' keV'],[l('Dipole radiation','弯铁总辐射功率'),'186.4 kW']];
 default:return null;
 }
}
