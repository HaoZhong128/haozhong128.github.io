import {geometry as G,phaseSpace} from './cls-injector.js';
export const injectorText={
 gun:['Release a train of pulses','栅极放出一串电子',
 'A hot cathode emits electrons. The grid opens briefly every 2 ns, then repels new arrivals. The anode draws each pulse across 90 kV. In one of the train’s 30 pulses, blue electrons lead and teal electrons follow.',
 '热阴极发射电子。栅极约每 2 ns 短暂放行一次，随后把新到的电子推回。阳极与阴极之间的 90 kV 电压使电子加速。跟随典型 30 团中的一团，蓝色电子在前，青色电子在后。','90 kV · 500.04 MHz'],
 spb:['Catch the head in a drift','束尾在漂移中追上束头',
 'The early blue electrons lose energy at the SPB gap. The later teal electrons gain energy. Watch them catch up on the way to the PBU. Its RF stays off in this return-to-service example.',
 '先到的蓝色电子在亚谐波预聚束腔中减速，后到的青色电子增能。两组电子在向下游漂移时靠拢。恢复供束的示例中，接下来的 PBU 腔不加载射频。','SPB · 200 → 15 ps'],
 fbu:['Select one of six RF buckets','每六个桶占一个',
 'The amber ring follows one pulse. Five empty S-band slots separate it from the next. A 14-cell travelling wave compresses the selected pulse further and raises its energy. The wall current monitor follows the bunch timing.',
 '金色圆环跟随选中脉冲。之后五个 S 波段射频桶空着，第六个桶才会接到下一团。末聚束器的 14 个单元用行波进一步压缩并加速电子。出口的壁流监视器可观察成束时序。','FBU · 3,000.24 MHz'],
 acc1:['Ride a travelling RF wave','电子与行波同步',
 'In ACC1, the RF phase advances by 120° per cell. A crest moves one cell in a third of a cycle. An electron travelling with the crest keeps seeing a forward force as the field changes around it.',
 '在第一段加速管中，相邻单元的射频相位相差 120°。每过三分之一个周期，波峰前进一个单元。电子紧跟波峰，周围的场在变化，它受到的力仍然向前。','ACC1 · 156 × 120°'],
 sled:['Compress the microwave pulse','压缩微波脉冲',
 'Two SLED cavities store RF energy. At 3.3 µs the drive phase jumps by 90° and then reaches 180° over 0.5 µs. The released fields reinforce the output. These waveguides carry microwaves, while electrons stay in the beam pipe.',
 '两个 SLED 谐振腔先储存射频能量。到 3.3 µs，驱动相位突跳 90°，接着用 0.5 µs 变化到 180°。储能腔释放的场增强了输出。波导里走的是微波，电子仍在束流管里。','SLED · 4.5 µs'],
 linac:['Feed two accelerating sections','等长波导馈入两段加速管',
 'Three quadrupoles match the beam to ACC2. Equal waveguide lengths bring RF to ACC2 and ACC3 in phase. The 2026 report gives a reliable 152 MeV output during the return to service. The design goal is 250 MeV.',
 '三联四极铁将束流匹配到第二段加速管。两臂波导等长，第二、第三段获得同相射频。2026 年报告记录的恢复供束能量是 152 MeV，设计目标是 250 MeV。','ACC2 + ACC3 · 152 MeV'],
 diagnose:['Record the beam footprint','记录电子束斑',
 'The current transformers measure charge and pulse shape. Four pickups locate the bunch. Insert the screen to record a spot. It intercepts this pulse, so retract the screen before sending another pulse downstream.',
 '积分和快速电流互感器测量脉冲电荷与波形，四个电极感应束团位置。插入荧光屏记录束斑时，这个脉冲被截住。屏幕撤出后，下一个脉冲才能送往下游。','ICT · FCT · BPM · OM'],
 ecs:['Separate arrival times','三块弯铁拉开到达时间',
 'The three dipoles bend the beam away from the straight line and back. Higher-energy electrons in violet take a shorter route than the teal ones. Both leave on the same axis, with different arrival times.',
 '三块弯铁让束流先偏离直线，再回到原轴上。能量较高的紫色电子比青色电子走的路更短。两组电子离开时回到同一条轴线，到达时间却不同。','ECS · Δt'],
 rotate:['Narrow the energy spread','按到达相位修正能散',
 'Early electrons encounter a decelerating field. Later ones gain energy. Watch the tilted distribution flatten as the RF corrects the energy error correlated with arrival time.',
 '先到的高能电子遇到减速场，后到的低能电子得到能量。观察倾斜的时间与能偏分布逐渐变平，射频消除了大部分与到达时间有关的能量偏差。','ECS · σE/E = 0.15%'],
 rise:['Climb to the ring plane','从地下抬升到环平面',
 'The beam passes under the storage ring. Two pairs of vertical bends raise the line by 6.582 m in total. Each pair restores the horizontal direction before the next section.',
 '束流先从储存环下方通过。两对竖直弯铁分两步把束流抬高共 6.582 m。每一对都先把电子引向上方，再让它恢复水平运动。','LTB · +6.582 m'],
 capture:['Cancel the last 0.642°','消除最后 0.642° 夹角',
 'The septum turns the incoming beam by 10.358°. It still approaches the booster orbit at 0.642°. After 3.533 m the kicker removes that angle, then switches off before the bunch returns.',
 '注入切割磁铁把电子转过 10.358°。束流仍以 0.642° 的夹角接近增强器闭轨。再过 3.533 m，快踢磁铁消除剩余夹角，随后在电子返回之前撤场。','BR · 152 MeV']
};
const fmt=(x,n=1)=>Number(x).toFixed(n);
export function injectorReading(id,s,l){
 const energy=[l('Model energy','示意动能'),fmt(s.energy,2)+' MeV'];
 const pos=[l('Along beamline','沿束线位置'),fmt(s.s,2)+' m'];
 const cell=[l('Cell','单元'),s.cell+' / '+s.section?.n];
 const width=[l('RMS duration','均方根时长'),fmt(s.width)+' ps'];
 const spread=[l('RMS spread','相对能散'),fmt(s.spread,2)+'%'];
 const hi=[l('High-energy lead','高能电子提前'),fmt(-phaseSpace(s.s,1,0).t)+' ps'];
 switch(id){
 case 'gun':return [[l('Kinetic energy','动能'),fmt(1000*s.energy)+' keV'],[l('Grid','栅极'),s.gateOpen?l('Open','放行'):l('Closed','截止')],[l('Train charge','整串电荷'),'≈ 3.0 nC']];
 case 'spb':return [width,[l('PBU power','PBU 功率'),l('Off','关闭')],pos];
 case 'fbu':return [width,cell,energy];
 case 'acc1':return [cell,energy,[l('Cell phase step','相邻相位差'),'120°']];
 case 'sled':return [[l('Drive phase','驱动相位'),fmt(s.input.phase,0)+'°'],[l('RF time','射频时刻'),fmt(s.clock,2)+' µs'],[l('Relative power','相对输出功率'),fmt(s.input.power,2)+' ×']];
 case 'linac':return [energy,[l('Region','区域'),s.s<G.acc[1].a?'MEBT':s.s<G.acc[1].b?'ACC2':s.s<G.acc[2].a?l('Drift','漂移段'):'ACC3'],[l('Design target','设计值'),'250 MeV']];
 case 'diagnose':return [[l('Screen','荧光屏'),s.screen>.96?l('In','已插入'):s.screen>.01?l('Moving','移动中'):l('Out','已撤出')],[l('Image','图像'),s.recorded?l('Recorded','已记录'):l('Waiting','等待')],pos];
 case 'ecs':return [hi,spread,pos];
 case 'rotate':return [spread,hi,[l('RF correction','射频修正量'),fmt(.8-phaseSpace(s.s,1,0).delta,2)+'%']];
 case 'rise':return [[l('Height gained','累计抬升'),fmt(s.height,3)+' m'],[l('To ring plane','距环平面'),fmt(Math.abs(s.point[1]),3)+' m'],pos];
 case 'capture':return [[l('Orbit separation','距闭轨'),fmt(Math.abs(s.offset)*1000,1)+' mm'],[l('Kick remaining','快踢场强'),fmt(s.pulse*100,0)+'%'],[l('One turn','单圈时间'),'≈ 342 ns']];
 default:return null;
 }
}
