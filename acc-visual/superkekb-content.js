import {SUPER_STAGES,SUPER_STARTS,sourcePulse,linacState,drState,injectionState,beamDistance,key,eventFlight} from './superkekb-physics.js';
import {IP,mix,add,ease,sat,direction,injectorPoint as lin,hotGunPoint,drAt as dr,mainRingPoint as ring} from './superkekb-layout.js';
const pair=(en,zh)=>({en,zh});
export const superChapters=[
 ['RF photocathode','光阴极射频枪','Light to electrons','从激光到电子束','A laser liberates electrons from a photocathode. RF acceleration keeps the pulse compact as it enters the 180° return arc. A separate heated cathode supplies the drive pulse for positrons.','激光照射光阴极释放电子。射频电场加速电子，紧凑的束团进入 180° 转向弧。下一脉冲来自另一支热阴极电子枪，用于产生正电子。','HER · e⁻','高能环 · e⁻'],
 ['Target and capture','转换靶与捕获','Two paths at the tungsten target','钨靶上的两条路径','A drive bunch strikes tungsten. Bremsstrahlung photons create pairs. A flux concentrator and solenoid collect the shower before a magnetic chicane separates the charges. The adjacent hole stays open for HER electrons.','驱动电子轰击钨靶，轫致辐射光子产生正负电子对。磁通集中器和螺线管收集簇射中的粒子，随后由磁铁分离两种电荷。靶旁留有供 HER 电子通过的孔。','e⁻ 3.5 GeV → γ → e⁻ + e⁺','3.5 GeV 电子 → γ → e⁻ + e⁺'],
 ['Damping ring','正电子阻尼环','Damping between linac sectors','直线两段之间的阻尼','The incoming line narrows the energy spread. Radiation in the bends damps oscillations, while RF replaces the average loss. The return line compresses the bunch for S-band acceleration.','进环输运线先压缩能散。正电子在弯铁中辐射，振荡逐渐减小，射频腔补回平均损失。返回线再缩短束团，以便继续进行 S 波段加速。','1.1 GeV · 135.5 m · 40 ms','1.1 GeV · 135.5 m · 40 ms'],
 ['Shared linac','共用直线加速器','Two energies from one linac','一条直线，两种能量','Positrons return to the linac and reach 4 GeV. Follow a separate HER pulse through the open hole beside the target to 7 GeV. Pulse settings can change at up to 50 Hz across the injector complex.','正电子回到直线加速至 4 GeV。随后另一脉冲的低发射度电子从靶旁小孔穿过，加速至 7 GeV。整个注入器可按最高 50 Hz 的节拍切换脉冲参数。','LER 4 GeV · HER 7 GeV','LER 4 GeV · HER 7 GeV'],
 ['Fuji injection','富士注入段','A temporary orbit bump','暂时改变储存轨道','Each transport line has five arcs. The first sections are stacked vertically. At Fuji, two kicker banks form a local bump in the stored orbit. The new bunch enters past the septum and oscillates about the closed orbit.','两条输运线各有五段弧，前半程上下分层。在富士注入段，两组踢轨磁铁使储存轨道局部凸起。新束团沿隔板另一侧进入，随后围绕闭轨振荡。','BT · Arc 0–4 · 2 × 500 m','两路输运 · 各五段弧 · 约 500 m'],
 ['Circulation and RF','循环与射频补能','Where lost energy returns','补回辐射损失','Photons leave along the tangent. Stored electrons recover energy in ARES and superconducting cavities. Positrons use ARES. The two rings cross at different heights at Fuji and collide only in Tsukuba.','光子沿切线飞出。电子经过 ARES 和超导腔补能，正电子经过 ARES 腔补能。富士段的两条环路分层交叉，只有筑波的两束粒子发生对撞。','HER 8 ARES + 8 SCC · LER 22 ARES','HER 8 ARES + 8 SCC · LER 22 ARES'],
 ['Nano-beam collision','纳米束对撞','Shorten the overlap','缩短交叠区','Final quadrupoles focus two flat bunches. Their 83 mrad crossing angle shortens the effective overlap, allowing a smaller vertical beta function at the collision point. The inset uses a May 2026 operating point.','末端四极铁聚焦两个扁平束团。83 mrad 的全交叉角缩短有效交叠区，允许对撞点采用更小的垂直 β 函数。下图取 2026 年 5 月的一组运行参数。','83 mrad · β*y 0.90 mm','83 mrad · β*y 0.90 mm'],
 ['Belle II event','Belle II 事例','From hits to momentum','从命中到动量','Two muons leave hits in the barrel. Hardware triggering precedes readout and software selection. The curvature of the measured tracks in a 1.5 T field gives their charge signs and transverse momenta.','两条缪子径迹在桶部留下命中。硬件触发后读出事例，再进行软件筛选。由 1.5 T 场中的测量点拟合径迹，用弯曲方向和半径反推电荷符号和横向动量。','Synthetic e⁻e⁺ → μ⁻μ⁺','合成事例 e⁻e⁺ → μ⁻μ⁺']
].map(([tag,zhTag,en,zh,copy,text,metric,m],i)=>({id:SUPER_STAGES[i],start:SUPER_STARTS[i],tag:pair(tag,zhTag),title:pair(en,zh),copy:pair(copy,text),metric:pair(metric,m)}));
export const superNotes=pair(
 'KEK schematics set the connectivity. Distances, vertical separations, hardware, timing, photons and beam widths are illustrative. Individual bend angles are fitted to the published totals. The tour samples one pulse and a few turns. DR compression uses published simulations. The RF loss display uses design values. The waist view uses the 30 May 2026 HV-on setting. The simulated muon pair uses nominal 7 and 4 GeV beams at 83 mrad. Hits use approximate radii with deterministic offsets. TOP, ECL and KLM markers count sampled crossings, not detector channels. No showers in matter, efficiencies, backgrounds or real trigger logic are simulated. ARICH is outside this barrel event.',
 '拓扑参考 KEK 资料。间距、高差、硬件、时序、光子和束宽为示意，单段弯角按公布的总偏角拟合。导览跟踪单个示例脉冲，只抽取少量圈次。阻尼环的纵向压缩采用论文模拟值，主环损失采用设计值。束腰示意取 2026 年 5 月 30 日探测器高压开启时的参数。缪子对按标称 7 与 4 GeV、全交叉角 83 mrad 合成。命中采用近似半径及固定扰动，TOP、ECL、KLM 只计示例穿越点，不代表实际通道数。未模拟物质簇射、效率、本底和真实触发逻辑。本桶部事例不经过前向 ARICH。');
const side=[-.51,.83,1],front=[.24,.62,1],over=[-.75,1,.73],up=[.08,1,.24];
const origin=[0,0,0],mring=[0,0,0];
const aim=(p,d,v=side)=>({p,d,v});
const fly=(a,b,t,lift=0)=>{const f=ease(t);return aim(mix(a.p,b.p,f),a.d+(b.d-a.d)*f+lift*4*f*(1-f),mix(a.v,b.v,f));};
const stageShot=(stage,t)=>{
 if(stage==='overview')return aim([13,0,27],203,over);
 if(stage==='electron'){
  const s=sourcePulse(stage,t),v=aim(s.pos,key(t,[[0,6.7],[3,7.8],[7,24],[10,39],[13,32]]));
  return t<13?v:fly(v,aim(hotGunPoint(0),9), (t-13)/4,22);
 }
 if(stage==='positron'){
  const s=sourcePulse(stage,t);
  return aim(s.pos,key(t,[[0,9],[1,36],[2.25,48],[4,4.95],[6,5.4],[9,10],[13,14],[17,12]]));
 }
 if(stage==='damping'){
  const s=drState(t),f=ease((t-1)/3)*ease((19-t)/3);
  return fly(aim(s.pos,key(t,[[0,12],[17,11],[22,9]])),aim(mix(dr(.28),dr(.79),.5),40,up),f);
 }
 if(stage==='acceleration'){
  const s=linacState(t);
  if(t>=5.5&&t<9)return fly(aim(lin(1),13),aim(lin(.38),18),(t-5.5)/3.5,68);
  return aim(s.pos,t<5.5?key(t,[[0,9],[3,21],[5.5,13]]):key(t,[[9,18],[12.7,4.35],[13.7,6.68],[16.5,39],[20,15]]));
 }
 if(stage==='injection'){
  const s=injectionState(t),v=s.v,w=aim(s.pos,key(v,[[0,15],[3.7,21],[7,11.75],[11.5,5.6],[14,7],[16.2,11.8]]),mix(side,up,ease((v-6)/4)));
  if(v<=16.2)return w;
  return fly(aim(injectionState(t-v+16.2).pos,11.8,up),t>18?aim(mring,192,up):aim(lin(1),15),(v-16.2)/1.8,t>18?0:37);
 }
 if(stage==='rings'){
  const knots=[[0,aim(mring,192,up)],[4,aim(mring,192,up)],[8,aim([48,0,0],42)],[11,aim([48,0,-5],30)],[14,aim(mring,192,up)],[17,aim([-48,0,0],47)],[19,aim([-48,0,-5],35)],[20.6,aim(ring('electron',.626),70,up)],[22,aim([0,0,42],58,up)],[24,aim([0,0,42],58,up)],[26.2,aim(mring,192,up)],[28,aim(IP,42,front)]];
  for(let i=1;i<knots.length;i++)if(t<=knots[i][0])return fly(knots[i-1][1],knots[i][1],(t-knots[i-1][0])/(knots[i][0]-knots[i-1][0]));
  return knots.at(-1)[1];
 }
 if(stage==='focus')return aim(IP,5.95+(beamDistance(stage,t)-1.30)*(36.05/11.1),front);
 const d=key(t,[[0,5.95],[3.48,.84],[4.25,1.38],[5.7,6.95],[7.85,21],[10,32],[24,32]]);
 return aim(add(IP,[-.067*d*ease(t/5),0,0]),d,mix(front,[.57,.41,1],ease((t-4)/5)));
};
export function superCamera(stage,t=0,aspect=1.6){
 const {p,d,v}=stageShot(stage,t),fit=stage==='overview'?Math.max(1.02,1.86/aspect):Math.max(1,1.35/aspect);
 return {target:p,position:add(p,direction(origin,v),d*fit)};
}
