const sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,b)=>a.map(x=>x*b);
export const colors={navy:0x183c59,steel:0x7596ab,slate:0x45627c,silver:0xb9d2dd,brass:0xcd8034,orange:0xff9e22,violet:0x8555d1,teal:0x008778,blue:0x116bcc,cyan:0x00a6bd};
export const sides=[-1,1],frac=u=>u-Math.floor(u),series=(n,fn)=>Array.from({length:n},(_,i)=>fn(n>1?i/(n-1):0,i));
export function tools(kit,root){
 const T=kit.THREE,V=p=>new T.Vector3(...p);
 function group(name,id,p=[0,0,0],d=null,base=root){
  const g=new T.Group();g.name=name;g.userData.chapter=id;g.position.fromArray(p);base.add(g);
  if(d){
   const t=V(d).normalize(),up=Math.abs(t.y)>.999?V([1,0,0]):V([0,1,0]),x=up.cross(t).normalize();
   g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,t.clone().cross(x),t));
  }
  return g;
 }
 const box=(g,x,y,z,w,h,d,c,e)=>kit.box(x,y,z,w,h,d,c,g,e);
 const rod=(g,x,y,z,r,L,c,axis='y',e)=>kit.cylinder(x,y,z,r,L,c,g,axis,e);
 const glass=opacity=>({transparent:true,opacity,depthWrite:false});
 function shell(g,r,L,c,a=.21){
  const geo=new T.CylinderGeometry(r,r,L,28,1,true).rotateX(Math.PI/2);
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,metalness:.36,roughness:.39,side:T.DoubleSide,...glass(a)}));
  g.add(m);return m;
 }
 function flange(g,z,r,c,thickness=.004){
  const o=new T.Mesh(new T.TorusGeometry(r,thickness,7,32),new T.MeshStandardMaterial({color:c,roughness:.34,metalness:.53}));
  g.add(o);o.position.z=z;return o;
 }
 function post(g,height=.26,w=.32,L=.18,y=-.15){
  const {navy,slate,teal,silver}=colors;
  box(g,0,y,0,w,.024,L,slate);
  for(const j of sides){
   box(g,j*w*.32,y-height/2,0,.033,height,L*.55,navy);
   rod(g,j*w*.32,y-height/2,L*.32,.009,height,silver);
  }
  box(g,0,y-height,0,w*1.12,.034,L*1.14,teal);
 }
 function channel(g,c,n,alpha=1,order=11){
  const m=kit.particles(n,.001,c,g);m.renderOrder=order;
  Object.assign(m.material,glass(alpha),{depthTest:false});return m;
 }
 function pulse(m,arr,r){
  m.visible=!!arr.length;if(!arr.length){m.count=0;return;}
  const a=r*1e3;m.position.fromArray(arr[0]);m.scale.setScalar(a);
  kit.setParticles(m,arr.map(p=>mul(sub(p,arr[0]),1/a)));
 }
 function trace(g,pts,c,opacity=.77){
  const l=kit.line(pts,c,g,opacity);l.renderOrder=6;
  Object.assign(l.material,{depthTest:false,depthWrite:false});return l;
 }
 return {T,group,box,rod,flange,shell,post,channel,pulse,trace,glass};
}
