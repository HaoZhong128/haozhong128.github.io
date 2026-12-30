import {clamp} from './state.js';
import {boosterFrame} from './booster-state.js';
import {tourWorldKey,tourModelDevice} from './tour-world.js';

// Each camera key is [look-at point, offset from that point]. Times are presentation seconds.
const shot=(id,name,device,duration,local,view,from,to,desc,observation,energy='6 GeV')=>({id,name,device,duration,local,view,from,to:to??from,desc,observation,energy});
const shots=[
 shot('gun','电子如何产生','linac',14,[0,12],'close',[[-98,8.3,0],[10,11,29]],[[-92,8.3,0],[12,15,36]],'从热阴极开始：加热释放电子，栅极控制发射窗口，电场将电子引向阳极。','看青色电子离开阴极，穿过栅极，再被引出电场加速。','电子源'),
 shot('bunching','电子聚集成束团','linac',16,[12,24],'close',[[-67,8.3,0],[12,21,56]],[[-37,8.3,0],[13,21,56]],'镜头沿聚束单元移动。射频电场改变前后电子的速度，在漂移段压缩纵向分布，再由后级结构捕获。','前面的电子稍慢，后面的电子追上；观察青色电子之间的间距缩小。','纵向聚束'),
 shot('linac','直线加速','linac',14,[24,36],'wide',[[12,8.3,0],[25,45,148]],[[25,8.3,0],[25,45,148]],'聚束段末端的首根加速管先提高能量，主直线的八根行波加速管接着把束团加速到 500 MeV。','剖面中的电场随时间变化，电子沿直线向前获得能量。','500 MeV'),
 shot('booster-in','注入 BOOSTER','booster',14,[0,12],'close',[[-51,8,11],[-15,17,26]],[[-48,8,3],[-13,15,24]],'直线出口沿短距离 LB 输运线到达增强器注入区。隔板磁铁改变水平方向，踢轨器使来束在垂直方向并入环轨道。','LB 顺着直线出口前进；注入完成后脉冲关闭。高度偏移作可视化放大。'),
 shot('booster-ramp','全环循环与升能','booster',20,[12,28],'wide',[[-4,5,3],[93,108,140]],null,'六台 499.8 MHz 五单元腔给束团逐圈加速，弯转磁场同步增强，使轨道保持闭合。','演示转速逐渐加快以强调升能；高能电子的实际速度已接近光速。'),
 shot('booster-return','回收储存环旧束团','booster',14,[28,28],'close',[[-51,4.8,-19],[6,21,26]],[[-38,4.6,8],[4,17,27]],'新束团升到 6 GeV 后，储存环从电荷较少的束团中选出一束，经 RB 线送回增强器。','橙色是回收束团，蓝色是新束团。紫色空心环标记腾出的射频桶位。'),
 shot('booster-merge','偏轴注入与阻尼','booster',14,[28,28],'wide',[[-24,4.8,-8],[19,62,57]],[[-24,4.8,-8],[14,66,51]],'回收束团偏轴进入同一射频桶。它的竖直振荡因辐射阻尼逐渐衰减，两束电子在相空间内重叠。','在 6 GeV，横向阻尼时间约 4.7 ms。动画放大了偏移，把约 16 ms 的等待压缩成少数几圈。'),
 shot('booster-out','满能束团引出','booster',12,[28,36],'close',[[48,8,3],[15,18,27]],[[51,9,14],[16,18,29]],'四台凸轨磁铁先抬高局部轨道，快踢将合并后的束团推向隔场磁铁，再经 BR 线送往储存环。','青绿色标记代表合并后的束团。引出时刻决定它能否赶上原先的空桶位。'),
 shot('storage-in','注入储存环','storage',14,[2.2,12],'close',[[-73,10,105],[35,40,82]],[[-26,8,81],[15,20,36]],'合并后的 6 GeV 束团经过一台 Lambertson 隔场磁铁和五节条带踢轨器，回到原来的桶位。','来束与环轨道的高度差被放大。观察短脉冲怎样让两条轨迹相切。'),
 shot('storage-orbit','储存环整体运行','storage',18,[12,24],'wide',[[0,5,0],[130,172,214]],null,'从整体观察储存环，电子在闭合轨道上持续循环。','弯转磁铁改变运动方向，聚焦磁铁约束束流的横向分布。'),
 shot('storage-rf','射频补回能量','storage',12,[36,48],'close',[[0,8,-80],[14,16,-34]],null,'进入 R35–R40 射频区。5 个 166.6 MHz 基频腔补偿辐射损失，2 个 499.8 MHz 三次谐波腔用于拉长束团；R39 留作后续扩展。','基频腔补能，谐波腔改变纵向势阱；七个腔分别保留在原有直线节位置。'),
 shot('radiation','波荡与同步辐射','storage',14,[24,36],'close',[[6,8,80],[14,26,43]],null,'交替磁场使电子周期性波荡。同一电子在不同周期发出的辐射，在轴向共振波长上同相叠加，形成更强的前向辐射。','选取 ID21 的低温永磁波荡器。金色光束向前传播，青色电子继续在环中运动。'),
 shot('optics','接收、选能与聚焦','beamlines',24,[2.2,48],'close',[[-111,12,0],[3,6,11]],[[96,18,1.7],[8,14,32]],'以 ID21 的硬 X 射线成像为例。狭缝限制接收角，单色器选出能带，光学元件调节样品处的光束。','这里用一条简化光路说明选能与整形。元件间距和折转角为示意。','X 射线'),
 shot('sample','光与样品相遇','endstations',16,[48,48],'close',[[96,18,1.7],[4,7,21]],[[99,17.5,1.7],[4,7,21]],'继续靠近光束线末端的同一个样品。光照射旋转样品，透射信号到达探测器，不同角度的投影提供内部结构信息。','样品逐步旋转，入射光与探测器保持固定。','实验信号')
];
let start=0;
export const tourShots=shots.map(s=>{const value={...s,start,from:tourWorldKey(s.device,s.from,s.id),to:tourWorldKey(s.device,s.to,s.id)};start+=s.duration;return value;});
export const TOUR_DURATION=start;
const ease=x=>{x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
// Interpolate the viewing direction on a sphere so a large turn never dives through the apparatus.
function blend(a,b,t){
 const target=lerp(a.target,b.target,t),av=a.position.map((x,i)=>x-a.target[i]),bv=b.position.map((x,i)=>x-b.target[i]);
 const al=Math.hypot(...av),bl=Math.hypot(...bv),an=av.map(x=>x/al),bn=bv.map(x=>x/bl);
 const angle=Math.acos(clamp(an.reduce((s,x,i)=>s+x*bn[i],0),-1,1));
 const dir=angle<.0001?lerp(an,bn,t):an.map((x,i)=>(Math.sin((1-t)*angle)*x+Math.sin(t*angle)*bn[i])/Math.sin(angle));
 return {target,position:target.map((x,i)=>x+dir[i]*(al+(bl-al)*t))};
}
const pose=key=>({target:[...key[0]],position:key[0].map((x,i)=>x+key[1][i])});
function shotPose(s,progress){
 if(s.id==='optics'){
  const keys=[s.from,tourWorldKey('beamlines',[[-47,14,0],[11,28,65]]),tourWorldKey('beamlines',[[16,23,1],[11,32,75]]),s.to];
  const p=clamp(progress,0,1)*3,index=Math.min(2,Math.floor(p));return blend(pose(keys[index]),pose(keys[index+1]),ease(p-index));
 }
 return blend(pose(s.from),pose(s.to),ease(progress));
}
export function tourFrame(time,enteredAt=-1,paused=false){
 const elapsed=clamp(time,0,TOUR_DURATION),step=Math.max(0,tourShots.findLastIndex(s=>elapsed>=s.start)),s=tourShots[step];
 const progress=(elapsed-s.start)/s.duration,modelTime=s.local[0]+(s.local[1]-s.local[0])*progress;
 const modelDevice=tourModelDevice(s.device),count=['storage','beamlines'].includes(modelDevice)?4:3,modelStep=Math.min(count-1,Math.floor(modelTime/12));
 const modelFrame={mode:'lesson',device:modelDevice,elapsed:modelTime,step:modelStep,progress:(modelTime-modelStep*12)/12};
 let camera=shotPose(s,ease(clamp((elapsed-s.start-2.2)/(s.duration-4.4),0,1)));
 for(let i=1;i<tourShots.length;i++){
  const next=tourShots[i],previous=tourShots[i-1],delta=elapsed-next.start;
  // The whole-ring view is farther from the RF cavity; allow a slower approach.
  const halfTransition=next.id==='storage-rf'?3.2:2.2;
  // Direct chapter selection must show the new apparatus even when playback is paused.
  // Ignore the incoming transition until the next naturally reached boundary.
  if(next.start<=enteredAt)continue;
  if(Math.abs(delta)<=halfTransition){
   const u=ease((delta+halfTransition)/(2*halfTransition));
   camera=blend(shotPose(previous,1),shotPose(next,0),u);
   // Clear the ring during the crossing. Keep the RF station in frame
   // until the departure, then close along the optical axis of ID21.
   if(next.id==='radiation'){
    camera.position[1]+=40*Math.sin(Math.PI*u);
   }
  }
 }
 const energy=s.device==='booster'?boosterFrame(modelTime).energy:s.device==='storage'?6:s.id==='linac'?.5*progress:null;
 return {elapsed,step,progress,complete:elapsed===TOUR_DURATION,duration:TOUR_DURATION,mode:'tour',device:s.device,modelDevice,shotId:s.id,energy,modelTime,modelFrame,camera,sceneOpacity:1,view:s.view};
}
