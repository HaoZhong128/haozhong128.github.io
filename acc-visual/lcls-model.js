import {buildCu} from './lcls-cu-view.js';
import {buildLines} from './lcls-radiator-view.js';
import {buildDump} from './lcls-dump-view.js';
import {buildCXI} from './lcls-cxi-view.js';
import {buildTMO} from './lcls-tmo-view.js';
import {lclsState,photonAxes} from './lcls-layout.js';
import {cu,hxr,sxr,split,photonLine,undulators} from './lcls-orbit.js';
import {cxiPort} from './lcls-cxi.js';
import {tmoPort} from './lcls-tmo.js';
import {overviewRail} from './facility-overview.js';
import {ease,clamp} from './lcls-time.js';
import {tools} from './facility-hardware.js';

// A continuous low-magnification drawing. It spreads tracks in plan only.
// All beams use their unscaled survey and camera transforms.
function buildOverview(kit,mark){
 const T=kit.THREE,rail=overviewRail(T),g=new T.Group();kit.equipment.add(g);
 const {group,box,rod}=tools(kit,g);
 const axis=cu.at(split)[2],brass=0xc97b3a,blue=0x1765a8,teal=0x008977,slate=0x354f6a,steel=0x87a6bc,gold=0xe69726;
 const common=s=>{let [x,y,z]=cu.at(s);return [x,y,(z-axis)*(s<20?6:94)+axis];};
 const tracks={};
 for(const [id,x,z,c] of [['cu-uv',0,46,slate],['cu-l1',46,109,brass],['cu-l2',109,397,brass],['cu-bc2-in',397,424,blue],['cu-l3',424,626,brass],['cu-coast',626,split,steel]]){
  rail(g,id,common,x,z,Math.ceil((z-x)/(x<46||x===397?.8:12)),34,c,-8,23);
  if(x===46||x===109||x===424||x===626)for(let s=x+6;s<z;s+=14){
   const b=group('RF section',id,common(s));box(b,0,4,0,3,27,35,slate);
  }
 }
 const gun=group('Copper gun','cu-uv',common(0));rod(gun,0,0,0,26,28,brass,'y');rod(gun,0,14,0,17,9,slate,'y');
 for(const [path,id,prefix,c,port,end] of [[hxr,'cxi','h',blue,cxiPort,380],[sxr,'tmo','s',teal,tmoPort,105.8]]){
  const ph=photonLine(path),b=path.branch,f=ph.origin;
  const line=s=>{
   const [x,y,z]=path.at(s);
   return [x,y*90,axis+(z-axis)*108];
  };
  const photon=x=>{
   const [a,y,z]=photonAxes[id].at(port(x));return [a,90*y,axis+(z-axis)*108];
  };
  tracks[id]={line,photon};
  const route=prefix==='h'?'h-pass':'s-kick';
  rail(g,route,line,split,f,262,12,c,-3,9);
  for(const d of undulators[b]){
   const m=group(d.name,prefix+'-poles',line(d.s));
   box(m,0,0,0,d.L*.96,29,36,c);box(m,0,16,0,d.L*.93,5,21,0xb6cfdf);
  }
  rail(g,prefix+'d-bend',line,f,path.C,30,12,slate,-3,10);
  const stop=group('Beam dump',prefix+'d-absorb',line(path.C));rod(stop,0,0,0,17,25,slate);
  rail(g,id==='cxi'?'cxiFee':'tmoMonitor',photon,0,end,120,10,gold,0,8);
  const hall=group(id+' hall',id==='cxi'?'cxiInject':'tmoJet',photon(end));
  box(hall,0,-13,0,90,12,80,slate);
  for(const j of [-1,1])box(hall,0,11,j*30,77,37,12,c);
  rod(hall,0,7,0,20,28,steel);rod(hall,0,24,0,11,9,gold);
 }
 const labels=[
  ['Cu · 253 nm','铜阴极 · 253 nm',common(0),'cu-uv'],
  ['BC2 · 5 GeV','BC2 · 5 GeV',common(410),'cu-bc2-in'],
  ['L3 · 8 GeV','L3 · 8 GeV',common(685),'cu-l3'],
  ['120 Hz','120 Hz',common(split),'h-pass'],
  ['HXR · 32','硬线 · 32 段',tracks.cxi.line(1568),'h-poles'],
  ['SXR · 30','软线 · 30 段',tracks.tmo.line(1568),'s-poles'],
  ['CXI','CXI',tracks.cxi.photon(380),'cxiInject'],
  ['TMO','TMO',tracks.tmo.photon(105.8),'tmoJet']
 ];
 for(const args of labels)mark(...args,['overview','nextPulse']);
 return g;
}
export function buildLCLS(kit){
 const T=kit.THREE,labels=[],mounts={};
 function mark(en,zh,p,id,stages=id){
  const tag=kit.label(en,p);labels.push(tag);Object.assign(tag,{zh,kind:'hardware',chapter:id,stages:Array.isArray(stages)?stages:stages.split(' ')});return tag;
 }
 function mount(key,build){
  const root=new T.Group(),coord=photonAxes[key];
  root.name='LCLS · '+key;kit.equipment.add(root);mounts[key]=root;
  if(coord){
   const vec=a=>new T.Vector3(...a);
   root.position.fromArray(coord.p);root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vec(coord.t),vec(coord.up),vec(coord.lateral)));
  }
  return build(kit,root,(en,zh,p,id,stages)=>mark(en,zh,coord?coord.at(p):p,id,stages));
 }
 const views={cu:mount('cu',buildCu),lines:mount('lines',buildLines),dump:mount('dump',buildDump),cxi:mount('cxi',buildCXI),tmo:mount('tmo',buildTMO)};
 const outer=buildOverview(kit,mark),names={hu:'lines',ht:'lines',su:'lines',st:'lines',hd:'dump',sd:'dump'};
 let last=-1;
 function onDistance(d){
  const a=ease(d,145,790);
  if(a!==last){
   last=a;outer.visible=a>0;
   if(a>0)outer.traverse(m=>{if(m.material)Object.assign(m.material,{transparent:a<1,depthWrite:a>=1,opacity:a});});
  }
  if(!model.state)return;
  const s=model.state,name=names[s.system]||s.system;
  const x=photonAxes[name]?.at(s.focus)[0]??s.focus[0];
  const reach=Math.max(5,d*1.95);
  for(const [id,min,max]of [['cu',-5,1041],['lines',1040,1702],['dump',1699,1752],['cxi',1750,2074],['tmo',1750,1804]]){
   mounts[id].visible=a<1&&(d>100||name===id||x>min-reach&&x<max+reach);
  }
  if(s.system==='overview'||s.system==='switch')for(const l of labels)if(l.stages.includes('overview'))l.visible=a>.45;
 }
 const model={state:null,views,mounts,outer,onDistance,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||local===model.state.local))return model.state;
  const s=lclsState(stage,local),name=names[s.system]||s.system;
  for(const [k,v]of Object.entries(views))v.update(stage,s.f,k===name?s:null);
  for(const l of labels)l.visible=l.stages.includes(stage);
  model.state=s;onDistance(s.distance);return s;
 }};
 return model;
}
