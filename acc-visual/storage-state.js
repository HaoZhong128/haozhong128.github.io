// Teaching geometry and time are schematic. The 6 GeV beam remains ultrarelativistic;
// the slow display, enlarged transverse wiggle and 3 MeV energy ledger are illustrative.
import {STORAGE_INJECTION_GEOMETRY,storageInjectionStatus} from './storage-injection.js';
import {STORAGE_GEOMETRY,storageOrbit} from './storage-orbit.js';
export {STORAGE_GEOMETRY,storageOrbit} from './storage-orbit.js';
const TAU=Math.PI*2;
const {axisY,length}=STORAGE_GEOMETRY;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const smooth=value=>{const t=clamp(value,0,1);return t*t*(3-2*t);};
const unit=values=>{const magnitude=Math.hypot(...values)||1;return values.map(v=>v/magnitude);};

const g=STORAGE_GEOMETRY;

/** Physical forward direction of the enlarged teaching trajectory, not a photon guide. */
export function storageTrajectory(distance,wiggle=true){
 const orbit=storageOrbit(distance),u=(orbit.s-(g.undulator.s-g.undulator.length/2))/g.undulator.length;
 if(!wiggle||u<=0||u>=1)return {...orbit,direction:[...orbit.tangent],deflection:0};
 const envelope=Math.sin(Math.PI*u)**2,phase=TAU*g.undulator.periods*u;
 const deflection=g.undulator.amplitude*envelope*Math.sin(phase);
 const slope=g.undulator.amplitude/g.undulator.length*(Math.PI*Math.sin(TAU*u)*Math.sin(phase)+envelope*TAU*g.undulator.periods*Math.cos(phase));
 return {...orbit,position:[orbit.position[0],axisY,orbit.position[2]+deflection],direction:unit([1,0,slope]),deflection};
}

export function storageInsertionContains(distance,margin=0){
 const s=storageOrbit(distance).s;
 return [g.undulator,g.rf].some(device=>Math.abs(s-device.s)<device.length/2+margin);
}

function electronAt(time,selectedStep){
 const step=selectedStep??Math.min(2,Math.floor(time/12)),local=clamp(time-step*12,0,12);let s;
 if(step===0)s=local/12*length;
 else if(step===1){
  if(local<=2)s=local*3.5;
  else if(local<=8)s=7+(local-2)*3;
  else s=25+(g.rf.s-8-25)*smooth((local-8)/4);
 }else s=g.rf.s-8+local*4/3;
 const path=storageTrajectory(s,step===1);
 return {id:'stored-electron',s:path.s,position:path.position,direction:path.direction,deflection:path.deflection,section:path.section,visible:true};
}

const emissions=Array.from({length:8},(_,id)=>({id:`storage-photon-${id}`,emittedAt:14+6*(1+2*id)/16}));

/** Absolute lesson seconds, clamped to [0,36]. Explicit step selects one 12 s stage. */
export function storageFrame(seconds,selectedStep){
 const raw=clamp(finite(seconds),0,36),step=selectedStep===undefined?Math.min(2,Math.floor(raw/12)):clamp(Math.trunc(finite(selectedStep)),0,2);
 const local=clamp(raw-step*12,0,12),time=step*12+local,electron=electronAt(time,step);
 const photons=emissions.filter(event=>time>=event.emittedAt&&time-event.emittedAt<=6.5).map(event=>{
  const emitted=electronAt(event.emittedAt,1),age=time-event.emittedAt,direction=[...emitted.direction],origin=[...emitted.position];
  return {...event,age,origin,direction,position:origin.map((value,i)=>value+direction[i]*age*12),visible:step===1,intensity:clamp((6.5-age)/1.5,0,1)};
 });
 const emittedCount=emissions.filter(event=>time>=event.emittedAt).length;
 const rfOffset=electron.s-g.rf.s;
 const fields=g.rf.gapOffsets.map((offset,id)=>{
  const crossingTime=(offset+8)*.75;
  const electricField=-Math.cos(TAU*(local-crossingTime)/4.5);
  return {id,offset,position:g.rf.center.map((v,i)=>v+g.rf.axis[i]*offset),axis:[...g.rf.axis],electricField,electronForce:-electricField,phase:TAU*(local-crossingTime)/4.5,crossing:step===2&&Math.abs(rfOffset-offset)<.6,active:step===2};
 });
 const gainedMeV=step===2?g.rf.gapOffsets.reduce((sum,offset)=>sum+smooth((rfOffset-offset+.6)/1.2),0):0;
 const lossMeV=step===0?0:step===1?3*emittedCount/8:3;
 const energyGeV=6+(gainedMeV-lossMeV)/1000,gamma=energyGeV/.00051099895,beta=Math.sqrt(1-1/gamma**2);
 const crossing=fields.find(field=>field.crossing);
 let phase,title,text;
 if(step===0){phase='circulation';title='磁铁让电子反复绕行';text='青色电子束沿闭合真空轨道循环；弯转磁铁改变方向，聚焦磁铁约束横向运动。';}
 else if(step===1&&local<2){phase='undulator-entry';title='电子进入波荡器的磁隙';text='上下磁极沿前进方向交替排列。电子沿中间的真空通道进入周期磁场。';}
 else if(step===1&&local<=8){phase='wiggle-radiation';title='电子摆动，光子向前离开';text='青色轨迹左右摆动；金色波包从电子当前位置发出，沿发射瞬间的速度方向前进。电子继续留在环内。';}
 else if(step===1){phase='electron-continues';title='光子直行，电子转入下一段弧线';text='电子经过波荡器后继续沿环运动；已发出的金色光子独立向前传播，不再跟随弯转磁铁。';}
 else if(crossing){phase='rf-accelerating';title='选对相位，在间隙中补能';text='此刻电场 E 与电子前进方向相反；电子带负电，因此受力 F 沿前进方向，获得能量。';}
 else if(local<2.6){phase='rf-entry';title='较低能量的电子到达射频腔';text='腔体轴线与直线束流管重合。射频场随时间反向，电子将在加速相位到达各个间隙。';}
 else if(local>9.4){phase='rf-restored';title='补回辐射损失，维持约 6 GeV';text='射频场已补回示意的辐射损失。储存束原本就接近光速，补能主要改变能量，而非可见地提高速度。';}
 else{phase='rf-phase';title='电场翻转，等待下一个加速间隙';text='紫色箭头表示电场 E，青色箭头表示电子受力 F；两者总是相反。电子与各腔室的相位同步。';}
 const trail=Array.from({length:100},(_,index)=>electronAt(Math.max(step*12,time-(1-index/99)*(step===0?1.2:2.2)),step).position);
 return {time,step,localTime:local,progress:local/12,phase,title,phaseLabel:title,text,energyGeV,energyDeltaMeV:gainedMeV-lossMeV,lossMeV,gainedMeV,beta,speedLabel:'≈ c',energyNote:'能量变化量为示意；慢动作与横向摆幅均作教学放大。',electron,photons,emittedCount,trail,fields,rfField:crossing?.electricField??fields[1].electricField,electronForce:crossing?.electronForce??fields[1].electronForce};
}

/** Four public stages: BOOSTER injection first, then the original ring physics. */
export function storageSequenceFrame(seconds,selectedStep,injectionGeometry=STORAGE_INJECTION_GEOMETRY){
 const storageInjectionPath=injectionGeometry.path;
 const raw=clamp(finite(seconds),0,48),step=selectedStep===undefined?Math.min(3,Math.floor(raw/12)):clamp(Math.trunc(finite(selectedStep)),0,3);
 const local=clamp(raw-step*12,0,12),time=step*12+local;
 if(step>0){
  const legacy=storageFrame(time-12,step-1);
  return {...legacy,time,sourceTime:legacy.time,step,legacyStep:step-1,duration:48,
   photons:legacy.photons.map(photon=>({...photon,sourceEmittedAt:photon.emittedAt,emittedAt:photon.emittedAt+12})),
   incomingPackets:[],storedBunchCount:step===1?32:1,injection:storageInjectionStatus(12,false),
  };
 }
 const base=storageFrame(0,0),path=storageInjectionPath(local),injection=storageInjectionStatus(local,true,injectionGeometry);
 const electron={id:'stored-electron',role:'incoming-bunch',s:0,position:path.position,direction:path.direction,deflection:0,section:path.stage,visible:true};
 const descriptions={
  'booster-release':['BOOSTER 提供约 6 GeV 来束','增强器已把电子提升至约 6 GeV。这里跟踪一个待送出的束团；储存环上预留的空 RF 桶将同步到达注入点。'],
  'hebt-transport':['HEBT 把来束送到储存环','一个青色束团沿高能输运线前进。弯转与聚焦硬件将其引向注入通道；束流管中心线就是实际演示路径。'],
  'septum-turn':['隔场磁铁引导来束接近闭合轨道','一台 Lambertson 隔场磁铁把来束引向闭合轨道。隔板另一侧的通道为循环束保留，出口高度差约 5.2 mm。'],
  'kicker-onaxis':['来束通过，带状线施加短脉冲','五节条带踢轨器施加竖直短脉冲，让来束与闭合轨道对轴。脉冲时序按目标桶位同步。'],
  'captured':['束团已对轴，接入准备好的空 RF 桶','来束沿共同切线接入储存环，随后进入闭合轨道循环。此处只展开空桶接收；实际同轴交换注入先移出旧束团。'],
 };
 const [title,text]=descriptions[path.stage],bucketPath=storageOrbit((local-12)*6);
 injection.targetBucket={...injection.targetBucket,position:bucketPath.position,direction:bucketPath.tangent};
 return {...base,time,sourceTime:null,step:0,legacyStep:null,duration:48,localTime:local,progress:local/12,
  phase:path.stage,title,phaseLabel:title,text,electron,photons:[],emittedCount:0,
  trail:Array.from({length:100},(_,i)=>storageInjectionPath(Math.max(0,local-(1-i/99)*.34)).position),
  incomingPackets:[electron],storedBunchCount:0,injection,
  fields:base.fields.map(field=>({...field,active:false,crossing:false})),
  energyNote:'BOOSTER 与 HEBT 来束约 6 GeV；轨道尺度、时间和磁偏转均为教学示意。',
 };
}
