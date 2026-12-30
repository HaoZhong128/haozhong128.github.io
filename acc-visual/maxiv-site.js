import {R1,R3,linac,rf} from './maxiv-orbit.js';
import {smallRing,smallIDs} from './maxiv-small-orbit.js';
import {largeRing,largeIDs} from './maxiv-large-orbit.js';
import {add,mul,sub,ease} from './maxiv-time.js';
import {buildInjector} from './maxiv-injector-view.js';
import {overviewRail} from './facility-overview.js';
import {tools} from './facility-hardware.js';
import {mountBranchPanel} from './facility-fork.js';
import {routeMap} from './maxiv-tour.js';

// Both pages use the same estimated two-ring site frame, including the
// separate extraction ramps. Enlarge only transverse sizes at site scale.
function overview(kit,R,station,mark){
 const T=kit.THREE,g=new T.Group(),rail=overviewRail(T),{group,box,rod}=tools(kit,g);
 kit.equipment.add(g);
 const blue=0x135c9d,teal=0x00847a,steel=0x829eb4,grey=0xb2c6d5,copper=0xc0672a;
 const feed=R===R1?'mx-i09':'mx-i19',inject='tr'+R.n+'-rise';
 const id=R===R1?'r1-slots':station.ringChapter;
 for(const [A,B,key,c] of [[0,R.branch,feed,0x314e68],[R.branch,linac.C,'',steel]]){
  rail(g,key,linac.at,A,B,138,2.7,c,0,2.35);
 }
 for(const q of rf){
  const active=q.s<R.branch;
  const m=group(q.name,active?feed:'',linac.at(q.s),linac.dir(q.s));
  box(m,0,0,0,4.6,4.4,q.L*.91,active?copper:grey);
  box(m,0,2.43,0,3.9,.6,1.27,active?0xe8ae67:steel);
 }
 const gun=group('Electron source','mx-heat',linac.at(0));rod(gun,0,0,0,4.7,7,blue,'x');rod(gun,-4,0,0,3.3,2,copper,'x');
 for(const [ring,path,ports,L] of [[R1,smallRing,smallIDs,8],[R3,largeRing,largeIDs,26.4]]){
  const active=ring===R,track=s=>ring.world(path.at(s)),trans=ring.transfer;
  rail(g,active?inject:'',trans.at,0,trans.C,32,2.45,active?teal:steel,0,2.4);
  rail(g,active?id:'',track,0,path.C,240,active?4.1:2.9,active?blue:steel,0,active?3.4:2.5);
  for(let j=0;j<Math.round(path.C/L);j++){
   const s=L*(j+.5),part=group('Achromat '+(j+1),active?id:'',track(s),path.dir(s));
   const len=ring===R1?4.8:9.3;
   box(part,0,0,0,active?5:4,4,len,active?teal:grey);
   box(part,0,2,0,3,.33,len*.8,active?0x1aa8aa:steel);
  }
  for(const q of ports){
   const primary=active&&q.name===station.name;
   const at=t=>add(ring.world(q.p),mul(q.d||q.t,t));
   const start=primary?station.start:active?station.ports:'';
   rail(g,start,at,0,primary?station.path.C:ring===R1?12:43,4,primary?2.5:1.48,primary?0x7445b9:active?0xc7883e:grey,1.13,primary?2:1.1);
   if(primary){
    const end=station.world(station.path.at(station.path.C)),h=group(q.name,station.sample,end,q.d||q.t);
    box(h,0,0,0,9,7,11,0x5c409c);box(h,0,3.6,0,8,1,9,0x9872db);
    mark(q.name,q.name,end,station.start,'overview');
   }
  }
  mark(ring===R1?'1.5 GeV · 96 m':'3 GeV · 528 m',ring===R1?'1.5 GeV · 96 m':'3 GeV · 528 m',track(path.C*.47),active?id:null,'overview');
 }
 mark('Thermionic gun','热阴极枪',linac.at(0),'mx-heat','overview');
 mark('Linac','直线加速器',linac.at(104),feed,'overview');
 return g;
}

export function buildSite(kit,R,clock,ring,station){
 const T=kit.THREE,labels=[],mounts={},views={};
 function mark(en,zh,p,id,stages=id){
  const tag=kit.label(en,p);labels.push(tag);
  return Object.assign(tag,{zh,kind:'hardware',chapter:id,stages:Array.isArray(stages)?stages:stages.split(' ')});
 }
 for(const spec of [{system:'linac',build:buildInjector},ring,station]){
  const {system,world,dir}=spec;
  const root=mounts[system]=new T.Group();kit.equipment.add(root);root.name='MAX IV · '+system;
  if(world)root.position.fromArray(world([0,0,0]));
  if(dir){const x=dir([1,0,0]);root.rotation.y=Math.atan2(-x[2],x[0]);}
  const context=spec===ring?R.transfer:system==='linac'?R:undefined;
  views[system]=spec.build(kit,root,(en,zh,p,id,stages)=>mark(en,zh,world?world(p):p,id,stages),context);
 }
 const outer=overview(kit,R,station,mark);
 let last=-1;
 function onDistance(d){
  const s=model.state;if(!s)return;
  const wide=s.system==='overview',alpha=wide?ease(d,56,215):ease(d,R===R1?105:315,424);
  if(alpha!==last){
   last=alpha;outer.visible=alpha>0;
   if(alpha>0)outer.traverse(m=>{if(m.material)Object.assign(m.material,{transparent:alpha<1,depthWrite:alpha>=1,opacity:alpha});});
  }
  const reach=Math.max(4,1.95*d),p=s.system===station.system?station.world(s.focus):s.system===ring.system?R.world(s.focus):s.focus;
  const near=target=>Math.hypot(...sub(p,target))<reach;
  const orbitView=s.system===ring.system&&s.wide>.72;
  mounts.linac.visible=alpha<1&&!orbitView&&(s.system==='linac'||wide||d>22||near(R.exit));
  mounts[ring.system].visible=alpha<1&&(s.system===ring.system||wide||d>22||near(R.exit)||near(station.world([0,0,0])));
  mounts[station.system].visible=alpha<1&&!orbitView&&(s.system===station.system||wide||d>22||near(station.world([4,0,0])));
  if(wide)for(const l of labels)if(l.stages.includes('overview'))l.visible=alpha>.32;
 }
 const model={state:null,views,mounts,outer,onDistance,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||local===model.state.local))return model.state;
  const s=clock.state(stage,local);
  for(const [k,v] of Object.entries(views))v.update(stage,s.f,k===s.system?s:null);
  for(const l of labels)l.visible=l.stages.includes(stage);
  model.state=s;onDistance(s.distance);return s;
 }};
 return model;
}
export function mountSite(host,options,config,R,station,buildModel,mountFacilityScene){
 const scene=mountFacilityScene(host,{...options,cacheStillFrames:true,buildModel,viewFor:config.clock.camera,minDistance:.000018,ariaLabel:config.name+' · '+station.name});
 return mountBranchPanel(host,scene,options.onSelect,routeMap(R,station.name,station.start),'flash-fork');
}
