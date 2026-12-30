import {micro,orbit,boosterGeometry as B,TL1,beamSigma,bump} from './indus-injector.js';
import {TAU,rad} from './indus-time.js';

export const injectorText={
 microCathode:['Electrons from a hot cathode','热阴极发射电子',
  'Heat releases electrons from a cathode inside the microwave cavity. At 20 mA, a half-microsecond pulse carries about 10 nC before transport losses. Follow a small group inside one such pulse.',
  '微波腔内的阴极受热后放出电子。取 20 mA 的脉冲电流，持续半微秒，离开微加速器的总电荷量约为 10 nC。接下来跟随其中一小群电子。','20 mA · 0.5 µs'],
 microGap:['The first pass through the gap','第一次通过加速缝',
  'Watch the arrows at the gap. The electron crosses while the force points forward. The model sets the first orbit at 1.27 MeV to give a return time of two RF periods. Once it leaves the gap the magnetic field only bends its path.',
  '缝口箭头表示电子所受电场力。它趁力朝前时过缝，离开后磁场只使它转向。示例把第一圈动能设为约 1.27 MeV，让电子恰好经过两个射频周期回到原位。','2.856 GHz'],
 microReturn:['A circle back to the cavity','转一圈回到同一只腔',
  'The uniform field closes the first circular orbit. Here one turn takes two microwave periods. The field has reversed twice per period and points the same way when the electron returns.',
  '均匀磁场使电子沿圆轨道回到原处。示例把第一圈的飞行时间设为两个微波周期。每周期电场换向两次，电子回到加速缝时又遇到同向的加速力。','T₁ = 2 / f'],
 microSync:['One more RF cycle per turn','每圈多走一个射频周期',
  'Each crossing adds about 0.892 MeV. With the field held at 0.178 T, that raises the return time by one RF period. Even as the track grows, electrons reach the gap at the same phase.',
  '每次回到加速缝，电子又获得约 0.892 MeV 能量。磁场保持在 0.178 T，这份能量恰好使下一圈多用一个射频周期。轨道在变大，到达加速缝的相位依然相同。','ΔT ≈ 350.1 ps'],
 microSpans:['The centre of each orbit moves','半径与圆心一起变化',
  'At constant field the radius grows with momentum. Each new circle touches the preceding one at the microwave gap. Watch the centres shift as the opposite edges of the orbits spread apart.',
  '保持磁场不变，动量越大，弯转半径越大。每个新圆都在微波加速缝处与前一个圆相切。圆心逐次偏移，磁腔对面的相邻轨道逐渐分开。','p = eBρ'],
 microOuter:['Reach the outer orbit','到达最外圈',
  'By orbit 22 the kinetic energy is about 20 MeV. The bending radius has grown to 38.4 cm. The outer track reaches a take-off channel opposite the cavity and leaves before the next return.',
  '第 22 圈的电子动能已达到约 20 MeV，弯转半径约 38.4 厘米。电子在加速腔对面遇到引出通道，从最外圈离开，不再返回腔口。','22 · 20 MeV'],
 microTakeoff:['Leave along the tangent','沿切线离开微加速器',
  'The extraction channel screens the bending field on the outer trajectory. Without the transverse force the electrons travel straight, tangent to orbit 22. TL1 carries this pulse to the booster.',
  '引出通道在最外圈屏蔽弯转磁场。横向磁力消失后，电子沿第 22 圈的切线直行。第一条输运线 TL1 将这列电子送往增强器。','TL1 · 20 MeV'],
 tl1First:['One quadrupole, two signs','四极铁的两个聚焦方向',
  'In the first quadrupole, horizontal rays in green turn inwards while vertical rays in violet spread out. The next quadrupole swaps these actions. Watch the slopes change at each lens.',
  '绿色代表水平方向的电子轨迹，紫色代表竖直方向。第一块四极铁使水平轨迹向内折转、竖直轨迹向外展开，下一块则交换两个方向的作用。留意过磁铁前后轨迹斜率的变化。','QF → QD'],
 tl1Second:['Control a drifting beam','在漂移中控制束流尺寸',
  'A drift converts an angular spread into a change in beam width. The second quadrupole pair adjusts the slopes again before the bend. Small steering magnets trim the trajectory of the beam centre.',
  '在没有聚焦力的漂移段，角度差会积累成位置差。第二对四极铁在弯转前再次调整轨迹斜率。沿途的小型校正磁铁用来微调束流中心的位置和方向。','TL1 · Q3 / Q4'],
 tl1Bend:['Turn towards the booster','向增强器偏转',
  'The first dipole turns the incoming beam through 15°. Its speed is unchanged. The next 15° change in direction will occur at the injection septum beside the first straight section.',
  '第一块弯铁让电子方向改变 15°，速率保持不变。接下来还要经过第一直节旁的注入隔板，才能再偏转 15°，与增强器的局部轨道平行。','TL1 · 15°'],
 tl1Exit:['Match the entrance optics','匹配注入前的束流',
  'After the bend, the last doublet reverses the order of the first two. It acts on both the beam width and the angular spread. The pulse arrives outside the stored orbit, ready to enter S1.',
  '经过弯铁后，第三对四极铁的排列顺序与前两对相反。它们同时调节束流的横向尺寸和角度分布。电子脉冲沿环外侧接近第一直节 S1。','QD → QF'],
 threeBump:['Move the orbit towards the blade','三台踢磁铁建立局部凸轨',
  'Three pulsed magnets work together. The first steers the reference orbit outwards, the second turns it back and the third restores its direction. The teal line approaches the septum only near S1.',
  '三台脉冲磁铁依次作用。第一台将参考轨道向外推，第二台使其折返，第三台恢复原来的方向。观察青绿色轨道如何只在 S1 附近靠近注入隔板。','3 · 13 µs'],
 injSept:['Two paths beside a thin septum','隔板两侧的两条轨道',
  'The 15° injection magnet bends the incoming pulse on the outer side of the thin blade. On the inner side, the circulating orbit stays largely shielded from this field. The two paths leave nearly parallel.',
  '15° 注入磁铁在薄隔板外侧偏转来束。隔板内侧的循环轨道受到的磁场很小。两条轨道在出口处几乎平行，横向位置仍有差别。','S1 · 15°'],
 injectTurns:['One pulse spans several turns','一个脉冲跨过五圈多',
  'At nearly the speed of light, a turn takes about 95 ns. The front of the pulse has returned five times while its tail is still entering. Follow the dark new slices and the lighter returning electrons on opposite sides of the blade.',
  '电子接近光速，在增强器中每圈约用 95 ns。脉冲尾部还在注入时，头部已经绕回了五次。深蓝色代表本圈新注入的电子，浅蓝色表示已绕过一圈以上的电子。','0.5 µs · 5.27'],
 boosterCapture:['Gather into three bunches','射频俘获形成三个束团',
  'As the injection bump falls, electrons spread around the ring. Phase-dependent energy changes and different flight times concentrate them around three stable arrival phases. The animation compresses the capture process.',
  '注入凸轨回落，电子沿全环展开。不同相位的电子在腔中获得不同的能量，回转时间也随之改变，电子逐渐集中到三个稳定的到达相位附近。俘获过程经过时间压缩。','h = 3'],
 boosterRF:['Three passages per turn','每圈三个束团依次过腔',
  'Watch the gap in S6. The cavity field oscillates once between bunches, so all three see the same accelerating phase. The RF frequency is roughly three times the revolution frequency.',
  '观察第六直节 S6 中的加速缝。相邻两个束团到达的间隔恰好让腔场振荡一次，三个束团因而看到相同的加速相位。射频频率约为回转频率的三倍。','31.6 MHz'],
 boosterLattice:['Six bends close the orbit','六次弯转闭合轨道',
  'Follow the bunches clockwise. Each 60° dipole turns their direction. A pair of quadrupoles in each of the six cells controls the transverse beam envelope as the bunches travel between bends.',
  '跟随束团顺时针绕行。每块主弯铁使束流转过 60°。全环分成六个周期，每个周期配有一对四极铁，控制束流在相邻弯铁之间的横向包络。','6 × 60° · 28.44 m'],
 ramp450:['First cycle to 450 MeV','第一轮升至 450 MeV',
  'For Indus-1, the RF raises the kinetic energy from 20 to 450 MeV. As momentum rises, the dipole field increases in step to keep the same orbit radius. The orange bands indicate the growing field.',
  '向 Indus-1 供束时，射频腔将电子动能从 20 MeV 提高到 450 MeV。动量越大，主弯铁磁场也要相应增强，才能维持相同的弯转半径。橙色带表示磁场增强。','20 → 450 MeV'],
 extract450:['Two bunches towards Indus-1','向 Indus-1 引出两束',
  'The bunch that arrives on the rising edge receives only part of the kick. Two later bunches meet the flat top in succession. Follow the first usable bunch through the common S4 septum towards Indus-1.',
  '最早到达的束团遇到磁场上升沿，偏转量不足。后两个束团将依次遇到脉冲平顶。先跟随第一束可用电子，经过 S4 共用引出隔板，前往 Indus-1。','S3 → S4 · 450 MeV'],
 ramp550:['A fresh cycle for Indus-2','另一个周期向 Indus-2 供束',
  'A new 20 MeV pulse fills the same booster. This time acceleration continues past 450 MeV to 550 MeV. A higher field now holds the more energetic electrons on the same six-sided orbit.',
  '新的 20 MeV 电子脉冲进入同一台增强器。这一轮升能经过 450 MeV 后还要继续，直到 550 MeV。更强的磁场将动量更高的电子维持在同一条六边形轨道上。','20 → 550 MeV'],
 fastKick:['Which bunches see the flat top?','哪两个束团能赶上平顶？',
  'At S3 the field takes about 40 ns to rise in this example. Bunches arrive 31.6 ns apart. The grey bunch misses the full kick. The dark blue one arrives on the flat top, with the light blue one following.',
  'S3 快踢磁铁在这个示例中约需 40 ns 建立磁场，相邻束团只相隔 31.6 ns。灰色束团未获得足够偏转，深蓝色束团在平顶到达，浅蓝色束团随后跟上。','S3 · 12 mrad'],
 extract550:['The septum separates the paths','隔板把引出轨道与闭轨分开',
  'The kick creates a transverse offset at S4. The 16° septum then bends the leading bunch into TL2. The second is still 9.48 m behind, a time interval equivalent to 16 RF buckets in Indus-2.',
  '快踢产生的微小偏角在 S4 变成横向位置差。16° 引出隔板随后将第一束电子偏转到 TL2。此刻第二束还在后方 9.48 米，时间间隔相当于 Indus-2 的 16 个射频桶。','S4 · 16°']
};

const period=1e12/micro.frequency;
const deg=v=>Math.abs(Math.atan2(v[2],v[0])/rad).toFixed(1)+'°';
const mm=x=>(x*1000).toFixed(1)+' mm';
const m=x=>x.toFixed(2)+' m';
const ns=x=>x.toFixed(1)+' ns';
const MeV=x=>x.toFixed(1)+' MeV';
const pct=x=>(100*x).toFixed(0)+'%';
export function injectorReading(id,s,l){
 const {i,f,z,n,part,time,energy,turns,lead,bumpScale}=s;
 const a=orbit(n),circ=B.C/B.speed,gap=B.spacing/B.speed;
 const ord=[l('Orbit','轨道编号'),n+' / 22'],T=[l('Kinetic energy','动能'),MeV(energy)],pos=[l('Along TL1','TL1 位置'),m(z)];
 const theta=[l('Turn so far','累计偏转'),deg(TL1.dir(z))];
 if(!i)return [[l('Pulse current','脉冲电流'),'20 mA'],[l('Time in pulse','脉冲内时刻'),(500*f).toFixed(0)+' ns'],[l('Charge passed','累计电荷量'),(10*f).toFixed(1)+' nC']];
 if(i===1)return [[l('Frequency','微波频率'),'2.856 GHz'],[l('Force / peak','相对加速力'),Math.cos(s.frame).toFixed(2)],T];
 if(i===2)return [[l('Lap fraction','已走圈数'),part.toFixed(2)],[l('Elapsed','已用时间'),(part*1e12*a.period).toFixed(1)+' ps'],[l('Radius','半径'),mm(a.radius)]];
 if(i===3)return [ord,[l('RF cycles per lap','每圈射频周期'),String(n+1)],[l('Added per lap','每圈时间增量'),period.toFixed(1)+' ps']];
 if(i===4||i===5)return [ord,[l('Bend radius','弯转半径'),mm(a.radius)],T];
 if(i===6)return [pos,[l('Exit orbit','引出轨道'),'22'],T];
 if(i===9)return [pos,theta,[l('Dipole','弯转磁铁'),'15°']];
 if(i===12)return [theta,[l('Septum turn','隔板偏转'),(Math.max(0,Math.abs(Math.atan2(TL1.dir(z)[2],TL1.dir(z)[0])/rad)-15)).toFixed(1)+'°'],T];
 if(i>=7&&i<=10)return [pos,['σₓ',beamSigma(z).toFixed(2)+' mm'],['σᵧ',beamSigma(z,-1).toFixed(2)+' mm']];
 if(i===11)return [[l('Kickers','踢磁铁'),'3'],[l('Relative field','相对磁场'),pct(bumpScale)],[l('Orbit at blade','隔板处凸轨'),mm(bump(B.inj)*bumpScale)]];
 if(i===13)return [[l('Pulse so far','已注入时间'),ns(time)],[l('Lap time','回转时间'),ns(circ)],[l('Turns elapsed','已经过圈数'),turns.toFixed(2)]];
 if(i===14)return [[l('Harmonic','谐波数'),'3'],[l('Spacing','束团间距'),m(B.spacing)],[l('Time between','时间间隔'),ns(gap)]];
 if(i===15)return [[l('RF','射频频率'),'31.6 MHz'],[l('Time since start','相对时间'),ns((lead-B.rf+.85)/B.speed)],[l('Voltage / peak','相对腔压'),Math.cos(TAU*(lead-B.rf)/B.spacing).toFixed(2)]];
 if(i===16)return [[l('Circumference','周长'),m(B.C)],[l('Bends','弯铁'),'6 × 60°'],[l('Quadrupoles','四极铁'),'12']];
 const E=[l('Beam energy','束流能量'),energy.toFixed(0)+' MeV'];
 if(i===17||i===19)return [E,[l('Model dipole field','模型弯铁场强'),s.B.toFixed(3)+' T'],[l('Ramp progress','升能进度'),pct(time)]];
 if(i===21)return [E,[l('To S4 exit','距 S4 出口'),m((B.exitTime-time)*B.speed)],[l('Bunch spacing','束团间距'),m(B.spacing)]];
 return [E,[l('After trigger','触发后时间'),ns(time)],[l('Kick / peak','相对踢角'),pct(s.kick)]];
}
