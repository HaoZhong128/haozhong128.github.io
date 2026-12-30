import {ring,outside} from './hls-orbit.js';
import {T0,period,step,slot,bumpShape,xAmplitude,interval,tune,decay,pattern} from './hls-injection.js';
import {clamp,TAU} from './hls-time.js';

export const injectionText={
 bump:['Four kicks close a local bump','四块踢铁形成局部凸轨',
  'K1 steers the circulating beam outward. K2 makes it nearly parallel to the injection straight. K3 and K4 reverse those changes, returning the beam to its original position and direction outside the bump.',
  'K1 把环内的储存束推向外侧。K2 调整方向，让它近似平行于注入直节。K3 和 K4 依次撤销这两次偏转，让凸轨区外的束流回到原来的位置和方向。','K1 → K2 → K3 → K4'],
 bumpPeak:['Bring the stored beam to the septum','储存束向隔板靠近',
  'The four kickers reach their peak together. Between K2 and K3 the stored beam now runs 24 mm outside its usual orbit. The incoming beam approaches from farther out, on the other side of the septum.',
  '四块踢铁同步达到峰值。K2 和 K3 之间的储存束向外偏移 24 毫米。新束沿输运线从更外侧靠近，仍在隔板的另一边。','+24 mm'],
 septum:['Turn the incoming beam parallel','让新束转到平行方向',
  'The septum separates two field regions. On the outer side a magnetic field bends the incoming electrons by about 105 mrad. The stored beam passes on the shielded side. Their directions agree at the exit.',
  '隔板将两个磁场区域分开。外侧的磁场把入射电子偏转约 105 毫弧度，储存束沿屏蔽侧通过。到达出口时，两束电子的运动方向已经平行。','105 mrad'],
 separate:['Parallel paths, 10 mm apart','两束平行，仍相隔 10 毫米',
  'Measure both beam centres from the unperturbed orbit. The stored beam is at +24 mm and the incoming beam at +34 mm. The remaining 10 mm displacement starts a transverse oscillation once the new electrons enter the ring.',
  '以未扰动的闭轨为零点，储存束中心在外侧 24 毫米处，新束中心在外侧 34 毫米处。两束之间还有 10 毫米的距离，新注入的电子会由此开始横向振荡。','34 − 24 = 10 mm'],
 kickerFall:['Watch the bump collapse','踢铁退场，凸轨回落',
  'Injection occurs near the peak of a 1.32 µs half-sine pulse. Its falling half lasts about three turns. The stored beam returns to its nominal orbit while the new electrons still oscillate around it.',
  '新束在半正弦脉冲的峰值附近进入储存环。整个脉冲宽 1.32 微秒，从峰值降到零约需三圈。储存束回到原闭轨后，新注入的电子仍绕着闭轨振荡。','0.66 µs'],
 betatron:['Return to the same observation point','在同一点逐圈观察',
  'The new bunch crosses the same station once per turn. Its horizontal tune is about 4.44 oscillations per turn. Four whole cycles drop out of the comparison, leaving a phase advance of 0.44 cycle between successive readings.',
  '新束每绕一圈就经过同一个观测点。水平方向每圈振荡约 4.44 次。在同一位置逐圈比较，整整四个周期不改变读数，相邻两次留下 0.44 个周期的相位差。','νₓ ≈ 4.44'],
 damping:['Radiation damps the oscillation','辐射阻尼逐渐缩小振幅',
  'Radiation removes momentum along the electron trajectory. The RF cavities restore energy along the reference orbit. Repeated turns reduce the horizontal amplitude to about 37% in 19.9 ms. Here the motion spans about 450,000 turns.',
  '电子沿运动方向辐射并损失动量，射频腔沿参考轨道方向补回能量。经过多圈后，水平振幅逐渐减小，每过 19.9 毫秒降到原来的约 37%。这里跨越约 45 万圈。','τₓ ≈ 19.9 ms'],
 buckets:['One lap contains 45 RF periods','一圈对应 45 个射频周期',
  'A bunch returns to the cavity after 45 cycles of the 204 MHz field. Each cycle provides a stable arrival window called an RF bucket. Adjacent bucket centres pass a fixed point about 4.90 ns apart.',
  '束团绕回射频腔时，204 兆赫的电场正好振荡了 45 个周期。每个周期都有一个允许束团稳定到达的时间窗口，称为射频桶。相邻桶中心通过同一点时相隔约 4.90 纳秒。','h = 45'],
 pattern:['A train of 35 and a pair','35 个连续束团和 2 个相邻束团',
  'A 2026 HLS-II experiment used 500 mA with 35 consecutive bunches, four empty buckets, two bunches and four more empty buckets. The bars reveal this pattern in order. Their heights illustrate one possible charge distribution.',
  '合肥光源 2026 年的一次 500 毫安实验采用这种排布。先是连续 35 个束团，空出 4 桶，再放 2 个束团，最后空出 4 桶。图中依次显出各桶的位置，柱高是示例电荷量。','35 + 2 · 2026'],
 select:['Time the pulse for bucket 40','对准第 40 个桶',
  'The first bunch of the short train occupies bucket 40, counting from one. This example gives it less charge than its neighbour. Follow it back to the injection point and match the incoming pulse to its arrival time.',
  '桶号从 1 数起，短串的第一个束团在第 40 桶。示例中它的电荷量比相邻束团少。跟着它回到注入点，让直线加速器送来的脉冲对准它的到达时刻。','RF #40'],
 topup:['Three injections into the same bucket','连续三次补入同一个桶',
  'Each incoming pulse joins the bunch in bucket 40 after capture. Coloured markers keep each addition visible. Each pulse adds 0.18 nC while other buckets stay unchanged. Three captures raise the current by about 2.45 mA.',
  '三发脉冲分别被第 40 桶捕获，逐次增加同一个束团的电荷量。不同颜色标出每次注入后留下的电子。每发捕获 0.18 纳库，其他桶保持不变。三次捕获合计使环流增加约 2.45 毫安。','3 × 0.18 nC'],
 equilibrium:['Small refills maintain the current','小幅回补，维持环流',
  'With an assumed 8 h lifetime, the current falls from 500 mA to about 499.18 mA in 47 s. Adding 0.18 nC restores it to 500 mA. These repeated cycles illustrate top-up operation at a chosen current.',
  '假定束流寿命为 8 小时，环流约用 47 秒从 500 毫安降到 499.18 毫安。再补入 0.18 纳库即可回到 500 毫安。这里用重复的循环演示如何把环流保持在设定值附近。','τ = 8 h']
};

// Project a 3D beam position onto the outward normal of the observation point.
export function outwardMm(p,s){
 const ref=ring.at(s),n=outside(s);
 return p.reduce((a,x,i)=>a+(x-ref[i])*n[i],0)*1000;
}
export const incidence=d=>105*(1-clamp(d/.4));
export function injectionReading(id,s,l=(en,zh)=>en){
 if(!s||!Object.hasOwn(injectionText,id))return null;
 const mm=x=>(Math.abs(x)<.05?0:x).toFixed(1)+' mm';
 const peak=[l('Bump at septum','隔板处凸轨'),mm(1000*s.amp*bumpShape(0))];
 const local=[l('Stored beam','储存束偏移'),mm(1000*s.amp*bumpShape(s.s))];
 const current=[l('Ring current','储存环流'),s.current.toFixed(3)+' mA'];
 const q=[l('Charge in #40','第 40 桶电荷量'),s.q[slot].toFixed(3)+' nC'];
 switch(id){
  case 'bump':case 'bumpPeak':return [[l('Kick strength','踢铁相对强度'),(s.amp*100).toFixed(1)+'%'],[l('Along the orbit','沿轨道位置'),s.s.toFixed(2)+' m'],local];
  case 'septum':return [[l('Angle remaining','剩余偏角'),incidence(s.phase).toFixed(1)+' mrad'],[l('Incoming beam','新束偏移'),mm(outwardMm(s.fresh,s.s))],local];
  case 'separate':{
   const a=outwardMm(s.old,s.s),b=outwardMm(s.fresh,s.s);
   return [local,[l('Incoming beam','新束偏移'),mm(b)],[l('Separation','中心间距'),mm(b-a)]];
  }
  case 'kickerFall':return [[l('Since peak','峰后时间'),(s.turns*T0*1e6).toFixed(3)+' µs'],[l('Turns','圈数'),s.turns.toFixed(2)],peak];
  case 'betatron':return [[l('Turn','圈数'),s.turns.toFixed(2)],[l('Phase per turn','每圈相移'),((tune%1)*360).toFixed(1)+'°'],[l('Offset','横向偏移'),mm(xAmplitude(s.turns)*1e3*Math.cos(TAU*s.phase))]];
  case 'damping':return [[l('Elapsed time','已过时间'),(s.turns*T0*1e3).toFixed(2)+' ms'],[l('Amplitude','振幅'),(1e3*xAmplitude(s.turns)).toFixed(3)+' mm'],[l('Damping times','阻尼时间倍数'),(s.turns*T0/decay).toFixed(2)+' τₓ']];
  case 'buckets':return [[l('RF periods','射频周期数'),(45*s.turns).toFixed(1)+' / 45'],[l('Bucket spacing','桶间时距'),(period*1e9).toFixed(2)+' ns'],[l('Arc length per bucket','相邻桶弧长'),step.toFixed(3)+' m']];
  case 'pattern':return [[l('Shown','已显示束团'),s.bunches+' / '+pattern.filter(Boolean).length],[l('Empty buckets','空桶总数'),'4 + 4'],[l('RF buckets','射频桶总数'),'45']];
  case 'select':return [[l('Target bucket','目标桶号'),'#'+(slot+1)],[l('Until arrival','距到达时间'),(Math.abs(s.turns)*T0*1e9).toFixed(2)+' ns'],q];
  case 'topup':return [[l('Captures','已捕获脉冲'),s.added+' / 3'],q,current];
  case 'equilibrium':return [[l('Elapsed time','已过时间'),s.time.toFixed(1)+' s'],current,[l('Refill interval','示例回补间隔'),interval.toFixed(1)+' s']];
 }
}
