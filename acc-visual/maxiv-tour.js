import {injectorStages,injectorState} from './maxiv-injector.js';
import {injectorText,injectorReading} from './maxiv-injector-text.js';
import {injectorPlot} from './maxiv-injector-plots.js';
import {clamp,unit,add,mul} from './maxiv-time.js';
export const pair=(en,zh)=>({en,zh});
export const lab='https://www.maxiv.lu.se/beamlines-accelerators/';
const base=lab+'accelerators/';
export const commonSources=[
 ['MAX IV · User schedule',base+'machine-operation-schedule/'],
 ['MAX IV · Electron sources and linac',base+'guns-and-linear-accelerator/'],
 ['MAX IV · Linac commissioning','https://proceedings.jacow.org/linac2016/papers/mop106015.pdf'],
 ['Leemann · Transfer lines','https://www.simonleemann.ch/work/max/PhysRevSTAB.15.050705.pdf'],
 ['MAX IV · Insertion devices',lab+'technology/insertion-devices/']
];
const injector={system:'linac',text:injectorText,plot:injectorPlot,reading:injectorReading,state:injectorState,
 duration:k=>/i0[59]|i1[69]|under/.test(k)?32:/train|sled|translate|gate|join|tilt|mirror/.test(k)?26:21};
export function tour(R,ring,experiment){
 const STAGES=[],chapters=[],chapter={},systems={};
 let DURATION=0;
 for(const item of [{...injector,ids:injectorStages(R)},ring,experiment]){
  const {system}=item;systems[system]=item;
  for(const id of item.ids){
   const duration=item.duration(id),c={id,system,duration,start:DURATION};
   STAGES.push(c);chapter[id]=c;DURATION+=duration;
   const [e,z,en,zh,badge]=item.text[id];
   chapters.push({...c,title:pair(e,z),copy:pair(en,zh),metric:pair(badge,badge)});
  }
 }
 function frameAt(time){
  const t=clamp(time,0,DURATION),c=STAGES.find(q=>t<q.start+q.duration)||STAGES.at(-1);
  return {stage:c.id,local:t-c.start};
 }
 function state(stage,local=0){
  const q=chapter[stage];
  if(!q)return {stage:'overview',system:'overview',focus:R.n===3?[56,0,42]:[28,0,38],direction:unit([-.185,1,.83]),distance:465,local:0,f:0};
  const start=q===STAGES[0]?2.5:0,end=q===STAGES.at(-1)?2:0;
  const f=clamp((local-start)/(q.duration-start-end)),system=q.system;
  return {...systems[system].state(stage,f,R),system,f,stage,local};
 }
 function camera(stage,local,aspect=1.5,current){
  const s=current||state(stage,local),sys=systems[s.system],overview=s.system==='overview';
  const target=sys?.world?sys.world(s.focus):s.focus,dir=sys?.dir?sys.dir(s.direction):s.direction;
  const distance=overview?Math.max(R.n===3?415:388,(R.n===3?728:651)/Math.max(.6,aspect)):s.distance*Math.max(1,1.285/Math.max(.6,aspect));
  return {stage,local,position:add(target,mul(dir,distance)),distance,target};
 }
 return {clock:{STAGES,DURATION,frameAt,chapter,clamp,state,camera},chapters,
  reading:(id,s,l)=>systems[s.system].reading(id,s,l),
  plot:(id,s,lang)=>systems[s.system].plot(id,s,lang),
  kicker:'MAX IV / LUND / SWEDEN'};
}
export function linacLegend(id,l){
 if(/^tr[13]-/.test(id))return [l('Injected','注入电子'),'#db5916'];
 if(/^mx-(sled|wave|tube|pair)$/.test(id))return [l('RF field','射频场'),'#e59215'];
 return null;
}
export function routeMap(R,station,start){
 return lang=>{
  const l=(a,b)=>lang==='zh'?b:a,small=R.n===1,en=small?'1.5':'3';
  return '<small>'+l('Shared injector · two rings','共用注入器 · 两座环')+'</small><div><svg viewBox="0 0 98 90" aria-hidden="true"><g fill="none" stroke-width="4" stroke-linecap="round"><path stroke="#b56b2f" d="M5 20H90"/><circle cx="26" cy="33" r="13" stroke="'+(small?'#0876ad':'#b2c4d5')+'"/><circle cx="68" cy="45" r="25" stroke="'+(small?'#b2c4d5':'#0876ad')+'"/><path stroke="#7845b5" d="'+(small?'M13 33V7':'M83 25L96 35')+'"/></g><g font-size="12" text-anchor="middle" font-weight="600" fill="#254862"><text x="26" y="61">1.5</text><text x="68" y="49">3</text><text x="48" y="86">GeV</text></g></svg>'+
   '<button data-route="mx-heat"><b>e⁻</b> '+l('Electron gun','电子枪')+'</button><button data-route="tr'+R.n+'-steer"><b>'+en+' GeV</b> '+l('injection','注入')+'</button><button data-route="'+start+'"><b>'+station+'</b></button></div>';
 };
}
