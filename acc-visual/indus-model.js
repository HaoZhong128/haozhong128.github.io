import {indusState,indusCamera,photonWorld,photonAngle,source} from './indus-layout.js';
import {buildInjector} from './indus-injector-view.js';
import {buildSmall} from './indus-small-view.js';
import {buildLink} from './indus-link-view.js';
import {buildRing} from './indus-ring-view.js';
import {buildBL04} from './indus-bl04-view.js';
import {micro,TL1,booster,boosterGeometry as G,extractorAt} from './indus-injector.js';
import {smallRing,smallLine,smallPort,smallGeometry} from './indus-small.js';
import {big,aux,fork,devices,quads,translation,orientation,world,smallAngle,smallOrigin,smallWorld,orbit} from './indus-route.js';
import {lattice,C,photonAt} from './indus-orbit.js';
import {bl04Path,B} from './indus-bl04.js';
import {overviewRail} from './facility-overview.js';
import {ease} from './indus-time.js';
function longRange(kit,ports){
 const T=kit.THREE,g=new T.Group(),rail=overviewRail(T);
 kit.equipment.add(g);g.name='Indus · coarse scale';
 const blue=0x1765a6,teal=0x008579,copper=0xc07a2a,navy=0x193e5b,red=0xc14546;
 rail(g,'microCathode',TL1.at,-.82,.84,1,1.93,copper,.03,1.08);
 rail(g,'tl1Bend',TL1.at,0,TL1.C,30,.52,navy,0,.39);
 for(const q of TL1.quads)rail(g,'tl1First',TL1.at,q.s-.18,q.s+.18,1,.79,q.sign>0?teal:blue,.04,.73);
 function smallArc(r,bends,id,map){
  const a=s=>map(r.at(s));
  rail(g,id,a,0,r.C,116,.58,navy,-.11,.43);
  for(const {s,L}of bends)rail(g,id,a,s-L/2,s+L/2,12,.9,blue,.08,.7);
 }
 smallArc(booster,G.bends,'boosterLattice',p=>p);
 rail(g,'extract550',extractorAt,-G.exitL,0,9,.62,teal,0,.47);
 smallArc(smallRing,smallGeometry.bends,'smallStore',smallWorld);
 rail(g,'smallMatch',s=>smallWorld(smallLine.at(s)),0,smallLine.C,16,.45,teal,0,.38);
 rail(g,'smallTangent',s=>smallWorld(smallPort.at(s)),.67,smallPort.L,1,.33,copper,0,.32);
 rail(g,'route450',aux.at,fork,aux.C,9,.51,teal,0,.48);
 rail(g,'fodo',big.at,0,big.C,329,.46,teal,-.025,.43);
 for(const q of quads)if(q.path!=='small')rail(g,q.path==='common'?'common450':q.s<42?'wall':q.s<73?'fodo':'finalMatch',big.at,q.s-.32,q.s+.32,1,.87,q.sign>0?red:blue,.035,.68);
 for(const m of devices){
  const r=m.path==='small'?aux:big;
  rail(g,m.path==='small'?'route450':m.s>86?'thick':'achromat',r.at,m.s-m.L/2,m.s+m.L/2,8,1.02,copper,.03,.88);
 }
 rail(g,'ringCoast',orbit,0,C,384,.83,navy,-.134,.57);
 for(const {s,L}of lattice.B)rail(g,'ringBend',orbit,s-L/2,s+L/2,12,1.42,blue,.095,1.09);
 for(const {s,L,sign}of lattice.Q)rail(g,'ringTriplet',orbit,s-L*.67,s+L*.67,1,.96,sign>0?red:0x28649b,.06,.8);
 for(const {s,L}of lattice.RF)rail(g,'ringPair',orbit,s-L/2,s+L/2,1,1.26,copper,.095,.98);
 for(const q of lattice.ID)rail(g,q.apple?'ringApple':'ringPlanar',orbit,q.s-q.L/2,q.s+q.L/2,1,1.4,teal,.003,1.08);
 for(const q of ports){
  const r=s=>world(photonAt(q,s)),[a,b]=q.range;
  if(q.id===4)continue;
  rail(g,'ringLines',r,a,b,1,.3,0xac732f,0,.265);
  rail(g,'ringLines',r,b-.79,b,1,.99,q.undulator?teal:navy,.034,.8);
 }
 const path=t=>photonWorld(bl04Path.at(t));
 rail(g,'bl04Front',path,2.78,bl04Path.C,2,.465,0xba7425,0,.415);
 for(const x of [B.be,B.first,B.exit])rail(g,'bl04Fixed',path,x-.47,x+.47,1,.846,teal,.074,.664);
 rail(g,'bl04Raster',path,B.sample-.53,B.sample+.58,1,1.94,navy,.21,1.62);
 return g;
}
export function buildIndus(kit){
 const T=kit.THREE,labels=[];
 function mark(en,zh,p,id,stages=id){
  const label=kit.label(en,p);labels.push(label);
  Object.assign(label,{zh,chapter:id,kind:'hardware',stages:Array.isArray(stages)?stages:stages.split(' ')});
  return label;
 }
 function mount(name,build,origin=[0,0,0],rot=0,world=p=>p){
  const root=new T.Group();root.name=name;root.position.fromArray(origin);root.rotation.y=-rot;kit.equipment.add(root);
  const view=build(kit,root,(en,zh,p,id,stages)=>mark(en,zh,world(p),id,stages));
  return {root,view};
 }
 const a=mount('Indus · injector',buildInjector),b=mount('Indus · TL2 & TL3',buildLink);
 const c=mount('Indus-1',buildSmall,smallOrigin,smallAngle,smallWorld);
 const d=mount('Indus-2',buildRing,translation,orientation,world);
 const e=mount('Indus-2 · BL04',buildBL04,source,photonAngle,photonWorld);
 const views={injector:a.view,link:b.view,small:c.view,ring:d.view,optics:e.view};
 const shown=new Set(['microCathode','boosterLattice','smallStore','fodo','bump','ringPlanar','bl04Raster','ringCell']);
 mark('Microtron','微加速器',micro.centre,'microCathode','overview');
 mark('Booster','增强器',booster.at(5),'boosterLattice','overview');
 mark('Indus-1','Indus-1 小环',smallWorld(smallRing.centre),'smallStore','overview');
 mark('Indus-2 · 2.5 GeV','Indus-2 · 2.5 GeV',orbit(C*.493),'ringCell','overview');
 mark('BL04 · XRF','BL04 · 荧光成像',photonWorld([B.sample,0,0]),'bl04Raster','overview');
 const sleeves=longRange(kit,views.ring.ports);
 let previous=-1;
 function onDistance(dist){
  const f=ease(dist,32,133);if(f===previous)return;previous=f;sleeves.visible=f>0;
  if(!sleeves.visible)return;
  for(const m of sleeves.children)Object.assign(m.material,{transparent:f<1,depthWrite:f>=1,opacity:f});
 }
 // A short sightline through the shared bores. Cast only against static
 // solids near the focal point, and restore before changing chapters.
 const shells=[],cut=new Set(),ray=new T.Raycaster(),use=new Map();
 const volumes=[a,b,c];
 for(const {root,view} of volumes){
  root.updateWorldMatrix(true,true);
  root.traverse(q=>{
   if(!q.isMesh||q.material.transparent||q.userData.capacity)return;
   for(let v=q;v;v=v.parent)if(v===view.active)return;
   use.set(q.material,1+(use.get(q.material)||0));
   shells.push([q,new T.Box3().setFromObject(q)]);
  });
 }
 function restore(){
  for(const m of cut)Object.assign(m.material,{transparent:false,depthWrite:true,opacity:1});
  cut.clear();
 }
 function openWindow(s,name){
  if(!['injector','link','small'].includes(name)||s.distance>8)return;
  const {position,target,distance}=indusCamera(s.stage,s.local,1.5,s);
  const p=new T.Vector3(...position);
  ray.set(p,new T.Vector3(...target).sub(p).normalize());
  ray.near=.000001;ray.far=distance-.000001;
  const candidates=[];
  for(const [m,box] of shells){
   if(box.distanceToPoint(p)>distance||!ray.ray.intersectsBox(box))continue;
   let v=m;
   while(v&&v.visible)v=v.parent;
   if(!v)candidates.push(m);
  }
  for(const {object:m} of ray.intersectObjects(candidates,false)){
   if(cut.has(m))continue;
   if(use.get(m.material)>1){use.set(m.material,use.get(m.material)-1);m.material=m.material.clone();}
   Object.assign(m.material,{transparent:true,depthWrite:false,opacity:.15});cut.add(m);
  }
 }
 const groupOf={injection:'link',experiment:'optics'};
 const model={state:null,views,onDistance,small:c.root,storage:d.root,bl:e.root,update({stage,local}){
  if(model.state?.stage===stage&&(!local&&stage==='overview'||local===model.state.local))return model.state;
  restore();
  const s=indusState(stage,local),name=groupOf[s.system]||s.system;
  for(const [k,v]of Object.entries(views))v.update(stage,s.f,k===name?s:null);
  if(name==='link'&&(s.i===0||s.i===4))for(const h of views.injector.covers)if(h.userData.chapter==='extract550'||h.userData.chapter==='fastKick')h.visible=false;
  views.ring.cutInjection(s.system==='injection'||stage==='finalMatch');
  views.ring.cutSource(stage==='bl04Fan'||stage==='bl04Front');
  for(const l of labels)l.visible=l.stages.includes(stage)&&(stage!=='overview'||shown.has(l.chapter));
  openWindow(s,name);
  onDistance(s.distance);model.state=s;return s;
 }};
 return model;
}
