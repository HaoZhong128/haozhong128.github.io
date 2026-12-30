import {fermiState} from './fermi-layout.js';
import {buildInjector} from './fermi-injector-view.js';
import {buildSwitch} from './fermi-switch-view.js';
import {buildLines} from './fermi-lines-view.js';
import {buildPadres} from './fermi-padres-view.js';
import {buildTimer} from './fermi-timer-view.js';
import {buildSAW} from './fermi-saw-view.js';
import {sample,arms,timerYaw,timerWorld} from './fermi-timer.js';
import {padresPaths} from './fermi-padres.js';
import {spreader,dumps,stations} from './fermi-switch.js';
import {injectorLine,geometry} from './fermi-injector.js';
import {FEL1,FEL2} from './fermi-lines.js';
import {overviewRail} from './facility-overview.js';
import {mix} from './fermi-time.js';
// Distant views thicken individual pieces around their own reference
// axes. The centres of the two undulator strings stay one metre apart.
function overviewHardware(kit){
 const T=kit.THREE,g=new T.Group(),rail=overviewRail(T);
 g.name='FERMI · overview sleeves';kit.equipment.add(g);
 const teal=0x028b90,navy=0x275370,amber=0xd0832f,blue=0x337aa1,lin=injectorLine.at;
 rail(g,'diagnose',lin,0,injectorLine.C,230,1.29,navy,-.27,.78);
 for(const {a,b,id,mode} of geometry.cavities)rail(g,id,lin,a,b,1,2.57,mode==='BTW'?0xb76531:amber,.16,1.53);
 for(const {a,b,id}of geometry.chicanes)rail(g,id,lin,a,b,25,2.36,teal,.18,1.22);
 rail(g,'cathode',lin,0,1.59,1,3.07,navy,.22,1.88);
 for(const p of geometry.bpm)rail(g,'diagnose',lin,p-.71,p+.71,1,2.18,teal,.08,1.33);
 function segments(points,id,c,w){
  for(let j=1;j<points.length;j++)rail(g,id,t=>mix(points[j-1],points[j],t),0,1,1,w,c,.1,.54);
 }
 for(const [i,line] of [FEL1,FEL2].entries()){
  const branch=i?'secondLine':'firstLine',end=i?'dump2':'dump1',c=i?teal:blue;
  rail(g,branch,spreader[i].at,0,spreader[i].C,80,.68,c,0,.67);
  rail(g,branch,line.at,204,267,90,.63,c,-.06,.41);
  for(const {a,b,id}of line.devices)rail(g,id,line.at,a,b,1,.91,i?0x089584:0x244e95,.24,1.19);
  for(const {a,b,id}of line.chicanes)rail(g,id,line.at,a,b,20,.87,amber,.27,1.13);
  rail(g,end,dumps[i].at,0,dumps[i].C,80,.76,navy,.07,.52);
  segments([line.at(267),...padresPaths[i]],'merge',amber,.59);
 }
 for(const {s,line,L}of stations.dump)rail(g,'dump2',line.at,s-L/2,s+L/2,8,1.93,blue,.05,1.47);
 rail(g,'dump2',dumps[1].at,dumps[1].C-1.66,dumps[1].C,1,2.54,navy,.11,1.73);
 const v=arms(0);
 for(const [id,r]of [['splitter',v.lead],['pumps',v.A],['pumps',v.B],['delay',v.probe]])segments(r.points.map(timerWorld),id,amber,.7);
 for(const [id,p]of [['aperture',[276.7,0,-1]],['presto',padresPaths[1].at(-2)],['splitter',timerWorld(v.lead.points[1])],['focus',timerWorld(v.probe.points.at(-2))],['cross',sample]]){
  rail(g,id,t=>[p[0]+t,0,p[2]],-1,1,1,id==='cross'?3.61:1.67,id==='cross'?navy:teal,.26,1.42);
 }
 return g;
}
export function buildFERMI(kit){
 const entries=[],T=kit.THREE;
 function mark(en,zh,p,id,stages=id){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:Array.isArray(stages)?stages:stages.split(' '),kind:'hardware'});
  entries.push(l);return l;
 }
 const localMark=(en,zh,p,id,stages)=>mark(en,zh,timerWorld(p),id,stages);
 function atSample(name,chapter){
  const g=new T.Group();g.name=name;g.userData.chapter=chapter;
  g.position.fromArray(sample);g.rotation.y=timerYaw;kit.equipment.add(g);return g;
 }
 const opticsRoot=atSample('TIMER · optics','splitter'),detectorRoot=atSample('TIMER · SrTiO₃','cross');
 const views={injector:buildInjector(kit,mark),switch:buildSwitch(kit,mark),lines:buildLines(kit,mark),
  padres:buildPadres(kit,mark),optics:buildTimer(kit,opticsRoot,localMark),experiment:buildSAW(kit,detectorRoot,localMark)};
 mark('TIMER · SrTiO₃','TIMER · 钛酸锶',sample,'cross','overview');
 const sleeves=overviewHardware(kit);
 const model={views,opticsRoot,detectorRoot,state:null,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||model.state.local===local))return model.state;
  const s=fermiState(stage,local);
  sleeves.visible=stage==='overview';
  for(const [system,view]of Object.entries(views))view.update(stage,s.f,s.system===system?s:null);
  if(s.system==='experiment')views.optics.setDelay(s.pathDelay);
  for(const l of entries)l.visible=l.stages.includes(stage);
  model.state=s;return s;
 }};
 return model;
}
