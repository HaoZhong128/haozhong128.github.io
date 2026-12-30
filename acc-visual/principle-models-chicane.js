import {chicanePath,chicaneSnapshot,CHICANE} from './principle-chicane.js';
const cyan=0x008e96,pale=0x9cafc3,copper=0xb37c60;
const X=x=>(x-1.35)*4,Y=y=>y*8;
const positions=[CHICANE.start,0,1,1.7,2.7,CHICANE.end];
function setLine(line,points){const a=line.geometry.attributes.position;points.forEach((p,i)=>a.setXYZ(i,...p));a.needsUpdate=true;line.geometry.computeBoundingSphere();}
export function buildChicane(kit){
 const shells=new kit.THREE.Group();kit.equipment.add(shells);shells.name='chicane-magnets';
 const magnets=[0,1,1.7,2.7].map((x,i)=>{const group=new kit.THREE.Group();group.position.x=X(x);shells.add(group);group.name=`chicane-dipole-${i+1}`;
  kit.box(0,0,-.5,.42,.9,.3,pale,group);kit.box(0,0,.5,.42,.9,.3,pale,group,{transparent:true,opacity:.16,depthWrite:false});
  for(const y of [-.58,.58])kit.box(0,y,0,.5,.25,1.2,copper,group);return group;});
 kit.label('四块弯铁 · +θ / −θ / −θ / +θ',[0,2.8,0],kit.equipment);
 const trails=kit.layer('trails','不同动量轨道'),reference=kit.layer('reference','参考路径'),arrivals=kit.layer('arrivals','到达时间分布'),scan=kit.layer('scan','观察面与轨道采样');
 const paths=[-.02,0,.02].map(delta=>({delta,line:kit.line(positions.map(x=>[X(x),0,0]),cyan,delta===0?reference:trails,delta===0?.95:.4)}));
 paths.forEach(p=>{p.line.name=`chicane-path-${p.delta}`;if(p.delta!==0)p.line.userData.trail=true;});
 const probes=kit.particles(3,.08,cyan,scan),plane=kit.line([[0,0,0],[0,0,0]],cyan,scan,.55);
 const dots=kit.particles(85,.06,cyan,arrivals);dots.name='chicane-arrivals';
 const head=kit.particles(1,.12,cyan,arrivals),tail=kit.box(0,0,0,.2,.2,.2,cyan,arrivals);head.name='chicane-original-head';tail.name='chicane-original-tail';
 const rails=[0,1].map(()=>{const group=new kit.THREE.Group();kit.equipment.add(group);kit.line([[-6.6,0,0],[6.6,0,0]],pale,group,.55);for(const z of [-5,0,5])kit.line([[z*1.2,-.12,0],[z*1.2,.12,0]],pale,group,.55);return group;});
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 let previous=null,columnPrevious=null;const matrix=new kit.THREE.Matrix4();
 return {camera:{position:[1,7,18],target:[0,-.5,0]},caption:'上方扫描观察面：三条轨道取 δ=−2%、0、+2%，能差轨道间距固定放大 8 倍。下方到达时间条的刻度为 −5 / 0 / +5 mm，左早右晚。圆点、方块分别追踪入口 −σζ、+σζ 的代表电子（δu=0），点大小表示采样权重。A/B 分列上、下两行，外壳收起以看清各自路径。',update(r,time,options={}){
  const s=chicaneSnapshot(r,time),row=options.compare?(r===options.compare?-3.2:-2.15):-2.7,z=options.compare?(r===options.compare?.18:-.18):0;
  if(previous!==r||columnPrevious!==z){
   magnets.forEach((m,i)=>m.position.y=Y(chicanePath(r,[0,1,1.7,2.7][i]).y));
   paths.forEach(p=>setLine(p.line,positions.map(x=>{const ref=chicanePath(r,x),other=chicanePath(r,x,p.delta);return[X(x),Y(ref.y+8*(other.y-ref.y)),z];})));
   previous=r;columnPrevious=z;
  }
  shells.visible=!options.compare;rails[0].position.y=options.compare?-2.15:-2.7;rails[1].position.y=-3.2;rails[1].visible=!!options.compare;paths.filter(p=>p.delta!==0).forEach(p=>p.line.visible=options.trails!==false);
  const ref=chicanePath(r,s.x),points=paths.map(p=>{const other=chicanePath(r,s.x,p.delta);return[X(s.x),Y(ref.y+8*(other.y-ref.y)),z];});kit.setParticles(probes,points);setLine(plane,[[X(s.x),Y(ref.y)-.6,z],[X(s.x),Y(ref.y)+.6,z]]);
  s.particles.forEach((p,i)=>{const size=.3+.7*Math.sqrt(p.weight/r.particles[42].weight);matrix.makeScale(size,size,size);matrix.setPosition(p.z*1200,row+(p.row-2)*.07,z);dots.setMatrixAt(i,matrix);});dots.instanceMatrix.needsUpdate=true;
  kit.setParticles(head,[[s.headZ*1200,row,.25+z]]);tail.position.set(s.tailZ*1200,row,.25+z);
  info.text=`观察面 x=${s.x.toFixed(2)} m · σζ=${(s.sigma*1000).toFixed(3)} mm · R₅₆(x)=${(s.r56*1000).toFixed(2)} mm\n${s.description}`;
 }};
}
