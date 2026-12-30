import * as THREE from 'three';
import {storage,ringPoint,ringDirection} from './layout.js';
import {HEPS_SOURCES,HEPS_RF,hepsCellAngle} from './heps-config.js';
const V=(...p)=>new THREE.Vector3(...p),C={steel:0x648b98,dark:0x294957,copper:0xc49b6c,mint:0x8ad8cc,violet:0xb2a1da};
export function buildFacilityInserts(view){
 const group=new THREE.Group();group.name='heps-installed-devices';view.equipment.add(group);
 const ids=[],rfs=[];
 const place=(cell,offset=0)=>{const a=hepsCellAngle(cell),p=ringPoint(storage,a),d=ringDirection(a),g=new THREE.Group();g.position.set(p[0]+d[0]*offset,4.8,p[1]+d[2]*offset);g.rotation.y=-Math.atan2(d[2],d[0]);group.add(g);return g;};
 for(const source of HEPS_SOURCES)source.types.forEach((type,i)=>{
  const g=place(source.cell,-1.35-(source.types.length-1-i)*2.7);g.name=`${source.id}-${type}-${i+1}`;g.userData={device:'storage',source:source.id,type};
  const inside=new THREE.Group();g.add(inside);
  const upperBank=new THREE.Group(),lowerBank=new THREE.Group();inside.add(upperBank,lowerBank);
  view.box(0,-.68,0,2.55,.2,.92,C.dark,g);view.box(0,-1.35,0,.7,1.15,.65,C.steel,g);
  for(let j=0;j<10;j++)for(const sign of [-1,1])view.box(-1.1+j*2.2/9,sign*.32,0,.18,.24,.72,j%2===(sign>0?0:1)?0x89bfc8:0xbe907c,sign>0?upperBank:lowerBank);
  const shell=view.box(0,.02,0,2.5,.92,1.05,({IAW:0xa67b50,MANGO:0x9b6549,'APPLE-Knot':0x7468aa,CPMU:0x41799a,IAU:0x4b8b82})[type]??C.steel,g);
  const opening=new THREE.Group();g.add(opening);for(const z of [-.58,.58])view.box(0,.65,z,2.65,.18,.18,C.steel,opening);
  const pipe=view.cylinder(0,0,0,.09,2.7,0x92b8b8,g,'x');pipe.material=view.material(0x92b8b8,.45,.5,{transparent:true,opacity:.24,depthWrite:false});
  const setDetail=on=>{
   inside.visible=on;opening.visible=on;shell.visible=!on;pipe.visible=!on;
   // Remove the front and central upper section, retaining the rear magnetic poles.
   upperBank.scale.z=on?.28:1;upperBank.position.z=on?-.26:0;
   opening.children.forEach(m=>{m.visible=!on||m.position.z<0;});
  };setDetail(false);
  ids.push({source:source.id,cell:source.cell,type,index:i,group:g,inside,shell,upperBank,lowerBank,pipe,setDetail});
 });
 const profile=[[.16,-.8],[.25,-.59],[.68,-.4],[.84,0],[.68,.4],[.25,.59],[.16,.8]].map(p=>new THREE.Vector2(...p));
 for(const [i,config] of HEPS_RF.entries()){
  const g=place(config.cell,config.offset);g.name=`storage-rf-${i+1}`;g.userData={device:'storage',frequencyMHz:config.mhz,rfRole:config.role,cell:config.cell};
  const inside=new THREE.Group();g.add(inside);
  const cavity=view.mesh(new THREE.LatheGeometry(profile,28,Math.PI/2,Math.PI),view.material(C.copper,.6,.35,{side:THREE.DoubleSide}),inside);cavity.rotation.z=-Math.PI/2;
  for(const x of [-.92,.92]){view.cylinder(x,0,0,.18,.3,C.steel,g,'x');const rim=view.mesh(new THREE.TorusGeometry(.25,.035,6,24),view.material(0xdec89a),g);rim.rotation.y=Math.PI/2;rim.position.x=x;}
  view.box(0,-1.35,0,1.7,.3,1.35,C.dark,g);view.box(0,-.85,0,.6,.7,.65,C.steel,g);
  const shell=view.cylinder(0,0,0,.92,1.8,config.role==='harmonic'?0x8b80a7:C.steel,g,'x');
  const pipe=view.cylinder(0,0,0,.13,1.85,0x92b8b8,g,'x');pipe.material=view.material(0x92b8b8,.45,.5,{transparent:true,opacity:.18,depthWrite:false});
  view.cylinder(0,1.05,-.25,.16,.65,C.steel,g);view.cylinder(0,1.4,-.25,.3,.12,C.copper,g);
  const setDetail=on=>{inside.visible=on;shell.visible=!on;};setDetail(false);
  rfs.push({...config,group:g,cavity,inside,shell,setDetail});
 }
 return {group,ids,rfs,setDetails(id=null,rf=false,type=null){ids.forEach(x=>x.setDetail(x.source===id&&(!type||x.type===type)));rfs.forEach(x=>x.setDetail(rf));}};
}
