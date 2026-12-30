import { clamp, advanceTime } from './state.js';
export {tourFrame,TOUR_DURATION} from './tour.js';
import {boosterFrame} from './booster-state.js';

export const LESSON_DURATION=36;
export const STEP_DURATION=12;
export function lessonStepCount(device,variant='ring'){return device==='beamlines'||device==='storage'&&variant==='ring'?4:3;}
export function lessonDuration(device,variant='ring'){return lessonStepCount(device,variant)*STEP_DURATION;}
export function advanceLessonTime(device,time,delta,playing,speed,variant='ring'){
 const next=advanceTime(time,delta,playing,speed);
 return device==='booster'&&playing?next%LESSON_DURATION:Math.min(lessonDuration(device,variant),next);
}
export const lessonViews={
 linac:[[-65,8,0,40,40,78],[-36,8,0,44,44,85],[24,8,0,64,62,115]],
 booster:[[-34,8,-34,70,83,110],[22,8,0,92,116,145],[0,8,48,68,70,105]],
 storage:[[-44,8,5,76,84,110],[0,8,54,55,58,98],[27,8,-45,58,64,98]],
 beamlines:[[-57,10,0,43,52,90],[-10,10,0,62,68,118],[64,10,0,48,55,100]],
 endstations:[[-9,20,0,-55,43,85],[0,20,0,-74,58,110],[34,22,0,-60,50,110]]
};
export const observations={
 linac:[['从阴极到电子束','电子从电子枪被引出，青色亮点表示电子。'],['让电子按节奏排队','观察分散的电子逐渐集中成束团，便于后续同步加速。'],['电场把能量交给电子','剖视中淡紫箭头表示电场，青色束团保持在加速相位；能量逐渐升至 500 MeV。']],
 booster:[['低能束流进入环内','来自直线加速器的电子，经输运线注入增强器。'],['轨道不变，能量增加','射频系统补入能量，磁场同步增强；亮点速度仅为演示速度。'],['满能量束流引出','电子达到 6 GeV 后被输送至储存环。回注积累是另一个运行环节。']],
 storage:[['从 BOOSTER 接收满能束团','6 GeV 束团沿高能输运线抵达储存环，隔板磁铁和短脉冲踢轨器使它进入预留的空桶位。'],['用磁场控制轨迹','观察磁铁单元与闭合轨道：磁场改变方向，并帮助聚焦束流。'],['电子留在环内，光沿切线离开','波荡器的交替磁场使电子振荡，金色光子沿光束线前行。'],['持续补偿辐射损失','射频腔补回辐射带走的能量，让电子维持在约 6 GeV。']],
 beamlines:[['接收有限角度的同步辐射','源点发出的光已经是同步辐射。前端挡光孔只接收有限角度，外围光线被吸收。'],['从发散光到近似平行光','狭缝限定范围，弯曲的掠入射准直镜改变光线方向，使接收光接近平行。'],['选择能量，再聚焦','双晶单色器选出窄能带，聚焦镜把选出的光汇向样品。'],['把整理好的光送到样品','经过接收、准直、选能和聚焦的光成为实验探针。电子始终留在储存环中。']],
 endstations:[['把样品放进光束','旋转台控制样品姿态，入射 X 射线沿样品方向传播。'],['同一样品，不同投影','样品逐步旋转，正弦图同步积累。可拖动角度滑块，查看采集进度。'],['从投影重建内部切片','滤波反投影逐角度累加，重建当前高度的 x/z 切片。切换高度，探索不同层。']]
};
function stageAt(time,duration,count){
 const elapsed=clamp(time,0,duration*count),step=Math.min(count-1,Math.floor(elapsed/duration));
 return {elapsed,step,progress:(elapsed-step*duration)/duration,complete:elapsed===duration*count};
}
export function lessonFrame(device,time,variant='ring'){
 const count=lessonStepCount(device,variant),duration=lessonDuration(device,variant),frame=stageAt(time,STEP_DURATION,count);
 let energy=null;
 if(device==='linac'&&frame.step===2)energy=.5*frame.progress;
 if(device==='booster')energy=boosterFrame(frame.elapsed).energy;
 if(device==='storage')energy=6;
 const scanAngle=frame.step===0?0:frame.step===1?180*frame.progress:180;
 return {...frame,mode:'lesson',device,variant,count,duration,energy,scanAngle};
}
export function scanLessonTime(angle){return STEP_DURATION+Math.min(1-1e-6,clamp(angle,0,180)/180)*STEP_DURATION;}
export function pathIsActive(path,frame){
 if(!frame)return true;
 if(frame.mode==='lesson')return !path.steps||path.steps.includes(frame.step);
 if(path.kind==='photon')return ['radiation','optics','sample'].includes(frame.shotId);
 if(path.kind==='ring')return path.device==='booster'?frame.device==='booster':['storage','beamlines','endstations'].includes(frame.device);
 if(path.kind==='linac')return frame.device==='linac';
 if(path.kind==='transfer')return path.from==='linac'?frame.shotId==='booster-in':path.from==='storage'?frame.shotId==='booster-return':path.from==='booster'&&['booster-out','storage-in'].includes(frame.shotId);
 return false;
}
// The same simplified inclusions drive the sample mesh and its orthographic projection.
export const sampleInclusions=Array.from({length:7},(_,i)=>({x:Math.sin(i*2)*2.5,y:-5+i*1.6,z:Math.cos(i*1.8)*2.4,r:1.3+(i%3)*.4,color:i%2?0x84c8bc:0xe1bb74}));
export function projectionFeatures(angle){
 const a=clamp(angle,0,180)*Math.PI/180;
 return sampleInclusions.map(p=>({...p,horizontal:p.z*Math.cos(a)-p.x*Math.sin(a)}));
}
