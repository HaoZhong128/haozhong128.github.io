import {CT,scan,coord,linearPixel,backRay,probeU,opticalRay,pathIntegral} from './cls-ct.js';
import {clamp} from './cls-time.js';
const {N,A,screen,lens,sensor}=CT;
const tau=Math.PI*2,navy=0x173651,steel=0x91aec0,dark=0x284e69,copper=0xc77f3f,teal=0x008a83;
const amber=0xffad16,green=0x31cb94,ice=0xdce8ef;
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const frac=x=>x-Math.floor(x);
const value=(x,v)=>Math.round(clamp(x)*v);
const level=x=>[19+value(x,226),43+value(x,206),68+value(x,179)];
const heat=x=>[25+value((x-.42)*1.76,228),47+value(x*1.17,189),80+value(x,82)];
const empty=[21,43,65];
export function buildCT(kit,root,mark){
 const T=kit.THREE,metal=(color,extra)=>new T.MeshStandardMaterial({roughness:.38,metalness:.48,color,...extra});
 function group(name,parent,id){
  const g=new T.Group();g.name='CT · '+name;parent.add(g);
  if(id)g.userData.chapter=id;return g;
 }
 const shell=group('hardware',root,'cell'),signals=group('signals',root);
 const rotor=group('turntable',root,'cell'),cap=group('upper can',rotor),cut=group('cross section',rotor,'section');
 const stage=group('drive',shell,'rotation'),rack=group('optical rail',shell,'camera');
 const lensHolder=group('lens barrel',rack,'camera'),lensGlass=group('glass',root,'camera');
 const display=group('maps',signals),beam=group('parallel bundle',signals),path=group('transmission',signals);
 const cube=(g,x,y,z,w,h,d,col,extra)=>kit.box(x,y,z,w,h,d,col,g,extra);
 const rod=(g,x,y,z,r,h,col,axis='y',extra)=>kit.cylinder(x,y,z,r,h,col,g,axis,extra);
 const glass=opacity=>({transparent:true,opacity,depthWrite:false});
 function rim(g,x,y,z,r,w,col,axis='y',extra={}){
  const m=new T.Mesh(new T.TorusGeometry(r,w,8,60),metal(col,extra));
  m.position.set(x,y,z);if(axis==='y')m.rotation.x=Math.PI/2;g.add(m);return m;
 }
 function flat(g,p,w,h,col,o=.14){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:col,side:T.DoubleSide,...glass(o)}));
  m.position.fromArray(p);g.add(m);return m;
 }
 function label(en,zh,p,id,extra){mark(en,zh,p,id,extra||id);}
 // Cutaway battery. Its top half lifts out of view to expose the same
 // winding that is used for forward projection.
 const barrel=rod(rotor,0,-.01625,0,.009,.0325,steel);barrel.name='CT · lower can';
 rod(cap,0,.0156,0,.009,.0312,0x277f8b);
 for(const y of [-.032,-.0306,-.004,.004,.0287,.0308])rim(y>0?cap:rotor,0,y,0,.00892,.00025,y<0?dark:steel);
 rod(cap,0,.03157,0,.0086,.0008,ice);
 rod(cap,0,.03216,0,.0048,.00068,steel);
 rim(cap,0,.03185,0,.0059,.00046,copper);
 for(let i=0;i<6;i++){
  const a=i*tau/6,m=cube(cap,.0068*Math.cos(a),.03198,.0068*Math.sin(a),.00066,.00028,.00156,dark);m.rotation.y=-a;
 }
 // Rotary mechanics, angular graduation marks, motor and carriage.
 for(const [y,r,h,col]of [[-.0332,.011,.0014,dark],[-.0355,.015,.0032,steel],[-.03754,.0149,.001,teal],[-.0406,.0165,.005,navy],[-.044,.013,.002,copper]])rod(stage,0,y,0,r,h,col);
 const ticks=new T.InstancedMesh(new T.BoxGeometry(.00038,.00025,.0014),metal(ice),60);
 ticks.userData.capacity=60;rotor.add(ticks);const transform=new T.Object3D();
 for(let i=0;i<60;i++){
  const a=tau*i/60;
  transform.position.set(.0133*Math.sin(a),-.0338,.0133*Math.cos(a));transform.rotation.y=a;
  transform.scale.z=i%5?1:1.7;transform.updateMatrix();ticks.setMatrixAt(i,transform.matrix);
 }
 cube(stage,0,-.047,0,.038,.004,.038,dark);
 cube(stage,.020,-.0403,0,.017,.009,.012,teal);
 for(const side of [-1,1]){
  cube(stage,side*.012,-.052,0,.005,.006,.043,steel);
  cube(shell,side*.019,-.062,.312,.007,.013,.681,dark);
  cube(shell,side*.019,-.055,.312,.004,.001,.68,steel);
  for(const t of [-1,1])rod(stage,side*.015,-.0448,t*.015,.00115,.00052,steel);
 }
 for(const z of [0,.55,.62,.663]){
  cube(shell,0,-.0525,z,.048,.005,.029,navy);
  if(z>0){
   cube(rack,0,-.034,z,.012,.033,.010,steel);
   cube(rack,0,-.019,z,.024,.005,.018,dark);
  }
 }
 // A physical 22 × 7.48 mm opening. The visible image is drawn on the
 // scintillator, in the sensor plane and later on horizontal analysis maps.
 const frame=group('scintillator frame',rack,'scintillator');
 for(const side of [-1,1]){
  cube(frame,side*.015,0,screen,.006,.026,.0058,dark);
  cube(frame,0,side*.009,screen,.024,.009,.0058,navy);
  cube(frame,0,side*.0043,screen,.024,.00065,.0018,teal);
  for(const sign of [-1,1])rod(frame,side*.015,sign*.0088,screen-.0032,.0011,.0011,steel,'z');
 }
 cube(lensGlass,0,0,screen,.022,.00748,CT.screenThickness,0x68ddad,glass(.18));
 for(const dz of [-.0102,-.0079,.0066,.0088])rim(lensHolder,0,0,lens+dz,.0144,.0015,dz<0?steel:teal,'z');
 const tube=new T.Mesh(new T.CylinderGeometry(.0149,.0149,.017,48,1,true).rotateX(Math.PI/2),metal(navy,{side:T.DoubleSide}));
 tube.position.z=lens;lensHolder.add(tube);
 const glassLens=new T.Mesh(new T.SphereGeometry(.0121,44,20),metal(0x69bfef,glass(.31)));
 glassLens.scale.z=.23;glassLens.position.z=lens;lensGlass.add(glassLens);
 rim(lensHolder,0,0,lens,.01495,.00083,copper,'z');
 const chip=group('sensor case',rack,'calibrate');
 cube(chip,0,0,.67,.033,.028,.028,navy);
 cube(chip,0,0,.65574,.020,.014,.0012,teal);
 for(const side of [-1,1]){
  cube(chip,0,side*.0036,.65518,.015,.0013,.0003,dark);
  cube(chip,side*.0067,0,.65518,.0013,.006,.0003,dark);
  for(let j=0;j<8;j++)cube(chip,side*.0167,0,.66+j*.0027,.0014,.025,.0012,steel);
 }
 for(let sign of [-1,1])for(let j=0;j<12;j++)cube(chip,(j-5.5)*.00103,sign*.0052,.65506,.00056,.00117,.00024,copper);
 function plane(name,g,w,h,p,params={}){
  const {nx=N,ny=N,vertical=false,alpha=false}=params;
  const pixels=new Uint8Array(nx*ny*4);
  const texture=new T.DataTexture(pixels,nx,ny,T.RGBAFormat);
  texture.magFilter=texture.minFilter=T.LinearFilter;texture.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false,alphaTest:alpha?.5:0}));
  m.name='CT · '+name;m.position.fromArray(p);if(!vertical)m.rotation.x=-Math.PI/2;
  m.userData.ctOverlay=true;g.add(m);
  let key;
  function fill(hash,rgb){
   if(key===hash)return;key=hash;
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const base=4*((ny-1-j)*nx+i),cols=rgb(i,j);
    for(let k=0;k<3;k++)pixels[base+k]=cols[k];
    pixels[base+3]=cols[3]??255;
   }
   texture.needsUpdate=true;
  }
  return {m,fill};
 }
 const foil=plane('winding',cut,.022,.022,[0,.000044,0],{alpha:true});
 const edge=rim(cut,.004,.000219,-.003,.00075,.000096,amber);edge.name='CT · tag';edge.userData.ctOverlay=true;
 rim(cut,0,.00008,0,.00894,.00011,steel);
 const stripe=plane('scintillator',root,.022,.00748,[0,0,screen],{vertical:true,ny:26});
 const pixels=plane('sensor',root,.011,.00374,[0,0,sensor],{vertical:true,ny:26});
 const map=plane('sinogram',display,.022,.022,[.027,.001,0],{ny:A});
 const slice=plane('slice',display,.022,.022,[0,.001,0]);
 const projected=plane('line detector',display,.022,.0017,[0,.001,.0128],{ny:4});
 const markRow=cube(display,.027,.00109,0,.022,.000065,.000105,amber);
 markRow.userData.ctOverlay=true;
 const indicator=rim(display,0,.00119,.0128,.00043,.000102,amber);indicator.userData.ctOverlay=true;
 const across=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xffaf35}));
 across.frustumCulled=false;display.add(across);
 const trace=kit.line(list(A,j=>[.027+probeU(j*Math.PI/A)*.001,.001092,.022*((j+.5)/A-.5)]),amber,display,1);
 const selected=kit.particles(1,.000295,amber,display);
 // In image coordinates it is the projection row that rotates.
 const replay=group('replay',display);
 const strip=plane('recorded row',replay,.022,.00124,[0,.00113,.01196],{ny:2});
 const marker=rim(replay,0,.00126,.01196,.00048,.000103,amber);
 marker.name='CT · replay bin';marker.userData.ctOverlay=true;
 const aim=rim(replay,0,.00136,0,.00065,.000087,amber);
 aim.name='CT · replay target';aim.userData.ctOverlay=true;
 const trail=kit.particles(42,.000104,amber,replay);trail.name='CT · reciprocal ray';
 const signed=p=>{
  const t=Math.sqrt(clamp(Math.abs(p)/.64));
  return p>0?[246,241-163*t,225-196*t]:[246-222*t,241-137*t,225-32*t];
 };
 const rimLight=kit.line([[-.011,.00051,0],[.011,.00051,0]],ice,signals,.96);
 const cursor=rim(signals,0,.00059,.0000625,.00044,.00012,amber);
 cursor.name='CT · profile cursor';cursor.userData.ctOverlay=true;
 const cones=group('optical cones',signals);
 const rays=[],conesDots=[kit.particles(80,.000194,green,cones),kit.particles(80,.000194,0xe4c53e,cones)];
 for(const sign of [-1,1])for(let j=0;j<9;j++){
  const a=tau*j/9,d=sign>0?1:0,arg=[.0068*sign,.002*sign,.009*Math.sin(a),.009*Math.cos(a)];
  kit.line([screen,lens,sensor].map(z=>opticalRay(...arg,z)),d?0xe7ad38:0x039a79,cones,.52);
  rays.push({d,arg});
 }
 const signal=kit.particles(480,.000218,amber,beam);
 const sheet=flat(beam,[0,0,-.024],.022,.044,amber,.13);sheet.rotation.x=-Math.PI/2;
 const highlight=kit.particles(95,.000126,0xf38b00,path);
 const front=kit.particles(320,.000165,amber,signals);
 const light=kit.particles(96,.000142,green,signals);
 const bandGroup=group('height bands',signals);
 const bands=list(9,j=>{
  const geom=new T.CylinderGeometry(.00941,.00941,.00748,64,1,true);
  const m=new T.Mesh(geom,new T.MeshBasicMaterial({color:amber,side:T.DoubleSide,...glass(.4)}));
  m.position.y=.02876-j*.00719;bandGroup.add(m);return m;
 });
 const window=flat(beam,[0,0,-.0101],.022,.00748,amber,.39);
 const jaw=group('slice guides',beam);
 for(const y of [-.00374,.00374])kit.line([[-.011,y,-.0101],[.011,y,-.0101]],amber,jaw,.88);
 label('18650','圆柱电芯',[.006,.028,0],'cell','cell stack');
 label('7.48 mm','7.48 mm',[.0093,.00374,-.0101],'cell','cell stack');
 label('Tab','偏心标记',[.004,.0001,-.003],'section');
 label('Bore','中心孔',[0,.0001,0],'section');
 label('70 keV','70 keV',[.010,.0005,-.016],'attenuation');
 label('LuAG:Ce','LuAG:Ce',[.0109,.0038,screen],'scintillator','scintillator camera');
 label('0.5×','0.5×',[0,.013,lens],'camera');
 label('Dimax HS4','Dimax HS4',[.0058,.0022,sensor],'calibrate','camera calibrate');
 label('θ','转角 θ',[0,.0001,0],'rotation');
 label('u','投影 u',[.010,.001,.0128],'rotation','rotation sinogram');
 label('180 × 176','180 × 176',[.027,.001,-.0109],'sinogram');
 label('Σ p','直接叠加',[.0109,.001,-.0109],'backproject');
 label('p','原始投影',[.011,.001,-.0055],'ramp');
 label('H(ν)','滤波后',[.011,.001,.0055],'ramp');
 label('FBP','滤波反投影',[.011,.001,-.0109],'reconstruct');
 label('9 × 7.48 mm','9 段覆盖',[.009,.023,0],'stack');
 function join(a,b){
  const attr=across.geometry.attributes.position;
  attr.setXYZ(0,...a);attr.setXYZ(1,...b);attr.needsUpdate=true;
 }
 function maps(s,data){
  const {stage:id,theta,rayRow,frame,acquired,row,f}=s;
  const rotation=id==='rotation'||id==='sinogram';
  projected.m.visible=rotation;
  map.m.visible=trace.visible=markRow.visible=id==='sinogram';
  slice.m.visible=!rotation;
  across.visible=selected.visible=true;indicator.visible=rotation;
  if(rotation){
   const x=probeU(theta)*.001,z=(-.004*Math.sin(theta)-.003*Math.cos(theta));
   indicator.position.x=x;
   projected.fill(row,i=>heat(data.p[row*N+i]/3.55));
   join([x,.0005,z],[x,.00125,.0128]);kit.setParticles(selected,[[x,.00125,.0128]]);
   if(map.m.visible){
    markRow.position.z=.022*((row+.5)/A-.5);
    map.fill(row,(i,j)=>j<acquired?heat(data.p[j*N+i]/3.55):empty);
    trace.geometry.setDrawRange(0,acquired);
    kit.setParticles(selected,[[.027+x,.0013,markRow.position.z]]);
   }
   return;
  }
  if(id==='ramp'){
   slice.fill('ramp',(i,j)=>{
    if(Math.abs(j-N/2)<3)return empty;
    if(j<N/2)return heat(data.p[60*N+i]/3.55);
    return signed(data.filtered[60*N+i]);
   });
   const x=coord(Math.round(f*(N-1)))*.001;
   join([x,.00128,-.011],[x,.00128,.011]);kit.setParticles(selected,[[x,.00142,.0057]]);
  }else{
   const direct=id==='backproject',image=(direct?data.rawFrames:data.frames)[frame];
   slice.fill(id+frame,(i,j)=>direct?heat(image[j*N+i]/3.4):level(Math.sqrt(clamp(image[j*N+i]/.67))));
   const u=.001*s.u;
    replay.visible=f<.966;
    replay.rotation.y=-theta;
    marker.position.x=aim.position.x=u;
    aim.position.z=.001*(CT.tag[1]*Math.cos(theta)-CT.tag[0]*Math.sin(theta));
    strip.fill(id+rayRow,i=>direct?heat(data.p[rayRow*N+i]/3.55):signed(data.filtered[rayRow*N+i]));
    const line=v=>{const [x,z]=backRay(rayRow,s.u,v);return [.001*x,.00134,.001*z];};
    const end=-Math.sqrt(11**2-s.u**2),d=11.96+(end-11.96)*s.sweep;
    join(line(11.96),line(end));kit.setParticles(selected,[line(d)]);
    kit.setParticles(trail,list(42,j=>[u,.00137,.001*(11.96+(d-11.96)*j/41)]));
    across.visible=selected.visible=replay.visible;
  }
 }
 function transmit(s,data){
  const {f,stage:id,channel}=s,full=id==='cell';
  const dots=[];
  for(let i=0;i<36;i++)for(let j=0;j<10;j++){
   const z=.048*frac(i*.618+f*4+.1*j)-.033,x=.0216*((i+.5)/36-.5);
   const k=Math.round(linearPixel(x*1000)),p=data.p[N*s.row+k],r=frac(i*.433+j*.618);
   const y=full?.00748*((j+.5)/10-.5):.00042;
   if(z<-.009||z>.009&&r<Math.exp(-p))dots.push([x,y,z]);
  }
  kit.setParticles(signal,dots);
  window.visible=jaw.visible=full;
  sheet.visible=true;sheet.position.y=full?0:.00021;
  if(path.visible){
   const marked=[];
   for(let j=0;j<80;j++){
    const z=.04*(frac(f*3+j/80)-.5),x=.001*coord(channel);
    if(frac(j*.681)<Math.exp(-pathIntegral(channel,z*1000)))marked.push([x,.00068,z]);
   }
   kit.setParticles(highlight,marked);
   join([.001*coord(channel),.00052,-.017],[.001*coord(channel),.00052,.017]);
  }
 }
 function detectors(s,data){
  const {stage:id,row,f,channel}=s;
  const key=id==='calibrate'?channel+'c':row;
  const count=i=>data.raw[row*N+i]/23000;
  stripe.fill(row,(i,j)=>{
   const t=Math.sqrt(count(i));return [13+119*t,41+211*t,45+119*t];
  });
  pixels.fill(key,(i,j)=>{
   const k=N-1-i;
   if(id==='calibrate'&&Math.abs(k-channel)<1)return [255,176,23];
   if(id==='calibrate'&&j>13)return heat(data.p[k]/3.55);
   return level(Math.sqrt(count(k)));
  });
  if(front.visible){
   const dots=[];
   for(let i=0;i<320;i++){
    const k=Math.floor(N*frac(i*.61803));
    if(frac(i*.45756)>.18+.82*Math.exp(-data.p[k]))continue;
    const a=clamp(s.z-.021*(i%23)/23,.0098,screen-.0003);
    dots.push([coord(k)*.001,.00748*(frac(i*.355)-.5),a]);
   }
   // Preserve the beam footprint as the lens pulls back for the 55 cm flight.
   const factor=1+3.5*Math.sin(Math.PI*s.travel)**2;
   front.scale.setScalar(factor);front.position.z=s.z*(1-factor);
   kit.setParticles(front,dots.map(([x,y,z])=>[x/factor,y/factor,s.z+(z-s.z)/factor]));
   const flash=[];
   if(s.travel>.88)for(let i=0;i<180;i++){
    const k=Math.floor(N*frac(i*.61803+f*.15));
    if(frac(i*.3843)<Math.sqrt(count(k)))flash.push([coord(k)*.001,.00748*(frac(i*.316+f*5)-.5),screen-.00035]);
   }
   kit.setParticles(light,flash.slice(0,96));
  }
  if(cones.visible){
   const points=[[],[]];
   for(const {arg,d}of rays)for(let j=0;j<8;j++){
    points[d].push(opticalRay(...arg,clamp(s.z-j*.00045,screen,sensor)));
   }
   points.forEach((arr,i)=>kit.setParticles(conesDots[i],arr));
  }
 }
 let transparent;
 function cutOptics(active){
  if(active===transparent)return;
  transparent=active;
  for(const g of [frame,lensHolder])for(const m of g.children){
   Object.assign(m.material,{opacity:active?.13:1,transparent:active,depthWrite:!active,needsUpdate:true});
  }
 }
 function update(id,f,s){
  cutOptics(id==='camera'||id==='rotation');
  const turn=id==='rotation'||id==='sinogram';
  replay.visible=false;
  const analysis=id==='backproject'||id==='ramp'||id==='reconstruct';
  const exposed=id==='section'||id==='attenuation'||analysis||turn||id==='scintillator'&&f<.34||id==='stack'&&f<.21;
  cap.visible=!exposed;cut.visible=exposed&&!analysis;
  rotor.rotation.y=turn?s.theta:0;
  const detector=id==='scintillator'||id==='camera'||id==='calibrate';
  signals.visible=!!s;
  stripe.m.visible=!!s&&detector&&!(id==='camera'&&s.travel>.25);
  pixels.m.visible=!!s&&detector;
  lensHolder.visible=lensGlass.visible=!(id==='calibrate'||id==='camera'&&s.travel>.76);
  if(!s)return;
  const data=scan();
  if(cut.visible)foil.fill('winding',(i,j)=>{
   const v=data.mu[j*N+i];
   if(Math.hypot(coord(i),coord(j))>9)return [0,0,0,0];
   if(v<.005)return [15,32,51];
   if(v>.68)return [247,176,29];
   if(v>.4)return [158,188,201];
   if(v>.17)return [223,139,68];
   if(v>.08)return [52,160,158];
   return [32,73,93];
  });
  beam.visible=id==='cell'||id==='attenuation'||turn;
  display.visible=analysis||turn||id==='attenuation';
  path.visible=id==='attenuation';
  cursor.visible=rimLight.visible=id==='section';rimLight.position.z=.0000625;
  if(cursor.visible)cursor.position.x=.001*coord(Math.round(f*(N-1)));
  front.visible=light.visible=id==='scintillator';
  cones.visible=id==='camera';
  bandGroup.visible=id==='stack'&&f>.21;
  if(bandGroup.visible)for(let j=0;j<9;j++){
   const m=bands[j];m.visible=j<s.band;
   m.material.color.setHex(j===s.band-1?amber:teal);m.material.opacity=j===s.band-1?.82:.43;
  }
  if(detector)detectors(s,data);
  if(turn||analysis)maps(s,data);
  if(id==='attenuation'){
   for(const m of [slice.m,projected.m,map.m,indicator,trace,selected,markRow])m.visible=false;
   across.visible=true;
  }
  if(beam.visible)transmit(s,data);
 }
 update('overview',0,null);
 return {update};
}
