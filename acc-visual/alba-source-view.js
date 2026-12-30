import {sourceGeometry as G,gunS,packetS,cellForce} from './alba-source.js';
import {add,sub,mul,mix,smooth,fraction,clamp} from './alba-time.js';
const navy=0x284965,blue=0x276099,iron=0x4f708e,steel=0xb6cbdc,mist=0xd6e3ec,red=0xb44f67,teal=0x147f86,copper=0xcd7b43,brass=0xe7ae65,rf=0x8d52c6;
const span=(n,a,b)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
export function buildSource(kit,path){
 const T=kit.THREE,root=new T.Group(),packets=new T.Group(),obj=new T.Object3D();
 root.name='ALBA · Pre-injector / LT';kit.equipment.add(root);kit.beam.add(packets);
 const group=(parent,name,id)=>{const g=new T.Group();g.name=name;g.userData.chapter=id;parent.add(g);return g;};
 const frame=(s,id,name=s+' m',p=path)=>{
  const g=group(root,name,id),d=p.dir(s);g.position.fromArray(p.at(s));g.rotation.y=Math.atan2(d[0],d[2]);return g;
 };
 const B=(g,x,y,z,w,h,d,c,opts)=>kit.box(x,y,z,w,h,d,c,g,opts);
 const C=(g,x,y,z,r,d,c,axis='z',opts)=>kit.cylinder(x,y,z,r,d,c,g,axis,opts);
 const caps=[],materials=new Set(),powerRuns=[],cellFields=[],sourceWires=[];
 function half(g,z,r,d,c,open=false){
  const geom=new T.CylinderGeometry(r,r,d,24,1,open,-Math.PI/2,Math.PI).rotateX(Math.PI/2);
  const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.36,metalness:.4}));
  m.position.z=z;g.add(m);return m;
 }
 const foot=(g,z,w=.45)=>{B(g,0,-.344,z,w,.06,.22,iron);B(g,0,-.492,z,.094,.24,.104,steel);B(g,0,-.637,z,w,.047,.29,navy);};
 const tube=(g,p,s,e,r=.051,op=.3)=>{
  const v=kit.pipe(span(25,s,e).map(p.at),r,0x829fb3,g);Object.assign(v.material,{transparent:true,opacity:op,depthWrite:false});return v;
 };
 tube(group(root,'LT · vacuum','ltb'),path,-.18,15.83);
 tube(group(root,'Linac · vacuum','bunch'),path,-11.24,-.18,.041,.19);
 const gun=frame(gunS,'gun','Triode • 90 kV');
 C(gun,0,0,-.144,.125,.23,navy);C(gun,0,0,-.034,.093,.041,copper);
 const cathode=C(gun,0,0,-.005,.074,.014,0x933f21);half(gun,.13,.159,.3,mist,true);
 for(const z of [-.25,-.2,-.12,-.08,.035,.29,.35])half(gun,z,.164,.022,z>.1?steel:brass,true);
 // Grid wires and hollow anode. The line of sight is open down the bore.
 for(const x of span(11,-.068,.068))C(gun,x,0,.068,.0014,.16,iron,'y');
 for(const z of [.23,.274,.32])half(gun,z,.104,.038,steel,true);
 for(const z of [.39,.48,.56]){
  half(gun,z,.127,.072,teal,true);half(gun,z,.105,.068,copper,true);
 }
 foot(gun,.08,.54);
 for(let i=0;i<5;i++){
  const a=kit.arrow([-.078,.048*(i-2),.273],[0,0,-1],.17,0x3d889d,packets);a.setLength(.17,.032,.019);
  a.position.copy(gun.localToWorld(a.position.clone()));a.setDirection(new T.Vector3(0,0,-1).applyQuaternion(gun.quaternion));sourceWires.push(a);
 }
 for(const [s,r,c,id,name] of [[G.pb1,.245,teal,'prebunch','PB1 · 500 MHz'],[G.pb2,.166,blue,'bunch','PB2 · 3 GHz']]){
  const g=frame(s,id,name);
  for(const z of [-.11,.11]){half(g,z,r*.84,.03,brass);half(g,z*1.23,r*.47,.019,iron);}
  half(g,0,r,.182,c,true);half(g,0,r*.91,.184,copper,true);
  C(g,r*.85,-.018,0,.048,r*.86,copper,'x');B(g,r*1.31,-.018,0,.071,.149,.112,steel);
  foot(g,0);
 }
 for(const z of [-10.57,-9.86,-9.61,-7.62]){
  const g=frame(z,'prebunch','Solenoid');half(g,0,.15,.13,iron,true);for(const d of [-.036,0,.036])half(g,d,.12,.028,brass,true);
 }
 // Instanced copper irises, ribs and field patches keep the cell chain inexpensive.
 function section(range,n,id,name,base){
  const [a,b]=range,dz=(b-a)/n,g=frame(a,id,name);
  const mesh=(r,d,c,m)=>{const geo=new T.CylinderGeometry(r,r,d,20,1,true,-Math.PI/2,Math.PI).rotateX(Math.PI/2),mat=new T.MeshStandardMaterial({color:c,metalness:.35,roughness:.42,side:T.DoubleSide}),batch=new T.InstancedMesh(geo,mat,n);
   for(let i=0;i<n;i++)batch.setMatrixAt(i,new T.Matrix4().makeTranslation(0,0,(i+m)*dz));
   g.add(batch);return batch;};
  mesh(.159,dz*.91,copper,.5);mesh(.124,dz*.97,brass,.5);mesh(.168,dz*.14,base,.04);
  const patches=new T.InstancedMesh(new T.CylinderGeometry(.098,.098,dz*.78,12,1,true,-Math.PI/2,Math.PI).rotateX(Math.PI/2),new T.MeshBasicMaterial({side:T.DoubleSide}),n);
  patches.frustumCulled=false;packets.add(patches);cellFields.push({a,b,g,n,patches,dz,id});
  for(let i=0;i<n;i++)patches.setMatrixAt(i,new T.Matrix4().makeRotationY(g.rotation.y).setPosition(...path.at(a+(i+.5)*dz)));
  for(const side of [-1,1])C(g,side*.17,-.011,(b-a)/2,.019,b-a,base);
  for(let z=.03;z<b-a;z+=.55)half(g,z,.182,.036,steel,true);
  for(const z of [.095,b-a-.095]){B(g,.182,0,z,.138,.136,.152,base);foot(g,z);}
 }
 section(G.bu,22,'bunch','BU · standing wave',teal);
 G.sections.forEach((range,i)=>section(range,96,'linac','AS'+(i+1)+' · traveling wave',blue));
 function quad(g,l,c){
  for(let i=0;i<4;i++){const ang=(i+.5)*Math.PI/2;
   const h=group(g,'Pole',g.userData.chapter);h.rotation.z=ang;
   B(h,0,.189,0,.374,.076,l,c);B(h,0,.118,0,.072,.135,l*.8,navy);
   for(const side of [-1,1])B(h,side*.055,.123,0,.036,.091,l*.91,copper);
   B(h,0,.064,0,.087,.028,l*.92,iron);
   if(i<2)caps.push(h);
  }
  foot(g,0,.63);
 }
 for(const [i,s]of [-4.102,-3.836,-3.566].entries())quad(frame(s,'linac','AS matching triplet'),.155,i===1?teal:red);
 const power=frame(0,'power','KA1 · RF distribution');
 for(const [i,z]of [-6.6,-2.16].entries()){
  const x=1.6;
  B(power,x,-.53,z,.9,.16,.9,navy);B(power,x,-.25,z,.58,.45,.6,iron);
  C(power,x,.41,z,.15,1.2,copper,'y');for(const y of [.12,.28,.46,.64,.82])C(power,x,y,z,.266,.112,i?steel:blue,'y');
  C(power,x,1.03,z,.221,.16,brass,'y');B(power,x,1.16,z,.152,.19,.193,iron);
 }
 const route=(list,first,last,muted=false)=>{
  const v=list.map(a=>new T.Vector3(...a));let len=0;
  for(let i=1;i<v.length;i++){
   const h=v[i-1].clone().lerp(v[i],.5),d=v[i].clone().sub(v[i-1]),l=d.length();
   B(power,...h.toArray(),Math.abs(d.x)+.067,Math.abs(d.y)+.07,Math.abs(d.z)+.065,muted?steel:0xb98c62);
   len+=l;
  }
  if(muted)return;
  const line=kit.line(v.map(p=>p.toArray()),rf,power,1);line.material.depthTest=false;line.frustumCulled=false;line.renderOrder=8;
  const spark=C(power,0,0,0,.083,.162,rf);Object.assign(spark.material,{emissive:new T.Color(rf),depthTest:false,transparent:true});spark.renderOrder=10;
  powerRuns.push({v,first,last,len,spark,line});
 };
 const A=[1.6,1.2,-6.6],J=[.79,1.2,-6.6],D=[.79,1.2,-5.95];
 route([A,J],0,.16);route([J,D],.16,.27);
 for(const [z,end]of [[-9.29,.39],[-8.895,.48],[-7.365,.66],[-3.305,.97]]){
  const j=z<-8?J:D;route([j,[j[0],1.2,z],[.219,1.2,z],[.219,.026,z]],j===J?.16:.27,end);
 }
 B(power,...D,.237,.18,.41,blue);B(power,.79,1.2,-4.58,.202,.16,.56,teal);
 route([[1.6,1.2,-2.16],[1.6,1.2,-1.47],[1.6,.57,-1.47]],0,1,true);
 C(power,1.6,.47,-1.47,.15,.47,navy,'y');
 for(let i=0;i<6;i++)C(power,1.6,.3+i*.062,-1.47,.18,.035,steel,'y');
 for(const [i,s]of path.quads.entries())quad(frame(s,i<6?'ltb':'septum','LT · Q'+(i+1)),.224,i%3===1?teal:red);
 for(const s of path.steerers){const g=frame(s,'ltb','H/V');half(g,0,.15,.117,teal,true);half(g,0,.138,.126,copper,true);}
 for(const s of path.bpms){
  const g=frame(s,s>4?'dispersion':'ltb','LT · BPM');
  for(const z of [-.064,.064])half(g,z,.132,.02,steel,true);
  for(const i of [1,-1]){C(g,i*.111,0,0,.031,.13,brass,'x');C(g,0,i*.111,0,.031,.13,brass,'y');}
 }
 for(const s of path.screens){const g=frame(s,'ltb','YAG · retracted');B(g,0,.225,0,.12,.14,.012,teal);C(g,0,.36,0,.023,.13,steel,'y');C(g,0,.49,0,.072,.18,navy,'y');}
 for(const s of [-.098,13.07]){const g=frame(s,'ltb','BCM');half(g,0,.124,.091,navy,true);half(g,0,.135,.027,brass,true);}
 for(const [i,b]of path.bends.entries()){
  const g=frame(b.s,['ltb','dispersion','septum'][i],['LT · B1','LT · B2','Injection septum'][i]);
  const l=b.length;
  for(const side of [-1,1]){
   const h=group(g,'Yoke',g.userData.chapter);if(side>0)caps.push(h);
   B(h,0,.215*side,0,.52,.139,l,blue);B(h,0,.12*side,0,.228,.085,l,iron);
   for(const x of [-.166,.166])B(h,x,.124*side,0,.084,.069,l*1.03,copper);
  }
  B(g,-.231,0,0,.084,.38,l,navy);foot(g,0,.66);
  if(i===2)B(g,.064,0,0,.009,.152,l*.72,brass);
 }
 const dump=group(root,'LT · diagnostic branch','ltb');tube(dump,path.dump,0,2.52,.053,.33);
 const stop=frame(2.64,'ltb','Spectrometer stop',path.dump);C(stop,0,0,0,.167,.33,iron);
 const wall=frame(6.33,'ltb','Shield');
 for(const sign of [-1,1])B(wall,.885*sign,-.14,0,1.42,.97,.44,0xb7c9d6,{transparent:true,opacity:.38,depthWrite:false});
 B(wall,0,-.375,0,.35,.4,.44,0xb7c9d6);B(wall,0,.313,0,.35,.068,.44,steel);
 const electrons=kit.particles(144,1,0x1064cc,packets),late=kit.particles(144,1,0x008d87,packets);
 for(const m of[electrons,late]){Object.assign(m.material,{depthWrite:false,depthTest:false,transparent:true,toneMapped:false});m.renderOrder=10;}
 const color=new T.Color(),pale=new T.Color(0xe4f0f9);
 root.traverse(m=>{if(m.material)materials.add(m.material);});
 const prior=Array.from(materials,m=>[m,m.opacity,m.transparent,m.depthWrite]);
 let appearance;
 function update(stage,f,state){
  const active=!!state,mode=active?'action':stage==='overview'?'overview':'ghost';
  if(mode!==appearance){
   appearance=mode;const dim=mode==='ghost';
   for(const [m,o,t,d]of prior){m.opacity=dim?o*.105:o;m.transparent=t||dim;m.depthWrite=!dim&&d;m.needsUpdate=true;}
   for(const m of caps)m.visible=!active;
  }
  packets.visible=active;
  for(const a of sourceWires)a.visible=stage==='gun';
  for(const run of powerRuns){
   const {v,first,last,spark,line,len}=run;
   const p=stage==='power'?fraction(f,first,last):0;
   spark.visible=p>0&&p<1;line.visible=stage==='power'&&p>0;
   if(p>0){
    let rest=p*len;
    for(let i=1;i<v.length;i++){
     const l=v[i].distanceTo(v[i-1]);
     if(rest<=l||i===v.length-1){
      spark.position.lerpVectors(v[i-1],v[i],clamp(rest/l));const attr=line.geometry.attributes.position;
      for(let j=0;j<v.length;j++)attr.setXYZ(j,...(j<i?v[j]:spark.position).toArray());attr.needsUpdate=true;break;
     }rest-=l;
    }
   }
  }
  cathode.material.emissive.setHex(stage==='gun'?0xff5d10:0x471302);cathode.material.emissiveIntensity=.33+smooth(f/.38);
  if(!active)return;
  for(const {a,b,g,n,patches,dz,id}of cellFields){
   patches.visible=stage===id||stage==='power'&&state.loads[id==='bunch'?1:a<-4?2:3];
   if(!patches.visible)continue;
   for(let i=0;i<n;i++){
    const field=id==='linac'?cellForce(state.s,a,dz,i):Math.cos(Math.PI*(i+.5-(state.s-a)/dz));
    color.setHex(field>=0?0x218ccd:0x9047bd).lerp(pale,.84*(1-Math.abs(field)));
    patches.setColorAt(i,color);
   }
   patches.instanceColor.needsUpdate=true;
  }
  electrons.count=late.count=0;
  // Keep the captured bunches in place during the RF supply insert.
  for(const [i,p]of state.particles.entries()){
   const j=i%48,t=j/47,phase=i*2.39996323;
   let r=.036*Math.sqrt((j+.5)/48),size=.011,side=0;
   if(stage==='gun'){
    const u=smooth((f-.28*i/144)/.72);
    r*=1.83-.97*u;size=.008+.003*u;
   }else if(stage==='prebunch'||stage==='bunch'){
    r*=stage==='prebunch'?.86+.14*smooth(f):1;
   }else if(stage==='dispersion'){
    side=state.separation*(t-.5)*.084;
   }
   const longitudinal=packetS(state,i),d=path.dir(longitudinal),x=r*Math.cos(phase)+side,y=r*Math.sin(phase);
   const pos=add(path.at(longitudinal),[d[2]*x,y,-d[0]*x]);
   const mark=(j>=24&&(stage==='prebunch'||stage==='bunch'||stage==='dispersion'))?late:electrons;
   obj.position.fromArray(pos);obj.scale.setScalar(size);obj.updateMatrix();mark.setMatrixAt(mark.count++,obj.matrix);
  }
  electrons.instanceMatrix.needsUpdate=late.instanceMatrix.needsUpdate=true;
 }
 return {root,packets,electrons,late,powerRuns,update};
}
