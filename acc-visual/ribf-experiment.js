import {align,torus,changingLine,openPipe,wheelHardware,slit,RIBF_COLORS as C} from './ribf-components.js';
import {clamp,smooth,DEG} from './ribf-physics.js';
import {demonstrationEvent,reconstructEvent,ppacPosition,pidRecords,FLIGHT_LENGTH,PLASTIC_OFFSET} from './ribf-pid.js';
import {FIRST_SPECIES,firstStageRay,productionState,ppacReadout,plasticReadout,musicReadout,identificationState,trackingDepth,focalFlight} from './ribf-experiment-state.js';
import * as L from './ribf-layout.js';
const at=(origin,d,[x,y,z])=>L.add(L.add(L.add(origin,d,x),[0,y,0]),[-d[2],0,d[0]],z);
const bodyMaterial=(THREE,color,opacity=1)=>new THREE.MeshStandardMaterial({color,metalness:.35,roughness:.45,transparent:opacity<1,opacity,depthWrite:opacity===1,side:THREE.DoubleSide});
function dipoleHardware(kit,parent,e){const {THREE}=kit,root=new THREE.Group(),poles=[];root.name=e.name;root.userData.part='separator-dipole';parent.add(root);const shape=new THREE.Shape(),pts=[];
 for(const side of [-1,1])for(let j=0;j<=32;j++){const u=side===-1?j/32:1-j/32,p=e.route.point(u),d=e.route.tangent(u),q=L.add(p,[-d[2],0,d[0]],side*.75);pts.push([q[0],-q[2]]);}pts.forEach((p,i)=>i?shape.lineTo(...p):shape.moveTo(...p));shape.closePath();
 for(const y of [-.9,.38]){const geo=new THREE.ExtrudeGeometry(shape,{depth:.52,bevelEnabled:false});geo.rotateX(-Math.PI/2);const pole=new THREE.Mesh(geo,bodyMaterial(THREE,0x789eb1));pole.position.y=y;pole.userData.part=y>0?'upper-pole':'lower-pole';root.add(pole);poles.push(pole);}
 for(const y of [-.99,.99])for(const side of [-1,1])kit.pipe(L.sample(u=>{const p=e.route.point(u),d=e.route.tangent(u);return L.add(L.add(p,[-d[2],0,d[0]],side*.63),[0,y,0]);},32),.07,0xbc9f80,root);
 const mid=e.route.point(.5);kit.box(mid[0],-1.35,mid[2],1.6,.3,1.6,0xc7d2d9,root);return {root,poles,element:e};
}
function tripletHardware(kit,parent,t){const {THREE}=kit,root=new THREE.Group(),quads=[];root.name=t.name;parent.add(root);for(const q of t.quads){const g=align(kit,root,q.position,q.direction),a=q.bore*L.SCALE,length=q.length*L.SCALE;g.userData.part='separator-quadrupole';for(let i=0;i<4;i++){const angle=i*Math.PI/2,y=Math.sin(angle),z=Math.cos(angle);kit.box(0,y*(a+.19),z*(a+.19),length*.9,y?.22:.36,z?.22:.36,t.name==='STQ1'?0xb9a185:0x8ca3b2,g);if(t.name!=='STQ1')kit.box(0,y*(a+.07),z*(a+.07),length*.8,.12,.12,0xb2bdc5,g);}for(const x of [-length/2,length/2])torus(kit,g,x,a+.40,.045,C.steel);quads.push(g);}
 const first=t.quads[0],last=t.quads.at(-1),start=first.route.point(0),end=last.route.point(1),center=L.lerp(start,end,.5),g=align(kit,root,center,t.direction),length=Math.hypot(...L.add(end,start,-1));const shell=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,length,24,1,true,0,Math.PI*1.55),bodyMaterial(THREE,t.name==='STQ1'?0xb5bfc7:0x9cbdc6,.18));shell.rotation.z=Math.PI/2;g.add(shell);kit.box(0,-1.15,0,length+.2,.16,1.7,0xc3d0d7,g);return {root,quads};
}
function wedgeHardware(kit,parent,name,depth=0){const {THREE}=kit,f=L.BIGRIPS.foci[name],root=align(kit,parent,L.separatorPoint(f.s+depth),f.direction),shape=new THREE.Shape();shape.moveTo(-.035,-.34);shape.lineTo(.035,-.34);shape.lineTo(.13,.34);shape.lineTo(-.035,.34);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:.6,bevelEnabled:false});geo.rotateX(-Math.PI/2);const plate=new THREE.Mesh(geo,bodyMaterial(THREE,0xaab8c4,.45));plate.position.y=-.3;root.add(plate);for(const y of [-.38,.38])kit.box(0,y,0,.28,.1,.85,0xbec8cf,root);return {root,plate};}
// Standard F5 includes a pair of horizontal W slit jaws. The 40 mm
// length is from the chamber sheet. Use ±75 mm in the drawing and
// keep their centres away from the double-PPAC planes and degrader.
function f5Aperture(kit,parent){
 const f=L.BIGRIPS.foci.F5,depth=-.102,gap=.075,root=align(kit,parent,L.separatorPoint(f.s+depth),f.direction);
 root.userData.chapter='timing';
 const jaws=[-1,1].map(side=>kit.box(0,0,side*(gap+.04)*L.SCALE,.04*L.SCALE,.52,.08*L.SCALE,0x516779,root));
 for(const y of [-.31,.31])kit.box(0,y,0,.15,.072,1.02,0x90a7ba,root);
 return {root,depth,gap,jaws};
}
function ppacHardware(kit,parent,focus){const {THREE}=kit,f=L.BIGRIPS.foci[focus],root=align(kit,parent,f.position,f.direction),units=[];
 for(const pairDepth of [-.25,.25])for(const split of [-.12,.12]){const localDepth=pairDepth*L.SCALE+split,g=new THREE.Group();g.position.x=localDepth;root.add(g);const cathodes=[],anodes=[];for(const [x,kind]of [[-.045,'x'],[0,'anode'],[.045,'y']]){const frame=new THREE.Group();frame.position.x=x;g.add(frame);for(const y of [-.27,.27])kit.box(0,y,0,.02,.035,.80,0xadbcc8,frame);for(const z of [-.40,.40])kit.box(0,0,z,.02,.57,.035,0xadbcc8,frame);const foil=kit.box(0,0,0,.002,.50,.76,kind==='anode'?0xe5c593:0x9cb5c6,frame,{transparent:true,opacity:.12,depthWrite:false});if(kind==='anode')anodes.push(foil);else{cathodes.push(foil);for(let j=0;j<24;j++){const a=(j/23-.5);if(kind==='x')kit.box(-.002,0,a*.74,.002,.50,.002,0xa4b2bb,frame);else kit.box(-.002,a*.48,0,.002,.002,.76,0xa4b2bb,frame);}}}
  for(const z of [-.4,.4])kit.box(-.045,.32,z,.12,.10,.10,0xa8a68c,g);for(const y of [-.27,.27])kit.box(.045,y,.46,.12,.10,.10,0xa8a68c,g);units.push({root:g,position:at(f.position,f.direction,[localDepth,0,0]),direction:f.direction,pairDepth,split,cathodes,anodes});
 }
 return {root,units,focus};
}
function plasticHardware(kit,parent,focus){const {THREE}=kit,f=L.BIGRIPS.foci[focus],position=L.separatorPoint(f.s+PLASTIC_OFFSET),root=align(kit,parent,position,f.direction),pmts=[];kit.box(0,0,0,.012,.3,.36,0x71b9c3,root,{transparent:true,opacity:.5,depthWrite:false});for(const side of [-1,1]){kit.box(0,0,side*.215,.045,.20,.07,0xbad5d7,root,{transparent:true,opacity:.35,depthWrite:false});const p=new THREE.Group();p.position.z=side*.40;root.add(p);kit.cylinder(0,0,0,.10,.30,0x8c9ba8,p,'z',{transparent:true,opacity:.20,depthWrite:false});for(let j=0;j<6;j++){const dy=j%2?.035:-.035,plate=kit.box(0,dy,side*(-.12+j*.045),.11,.065,.008,0xb6a988,p);plate.rotation.x=(j%2?1:-1)*.30;}pmts.push(p);}return {root,pmts,position,direction:f.direction};}
function musicHardware(kit,parent){const {THREE}=kit,f=L.BIGRIPS.foci.F7,position=L.separatorPoint(f.s+1.2),root=align(kit,parent,position,f.direction),anodes=[],cathodes=[],readouts=[];kit.box(0,0,0,1.85,.82,.82,0xb7cbd0,root,{transparent:true,opacity:.08,depthWrite:false});
 for(let i=0;i<25;i++){const anode=i%2===1,x=(i-12)*.02*L.SCALE,foil=kit.box(x,0,0,.002,.62,.62,anode?0xd5b17f:0x95adbf,root,{transparent:true,opacity:anode?.25:.13,depthWrite:false});foil.rotation.z=Math.PI/6;foil.userData.part=anode?'anode':'cathode';(anode?anodes:cathodes).push(foil);if(anode)kit.line([[x,.32,0],[x,.55,.15]],0xb89966,root,.6);}
 for(let i=0;i<6;i++){const x=(i-2.5)*.25,box=kit.box(x,.66,.15,.20,.12,.25,0xb9b8a5,root);box.userData.pair=[i*2,i*2+1];readouts.push(box);}for(const x of [-.97,.97])torus(kit,root,x,.45,.035,C.steel);return {root,position,direction:f.direction,anodes,cathodes,readouts};
}
export function buildRIBFExperiment(kit,g,label){const {THREE}=kit,target=wheelHardware(kit,g.target,L.F0,L.SEPARATOR.tangent(0),0x99b9b0,1.0),dipoles=L.BIGRIPS.dipoles.map(d=>dipoleHardware(kit,g.separator,d)),triplets=L.BIGRIPS.triplets.map(t=>tripletHardware(kit,g.separator,t)),wedges={F1:wedgeHardware(kit,g.separator,'F1'),F5:wedgeHardware(kit,g.detectors,'F5')};
 openPipe(kit,g.separator,L.SEPARATOR,.10);openPipe(kit,g.target,L.PRIMARY_DUMP,.12);const dump=align(kit,g.target,L.PRIMARY_DUMP.point(1),L.PRIMARY_DUMP.tangent(1));kit.cylinder(0,0,0,.32,.55,0x8b8375,dump,'x');kit.box(.2,-.65,0,.8,.35,1.0,0xa5adb4,dump);slit(kit,g.separator,L.BIGRIPS.foci.F2.position,L.BIGRIPS.foci.F2.direction,.06);
 wedges.F1.root.userData.chapter='degrader';wedges.F5.root.userData.chapter='timing';target.root.userData.chapter='production';
 const ppacs=Object.fromEntries(['F3','F5','F7'].map(f=>[f,ppacHardware(kit,g.detectors,f)])),plastics=Object.fromEntries(['F3','F7'].map(f=>[f,plasticHardware(kit,g.detectors,f)])),music=musicHardware(kit,g.detectors);
 const slit5=f5Aperture(kit,g.detectors);
 music.root.userData.chapter='ionization';for(const h of Object.values(plastics))h.root.userData.chapter='timing';for(const h of Object.values(ppacs))h.root.userData.chapter=h.focus==='F5'?'timing':'tracking';
 const end=L.BIGRIPS.foci.F7.s,F8=L.separatorPoint(end+11.3),delivery=L.straight(L.separatorPoint(end),F8);openPipe(kit,g.experiment,delivery,.11);for(const u of [.25,.66,.86]){const p=delivery.point(u);kit.cylinder(...L.add(p,[0,-.7,0]),.45,.22,0xc1cbd2,g.experiment);}
 // Downstream systems are separate destinations, deliberately not a serial chain.
 const branches={ZeroDegree:L.straight(F8,L.add(F8,[0,0,-18])),SAMURAI:L.bezier(F8,delivery.tangent(1),L.add(F8,[18,0,-8]),[1,0,0],7),OEDO:L.bezier(F8,delivery.tangent(1),L.add(F8,[-17,0,-10]),[-1,0,0],6),'Rare-RI Ring':L.bezier(F8,delivery.tangent(1),L.add(F8,[12,0,-23]),[1,0,0],9)};
 for(const [name,r]of Object.entries(branches)){openPipe(kit,g.context,r,.075);label(name,name,L.add(r.point(1),[0,1,0]),g.context,['overview','tagged-beam']);}
 label('F0 · production target','F0 · 生产靶',L.add(L.F0,[0,2,0]),g.target,['overview','production']);label('BigRIPS · F0 → F7','BigRIPS · F0 → F7',L.add(L.BIGRIPS.foci.F4.position,[4,3,0]),g.separator,['overview']);
 for(const name of ['F1','F2','F3','F5','F7']){const l=label(name+(name==='F1'?' · Al wedge':''),name+(name==='F1'?' · 铝楔形降能片':''),L.add(L.BIGRIPS.foci[name].position,[0,1.3,0]),g.separator,['overview','collection','degrader','separation','tracking','timing']);l.chapter=({F1:'degrader',F2:'separation',F3:'tracking',F5:'timing',F7:'tracking'})[name];}
 label('PPAC · delay signals','PPAC · 延迟线信号',L.add(L.BIGRIPS.foci.F3.position,[0,.9,0]),g.detectors,['tracking']);label('MUSIC · 12 anodes / 6 samples','MUSIC · 12 阳极／6 路采样',L.add(music.position,[0,1,0]),g.detectors,['ionization','identification']);label('F8 · tagged RI beam','F8 · 已标记核素束',L.add(F8,[0,1.6,0]),g.experiment,['overview','tagged-beam','records']);
 const fragments=kit.particles(260,.025,C.fragment,kit.beam),primary=kit.particles(120,.03,C.uranium,kit.beam),neutrons=kit.particles(45,.026,C.neutron,kit.beam),electrons=kit.particles(240,.009,C.electron,kit.beam),photons=kit.particles(120,.010,0xd6af49,kit.beam),signals=kit.particles(100,.012,0x5baf93,kit.beam),rejected=kit.particles(100,.025,0xb191a3,kit.beam);
 const traces=[C.fragment,C.uranium,C.fragment,0x83a3b4,0xd0ae65].map(c=>changingLine(kit,c,kit.beam,300,.75));const hardware={target,slit5,dipoles,triplets,wedges,ppacs,plastics,music,branches,F8,delivery};let state={};const event=demonstrationEvent(),record=reconstructEvent(event.measurement);
 const hit=(f,depth=0)=>{const p=record.positions[f];return L.detectorPoint(f,p.xMm,p.yMm,depth);};
 const rayPoint=(s,ion)=>{const q=firstStageRay(s,ion),d=L.separatorTangent(s),blend=smooth((s-L.BIGRIPS.foci.F2.s)/(L.BIGRIPS.foci.F3.s-.4-L.BIGRIPS.foci.F2.s)),x=L.mix(q.xMm,record.positions.F3.xMm-400*record.positions.F3.angle,blend),y=record.positions.F3.yMm*blend;return at(L.separatorPoint(s),d,[0,y/1000*L.SCALE,x/1000*L.SCALE]);};
 function measuredXY(s){const f=L.BIGRIPS.foci,p=record.positions;if(s<=f.F3.s)return {xMm:p.F3.xMm+(s-f.F3.s)*p.F3.angle*1000,yMm:p.F3.yMm};if(s>=f.F7.s)return {xMm:p.F7.xMm+(s-f.F7.s)*p.F7.angle*1000,yMm:p.F7.yMm};const [a,b]=s<f.F5.s?['F3','F5']:['F5','F7'],length=f[b].s-f[a].s,u=(s-f[a].s)/length,h0=2*u**3-3*u*u+1,h1=-2*u**3+3*u*u,ha=u**3-2*u*u+u,hb=u**3-u*u;return {xMm:h0*p[a].xMm+h1*p[b].xMm+1000*length*(ha*p[a].angle+hb*p[b].angle),yMm:L.mix(p[a].yMm,p[b].yMm,smooth(u))};}
 function measuredRay(s){const p=measuredXY(s);return at(L.separatorPoint(s),L.separatorTangent(s),[0,p.yMm/1000*L.SCALE,p.xMm/1000*L.SCALE]);}
 return {hardware,fragments,primary,neutrons,electrons,photons,signals,rejected,get state(){return state;},update(stage,t=0){
  let fp=[],up=[],np=[],ep=[],pp=[],sp=[],rp=[];state={stage,local:t};traces.forEach(l=>l.set([]));target.wheel.rotation.x=t*.7;dipoles.forEach(d=>d.poles[1].visible=stage==='overview');music.readouts.forEach(r=>r.material.emissive.setHex(0));
  for(const u of ppacs.F5.units)for(const a of u.anodes)a.material.emissive?.setHex(0);
  wedges.F5.plate.material.emissive.setHex(0);
  if(stage==='production'){
   const s=productionState(t);state.production=s;state.position=L.separatorPoint(s.s);if(!s.interacted)up=L.beamPacket(L.F0,L.separatorTangent(0),30,.2,.04);else{const a=s.fraction,p=state.position;fp=L.beamPacket(p,L.separatorTangent(s.s),25,.15,.025);const side=L.norm([1,.3,-.5]);fp.push(...L.beamPacket(L.add(p,side,a*.4),L.separatorTangent(s.s),15,.14,.024));np=[L.add(L.F0,[a*.8,a*.5,a*.3]),L.add(L.F0,[-a*.6,a*.35,-a*.7])];up=L.beamPacket(L.separatorPoint(.5*a),L.separatorTangent(0),18,.18,.032);}traces[0].set(L.sample(u=>L.separatorPoint(s.s*u),80));
  }
  if(stage==='collection'){
   const s=L.mix(.5,L.BIGRIPS.foci.F1.s-.08,clamp(t/18)),d=L.separatorTangent(s);state.position=L.separatorPoint(s);fp=L.beamPacket(state.position,d,45,.20,.04);traces[0].set(L.sample(u=>L.separatorPoint(.5+(s-.5)*u),180));const d1=L.BIGRIPS.dipoles[0],fraction=clamp((s-d1.s)/(d1.length+.467));state.primaryDumped=fraction>=1;if(s<d1.s)up=L.beamPacket(L.separatorPoint(s),d,20,.18,.035);else if(!state.primaryDumped)up=L.beamPacket(L.PRIMARY_DUMP.point(fraction),L.PRIMARY_DUMP.tangent(fraction),20,.18,.035);traces[1].set(L.sample(u=>L.PRIMARY_DUMP.point(fraction*u),100));
  }
  if(stage==='degrader'||stage==='separation'){
   const f1=L.BIGRIPS.foci.F1.s,f3=L.BIGRIPS.foci.F3.s,s=stage==='degrader'?t<12?f1-.08+.16*clamp(t/12):f1+.08+.72*clamp((t-12)/8):L.mix(f1+.8,f3-.4,clamp(t/18));state.position=rayPoint(s,FIRST_SPECIES[0]);state.rays=FIRST_SPECIES.map(ion=>firstStageRay(s,ion));for(const [i,q]of state.rays.entries()){if(q.blocked)continue;const p=rayPoint(s,FIRST_SPECIES[i]);(q.accepted?fp:rp).push(...L.beamPacket(p,L.separatorTangent(s),16,.12,.018));}traces[0].set(L.sample(u=>rayPoint(L.mix(f1-.08,s,u),FIRST_SPECIES[0]),160));traces[2].set(L.sample(u=>rayPoint(L.mix(f1-.08,Math.min(s,L.BIGRIPS.foci.F2.s),u),FIRST_SPECIES[3]),160));
  }
  if(stage==='tracking'){
   const focus=ppacs.F3,unit=focus.units[0],m=event.measurement.ppac3[0],p=ppacPosition(m),read=ppacReadout(t-2,m),depth=trackingDepth(t);state.ppac=read;state.ppacSecond=ppacReadout((t-14)*2+2,event.measurement.ppac3[1]);state.position=measuredRay(L.BIGRIPS.foci.F3.s+depth);fp=L.beamPacket(state.position,L.BIGRIPS.foci.F3.direction,16,.075,.012);
   for(const [unit,m,read]of t<14?[[focus.units[0],event.measurement.ppac3[0],state.ppac]]:[[focus.units[2],event.measurement.ppac3[1],state.ppacSecond]]){const p=ppacPosition(m),y=p.yMm/1000*L.SCALE,z=p.xMm/1000*L.SCALE;for(let i=0;i<read.electronCount;i++){const a=i*2.399963;ep.push(at(unit.position,unit.direction,[-.04*(1-read.drift),y+.009*Math.sin(a),z+.009*Math.cos(a)]));}
   if(t>=7){for(const [key,endPoint]of [['tx1',[-.045,.32,-.40]],['tx2',[-.045,.32,.40]],['ty1',[.045,-.27,.46]],['ty2',[.045,.27,.46]]]){const start=key.startsWith('tx')?[-.045,.32,z]:[.045,y,.46],u=clamp(read.pulseNs/m[key]);sp.push(at(unit.position,unit.direction,L.lerp(start,endPoint,u)));}}
   }
   traces[0].set([hit('F3',-.4),state.position]);if(read.position&&state.ppacSecond.position)state.track=record.positions.F3;
  }
  if(stage==='timing'){
   const f5=focalFlight(t),start=L.BIGRIPS.foci.F3.s+PLASTIC_OFFSET,s=f5.s;
   state.position=measuredRay(s);fp=L.beamPacket(state.position,L.separatorTangent(s),22,.12,.02);
   state.timing={start:plasticReadout(t,event.measurement.plastic3),stop:plasticReadout((t-18)*2.5,event.measurement.plastic7),flightFraction:f5.progress,
    flightLengthM:2*FLIGHT_LENGTH,f5TimeNs:f5.afterRead?event.measurement.f5TimeNs:null,f5};
   if(Math.abs(f5.depth)<.40){
    wedges.F5.plate.material.emissive.setHex(f5.through>0&&f5.through<1?0x9c6112:0);
    for(const unit of ppacs.F5.units){
     const plane=unit.pairDepth+unit.split/L.SCALE,elapsed=f5.depth-plane;
     if(elapsed<0||elapsed>.143)continue;
     const u=elapsed/.143,p=measuredXY(L.BIGRIPS.foci.F5.s+plane);
     unit.anodes[0].material.emissive?.setHex(0x44aabc);
     for(let i=0;i<28;i++)ep.push(at(unit.position,unit.direction,[.04*(1-u),p.yMm*.003+Math.sin(i*3.8)*.049*u,p.xMm*.003+.054*u*Math.cos(i*4.927)]));
     for(const side of [-1,1])for(let j=0;j<7;j++)sp.push(at(unit.position,unit.direction,[-.047,.29,L.mix(p.xMm*.003,.4*side,clamp(u*1.37-j*.027))]));
    }
   }
   for(const [name,read]of [['F3',state.timing.start],['F7',state.timing.stop]]){if(!read.hit||read.timeNs!==null)continue;const h=plastics[name],p=record.positions[name];for(const side of [-1,1])for(let i=0;i<12;i++){const u=clamp(read.photonFraction+i*.013),z=L.mix(p.xMm/1000*L.SCALE,side*.23,u);pp.push(at(h.position,h.direction,[.003*Math.sin(i),.10*Math.sin(u*20+i),z]));}}
   for(const [name,read,age]of [['F3',state.timing.start,t],['F7',state.timing.stop,(t-18)*2.5]]){if(age<5||read.timeNs!==null)continue;const h=plastics[name],u=clamp((age-5)/3),dynode=u*5,j=Math.floor(dynode),v=dynode-j,y=L.mix(j%2?.035:-.035,(j+1)%2?.035:-.035,v);for(const side of [-1,1])for(let i=0;i<Math.ceil(read.pmtGain);i++){const a=i*2.399963;ep.push(at(h.position,h.direction,[.025*Math.sin(a),y+.008*Math.cos(a),side*(.40-.12+dynode*.045)+.006*Math.sin(a*2)]));}}
   traces[0].set(L.sample(u=>measuredRay(L.mix(start,s,u)),220));
  }
  if(stage==='ionization'){
   const p=measuredXY(L.BIGRIPS.foci.F7.s+1.2),read=musicReadout(t,event.measurement.musicMeV,{hitYM:p.yMm/1000,hitXM:p.xMm/1000});state.music=read;const s=L.BIGRIPS.foci.F7.s+(t<4?L.mix(.4,.96,t/4):t<8?L.mix(.96,1.44,(t-4)/4):L.mix(1.44,1.65,clamp((t-8)/14)));state.position=measuredRay(s);fp=L.beamPacket(state.position,music.direction,20,.10,.017);
   for(const c of read.carriers.slice(0,read.electronCount))ep.push(at(music.position,music.direction,[c.xM*L.SCALE,c.yM*L.SCALE,c.zM*L.SCALE]));
   read.channels.forEach((q,i)=>{music.readouts[i].material.emissive.setHex(0x4d3918);sp.push(at(music.position,music.direction,[(i-2.5)*.25,.74,.15]));});traces[0].set([L.separatorPoint(L.BIGRIPS.foci.F7.s+.4),state.position]);
  }
  if(stage==='identification'){
   state.identification=identificationState(t,event);state.position=measuredRay(L.BIGRIPS.foci.F7.s+1.65);if(state.identification.record)state.record=state.identification.record;fp=L.beamPacket(state.position,music.direction,18,.10,.018);for(let i=0;i<Math.min(6,Math.floor(t/3));i++)sp.push(at(music.position,music.direction,[(i-2.5)*.25,.74,.15]));
  }
  if(stage==='tagged-beam'){
   const u=clamp(t/18),s=L.BIGRIPS.foci.F7.s+L.mix(1.65,11.3,u);state.position=L.lerp(measuredRay(s),L.separatorPoint(s),smooth(u));state.record=record;fp=L.beamPacket(state.position,L.separatorTangent(s),24,.16,.02);traces[0].set([measuredRay(L.BIGRIPS.foci.F7.s+1.65),state.position]);
  }
  if(stage==='records'){state.records=pidRecords(t);state.position=F8;for(let i=0;i<9;i++){const u=(t*.23+i/9)%1;fp.push(...L.beamPacket(delivery.point(u),delivery.tangent(u),8,.12,.02));}}
  for(const [mesh,points]of [[fragments,fp],[primary,up],[neutrons,np],[electrons,ep],[photons,pp],[signals,sp],[rejected,rp]])kit.setParticles(mesh,points);
 }};
}
