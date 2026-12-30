// Ordered groups may reappear after a branch. A world transform belongs
// to the instrument and also applies to its camera, markers and readout.
export const pair=(en,zh)=>({en,zh});
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export function routeClock(groups,home){
 const STAGES=[],chapters=[],chapter={},systems={};
 let DURATION=0;
 for(const g of groups){
  systems[g.system]=g;
  for(const id of g.ids){
   const {system}=g,duration=g.duration(id),c={id,system,part:g.part||system,duration,start:DURATION};
   if(chapter[id]||!duration)throw Error('Invalid tour chapter '+id);
   const [e,z,en,zh,badge]=g.text[id];
   chapter[id]=c;STAGES.push(c);DURATION+=duration;
   chapters.push({...c,title:pair(e,z),copy:pair(en,zh),metric:pair(badge,badge)});
  }
 }
 function frameAt(seconds){
  const t=clamp(seconds,0,DURATION),q=STAGES.find(c=>t<c.start+c.duration)||STAGES.at(-1);
  return {stage:q.id,local:t-q.start};
 }
 function state(stage,local=0){
  const q=chapter[stage];
  if(!q)return {...home,system:'overview',stage:'overview',f:0,local:0};
  const start=q===STAGES[0]?2.5:0,end=q===STAGES.at(-1)?2:0;
  const f=clamp((local-start)/(q.duration-start-end)),system=q.system;
  return {...systems[system].state(stage,f),stage,system,part:q.part,local,f};
 }
 function camera(stage,local,aspect=1.5,current){
  const s=current||state(stage,local),g=systems[s.system];
  const target=g?.world?g.world(s.focus):s.focus,dir=g?.dir?g.dir(s.direction):s.direction;
  const ratio=Math.max(.6,aspect);
  const distance=g?s.distance*Math.max(1,1.285/ratio):Math.max(home.distance,home.span/ratio);
  const position=target.map((x,i)=>x+distance*dir[i]);
  return {stage,local,target,distance,position};
 }
 return {clock:{STAGES,DURATION,chapter,frameAt,clamp,camera,state},chapters,
  reading:(id,s,l)=>systems[s.system].reading(id,s,l),
  plot:(id,s,lang)=>systems[s.system].plot(id,s,lang)};
}
