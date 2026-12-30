import {cellPoint,cellMagnets,pathTangent,sample,boosterHardware,transferHardware,transferPoint,boosterPoint,ringPoint,INJECTION_U,BOOSTER_EXIT_U,linacPoint} from './esrf-layout.js';
export const ESRF_COLORS={electron:0x226bd9,photon:0xe4a329,lgb:0x3d8b9b,dq:0x557caa,quad:0xb26d79,sext:0x719788,rf:0xd8a75d,steel:0xadbfc9};
export function align(kit,parent,p,tangent){const g=new kit.THREE.Group();g.position.set(...p);g.quaternion.setFromUnitVectors(new kit.THREE.Vector3(1,0,0),new kit.THREE.Vector3(...tangent).normalize());parent.add(g);return g;}
export function torus(kit,parent,x,r,tube,color){const m=new kit.THREE.Mesh(new kit.THREE.TorusGeometry(r,tube,6,24),new kit.THREE.MeshStandardMaterial({color,roughness:.35,metalness:.5}));m.rotation.y=Math.PI/2;m.position.x=x;parent.add(m);return m;}
export function beamPipe(kit,fn,parent,n=120,r=.075){const m=kit.pipe(sample(fn,n),r,ESRF_COLORS.steel,parent);m.material.transparent=true;m.material.opacity=.23;m.material.depthWrite=false;m.userData.beamPipe=true;return m;}
export function changingLine(kit,color,parent,capacity=300,opacity=.8){const positions=new Float32Array(capacity*3),geometry=new kit.THREE.BufferGeometry();geometry.setAttribute('position',new kit.THREE.BufferAttribute(positions,3));geometry.setDrawRange(0,0);const mesh=new kit.THREE.Line(geometry,new kit.THREE.LineBasicMaterial({color,transparent:true,opacity}));mesh.frustumCulled=false;parent.add(mesh);return {mesh,set(points){const n=Math.min(capacity,points.length);for(let i=0;i<n;i++)positions.set(points[i],i*3);geometry.attributes.position.needsUpdate=true;geometry.setDrawRange(0,n);}};}
// One instanced draw per material in a cell, instead of thousands of independent meshes.
export function buildCell(kit,parent,cell){const {THREE}=kit,g=new THREE.Group();parent.add(g);g.name='EBS cell '+cell;const bins=new Map(),magnets=cellMagnets(cell),dummy=new THREE.Object3D(),xAxis=new THREE.Vector3(1,0,0);
 function box(p,t,offset,size,color){if(!bins.has(color))bins.set(color,[]);const q=new THREE.Quaternion().setFromUnitVectors(xAxis,new THREE.Vector3(...t).normalize()),v=new THREE.Vector3(...offset).applyQuaternion(q).add(new THREE.Vector3(...p));bins.get(color).push({p:v,q,size});}
 for(const m of magnets){const t=pathTangent(u=>cellPoint(cell,u),m.u),p=m.position;
  const cut=(cell===4&&m.u<.35)||(cell===3&&m.u>.65);
  if(m.type==='LGB'){for(let i=0;i<5;i++){const strong=m.modules[0]<m.modules[4]?i:4-i,color=[0x85b8bf,0x6ba6b1,0x4b939f,0x337e8e,0x226c80][strong];for(const y of [-.22,.22])box(p,t,[(i-2)*.148,y,0],[.14,.16,.52],color);}if(!cut)box(p,t,[0,0,.29],[.74,.5,.10],ESRF_COLORS.lgb);}
  else if(m.type==='DQ'){for(const y of [-.24,.24])box(p,t,[0,y,0],[m.length-.01,.18,.54],ESRF_COLORS.dq);for(const y of [-.12,.12])box(p,t,[0,y,-.06],[m.length-.06,.09,.29],ESRF_COLORS.quad);box(p,t,[0,0,.3],[m.length-.01,.56,.12],ESRF_COLORS.dq);}
  else{const count=m.type==='Q'?4:m.type==='S'?6:8,r=.18,color=m.type==='Q'?ESRF_COLORS.quad:m.type==='S'?ESRF_COLORS.sext:0x8663a3;for(let i=0;i<count;i++){const a=i*Math.PI*2/count,y=r*Math.sin(a),z=r*Math.cos(a),w=m.length;if((cell===31&&z<-.15||cut)&&Math.abs(y)<.01){for(const sy of [-1,1])box(p,t,[0,sy*.065,z],[w,.04,.13],color);}else box(p,t,[0,y,z],[w,.118,.118],color);}}
 }
 for(let i=0;i<4;i++){const u=(i+.5)/4,p=cellPoint(cell,u),t=pathTangent(v=>cellPoint(cell,v),u);box(p,t,[0,-.63,0],[2.35,.16,.78],0xd5dee4);box(p,t,[0,-.89,0],[.18,.5,.42],0xc1ced7);}
 for(const [color,items]of bins){const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color,roughness:.43,metalness:.32}),items.length);items.forEach((item,i)=>{dummy.position.copy(item.p);dummy.quaternion.copy(item.q);dummy.scale.set(...item.size);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.instanceMatrix.needsUpdate=true;g.add(mesh);}
 return {group:g,magnets};
}
// Open bore with a lower-half cutaway, local x along the beam.
export function halfCell(kit,parent,x,r,h){
 const {THREE}=kit;
 const shape=[[-1,.31],[-.91,.55],[-.63,.86],[-.28,.98],[0,1],[.28,.98],[.63,.86],[.91,.55],[1,.31]].map(([a,b])=>new THREE.Vector2(r*b,h*a));
 const shell=new THREE.Mesh(new THREE.LatheGeometry(shape,18,0,Math.PI),new THREE.MeshStandardMaterial({color:ESRF_COLORS.rf,side:THREE.DoubleSide,metalness:.57,roughness:.3}));
 shell.rotation.z=-Math.PI/2;shell.position.x=x;parent.add(shell);return shell;
}
export function singleCavity(kit,parent,p,tangent,scale=1){const g=align(kit,parent,p,tangent),{THREE}=kit;g.scale.setScalar(scale);g.userData.component='ESRF mono-cell RF';
 halfCell(kit,g,0,.42,.307);torus(kit,g,0,.43,.025,0xf1d19a);
 const field=new THREE.ArrowHelper(new THREE.Vector3(-1,0,0),new THREE.Vector3(.12,0,.1),.24,0xe69b27,.055,.04);field.visible=false;g.add(field);g.userData.gapField=field;
 for(const x of [-.4,.4]){torus(kit,g,x,.13,.035,0x93aaba);kit.cylinder(x,0,0,.10,.25,0xb7c5cb,g,'x',{transparent:true,opacity:.3});}
 kit.cylinder(0,.58,0,.065,.42,0xafa78e,g);kit.box(0,-.52,0,.8,.12,.65,0xc5d2db,g);return g;
}

function station(kit,parent,p,v,name){
 const g=align(kit,parent,p,v);g.name=name;return g;
}
// The inner arms of the magnets nearest the common channel are shown cut away.
export function buildBooster(kit,parent,label){
 const {THREE}=kit,hardware=boosterHardware(),bins=new Map(),cavities=[],pulsed=[];
 const axis=new THREE.Vector3(1,0,0),dummy=new THREE.Object3D();
 for(const item of hardware){
  const {position:p,tangent:t,type,u}=item,q=new THREE.Quaternion().setFromUnitVectors(axis,new THREE.Vector3(...t));
  const box=(x,y,z,w,h,d,c)=>{
   if(!bins.has(c))bins.set(c,[]);
   bins.get(c).push([new THREE.Vector3(x,y,z).applyQuaternion(q).add(new THREE.Vector3(...p)),q,[w,h,d]]);
  };
  if(type==='RF'){
   const g=station(kit,parent,p,t,'SY · five-cell RF');
   g.userData.cells=5;
   for(let i=-2;i<=2;i++){
    halfCell(kit,g,i*.194,.25,.096);
    torus(kit,g,i*.194,.249,.018,0xf4c479);
   }
   kit.cylinder(0,.34,0,.046,.22,0x8199af,g);
   kit.box(0,-.37,0,1.04,.12,.58,0xb5c5d5,g);
   cavities.push({g,u});continue;
  }
  if(type==='D'){
   for(const sign of [-1,1]){
    box(0,sign*.21,0,.842,.14,.41,ESRF_COLORS.dq);
    box(0,sign*.135,0,.73,.044,.32,0xce874c);
   }
   box(0,0,.245,.842,.54,.083,ESRF_COLORS.dq);
   box(0,-.38,0,.86,.1,.46,0xb5c6d6);
  }else{
   const color=type==='QF'?0xa45d6b:type==='QD'?0xd68978:0x4a9381;
   const n=type==='S'?6:4,len=type==='S'?.065:.248,r=type==='S'?.132:.17;
   for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n,y=r*Math.sin(a),z=r*Math.cos(a);
    if(z<-.09&&Math.abs(y)<.06&&(u>.961||u===0||u>=1/3&&u<.395))continue;
    box(0,y,z,len,.105,.105,color);
   }
  }
 }
 let dipoles;
 for(const [color,items] of bins){
  const m=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({color,metalness:.4,roughness:.48}),items.length);
  items.forEach(([p,q,size],i)=>{dummy.position.copy(p);dummy.quaternion.copy(q);dummy.scale.set(...size);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);});
  m.instanceMatrix.needsUpdate=true;parent.add(m);if(color===ESRF_COLORS.dq)dipoles=m;
 }
 for(const [name,u]of [['Ki',.0044],['Ke',BOOSTER_EXIT_U-.005],['B1',BOOSTER_EXIT_U-.0026],['B2',BOOSTER_EXIT_U+.0028],['B3',BOOSTER_EXIT_U+.0104]]){
  const g=station(kit,parent,boosterPoint(u),pathTangent(boosterPoint,u),name);
  for(const y of [-.154,.154])kit.box(0,y,0,name[0]==='B'?.204:.278,.105,.46,0x9168a9,g);
  pulsed.push(g);
 }
 label('4 × 5-cell RF','四套五单元腔',boosterPoint(2/3),parent,['booster']);
 label('Ke · extraction','Ke · 引出快踢铁',boosterPoint(BOOSTER_EXIT_U-.005),parent,['booster']);
 label('Ki · on-axis capture','Ki · 正轴注入',boosterPoint(.0044),parent,['capture']);
 return {hardware,dipoles,cavities,pulsed};
}
export function buildTransport(kit,parent,name,label){
 const devices=[],isTL1=name==='tl1';
 for(const r of transferHardware(name)){
  const {type,position,tangent}=r,g=station(kit,parent,position,tangent,r.name),w=r.size*32*10.76/843.977;
  g.userData.station=r;
  const box=(y,z,h,d,c)=>kit.box(0,y,z,w*.958,h,d,c,g);
  const lower=type==='extract'||type==='septum';
  if(type==='screen'){
   // The physical screen stays parked above the axis while passing the pulse.
   torus(kit,g,0,.106,.016,0x84a8b2);box(.195,0,.124,.069,0x8095ab);box(.273,0,.048,.136,0x61af9b);
  }else if(type==='steerer'){
   for(const y of [-.108,.108])box(y,0,.055,.23,0x51a799);
  }else if(type==='quadrupole'){
   for(const y of [-1,1])for(const z of [-1,1]){
    box(y*.122,z*.122,.103,.103,0xb86f7a);
    box(y*.086,z*.086,.058,.058,0xcf914d);
   }
  }else{
   const color=lower?0xb48c4f:0x4c799f;
   const h=isTL1?.132:.215;
   for(const side of [-1,1]){
    box(h*side,0,.093,h*2.4,color);
    box(.62*h*side,0,.034,h*1.95,0xd68b4d);
   }
   if(!lower&&!(name==='tl2'&&r.name==='D1'))box(0,h*1.25,h*2+.085,.042,color);
   if(r.name==='S3'){
    box(0,-.185,.28,.03,0xebaa44);
    for(const side of [-1,1])box(.165*side,-.455,.048,.5,0x97adba);
   }else if(lower)box(0,-.115,.144,.018,0xe5ae65);
  }
  devices.push({g,...r});
 }
 if(isTL1){
  const u=.5,c=station(kit,parent,transferPoint(name,u),pathTangent(q=>transferPoint(name,q),u),'energy slit');
  for(const z of [-1,1]){
   kit.box(0,0,z*.275,.12,.52,.345,0x4c6a83,c);
   kit.box(0,0,z*.119,.13,.39,.03,0xc08c59,c);
  }
  label('Δp/p · slit','Δp/p · 能选狭缝',[0,.53,0],c,['capture']);
 }else{
  for(const [i,du]of [-.008,-.003,.003,.008].entries()){
   const u=INJECTION_U+du,g=station(kit,parent,ringPoint(u),pathTangent(ringPoint,u),'K'+(i+1));
   for(const y of [-.292,.292]){
    kit.box(0,y,.17,.46,.105,.71,0x9c72b4,g);
    kit.box(0,y*.75,.17,.36,.04,.58,0xce9659,g);
   }
   devices.push({g,type:'kicker',name:g.name});
  }
 }
 return devices;
}
export function buildKlystrons(kit,parent){
 const powered=[];
 for(const u of [.36,.715]){
  const g=station(kit,parent,linacPoint(u),pathTangent(linacPoint,u),'TH2100');
  kit.box(.17,-.8,-1.61,1.35,.2,1.15,0xb8c9d6,g);
  kit.cylinder(0,.33,-1.65,.266,1.98,0x6487a0,g);
  for(let i=0;i<5;i++)kit.cylinder(0,-.38+i*.32,-1.65,.298,.093,0xb57c51,g);
  kit.box(0,1.35,-.84,.22,.196,1.86,0x9caebd,g);
  kit.box(0,.84,0,.22,1.02,.19,0x9caebd,g);
  powered.push(g);
 }
 return powered;
}
