import {mountBranchPanel} from './facility-fork.js';
import {overviewRail} from './facility-overview.js';
import {tools} from './facility-hardware.js';

// Each marker and the ray hit must be compared in the kit's physical frame.
// The plan can exaggerate branch spacing, so its pins are never fallback targets.
function routePicker(kit,clock){
 const markers=new Map(),run=new Map();
 const chapter=id=>Object.hasOwn(clock.chapter,id)?clock.chapter[id]:null;
 let last=null,pass=0;
 for(const c of clock.STAGES){
  if(last!==c.part){last=c.part;pass++;}
  run.set(c.id,pass);
 }
 function register(root,part,label){
  const c=chapter(label.chapter);
  if(c?.part!==part||!label.stages.some(s=>s!=='overview'))return;
  if(!markers.has(root))markers.set(root,[]);
  markers.get(root).push(label);
 }
 function resolve({object,point},id,active){
  if(chapter(id))return id;
  let candidates;
  for(let node=object;node;node=node.parent){
   const explicit=node.userData.chapter;
   if(chapter(explicit))return explicit;
   if(markers.has(node)){candidates=markers.get(node);break;}
  }
  if(!candidates||!point?.isVector3)return null;
  const hit=kit.root.worldToLocal(point.clone());
  let best=null,distance=Infinity;
  for(const tag of candidates){
   const d=tag.position.distanceToSquared(hit);
   if(d<distance){best=tag;distance=d;}
  }
  // A sparse stretch of transport has no defensible click target. Distances
  // in the detail model are metres, independent of zoom and overview scale.
  if(!best||distance>1.5**2)return null;
  const target=chapter(best.chapter),current=chapter(active);
  // A single injector root can appear twice, before and after a FEL branch.
  // Never turn an untagged component into a jump to the other pass.
  if(current?.part===target.part&&run.get(active)!==run.get(best.chapter))return null;
  const margin=(Math.sqrt(distance)*1.1+.01)**2;
  for(const tag of candidates){
   if(chapter(tag.chapter).system!==target.system&&tag.position.distanceToSquared(hit)<=margin)return null;
  }
  return best.chapter;
 }
 return {register,resolve};
}

// The camera can be between chapters or controlled by orbit drag.
// Change physical detail with the actual eye distance, never the time code.
export function makeSite(kit,config,parts,plan,visible){
 const T=kit.THREE,labels=[],mounts={},views={},clock=config.clock;
 const picker=routePicker(kit,clock);
 function mark(en,zh,p,id,stages=id){
  const tag=kit.label(en,p);labels.push(tag);
  return Object.assign(tag,{zh,kind:'hardware',chapter:id,stages:Array.isArray(stages)?stages:stages.split(' ')});
 }
 for(const {system,world,dir,build,context} of parts){
  const root=mounts[system]=new T.Group();
  root.name=config.name+' · '+system;kit.equipment.add(root);
  if(world)root.position.fromArray(world([0,0,0]));
  if(dir){const x=dir([1,0,0]);root.rotation.y=Math.atan2(-x[2],x[0]);}
  views[system]=build(kit,root,(en,zh,p,id,stages)=>{
   const label=mark(en,zh,world?world(p):p,id,stages);
   picker.register(root,system,label);
   return label;
  },context);
 }
 const outer=new T.Group();outer.name=config.name+' · site';kit.equipment.add(outer);
 const rail=overviewRail(T);
 const pin=(en,zh,p,id)=>mark(en,zh,p,id,'overview');
 plan({...tools(kit,outer),pin,rail:(...args)=>rail(outer,...args)});
 let previous=-1;
 function onDistance(d){
  const s=model.state;if(!s)return;
  const {system}=s,home=system==='overview';
  const a=home?s.distance*.19:config.detailLimit,b=home?s.distance*.77:config.detailLimit*1.35;
  const mix=Math.max(0,Math.min(1,(d-a)/(b-a))),alpha=mix*mix*(3-2*mix);
  if(alpha!==previous){
   previous=alpha;outer.visible=alpha>0;
   if(outer.visible)outer.traverse(m=>{if(m.material)Object.assign(m.material,{transparent:alpha<1,depthWrite:alpha>=1,opacity:alpha});});
  }
  const aim=clock.camera(s.stage,s.local,1.5,s).target;
  const near=(p,r=0)=>Math.hypot(...aim.map((x,i)=>x-p[i]))<Math.max(r,1.95*d);
  for(const [k,m] of Object.entries(mounts))m.visible=alpha<1&&(home||s.part===k||visible(k,s,d,near));
  if(home)for(const l of labels)if(l.stages.includes('overview'))l.visible=alpha>.32;
 }
 const model={state:null,views,mounts,outer,onDistance,
  resolveRouteChapter(hit,id){return picker.resolve(hit,id,model.state?.stage);},
  update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||local===model.state.local))return model.state;
  const s=clock.state(stage,local);
  for(const [k,v] of Object.entries(views))v.update(stage,s.f,k===s.part?s:null);
  for(const l of labels)l.visible=l.stages.includes(stage);
  model.state=s;onDistance(s.distance);return s;
 }};
 return model;
}
export function showSite(host,opts,mount,buildModel,config,station,sketch,links,minDistance=.00001){
 const scene=mount(host,{...opts,cacheStillFrames:true,buildModel,viewFor:config.clock.camera,minDistance,ariaLabel:config.name+' · '+station});
 function panel(lang){
  const title=lang==='zh'?'沿束流查看':'Follow the beam';
  return '<small>'+title+'</small><div><svg viewBox="0 0 98 90" aria-hidden="true"><g fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+sketch+'</g></svg>'+
   links.map(([k,label,en='',zh=''])=>'<button data-route="'+k+'"><b>'+label+'</b> '+(lang==='zh'?zh:en)+'</button>').join('')+'</div>';
 }
 return mountBranchPanel(host,scene,opts.onSelect,panel,'flash-fork route-fork route-fork-'+config.id);
}
