import {seedLine,singleLine,halo,haloWidth,seedState,modulators,radiators,chicanes,devices,thz,dumpPath,xuvPath,thzPath,photonAt,wiggle,phaseMap,laser,transmitted} from './flash-seed.js';
import {add,mul,sub,mix,unit,smooth,clamp,fraction,lerp} from './flash-time.js';
const pi=Math.PI,tau=2*pi,east=[1,0,0],axes=[-1,1];
const navy=0x183956,iron=0x2d5977,steel=0x7998ac,silver=0xb6d2df,teal=0x008478,brass=0xcf8637,copper=0xb96430,red=0xe95a5a,blue=0x1575b7;
const frac=v=>v-Math.floor(v),seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const singleId='tenth';
export function buildSeed(kit,mark=()=>{}){
 const T=kit.THREE,vec=p=>new T.Vector3(...p),root=new T.Group(),active=new T.Group();
 root.name='FLASH1 · seeded undulators and extraction';kit.equipment.add(root);kit.beam.add(active);
 const parts=new Map(),obj=new T.Object3D(),layers=[];
 const torus=new T.TorusGeometry(1,.093,7,32).rotateY(pi/2);
 const shapes={box:new T.BoxGeometry(),pin:new T.CylinderGeometry(1,1,1,14),rim:torus,
  barrel:new T.CylinderGeometry(1,1,1,20,1,true).rotateZ(pi/2),
  lower:new T.CylinderGeometry(1,1,1,25,1,true,0,pi).rotateZ(pi/2).rotateX(pi),
  plate:new T.RingGeometry(.37,1,32,1,0,pi).rotateY(pi/2).rotateX(pi)};
 const inventory={fullPeriods:0,chicaneMagnets:0};
 // x follows the machine axis, y is local vertical, z is horizontal.
 function frame(p,d,id,preset='both'){
  const u=vec(d),z=u.clone().cross(vec([0,1,0])).normalize(),y=z.clone().cross(u);
  const pose=new T.Matrix4().makeBasis(u,y,z).setPosition(...p);
  function part(shape,c,x,y,z,w,h,b,layer='body',angle=0){
   const key=[id,shape,preset,layer,Math.floor(p[0]/9)].join(':');
   if(!parts.has(key))parts.set(key,{id,shape,preset,layer,items:[]});
   obj.position.set(x,y,z);obj.rotation.set(angle,0,0);obj.scale.set(w,h,b);obj.updateMatrix();
   parts.get(key).items.push({m:pose.clone().multiply(obj.matrix),c});
  }
  const box=(...a)=>part('box',...a),pin=(c,x,y,z,r,l,layer)=>part('pin',c,x,y,z,r,l,r,layer);
  const rim=(x,r,c=steel,layer='body')=>part('rim',c,x,0,0,r,r,r,layer);
  const shell=(x,r,l,layer='glass',c=silver)=>part('barrel',c,x,0,0,l,r,r,layer);
  function stand(x,y,w,l){
   box(iron,x,y-.017,0,l,.034,w);
   for(const a of axes){
    pin(steel,x,y-.164,a*w*.33,.017,.286);
    box(navy,x,y-.314,a*w*.33,l*.79,.038,w*.39);
    pin(brass,x,y-.058,a*w*.33,.024,.031);
   }
  }
  return {part,box,pin,rim,shell,stand};
 }
 const station=(x,id)=>frame(seedLine.at(x),seedLine.dir(x),id);
 function channel(r,a,b,id,radius=.026,preset='both',n=1){
  let p=r.at(a);
  for(let i=1;i<=n;i++){
   const q=r.at(lerp(a,b,i/n)),d=sub(q,p);
   frame(mix(p,q,.5),unit(d),id,preset).shell(0,radius,Math.hypot(...d)+.00005);
   p=q;
  }
 }
 function along(points,id,radius){for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i],d=sub(q,p);
  frame(mix(p,q,.5),unit(d),id).shell(0,radius,Math.hypot(...d)+.00004);
 }}
 for(const [a,b,id]of [[158,163.35,'halo'],[166.15,170,'modOne'],[176.2,180.1,'modTwo'],[184.592,185.45,'echoBands'],[185.45,194.95,'planar'],[194.95,217.35,'polarisation'],[217.35,223.15,'lola']])channel(seedLine,a,b,id,id==='lola'?.021:.014);
 channel(seedLine,223.15,243,'separateXUV',.033,'both',223);
 channel(seedLine,243,249.85,'terahertz',.057);
 along(dumpPath.points,'pit',.057);along(thzPath.points,'pit',.047);
 along(xuvPath.points,'offsetMirrors',.025);
 // Three vertical four-dipole chicanes. The last one has two matched
 // geometry sets so its effective longitudinal dispersion can change.
 for(const [i,c]of [...chicanes,singleLine.chicanes[2]].entries()){
  const route=i===3?singleLine:seedLine,id=i===3?singleId:c.id,preset=i<2?'both':i===2?'dual':'single';
  for(let j=1;j<c.edges.length;j++)channel(route,c.edges[j-1],c.edges[j],id,.0056,preset,j%2?11:1);
  for(const m of c.bends){
   const {box,stand,rim}=frame(route.at(m.x),route.dir(m.x),id,preset);
   if(i<3)inventory.chicaneMagnets++;
   for(const a of axes){
    const cover=a>0?'lid':'body';
    box(navy,0,0,.085*a,m.length,.19,.056,cover);
    box(brass,0,0,.043*a,m.length*.96,.17,.029,cover);
    box(steel,0,0,.021*a,m.length*.88,.113,.013,cover);
    if(a<0)box(teal,0,-.098,0,m.length,.023,.212);
    for(const b of axes)box(copper,b*m.length*.4,.096,.061*a,.014,.015,.066,cover);
    rim(a*(m.length/2+.02),.013);
   }
   stand(0,-.115,.219,m.length*.55);
  }
 }
 // Seed 1 enters in CH1, leaves in CH2, where the independent, shorter
 // second pulse is steered in. Seed 2 exits during CH3.
 const optical=[[chicanes[0].mid,'coupleUV',1],[chicanes[1].mid-.2,'overfold',-1],[chicanes[1].mid+.2,'singleSeed',1],[chicanes[2].mid,'echoBands',-1]];
 for(const [x,id,s]of optical){
  const {box}=frame([x,0,0],unit([1,0,s]),id);
  box(0x52adb0,0,0,-s*.002,.045,.006,.0033);
  box(brass,0,0,-s*.005,.047,.007,.002);
  const base=frame([x,0,-.225],[0,0,1],id);
  base.shell(0,.024,.36);base.rim(-.17,.036);base.rim(.17,.028);
  base.box(steel,0,-.053,0,.13,.026,.092);
  base.stand(0,-.065,.107,.137);
 }
 // Matching doublets, BPM rings and adjustable jaws.
 function quadrupole(x,id){
  const {box,stand,rim}=station(x,id);
  for(const i of axes){
   box(iron,0,0,i*.119,.172,.226,.048,i>0?'lid':'body');
   box(teal,0,i*.118,0,.172,.046,.205,i>0?'lid':'body');
   for(const j of axes)box(brass,0,.065*i,.065*j,.19,.037,.047,i>0&&j>0?'lid':'body',pi/4);
   rim(i*.137,.042);
  }
  stand(0,-.148,.215,.19);
 }
 for(const x of [158.62,159.52,160.31,162.44])quadrupole(x,'halo');
 for(const u of [...modulators,...radiators])quadrupole(u.a-.338,u.id);
 for(const x of [224.72,226.07,227.54,231.35,238.15,241.38])quadrupole(x,'separateXUV');
 const aperture=station(161.4,'halo');
 for(const i of axes){
  // Retain the jaw edge and the 23 mm opening in the cutaway. The
  // raised view clears the adjacent FLASH2 reverse bend in the full model.
  if(i<0)aperture.box(copper,0,i*.071,0,.26,.096,.19);
  else {
   aperture.box(copper,0,.071,-.0275,.26,.096,.135);
   aperture.box(copper,0,.071,.0675,.26,.096,.055,'lid');
  }
  aperture.box(steel,0,i*.165,0,.35,.053,.229);
  for(const j of axes)aperture.pin(teal,.087*j,.132*i,0,.018,.046);
  aperture.rim(i*.21,.046);
 }
 aperture.stand(0,-.208,.23,.348);
 // Each keeper contributes a physical positive and negative half-period.
 for(const u of devices){
  const {a,b,L,period,n,id,kind}=u,apple=kind==='UE35',long=kind==='THz',mod=kind==='U84';
  const {box,pin,stand,rim}=station((a+b)/2,id);
  const h=long?.104:mod?.025:.017;
  if(!long)inventory.fullPeriods+=n;
  for(const side of axes){
   const cover=side>0?'lid':'body';
   for(const lateral of apple?axes:[0]){
    const dz=.0235*lateral,shift=side*lateral*period/8;
    for(let j=0;j<(long?22:2*n);j++){
     const c=long?brass:(j%2?blue:red),x=(j+.5-(long?11:n))*period/2+shift;
     const w=period*.495;
     if(long){
      box(iron,x,side*.244,0,w*.8,.217,.495,cover);
      box(copper,x,side*.161,0,w*.97,.071,.544,cover);
      box(j%2?teal:blue,x,side*.116,0,w*.75,.02,.437,cover);
     }else {
      const H=mod?.044:.029;
      box(c,x,side*(h+H/2),dz,w,H,apple?.045:mod?.133:.092,cover);
      if(mod)box(steel,x+w*.44,side*(h+.018),dz,w*.12,.037,.136,cover);
      if(apple)box((side*lateral>0?0x00a09b:0xe6a85d),x,side*(h+.032),dz,w*.92,.005,.045,cover);
     }
    }
   }
   const depth=long?.38:mod?.083:.068;
   box(navy,0,side*depth,0,L,long?.054:.026,long?.57:mod?.152:.115,cover);
   for(const j of axes){
    box(steel,0,side*(depth+.02),j*(long?.233:.043),L,.009,long?.053:.015,cover);
    if(side<0)rim(j*(L/2+.053),long?.08:.022,teal);
   }
  }
  for(const a of axes){
   const x=L*.31*a,y=long?-.42:-.1;
   stand(x,y,long?.71:.254,long?.34:.21);
   box(iron,x,0,long?-.394:-.119,long?.142:.081,long?.856:.267,long?.122:.059);
   pin(steel,x,0,long?-.305:-.081,long?.024:.009,long?.856:.255);
   pin(brass,x,long?.441:.131,long?-.305:-.081,long?.034:.016,long?.069:.032);
  }
 }
 // 3.64 m travelling-wave transverse deflector and input waveguide.
 const tds=station(219.92,'lola');
 for(let i=0;i<104;i++){
  const x=-1.82+(i+.5)*.035;
  tds.part('lower',i%3===0?brass:copper,x,0,0,.034,.077,.077);
  tds.part('plate',brass,x,0,0,.077,.077,.002);
  tds.part('lower',copper,x,0,0,.034,.077,.077,'lid',pi);
 }
 tds.box(iron,0,-.106,0,3.85,.054,.21);tds.box(brass,0,.18,-.187,3.32,.076,.093);
 for(const a of axes){tds.stand(a*1.23,-.145,.29,.26);tds.rim(a*1.84,.087);tds.box(copper,a*1.606,.077,-.114,.101,.18,.11);}
 function horizontal(x){
  const m=station(x,'separateXUV');
  for(const a of axes){
   const lid=a>0?'lid':'body';
   m.box(navy,0,.187*a,0,.73,.083,.433,lid);
   m.box(brass,0,.113*a,0,.71,.054,.402,lid);
   m.box(teal,0,.071*a,0,.65,.028,.329,lid);
  }
  m.stand(0,-.256,.43,.592);
 }
 horizontal(223.51);horizontal(229.21);
 // Vertical dump bend, cooling pipes and a cutaway absorber.
 for(let i=0;i<10;i++){
  const p=dumpPath.at(.11*i),q=dumpPath.at(.11*(i+1));
  const {box}=frame(mix(p,q,.5),unit(sub(q,p)),'pit');
  for(const a of axes){
   const lid=a>0?'lid':'body';
   box(navy,0,0,a*.193,.12,.362,.087,lid);
   box(brass,0,0,a*.113,.114,.293,.061,lid);
   box(steel,0,0,a*.079,.110,.262,.011,lid);
  }
 }
 const sink=frame(dumpPath.points.at(-1),unit(sub(dumpPath.points.at(-1),dumpPath.points.at(-2))),'pit');
 for(let i=0;i<14;i++)sink.box(i%2?iron:steel,.058+.085*i,0,0,.069,.19+i*.026,.19+i*.026);
 sink.shell(.586,.398,1.41);for(const j of [0,.46,.9,1.25])sink.rim(j,.389,teal);
 for(const a of axes)for(const b of axes)sink.box(copper,.576,a*.28,b*.18,1.318,.041,.041);
 // XUV mirrors, two differential pumping stations and gas chamber.
 for(const [i,p]of xuvPath.points.slice(1,3).entries()){
  const {box,stand}=frame(p,[Math.cos(pi/120),0,Math.sin(pi/120)],'offsetMirrors');
  const s=i?1:-1;
  box(0x69bdc6,0,0,s*.007,.55,.074,.013);
  box(navy,0,0,s*.038,.58,.101,.047);
  box(brass,0,-.076,s*.046,.59,.035,.114);
  stand(0,-.127,.287,.41);
 }
 for(const [a,b]of [[236.1,236.67],[239.3,239.86],[243.22,244.1],[244.55,257.42],[257.9,258.72]]){
  const p=photonAt(a),q=photonAt(b),g=frame(mix(p,q,.5),unit(sub(q,p)),'fl10');
  const L=Math.hypot(...sub(q,p)),tube=L>5;
  g.shell(0,.107,L,'glass',0x61aabb);
  for(const a of axes){g.rim(a*L*.49,.121);g.stand(a*L*.37,-.124,.238,.16);}
  if(tube){
   for(const j of [-4,-2,0,2,4]){
    g.rim(j,.106,teal);
    g.pin(iron,j,-.155,0,.035,.104);
    g.box(steel,j,-.265,0,.212,.123,.225);
   }
  }else{
   for(const j of axes){const layer=j>0?'lid':'body';g.pin(steel,0,.151*j,0,.059,.103,layer);g.box(iron,0,.231*j,0,.17,.079,.149,layer);}
  }
 }
 for(const [key,{id,shape,preset,layer,items}]of parts){
  const glass=layer==='glass'||shape==='rim';
  const mat=new T.MeshStandardMaterial({roughness:.39,metalness:.39,side:T.DoubleSide,transparent:glass,opacity:shape==='rim'?.71:glass?.21:1,depthWrite:!glass});
  const m=new T.InstancedMesh(shapes[shape],mat,items.length);
  items.forEach(({m:matrix,c},i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(c));});
  m.name='FLASH1 · '+key;m.userData.chapter=id;root.add(m);layers.push({m,layer,preset,id});
 }
 const palette={bands:0x008878,e:0x116dc7,head:0x00a289,tail:0xef6742,uv1:0x9641c3,uv2:0xd63a8a,xuv:0xf69b16,far:0x009eae,lost:0xe45735};
 const beams=Object.fromEntries(Object.entries(palette).map(([key,color])=>{
  const m=kit.particles(key==='e'?1170:730,1,color,active);m.name='FLASH1 · '+key;
  Object.assign(m.material,{transparent:true,opacity:key==='e'?.95:.91,depthWrite:false,depthTest:false});
  m.renderOrder=key==='e'?10:11;m.count=0;return [key,m];
 }));
 const matrix=new T.Matrix4();
 function dot(name,p,r){
  const m=beams[name];matrix.makeScale(r,r,r);matrix.setPosition(...p);m.setMatrixAt(m.count++,matrix);
 }
 const lines=[];
 function guide(points,c,a=.64){
  const g=kit.line(points,c,active,a);lines.push(g);g.renderOrder=6;g.material.depthWrite=false;
  return g;
 }
 const undulators=devices.map(u=>guide(seq(u.n*14+1,f=>wiggle(seedLine,lerp(u.begin,u.end,f))),navy,.69));
 const orbits=[seedLine,singleLine].map(r=>guide(seq(1801,f=>r.at(158+f*(249.85-158))),blue,.37));
 const xuvGuide=guide(xuvPath.points,brass),thzGuide=guide(thzPath.points,teal),dumpGuide=guide(dumpPath.points,blue);
 const uvGuides=[[0,1],[2,3]].map(([i,j])=>{
  const x=optical[i][0],y=optical[j][0];
  return guide([[x,0,-.46],[x,0,0],[y,0,0],[y,0,-.46]],i?palette.uv2:palette.uv1);
 });
 // Pair opposite energies at neighbouring positions. The two independent
 // low-discrepancy coordinates keep the initial Gaussian tails symmetric.
 const seeds=seq(768,(_,k)=>{
  const j=(k>>1)+.5;
  const p=Math.sqrt(-2*Math.log(frac(j*.61803398875)))*Math.cos(tau*frac(j*Math.SQRT2));
  return [(k+.5)/768-.5,k%2?p:-p,Math.sin(4.92*k),Math.cos(k*4.92)];
 });
 const dTHz=seedLine.dir(thz.a),horizontalField=[-dTHz[2],0,dTHz[0]];
 function animate(s){
  const {i,x,route:r,f,distance:d}=s;
  const radius=clamp(d*.0026,.00036,.019),width=clamp(.236*d,.073,.56);
  const beamOn=s.point&&i<14;
  for(let j=0;j<devices.length;j++)undulators[j].visible=!!beamOn&&x>=devices[j].a-1&&x<=devices[j].b+1;
  orbits.forEach((g,j)=>g.visible=!!beamOn&&j===+!s.dual);
  xuvGuide.visible=i===12||i>=15;thzGuide.visible=i===14;dumpGuide.visible=i===14;
  uvGuides[0].visible=i>=3&&i<=5&&!!s.point;
  uvGuides[1].visible=i===1||i===2||i>=5&&i<=7;
  if(beamOn){
   // This moving display window spans an integer number of selected
   // wavelengths. Continue the same slice through all nine radiators.
   const span=tau*(s.dual?32*laser.eehg/343:28*laser.hghg/300);
   const bins=new Uint16Array(s.dual?160:140);
   for(const [u,p,y,z] of seeds){
    const phase=span*u,pos=phaseMap(s.dual,phase,s.dual?phase*laser.k:phase,p,s.m1,s.c1,s.m2,s.c2);
    const t=frac((s.dual?pos.t:pos.u)/span+.5)-.5;
    bins[Math.min(bins.length-1,Math.floor((t+.5)*bins.length))]++;
    const v=x+t*width,part=i===0?1.5-.98*clamp((v-158)/2.9):1;
    const du=radius*part*(.5+Math.abs(p))*1.17;
    const e=wiggle(r,v),kick=i===11?-.042*s.streak*t*2:0;
    const hue=i===11&&s.streak>.01?t>0?'head':'tail':i<8&&Math.abs(pos.p)>1.62?pos.p>0?'tail':'head':'e';
    dot(hue,add(e,[0,y*du,z*du+kick]),radius*.68);
   }
   if(i===2||i===7){
    // Longitudinal histogram directly above the active slice. Keep the
    // ordinate fixed across the magnetic chicane and between seed modes.
    const m=beams.bands,w=width/bins.length;
    for(const [j,n] of bins.entries()){
     if(!n)continue;
     const v=x+w*(j+.5)-width*.5,h=.0018*n,q=r.at(v);
     matrix.makeScale(.47*w,.0012,h*.5);
     matrix.setPosition(v,q[1]+.027,q[2]+.028+h*.5);m.setMatrixAt(m.count++,matrix);
    }
   }
   if(i===0)for(const [y,z,u] of halo){
    const a=x+haloWidth*(u-.5),clip=Math.abs(y)>.023;
    if(a<161.27||!clip)dot('e',add(r.at(a),[0,y,z]),radius*.72);
    else if(a<161.68)dot('lost',[161.27,y,z],radius*.85);
   }
   if(i===11&&s.streak>0){
    // The virtual diagnostic reference is enlarged in the transverse plane.
    for(let j=0;j<121;j++){
     const t=j/120-.5;
     dot(t<0?'tail':'head',[x+t*width,.019*Math.sin(t*pi),-.084*s.streak*t],radius*.59);
    }
   }
   for(const [j,id] of ['uv1','uv2'].entries()){
    if(!uvGuides[j].visible)continue;
    const a=optical[j*2][0],b=optical[j*2+1][0];
    for(let q=0;q<208;q++){
     const v=x+width*1.34*(q/207-.5),z=v<a?v-a:v>b?b-v:.012*Math.sin(q/207*4*tau-s.phase);
     if(z<-.46)continue;
     dot(id,[clamp(v,a,b),.00019,z],radius*.79);
    }
    if(Math.abs(x-a)<1.01||Math.abs(x-b)<1.01){
     const input=Math.abs(x-a)<Math.abs(x-b);
     for(let q=0;q<95;q++){
      const t=frac(f*3+q/95),v=(input?a:b);
      dot(id,[v,0,-.45*(input?1-t:t)],radius*.59);
     }
    }
   }
   if(i>=8&&i<=12){
    const helix=smooth(fraction(x,195.1,195.73));
    const amp=(.004+.010*Math.sqrt(s.gain))*clamp(d*.5,.51,1.95),L=clamp(width*1.34,.078,.85);
    for(let j=0;j<354;j++){
     const v=x+L*(j/353-.30),a=tau*j/353*4-s.phase;
     if(v<185.45)continue;
     const p=photonAt(v);dot('xuv',add(p,[0,amp*helix*Math.sin(a),amp*Math.cos(a)]),radius*.83);
    }
   }
   if(i===13&&x>=thz.begin){
    for(let j=0;j<213;j++){
     const v=x+1.2*(j/212-.5),a=4*pi*j/212-s.phase;
     if(v<thz.begin)continue;
     dot('far',add(seedLine.at(v),mul(horizontalField,.035*Math.cos(a))),radius*.95);
    }
   }
  }
  if(i===14){
   if(s.point)for(let j=0;j<144;j++){
    const v=j/143;
    dot('e',add(dumpPath.at(x-.38*v),[0,.015*Math.cos(3*j),.017*Math.sin(j*2.7)]),radius);
   }
   const end=dumpPath.points.at(-1),v=unit(sub(end,dumpPath.points.at(-2)));
   if(x>=dumpPath.C-.000001)for(let j=0;j<136;j++){
    const a=j/135;dot('lost',add(add(end,mul(v,.98*a)),[0,.15*a*Math.sin(j),.17*a*Math.cos(j*2)]),.024);
   }
   const light=s.lightDistance;
   for(let j=0;j<222;j++){
    const a=j/221,offset=light+1.2*(a-.5);
    const p=offset<0?add(thzPath.points[0],mul(dTHz,offset)):thzPath.at(offset);
    dot('far',add(p,mul(horizontalField,.035*Math.cos(4*pi*a-s.phase))),radius*.95);
   }
  }
  if(s.photon&&i>=15){
   for(let j=0;j<450;j++){
    const t=frac(f*9+j*.774775),v=x+clamp(d*.46,.49,4)*(t-.5);
    if(v>260||frac(.618034*j)>transmitted(fraction(v,244.55,257.42)))continue;
    const b=photonAt(v);
    dot('xuv',add(b,[0,.006*Math.sin(2.31*j),.006*Math.cos(2.31*j)]),radius*.74);
   }
   if(i===16&&s.drift>0&&s.drift<1)for(let j=0;j<68;j++){
    const g=frac(j*.622+f*4);
    dot('lost',[x-.79*g,g*.085*Math.sin(j*2.13),.4+g*.085*Math.cos(j*2.13)],radius*.8);
   }
  }
 }
 const labels=[
 ['Aperture','准直器',161.4,'halo'],['300 nm','300 nm 种子光',178.16,'singleSeed'],['HGHG · 10','HGHG · 10 倍频',184.48,'tenth'],
 ['CH1 · UV 1','CH1 · 第一束种子光',chicanes[0].mid,'coupleUV','coupleUV overview'],['UM1 · 343 nm','UM1 · 343 nm',168.27,'modOne'],
 ['CH2 · UV 2','CH2 · 第二束种子光',173.3,'overfold'],['UM2 · 300 nm','UM2 · 300 nm',178.34,'modTwo'],
 ['CH3 · EEHG','CH3 · 回声聚束',184.4,'echoBands'],['U32 × 3','平面型 U32 × 3',186.53,'planar'],
 ['UE35','UE35 波荡器',195.98,'apple'],['APPLE-III × 6','APPLE-III × 6',206.55,'polarisation','overview polarisation'],
 ['LOLA','横向偏转腔 LOLA',220.26,'lola'],['5°','水平偏转 5°',229.19,'separateXUV'],
 ['THz · 400 mm','太赫兹 · 400 mm',245.05,'terahertz','overview terahertz']
 ];
 for(const [en,zh,x,id,ids]of labels)mark(en,zh,seedLine.at(x),id,ids||id);
 mark('Dump','地下收集器',dumpPath.points.at(-1),'pit');
 mark('M1','第一面镜',xuvPath.points[1],'offsetMirrors');mark('M2','第二面镜',xuvPath.points[2],'offsetMirrors');
 mark('FL10','光束线 FL10',photonAt(251.12),'fl10','overview fl10');
 let prev=null;
 function update(id,f,state){
  const s=state===undefined?seedState(id,f):state;
  active.visible=!!s;
  if(id!==prev){
   prev=id;
   for(const {m,layer,preset,id:part}of layers)m.visible=!(id==='pit'&&part==='fl10')&&(!s||layer!=='lid')&&(preset==='both'||preset===(!s||s.dual?'dual':'single'));
  }
  for(const m of Object.values(beams)){m.count=0;m.visible=false;}
  if(!s){for(const l of lines)l.visible=false;return;}
  animate(s);
  for(const m of Object.values(beams))if(m.count){m.visible=true;m.instanceMatrix.needsUpdate=true;}
 }
 update('overview',0,null);
 return {root,active,inventory,beams,update};
}
