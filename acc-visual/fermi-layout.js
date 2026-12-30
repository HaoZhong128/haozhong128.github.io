import {add,mul,unit,chapter,clamp} from './fermi-time.js';
import {injectorState} from './fermi-injector.js';
import {lineState} from './fermi-lines.js';
import {switchState} from './fermi-switch.js';
import {padresState} from './fermi-padres.js';
import {timerState,timerDir,timerWorld} from './fermi-timer.js';
import {sawState} from './fermi-saw.js';
const states={injector:injectorState,switch:switchState,lines:lineState,padres:padresState,optics:timerState,experiment:sawState};
export function fermiState(stage,local){
 const c=chapter[stage];
 if(!c)return {stage:'overview',system:'overview',f:0,focus:[172,0,0],direction:unit([.38,1,.84]),distance:354};
 const delay=stage==='cathode'?2.35:0,hold=stage==='dump1'?.85:stage==='fourier'?1.25:0;
 const f=clamp((local-delay)/(c.duration-delay-hold));
 return {...states[c.system](stage,f),stage,local,f,system:c.system};
}
export function fermiCamera(stage,local,aspect=1.5,current){
 const s=current||fermiState(stage,local),nearSample=['experiment','optics'].includes(s.system);
 const direction=nearSample?timerDir(s.direction):s.direction,target=nearSample?timerWorld(s.focus):s.focus;
 const distance=stage==='overview'?Math.max(261,477/Math.max(.5,aspect)+27):s.distance*Math.max(1,1.31/Math.max(.5,aspect));
 return {stage,local,target,distance,position:add(target,mul(unit(direction),distance))};
}
