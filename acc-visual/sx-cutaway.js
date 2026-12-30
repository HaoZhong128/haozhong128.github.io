// Remove only confirmed camera obstructions. Store bounds in the
// equipment frame. Movable objects use fresh world matrices for the test.
export function beamWindow(T,body,movable=[],keep=[]){
 const staticParts=[],moving=[],use=new Map(),faded=new Set(),cast=new T.Raycaster();
 const v=p=>new T.Vector3(...p);
 body.updateWorldMatrix(true,true);
 body.traverse(m=>{
  if(!m.isMesh||m.material.transparent||m.userData.capacity)return;
  let mobile=false;
  for(let q=m;q;q=q.parent){
   if(keep.includes(q))return;
   if(movable.includes(q))mobile=true;
  }
  use.set(m.material,1+(use.get(m.material)||0));
  if(mobile)moving.push(m);
  else staticParts.push([m,new T.Box3().setFromObject(m)]);
 });
 function visible(m){
  for(let q=m;q&&q!==body;q=q.parent)if(!q.visible)return false;
  return true;
 }
 return s=>{
  for(const m of faded)Object.assign(m.material,{transparent:false,opacity:1,depthWrite:true});
  faded.clear();
  if(!s||s.distance>7)return;
  const p=v(s.focus).applyMatrix4(body.matrixWorld),d=v(s.direction).transformDirection(body.matrixWorld),r=s.distance;
  const eye=p.clone().addScaledVector(d,r);
  cast.set(eye,d.negate());cast.near=.000001;cast.far=r-.00001;
  const list=[];
  for(const [m,b]of staticParts)
   if(b.distanceToPoint(eye)<r&&cast.ray.intersectsBox(b)&&visible(m))list.push(m);
  const box=new T.Box3();
  for(const m of moving)if(visible(m)){
   m.updateWorldMatrix(true,false);
   if(cast.ray.intersectsBox(box.setFromObject(m)))list.push(m);
  }
  for(const {object:m}of cast.intersectObjects(list,false)){
   if(faded.has(m))continue;
   if(use.get(m.material)>1){use.set(m.material,use.get(m.material)-1);m.material=m.material.clone();}
   Object.assign(m.material,{transparent:true,opacity:.19,depthWrite:false});faded.add(m);
  }
 };
}
