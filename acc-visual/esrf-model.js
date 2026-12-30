import {ringPoint,cellPoint,cellMagnets,boosterPoint,linacPoint,transferPoint,transferHardware,pathTangent,sample,bunchPoints,INJECTION_U,BOOSTER_EXIT_U,RF_STATIONS,CELL_LENGTH,RING_RADIUS,beamlinePoint,ID_CELL,BOOSTER_CENTER,offsetRingPoint} from './esrf-layout.js';
import {boosterState,injectionState,storedOrbitPoint,rfState,clamp,gunState,linacState,latticeState,EBS_FLOW,rfGaps,ease} from './esrf-physics.js';
import {align,torus,beamPipe,changingLine,buildCell,singleCavity,buildBooster,buildTransport,buildKlystrons,halfCell,ESRF_COLORS as C} from './esrf-components.js';
import {buildID31} from './esrf-beamline.js';
export function buildESRF(kit){
 const {THREE}=kit,groups={},cells=[],rfCavities=[];
 for(const name of ['ring','booster','linac','tl1','tl2','rf','id31','context']){const g=new THREE.Group();g.name=name;kit.equipment.add(g);groups[name]=g;}
 const label=(en,zh,p,parent,stages)=>{const l=kit.label(en,p,parent);l.zh=zh;l.stages=stages;return l;};
 beamPipe(kit,ringPoint,groups.ring,640,.065);for(let i=1;i<=32;i++)cells.push(buildCell(kit,groups.ring,i));
 // Architectural annulus, not a second beam orbit.
 const hall=new THREE.Mesh(new THREE.RingGeometry(RING_RADIUS-3.5,RING_RADIUS+5.2,192),new THREE.MeshBasicMaterial({color:0xdce6ec,side:THREE.DoubleSide,transparent:true,opacity:.45}));hall.rotation.x=-Math.PI/2;hall.position.y=-1.4;groups.context.add(hall);
 for(let i=1;i<=32;i+=2){const p=cellPoint(i,0),text=String(i).padStart(2,'0');label(text,text,[p[0]*1.075,-1.2,p[2]*1.075],groups.context,['overview']);}
  beamPipe(kit,boosterPoint,groups.booster,460,.051);
  const booster=buildBooster(kit,groups.booster,label);
 beamPipe(kit,linacPoint,groups.linac,80,.1);
 const gun=align(kit,groups.linac,linacPoint(.035),pathTangent(linacPoint,.035));gun.userData.component='thermionic triode';
 const shell=new THREE.Mesh(new THREE.CylinderGeometry(.66,.66,1.8,32,1,true,Math.PI,Math.PI),new THREE.MeshStandardMaterial({color:0x9ab0c2,side:THREE.DoubleSide,metalness:.6,roughness:.35}));shell.rotation.z=Math.PI/2;gun.add(shell);
 const cathode=kit.cylinder(-.65,0,0,.35,.12,0xc66b43,gun,'x');
  const grid=[];for(let i=-3.5;i<=3.5;i++)grid.push(kit.box(-.1,i*.075,0,.022,.012,.57,0x8b9ca9,gun));
 torus(kit,gun,.5,.29,.1,0xbccbd4);torus(kit,gun,.83,.23,.06,0xbccbd4);
 const gunField=[];for(const y of [-.17,0,.17]){const a=kit.arrow([.44,y,.21],[-1,0,0],.47,0xe6a645,gun);a.setLength(.47,.097,.063);gunField.push(a);}
 const buncher=align(kit,groups.linac,linacPoint(.17),pathTangent(linacPoint,.17));
  for(let i=-2;i<=2;i++){halfCell(kit,buncher,i*.17,.251,.082);torus(kit,buncher,i*.17,.25,.017,0xe8b566);}
 for(const [start,end]of [[.30,.59],[.64,.94]]){const mid=(start+end)/2,g=align(kit,groups.linac,linacPoint(mid),pathTangent(linacPoint,mid)),len=(end-start)*18;g.userData.component='S-band accelerating structure';
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,len,24,1,true,Math.PI,Math.PI),new THREE.MeshStandardMaterial({color:0xd7ab70,side:THREE.DoubleSide,metalness:.55,roughness:.35}));tube.rotation.z=Math.PI/2;g.add(tube);
  for(let i=0;i<12;i++)torus(kit,g,(i/11-.5)*len,.35,.025,0xe9c998);kit.box(0,-.65,0,len,.16,.8,0xc5d2db,g);
 }
  const klystrons=buildKlystrons(kit,groups.linac);
  const linacFields=[];
  for(const [a,b] of [[.30,.59],[.64,.94]])for(let j=0;j<12;j++){
   const u=a+(b-a)*(j+.5)/12,p=linacPoint(u),v=pathTangent(linacPoint,u);
   const arrow=kit.arrow([p[0],.12,p[2]],v,.32,0xd67a10,kit.beam);
   linacFields.push({u,arrow,v:new THREE.Vector3(...v)});
  }
  const transports={};
  for(const name of ['tl1','tl2']){
   beamPipe(kit,u=>transferPoint(name,u),groups[name],160,.046);
   transports[name]=buildTransport(kit,groups[name],name,label);
  }
  for(const gap of rfGaps)rfCavities.push(singleCavity(kit,groups.rf,ringPoint(gap.u),pathTangent(ringPoint,gap.u),.42));
 // Contextual outgoing light lines are illustrative; ID31 below is the developed beamline.
 for(const cell of [2,8,12,16,20,24,28]){const p=cellPoint(cell,0),t=pathTangent(u=>cellPoint(cell,u),0),end=p.map((v,i)=>v+t[i]*14);kit.line([p,end],0xa5b8c4,groups.context,.48);const housing=align(kit,groups.context,end,t);kit.box(0,-.7,0,4,.8,2,0xd7e1e8,housing);}
 const beamline=buildID31(kit,groups.id31);
 const beam=kit.particles(140,.07,C.electron,kit.beam),stored=kit.particles(120,.05,0x69a6e8,kit.beam),sourceCloud=kit.particles(48,.055,C.electron,gun),energyLights=kit.particles(34,.058,0xcf567e,kit.beam);
 const track=changingLine(kit,C.electron,kit.beam,700,.8),envelopes=[changingLine(kit,0xd45c85,kit.beam,180,.9),changingLine(kit,0x16958c,kit.beam,180,.9)],bumpLine=changingLine(kit,0x9364bb,kit.beam,100,.8),fieldLine=changingLine(kit,0xe9a348,kit.beam,120,.8);
 label('Storage ring · 6 GeV','储存环 · 6 GeV',[0,1,RING_RADIUS],groups.ring,['overview','injection']);label('Booster · 200 MeV → 6 GeV','增强器 · 200 MeV → 6 GeV',[BOOSTER_CENTER[0],2,BOOSTER_CENTER[2]],groups.booster,['overview','booster']);
  const low=kit.particles(34,.058,0x12988c,kit.beam);
  const mark=(en,zh,p,stages,where=groups.ring)=>label(en,zh,p.map((v,i)=>v+(i===1?.74:0)),where,stages);
 label('Linac · 200 MeV','直线加速器 · 200 MeV',linacPoint(.55).map((v,i)=>v+(i===1?1.5:0)),groups.linac,['overview']);
 label('Heated cathode','热阴极',[-.65,.9,0],gun,['gun']);label('Pulsed grid','脉冲栅极',[-.1,-.9,0],gun,['gun']);label('Anode','阳极',[.55,.9,0],gun,['gun']);
 label('Buncher','聚束器',linacPoint(.17).map((v,i)=>v+(i===1?1.5:0)),groups.linac,['linac']);label('TL1 · selection & matching','TL1 · 选能与匹配',transferPoint('tl1',.5).map((v,i)=>v+(i===1?2:0)),groups.tl1,['overview']);label('TL2 · 6 GeV transfer','TL2 · 6 GeV 输运',transferPoint('tl2',.5).map((v,i)=>v+(i===1?2:0)),groups.tl2,['overview']);
 label('Cell 4 · injection','第 4 单元 · 注入',ringPoint(INJECTION_U).map((v,i)=>v+(i===1?2:0)),groups.tl2,['overview']);
  for(const [i,g] of klystrons.entries())label('35 MW · '+(i+1),'35 MW · '+(i+1)+' 号速调管',[0,1.7,-1.65],g,['linac']);
  for(const r of transports.tl1.filter(m=>m.type==='dipole'))mark(r.name+' · 15°',r.name+' · 15°',r.position,['capture']);
  mark('SE1 → SE2','SE1 → SE2 · 引出',transferPoint('tl2',.032),['injection']);
  mark('S1 · S2','S1 · S2 · 大气隔板',transferPoint('tl2',.956),['injection']);
  mark('S3 · in vacuum','S3 · 真空隔板',transferPoint('tl2',.997),['injection']);
  for(const r of transports.tl2.filter(m=>m.type==='kicker'))label(r.name,r.name,[0,-.65,0],r.g,['injection']);
  for(const m of cellMagnets(EBS_FLOW.cell).filter(m=>['LGB','DQ'].includes(m.type)))mark(m.name,m.name,m.position,['lattice']);
  for(const cell of RF_STATIONS)mark('C'+cell.cell+' · '+cell.count+' cavities','C'+cell.cell+' · '+cell.count+' 个腔',cellPoint(cell.cell,0),['rf'],groups.rf);
  const glow=(g,color,strength)=>g.traverse(o=>{if(o.material?.emissive){o.material.emissive.setHex(color);o.material.emissiveIntensity=strength;}});
  const marker=kit.particles(1,.17,0x185aad,kit.beam);
  const locator=kit.particles(1,1.93,0x185aad,kit.beam);
  // Keep a small core in the cavity bore, then a separate locator during the full-ring pan.
  const sizeParticles=(mesh,points,r)=>{
   const a=r/.07;mesh.scale.setScalar(a);kit.setParticles(mesh,points.map(p=>p.map(x=>x/a)));
  };
  const halo=(sign,s)=>{
   const u=s/16,p=transferPoint('tl1',u),a=pathTangent(v=>transferPoint('tl1',v),u);
   const dx=sign*.185*ease((s-3.4)/4.43);return [p[0]-a[2]*dx,0,p[2]+a[0]*dx];
  };
  const magnetGuide=[-1,1].map(sign=>sample(u=>{
   const state=latticeState(16*u);return offsetRingPoint(state.u,sign*state.offset);
  },172));
  const orbitGuide=sample(boosterPoint,420),linacGuide=sample(linacPoint,100);
  const tl1Guide=sample(u=>transferPoint('tl1',u),115),tl2Guide=sample(u=>transferPoint('tl2',u),160);
 const materialGroups=[];for(const [name,g]of Object.entries(groups)){g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materialGroups.push({m,name,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});}
 let lastStage='';
 return {groups,cells,rfCavities,beam,beamline,booster,transports,stored,grid,linacFields,update({stage,local:t=0}){
  if(lastStage!==stage){lastStage=stage;const active=stage==='overview'?Object.keys(groups):stage==='gun'||stage==='linac'?['linac']:stage==='capture'?['linac','tl1','booster']:stage==='booster'?['booster']:stage==='injection'?['booster','tl2','ring']:stage==='lattice'?['ring']:stage==='rf'?['ring','rf']:['ring','id31'];
   for(const {m,name,opacity,transparent,depthWrite}of materialGroups){const dim=!active.includes(name);m.opacity=dim?.07:opacity;m.transparent=dim||transparent;m.depthWrite=dim?false:depthWrite;m.needsUpdate=true;}
   for(let i=0;i<cells.length;i++)cells[i].group.traverse(o=>{if(!o.material)return;const dim=(stage==='lattice'&&i!==EBS_FLOW.cell-1)||['rf','undulator','optics','diffraction'].includes(stage);o.material.opacity=dim?.08:stage==='overview'||['lattice','injection'].includes(stage)?1:.07;o.material.transparent=dim||!['overview','lattice','injection'].includes(stage);o.material.depthWrite=!o.material.transparent;o.material.needsUpdate=true;});
  }
  let ep=[],sp=[],lights=[],cloud=[],green=[],pin=[];
  track.set([]);fieldLine.set([]);bumpLine.set([]);envelopes.forEach(e=>e.set([]));
  const firing=stage==='gun'?gunState(t):null;
  cathode.material.emissive.setHex(0xa13d0b);cathode.material.emissiveIntensity=firing?.hot||0;
  gunField.forEach(a=>a.visible=!!firing);grid.forEach(m=>m.material.color.setHex(firing?.open?0x18a886:0x8b9ca9));
  if(firing){
   for(let i=0;i<Math.floor(firing.hot*30);i++){
    const f=(t*.65+i/30)%1;cloud.push([-.58+Math.sin(Math.PI*f)*.196,Math.sin(i*2.4)*.19,Math.cos(i*2.4)*.19]);
   }
   ep=firing.points.map(([x,y,z])=>{const p=linacPoint(.035+x/18),v=pathTangent(linacPoint,.035);return [p[0]-v[2]*z,y,p[2]+v[0]*z];});
  }
  const ls=stage==='linac'?linacState(t):null;
  glow(buncher,0xae7616,ls?.phase==='buncher'?.76:0);
  klystrons.forEach((g,i)=>glow(g,0xd28a1a,ls?.phase===(i?'B':'A')?.66:0));
  for(const {arrow,v,u} of linacFields){
   arrow.visible=!!ls&&t>=4.5;
   if(!arrow.visible)continue;
   const e=Math.cos(2*Math.PI*(u-ls.u)/.114);
   arrow.setDirection(v.clone().multiplyScalar(e>0?-1:1));arrow.setLength(.32*Math.max(.11,Math.abs(e)),.072,.043);
  }
  if(ls){
   ep=ls.points;track.set(linacGuide);
   if(t<5)fieldLine.set(sample(s=>{const p=linacPoint(.10+s*.18);p[1]=.23*Math.sin(s*10-t*2.5);return p;},82));
  }
  if(stage==='capture'){
   const f=clamp(t/8),p=t<8?transferPoint('tl1',f):boosterPoint((t-8)*.25),tan=t<8?pathTangent(u=>transferPoint('tl1',u),f):pathTangent(boosterPoint,(t-8)*.25);
   ep=bunchPoints(p,tan,42,.038,.21);track.set(t<8?tl1Guide:orbitGuide);
   if(t<6)for(const [i,sign]of [-1,1].entries()){
    envelopes[i].set(sample(u=>halo(sign,3.2+u*4.63),84));
    const s=t*2;if(s>=3.2&&s<7.83)(i===0?lights:green).push(...bunchPoints(halo(sign,s),tan,12,.022,.11));
   }
   if(t>8.25)pin.push(p);
  }
  const ramp=stage==='booster'?boosterState(t):null;
  booster.dipoles.material.emissive.setHex(0x1669b3);booster.dipoles.material.emissiveIntensity=ramp?ramp.fieldFraction*.85:0;
  for(const {g,u} of booster.cavities)glow(g,0xe57806,ramp?1.6*Math.exp(-((Math.sin((ramp.turns-u)*Math.PI)/.19)**2)):0);
  for(const g of booster.pulsed){
   const active=g.name==='Ki'?stage==='capture'&&t>=7.65&&t<8.26:
   stage==='booster'&&t>(g.name==='Ke'?15.76:14.86)||stage==='injection'&&t<.62;
   glow(g,0x792f9e,active?.98:0);
  }
  if(ramp){
   ep=bunchPoints(ramp.position,pathTangent(boosterPoint,ramp.turns),42,.038,.21);track.set(orbitGuide);
   if(t<15.44)pin.push(ramp.position);
  }
  const inj=stage==='injection'?injectionState(t):null;
  for(const r of transports.tl2){
   if(r.type==='kicker')glow(r.g,0x77229c,inj?inj.bump:0);
   if(r.type==='septum'||r.type==='extract')glow(r.g,0xdd7805,inj?Math.exp(-(((t-8*r.u)/.18)**2)):0);
  }
  if(inj){
   const tan=t<8?pathTangent(u=>transferPoint('tl2',u),t/8):pathTangent(ringPoint,inj.u);
   ep=bunchPoints(inj.position,tan,42,.038,.21);
   if(t>11&&t<18.8)pin.push(inj.position);
   track.set(t<8?tl2Guide:sample(s=>ringPoint(inj.u-.07+.07*s),102));
   for(let j=0;j<7;j++){
    const u=inj.u+j/7;sp.push(...bunchPoints(storedOrbitPoint(u,t),pathTangent(ringPoint,u),j===0?26:8,.052,.17));
   }
   bumpLine.set(sample(s=>storedOrbitPoint(INJECTION_U+(s-.5)*.023,t),90));
  }
  if(stage==='lattice'){
   const l=latticeState(t),v=pathTangent(ringPoint,l.u);
   ep=bunchPoints(l.position,v,42,.038,.21);track.set(sample(s=>cellPoint(EBS_FLOW.cell,s),115));
   for(const [i,sign] of [-1,1].entries()){
    envelopes[i].set(magnetGuide[i]);
    if(l.disp>.055)(i===0?lights:green).push(...bunchPoints(offsetRingPoint(l.u,sign*l.offset),v,15,.027,.16));
   }
  }
  const rf=stage==='rf'?rfState(t):null;
  if(rf){
   ep=bunchPoints(rf.position,pathTangent(ringPoint,rf.u),42,.019,.15);
   if(rf.inTransit)pin.push(rf.position);
   track.set(sample(s=>ringPoint(rf.u+(.5-s)*(rf.inTransit?.088:.011)),108));
  }
  rfCavities.forEach((g,i)=>{
   const a=g.userData.gapField,gap=rf?.gaps[i];a.visible=!!rf&&!rf.inTransit&&gap.cell===rf.station;
   if(a.visible){
    a.setDirection(new THREE.Vector3(-Math.sign(gap.field)||-1,0,0));
    a.setLength(.49*Math.max(.17,Math.abs(gap.field)),.092,.059);
   }
   glow(g,0xe78815,gap?gap.lit:0);
  });
  if(stage==='overview')for(let j=0;j<9;j++){const u=t*.07+j/9;sp.push(...bunchPoints(ringPoint(u),pathTangent(ringPoint,u),7,.04,.15));}
  sizeParticles(beam,ep,rf ? .024 : .07);kit.setParticles(locator,rf?.inTransit?[rf.position]:[]);kit.setParticles(stored,sp);kit.setParticles(sourceCloud,cloud);
  kit.setParticles(energyLights,lights);kit.setParticles(low,green);kit.setParticles(marker,pin);beamline.update(stage,t);
  kit.labels.forEach(l=>{
   l.visible=l.stages?.includes(stage)||false;
   if(stage==='injection'&&l.visible){
    if(l.text.includes('SE1'))l.visible=t<1.38;
    else if(/^S[13]|^K\d/.test(l.text))l.visible=t>6.4&&t<10.5;
   }
   if(stage==='capture'&&l.visible)l.visible=l.text.startsWith('Ki')?t>5.2:t<6.55;
   if(stage==='optics'&&l.station!==undefined)l.visible=Math.abs(l.station-(7.9+t*25.1/18))<5.3;
   if(stage==='rf'&&l.visible)l.visible=!rf.inTransit&&l.text.startsWith('C'+rf.station+' ');
  });
 }};
}
