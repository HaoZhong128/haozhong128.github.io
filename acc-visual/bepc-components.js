import {sourcePoint} from './bepc-layout.js';
// Readable schematic equipment, with an open beam aperture along local +x.
export const BEPC_COLORS={electron:0x2775df,positron:0xed725b,muon:0x069b80,antimuon:0x8854ca,dipole:0x3d7398,quadrupole:0x9d5962,coil:0xc78d56,rf:0xd3a35c,steel:0xa2b6c6};
export function component(kit,type,parent,position=[0,0,0],tangent=[1,0,0],scale=1){
 const {THREE}=kit,c=BEPC_COLORS,g=new THREE.Group();g.userData.component=type;g.position.set(...position);
 g.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),new THREE.Vector3(...tangent).normalize());g.scale.setScalar(scale);parent.add(g);
 const box=(x,y,z,w,h,d,color)=>kit.box(x,y,z,w,h,d,color,g);
 const ring=(x,r,color,tube=.08)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,tube,8,24),new THREE.MeshStandardMaterial({color,roughness:.35,metalness:.55}));m.rotation.y=Math.PI/2;m.position.x=x;g.add(m);return m;};
 if(type==='dipole'||type==='septum'||type==='kicker'){
  const color=type==='dipole'?c.dipole:type==='septum'?0xb09162:0x866aa7;
  box(0,-.72,0,2.7,.5,1.65,color);box(0,.72,0,2.7,.5,1.65,color);
  box(0,0,-.72,2.7,1.4,.25,color);
  for(const y of [-.44,.44]){box(0,y,0,2.1,.2,1.05,c.coil);box(0,y*.6,0,1.85,.15,.66,0x9ca8b0);}
  if(type==='septum')box(0,0,.35,2.3,.55,.055,0xd0b67e);
 }else if(type==='quadrupole'){
  for(let i=0;i<4;i++){const a=i*Math.PI/2,y=Math.sin(a),z=Math.cos(a);
   box(0,y*.8,z*.8,1.3,y? .46:.62,z?.46:.62,c.quadrupole);
   box(0,y*.51,z*.51,1.05,y?.27:.48,z?.27:.48,c.coil);
   box(0,y*.32,z*.32,.9,.23,.23,0x94a8b6);
  }
  for(const x of [-.74,.74])ring(x,.99,c.quadrupole,.09);
 }else if(type==='srf'){
  // Original BEPCII uses one 499.8 MHz single-cell superconducting cavity per ring.
  const cell=new THREE.Mesh(new THREE.SphereGeometry(.65,24,16,Math.PI,Math.PI),new THREE.MeshStandardMaterial({color:c.rf,metalness:.65,roughness:.3,side:THREE.DoubleSide}));cell.scale.x=.82;g.add(cell);
  ring(0,.66,0xe9c88d,.04);
  for(const x of [-.9,.9]){kit.cylinder(x,0,0,.19,.8,c.steel,g,'x');ring(x*1.3,.28,c.steel);}
  kit.cylinder(0,.9,0,.12,.7,c.steel,g);box(0,1.3,0,.45,.25,.4,c.rf);
 }else if(type==='rf'){
  for(let i=0;i<5;i++){
   const m=new THREE.Mesh(new THREE.SphereGeometry(.67,20,14,Math.PI,Math.PI),new THREE.MeshStandardMaterial({color:c.rf,metalness:.65,roughness:.3,side:THREE.DoubleSide}));m.scale.x=.6;m.position.x=(i-2)*.5;g.add(m);
   ring((i-2)*.5,.68,0xe9c88d,.035);
  }
  for(const x of [-1.4,1.4])ring(x,.3,c.steel);
  kit.cylinder(0,1,0,.13,.8,c.steel,g);box(0,1.5,0,.5,.25,.5,c.rf);
 }else if(type==='bpm'){
  ring(0,.42,0x61a99a,.12);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;box(0,Math.sin(a)*.58,Math.cos(a)*.58,.25,.17,.17,0x376d69);}
 }else if(type==='flange'){ring(0,.36,c.steel,.07);ring(.15,.36,c.steel,.07);}
 if(!['bpm','flange'].includes(type)){box(0,-1.1,0,2.2,.15,1.5,0xc5d0da);box(0,-1.5,0,.35,.7,.5,0xb4c2ce);}
 return g;
}

export function buildSourceHardware(kit,parent){
 const {THREE}=kit,steel=0x8da7bc,g=new THREE.Group();parent.add(g);g.position.set(...sourcePoint(-103));g.rotation.y=Math.PI/2;
 // A cut-open gun body exposes the cathode and extraction electrodes.
 const shell=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,3.2,32,1,true,1.6,Math.PI*2-2),new THREE.MeshStandardMaterial({color:steel,metalness:.5,roughness:.3,side:THREE.DoubleSide}));shell.rotation.z=Math.PI/2;g.add(shell);
 kit.cylinder(-1,0,0,.68,.18,0xd18d4c,g,'x');
 for(const x of [.1,.7,1.3]){const m=new THREE.Mesh(new THREE.TorusGeometry(.72,.07,8,24),new THREE.MeshStandardMaterial({color:0xb9c8d3}));m.rotation.y=Math.PI/2;m.position.x=x;g.add(m);}
 kit.box(0,-1.8,sourcePoint(-103)[2],2.4,.4,4,0xbdcad6,parent);
 for(const x of [-98,-94])component(kit,'rf',parent,sourcePoint(x),[0,0,-1],.65);
 const target=new THREE.Group();parent.add(target);target.name='conversion-target';kit.box(0,0,sourcePoint(-91)[2],2.2,2.6,.35,0xd59a60,target);
 const capture=new THREE.Group();parent.add(capture);
 for(let i=0;i<6;i++){const x=-88.8+i*1.5,m=new THREE.Mesh(new THREE.TorusGeometry(1.05-i*.075,.17,10,32),new THREE.MeshStandardMaterial({color:0xbc7664,metalness:.45,roughness:.35}));m.position.set(...sourcePoint(x));capture.add(m);}
 // 56 S-band structures; longitudinal station spacing is illustrative.
 for(let i=0;i<56;i++){
  const d=i<10?5+i*4.1:65+(i-10)*2.96,z=314-d;
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,3.05,24,1,true,Math.PI,Math.PI),new THREE.MeshStandardMaterial({color:0xcfa169,metalness:.5,roughness:.35,side:THREE.DoubleSide}));tube.rotation.x=Math.PI/2;tube.position.z=z;parent.add(tube);
  for(const dz of [-1.25,0,1.25]){const m=new THREE.Mesh(new THREE.TorusGeometry(.3,.035,5,16),new THREE.MeshStandardMaterial({color:0xe6c395,metalness:.5,roughness:.35}));m.position.set(0,0,z+dz);parent.add(m);}
  if(i%4===0)kit.box(0,-.8,z,1.1,.18,3.1,0xbdcad6,parent);
 }
 // A thin centerline provides beam continuity; open hardware preserves visibility.
 kit.line([sourcePoint(-105),sourcePoint(-52)],0x9aafbf,parent,.3);
 return {gun:g,target,capture};
}
