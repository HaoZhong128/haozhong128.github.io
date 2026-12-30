import {dipoleState,dipoleWorld} from './principle-dipole.js';
import {updatePrincipleTrail} from './principle-trail-cache.js';
const gray=0x8da8bf,copper=0xb57d58,gold=0xb87816,teal=0x008e96;
// A solid curved band, using equal x/z scale. Radial offsets are perpendicular
// to the exact reference orbit; the open upper half leaves the midplane visible.
function bandGeometry(T,r,inner,outer,y0,y1){
 const vertices=[],indices=[],N=64;
 for(let i=0;i<=N;i++){
  const p=dipoleState(r,i/N*24),w=dipoleWorld(p),nx=-p.ty,nz=p.tx;
  for(const y of [y0,y1])for(const d of [inner,outer])vertices.push(w[0]+d*nx,y,w[2]+d*nz);
 }
 const quad=(a,b,c,d)=>indices.push(a,b,c,a,c,d);
 for(let i=0;i<N;i++){const a=4*i,b=a+4;quad(a,b,b+1,a+1);quad(a+2,a+3,b+3,b+2);quad(a,a+2,b+2,b);quad(a+1,b+1,b+3,a+3);}
 quad(0,1,3,2);const z=4*N;quad(z,z+2,z+3,z+1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
export function buildDipole(kit){
 const {THREE:T}=kit,shell=new T.Group();shell.name='dipole-sector';kit.equipment.add(shell);
 const specs=[[-.65,.65,-.85,-.62,gray,'base'],[-.5,.5,-.48,-.32,copper,'lower-pole'],[-.68,-.5,-.82,.82,gray,'return-yoke'],[-.65,-.24,.62,.85,gray,'upper-cutaway'],[-.5,-.25,.32,.48,copper,'upper-pole'],[-.67,-.52,.5,.61,gold,'coil']];
 const bands=specs.map(s=>{const m=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:s[4],roughness:.4,metalness:.45,side:T.DoubleSide}));m.name='dipole-'+s[5];shell.add(m);return m;});
 const feet=[.18,.5,.82].map(()=>kit.cylinder(0,-.98,0,.13,.28,gray));
 const ports=[0,1].map(()=>{const g=new T.Group(),hoop=new T.Mesh(new T.TorusGeometry(.24,.035,8,32),new T.MeshStandardMaterial({color:gray}));hoop.rotation.y=Math.PI/2;g.add(hoop);kit.equipment.add(g);return g;});
 const fields=kit.layer('magnetic-field','磁场 B'),velocities=kit.layer('velocity','速度 v'),forces=kit.layer('force','电子洛伦兹力');
 const arrows=[.2,.5,.8].map(()=>kit.arrow([0,.24,0],[0,-1,0],.4,gold,fields));
 const velocity=kit.arrow([0,0,0],[1,0,0],.75,0x527fa8,velocities),force=kit.arrow([0,0,0],[0,0,1],.65,teal,forces);
 const probe=kit.particles(1,.1);probe.name='dipole-electron';
 const trail=kit.line([[0,0,0],[0,0,0]],teal,kit.layer('trails','轨迹'));trail.userData.trail=true;
 const fieldLabel=kit.label('B ↓',[0,1.3,0],fields),vLabel=kit.label('v',[0,0,0],velocities),fLabel=kit.label('F = −e(v × B)',[0,0,0],forces);
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 let previous;
 return {camera:{position:[0,11,12],target:[-.2,0,1.2]},caption:'扇形磁铁沿精确圆弧弯曲，上半磁极剖开以显示电子。x 与 y 使用相同的固定比例：3 单位/m；磁极间隙为示意。改动参数相当于比较不同设计的磁铁。',update(r,time,o={}){
  if(previous!==r){bands.forEach((m,i)=>{m.geometry.dispose();m.geometry=bandGeometry(T,r,...specs[i].slice(0,4));});
   feet.forEach((foot,i)=>{const w=dipoleWorld(dipoleState(r,[.18,.5,.82][i]*24));foot.position.set(w[0],-.98,w[2]);});
   ports.forEach((port,i)=>{const p=dipoleState(r,i*24),w=dipoleWorld(p),sign=i?1:-1;port.position.set(w[0]+sign*.3*p.tx,0,w[2]+sign*.3*p.ty);port.rotation.y=-p.angle;});
   arrows.forEach((a,i)=>{const w=dipoleWorld(dipoleState(r,[.2,.5,.8][i]*24));a.position.set(w[0],.24,w[2]);a.setLength(.25+r.params.field*.17,.12,.08);});
   const mid=dipoleWorld(dipoleState(r,12));fieldLabel.position.set(mid[0],1.15,mid[2]);previous=r;
  }
  updatePrincipleTrail(kit,trail,r,()=>r.path.map(dipoleWorld),o);
  const p=dipoleState(r,time),w=dipoleWorld(p);kit.setParticles(probe,[w]);
  velocity.position.fromArray(w);velocity.setDirection(new T.Vector3(p.tx,0,p.ty));
  force.position.fromArray(w);force.setDirection(new T.Vector3(-p.ty,0,p.tx));force.setLength(.35+.3*r.params.field,.17,.1);
  vLabel.position.set(w[0]+p.tx*.9,1.5,w[2]+p.ty*.9);fLabel.position.set(w[0]-.55*p.ty,-1.1,w[2]+.55*p.tx);
  info.text=`s = ${p.s.toFixed(3)} m · B = ${r.params.field.toFixed(2)} T · θ = ${(p.angle*180/Math.PI).toFixed(1)}° · K = ${r.params.energy.toFixed(2)} GeV`;
 }};
}
