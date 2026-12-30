import {add,mix,sub,mul,unit,lerp,smooth,fraction,clamp} from './fermi-time.js';
import {front,exit,G2,presto,pm1a,pm1b,pm2,screen,screenPoint,padresPaths,normal,axis,order1,first,sampleAngle,detector,absorption,arrival} from './fermi-padres.js';
const ink=0x183b55,navy=0x305d78,cyan=0x007b83,steel=0x6b8a9d,light=0xb5ced9,copper=0xc87839,gold=0xe8a944,blue=0x116bcc;
const amber=0xff9e22,violet=0x8555d1,green=0x04ab92,red=0xe95f42,both=[-1,1],rad=Math.PI/180,pi=Math.PI;
const sample=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const glass=opacity=>({transparent:true,opacity,depthWrite:false}),frac=x=>x-Math.floor(x);
export function buildPadres(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),dynamic=new T.Group();
 root.name='PADReS';dynamic.name='PADReS diagnostic pulses';
 kit.equipment.add(root);kit.beam.add(dynamic);
 const group=(name,id,p,theta=0,parent=root)=>{
  const g=new T.Group();g.position.fromArray(p);g.rotation.y=-theta;g.name=name;g.userData.chapter=id;parent.add(g);return g;
 };
 const box=(g,x,y,z,w,h,l,c,m)=>kit.box(x,y,z,w,h,l,c,g,m);
 const rod=(g,x,y,z,r,l,c,dir='y',m)=>kit.cylinder(x,y,z,r,l,c,g,dir,m);
 const surface=(g,geo,c,m)=>{
  const b=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.37,metalness:.38,...m}));g.add(b);return b;
 };
 function flange(g,x,r,c=steel,t=.004){
  const m=surface(g,new T.TorusGeometry(r,t,8,32),c);m.position.x=x;m.rotation.y=pi/2;return m;
 }
 function bed(g,y,d,w){
  box(g,0,y,0,d,.018,w,navy);
  for(const a of both){
   box(g,d*.32*a,y-.087,0,.03,.16,.75*w,steel);
   for(const b of both)rod(g,.32*d*a,y-.087,.34*w*b,.0084,.163,light);
  }
  box(g,0,y-.17,0,d*1.09,.023,w*1.23,ink);
 }
 function sleeve(g,length,r,opacity){
  const geo=new T.CylinderGeometry(r,r,length,36,1,true).rotateZ(pi/2);
  return surface(g,geo,steel,{side:T.DoubleSide,...glass(opacity)});
 }
 function tube(p,q,r=.048,id='aperture'){
  const d=sub(q,p),length=Math.hypot(...d),g=group('Transport',id,mix(p,q,.5),Math.atan2(d[2],d[0]));
  sleeve(g,length,r,.21);
  for(const a of both)flange(g,a*length/2,r,navy,.0038);
  const n=Math.ceil(length/2.15);
  for(let j=1;j<n;j++){
   const x=length*(j/n-.5);flange(g,x,r,steel,.006);
   box(g,x,-r-.113,0,.065,.224,.036,navy);box(g,x,-r-.219,0,.173,.026,.145,steel);
  }
 }
 function lift(p,id,name,shutter=false,angle=0){
  const g=group(name,id,p,angle);bed(g,-.118,.167,.193);sleeve(g,.156,.058,.18);
  for(const a of both){flange(g,.078*a,.058,navy);rod(g,0,.065,.072*a,.0067,.351,steel);}
  box(g,0,.171,0,.096,.017,.165,navy);rod(g,0,.209,0,.021,.077,cyan);
  rod(g,0,.156,0,.008,.086,light);
  if(shutter)box(g,0,.116,0,.048,.084,.11,copper);
  else{
   const c=rod(g,0,.109,0,.033,.004,green,'x');c.rotation.y=.59;
   const f=flange(g,0,.036,ink,.0036);f.position.y=.109;f.rotation.y+=.59;
  }
  return g;
 }
 // A movable pair of hollow truncated pyramids. The exit planes of the
 // two inserts oppose one another. The display aperture is enlarged ×4.
 const blades=[],jaws=[],caps=[];
 function aperture(p,index){
  const g=group('BDA '+index,'aperture',p);bed(g,-.166,.264,.24);
  for(const j of both){
   const h=group('Tapered aperture','aperture',[0,0,0],0,g);
   const shift=j*.049;h.position.x=shift;
   for(let i=0;i<4;i++){
    const a=i*pi/2,u=group('7.6° copper face','aperture',[0,0,0],0,h);
    u.rotation.x=a;if(index===2&&i===0)caps.push(u);
    const m=box(u,0,.0532,0,.092,.014,.106,copper);m.rotation.z=j*.132645;
    box(u,0,.071,0,.095,.013,.106,navy);
    for(const x of both)rod(u,x*.031,.077,0,.005,.008,light);
   }
   for(const k of both)rod(h,0,k*.093,0,.014,.04,steel);
   if(index===2)jaws.push([h,j]);
  }
 }
 function monitor(p,id,angle=0){
  const g=group('Copper blade BPM',id,p,angle);bed(g,-.132,.176,.196);
  for(const j of both)flange(g,j*.072,.066,steel,.005);
  for(let i=0;i<4;i++){
   const arm=group('Blade '+i,id,[0,0,0],0,g);
   arm.rotation.x=i*pi/2;
   const bx=i%2?.008:-.008;
   const d=box(arm,bx,.02495,0,.012,.0313,.037,copper);
   box(arm,bx,.047,0,.025,.014,.044,light);
   rod(arm,bx,.067,0,.009,.036,steel);rod(arm,bx,.087,0,.021,.014,ink);
   rod(arm,bx,.104,0,.015,.023,cyan);
   if(p[2]===-1&&p[0]<290)blades.push(d);
  }
 }
 const cells=[];
 function ioniser(p){
  const g=group('Low pressure I₀','gas',p);bed(g,-.126,.32,.214);
  const wall=sleeve(g,.29,.097,.09);
  for(const sign of both){
   flange(g,.145*sign,.097,steel,.006);flange(g,.161*sign,.057,cyan,.004);
   box(g,0,.065*sign,0,.214,.008,.095,sign<0?copper:steel);
   for(const z of both)box(g,0,.074*sign,z*.042,.19,.01,.008,ink);
   rod(g,0,.086*sign,0,.013,.04,light);rod(g,0,.11*sign,0,.02,.018,cyan);
  }
  if(p[2]===-1)cells.push({g,wall});
 }
 const gasBody=[];
 function absorber(p){
  const g=group('GA · 6 m','attenuation',p);
  const shell=sleeve(g,6,.135,.18);
  for(const a of both){
   for(const x of [3,2.94,2.44,1.2,.25])flange(g,x*a,.139,x===3?cyan:navy,.014);
   for(const x of [.86,2.45]){
    box(g,x*a,-.242,0,.083,.213,.107,steel);
    box(g,x*a,-.358,0,.28,.027,.311,navy);
   }
   for(const x of [2.72,2.87]){
    rod(g,a*x,-.187,0,.045,.13,steel);
    rod(g,a*x,-.263,0,.065,.039,cyan);rod(g,a*x,-.328,0,.055,.101,navy);
   }
  }
  rod(g,0,.228,0,.024,.21,steel);rod(g,0,.347,0,.042,.065,navy);
  rod(g,0,.398,0,.026,.061,copper);
  if(p[2]===-1)gasBody.push(shell);
 }
 function early(z,index){
  const p=d=>[251+d,0,z];
  lift(p(24.8),'aperture','Ce:YAG · out');lift(p(25.3),'aperture','Shutter · open',true);
  aperture(p(25.7),index);monitor(p(26.1),'bpm');ioniser(p(27.3));absorber(p(33.3));ioniser(p(38.9));
  for(const [a,b]of [[24,24.72],[24.88,25.22],[25.38,25.595],[25.805,26.026],[26.174,27.135],[27.465,30.3],[36.3,38.735],[39.065,index===1?40.22:41.155]])tube(p(a),p(b));
 }
 early(-2,1);early(-1,2);
 const cutaways=[];
 function carrier(name,id,p,angle,sign,L,grating=false){
  const g=group(name,id,p,angle);bed(g,-.159,L+.102,.18);
  const y=grating?.081:.049;
  box(g,0,-.101,-sign*.054,L*.82,.089,.035,navy);
  for(const side of both)rod(g,L*.34*side,-.102,-sign*.041,.008,.096,light);
  const rows=grating?[-1,0,1]:[0];
  for(const i of rows){
   const row=group(name+' optic',id,[0,y*i,0],0,g);
   const h=grating?.025:.037;
   box(row,0,0,-sign*.0218,L,h,.04,steel);
   box(row,0,0,-sign*.00114,L,h,.00175,grating?[ink,gold,light][i+1]:0x72c9de);
   box(row,0,0,-sign*.048,L*.91,h+.018,.016,navy);
   for(const k of both){
    rod(row,.31*L*k,0,-.059*sign,.005,.011,copper,'z');
    box(row,k*L*.448,0,-.035*sign,.011,h+.009,.024,light);
   }
   if(grating){
    const grooves=new T.InstancedMesh(new T.BoxGeometry(.00027,.020,.00018),new T.MeshStandardMaterial({color:ink}),76);
    for(let k=0;k<76;k++){const u=k/75-.5;grooves.setMatrixAt(k,new T.Matrix4().makeTranslation(.06*(u+.02*(.25-u*u)),0,-sign*.00015));}
    row.add(grooves);if(i>0)cutaways.push(row);
   }
  }
  return g;
 }
 carrier('PM1a','merge',pm1a,2.5*rad,1,.4);
 const slider=carrier('PM1b','merge',pm1b,0,-1,.25);
 carrier('PM2a','merge',pm2,-2.5*rad,-1,.3);
 carrier('PRESTO · G2','presto',presto,-2.5*rad,1,.25,true);
 const along=(p,delta,a=5*rad)=>add(p,mul(axis(a),delta));
 for(const [a,b]of [[.25,2.399],[2.55,5.42],[5.59,6.01]])tube(along(pm1a,a),along(pm1a,b),.04,'merge');
 monitor(along(pm1a,2.47),'merge',5*rad);
 lift(along(pm1a,5.51),'merge','YAG · hutch 1',false,5*rad);
 for(const [a,b]of [[41.64,43.423],[43.577,45.517],[45.683,46.33],[46.99,49.57],[50.19,52.8]])tube(front(a),front(b),.038,'merge');
 monitor(front(43.5),'merge',-5*rad);
 lift(front(45.6),'merge','YAG · hutch 2',false,-5*rad);
 // The collector intercepts only the dispersed first order. The optical
 // path through the lens is visible in the cutaway view of the Ce:YAG.
 const cam=group('Detector carriage','sampler',screen,sampleAngle);
 const wheel=rod(cam,.00062,0,0,.0125,.0012,0x66bf89,'x',glass(.52));
 flange(cam,.001,.0139,ink,.0013);
 flange(cam,.004,.0143,light,.001);
 for(const [x,d,r,c]of [[.014,.008,.012,ink],[.022,.009,.013,steel],[.03,.012,.011,navy],[.038,.005,.014,copper]])rod(cam,x,0,0,r,d,c,'x');
 for(const x of [.011,.017,.024,.03,.035])flange(cam,x,.012,light,.00054);
 box(cam,.056,0,0,.032,.031,.036,navy);box(cam,.073,0,0,.005,.032,.039,cyan);
 box(cam,.043,-.023,0,.078,.009,.045,steel);
 box(cam,.043,-.031,0,.106,.008,.07,ink);
 for(const j of both)rod(cam,.043,-.038,j*.022,.0025,.128,steel,'x');
 const display=group('CCD / vertically summed', 'sampler',[-.002,0,0],0,cam);
 const im=detector(),mat=new T.Matrix4();
 const pix=new T.InstancedMesh(new T.BoxGeometry(.00028,.000415,.000241),new T.MeshBasicMaterial({color:0xffffff}),im.rows*im.cols);
 const offset=i=>(i-(im.cols-1)/2)*.000248;
 for(let j=0;j<im.rows;j++)for(let i=0;i<im.cols;i++){
  const n=j*im.cols+i,p=im.counts[n];
  pix.setMatrixAt(n,mat.makeTranslation(0,(j-16)*.000428,offset(i)));
  pix.setColorAt(n,new T.Color(0x081e38).lerp(new T.Color(0x21cfbc),clamp(p/38)).lerp(new T.Color(0xfff7aa),clamp((p-32)/28)));
 }
 display.add(pix);const bar=box(display,-.00033,0,0,.00018,.015,.00019,amber,{emissive:0xca780f});
 const minis=group('Column integrals','sampler',[-.00041,-.0091,0],0,display);
 const strips=sample(im.cols,(_,i)=>{
  const h=.00005+im.spectrum[i]/700*.008;
  return box(minis,0,-h/2,offset(i),.0002,h,.00022,cyan,{emissive:0x0d877a});
 });
 const clouds=[];
 function channel(name,c,n){
  const m=kit.particles(n,.001,c,dynamic);m.name=name;
  Object.assign(m.material,{transparent:true,opacity:.97,depthTest:false,depthWrite:false});
  m.renderOrder=13;clouds.push(m);return m;
 }
 const pump=channel('39.9 nm',amber,530),probe=channel('13.3 nm',violet,560),hit=channel('Blade or gas loss',red,340);
 const ions=channel('N₂⁺',green,100),electrons=channel('Photoelectrons',blue,140),atoms=channel('Neutral N₂',0x75a7be,127);
 const counted=channel('Ce:YAG signal',0x56fbbf,168),beamlet=channel('m = 1',0x6042dc,290);
 function pulse(m,points,r){
  if(!points.length)return;
  const a=r*1000;m.visible=true;m.position.fromArray(points[0]);m.scale.setScalar(a);
  kit.setParticles(m,points.map(p=>mul(sub(p,points[0]),1/a)));
 }
 const traces=[];
 function trace(name,pts,c,ids,opacity=.74){
  const line=kit.line(pts,c,dynamic,opacity);line.name=name;line.renderOrder=9;
  Object.assign(line.material,{depthWrite:false,depthTest:false});
  traces.push([line,ids]);return line;
 }
 for(const i of both){
  trace('FEL-2 centreline',[front(38.9),pm2,presto,exit].map(p=>add(p,[0,.0014*i,0])),i<0?violet:amber,['merge','presto','sampler']);
 }
 trace('Alternate path',[pm1a,pm1b],0x69929f,['merge'],.46);
 for(const w of [-.026,-.014,0,.014,.026])trace('G2 → Ce:YAG',order1(13.3,w),violet,['presto'],.56);
 const guides=both.map(j=>{
  const guide=trace('Accepted cone',[24,25.7,26].map(d=>[251+d,0,j*d/25.7]),cyan,['aperture'],.62);
  guide.position.z=-1;return guide;
 });
 const gasGuide=group('Ion collection field','gas',[278.3,0,-1],0,dynamic);
 for(const x of [-.079,-.04,0,.04,.079]){
  const arrow=kit.arrow([x,.054,0],[0,-1,0],.105,green,gasGuide);arrow.setLength(.105,.012,.007);
 }
 const reservoir=sample(34,(_,j)=>[278.3+.194*(frac(.38196*j)-.5),.102*(frac(.7139*j+.23)-.5)*(j<11?.067:1),-1+(j<11?.007:.067)*(frac(.4523*j)-.5)]);
 const seed=sample(352,(_,i)=>{
  const a=Math.sqrt(-2*Math.log((i+.5)/352)),theta=i*2.39996323;
  return {a:Math.cos(theta)*a,b:Math.sin(theta)*a,k:frac(i*.4417),rank:frac(i*.41313+.006)};
 });
 const events=sample(153,(_,i)=>[frac(.7723*i),frac(.31367*i+.27),frac(.43067*i)]);
 const labels=[
  ['BDA · FEL-2','光阑 · FEL-2',front(25.7),'aperture','aperture'],
  ['BPM 1', '位置监测器 1',front(26.1),'bpm'],
  ['I₀ · N₂','强度计 · 氮气',front(27.3),'gas'],
  ['6 m','6 米气室',front(33.3),'attenuation','attenuation'],
  ['I₀ · 2','下游强度计',front(38.9),'attenuation'],
  ['PM2a','反射镜 PM2a',pm2,'merge'],
  ['PM1b · out','PM1b · 已移出',add(pm1b,[0,0,.25]),'merge'],
  ['PRESTO','PRESTO',presto,'presto','overview presto'],
  ['m = 1','一级衍射',mix(presto,screen,.71),'presto'],
  ['Ce:YAG','闪烁屏',screen,'sampler'],
  ['m = 0','零级反射',exit,'sampler','presto sampler']
 ];
 for(const a of labels)mark(...a);
 function update(id,f,s){
  // The PM1b dogleg belongs to FEL-1 only. The active FEL-2 path is clear
  // throughout its separate run, including an arbitrary direct chapter seek.
  const firstRun=['split','firstLine','seed1','shear','seed2','echo','harmonic','radiator1','gain1','dump1'].includes(id);
  slider.position.z=pm1b[2]+.25*(firstRun?0:id==='selector'?smooth(fraction(f,.22,.61)):1);
  for(const a of guides)a.scale.z=.002*(s?.gap??8);
  for(const g of caps)g.visible=id!=='aperture'&&id!=='bpm';
  for(const [g,j]of jaws)g.position.z=j*.002*(20-(s?.gap??8));
  for(const g of cutaways)g.visible=id!=='presto';
  for(const [i,m]of blades.entries()){
   const strength=s?.bpm?.[['top','right','bottom','left'][i]]||0;
   m.material.emissive.setHex(id==='bpm'?0xff6611:0).multiplyScalar(4.6*strength);
  }
  gasGuide.visible=id==='gas'&&s?.field>.01;
  for(const {wall}of cells)wall.material.opacity=id==='gas'?.055:.24;
  for(const m of gasBody)m.material.opacity=id==='attenuation'?.1:.24;
  display.visible=id==='sampler'&&f>.16&&f<.91;
  wheel.visible=!display.visible;
  dynamic.visible=!!s;
  for(const m of clouds){m.visible=false;m.count=0;}
  for(const [m,ids]of traces)m.visible=ids.includes(id);
  if(!s)return;
  const {d,distance:r}=s,close=clamp(.0028*r,.00046,.023);
  const lost=[],warm=[],cold=[];
  if(id==='aperture'||id==='bpm'){
   const bda=id==='aperture',spread=bda?.0192:.0048,span=bda?Math.max(.36,.35*r):.26;
   for(const [j,a]of seed.entries()){
    const z=spread*a.a+(bda?0:s.bpm.offset*.006),y=spread*a.b;
    const q=d+span*(frac(a.k+3.12*f)-.46);
    const stop=bda?Math.abs(z)>.002*s.gap||Math.abs(y)>.040:Math.max(Math.abs(y),Math.abs(z))>.0093;
    // Intersect the first inward-facing taper or the upstream blade face.
    const excess=Math.max(Math.abs(y)-.040,Math.abs(z)-.002*s.gap);
    const edge=bda?25.7+(z>0||Math.abs(y)>.040?-.003-clamp(excess/Math.tan(7.6*rad),0,.092):.003):
     26.1+(Math.abs(y)>.0093?-.014:.002);
    if(stop&&q>edge){if(q-edge<.028)lost.push([edge+251,y,-1+z]);continue;}
    (j%2?warm:cold).push([251+q,y,-1+z]);
   }
  }else if(id==='gas'){
   const states=[],ion=[],elec=[];
   for(const [i,p]of reservoir.entries()){
    const t=i<11?fraction(f,arrival(i)-.14,arrival(i)):0;
    if(!t){states.push(p,add(p,[.003,.001,0]));continue;}
    const a=mix(p,[p[0],-.059,p[2]],smooth(t)),b=mix(p,[p[0],.059,p[2]],smooth(2*t));
    ion.push(a,add(a,[.0027,.001,0]));elec.push(b);
   }
   pulse(ions,ion,.0031);pulse(electrons,elec,.0023);pulse(atoms,states,.002);
   for(const [j,a]of seed.entries()){
    const t=frac(f*4+a.k);
    (j%2?warm:cold).push([251+d+(t-.5)*r*.61,a.a*.0038,-1+a.b*.0041]);
   }
  }else if(id==='attenuation'){
   for(const [j,a]of seed.entries()){
    const t=frac(a.k+f*3.07),q=d+(t-.52)*Math.min(3.7,.62*r),nm=j%2?39.9:13.3;
    const p=[251+q,.031*Math.tanh(a.a*.52),-1+.031*Math.tanh(a.b*.52)];
    if(a.rank<absorption(q-30.3,nm))(j%2?warm:cold).push(p);
    else if(a.rank<absorption(q-30.72,nm)&&q<36.3)lost.push(p);
   }
  }else{
   const local=(d,a=0)=>add(front(d),[0,a,0]);
   for(const [j,a]of seed.entries()){
    const t=frac(a.k+f*4.11),q=clamp(d+(t-.52)*Math.min(4.21,.72*r),38.9,52.8);
    const nm=j%2?39.9:13.3;
    if(a.rank>absorption(6,nm)&&id==='merge')continue;
    (j%2?warm:cold).push(local(q,(j%2?1:-1)*(.0017+.00061*a.a)));
   }
   if(id==='presto'||id==='sampler'){
    const spots=[],flying=[];
    if(id==='sampler'){
     bar.position.z=offset(s.col);
     for(const [i,m]of strips.entries())m.visible=i<=s.col;
    }
    for(const [j,[u,v,w]]of events.entries()){
     const t=frac(f*3.25+u),a=order1(13.3,.052*(v-.5));
     if(j<104)flying.push(add(mix(a[1],a[2],t),[0,(w-.5)*.002,0]));
     if(id==='sampler'&&display.visible&&j<36){
      const horizontal=(s.col-(im.cols-1)*.5)*.000248;
      spots.push(add(screenPoint(horizontal,.006*(v-.5)),mul(axis(sampleAngle),-.00266)));
     }
    }
    if(id==='sampler'&&f>.19&&f<.82){
     for(const [u,v] of events.slice(0,95)){
      const t=frac(u+3.5*f);
      flying.push(add(screenPoint(.00021*(v-.5),.005*(u-.5)),mul(axis(sampleAngle),-.002-.096*t)));
     }
    }
    pulse(beamlet,flying,clamp(r*.00147,.00009,.0047));pulse(counted,spots,.000168);
   }
  }
  pulse(pump,warm,close);pulse(probe,cold,close);pulse(hit,lost,close*1.48);
 }
 update('overview',0,null);
 return {root,dynamic,update,channels:clouds};
}
