import * as L from './vepp4m-layout.js';
import * as I from './vepp5-layout.js';
import {magnetKit,sourceHardware,colors} from './vepp5-hardware.js';
import {align,torus} from './esrf-components.js';
import {smooth} from './vepp4m-physics.js';
const blue=0x346799,copper=0xcf8954,navy=0x265272,steel=0xa9bbc8,teal=0x18899e;
const chapters={gun:'gun',linac:'bypass',secondary:'capture',target:'conversion',dr:'damping',tunnel:'k500',inj:'v3-injection',v3:'v3-ramp',pulse:'pulse-line',right:'e-injection',left:'p-injection'};
const active={gun:['gun','linac'],bypass:['linac','target','secondary','gun'],damping:['dr','secondary'],
 k500:['dr','tunnel','inj'],'v3-injection':['tunnel','inj','v3'],'v3-ramp':['v3','inj'],'pulse-line':['v3','pulse','left','right'],
 'e-injection':['pulse','right'],conversion:['gun','linac','target','secondary'],capture:['target','secondary','dr'],
 'p-transfer':['dr','tunnel','v3','inj','pulse','left'],'p-injection':['pulse','left']};
export function buildInjector(kit){
 const T=kit.THREE,groups={},parent=new T.Group(),guides=[],mats=[],pulses=[];
 parent.position.fromArray(L.project([0,0,0]));parent.rotation.y=-Math.PI/2;kit.equipment.add(parent);
 for(const [g,id]of Object.entries(chapters)){
  const obj=groups[g]=new T.Group();obj.name='BINP / '+g;obj.userData.chapter=id;
  (['gun','linac','target','secondary','dr'].includes(g)?parent:kit.equipment).add(obj);
 }
 const t=magnetKit(kit,groups),{mark,box,tube,bend,lens,kicker,rfCavity}=t;
 const target=sourceHardware(kit,groups,t,'bypass');
 for(const route of Object.values(I.injector))for(const path of [route.drIn,route.drOut]){
  tube('dr',path);for(const x of [.22,.45,.68])lens('dr',path,x,'matching',.115);
 }
 tube('dr',I.DR,.031,240);
 for(const b of I.DR.bends)bend('dr',b,'drBends');
 for(const a of I.DR.straights)for(const u of [.115,.885])lens('dr',a,u,'drQ',.135);
 rfCavity('dr',I.DR.straights[2],.5);
 for(const [i,u]of [[4,.68],[0,.32]])kicker('dr',I.DR.straights[i],u,'damping');
 function marker(group,path,u,key){
  const pos=path.point(u),g=align(kit,groups[group],pos,path.tangent(u));
  mark(key,pos);for(const x of [-.072,.072])torus(kit,g,x,.069,.014,teal);
  for(let i=0;i<4;i++){
   const a=Math.PI*i/2;kit.box(0,.067*Math.cos(a),.067*Math.sin(a),.13,.027,.027,steel,g);
  }
 }
 function beamLine(name,path,count,spacing){
  tube(name,path,.044,Math.max(104,Math.ceil(path.length*4)));
  for(let i=0;i<count;i++){
   const u=(i+.45)/count,p=path.point(u),d=path.tangent(u);
   lens(name,path,u,'transportQ',spacing);
   box(name,p,d,[0,-.34,0],[.13,.25,.18],steel);box(name,p,d,[0,-.476,0],[.36,.055,.29],navy);
   if(i%4===0)marker(name,path,(i+.83)/count,'lineMonitor');
  }
 }
 const K=L.k500,B=L.V3;
 beamLine('tunnel',L.exitLink,3,.24);beamLine('tunnel',K,26,.29);
 for(const u of [.02,.165,.22,.763,.875,.932])for(const a of [-1,1]){
  const p=K.point(u),d=K.tangent(u);
  box('tunnel',p,d,[0,.167*a,0],[.97,.14,.55],blue,a>0);
  box('tunnel',p,d,[0,.27*a,0],[.86,.066,.43],copper,a>0);
 }
 // Depth references are isolated civil sections, never additional beam paths.
 for(const u of [.26,.37,.48,.59,.70]){
  const p=K.point(u);box('tunnel',p,L.up,[0,-1.03,0],[11.68,.125,3],steel);
  for(const a of [-1,1])box('tunnel',p,L.up,[0,-.59,1.45*a],[11.68,.76,.10],0xc2d0db);
 }
 tube('v3',B,.059,345);
 for(const arc of B.bends){
  for(let i=0;i<8;i++){
   const part={point:t=>arc.point((i+.06+.88*t)/8),tangent:t=>arc.tangent((i+.06+.88*t)/8),length:arc.length*.88/8,angle:arc.angle/8};
   mark('v3Periods',part.point(.5));
   for(const a of [0,.5]){
    const b={point:t=>part.point(a+t*.446),tangent:t=>part.tangent(a+t*.446),length:part.length*.446,angle:part.angle*.446};
    bend('v3',b,'v3Bends');const p=part.point(a+.29),d=part.tangent(a+.29);
    for(const sign of [-1,1])box('v3',p,d,[0,sign*.275,0],[.54,.052,.25],a?teal:0x9b5477,sign>0);
   }
  }
 }
 for(const s of B.straights){
  for(const u of [.027,.073,.305,.355,.645,.695,.929,.975])lens('v3',s,u,'v3Quad',.26);
 }
 for(const [u,n]of [[.775,3],[.132,5]]){
  const l=B.straights[0];rfCavity('v3',l,u,n,.146);mark('v3RF',l.point(u));
 }
 function pulser(g,path,u,len,id,orientation){
  const where=path.point(u);kicker(g,path,u,id,len);
  const a=kit.arrow(where,orientation,.23,colors.field,groups[g]);a.position.fromArray(L.sub(where,L.mul(orientation,.26)));
  pulses.push({id,a});
 }
 pulser('inj',B.straights[0],.216,.77,'v3-injection',[1,0,0]);pulser('pulse',B.straights[0],.878,.42,'pulse-line',[-1,0,0]);
 beamLine('pulse',L.pulse,12,.23);
 for(const u of [.026,.089,.215,.34,.47,.585,.754,.929])marker('pulse',L.pulse,u,'pulseBPM');
 for(const u of [.31,.57,.67,.87]){
  for(const sign of [-1,1])box('pulse',L.pulse.point(u),L.pulse.tangent(u),[0,sign*.19,0],[1.18,.15,.57],blue,sign>0);
 }
 for(const [name,route]of Object.entries(L.branches)){
  const sign=name==='electron'?1:-1,g=sign===1?'right':'left';
  tube(g,route,.043,108);marker(g,route,.568,'pulseBPM');
  for(const u of [.135,.37,.64])lens(g,route,u,'branchQ',.225);
  for(let j=0;j<10;j++){
   const u=(j+.5)*.05;
   for(const a of [-1,1])box(g,route.point(u),route.tangent(u),[0,a*.175,0],[.677,.115,.417],blue,a>0);
  }
  for(const z of [-1,1])box(g,route.point(.781),route.tangent(.781),[0,0,.097*z],[1.9,.129,.03],copper);
  pulser(g,route,1,.76,chapters[g],[0,0,-1]);mark('mainKicker',route.point(1));
 }
 t.finish();
 for(const [g,root]of Object.entries(groups))root.traverse(m=>{if(m.material)mats.push({g,m:m.material,opacity:m.material.opacity,depth:m.material.depthWrite,trans:m.material.transparent});});
 for(const [g,path,w,c]of [['linac',L.driver,.39,teal],['secondary',L.secondary,.39,teal],['dr',L.DR,.37,teal],['tunnel',L.exitLink,.32,teal],['tunnel',K,.32,teal],['v3',B,.36,blue],['pulse',L.pulse,.32,blue],['right',L.branches.electron,.3,blue],['left',L.branches.positron,.3,0xce7f50]]){
  const m=kit.pipe(L.sample(path.point,116),w,c,kit.equipment);Object.assign(m.material,{transparent:true,opacity:.48,depthWrite:false});m.userData.chapter=chapters[g];m.userData.section=g;guides.push(m);
 }
 let prior;
 function update(s){
  const {stage,progress:f}=s;
  if(stage!==prior){
   prior=stage;const enabled=active[stage]||[],over=stage==='overview';
   for(const {g,m,opacity,depth,trans}of mats){
    const faint=!over&&!enabled.includes(g),cut=!over&&!faint&&m.metalness===.5;
    m.opacity=opacity*(faint?.077:cut?.49:1);m.transparent=faint||trans||cut;m.depthWrite=!faint&&!cut&&depth;m.needsUpdate=true;
   }
   for(const m of t.up)m.visible=over;
   for(const m of guides)m.visible=over||(stage==='p-transfer'&&enabled.includes(m.userData.section));
   parent.visible=over||enabled.some(g=>['linac','dr','gun'].includes(g));
  }
  target.position.y=s.targetHeight;
  for(const {g,ar}of t.fields){
   const key=stage==='bypass'&&f<.48?'linac':stage==='bypass'||stage==='capture'?'secondary':stage==='damping'?'dr':stage==='v3-ramp'?'v3':'';
   const field=stage==='capture'?1:-1;
   ar.visible=g===key;ar.position.x=-field*.095;ar.setDirection(new T.Vector3(field,0,0));
  }
  for(const {id,a}of pulses){
   a.visible=stage===id&&s.kick>.01;if(a.visible)a.setLength(.28*s.kick,.069*s.kick,.055*s.kick);
  }
 }
 return {target,inventory:t.inventory,groups,guides,update};
}
