import * as L from './vepp2000-layout.js';
import {magnetKit,sourceHardware} from './vepp5-hardware.js';
import {smooth} from './vepp2000-physics.js';
import {align,torus} from './esrf-components.js';
export const colors={electron:0x1374ed,positron:0xf56712,photon:0xf19100,field:0x9a52d4,loss:0x8c97a8};
const steel=0x9db5c8,copper=0xd69555,blue=0x38689b,teal=0x278c95,berry=0xb6556d,navy=0x334f69;
const chapters={gun:'gun',linac:'driver',target:'conversion',secondary:'capture',dr:'damping',transfer:'transfer',bep:'bep-ramp',feed:'bep-extraction',plus:'positron-injection',minus:'electron-injection',ring:'storage',focus:'round-beams'};
export function active(stage){
 if(stage==='overview')return Object.keys(chapters);
 if(stage==='gun'||stage==='driver')return ['gun','linac'];
 if(['conversion','capture','electron-bypass'].includes(stage))return ['linac','target','secondary'];
 if(['dr-injection','damping'].includes(stage))return ['dr','secondary'];
 if(stage==='transfer')return ['transfer','dr'];
 if(stage==='bep-injection')return ['bep','transfer'];
 if(stage==='bep-ramp')return ['bep'];
 if(stage==='bep-extraction')return ['bep','feed','plus'];
 if(stage==='positron-injection')return ['plus','feed','ring','focus'];
 if(stage==='electron-chain')return ['dr','transfer','bep','feed','minus'];
 if(stage==='electron-injection')return ['minus','ring','focus','feed'];
 if(['storage','round-beams','encounters'].includes(stage))return ['ring','focus'];
 return [];
}
export function buildMachine(kit){
 const T=kit.THREE,groups={},inventory={},fields=[],rf=[],up=[],materials=[];
 for(const [name,chapter] of Object.entries(chapters)){
  const g=new T.Group();g.name='VEPP-2000 · '+name;g.userData.chapter=chapter;kit.equipment.add(g);groups[name]=g;
 }
 const tools=magnetKit(kit,groups,{inventory,fields,rf,up});
 const {mark,box,tube,lens,bend,rfCavity,kicker,finish}=tools,target=sourceHardware(kit,groups,tools);
 const masks={};
 for(const [name,path] of Object.entries(L.ROUTES)){
  const g=name==='electron'?'minus':'plus';
  tube('dr',path.drIn);tube('dr',path.drOut);tube(g,path.branch);
  for(const u of [.22,.45,.68])lens('dr',path.drIn,u,'inMatch',.1);
  for(const u of [.21,.42,.66])lens('dr',path.drOut,u,'outMatch',.1);
  for(const u of [.15,.34,.57,.72])lens(g,path.branch,u,'branchLens',.135);
  for(const u of [.49,.81]){const p=path.branch.point(u),d=path.branch.tangent(u);for(const s of [-1,1])box(g,p,d,[0,.105*s,0],[.43,.074,.26],blue,s>0);}
  masks[name]=kicker(g,path.branch,.935,chapters[g],.21);
 }
 for(const [name,ring] of [['dr',L.DR],['bep',L.BEP],['ring',L.COLLIDER]]){
  tube(name,ring,.031,240);
  ring.bends.forEach((b,i)=>{
   bend(name,b,name==='ring'?'bend':name+'Bend');
   if(name==='ring'){
    for(let k=0;k<3;k++)box(name,b.point((k+.5)/3),b.tangent((k+.5)/3),[0,-.275,0],[.23,.035,.34],berry);
    for(let k=0;k<(i%2?3:2);k++)box(name,b.point(.24+.23*k),b.tangent(.24+.23*k),[0,.272,0],[.15,.026,.29],teal,true);
   }
  });
  for(const [i,s] of ring.straights.entries()){
   if(name==='ring'){
    const ip=i===0||i===4;
    for(const u of (ip?[.045,.955]:i%2?[.16,.5,.84]:[.044,.15,.85,.956]))lens(name,s,u,'quad',.118);
    if(i%2){for(const u of [.31,.69])lens(name,s,u,'sext',.085);for(const u of [.04,.96])lens(name,s,u,'skew',.055);}
    if([2,6].includes(i)){for(const u of [.24,.76])lens(name,s,u,'skew',.061);for(const u of [.31,.69])lens(name,s,u,'sext',.075);}
    if(ip)for(const u of [.151,.849]){
     const p=s.point(u);mark('focus',p);
     const a=align(kit,groups.focus,p,s.tangent(u));
     for(let j=0;j<12;j++)torus(kit,a,(j-5.5)*.043,.18,.022,j<6===(u<.5)?teal:steel);
     for(const x of [-.27,.27])torus(kit,a,x,.208,.016,navy);
     kit.box(0,-.266,0,.56,.05,.42,navy,a);
    }
   }else for(const u of [.115,.885])lens(name,s,u,name+'Quad',.135);
  }
 }
 rfCavity('dr',L.DR.straights[2],.5);rfCavity('bep',L.BEP.straights[7],.5);rfCavity('ring',L.COLLIDER.straights[6],.5);
 kicker('dr',L.DR.straights[0],.32,'dr-injection');kicker('dr',L.DR.straights[4],.68,'dr-injection');
 kicker('bep',L.BEP.straights[1],.54,'bep-injection');kicker('bep',L.BEP.straights[3],.53,'bep-extraction');
 for(const i of [2,4,11])kicker('bep',L.BEP.straights[i],.5,'bep-extraction',.26);
 tube('transfer',L.K500,.039,140);tube('feed',L.feed,.032,100);
 for(let i=0;i<12;i++){
  const u=.06+i*.077,p=L.K500.point(u),d=L.K500.tangent(u);
  lens('transfer',L.K500,u,'fodo',.20);
  box('transfer',p,d,[0,-.35,0],[.14,.25,.175],steel);
  box('transfer',p,d,[0,-.481,0],[.4,.04,.32],navy);
  if([1,2,8,9].includes(i))for(const s of [-1,1])box('transfer',L.K500.point(u+.036),L.K500.tangent(u+.036),[0,s*.123,0],[.27,.085,.33],blue,s>0);
 }
 for(const u of [.23,.37,.57,.70])lens('feed',L.feed,u,'feedQuad');
 for(const u of [.14,.46])for(const s of [-1,1])box('feed',L.feed.point(u),L.feed.tangent(u),[0,s*.115,0],[.40,.08,.32],blue,s>0);
 finish();
 for(const [g,root] of Object.entries(groups))root.traverse(m=>{if(m.material)materials.push({g,m:m.material,opacity:m.material.opacity,depth:m.material.depthWrite,transparent:m.material.transparent});});
 let previous;
 function update(stage,f,field=1){
  if(previous!==stage){
   const on=active(stage);previous=stage;
   for(const {g,m,opacity,depth,transparent}of materials){
    const faded=!on.includes(g),cut=stage!=='overview'&&m.type==='MeshStandardMaterial'&&m.metalness===.5;
    m.opacity=opacity*(faded?.075:cut?.52:1);m.transparent=transparent||faded||cut;m.depthWrite=!faded&&!cut&&depth;m.needsUpdate=true;
   }
   up.forEach(m=>m.visible=stage==='overview');
  }
  target.position.y=stage==='electron-bypass'?.31*smooth(f/.17):['electron-chain','electron-injection','storage','round-beams','encounters'].includes(stage)?.31:0;
  for(const {g,ar}of fields){ar.visible=({driver:'linac',capture:'secondary',damping:'dr','bep-ramp':'bep',storage:'ring','electron-bypass':'secondary'})[stage]===g;ar.setDirection(new T.Vector3(field,0,0));ar.position.x=-field*.095;}
 }
 return {groups,inventory,target,update,masks};
}
