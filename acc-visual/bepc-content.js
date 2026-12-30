import {BEPC_SOURCE} from './bepc-physics.js';
import {sourceArc,injectionFrame,ringPulse,clamp,interp,blend,ease,unit} from './bepc-machine.js';
export const bepcViews=[
 {id:'overview',title:'装置总览',tag:'BEPCⅡ',heading:'两束粒子，\n在此相遇。',copy:'直线加速器分时提供电子与正电子。它们在两个储存环中反向运行，在南侧 BESⅢ 中心对撞。这里采用升级后的 2.35 GeV 单束工况。',camera:[30,65,117],target:[-30,0,25]},
 {id:'sources',title:'粒子源与直线加速器',tag:'01 / SOURCES',heading:'从电子出发，\n准备两种束流。',copy:'电子可直接加速，也能打入钨靶。靶中产生的光子转化出正负电子对。调节下游射频相位，就能加速其中的正电子。',camera:[-79,34,81],target:[-79,0,43]},
 {id:'injection',title:'输运与注入',tag:'02 / INJECTION',heading:'共同输运，\n分向两侧注入。',copy:'两种脉冲先经过公共输运段，再分别送到东侧电子环和西侧正电子环。两个水平冲击磁铁把储存束临时推近隔板。',camera:[0,105,-20],target:[0,0,70]},
 {id:'rings',title:'双环运行',tag:'03 / STORAGE',heading:'双环交叉，\n单点对撞。',copy:'北向上俯视，电子顺时针、正电子逆时针。北侧两束上下分离，南侧在 BESⅢ 内对撞。每环北侧两只超导腔补回同步辐射损失。',camera:[0,100,-55],target:[0,0,32]},
 {id:'interaction',title:'对撞区域',tag:'04 / INTERACTION',heading:'压小束斑，\n让束团重叠。',copy:'共享的最终聚焦磁铁把两个束团压到束腰。两束以 22 mrad 完整交叉角穿过彼此。仅跟踪其中一次相互作用。',camera:[0,14,24],target:[0,0,0]},
 {id:'detector',title:'BESⅢ 与数据',tag:'05 / DETECTION',heading:'留下信号，\n重建一次事例。',copy:'三层圆柱形 GEM 和外漂移室给出位置，飞行时间、沉积能量与穿透记录帮助辨认粒子。触发通过后再读取、保存和拟合。',camera:[5.5,4.8,6.5],target:[0,0,0]},
 {id:'tour',title:'运行导览',tag:'FOLLOW BOTH BEAMS',heading:'从粒子源，\n到一份数据。',copy:'分别跟随电子和正电子进入储存环，观察双环、对撞和探测过程。可暂停旋转，或直接选择任一环节。',camera:[30,65,117],target:[-30,0,25]}
];
export const bepcTour=[
 {view:'sources',title:'电子枪与聚束',duration:21},
 {view:'injection',title:'电子向东注入',duration:19},
 {view:'sources',title:'打靶与正电子捕获',duration:24},
 {view:'injection',title:'正电子向西注入',duration:19},
 {view:'rings',title:'北侧分离与双腔补能',duration:28},
 {view:'interaction',title:'最终聚焦与束团相遇',duration:4.5},
 {view:'detector',title:'探测器中的粒子与信号',duration:12},
 {view:'detector',title:'从信号到记录的数据',duration:7.5}
].map((s,i,a)=>({...s,start:a.slice(0,i).reduce((sum,v)=>sum+v.duration,0)}));
export const BEPC_TOUR_DURATION=bepcTour.reduce((s,v)=>s+v.duration,0);
export const modes=['electron','positron'];
const electronClock=[[0,0],[3,1.5],[5,1.66],[8,1.73],[13,4],[21,12]];
const positronClock=[[0,0],[3,0],[5,1],[8.5,3],[12.5,4],[15.5,5],[20,7],[24,12]];
function phase(view,u=0,positive=false){
 const q=positive?1:-1,mode=modes[+positive],offset=positive?12:0;
 if(view==='sources'){
  const local=interp(positive?positronClock:electronClock,u*(positive?24:21));
  return {view,mode,q,u,time:offset+local,source:sourceArc(local,mode)};
 }
 return {view,mode,q,u,time:offset+12*u,injection:injectionFrame(q,u)};
}
export function bepcFrame(view,time){
 if(view!=='tour'){
  const f={view,time,index:0,ended:false};
  if(view==='sources'||view==='injection'){
   const positive=time>=12,local=time-(positive?12:0);
   const u=clamp(local/10.6);
   const state=phase(view,view==='sources'&&positive?(3+21*u)/24:u,positive);
   return {...f,...state,rewind:local>10.6?ease(local,10.6,12):0,direct:true};
  }
  return f;
 }
 const elapsed=clamp(time,0,BEPC_TOUR_DURATION);
 const index=Math.max(0,bepcTour.findLastIndex(s=>elapsed>=s.start)),s=bepcTour[index];
 const local=elapsed-s.start,u=local/s.duration;
 const f={view:s.view,time:s.view==='rings'?24*u:local+(index===6?4.5:index===7?16.5:0),index,ended:elapsed>=BEPC_TOUR_DURATION};
 if(index<4){
  const ret={...f,...phase(s.view,u,index>=2)};
  if(index===2&&local<3)ret.rewind=ease(local,0,3)||1e-15;
  return ret;
 }
 return f;
}
const shot=(target,axis,d)=>({target,position:unit(axis).map((x,i)=>target[i]+d*x)});
const pan=(a,b,v)=>({target:blend(a.target,b.target,v),position:blend(a.position,b.position,v)});
const site=aspect=>shot([0,0,32],[0,99,-32],111*Math.max(1,1.14/aspect));
const fromEast=[1,.57,.28];
function sourceCamera(s){
 const d=interp([[112,13],[130,19],[248,19],[255.7,6],[260,3.9],[263.72,.81],[263.96,.49],[264.04,.49],[279,13],[300,12],[310,3],[312.11,.78],[312.51,.69],[313.15,.85],[313.75,.45]],s.point[2],true);
 const direct=interp([[112,13],[130,19],[295,19],[310,3],[312.11,.78],[312.51,.69],[313.15,.85],[313.75,.45]],s.point[2],true);
 return shot(s.point,fromEast,s.q<0?direct:d);
}
function injectionCamera(s,aspect){
 const d=interp([[0,13],[.14,31],[.3,34],[.46,23],[.57,9],[.68,2.7],[.74,1.35],[.873,3.1],[1,4]],s.v,true);
 const dir=blend(fromEast,[.4,1,-.12],ease(s.v,0,.26));
 const toward=blend(dir,[.12,1,-.065],ease(s.v,.39,.61));
 return pan(shot(s.point,toward,d),site(aspect),ease(s.v,.894,1));
}
function eventCamera(time){
 // +z faces the open sector of the detector. Move along the same optical axis
 // through the collision, then follow the expanding hit pattern outwards.
 const d=interp([[0,11.5],[1.4,5.1],[2.2,2.45],[2.85,.42],[3.22,.27],[4.5,.49],[5.8,.89],[7.15,3.44],[7.84,4.6],[9.1,8],[13,8.3],[20,8.3],[24,3.46]],time,true);
 const direction=blend([.13,.35,1],[.5,.04,1],ease(time,2.6,7));
 return shot([0,0,0],direction,d);
}
export function bepcCameraFrame(view,time=0,aspect=2.5,frame={}){
 if(view==='sources'){
  const s=frame.source||sourceArc(time),v=sourceCamera(s);
  if(!frame.rewind)return v;
  if(frame.direct)return pan(v,sourceCamera(sourceArc(0,modes[+(s.q<0)])),frame.rewind);
  return pan(site(aspect),v,frame.rewind);
 }
 if(view==='injection'){
  const s=frame.injection||injectionFrame(time>=12?1:-1,(time%12)/12);
  const v=injectionCamera(s,aspect);
  return frame.rewind?pan(v,injectionCamera(injectionFrame(-s.q,0),aspect),frame.rewind):v;
 }
 if(view==='rings'){
  const t=clamp(time/24),general=site(aspect);
  const d=interp([[.25,25],[.372,13],[.49,6.4],[.58,7.5],[.65,4.5],[.75,4.5],[.84,17]],t,true);
  const p=ringPulse(-1,t),close=shot(p,[.21,.65,-1],d);
  const a=pan(general,close,ease(t,.268,.372)*(1-ease(t,.753,.836)));
  return pan(a,eventCamera(0),ease(t,.948,1));
 }
 if(view==='interaction'||view==='detector')return eventCamera(time);
 const target=[0,0,152],fit=Math.max(1,2.5/Math.max(.5,aspect));
 return {target,position:[210*fit,150*fit,152]};
}
export function readBepcView(hash){const value=new URLSearchParams(String(hash).split('?')[1]||'').get('view');return bepcViews.find(v=>v.id===value)||bepcViews[0];}
export const bepcNote='直线长 202 m，储存环周长约 237.53 m。按公开图示意，磁铁、隔板厚度、北侧高差、束斑和时间分段缩放。2.35 GeV 为 2026 年测试能量。120 束团、3.3 MV 和 0.9 A 取升级设计值。每三桶一束、两腔均分能损为计算示例。';
export const bepcReference=BEPC_SOURCE;
