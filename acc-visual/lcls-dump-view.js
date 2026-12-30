import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {clamp,lerp,add,ease} from './lcls-time.js';
import {localToWorld} from './lcls-orbit.js';
import {dumpLines,screenImage,sliceAt,observed} from './lcls-dump.js';

const {navy,blue,teal,slate,silver,steel,brass}=colors;
const ink=0x044aaf,light=0xf2930e,late=0xad3d78,early=0x008778,reference=0x8251c9,cell=0xd47835;
const dXYZ=(d,s,y,z)=>localToWorld(d.path,s,[0,y,z]);
const px=.0235;
const onScreen=(d,x,y)=>dXYZ(d,d.screen.s,y*px,x*px);

export function buildDump(kit,root,mark=()=>{}){
 const {T,group,box,rod,flange,shell,post,trace,channel,pulse,glass}=tools(kit,root);
 const body=group('HXR · SXR / EBD',null),active=group('After module 47',null);
 const lines={};
 function branch(d){
  const {path,ph,stages,H}=d,id=k=>(H?'hd-':'sd-')+k;
  const base=group(path.branch+' dump line',null,[0,0,0],null,body);
  const moving=group(path.branch+' signal',null,[0,0,0],null,active);
  const rf=[],bends=[],quads=[],clear=[],upper=[];
  const place=(n,key,s)=>group(n,id(key),path.at(s),path.dir(s),base);
  const where=s=>s<d.cavities[0].a?'match':s<d.bends[0].a?'streak':s<d.bends[3].b?'bend':s<d.screen.s-.5?'dispersion':s<d.face.s-.12?'screen':'absorb';
  function drift(a,b){
   if(b<=a)return;
   const n=Math.ceil((b-a)/4.8);
   for(let i=0;i<n;i++){
    const s=lerp(a,b,(i+.5)/n),g=place('EBD vacuum',where(s),s);
    shell(g,.022,(b-a)/n,silver,.23);
    if(Math.abs(s-d.screen.s)<5)clear.push(g);
   }
  }
  // Electron and photon share the XTCAV bore. Each bend is open above
  // the electron orbit, so the straight X-ray axis cannot hit a yoke.
  let a=d.start;
  for(const b of d.bends){
   drift(a,b.a);
   const pipe=kit.pipe(series(14,u=>path.at(lerp(b.a,b.b,u))),.022,silver,base);
   Object.assign(pipe.material,glass(.25));pipe.userData.chapter=id('bend');a=b.b;
  }
  drift(a,d.face.s);
  const start=d.bends[1].a-ph.origin,axis=group('X-ray vacuum · '+d.branch,id('photon'),ph.at((65+start)/2),ph.dir(),base);
  shell(axis,.018,65-start,H?steel:teal,.27);
  for(const z of [start+6.8,start+14,start+23.2,63.8])flange(axis,z-(65+start)/2,.023,brass,.003);

  function deflector(m,g){
   const geo=new T.TorusGeometry(.043,.00314,5,18,Math.PI);
   const rings=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:cell,roughness:.38,metalness:.54}),d.cells);
   const tmp=new T.Object3D();
   // Real count of regular cells. Diameter and iris cutaway are enlarged.
   for(let i=0;i<d.cells;i++){
    tmp.position.set(0,0,(i/(d.cells-1)-.5)*(m.L-.018));tmp.rotation.set(0,0,Math.PI);
    tmp.updateMatrix();rings.setMatrixAt(i,tmp.matrix);
   }
   g.add(rings);
   const lid=rings.clone();lid.rotation.z=Math.PI;g.add(lid);upper.push(lid);
   shell(g,.045,m.L,brass,.115);box(g,0,-.058,0,.131,.023,m.L,slate);
   for(const n of sides){
    const z=n*(m.L/2-.044);
    flange(g,z,.047,brass,.008);flange(g,z+n*.039,.039,steel,.004);
    box(g,.073,.002,z,.068,.05,.073,brass);
    box(g,.112,.063,z,.041,.17,.064,cell);
    box(g,.112,.14,z,.067,.015,.093,navy);
   }
   for(const k of sides)rod(g,k*.064,-.025,0,.0065,m.L*.86,teal,'z');
   post(g,.18,.17,m.L*.49,-.081);
   rf.push(g);
  }
  for(const m of d.devices){
   const k=where(m.s),j=d.cavities.indexOf(m);
   const g=place(m.name,j===1?'kick':k,m.s);g.userData.device=m;
   if(m.kind==='Crab_Cavity'){deflector(m,g);continue;}
   if(m.kind==='Quadrupole'){
    for(const n of sides){
     box(g,n*.077,0,0,.054,.082,m.L*.92,teal);
     box(g,n*.128,0,0,.043,.105,m.L*.78,brass);
     box(g,n*.159,0,0,.023,.32,m.L,slate);
     box(g,0,n*.077,0,.08,.06,m.L*.92,navy);
     box(g,0,n*.13,0,.108,.041,m.L*.78,brass);
     box(g,0,n*.162,0,.296,.023,m.L,steel);
    }
    post(g,.177,.32,.19,-.19);quads.push(g);
   }else if(m.kind==='SBend'){
    for(const n of sides){
     box(g,n*.085,0,0,.082,.17,m.L*.95,n>0?blue:teal);
     box(g,n*.144,0,0,.041,.223,m.L*.85,brass);
     box(g,n*.194,-.075,0,.065,.415,m.L*.98,navy);
     for(const p of sides)box(g,n*.195,-.069,p*m.L*.326,.076,.354,.035,steel);
    }
    box(g,0,-.27,0,.46,.064,m.L,slate);post(g,.18,.35,m.L*.62,-.31);bends.push(g);
   }else if(m===d.screen){
    // The dark rectangle is an enlarged optical readout of the thin
    // screen, not an absorber in the central trajectory.
    for(const n of sides){
     box(g,n*.102,0,0,.014,.122,.024,slate);
     box(g,0,n*.057,0,.195,.009,.022,navy);
     for(const p of sides)rod(g,n*.102,p*.045,-.015,.0037,.007,brass,'z');
    }
    box(g,0,0,.001,.19,.104,.002,0x264767,glass(.37));
    box(g,0,.079,0,.061,.032,.031,steel);
    rod(g,0,.111,0,.019,.037,teal);flange(g,.033,.034,steel);
    post(g,.087,.16,.049,-.069);
   }else if(m.kind==='ECollimator'){
    for(const n of sides){
     box(g,n*.045,0,0,.034,.081,m.L||.049,slate);
     box(g,n*.028,0,0,.006,.058,(m.L||.049)*.82,brass);
    }
   }else if(m.kind==='Monitor'){
    for(const n of sides){
     box(g,n*.030,0,0,.009,.018,.034,brass);
     box(g,0,n*.03,0,.018,.009,.034,brass);
    }
    flange(g,0,.043,m.name.startsWith('RF')?teal:steel,.006);
   }
   if(m!==d.screen&&Math.abs(m.s-d.screen.s)<.49)clear.push(g);
  }
  const L=path.C-d.face.s;
  const dump=place(d.face.name+' · absorber','absorb',d.face.s);
  for(let j=0;j<10;j++){
   const z=(j+.5)*L/10;
   box(dump,0,-.105,z,.309,.18,L*.096,j%2?navy:slate);
   box(dump,.128,.022,z,.08,.21,L*.096,j%2?brass:cell);
   box(dump,0,0,z,.267,.285,L*.096,j%2?steel:slate,glass(.11));
  }
  for(const j of sides)rod(dump,j*.17,-.181,L/2,.025,L*.94,teal,'z');
  box(dump,0,-.232,L/2,.484,.063,L+.07,navy);post(dump,.15,.423,L*.62,-.28);
  box(dump,0,0,L+.035,.356,.39,.069,slate);
  const optical=trace(moving,[ph.at(0),ph.at(65)],light,.62);
  const eGuide=trace(moving,series(184,u=>path.at(lerp(d.start,d.face.s,u))),blue,.46);
  const et=channel(moving,ink,200,1,15),front=channel(moving,early,96,1,14),tail=channel(moving,late,96,1,14);
  const photons=channel(moving,light,96,1,17),rfWave=channel(moving,0x7652bb,220,.87,12);
  const shwr=channel(moving,0xeb5924,165,.91,16);
  const on=screenImage(d),off=screenImage(d,false);
  const record=channel(moving,ink,on.length,1,18),baseline=channel(moving,reference,off.length,.83,17);
  const detect=channel(moving,light,145,1,19),power=channel(moving,early,160,1,19);
  const cast=a=>a.map(q=>onScreen(d,q.x,q.y));
  const points=cast(on),archived=cast(off);
  const samples=series(138,(w,j)=>{const v=2*w-1;return {v,j,tr:sliceAt(d,v*62),phase:j*2.39996,r:Math.sqrt(frac(j*.7321))};});
  // Pulse positions and the two readout planes use the same slice model.
  function update(s){
   moving.visible=!!s;
   const key=s?.key;
   for(const o of upper)o.visible=!s||!['match','streak','kick','bend'].includes(key);
   for(const o of clear)o.visible=!s||Math.abs(s.s-d.screen.s)>.08;
   if(!s)return;
   const {s:x,distance:D,depth,u,image}=s;
   const view=key==='power'||key==='reference',streak=key==='streak'||key==='kick';
   eGuide.visible=optical.visible=!view&&image===0;
   for(const m of [et,front,tail,photons,rfWave,shwr,record,baseline,detect,power]){m.visible=false;m.count=0;}
   const size=clamp(D*.0046,.001,.055);
   if(!view&&s.survival>0&&image<1){
    const beam=[[],[],[]],span=clamp(.079*D,.008,.47)*(1-.81*image);
    const smear=clamp(D*.010,.0014,.024)*(1-.8*image);
    const mag=lerp(streak?115:26,px*1000,image),vGain=lerp(20,px*1000,image);
    for(const a of samples){
     if(frac(a.j*.427)>=s.survival)continue;
     const at=clamp(x-a.v*span,ph.origin,path.C);
     const z=mag*s.lever*a.tr.kick+smear*a.r*Math.cos(a.phase);
     const y=vGain*s.dispersion*a.tr.on/8000+smear*a.r*Math.sin(a.phase);
     beam[s.advance===0||Math.abs(a.v)<.27?0:a.v<0?1:2].push(dXYZ(d,at,y,z));
    }
    [et,front,tail].forEach((m,j)=>pulse(m,beam[j],size));
   }
   if(!view&&image===0){
    const r=s.r,dx=lerp(.073*D,0,ease(s.angle,0,.01));
    const hits=series(59,(v,j)=>add(ph.at(clamp(r+dx-v*size*20,0,65)),[0,size*.81*Math.sin(j*2.7),size*.91*Math.cos(j*2.4)]));
    pulse(photons,hits,size*.77);
   }
   if(streak){
    const m=d.cavities[key==='kick'?1:0];
    const amp=Math.sin(s.scan*.032)*.031;
    const kick=[];
    for(let j=0;j<8;j++){
     const at=m.a+(.05+j*.125)*m.L;
     for(let k=0;k<14;k++)kick.push(dXYZ(d,at,.031,amp*k/13));
     for(const n of sides)for(let k=0;k<5;k++)kick.push(dXYZ(d,at,.031+n*k*.0015,amp*(1-k*.051)));
    }
    pulse(rfWave,kick,.00196);
   }
   if(image>0){
    const n=Math.ceil(image*points.length);
    pulse(record,points.slice(0,n),.00156);
    if(view){
     pulse(baseline,archived.slice(0,key==='reference'?Math.ceil(archived.length*ease(s.f,0,.40)):archived.length),.0012);
     const q=s.slice,a=q.y,b=d.eta*q.off/8;
     const cursor=series(65,u=>onScreen(d,q.x,lerp(-1.29,1.42,u)));
     pulse(detect,cursor,.00077);
     pulse(power,series(43,u=>onScreen(d,q.x,lerp(a,b,u))),.0015);
     if(key==='power'){
      const pts=series(121,v=>{const m=observed(d).at(lerp(-68,s.scan,v));return onScreen(d,m.x,.52+m.power*.047);});
      pulse(shwr,pts,.00109);
     }
    }
   }
   if(depth>0&&key==='absorb'){
    const factor=Math.sin(Math.PI*depth);
    const pts=series(143,(v,j)=>{
     const loc=clamp(depth*(1.03-v*.47)),w=Math.sin(loc*Math.PI)*.14*Math.sqrt(frac(3.71*j));
     return dXYZ(d,d.face.s+L*loc,w*Math.cos(j),w*Math.sin(j));
    });
    if(factor>.001)pulse(shwr,pts,.014*factor);
   }
  }
  const labels={
   exit:[d.branch+' · 47',d.branch+' · 47 号',ph.origin+.30],
   match:[d.quads[0].name,d.quads[0].name,d.quads[0].s],
   streak:[H?'TCX01 · 1 m':'TCX01B · 1.5 m',H?'TCX01 · 1 米':'TCX01B · 1.5 米',d.cavities[0].s],
   kick:['TCX02 · 1 m','TCX02 · 1 米',d.cavities.at(-1).s],
   bend:[H?'BYD1–3':'BYD1B–3B',H?'BYD1–3':'BYD1B–3B',d.bends[2].s],
   dispersion:[d.quads[2].name,d.quads[2].name,d.quads[2].s],
   screen:[d.screen.name,d.screen.name,d.screen.s],
   reference:['FEL off · reference','关闭增益 · 参考像',d.screen.s],
   power:['P(t) · inferred','反推功率 P(t)',d.screen.s],
   absorb:[d.face.name,d.face.name,d.face.s],
   photon:[H?'8 keV → CXI':'480 eV → TMO',H?'8 keV → CXI':'480 eV → TMO',65]
  };
  for(const k of stages){
   const a=k.slice(3),[en,zh,z]=labels[a];
   const p=a==='photon'?add(ph.at(z),[0,.11,0]):dXYZ(d,z,z===d.screen.s?.05:.11,0);
   mark(en,zh,p,k,k);
  }
  return {rf,bends,quads,update,moving,base};
 }
 for(const d of Object.values(dumpLines))lines[d.branch]=branch(d);
 function update(id,f,s){
  active.visible=!!s;
  for(const [branch,v]of Object.entries(lines))v.update(s?.branch===branch?s:null);
 }
 update('',0,null);
 return {body,update,active,lines};
}
