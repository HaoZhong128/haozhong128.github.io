import {KEDR,KEDR_SOURCES,kedrState} from './vepp4m-kedr.js';

// IP coordinates are metres. Detector envelope follows the longitudinal
// cross-section in A. Shamov (2025), p.4. The barrel readout is grouped
// into equal display sectors, not an engineering model of the electrodes.
const TAU=Math.PI*2;
const polar=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,n)=>a.map(v=>v*n);
const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u));
const clamp=f=>Math.max(0,Math.min(1,f));
const active=['collision','tracking','showers','trigger','reconstruction'];
const whole=['overview','ramp','scan','mass'];
const hue=q=>q===0?0xf79a15:q>0?0xdc224d:0x087dc8;
const sourceColor={VD:0x009b8b,'DC-A':0x1486d1,'DC-S':0x7355dc,ATC:0x0caf8d,TOF:0x8252ce,LKr:0xf28d13,CsI:0xe75d29,MU:0x65819a};
const base=0x274358,steel=0x97b1c2,bronze=0xcf8650;

function group(T,parent,name){
 const g=new T.Group();g.name=name;parent.add(g);return g;
}
function makeBody(kit,root){
 const T=kit.THREE,body=group(T,root,'KEDR fixed structure'),cover=group(T,root,'KEDR removable sectors');
 const bins=new Map(),layers=[],item=new T.Object3D(),reference=new T.Vector3(0,1,0);
 const rod=new T.CylinderGeometry(.5,.5,1,7),box=new T.BoxGeometry(1,1,1);
 const inventory={vdTubes:0,dcCells:0,stereoLayers:0,tofBarrel:0,tofEnd:0,csi:0,lkr:0,muonGaps:0,compensation:0};
 function put(name,p,d,rotation,color,front=false,type=box){
  const key=name+(front?'F':'B')+type.id;
  if(!bins.has(key))bins.set(key,{name,type,front,blocks:[]});
  item.position.fromArray(p);item.scale.fromArray(d);
  if(typeof rotation==='number')item.rotation.set(0,0,rotation);
  else item.quaternion.setFromUnitVectors(reference,rotation);
  item.updateMatrix();bins.get(key).blocks.push([item.matrix.clone(),new T.Color(color)]);
 }
 function cylinder(name,a,b,width,color,front){
  const v=new T.Vector3().fromArray(b).sub(new T.Vector3(...a));
  put(name,mix(a,b,.5),[width,v.length(),width],v.normalize(),color,front,rod);
 }
 const cut=a=>Math.cos(a-.68)>.22;
 function around(name,n,r,z,depth,span,color,{pitch=0,cap=false,gap=.965}={}){
  for(let i=0;i<n;i++){
   const a=(i+.5+pitch)*TAU/n;
   put(name,polar(a,r,z),[depth,gap*2*(r-depth*.4)*Math.tan(Math.PI/n),span],a,
    Array.isArray(color)?color[i%color.length]:color,cut(a)||cap);
  }
 }
 // Beam pipe, end flanges and the two compensating coils.
 around('pipe',36,.042,0,.0036,4.96,steel);
 for(const side of [-1,1]){
  around('pipe',28,.051,side*1.178,.015,.037,base);
  around('steel',28,.139,side*1.425,.062,.61,bronze);
  for(const z of [1.13,1.694])around('steel',28,.135,side*z,.077,.025,steel);
  inventory.compensation++;
 }
 // 312 vertex straw tubes and seven axial/stereo drift superlayers.
 for(const [i,r] of KEDR.vd.entries()){
  const n=32+8*i;
  for(let k=0;k<n;k++){
   const a=(k+.5*(i%2))*TAU/n;
   cylinder('vd',polar(a,r,-.35),polar(a,r,.35),.009,i%2?0x3e9a98:0x8acbc0,cut(a));
   inventory.vdTubes++;
  }
 }
 for(const z of [-.35,.35])around('vd',36,.085,z,.067,.012,base);
 for(const [i,r]of KEDR.dc.entries()){
  const n=18+6*i,tilt=[0,1,0,-1,0,1,0][i],end=.485;
  if(tilt)inventory.stereoLayers++;
  for(const z of [-.493,.493])around('dc',n,r,z,.032,.014,tilt?0x9477b0:0x4c879e);
  for(let j=0;j<n;j++){
   const a=(j+.5)*TAU/n;
   // Show a representative sense wire per cell. All six radial samples
   // of the cell remain independent measurements in the event.
   const offset=polar(a+Math.PI/2,end*tilt*Math.tan(.100),0);
   cylinder('dc',add(polar(a,r,-end),mul(offset,-1)),add(polar(a,r,end),offset),.00175,
    tilt?0x8160ae:0x6697ad,cut(a));inventory.dcCells++;
  }
 }
 for(const side of [-1,1]){
  around('dc',56,.527,.53*side,.019,.036,base);
  around('dc',56,.134,.53*side,.019,.036,base);
 }
 // Barrel and end counters. Aerogel layers are offset by half a cell.
 for(const [i,r]of KEDR.atc.entries()){
  around('atc',32,r,0,.047,1.05,[0x40b6ae,0x68c5bc],{pitch:i*.5});
  for(const side of [-1,1])around('atc',24,.392,side*(.587+i*.05),.48,.04,0x66b2b1,{pitch:i*.5,cap:side>0});
 }
 around('tof',32,KEDR.tof,0,.044,1.23,[0xdca344,0xecc35f],{gap:.93});
 inventory.tofBarrel=32;
 for(const side of [-1,1]){
  around('tof',32,.409,.695*side,.515,.046,0xdbad48,{cap:side>0});
  inventory.tofEnd+=32;
  // 600 crystals per endcap, around the beam hole.
  for(let i=0;i<10;i++){
   const n=24+i*8;
   around('csi',n,.158+i*.052,side*(KEDR.csi+.151),.051,.302,[0x7bc2d2,0x67adbf,0x7cb1c8],{gap:.973});
   inventory.csi+=n;
  }
 }
 // Barrel before the superconducting coil. The five depth bins show
 // the growth of a shower, with longitudinal segmentation held fixed.
 for(let j=0;j<12;j++)for(let k=0;k<5;k++){
  const r=KEDR.lkr+.066+k*.132;
  around('lkr',120,r,(j-5.5)*.24,.130,.237,[(j+k)%2?0x3d878c:0x4f9898,0x539f9e],{gap:.979});
  inventory.lkr+=120;
 }
 for(const z of [-1.46,1.46])around('steel',64,1.14,z,.66,.048,steel);
 for(let i=0;i<34;i++)around('coil',52,1.613,(i-16.5)*.087,.186,.08,i%4?bronze:0xe6b479);
 for(const z of [-1.499,1.499])around('coil',52,1.612,z,.237,.067,base);
 // Long octagonal return yoke, split by three sets of streamer tubes.
 for(let j=0;j<8;j++){
  const a=j*TAU/8,front=cut(a),color=j%2?0x933d50:0xb74450;
  for(let k=0;k<4;k++){
   const r=1.854+.344*k,width=2*(r-.118)*Math.tan(Math.PI/8);
   put('yoke',polar(a,r,0),[.226,width,4.97],a,color,front);
   if(k===3)continue;
   for(let i=0;i<48;i++){
    const shift=polar(a+Math.PI/2,(i-23.5)*(width-.05)/48,0);
    const p=z=>add(polar(a,r+.168,z),shift);
    cylinder('mu',p(-2.39),p(2.39),.035,0x5883ab,front);
   }
  }
  for(const side of [-1,1]){
   const cap=side>0||front;
   for(let i=0;i<4;i++){
    const r=1.109+.058*i;
    put('yoke',polar(a,r,side*(1.68+.21*i)),[1.20-.119*i,(r-.56+.059*i)*.81,.198],a,color,cap);
   }
  }
 }
 inventory.muonGaps=3;
 for(const z of [-2.115,2.115]){
  put('supports',[0,-3.15,z],[3.1,.19,.38],0,base);
  for(const x of [-1.14,1.14])put('supports',[x,-3.55,z],[.52,.82,.37],0,0x576878);
 }
 const chapter={pipe:'merge',vd:'collision',dc:'tracking',atc:'tracking',tof:'tracking',
  csi:'showers',lkr:'showers',coil:'merge',yoke:'merge',steel:'merge',supports:'merge',mu:'trigger'};
 for(const {name,type,front,blocks}of bins.values()){
  const m=new T.InstancedMesh(type,new T.MeshStandardMaterial({roughness:.43,metalness:.29}),blocks.length);
  m.name='KEDR · '+name;m.userData.chapter=chapter[name];
  blocks.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color);});
  (front?cover:body).add(m);layers.push({name,m});
 }
 let prior='';
 function set(stage){
  if(prior===stage)return;
  prior=stage;const wholeView=whole.includes(stage),open=active.includes(stage)||['separation','merge','scan'].includes(stage);
  cover.visible=!open;
  for(const {name,m}of layers){
   let a=wholeView?1:.102;
   if(open){
    if(stage==='separation')a=({pipe:.23,vd:.036,dc:.038,tof:.015})[name]??0;
    else if(stage==='scan')a=({pipe:.38,vd:.16,dc:.23,atc:.21,tof:.28,lkr:.30,csi:.34,coil:.22,mu:.10})[name]??.11;
    else if(stage==='merge')a=({pipe:.28,vd:.25,dc:.4,atc:.49,tof:.55,lkr:.58,csi:.53})[name]??.84;
    else if(stage==='collision')a=({pipe:.22,vd:.77,dc:.255,atc:.055,tof:.047})[name]??0;
    else if(stage==='tracking')a=({pipe:.13,vd:.38,dc:.78,atc:.46,tof:.37,lkr:.034,csi:.056})[name]??0;
    else if(stage==='showers')a=({pipe:.11,vd:.12,dc:.15,atc:.23,tof:.21,lkr:.51,csi:.68,coil:.39})[name]??.036;
    else if(stage==='trigger')a=({pipe:.13,vd:.34,dc:.46,atc:.37,tof:.42,lkr:.53,csi:.51,coil:.65,mu:.75})[name]??.2;
    else a=({pipe:.08,vd:.13,dc:.36,atc:.12,tof:.14,lkr:.15,csi:.15,coil:.095})[name]??0;
   }
   m.visible=a>0;m.material.opacity=a;m.material.transparent=a<1;m.material.depthWrite=a===1;m.material.needsUpdate=true;
  }
 }
 return {cover,body,set,inventory};
}

function luminous(T,color,opacity=1){
 return new T.MeshBasicMaterial({color,toneMapped:false,transparent:true,opacity,depthWrite:false,depthTest:false});
}
function dots(kit,parent,n,r,color,order,opacity=1){
 const m=kit.particles(n,r,color,parent);
 Object.assign(m.material,{transparent:true,opacity,depthWrite:false,depthTest:false,toneMapped:false});
 m.renderOrder=order;m.count=0;return m;
}
// Reuse a short variable-radius strip of cylinders. Its visible end is
// the current flight front, independent of render rate and seek direction.
function trace(T,parent,n,r,color,order,opacity=1){
 const mesh=new T.InstancedMesh(new T.CylinderGeometry(r,r,1,7),luminous(T,color,opacity),n);
 mesh.count=0;mesh.renderOrder=order;mesh.frustumCulled=false;parent.add(mesh);
 const up=new T.Vector3(0,1,0),v=new T.Vector3(),a=new T.Vector3(),obj=new T.Object3D();
 return {mesh,draw(points){
  mesh.count=0;
  if(!points)return;
  for(let i=1;i<points.length;i++){
   const d=v.fromArray(points[i]).sub(a.fromArray(points[i-1])),length=d.length();
   if(length<1e-8)continue;
   obj.position.copy(a).addScaledVector(d,.5);obj.scale.set(1,length*1.012,1);
   obj.quaternion.setFromUnitVectors(up,d.normalize());obj.updateMatrix();
   mesh.setMatrixAt(mesh.count++,obj.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
 }};
}

function makeDaq(kit,parent,mark){
 const T=kit.THREE,g=group(T,parent,'KEDR subsystem readout');
 // Electronics addresses a logical group of channels per source. Arrangement
 // in the view is a schematic signal-flow diagram, not a physical rack survey.
 const right=[.615,0,-.789],up=[-.391,.869,-.306],forward=[.685,.496,.535];
 const panel=(a,b,c=1.38)=>add(add(mul(right,a),mul(up,b)),mul(forward,c));
 const rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(...[right,up,forward].map(p=>new T.Vector3(...p).normalize())));
 function card(x,y,w,h,tint,z=1.38,d=.06){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),luminous(T,tint));
  m.position.fromArray(panel(x,y,z));m.quaternion.copy(rot);m.renderOrder=22+z;g.add(m);return m;
 }
 const sourcePts={VD:[-.09,.06,.02],'DC-A':[.33,.16,-.28],'DC-S':[.15,-.34,.14],ATC:[.57,.14,.08],
  TOF:[.423,-.557,.11],CsI:[-.19,.25,-.79],LKr:[.05,.86,.27],MU:[0,-2.05,.1]};
 const socket=panel(2.51,.02);
 const slots=KEDR_SOURCES.map((id,i)=>{
  const y=(3.5-i)*.358,col=sourceColor[id],start=sourcePts[id],rack=panel(1.59,y);
  const a=panel(1.12,y*.9),b=panel(1.98,y),c=panel(2.27,y*.67);
  const signal=trace(T,g,3,.011,col,14,.86),bus=trace(T,g,3,.012,col,15,.88);
  signal.draw([start,a,rack]);bus.draw([b,c,socket]);
  const receive=card(1.73,y,.48,.259,0x324d68);
  card(1.555,y,.06,.19,col,1.428);
  const light=card(1.79,y,.255,.107,0x8da3b8,1.428);
  return {id,start,a,rack,b,c,signal,bus,receive,light,col};
 });
 const primary=card(1.57,1.65,.23,.15,steel),secondary=card(1.88,1.65,.23,.15,steel);
 card(2.52,.02,.38,1.59,base);
 const cells=slots.map((s,i)=>card(2.52,.02+(3.5-i)*.174,.225,.102,steel,1.44));
 const done=card(2.52,.96,.35,.17,steel);
 const pulses=dots(kit,g,12,.048,0xffbb27,28);
 mark('Readout','分组读出',panel(1.73,-1.24),'trigger');
 mark('Event builder','事例组装',panel(2.51,.96),'trigger');
 return (stage,f,s)=>{
  g.visible=stage==='trigger';if(!g.visible)return;
  const packets=[];
  primary.material.color.setHex(s.primary?0x00b798:steel);
  secondary.material.color.setHex(s.triggered?0x00b798:steel);
  done.material.color.setHex(s.built?0x00b798:steel);
  slots.forEach((v,i)=>{
   const has=s.fragments.some(p=>p.source===v.id);
   v.signal.mesh.visible=s.primary;v.bus.mesh.visible=s.triggered;
   v.light.material.color.setHex(has?v.col:0x9caec2);cells[i].material.color.setHex(has?v.col:0x8195a9);
   v.bus.mesh.material.opacity=has?.95:.23;
   if(s.primary&&!s.triggered)packets.push(mix(v.start,v.a,clamp((f-.18)/.2)));
   if(s.triggered&&!has){
    const t=clamp((f-.38)/(.068+.067*i));packets.push(t<.5?mix(v.b,v.c,t*2):mix(v.c,socket,2*t-1));
   }
  });
  kit.setParticles(pulses,packets);
 };
}

export function buildKedr(kit,root){
 const T=kit.THREE,hardware=makeBody(kit,root),signals=group(T,root,'KEDR synthetic signals');
 const labels=[];
 function mark(en,zh,p,id){
  const label=kit.label(en,p,root);Object.assign(label,{zh,chapter:id,stages:[id],visible:false});labels.push(label);
  return label;
 }
 mark('Vertex tubes','顶点探测管',[-.072,.048,-.166],'collision');
 mark('Drift chamber','漂移室',[-.343,.281,-.29],'tracking');
 mark('TOF','飞行时间',[-.38,-.589,.116],'tracking');
 mark('LKr','液氪量能器',[-.722,.52,-.411],'showers');
 mark('CsI','CsI 端盖',[.189,-.333,.754],'showers');
 const readout=makeDaq(kit,signals,mark);
 const neutralLabel=['LKr','CsI'].map(id=>mark('γ · '+id,'γ · '+id,[0,0,0],'reconstruction'));
 const hits=dots(kit,signals,320,.0063,0x00437c,18);
 const vertex=dots(kit,signals,40,.0042,0x27b499,18),atc=dots(kit,signals,16,.023,sourceColor.ATC,19);
 const tof=dots(kit,signals,12,.025,sourceColor.TOF,19);
 const seeds=dots(kit,signals,8,.014,0xf79716,18);
 const cells=dots(kit,signals,52,.024,0xef580c,20,.89);
 const shower=dots(kit,signals,240,.011,0xffb629,21,.89);
 const origin=dots(kit,signals,1,.014,0xe85228,23);
 const flash=dots(kit,signals,1,.028,0xf6a120,24,.4);
 const raw=Array.from({length:8},()=>{
  const trail=trace(T,signals,40,.0051,0,12);
  const head=dots(kit,signals,1,.014,0,25);
  return {trail,head};
 });
 const fit=Array.from({length:8},()=>trace(T,signals,52,.0084,0,17));
 const fitted=dots(kit,signals,8,.021,0x096c68,22);
 const light=dots(kit,signals,2,.037,0xffc442,22);
 const rendered={};
 function update(stage,f,s){
  s??=kedrState(stage,f);
  hardware.set(stage);signals.visible=active.includes(stage);
  for(const l of labels)l.visible=l.stages.includes(stage);
  for(const l of neutralLabel)l.visible=false;
  Object.assign(rendered,{trackerHits:s.trackerHits.length,cells:s.calo.length,fragments:s.fragments.length,
   assembled:s.built,fits:s.fits.length,neutral:s.clusters.length});
  if(!signals.visible)return;
  const rec=stage==='reconstruction',close=stage==='collision',adc=stage==='trigger';
  readout(stage,f,s);
  kit.setParticles(origin,[[0,0,0]]);origin.scale.setScalar(close?.66:1);
  kit.setParticles(flash,close&&f<.53?[[0,0,0]]:[]);
  flash.material.opacity=.56*(1-clamp(f/.53));flash.scale.setScalar(.23+2*clamp(f/.53));
  for(let i=0;i<raw.length;i++){
   const b=s.tracks[i],{trail,head}=raw[i];
   trail.mesh.material.color.setHex(hue(b.q));trail.mesh.material.opacity=adc?.4:.97;
   trail.draw(rec?null:b.points);
   head.material.color.setHex(hue(b.q));head.scale.setScalar(close?.46:1);
   head.position.fromArray(b.head);kit.setParticles(head,!rec&&!b.arrived?[[0,0,0]]:[]);
  }
  for(const [mesh,system]of [[vertex,'VD'],[hits,'DC'],[atc,'ATC'],[tof,'TOF']]){
   const marks=s.hits.filter(h=>h.system===system).map(h=>h.p);
   kit.setParticles(mesh,marks);mesh.material.opacity=rec?.74:1;
  }
  const deposits=s.calo.map(h=>h.p),spray=[];
  for(const h of s.calo){
   // Illustrative colour and shower depth. The actual energy is the
   // sum of neighbouring calibrated cells, never the number of dots.
   const dir=mul(h.p,1/Math.hypot(...h.p));
   const w=clamp((s.timeNS-h.t)/.87);
   for(let j=0;j<Math.ceil(Math.sqrt(h.energy)*12);j++){
    const t=(j+1)*.059*w;
    spray.push(add(h.p,add(mul(dir,t),polar(j*2.39,.022*j*w,j*.006*w))));
   }
  }
  kit.setParticles(cells,deposits);kit.setParticles(shower,rec?[]:spray);
  kit.setParticles(seeds,s.calo.filter(h=>h.layer===0).map(h=>h.p));
  for(const [i,t]of fit.entries()){
   const b=s.fits[i],c=s.clusters[i-6];
   t.mesh.material.color.setHex(hue(b?.q??0));t.draw(b?b.points:c?[[0,0,0],c.p]:null);
   if(c){const label=neutralLabel[c.system==='LKr'?0:1];label.visible=true;label.position.fromArray(c.p);}
  }
  kit.setParticles(fitted,s.fits.map(b=>b.points.at(-1)));
  kit.setParticles(light,s.clusters.map(c=>c.p));
 }
 update('overview',0);
 return {...hardware,signals,rendered,update};
}
