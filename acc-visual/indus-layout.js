import {chapter,clamp,unit,add,mul,yaw,ease,sub} from './indus-time.js';
import {injectorState} from './indus-injector.js';
import {linkState} from './indus-link.js';
import {smallState} from './indus-small.js';
import {ringState} from './indus-ring.js';
import {bl04State} from './indus-bl04.js';
import {port04} from './indus-orbit.js';
import {world,direction,smallUpstream,smallWorld,smallDirection} from './indus-route.js';
export const source=world(port04.p),tangent=direction(port04.d),photonAngle=Math.atan2(tangent[2],tangent[0]);
export const photonDir=p=>yaw(photonAngle,p),photonWorld=p=>add(source,photonDir(p));
const state={injector:injectorState,small:(id,f)=>smallState(id,f,smallUpstream),link:linkState,injection:linkState,ring:ringState,optics:bl04State,experiment:bl04State};
const coords={small:[smallWorld,smallDirection],ring:[world,direction],optics:[photonWorld,photonDir],experiment:[photonWorld,photonDir]};
export function indusState(stage,local=0){
 const c=chapter[stage];
 if(!c)return {stage:'overview',system:'overview',distance:180,focus:[-61,0,35],direction:unit([-.88,1,-.72]),local:0,f:0};
 const delay=stage==='microCathode'?2.6:0,hold=stage==='bl04Maps'?1.65:0;
 const f=clamp((local-delay)/(c.duration-delay-hold));
 return {...state[c.system](stage,f),stage,local,f,system:c.system};
}
export function indusCamera(stage,local,aspect=1.5,current){
 const s=current||indusState(stage,local),pair=coords[s.system];
 const dir=pair?pair[1](s.direction):s.direction,p=pair?pair[0](s.focus):s.focus;
 const wide=s.system==='ring'||s.system==='injection'?ease(s.distance,63,96):0;
 const shift=s.system==='injector'&&s.i>=11?ease(s.distance,9,16.6)*1.18:s.system==='small'?ease(s.distance,8,11.2)*.44:wide*7.8;
 const target=add(p,mul(unit([-dir[2],0,dir[0]]),shift));
 const distance=stage==='overview'?Math.max(155,240/Math.max(.5,aspect)+9):s.distance*Math.max(1,1.31/Math.max(.5,aspect));
 return {stage,local,target,distance,position:add(target,mul(unit(dir),distance))};
}
