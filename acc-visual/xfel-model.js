import {switchFrame,trainPosition} from './xfel-switchyard.js';
import {MODULES,UNDULATORS,BC,ROUTES,linacPoint,routePoint,sample,tangent,packet,clamp,mix,compressionPacket,compressionEnergy,opticalPoint,experimentPoint,chirpDelta} from './xfel-layout.js';
import {felState} from './xfel-fel.js';
import {harmonicVoltage} from './xfel-physics.js';
import {C,buildAccelerator,buildUndulators,buildDistribution,align,torus,changingLine} from './xfel-components.js';
import {buildExperiment} from './xfel-experiment.js';
export function buildXFEL(kit){
 const {THREE}=kit,groups={};for(const name of ['gun','A1','AH1','linac','transport','sase1','sase2','sase3','optics','experiment','context']){groups[name]=new THREE.Group();groups[name].name=name;kit.equipment.add(groups[name]);}
 const label=(en,zh,p,parent,stages)=>{const l=kit.label(en,p,parent);l.zh=zh;l.stages=stages;return l;};
 const accelerator=buildAccelerator(kit,groups,label),undulators=buildUndulators(kit,groups,label),distribution=buildDistribution(kit,groups,label),experiment=buildExperiment(kit,groups,label);
 const gun=groups.gun;gun.position.set(0,3,0);gun.userData.component='GUN5 RF photogun';
 const cathode=kit.cylinder(0,0,0,.34,.09,0xc69776,gun,'x');
 // Open half-cell and full-cell silhouette, with a clear beam aperture.
 for(const [x,r]of [[.42,.52],[1.1,.62],[1.8,.28]]){const shell=new THREE.Mesh(new THREE.SphereGeometry(r,24,16,Math.PI,Math.PI),new THREE.MeshStandardMaterial({color:0xc5a67f,metalness:.6,roughness:.3,side:THREE.DoubleSide}));shell.position.x=x;shell.scale.x=.63;gun.add(shell);torus(kit,gun,x,r,.035,0xe1c8a2);}
 kit.box(.9,-.9,0,2.5,.18,1.4,0xb6c8d8,gun);const laserSource=kit.box(-.6,.8,2.8,.7,.55,1.2,0x8f80b7,gun);
 label('GUN5 · laser photocathode','GUN5 · 激光光阴极',[.6,1.5,0],gun,['overview','gun']);label('UV laser','紫外激光',[-.6,1.6,2.8],gun,['gun']);label('e⁻','电子 e⁻',[2,.8,0],gun,['gun']);
 // Pale schematic corridors give the kilometre-scale overview a readable footprint.
 const board=kit.box(225,-5.6,0,454,.08,112,0xf4f7fb,groups.context);board.material.dispose();board.material=new THREE.MeshBasicMaterial({color:0xf4f7fb,transparent:true,opacity:.18,depthWrite:false});
 const corridor=(points,color,width)=>{const m=kit.pipe(points.map(p=>[p[0],0,p[2]]),width,color,groups.context);m.material.dispose();m.material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.20,depthWrite:false});m.scale.y=.06;m.position.y=-1.5;return m;};
 corridor(sample(u=>linacPoint(258*u),100),0x6c9db9,1.6);for(const name of ['north','south','t4'])corridor(sample(u=>routePoint(name,u),80),name==='south'?0x9d81b6:0x5399b1,1.5);
 for(const u of UNDULATORS)kit.box((u.start+u.end)/2,-1.1,u.z,u.end-u.start,.12,3.2,u.id==='sase2'?0xd6cce6:0xc8e0eb,groups.context,{metalness:0,roughness:1});
 // Spatial landmarks, without an invented geographic compass or facility survey.
 label('DESY · injector & linac','DESY · 注入器与直线加速器',[113,3,9],groups.context,['overview']);label('Schenefeld · experiment hall','Schenefeld · 实验大厅',[437,7,0],groups.context,['overview']);
 const electrons=kit.particles(600,.055,C.electron,kit.beam),photons=kit.particles(220,.06,C.photon,kit.beam),laser=kit.particles(50,.06,C.laser,kit.beam),tracks=Array.from({length:8},()=>changingLine(kit,C.electron,kit.beam,500,.64)),wave=changingLine(kit,C.photon,kit.beam,400,.9),laserLine=changingLine(kit,C.laser,kit.beam,60,.7),rfCurve=changingLine(kit,0xe2a335,kit.beam,180,.8),linearCurve=changingLine(kit,0x5189b9,kit.beam,180,.8);
 const beacons=kit.particles(6,.74,C.electron,kit.beam),traces=Array.from({length:6},()=>changingLine(kit,C.electron,kit.beam,45,.9));
 beacons.material.depthTest=false;beacons.material.depthWrite=false;beacons.renderOrder=10;
 const field=kit.arrow([1,3,.15],[-1,0,0],.65,C.photon,kit.beam);
 const materialGroups=[];for(const [name,g]of Object.entries(groups))g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materialGroups.push({m,name,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});
 let lastStage='';
 return {groups,accelerator,undulators,distribution,experiment,electrons,photons,beacons,update({stage,local:t=0}){
  if(lastStage!==stage){lastStage=stage;const active=stage==='overview'?Object.keys(groups):stage==='gun'?['gun']:stage==='cavity'?['A1']:stage==='chirp'?['A1','AH1']:stage==='compression'||stage==='linac'?['linac','AH1']:stage==='distribution'||stage==='separation'?['transport','sase1','sase2','sase3','optics']:stage==='undulator'||stage==='sase'?['sase1']:stage==='optics'?['optics','experiment']:['experiment'];
   for(const {m,name,opacity,transparent,depthWrite}of materialGroups){const dim=!active.includes(name);m.opacity=dim?.045:opacity;m.transparent=dim||transparent;m.depthWrite=dim?false:depthWrite;m.needsUpdate=true;}
  }
  traces.forEach(l=>l.set([]));kit.setParticles(beacons,[]);
  distribution.kicker.update(null);
  tracks.forEach(l=>l.set([]));wave.set([]);laserLine.set([]);rfCurve.set([]);linearCurve.set([]);let ep=[],pp=[],lp=[];
  field.visible=stage==='gun'&&t>=2;accelerator.fields.forEach(a=>{a.visible=stage==='cavity'&&a.userData.section==='A1'||stage==='chirp'&&a.userData.section==='AH1';if(a.visible){const x=stage==='cavity'?mix(4,16,clamp(t/16)):mix(16,29,clamp(t/14)),phase=Math.cos(Math.PI*(x-a.userData.x)/a.userData.pitch);a.setDirection(new THREE.Vector3(-Math.sign(phase)||-1,0,0));a.setLength(a.userData.pitch*(.25+.5*Math.abs(phase)),a.userData.pitch*.24,a.userData.pitch*.18);}});
  undulators.uppers.forEach((u,i)=>u.position.y=i===0&&['undulator','sase'].includes(stage)?1.2:0);
  cathode.material.emissive.setHex(stage==='gun'&&t>1.8&&t<4?0xa65d2d:0);
  if(stage==='gun'){
   const f=clamp(t/2),a=[-.6,3.8,2.8],b=[0,3,0];laserLine.set([a,a.map((v,i)=>mix(v,b[i],f))]);if(t<=2)for(let i=0;i<18;i++){const q=clamp(f-i*.012);lp.push(a.map((v,j)=>mix(v,b[j],q)));}
   if(t>=2){const center=[mix(.04,4,clamp((t-2)/10)),3,0];ep=packet(center,60,.3,.08);tracks[0].set([[0,3,0],center]);}
  }
  if(stage==='cavity'){
   const x=mix(4,16,clamp(t/16));ep=packet([x,3,0],60,.65,.06);tracks[0].set([[4,3,0],[x,3,0]]);
   // Alternating RF gap field with nine cells in each cavity visible behind the beam.
   wave.set(sample(u=>[5+u*9,3+.23*Math.sin(u*16*Math.PI-t*3),.03],180));
  }
  if(stage==='chirp'){
   const f=clamp(t/14),x=mix(16,29,f);ep=packet([x,0,0],72,2.8,.07).map(([xx,y,z])=>{const p=linacPoint(xx);return [xx,p[1]+y,z];});
   // Fixed spatial comparison: fundamental curvature versus harmonic-linearised curvature.
   rfCurve.set(sample(u=>[17+u*6,4.9+1.7*(harmonicVoltage((u-.5)*1.2,false)-harmonicVoltage(0,false)),.1],120));
   linearCurve.set(sample(u=>[17+u*6,4.9+1.7*(harmonicVoltage((u-.5)*1.2,true)-harmonicVoltage(0,true)),.1],120));
  }
  if(stage==='compression'){
   ep=compressionPacket(t/18);for(const [i,delta]of [-.22,0,.22].entries())tracks[i].set(sample(u=>{const p=linacPoint(mix(32,44,u));p[1]/=1+delta;return p;},180));
  }
  if(stage==='linac'){const x=mix(48,248,clamp(t/20));ep=packet([x,0,0],60,.7,.07).map(([xx,y,z])=>[xx,linacPoint(xx)[1]+y,z]);kit.setParticles(beacons,[linacPoint(x)]);tracks[0].set(sample(u=>linacPoint(mix(48,x,u)),400));}
  if(stage==='linac'||stage==='separation'){beacons.setColorAt(0,new THREE.Color(C.electron));beacons.instanceColor.needsUpdate=true;}
  if(stage==='distribution'||stage==='overview'){
   const state=switchFrame(stage==='overview'?t%22:t),centers=[];
   distribution.kicker.update(state);
   for(const b of state.train){
    if(!b.p)continue;
    centers.push(b.p);
    // Follow each branch with a short train in arc order, even at the septa.
    ep.push(...Array.from({length:24},(_,i)=>trainPosition(b.target,Math.max(0,b.age-.001*i))));
    traces[b.id-1].set(sample(u=>trainPosition(b.target,Math.max(0,b.age-.7*(1-u))),40));
    beacons.setColorAt(centers.length-1,new THREE.Color(b.target==='tld'?0xdb7239:b.target==='sase2'?0x7041b3:0x1066db));
   }
   kit.setParticles(beacons,centers);
   if(beacons.instanceColor)beacons.instanceColor.needsUpdate=true;
   if(stage==='distribution')for(const [i,id]of ['south','north','t4','northDump','tld'].entries())tracks[i].set(sample(u=>routePoint(id,u),180));
  }
  if(stage==='undulator'){
   const x=mix(290,304,clamp(t/18));ep=packet([x,0,0],60,.105,.025).map(([xx,y,z])=>[xx,y,.18*Math.sin((xx-290)*Math.PI*5)+z]);
   tracks[0].set(sample(u=>{const xx=mix(290,x,u);return [xx,0,.18*Math.sin((xx-290)*Math.PI*5)];},300));
   // Radiation is born at earlier electron positions, then travels forward; none exists at t=0.
   for(let birth=1;birth<t;birth+=.7){const bx=290+14*birth/18,age=t-birth;for(const a of [-.025,0,.025])pp.push([bx+1.5*age,age*a*.5,.18*Math.sin((bx-290)*Math.PI*5)+age*a]);}
  }
  if(stage==='sase'){
   const f=clamp(t/24),state=felState(f),x=mix(304,334,f);for(let period=-1;period<=1;period++)for(let i=0;i<state.theta.length;i++){
    const q=state.theta[i]/(Math.PI*2),xx=x+.55*(period+q-Math.floor(q)-.5);ep.push([xx,.065*Math.sin(i*2.4),xx<332?.16*Math.sin((xx-290)*Math.PI*5)+.065*Math.cos(i*2.4):.065*Math.cos(i*2.4)]);
   }
   tracks[0].set(sample(u=>{const xx=x-2+4*u;return [xx,0,xx<332?.16*Math.sin((xx-290)*Math.PI*5):0];},240));
   if(t>0){wave.set(sample(u=>[x-1+6*u,(.018+.36*Math.sqrt(state.power))*Math.sin(u*12*Math.PI-t*3),.18],350));for(let i=0;i<Math.ceil(80*clamp(state.power/1.4));i++)pp.push([x+.2+i/16,.07*Math.sin(i*2.4),.08*Math.cos(i*2.4)]);}
  }
  if(stage==='separation'){
   const f=clamp(t/20),p=f<.72?routePoint('t4',f/.72):routePoint('northDump',(f-.72)/.28);ep=packet(p,40,.5,.06);kit.setParticles(beacons,[p]);
   if(t>0){const front=334+66*clamp(t/13);tracks[0].set(sample(u=>routePoint('t4',u),180));tracks[1].set(sample(u=>routePoint('northDump',u),80));wave.set([[334,0,0],[front,0,0]]);pp=packet([front,0,0],35,.8,.04);}
  }
  if(stage==='optics'){tracks[0].set([]);}
  kit.setParticles(electrons,ep);kit.setParticles(photons,pp);kit.setParticles(laser,lp);
  // Longitudinal colour encodes the deliberately magnified energy chirp.
  const color=new THREE.Color();for(let i=0;i<ep.length;i++){if(stage==='compression'||stage==='chirp'){const d=stage==='compression'?compressionEnergy(i):chirpDelta((i/(ep.length-1)-.5)*2.8);color.set(d>0?0x995bb5:0x1676c9);}else color.set(C.electron);electrons.setColorAt(i,color);}if(electrons.instanceColor)electrons.instanceColor.needsUpdate=true;
  experiment.update(stage,t);kit.labels.forEach(l=>l.visible=l.stages?.includes(stage)||false);
 }};
}
