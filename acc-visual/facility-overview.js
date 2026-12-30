// Low magnification sleeves make sub-pixel flight tubes visible. They are
// drawn on the physical centreline and are never used to place the beam.
export function overviewRail(T){
 function rail(root,id,at,a,b,n,width,c,h=-.42,depth=.48){
  const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:c,roughness:.45,metalness:.38}),n),obj=new T.Object3D();
  m.name='Overview · '+id;m.userData.chapter=id;
  for(let j=0;j<n;j++){
   const p=at(a+(b-a)*j/n),q=at(a+(b-a)*(j+1)/n);
   obj.position.set((p[0]+q[0])/2,h+(p[1]+q[1])/2,(p[2]+q[2])/2);obj.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...q).sub(new T.Vector3(...p)).normalize());
   obj.scale.set(width,depth,Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])*1.015);obj.updateMatrix();m.setMatrixAt(j,obj.matrix);
  }root.add(m);
 }
 return rail;
}
