import * as THREE from './vendor/three.module.js';

const vector=p=>p?.isVector3?p.clone():new THREE.Vector3(...p);
export function createPrincipleKit(){
 const root=new THREE.Group(),equipment=new THREE.Group(),beam=new THREE.Group(),labels=[];
 root.add(equipment,beam);equipment.name='equipment';beam.name='beam';
 const layers=[{id:'equipment',label:'元件外壳',group:equipment,defaultVisible:true}];
 // Visibility belongs to this parent; updates may still hide physical children
 // at field nodes, before emission, or when an orbit leaves a component.
 function layer(id,label,parent=beam,defaultVisible=true){
  const existing=layers.find(item=>item.id===id);if(existing)return existing.group;
  const group=new THREE.Group();group.name=id;group.visible=defaultVisible;parent.add(group);
  layers.push({id,label,group,defaultVisible});return group;
 }
 const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.38,metalness:.48,...extra});
 function box(x,y,z,w,h,d,color,parent=equipment,extra={}){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color,extra));m.position.set(x,y,z);parent.add(m);return m;}
 function cylinder(x,y,z,r,length,color,parent=equipment,axis='y',extra={}){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,32),material(color,extra));if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;m.position.set(x,y,z);parent.add(m);return m;}
 function pipe(points,r=.13,color=0x8da8bf,parent=equipment){const curve=new THREE.CatmullRomCurve3(points.map(vector)),m=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(24,points.length*3),r,8,false),material(color));parent.add(m);return m;}
 function line(points,color=0x008e96,parent=beam,opacity=.65){const m=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(vector)),new THREE.LineBasicMaterial({color,transparent:true,opacity}));parent.add(m);return m;}
 function particles(count=48,radius=.1,color=0x008e96,parent=beam){const m=new THREE.InstancedMesh(new THREE.SphereGeometry(radius,10,8),new THREE.MeshBasicMaterial({color}),count);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.userData.capacity=count;parent.add(m);return m;}
 const matrix=new THREE.Matrix4();
 function setParticles(mesh,points){mesh.count=Math.min(points.length,mesh.userData.capacity);points.slice(0,mesh.count).forEach((p,i)=>{const v=vector(p);matrix.makeTranslation(v.x,v.y,v.z);mesh.setMatrixAt(i,matrix);});mesh.instanceMatrix.needsUpdate=true;}
 function arrow(position,direction,length,color=0x008e96,parent=beam){const a=new THREE.ArrowHelper(vector(direction).normalize(),vector(position),length,color,.32,.18);parent.add(a);return a;}
 function label(text,position,parent=root,options={}){const l={text,position:vector(position),parent,visible:true,placement:options.placement||'anchor'};labels.push(l);return l;}
 return {THREE,root,equipment,beam,labels,layers,layer,box,cylinder,pipe,line,particles,setParticles,arrow,label};
}
