import {REMI,event,wires,recovered,coincidences} from './flash-remi.js';
export const remiText={
 vacuum:['Protect the gas target','隔离光路与气靶真空',
 'Five differentially pumped sections separate the beamline from the target chamber. Copper apertures at the ends of narrow tubes pass the central XUV beam and intercept scattered light that could mimic a hit.',
 '五段差分抽气把光束线与气靶腔隔开。细管两端的铜光阑让轴上极紫外光通过，拦下可能触发探测器的杂散光。','FL26 · 6.3 m'],
 splitMirror:['Delay half a wavefront','让半个波前晚到',
 'Two mirrors sit one above the other at 8° grazing incidence. Moving the upper half along its normal changes the optical path. Watch the delay return to zero before the neon example.',
 '两块镜子上下叠放，掠入射角为 8°。上半块镜子沿法向移动，改变一半波前的光程。演示完延迟功能后，镜子先回零，再进入氖实验。','8° · ±2.7 ps'],
 ellipsoid:['Focus both halves','用同一块椭球镜聚焦',
 'A carbon-coated ellipsoidal mirror returns the central ray to its original direction and focuses the two halves into the gas jet. Two silicon apertures block off-axis light on the final metre.',
 '镀碳椭球镜让中心光线恢复原来的方向，并把两半波前聚焦到气体射流中。最后一米内还有两片硅光阑拦截离轴杂光。','f = 1 m'],
 jet:['Cross a cold neon jet','与冷氖气射流相交',
 'Neon expands through a nozzle. The first copper skimmer selects the centre of the jet. The second narrows the range of transverse velocities. A dilute beam crosses the focused XUV at right angles.',
 '氖气从喷嘴膨胀，第一只铜锥孔截取射流中心，第二只进一步限制粒子的横向速度。稀薄冷射流与聚焦的极紫外光垂直相交。','180 μm → 400 μm'],
 neon:['Remove the first electron','第一个光子电离氖原子',
 'A neon atom absorbs a 44 eV photon. About 21.56 eV is needed for the first ionization. The rest appears mainly as kinetic energy of the blue electron. The remaining Ne⁺ ion can absorb again.',
 '氖原子吸收一个 44 eV 光子，第一次电离需要约 21.56 eV，其余能量主要转化为蓝色电子的动能。留下的 Ne⁺ 离子还能再吸收光子。','Ne + hν → Ne⁺ + e₁'],
 secondPhoton:['Ionize the same atom again','第二个光子继续电离',
 'A second 44 eV photon acts on the intermediate Ne⁺ ion. Removing another electron now costs 40.96 eV. The teal electron leaves with only 3.04 eV in this ground-state channel.',
 '第二个 44 eV 光子被中间态 Ne⁺ 吸收。再取走一个电子需要约 40.96 eV。在这条通向基态的路径中，青色电子的初始动能只有约 3.04 eV。','Ne⁺ + hν → Ne²⁺ + e₂'],
 extractField:['Turn an electron around','让反向电子掉头',
 'Ring electrodes establish an upward electric field. It accelerates Ne²⁺ up and both electrons down. The first electron initially heads up. Watch it slow, turn and drop back past the gas jet.',
 '环形电极建立向上的电场。Ne²⁺ 受力向上，两个电子受力向下。第一个电子起初向上飞，随后沿竖直方向减速、掉头，再次穿过气靶所在高度。','E = 5 V/cm'],
 cyclotron:['Collect two helices','收集两条螺旋轨迹',
 'A pair of coils adds a parallel magnetic field. It bends the transverse motion without doing work. The teal electron starts downward and reaches the detector first, even though its initial energy is lower.',
 '一对线圈产生与电场平行的磁场。磁场改变横向速度的方向，电场改变粒子动能。青色电子初速度朝下，虽然初始动能较低，却更早抵达探测器。','B = 10 G'],
 avalanche:['Time an electron impact','记录电子落到微通道板的时刻',
 'Replay the later hit. Electrons released from a channel wall strike the wall again and multiply across three plates. The timing signal relative to the FEL trigger gives the flight time.',
 '回放较晚的那次撞击。电子打到通道壁上产生次级电子，经过三层微通道板反复倍增。用板上信号的时刻减去光脉冲的触发时刻，得到飞行时间。','MCP · Z'],
 hexanode:['Recover the impact position','用三层延迟线定位电子',
 'The teal electron hits first. Its signals are still moving when the blue electron lands 28.3 ns later. Subtract the times at opposite ends to locate each hit. The third projection checks the other two.',
 '青色电子先到，信号仍在传播时，蓝色电子晚 28.3 纳秒抵达。对每次命中分别计算两端的时间差，得到投影坐标。第三层投影可交叉核对前两层。','0° · 60° · 120°'],
 recoil:['Wait for the recoil ion','等待反冲离子',
 'Return to the same event and advance the clock in microseconds. The much heavier ion turns only slightly in the magnetic field as it climbs toward the upper detector. The gas jet carries it sideways.',
 '回到同一事例，把时间切换为微秒。质量大得多的反冲离子在磁场中只转过很小的角度，向上飞往离子探测器。气流还会带动离子横向漂移。','²⁰Ne²⁺ · 94.5 mm'],
 quadanode:['Locate the ion','定位离子落点',
 'The ion detector uses two microchannel plates and two perpendicular delay layers. Its timing and two coordinates complete the third hit. The plot magnifies the small offset due to the gas jet.',
 '离子探测器配有两层微通道板和两层互相垂直的延迟线。它给出第三次命中的时间和两个坐标。图中放大了气流带来的横向偏移。','MCP · 120 mm'],
 unwind:['Reverse the three flights','从落点反推初始速度',
 'Start at the three measured hits. Flight time fixes the initial vertical speed once the electric acceleration is removed. Undo the magnetic rotation to recover the two transverse velocity components.',
 '从三个模拟落点和到达时刻出发，按已知电场扣除加速位移，由飞行时间反算初始竖直速度。横向还要消去磁场引起的转动，才能得到另外两个速度分量。','TOF + x + z → v₀'],
 kinetics:['Sort by launch energy','按发射动能区分电子',
 'Subtract the jet velocity and convert the reconstructed velocities to momenta. The longer flight belongs to the higher-energy electron. Its initial direction explains why arrival order alone would misidentify it.',
 '扣除气体射流速度，把反演出的速度换算成动量。两电子中飞行时间较长的一个，发射动能反而更高。初始方向不同，仅凭先后顺序会认错电子。','K = p² / 2m'],
 balance:['Close the momentum triangle','检查三个动量的矢量和',
 'Move the momentum arrows tip to tail in the atom’s rest frame. Their sum is the small momentum carried by two photons. A residual after subtracting that input can reveal a hit from another event.',
 '在原子静止系中，把三支动量箭头首尾相接。矢量和等于两个入射光子携带的小动量。扣除这部分后，如果仍有较大残差，可能混入了其他事例的信号。','Σp − 2hν/c'],
 triples:['Build a coincidence map','绘制两电子一离子符合图',
 'Each point pairs one ion flight time with the sum of two electron times. Momentum conservation makes the true triples form a rising band. These simulated candidates also include unrelated hits.',
 '每个点的横坐标是离子飞行时间，纵坐标是两个电子飞行时间之和。由于动量守恒，同源的三次命中聚成向右上倾斜的带。模拟中还混入了一些无关信号。','PePePiCo · 512'],
 background:['Reject accidental matches','剔除偶然符合',
 'Round the simulated times to 20 ps bins and reconstruct the momentum residual. Red points fail the example threshold. Most of the diagonal survives because the ion and both electrons came from the same atom.',
 '按 20 ps 对模拟时刻分箱，再计算候选事例的动量残差。红点超过示例阈值，随筛选进度从图上消失。同一原子产生的两电子和离子满足动量守恒，因此斜带保留下来。','|Δp| < 0.12 a.u.']
};
export function remiReading(id,s,l){
 const [a,b,ion]=event,energy=(k)=>recovered[k].energy.toFixed(2)+' eV',ns=t=>t.toFixed(2)+' ns',mm=x=>(x*1000).toFixed(2)+' mm';
 const time=[l('Flight time','飞行时间'),ns(s.ns)],field=[l('Extraction field','引出电场'),'5 V/cm'];
 const r=id==='quadanode'?ion:id==='hexanode'?event[s.selected]:a;
 const hit=[[l('Impact · x','落点 x'),mm(r.hit[0])],[l('Impact · z','落点 z'),mm(r.hit[2])],[l('Delay layers','延迟线层数'),String(wires(r).length)]];
 switch(id){
 case 'vacuum':return [[l('Path from inlet','入口起算光程'),s.d.toFixed(2)+' m'],[l('Pumped sections','差分抽气段'),'5'],[l('Copper aperture','铜光阑孔径'),'18 mm']];
 case 'splitMirror':return [[l('Relative delay','相对延迟'),s.delay.toFixed(1)+' fs'],[l('Mirror travel','镜面行程'),s.travel.toFixed(3)+' mm'],[l('Grazing angle','掠入射角'),'8°']];
 case 'ellipsoid':return [[l('Distance to gas jet','距气靶'),(6.3-s.d).toFixed(2)+' m'],[l('Coating','镀层'),l('Carbon','碳')],[l('Focal length','焦距'),'1 m']];
 case 'jet':return [[l('Jet diameter','气束直径'),'≤ 2 mm'],[l('Typical temperature','典型温度'),'< 20 K'],[l('Jet stages','射流抽气段'),'6']];
 case 'neon':case 'secondPhoton':{
  const k=+(id==='secondPhoton');
  return [[l('Charge state','电荷态'),['Ne','Ne⁺','Ne²⁺'][s.charge]],[l('Threshold','电离阈值'),REMI.thresholds[k].toFixed(2)+' eV'],[k?'e₂':'e₁',s.charge>k?energy(k):'—']];
 }
 case 'extractField':return [time,field,[l('Electron force','电子受力'),l('Down','向下')]];
 case 'cyclotron':return [time,[l('Cyclotron period','回旋周期'),ns(2*Math.PI/Math.abs(a.w)*1e9)],[l('Electron hits','电子命中数'),s.electronHits+' / 2']];
 case 'avalanche':return [['e₁ · TOF',ns(a.t)],['e₂ · TOF',ns(b.t)],[l('MCP stack','板层数'),'3']];
 case 'hexanode':return [[l('Electron','电子')+' '+(s.selected+1),ns(r.t)],...hit.slice(0,2)];
 case 'quadanode':return hit;
 case 'recoil':return [[l('Flight time','飞行时间'),(s.ns/1000).toFixed(3)+' μs'],[l('Ion','离子'),'²⁰Ne²⁺'],[l('Jet speed','气流速度'),'510 m/s']];
 case 'unwind':return [time,['e₁ · TOF',ns(a.t)],['e₂ · TOF',ns(b.t)]];
 case 'kinetics':return [[l('First electron','第一个电子'),energy(0)],[l('Second electron','第二个电子'),energy(1)],[l('Combined energy','合计动能'),(a.energy+b.energy).toFixed(2)+' eV']];
 case 'balance':return [[l('Input momentum','入射动量'),(REMI.input[2]/REMI.pau).toFixed(4)+' a.u.'],[l('Ion recoil','离子反冲'),(Math.hypot(...recovered[2].p)/REMI.pau).toFixed(3)+' a.u.'],[l('Residual','动量残差'),'< 0.001 a.u.']];
 case 'triples':return [[l('Candidates','候选事例'),s.count+' / '+coincidences.length],[l('Ion time','离子时间'),ns(ion.t)],[l('Electron sum','两电子之和'),ns(a.t+b.t)]];
 default:return [[l('Remaining','剩余事例'),String(s.kept)],[l('Rejected','已剔除'),String(s.count-s.kept)],[l('Examined','已检查'),s.cut+' / '+coincidences.length]];
 }
}
