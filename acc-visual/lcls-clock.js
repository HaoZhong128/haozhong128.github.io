import {clamp} from './lcls-time.js';
import {cuStages} from './lcls-cu.js';
import {hardRun,softRun,shots} from './lcls-radiator.js';
import {hardDumpStages,softDumpStages} from './lcls-dump.js';
import {cxiStages} from './lcls-cxi.js';
import {tmoStages} from './lcls-tmo.js';
export {clamp};
export const STAGES=[];
let clock=0;
function track(ids,system,duration){
 for(const id of ids){
  const seconds=shots[id]?.duration||duration(id);
  STAGES.push({id,system:shots[id]?.system||system,start:clock,duration:seconds});
  clock+=seconds;
 }
}
const dump=k=>/dispersion|absorb/.test(k)?26:22;
track(cuStages,'cu',k=>/-(l2|l3|coast|collimate)$/.test(k)?36:/heater|bc[12]|linearizer|wake/.test(k)?25:21);
track(hardRun);
track(hardDumpStages,'hd',dump);
track(cxiStages,'cxi',k=>/Tunnel|Hutches|XPP|Guards|Waist|Flight|Fit/.test(k)?29:22);
track(['nextPulse'],'switch',()=>27);
track(softRun);
track(softDumpStages,'sd',dump);
track(tmoStages,'tmo',k=>/Accumulate|Recover/.test(k)?30:/Turn|Bore|Stack|Camera/.test(k)?26:22);
export const DURATION=clock,chapter=Object.fromEntries(STAGES.map(c=>[c.id,c]));
export function frameAt(time){
 const t=clamp(time,0,DURATION),c=STAGES.find(q=>t<q.start+q.duration)||STAGES.at(-1);
 return {stage:c.id,local:t-c.start};
}
