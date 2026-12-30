import {F,paths,reference,tofStages,tofState, radiusAt} from './hls-tof.js';
import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {add,mul,mix,unit,lerp,smooth,clamp,fraction} from './hls-time.js';
const {navy,brass,silver,steel,teal,blue,slate}=colors;
const pi=Math.PI,tau=2*pi,sky=0x1682ce,purple=0x763bc7,green=0x008578,gold=0xe37a17;
const ease=(x,a,b)=>smooth(fraction(x,a,b));
const origin=[0,0,0],dir=[1,0,0],vertical=[0,1,0];
export function buildTOF(kit,root,mark=()=>{}){
 const {T,group,box,rod,shell,glass,trace,channel,pulse}=tools(kit,root);
 const lids=[],rings=[],rods=[],plates=[];
 const ions=[sky,purple,gold],vec=p=>new T.Vector3(...p);
 function solid(g,shape,c,opt={}){
  const mesh=new T.Mesh(shape,new T.MeshStandardMaterial({color:c,roughness:.36,metalness:.4,side:T.DoubleSide,...opt}));
  g.add(mesh);return mesh;
 }
 // Every electrode is an annulus, with its own aperture and thickness.
 // Separate near halves to expose the aperture without moving the axis.
 function lathe(g,p,axis,profile,c,cover=true,opacity=1){
  const material=opacity<1?glass(opacity):{};
  const create=(a,span)=>{
   const geo=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),24,a,span);
   if(axis==='x')geo.rotateZ(-pi/2);
   if(axis==='z')geo.rotateX(pi/2);
   const mesh=solid(g,geo,c,material);mesh.position.fromArray(p);return mesh;
  };
  const start=axis==='z'?-pi/2:pi/2;
  if(cover)lids.push(create(start+pi,pi));
  return create(start,cover?pi:tau);
 }
 function ring(g,p,axis,r,R,h,c,cover=true,a=1){
  return lathe(g,p,axis,[[r,-h/2],[R,-h/2],[R,h/2],[r,h/2],[r,-h/2]],c,cover,a);
 }
 const photo=group('BL03U · VUV port','tofCross');
 const port=group('Differential pumping','tofCross',[-.135,0,0],dir,photo);
 shell(port,.025,.17,silver,.25);
 for(const x of [-.215,-.099,-.061,.071])ring(photo,[x,0,0],'x',.025,.056,.009,steel,true,x>-.12&&x<0?.32:1);
 for(let i=0;i<10;i++)ring(photo,[-.187+.0065*i,0,0],'x',.025,.030,.0021,i%2?slate:silver);
 const ionCell=group('Single-stage sampling · chamber','tofCross');
 ring(ionCell,[0,0,0],'y',.068,.072,.101,silver,true,.13);
 for(const y of [-.057,.047])ring(ionCell,[0,y,0],'y',.040,.083,.008,slate,true,y>0?.37:1);
 const pump=group('Turbomolecular pump','tofNozzle',[0,-.103,0],vertical);
 shell(pump,.048,.074,steel,.32);
 for(let i=0;i<9;i++)ring(ionCell,[0,-.071-i*.007,0],'y',.013,.044,.002,i%2?teal:steel);
 rod(ionCell,0,-.142,0,.051,.015,navy);
 // Alumina flow reactor, boron nitride former, resistive winding and shields.
 const heater=group('Alumina flow reactor','tofReactor');
 const center=(F.heater+F.end)/2;
 ring(heater,[0,0,center],'z',.0035,.005,.6,0xf1dcab);
 ring(heater,[0,0,center-.007],'z',.0055,.0095,.586,0xd8e4e8);
 const wire=series(845,u=>[.0108*Math.cos(tau*38*u),.0108*Math.sin(tau*38*u),F.heater+.008+.571*u]);
 const coil=kit.pipe(wire,.00105,brass,heater);
 Object.assign(coil.material,glass(.72));
 ring(heater,[0,0,center-.011],'z',.013,.045,.566,steel);
 ring(heater,[0,0,center-.011],'z',.045,.047,.566,navy);
 for(let i=0;i<8;i++)ring(heater,[0,0,F.heater+.015+i*.078],'z',.045,.051,.008,i%2?slate:teal);
 for(const z of [-.596,-.192]){
  box(heater,0,-.056,z,.116,.012,.035,slate);
  for(const x of sides)rod(heater,.039*x,-.093,z,.008,.067,silver);
  box(heater,0,-.131,z,.137,.009,.059,navy);
 }
 const quartz=group('25° quartz cone','tofNozzle'),pore=F.orifice/2,mouth=pore+F.nozzle*Math.tan(12.5*pi/180);
 lathe(quartz,[0,0,-F.tip],'z',[[pore,0],[mouth,F.nozzle],[mouth+.001,F.nozzle],[pore+.00004,0],[pore,0]],0x7ac6ce,true,.58);
 ring(quartz,[0,0,-F.tip+F.nozzle],'z',mouth,.021,.004,teal);
 ring(quartz,[0,0,-F.tip+F.nozzle+.004],'z',mouth,.018,.003,brass);
 const lens=group('14-ring einzel lens','tofLens');
 for(const [i,[y,d]]of F.rings.entries()){
  rings.push(ring(lens,[0,y,0],'y',d/2,.018,.001,i<2?brass:i<7?steel:i<11?teal:silver));
  for(const s of sides){
   if(i<13)rod(lens,s*.0151,y+.003,-.005,.00145,.005,0xd8ba8b);
   if(i%4===0)box(lens,s*.019,y,-.006,.006,.001,.003,brass);
  }
 }
 for(const x of sides)rod(lens,.0151*x,.0455,-.005,.00055,.085,steel);
 const steer=group('DC steering quadrupole','tofSteer');
 for(let j=0;j<4;j++){
  const a=j*pi/2+pi/4;
  const pole=rod(steer,.0061*Math.sin(a),F.rods,.0061*Math.cos(a),.003,.015,j%2?teal:brass);
  if(Math.cos(a)>0)Object.assign(pole.material,glass(.26));
  rods.push(pole);
 }
 for(const y of [.0865,.1035])ring(steer,[0,y,0],'y',.0035,.012,.0018,0xd2e4e9);
 const slicer=group('Slicer electrodes','tofSlice');
 for(const s of sides){
  for(const z of sides){
   const body=box(slicer,.0055*s,F.slit,z*.00425,.0094,.008,.0085,steel);
   const edge=box(slicer,.002*s,F.slit+.003,z*.0045,.0024,.002,.009,brass);
   if(z>0)lids.push(body,edge);
  }
 }
 const extract=group('Pulsed orthogonal extraction','tofPulse');
 const pads=[-.008,.008,.024].map((x,j)=>{
  const arr=[];
  for(const s of sides){
   for(const z of sides){
    const plate=box(extract,x,F.y+.011*s,.0085*z,.0016,.012,.017,j===1?steel:brass);
    arr.push(plate);if(z>0)lids.push(plate);
   }
   const rail=box(extract,x,F.y,.013*s,.0016,.01,.008,navy);
   if(s>0)lids.push(rail);
  }
  return arr;
 });
 for(let j=0;j<6;j++)ring(extract,[.03+.0071*j,F.y+.004,0],'x',.009,.020,.0024,j%2?steel:brass);
 const flight=group('−2500 V drift tube','tofDrift');
 const ym=(F.y+F.mcpY)/2;
 ring(flight,[.345,ym,0],'x',.059,.061,.55,0x9ac8d9,true,.18);
 for(const x of [.076,.164,.51,.609]){
  ring(flight,[x,ym,0],'x',.061,.073,.008,steel);
  ring(flight,[x+.006,ym,0],'x',.061,.068,.003,teal);
  if(x>.1&&x<.6){
   box(flight,x,.093,-.018,.036,.017,.137,navy);
   for(const z of sides)rod(flight,x,.042,.047*z,.006,.086,silver);
   box(flight,x,-.002,0,.074,.016,.132,slate);
  }
 }
 const mirror=group('Two-stage electrostatic ion mirror','tofMirror');
 for(let j=0;j<23;j++){
  const x=j<=8?lerp(F.mirror,F.m2,j/8):lerp(F.m2,F.wall,(j-8)/14);
  ring(mirror,[x,ym,0],'x',.032,.056,.0027,j<8?0x39849a:j===8?brass:steel);
  if(j<22)for(const s of sides)rod(mirror,x+.004,ym+s*.043,-.016,.0025,.0064,0xe0c994,'x');
 }
 ring(mirror,[F.wall+.004,ym,0],'x',.0001,.061,.006,navy);
 for(const s of sides)rod(mirror,.715,ym+s*.044,-.022,.003,.21,brass,'x');
 const detector=group('Chevron MCP · conical anode','tofMCP'),my=F.mcpY;
 ring(detector,[.064,my,0],'x',.01255,.017,.014,navy);
 for(let j=0;j<2;j++){
  const x=F.det-.0012-j*.0032;
  plates.push(ring(detector,[x,my,0],'x',.008,.0125,.0024,j?teal:slate));
  // The visible cross section samples a small set of greatly enlarged pores.
  for(let k=-9;k<=9;k++){
   const b=box(detector,x,my+(k+.5)*.00084,-.00082,.00242,.00017,.0016,j?0x209188:0x527d9b);
   b.rotation.z=(j?1:-1)*5.5*pi/180;
  }
  for(const z of [-.0042,-.0025])box(detector,x,my,z,.00238,.0158,.0015,0x628596);
 }
 lathe(detector,[.062,my,0],'x',[[.010,0],[.0105,-.0006],[.0026,-.010],[.002,-.010],[.010,0]],brass);
 Object.assign(rod(detector,.045,my,0,.0024,.015,silver,'x').material,glass(.54));
 box(detector,.029,my,0,.016,.025,.023,teal);
 const active=group('Molecular beam and selected ion slice','tofCross');
 const seed=channel(active,purple,235),neutrals=channel(active,green,400),electron=channel(active,sky,240),light=channel(active,gold,185);
 const species=ions.map(c=>channel(active,c,220));
 const mixture=[green,gold].map((color,i)=>{
  const trail=channel(active,color,136,.97,16);trail.name=i?'Propyne · m/z 40':'Allene · m/z 40';return trail;
 });
 const detected=channel(active,0xf0bb31,84,.92,18);
 const dc=channel(active,0x0e92ae,280,.86);
 const routes=paths.map((p,j)=>trace(active,series(217,u=>p.at(p.T*u).p),ions[j],.58));
 const sampleLine=trace(active,[[0,0,F.heater],[0,0,.053]],green,.38),photonLine=trace(active,[[-.22,0,0],[.078,0,0]],gold,.49);
 const lensLine=trace(active,[[0,0,0],[0,F.y,0]],purple,.4);
 const fans=sides.map(s=>trace(active,series(92,u=>[s*radiusAt(u*F.y),u*F.y,0]),teal,.59));
 const molecules=[];
 function molecule(isAllene){
  const g=group(isAllene?'H₂C=C=CH₂':'H₃C−C≡CH','tofAllene',origin,null,active);
  const addAtom=(p,c,r)=>{const b=solid(g,new T.SphereGeometry(r,16,12),c);b.position.fromArray(p);};
  const link=(p,q,n=1)=>{
   const d=vec(q).sub(vec(p)),v=vec(p).lerp(vec(q),.5);
   for(let j=0;j<n;j++){
    const m=rod(g,v.x,v.y+(j-(n-1)/2)*.00032,v.z,.000108,d.length(),steel);
    m.quaternion.setFromUnitVectors(vec(vertical),d.clone().normalize());
   }
  };
  const C=[[-.00242,0,0],origin,[.00242,0,0]];
  for(const p of C)addAtom(p,isAllene?green:0xa8501b,.00074);
  link(C[0],C[1],isAllene?2:1);link(C[1],C[2],isAllene?2:3);
  const H=(j,delta)=>{const p=add(C[j],delta);addAtom(p,0xf4f6ff,.00048);link(C[j],p);};
  if(isAllene)for(const s of sides){H(0,[-.001,.00167*s,0]);H(2,[.001,0,.00167*s]);}
  else {for(let k=0;k<3;k++)H(0,[-.00067,.00179*Math.cos(tau*k/3),.00179*Math.sin(tau*k/3)]);H(2,[.00188,0,0]);}
  molecules.push(g);
 }
 molecule(true);molecule(false);
 const tags=[
  ['Flow reactor','热解流动管',[0,0,-.48]],['Quartz nozzle','石英喷嘴',[0,0,-F.tip]],
  ['10.8 eV', '10.8 eV',origin],['C₃H₄⁺','C₃H₄⁺',origin],
  ['14 rings','14 片电极',[0,.046,0]],['DC quadrupole','直流四极杆',[0,F.rods,0]],['Slicer','切片电极',[0,F.slit,0]],
  ['30 kHz','30 kHz',[0,F.y,0]],['−2.5 kV','−2.5 kV',[.336,ym,0]],['Stage 1','第一级反射场',[.642,ym,0]],
  ['Turning points','折返点',[reference.turn,ym,0]],['Time focus','时间焦点',[F.det,my,0]],
  ['Chevron MCP','双微通道板',[.066,my,0]],['m/z 40','质荷比 40',[.033,my,0]],
  ['Allene','丙二烯',[-.006,0,0]],['Propyne','丙炔',[.006,0,0]],['PIE','光电离效率',origin]
 ];
 tags.forEach(([en,zh,p],i)=>mark(en,zh,p,tofStages[i],tofStages[i]+(i===0||i===10?' overview':'')));
 function update(id,f,state){
  const s=state===undefined?tofState(id,f):state;
  active.visible=!!s;for(const m of lids)m.visible=!s;
  for(const [j,arr] of pads.entries())for(const m of arr)m.material.color.set(j===1?steel:brass).lerp(new T.Color(j?sky:gold),s?.extract||0);
  coil.material.emissive.set(0xa53a05).multiplyScalar(s?.i===0?.40+.25*s.f:.08);
  if(!s)return;
  f=s.f;const {i,time,distance:d,guide:y}=s;
  const radius=clamp(d*.0023,.000052,.00185);
  for(const m of [seed,neutrals,electron,light,dc,detected,...mixture,...species]){m.visible=false;m.count=0;}
  const sample=i<=3||i>=14,showVUV=i===0||i===2||i===3||i>=14;
  routes.forEach((m,k)=>m.visible=(i>=7&&i<=13||i===16&&f>.59)&&(k===1||i<=11));
  sampleLine.visible=sample;photonLine.visible=showVUV;
  lensLine.visible=i>=3&&i<=7||i===16;fans.forEach(m=>m.visible=i>=4&&i<=6);
  molecules.forEach((m,j)=>{
   m.visible=i===3&&j===0||i>=14;
   m.position.set(i>=14?(j?1:-1)*.0057:0,0,0);
   m.rotation.set(.5+.38*Math.sin(f*tau),.14*Math.cos(f*tau),.16*(j?1:-1));
   m.scale.setScalar(i===3?1-ease(f,.54,.72):i===16?1-ease(f,.44,.76):i===14?ease(f,.15,.34):1);
  });
  if(showVUV){
   const end=i===0?lerp(-.22,.078,ease(f,0,.36)):i===2?s.point[0]:.078;
   const width=clamp(d*.49,.031,.24);
   pulse(light,series(175,(u,k)=>{
    const x=i===0||i===2?Math.max(-.22,end-u*width):width*(frac(u+f*3)-.5);
    return [clamp(x,-.22,.078),radius*.76*Math.sin(k*2.47),radius*.75*Math.cos(k*2.47)];
   }),radius*.73);
  }
  if(sample){
   const head=i===0?s.source:i===1?s.source:i===2?lerp(-.032,.004,ease(f,0,.95)):.046;
   const length=i===0?.48:i===1?.085:.074;
   pulse(neutrals,series(360,(u,k)=>{
    const z=Math.max(F.heater,head-length*frac(u+.53*f)),a=2.4*k;
    const r=(z<F.end?.0028:z< -F.tip?lerp(.0028,.00010,fraction(z,F.end,-F.tip)):.00010+(z+F.tip)*.029)*frac(k*.6147);
    return [r*Math.sin(a),r*Math.cos(a),z];
   }),Math.min(.00084,radius*.74));
  }
  if(i===3){
   const emit=ease(f,.22,.46);
   if(emit>0)pulse(electron,series(78,(u,k)=>[-.0015-.0058*u*emit,.0046*u*emit,.00028*Math.sin(k)*u]),radius*.8);
   if(f>.24)pulse(seed,series(100,(u,k)=>[.00024*Math.sin(k*1.55),y+.00048*(u-.5),.00028*Math.cos(k*2.4)]),radius);
  }
  if(i>=4&&i<=6){
   const off=i===5?.00125*Math.sin(pi*fraction(y,.086,.104))**2:0;
   const L=Math.min(.026,.29*d);
   pulse(seed,series(170,(u,k)=>{
    const h=clamp(y+(u-.5)*L,0,F.y),a=k*2.4,R=radiusAt(h)*Math.sqrt(frac(k*.5144));
    return [R*Math.cos(a)+off,h,R*Math.sin(a)];
   }),radius);
   pulse(dc,series(155,(u,k)=>{
    const h=F.y*frac(u+f*1.7),r=radiusAt(h);
    return [r*Math.sin(k*2.4),h,r*Math.cos(k*2.4)];
   }),radius*.58);
  }
  if(i>=7&&i<=11){
   for(const [j,path] of paths.entries()){
    const size=clamp(radius*.9,.000185,.00108);
    pulse(species[j],series(86,(u,k)=>{
     const p=path.at(time-u*clamp(d*.13,.009,.064)).p;
     return add(p,[size*.34*Math.cos(k),size*.48*Math.sin(k*2.33),size*.47*Math.cos(k*1.55)]);
    }),size);
   }
   if(i===7&&s.extract>0){
    const pts=[];for(const b of sides)for(let row=0;row<4;row++)for(let j=0;j<25;j++){
     const u=frac(j/25+f*2);
     pts.push([.008+b*.008+(u-.5)*.013,F.y+(row-1.5)*.004,.00022]);
    }
    pulse(dc,pts,.00026*s.extract);
   }
  }
  if(i===12){
   const p=s.gain,seedX=F.det-p*.010;
   const cloud=[];
   for(let k=0;k<185;k++){
    const x=seedX+.0015*frac(k*.74),a=clamp((F.det-x)/.010);
    if(x>F.det||k>3+182*a*a)continue;
    const offset=.0024*Math.tan(5.5*pi/180)*(fraction(F.det-x,0,.0024)-fraction(F.det-x,.0032,.0056));
    const spread=.00009+.00021*a+.0022*ease(a,.56,1);
    cloud.push([x,my+offset+spread*Math.sin(2.4*k)*frac(k*.71),spread*Math.cos(2.4*k)*frac(k*.89)]);
   }
   pulse(electron,cloud,.000095);
   pulse(seed,series(42,(u,k)=>[F.det+.00034*u,my+.00012*Math.sin(k),0]),.00014*(1-.8*p));
   if(p>.8)pulse(dc,series(145,(u,k)=>[.061-.031*u,my+.00054*Math.sin(k),0]),.00031);
  }
  if(i===13){
   const {elapsed:t,arrived}=s.scan;
   if(f<.27){
    // Fresh neutral molecules feed the next extraction. The anode stays
    // quiet until the first reference ion reaches the detector.
    pulse(neutrals,series(72,(u,k)=>[.00044*Math.sin(k),.00041*Math.cos(k),.021*(1-frac(u+f*3))]),.00042);
    return;
   }
   if(!arrived)pulse(seed,series(152,(u,k)=>reference.at(t-u*.65).p),radius);
   else {
    const p=clamp((t-reference.T)/.85);
    pulse(detected,series(68,(u,k)=>[F.det-.008*u*p,my+.0026*Math.sin(k),.0026*Math.cos(k)]),.00156);
    pulse(dc,series(128,(u,k)=>[.062-.03*u*p,my+.00052*Math.sin(k),.0028]),.00067);
   }
  }
  if(i>=14){
   const emissions=[];
   for(const [j,w]of [s.yields.a,s.yields.b].entries()){
    if(w===0)continue;
    const start=(j?1:-1)*.0057;
    const t=i===16?reference.T*clamp((f-.636)/.307):s.scan.elapsed;
    if(i!==16||f>.636){
     const trail=series(Math.max(2,Math.round(175*w)),(u,k)=>{
      const [x,y,z]=reference.at(t-.82*u).p;
      // Distinct colours label simulated origins only. Both centres arrive
      // at the same MCP point, under the same extraction field and timing.
      return [x,y+radius*.95*Math.sin(k*2.44),z+radius*.84*Math.cos(k*1.64)];
     });
     pulse(mixture[j],trail,radius*1.21);
    }
    pulse(species[j?2:0],series(Math.max(2,Math.ceil(198*w)),(u,k)=>{
     const v=frac(u+f*2.1),x=start*(1-ease(v,0,.12));
     return [x+radius*.63*Math.sin(k),v*.029,.00021*Math.cos(2.4*k)];
    }),radius*.97);
    for(let k=0;k<Math.ceil(72*w);k++){const v=frac(f*2.4+k*.61803);emissions.push([start+(j?1:-1)*.0026*v,-.007*v,.00035*Math.sin(2.4*k)]);}
   }
   pulse(electron,emissions,radius*.66);
   if(i===16&&f>.451&&f<.663){
    const h=F.y*ease(f,.451,.636);
    pulse(seed,series(110,(u,k)=>[.00025*Math.sin(k*2.33),Math.max(0,h-.015*u),0]),radius);
   }
   if(i===16&&f>=.943){
    const x=ease(f,.943,.989);
    pulse(detected,series(68,(u,k)=>[F.det-.04*x*u,my+.0029*Math.sin(k*2.1),.0029*Math.cos(k*2.1)]),.0027);
   }
  }
 }
 update('overview',0,null);
 return {update,active,rings,rods,plates,mixture,detected,readout:dc};
}
