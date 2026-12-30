import {SPIN,spinState} from './vepp4m-spin.js';
import {sub,mix,sample} from './vepp4m-layout.js';
import {TAU,clamp,smooth,lerp,fraction} from './vepp4m-physics.js';
import {torus,changingLine} from './esrf-components.js';
const steel=0x9eb7c9,ink=0x28475f,blue=0x1976ee,green=0x009d65,teal=0x17888c,amber=0xf49b0b,copper=0xc68142,red=0xe95535,violet=0x9553c7;
const glass={transparent:true,opacity:.32,depthWrite:false};
const {source,plate,cell,mirror,fixed,ip,pb,gem,depolarizer:dep}=SPIN;
function mount(kit,parent,p,id){
 const g=new kit.THREE.Group();g.position.fromArray(p);g.userData.chapter=id;parent.add(g);return g;
}
function bright(m){
 Object.assign(m.material,{transparent:true,depthWrite:false,depthTest:false,toneMapped:false});
 m.renderOrder=12;return m;
}
function dot(kit,parent,r,color){
 const t=kit.THREE,m=bright(new t.Mesh(new t.SphereGeometry(r,14,9),new t.MeshBasicMaterial({color})));
 parent.add(m);return m;
}
function beam(kit,parent,color,cap=100){
 const path=changingLine(kit,color,parent,cap,.97);bright(path.mesh);path.mesh.renderOrder=10;return path;
}
function pointer(kit,parent,p,color,length){
 const a=kit.arrow(p,[0,1,0],length,color,parent);
 a.setLength(length,length*.27,length*.15);bright(a.line);bright(a.cone);return a;
}
function buildOptics(kit,hardware,signals){
 const g=mount(kit,hardware,source,'laser'),root=mount(kit,signals,source,'laser');
 const unit=([x])=>x-source[0],pp=unit(plate),pc=unit(cell);
 kit.box(1.13,-.222,0,3.54,.063,.65,ink,g);
 kit.box(1.13,-.179,0,3.54,.024,.62,steel,g);
 for(const side of [-1,1])kit.box(1.08,-.153,side*.206,3.28,.03,.044,ink,g);
 kit.box(-.25,0,0,.54,.24,.31,teal,g);
 for(let i=0;i<8;i++)kit.box(-.46+i*.051,.128,0,.024,.027,.29,steel,g);
 kit.cylinder(.03,0,0,.079,.095,ink,g,'x');torus(kit,g,.081,.04,.011,copper);
 for(const [x,r,c] of [[pp,.134,teal],[pc,.155,ink],[1.94,.101,teal],[2.25,.134,teal]]){
  kit.box(x,-.139,0,.072,.076,.1,steel,g);
  torus(kit,g,x,r,.015,c);
  kit.cylinder(x,0,0,r-.012,.018,0x4ab7c8,g,'x',glass);
 }
 for(const s of [-1,1]){
  kit.box(pc,0,s*.14,.25,.165,.035,ink,g);
  kit.box(pc,s*.127,0,.26,.025,.19,copper,g);
 }
 kit.box(pc,-.057,-.226,.286,.147,.108,ink,g);
 for(const p of [mirror,fixed]){
  const m=mount(kit,hardware,p,'laser');
  kit.box(0,-.235,0,.33,.083,.32,ink,m);
  kit.cylinder(0,-.11,0,.046,.2,steel,m);
  kit.box(0,0,0,.36,.226,.03,teal,m).rotation.y=-Math.PI/4;
 }
 const route=[source,mirror,fixed,ip];
 const line=kit.line(route,green,signals,.62);
 const wave=beam(kit,root,green,174),field=pointer(kit,root,[1.76,0,0],violet,.122);
 const pulse=bright(kit.particles(50,.023,green,signals));
 const dist=[0];for(let i=1;i<4;i++)dist.push(dist.at(-1)+Math.hypot(...sub(route[i],route[i-1])));
 function along(d){
  const k=d<=dist[1]?0:d<=dist[2]?1:2;
  return mix(route[k],route[k+1],fraction(d,dist[k],dist[k+1]));
 }
 function update(stage,f,s){
  line.visible=stage==='laser'||stage==='compton'&&!s.scattered;
  wave.mesh.visible=root.visible=pulse.visible=stage==='laser';
  if(!root.visible)return;
  // A traveling E-vector on the bench, initially linear. Downstream of
  // the quarter-wave plate the transverse components have a 90° lag.
  const electric=x=>{
   const a=TAU*1.82*x-s.phase,k=x<pp?0:x<pc?1:s.helicity;
   return [x,.078*Math.cos(a),.078*k*Math.sin(a)];
  };
  wave.set(sample(u=>electric(.084+2.55*u),170));
  const [,y,z]=electric(1.76);field.setDirection(new kit.THREE.Vector3(0,y,z).normalize());
  const points=[];
  for(const time of [0,.38,.67]){
   const u=(f-time)/.33;
   if(u<0||u>1)continue;
   for(let j=0;j<50;j++)points.push(along(Math.max(0,dist[3]*u-.028*j)));
  }
  kit.setParticles(pulse,points);
 }
 return {wave:wave.mesh,update};
}
function buildScattering(kit,signals){
 const electron=dot(kit,signals,.112,blue),gamma=dot(kit,signals,.099,amber),laser=dot(kit,signals,.088,green);
 const trace=beam(kit,signals,blue,95),ray=beam(kit,signals,amber,3),recoil=bright(kit.particles(88,.028,blue,signals));
 const trail=bright(kit.particles(105,.028,amber,signals));
 function update(stage,f,s){
  const on=stage==='compton';
  electron.visible=trace.mesh.visible=recoil.visible=on;
  laser.visible=on&&!s.scattered;gamma.visible=ray.mesh.visible=trail.visible=on&&s.scattered;
  if(!on)return;
  const scale=1-.93*smooth((f-.91)/.09);
  electron.position.fromArray(s.electron);electron.scale.setScalar(scale);
  if(laser.visible)laser.position.fromArray(s.laser);
  const pts=sample(t=>spinState('compton',f*t).electron,82);
  trace.set(pts);kit.setParticles(recoil,pts);
  if(gamma.visible){
   gamma.position.fromArray(s.gamma);gamma.scale.setScalar(scale);
   ray.set([ip,s.gamma]);kit.setParticles(trail,sample(u=>mix(ip,s.gamma,u),101));
  }
 }
 return {electron,gamma,update};
}
function buildGEM(kit,hardware,signals){
 const g=mount(kit,hardware,pb,'gem'),root=mount(kit,signals,pb,'gem'),T=kit.THREE;
 // The Pb converter is 12 mm thick. Layer separations are opened up for display.
 const lead=kit.box(0,0,0,.012,.05,.143,0x617487,g,{...glass,opacity:.58});
 const positions=[-.021,-.031,-.041],foils=[];
 for(const x of positions){
  foils.push(kit.box(x,0,0,.0007,.044,.133,copper,g,{...glass,opacity:.53}));
  for(const k of [-1,1]){
   kit.box(x,.023*k,0,.0016,.003,.138,ink,g);
   kit.box(x,0,k*.068,.0016,.044,.003,ink,g);
  }
  for(let i=-6;i<=6;i++)kit.box(x,0,i*.01,.001,.041,.00034,teal,g);
 }
 kit.box(-.051,0,0,.0016,.046,.136,0x21736c,g);
 for(let i=0;i<2;i++)for(const p of [-1,1]){
  kit.box(-.026,p*.028,(i-.5)*.136,.064,.003,.003,steel,g);
  kit.box(-.051,p*.028,0,.004,.004,.143,ink,g);
 }
 for(let i=0;i<9;i++)kit.box(-.053,-.028,(i-4)*.014,.003,.006,.009,copper,g);
 // Fine central readout has 32 columns of width 2 mm and 20 rows of height 1 mm.
 const pads=new T.InstancedMesh(new T.BoxGeometry(.0003,.000925,.00191),new T.MeshBasicMaterial(),640);
 pads.frustumCulled=false;root.add(pads);
 const matrix=new T.Matrix4(),c=new T.Color(),cool=new T.Color(0x146ae0),hot=new T.Color(0xf15126),base=new T.Color(0xdeedf3);
 for(let i=0;i<640;i++){
  pads.setMatrixAt(i,matrix.makeTranslation(gem[0]-pb[0]-.0004,(Math.floor(i/32)-9.5)*.001,(i%32-15.5)*.002));
  pads.setColorAt(i,base);
 }
 const edge=new T.InstancedMesh(new T.BoxGeometry(.0003,.00184,.00386),new T.MeshStandardMaterial({color:0x86a5b2}),480);
 let k=0;
 for(let j=0;j<20;j++)for(let i=0;i<32;i++){
  const y=(j-9.5)*.002,z=(i-15.5)*.004;
  if(Math.abs(y)<.01&&Math.abs(z)<.032)continue;
  edge.setMatrixAt(k++,matrix.makeTranslation(-.0524,y,z));
 }
 edge.count=k;g.add(edge);
 const phot=dot(kit,root,.00195,amber),pair=[blue,red].map(color=>dot(kit,root,.0014,color));
 const gain=positions.map((x,i)=>bright(kit.particles(6*3**i,.00081,teal,root)));
 const inbound=beam(kit,root,amber,2),branches=[blue,red].map(c=>beam(kit,root,c,2));
 function update(stage,f,s){
  root.visible=stage==='gem';pads.visible=root.visible&&f>=.35;
  if(!root.visible)return;
  // Show one converting photon before accumulating the helicity samples.
  const t=fraction(f,0,.09),u=fraction(f,.09,.18);
  phot.visible=f<.09;phot.position.set(.057*(1-t),0,0);
  inbound.set(f<.35?[[.057,0,0],phot.position.toArray()]:[]);
  const converted=f>=.09&&f<.35;
  for(let i=0;i<2;i++){
   const p=[-.021*u,(2*i-1)*u*.004,(2*i-1)*u*.004];
   pair[i].visible=converted;pair[i].position.fromArray(p);
   branches[i].set(converted?[[0,0,0],p]:[]);
  }
  gain.forEach((m,i)=>{
   const a=positions[i],points=[];
   if(s.gainLayers>i&&f<.5){
    const frac=fraction(f,.18+.06*i,.24+.06*i);
    for(let n=0;n<m.userData.capacity;n++){
     const sign=n%2?1:-1,r=.0006*(1+i)*Math.sqrt(n/m.userData.capacity),ang=n*2.39996;
     points.push([a-(.01*frac*(.63+.37*Math.sin(n)**2)),sign*.004+r*Math.sin(ang),sign*.004+r*Math.cos(ang)]);
    }
   }
   kit.setParticles(m,points);
  });
  if(!pads.visible)return;
  const fade=smooth((f-.36)/.39);
  for(let i=0;i<640;i++){
   const bin=s.profile[Math.floor(i/32)],x=(i%32-15.5)*2;
   const shift=x-bin.yMM*.55;
   const val=Math.exp(-.5*(shift/7.1)**2);
   const count=s.counts.left>0?5.8*bin.left/s.counts.left:0;
   const strength=lerp(count,Math.abs(bin.difference)*246,fade)*val;
   pads.setColorAt(i,c.copy(base).lerp(fade>.5&&bin.difference<0?cool:hot,clamp(strength)));
  }
  pads.instanceColor.needsUpdate=true;
 }
 return {gain,pads,pair,lead,foils,update};
}
function buildDepolarizer(kit,hardware,signals){
 const g=mount(kit,hardware,dep,'depolarize'),root=mount(kit,signals,dep,'depolarize');
 const plates=[];
 for(const a of [-1,1]){
  plates.push(kit.box(0,.023*a,0,.8,.006,.118,copper,g));
  for(const z of [-1,1])kit.box(0,.03*a,.055*z,.8,.007,.01,ink,g);
  for(const x of [-.32,.32]){
   kit.cylinder(x,.065*a,0,.019,.082,steel,g);
   kit.cylinder(x,.105*a,0,.038,.024,ink,g);
   for(const h of [.044,.06,.076])kit.cylinder(x,h*a,0,.025,.007,0xdbe6ee,g);
  }
 }
 const fields=Array.from({length:11},(_,i)=>pointer(kit,root,[(i-5)*.069,-.016,0],violet,.032));
 const spins=Array.from({length:15},(_,i)=>pointer(kit,root,[0,0,0],teal,.021));
 const bunch=bright(kit.particles(50,.0043,blue,root));
 kit.line([[-.65,0,0],[.65,0,0]],blue,root,.44);
 const v=new kit.THREE.Vector3();
 function update(stage,f,s){
  root.visible=stage==='depolarize';fields.forEach(a=>a.visible=root.visible);
  if(!root.visible)return;
  // Slow the RF carrier separately from the frequency sweep and the ring clock.
  const amp=Math.sin(TAU*f*12.5),x0=lerp(-.52,.52,(f*5.25)%1);
  for(const [i,a] of fields.entries()){
   const len=.033*Math.abs(amp)*Math.cos(.185*(i-5));
   a.visible=len>.001;if(!a.visible)continue;
   a.position.y=-len*.5*Math.sign(amp);a.setDirection(v.set(0,Math.sign(amp),0));
   a.setLength(len,.25*len,.17*len);
  }
  kit.setParticles(bunch,Array.from({length:50},(_,i)=>[
   x0+.22*(i/49-.5),.004*Math.sin(2.4*i),.003*Math.cos(2.4*i)]));
  for(const [i,a]of spins.entries()){
   const phi=TAU*(i/15+f*2.7),P=s.polarization,r=Math.sqrt(1-P*P);
   a.position.set(x0+(i-7)*.016,0,.006);
   a.setDirection(v.set(r*Math.cos(phi),P,r*Math.sin(phi)));
  }
 }
 return {fields,plates,spins,update};
}

export function buildSpin(kit){
 const hardware=new kit.THREE.Group(),signals=new kit.THREE.Group();
 kit.equipment.add(hardware);kit.beam.add(signals);
 const optics=buildOptics(kit,hardware,signals),scatter=buildScattering(kit,signals);
 const stack=buildGEM(kit,hardware,signals),rf=buildDepolarizer(kit,hardware,signals);
 const surfaces=[];
 for(const g of hardware.children)g.traverse(m=>{
  if(m.material)surfaces.push({chapter:g.userData.chapter,m:m.material,opacity:m.material.opacity,depth:m.material.depthWrite,trans:m.material.transparent});
 });
 let last;
 function update(stage,f=0,state){
  const s=state??spinState(stage,f);
  if(stage!==last){
   const full=['overview','polarization','ramp'].includes(stage);
   for(const {chapter,m,opacity,depth,trans}of surfaces){
    const show=full||chapter===stage||(stage==='compton'&&chapter!=='depolarize');
    m.opacity=opacity*(show?1:.068);m.depthWrite=show&&depth;m.transparent=trans||!show;
    m.needsUpdate=true;
   }
   last=stage;
  }
  for(const o of [optics,scatter,stack,rf])o.update(stage,f,s);
 }
 update('overview');
 return {hardware,signals,wave:optics.wave,gamma:scatter.gamma,electron:scatter.electron,gain:stack.gain,pads:stack.pads,pair:stack.pair,spins:rf.spins,fields:rf.fields,plates:rf.plates,update};
}
