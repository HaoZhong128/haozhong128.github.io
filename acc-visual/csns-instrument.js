import {C,pipe,changingLine} from './csns-components.js';
import {MODERATOR,SAMPLE,neutronPoint,detectorPoint,sample,packet} from './csns-layout.js';
import {GPPD,bankPathM,CHOPPERS,windowAngle,diffractionState,clamp,mix,tofMicroseconds} from './csns-physics.js';
export function buildGPPD(kit,groups,label){const {THREE}=kit,parent=groups.instrument,banks=[],choppers=[];
 pipe(kit,neutronPoint,parent,130,.16);const start=MODERATOR[2];
 for(const [i,d]of CHOPPERS.entries()){const n=i===3?2:1;for(let disk=0;disk<n;disk++){const g=new THREE.Group();parent.add(g);g.position.set(MODERATOR[0]+.7,MODERATOR[1],start+d+disk*.24);const geo=new THREE.RingGeometry(.16,1.13,48,1,Math.PI+.42,Math.PI*2-.84),mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:i===0?0x7b8b9e:0x9ba4ba,side:THREE.DoubleSide,metalness:.4,roughness:.45}));g.add(mesh);g.userData.distance=d+disk*.24;g.userData.disk=disk;kit.box(0,-1.5,0,2.8,.2,.8,0xcbd7e0,g);choppers.push(g);}label('T'+i,'T'+i,[MODERATOR[0]+1.8,MODERATOR[1]+1.6,start+d],parent,['tof']);}
 // Hollow focusing guide: accepted illustrative rays stay inside the channel.
 for(const side of [-1,1]){kit.box(MODERATOR[0]+side*.35,MODERATOR[1],start+20,.05,.8,11,0xc9d9e1,parent,{transparent:true,opacity:.28,depthWrite:false});kit.box(MODERATOR[0],MODERATOR[1]+side*.40,start+20,.7,.05,11,0xc9d9e1,parent,{transparent:true,opacity:.28,depthWrite:false});}
 kit.box(SAMPLE[0],SAMPLE[1]-.7,SAMPLE[2],3,.25,3,0xbdccd9,parent);const specimen=kit.cylinder(...SAMPLE,.20,.65,0xb29a79,parent);specimen.userData.component='synthetic powder sample';specimen.userData.chapter='diffraction';
 for(const bank of GPPD.angles){const g=new THREE.Group();g.position.set(...SAMPLE);g.userData.bank=bank;g.userData.chapter='diffraction';parent.add(g);for(let i=-8;i<=8;i++){const geo=new THREE.SphereGeometry(3*bankPathM(bank),4,2,Math.PI-.14,.28,(bank+i-.47)*Math.PI/180,.94*Math.PI/180),m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x29495f,side:THREE.DoubleSide,metalness:.2,roughness:.7}));m.rotation.x=Math.PI/2;g.add(m);}banks.push(g);const p=detectorPoint(bank);label('2θ = '+bank+'°','2θ = '+bank+'°',[p[0],p[1]+1.5,p[2]],parent,['overview','diffraction']);}
 const axis=neutronPoint(1);kit.cylinder(axis[0],axis[1],axis[2]+10,.45,1,0x738796,parent,'z');label('GPPD · BL18','GPPD · BL18',[SAMPLE[0]-2,SAMPLE[1]+2,SAMPLE[2]],parent,['overview','tof','diffraction']);label('30 m · moderator → sample','30 m · 慢化器 → 样品',neutronPoint(.57).map((v,i)=>v+(i===0?-2:0)),parent,['overview','tof']);
 const wavelengths=[1,2,4].map((l,i)=>kit.particles(20,.072,[0x087d9c,0x7254c2,0xcc7b27][i],kit.beam));
 const neutrons=kit.particles(180,.07,C.neutron,kit.beam),hits=kit.particles(150,.075,0xc386d1,kit.beam),paths=Array.from({length:9},()=>changingLine(kit,C.neutron,kit.beam,2,.45));
 return {banks,choppers,hits,neutrons,wavelengths,update(stage,t){
  let np=[],hp=[];paths.forEach(p=>{p.set([]);p.mesh.material.color.set(C.neutron);});
  const timeMS=stage==='tof'?clamp(t/20)*40:stage==='diffraction'?clamp(t/24)*40:0;
  for(const g of choppers)g.children[0].rotation.z=stage==='tof'||stage==='diffraction'?windowAngle(timeMS,g.userData.distance,g.userData.disk):0;
  for(const cloud of wavelengths)kit.setParticles(cloud,[]);
  for(const bank of banks)for(const strip of bank.children)strip.material.emissive.set(0);
 
  if(stage==='tof'){
   for(const [i,lambda]of [1,2,4].entries()){
    const arrival=tofMicroseconds(lambda,GPPD.primaryM)/1000,f=clamp(timeMS/arrival);
    if(timeMS<arrival+.85)kit.setParticles(wavelengths[i],packet(neutronPoint(f),[0,0,1],18,.32,.05));
    paths[i].mesh.material.color.set([0x087d9c,0x7254c2,0xcc7b27][i]);
    const tail=clamp((timeMS-2)/arrival);
    if(tail<1)paths[i].set([neutronPoint(tail),neutronPoint(f)]);
   }
  }
  if(stage==='diffraction'){
   const state=diffractionState(timeMS);
   for(const e of state.flying){
    const p=e.phase==='incident'?neutronPoint(e.fraction):SAMPLE.map((v,i)=>mix(v,detectorPoint(e.twoTheta,e.azimuth)[i],e.fraction));
    np.push(p);
    if(e.phase==='scattered')paths[e.bankIndex].set([SAMPLE,p]);
   }
   hp=state.records.map(e=>detectorPoint(e.twoTheta,e.azimuth,3*bankPathM(e.bank)-.06));
   for(const e of state.records){
    if(timeMS-e.arrivalMS>1.35)continue;
    const bank=banks[e.bankIndex],idx=Math.round(e.twoTheta-e.bank)+8;
    bank.children[idx].material.emissive.setHex(0xc97428);
    paths[3+e.bankIndex].mesh.material.color.set(0xd88120);
    paths[3+e.bankIndex].set([SAMPLE,detectorPoint(e.twoTheta,e.azimuth)]);
   }
  }
  kit.setParticles(neutrons,np);kit.setParticles(hits,hp);
 }};
}
