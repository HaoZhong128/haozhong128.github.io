import {BO,SR,BTS,stations,spacing,refillAt,ringState,ringStages,profileAt,bunchAt,ports} from './alba-rings.js';
const PI=Math.PI,TAU=2*PI;
const along=(p,d,t)=>[p[0]+d[0]*t,p[1]+d[1]*t,p[2]+d[2]*t];
const right=d=>[-d[2],0,d[0]],v=[0,1,0];
const ink=0x284463,slate=0x517596,steel=0xc6d9e8,white=0xeef3f7,copper=0xc5763c,
 cobalt=0x396fa4,maroon=0xad3852,teal=0x168886,indigo=0x66549b,amber=0xf5aa34,
 blue=0x1667cf,green=0x008e87,orange=0xee8516,violet=0x8c4ac4;
const tags={bo:'boFocus',boRing:'boRamp',boIn:'boInjection',boOut:'extraction',
 bts:'transfer',srm:'monitor',srIn:'bump',sr:'storage',rf:'rf',harm:'harmonic'};
const onBo=new Set(['bo','boRing','boIn','boOut']), onSr=new Set(['sr','rf','harm','srIn']);
const live=new Set(ringStages);
const index=(r,s)=>({s,p:r.at(s),d:r.dir(s)});
const interpolate=(p,q,t)=>p.map((x,i)=>x+t*(q[i]-x));
const atBump=s=>index(SR,s);
export function buildRings(kit){
 const T=kit.THREE,root=new T.Group(),dynamic=new T.Group(),groups={},inventory={BO:[],SR:[],BTS:[]};
 root.name='ALBA · BO / BTS / SR';dynamic.name='ALBA · beams and fields';kit.equipment.add(root);kit.beam.add(dynamic);
 const radiators=ports.concat({bl:'04',s:33.6,at:u=>along(SR.at(33.6),SR.dir(33.6),u)});
 const gaps=[],kickers=[],monitors=[],fanouts=[],caps=[],surfaces=[],halos=[],bins=new Map();
 for(const [name,chapter] of Object.entries(tags)){
  const g=new T.Group();g.name='ALBA · '+name;g.userData.chapter=chapter;
  groups[name]=g;root.add(g);
 }
 const pose=new T.Object3D(),q0=new T.Quaternion(),q1=new T.Quaternion(),vec=new T.Vector3(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0);
 const shapes={box:()=>new T.BoxGeometry(),collar:()=>new T.TorusGeometry(1,.123,6,16).rotateY(PI/2),
  axle:()=>new T.CylinderGeometry(1,1,1,14).rotateZ(-PI/2),rod:()=>new T.CylinderGeometry(1,1,1,16)};
 // A pose is (beam axis, up, inward). Build a small number of batches,
 // split only by chapter, cut plane and primitive. This lets a chapter
 // remove the upper halves without relocating any pole, sensor or coil.
 function matrix(e,x,y,z,w,h,b,roll=0,pitch=0){
  q0.setFromAxisAngle(Y,-Math.atan2(e.d[2],e.d[0]));
  pose.quaternion.copy(q0);
  if(roll)pose.quaternion.multiply(q1.setFromAxisAngle(X,roll));
  pose.position.fromArray(e.p).add(vec.set(x,y,z).applyQuaternion(pose.quaternion));
  if(pitch)pose.rotateZ(pitch);
  pose.scale.set(w,h,b);pose.updateMatrix();return pose.matrix;
 }
 function body(key,e,x,y,z,w,h,b,color,cap=false,roll=0,shape='box',pitch=0){
  const id=key+'/'+cap+'/'+shape;
  if(!bins.has(id))bins.set(id,{key,cap,shape,records:[]});
  bins.get(id).records.push([matrix(e,x,y,z,w,h,b,roll,pitch).clone(),color]);
 }
 function base(key,e,l,r){
  const len=Math.min(l,.65);
  body(key,e,0,-r-.047,0,len,.08,r*2.15,slate);
  body(key,e,0,-r-.143,0,len*.76,.1,r*1.4,ink);
  for(const z of [-1,1])body(key,e,0,-r-.092,z*r*.63,len*.53,.047,.045,steel);
 }
 function collar(key,e,x,r,col=tint(e)){body(key,e,x,0,0,r,r,r,col,false,0,'collar');}
 function tint(e){return e.kind==='sext'?teal:steel;}
 function bending(r,e,key){
  const n=Math.max(4,Math.ceil(e.length/.29)),l=e.length/n;
  const h=r===BO?.262:.318,span=r===BO?.57:.66;
  const col=r===BO?cobalt:r===SR?0x2d6890:0x455bb0;
  for(let i=0;i<n;i++){
   const ref=index(r,e.s+l*(i+.5-n/2));
   for(const sign of [-1,1]){
    const cut=sign>0;
    body(key,ref,0,sign*(h-.003),0,l*.995,.148,span,col,cut);
    body(key,ref,0,sign*(h-.098),0,l*.995,.05,.235,ink,cut);
    for(const z of [-1,1]){
     body(key,ref,0,sign*(h-.094),.196*z,l*.994,.053,.081,copper,cut);
     if(i===0||i===n-1)body(key,ref,0,sign*(h+.082),z*.139,.093,.027,.154,steel,cut);
    }
   }
   // The C yoke is on the inside, leaving the photon fan free to exit.
   body(key,ref,0,0,span/2-.022,l*.991,h*2,.088,ink,true);
   if(i===1||i===n-2)base(key,ref,.24,h+.078);
  }
 }
 function multi(r,e,key){
  const poles=e.kind==='quad'?4:6,size=poles===4?.285:.211;
  const l=e.length*.946,color=r===BTS?indigo:poles===6?teal:e.family.startsWith('QV')?0xcd6742:maroon;
  for(let pole=0;pole<poles;pole++){
   const roll=TAU*(pole+.5)/poles,cut=Math.cos(roll)>.001;
   const width=2*size*Math.tan(PI/poles)*.99;
   body(key,e,0,size,0,l,.062,width,color,cut,roll);
   body(key,e,0,(size+.082)/2,0,l*.82,size-.083,width*.24,ink,cut,roll);
   body(key,e,0,size*.75,0,l*.85,.062,width*.54,copper,cut,roll);
   body(key,e,0,.098,0,l*.96,.043,width*.27,slate,cut,roll);
  }
  if(poles===4)base(key,e,l,size+.063);
 }
 function pickup(key,e){
  if(e.kind==='corrector'){
   const n=e.vertical?4:2;
   for(let i=0;i<n;i++){
    const roll=TAU*i/n,cut=i===0;
    body(key,e,0,.183,0,.152,.04,.205,slate,cut,roll);
    body(key,e,0,.145,0,.134,.043,.115,copper,cut,roll);
   }
  }else if(e.kind==='fsotr'){
   // The destructive foil is parked outside the beam in this example.
   collar(key,e,0,.126);body(key,e,0,.18,0,.134,.19,.107,slate,true);
   body(key,e,0,.303,0,.108,.107,.079,white,true);
  }else{
   collar(key,e,0,e.kind==='bpm'?.1:.134,e.kind==='bpm'?steel:teal);
   if(e.kind==='bpm')for(let j=0;j<4;j++)body(key,e,0,.127,0,.04,.055,.04,amber,j===0||j===3,TAU*(j+.5)/4);
  }
 }
 function pulser(key,e,isSeptum){
  const l=e.length,w=key==='srIn'?.408:.239;
  if(!isSeptum)kickers.push(e);
  for(const sign of [-1,1]){
   const cut=sign>0;
   body(key,e,0,.201*sign,0,l,.111,w*2,ink,cut);
   body(key,e,0,.134*sign,0,l*.98,.029,w*1.87,isSeptum?teal:indigo,cut);
   body(key,e,0,.09*sign,0,l*.98,.029,w*1.63,white,cut);
   body(key,e,0,.264*sign,0,l*.53,.036,w*.99,isSeptum?teal:amber,cut);
   for(const z of [-1,1])body(key,e,0,.115*sign,z*w*.883,l*.99,.044,.055,copper,cut);
  }
  body(key,e,0,0,w,l,.508,.074,ink,true);
  for(const x of [-1,1])body(key,e,l*.42*x,-.29,0,.082,.069,w*1.62,slate);
 }
 function cavity(key,e){
  const n=e.cells||1,length=e.length/n,r=e.kind==='harmonic'?.267:n>1?.338:.394;
  for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*length;
   const centre={...e,p:along(e.p,e.d,x),s:e.s+x,key};gaps.push(centre);
   for(let j=0;j<22;j++){
    const a=TAU*(j+.5)/22,cut=Math.cos(a)>0;
    const w=2*r*Math.tan(PI/22);
    body(key,e,x,r,0,length*.96,.042,w,copper,cut,a);
    for(const side of [-1,1]){
     body(key,e,x+side*length*.422,r*.715,0,.04,r*.54,w*.77,0xc09154,cut,a);
     body(key,e,x+side*length*.32,r*.421,0,length*.29,.069,w*.52,0xd78b43,cut,a);
     body(key,e,x+side*length*.18,r*.413,0,.03,.082,w*.4,amber,cut,a);
    }
   }
  }
  // The coupling waveguide, not the beam axis, sits off the tangent.
  for(const x of [-1,1])collar(key,e,x*(e.length/2+.011),.119,steel);
  body(key,e,0,.016,-r-.096,.124,.148,.247,slate);
  body(key,e,0,.016,-r-.252,.176,.198,.068,white);
  body(key,e,0,.016,-r-.428,.199,.181,.33,ink);
  if(e.kind==='cavity'&&n===1){
   for(const side of [-1,1]){
    body(key,e,side*.158,.014,-r-.22,.127,.144,.23,slate);
    body(key,e,side*.158,.014,-r-.372,.133,.16,.086,amber);
   }
  }
  base(key,e,e.length*.9,r+.025);
 }
 function id(key,e){
  // Rows identify the device type. Individual periods of the inactive
  // beamlines are compressed. BL04 and its full SCW30 live in the optics model.
  const n=e.family==='W'?12:22,rows=e.family==='EPU'?4:2;
  for(let i=0;i<n;i++)for(let row=0;row<rows;row++){
   const a=TAU*row/rows+(rows===4?PI/4:0),x=e.length*((i+.5)/n-.5);
   body(key,e,x,.16,0,e.length/n*.92,.129,rows===4?.17:.31,(row+i)%2?maroon:cobalt,Math.cos(a)>0,a);
  }
  for(const sign of [-1,1]){
   body(key,e,0,sign*.275,0,e.length,.098,.48,ink,sign>0);
   body(key,e,0,sign*.347,0,e.length*.91,.06,.36,slate,sign>0);
  }
  for(const x of [-1,1])base(key,index(SR,e.s+x*e.length*.33),.23,.365);
 }
 for(const [name,r] of Object.entries({BO,SR,BTS}))for(const e of r.elements){
  let key=r===BO?'bo':r===SR?'sr':'bts';
  if(e.kind==='kicker'||e.kind==='septum')key=e.id==='BO-IN'?'boIn':['BO-OUT','EX-SEPTUM'].includes(e.id)?'boOut':'srIn';
  else if(e.kind==='cavity')key=r===BO?'boRing':'rf';
  else if(e.kind==='harmonic')key='harm';
  inventory[name].push(e);
  if(e.kind==='bend')bending(r,e,key);
  else if(e.kind==='quad'||e.kind==='sext')multi(r,e,key);
  else if(e.kind==='kicker'||e.kind==='septum')pulser(key,e,e.kind==='septum');
  else if(e.kind==='cavity'||e.kind==='harmonic')cavity(key,e);
  else if(e.kind==='id')id(key,e);
  else pickup(key,e);
 }
 // Septum sheet, nominally 16 mm inside SR. Its chamber has a distinct
 // stored-beam channel and a curved side channel meeting 22 mm inside.
 body('srIn',atBump(-.336),0,0,.192,1.682,.166,.012,teal);
 for(const m of stations.monitors){
  const frame={p:m.mirror,d:m.d};
  body('srm',frame,0,0,0,.245,.023,.174,0xb5e7ee,false,0,'box',PI/4);
  body('srm',frame,0,.177,0,.112,.059,.112,slate,false,0,'rod');
  body('srm',frame,0,.333,0,.147,.207,.147,ink,false,0,'rod');
  for(const y of [.251,.373,.414])body('srm',frame,0,y,0,.155,.029,.155,steel,false,0,'rod');
  body('srm',frame,0,.525,0,.112,.19,.112,slate,false,0,'rod');
  body('srm',frame,0,.68,0,.531,.164,.425,ink);
  body('srm',frame,0,.781,0,.457,.037,.347,0x293853);
  for(const side of [-1,1])body('srm',frame,.245*side,.794,0,.019,.012,.343,steel);
  monitors.push(frame);
 }
 for(const port of ports){
  const r={p:port.at(8.7),d:port.d};fanouts.push(r);
  // The directed photon path first shares the magnet aperture with the beam.
  // Show the larger independent pipe only beyond the bending chamber.
  const split=port.type==='BM'?3.2:6.65;
  body('sr',r,split/2-8.7,0,0,split,.029,.029,0x809cb2,false,0,'axle');
  body('sr',r,(17.15+split)/2-8.7,0,0,17.15-split,.095,.095,0x809cb2,false,0,'axle');
  for(const [x,l,c] of [[1.14,.36,copper],[2.25,.25,slate],[3.82,.47,copper],[5.3,.65,ink],[7.25,.41,slate]]){
   body('sr',r,x,0,0,l,.31,.32,c);
   for(const side of [-1,1])collar('sr',r,x+side*l*.55,.125);
   body('sr',r,x,-.36,0,.19,.41,.19,slate);
  }
 }
 for(const {key,cap,shape,records} of bins.values()){
  const m=new T.InstancedMesh(shapes[shape](),new T.MeshStandardMaterial({roughness:.43,metalness:.28}),records.length);
  records.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(col));});
  m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
  m.userData.chapter=tags[key];groups[key].add(m);if(cap)caps.push(m);surfaces.push({m,key});
 }
 function tube(r,key,start,end,radius,tint,glow=false){
  const n=Math.ceil((end-start)/.398);
  const c=new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>new T.Vector3(...r.at(start+(end-start)*i/n))));
  const Material=glow?T.MeshBasicMaterial:T.MeshStandardMaterial;
  const m=new T.Mesh(new T.TubeGeometry(c,n,radius,8,false),new Material({color:tint,opacity:glow?.24:.4,transparent:true,depthWrite:false}));
  m.userData.chapter=tags[key];groups[key].add(m);
  if(glow)halos.push({m,key});else surfaces.push({m,key,pipe:true});
 }
 // BL04 owns the full ±1.95 m gap including its vacuum chamber.
 for(const [r,key,start,end,tint]of [[BO,'boRing',0,BO.C,0x256da7],[SR,'sr',35.55,SR.C+31.65,0x007e89],[BTS,'bts',0,BTS.C,0x7553ba]]){
  tube(r,key,start,end,.071,0x96bad1);tube(r,key,start,end,r===BTS?.325:.57,tint,true);
 }

 function bright(m,n){
  Object.assign(m.material,{transparent:true,opacity:n,depthWrite:false,depthTest:false,toneMapped:false});
  m.renderOrder=n>.9?15:10;m.frustumCulled=false;return m;
 }
 const sphere=(n,color,alpha=1)=>bright(kit.particles(n,1,color,dynamic),alpha);
 function slab(n,color,alpha=.85){
  const m=bright(new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color}),n),alpha);
  m.userData.capacity=n;m.instanceMatrix.setUsage(T.DynamicDrawUsage);dynamic.add(m);return m;
 }
 const fresh=sphere(216,blue),stored=sphere(174,green),light=sphere(165,orange),image=sphere(288,0xffcb54),
  activeKicks=slab(4,violet,.68),ramps=slab(40,0x3c97dc,.66),acceleration=slab(15,0xfcac28,.74),
  gain=slab(15,0xfd8c28,.97),tails=sphere(104,blue,.47),spots=sphere(69,green,.5),rays=sphere(100,orange,.54);
 const moving=[fresh,stored,light,image,activeKicks,ramps,acceleration,gain,tails,spots,rays];
 const boMagnets=BO.elements.filter(e=>e.kind==='bend');
 const srm=stations.monitors[1];
 function dot(m,p,size){
  pose.matrix.makeScale(size,size,size).setPosition(...p);
  m.setMatrixAt(m.count++,pose.matrix);
 }
 function cuboid(m,...args){m.setMatrixAt(m.count++,matrix(...args));}
 // Each point keeps its own phase through a focusing cell. Only transverse
 // amplitudes and the envelope vary, avoiding frame-to-frame random noise.
 function bunch(m,p,d,len,w,h,size,n=44,phase=0){
  dot(m,p,size*1.35);
  const x=right(d);
  for(let i=1;i<n;i++){
   const j=i*.61803398875,a=TAU*(j-Math.floor(j))+phase,r=Math.sqrt(i/n),
    z=((i*43)%59/59-.5)*Math.sqrt(1-.8*r*r);
   const p1=along(p,d,z*len),p2=along(p1,x,w*r*Math.cos(a));p2[1]+=h*r*Math.sin(a);
   dot(m,p2,size);
  }
 }
 function trace(m,r,s,len,radius,n=25,bound=false){
  for(let i=1;i<=n;i++){
   const t=i/n,z=s-t*len;if(bound&&z<0)break;
   dot(m,r.at(z),radius*(1-.83*t));
  }
 }
 function pulse(e,k){
  if(k>.001)cuboid(activeKicks,e,0,-.015,0,e.length*.9,.061,.16+.28*k);
 }
 function renderSpots(a){
  const {source,mirror,ccd,d}=srm;
  const x=a.photonProgress*1.95;
  if(x>0)for(let i=0;i<36;i++){
   const l=x-i*.017;if(l<0)break;
   const hit=l<1.16?along(source,d,l):along(mirror,v,l-1.16);
   dot(light,hit,.022*(1-i*.021));
  }
  if(a.photonProgress>0)for(let i=0;i<78;i++){
   const l=i*.025;if(l>x)break;
   dot(rays,l<1.16?along(source,d,l):along(mirror,v,l-1.16),.009);
  }
  const screenAxis=right(d);
  for(const [x,y] of a.monitorHits)dot(image,along(along(along(ccd,d,x*.321),screenAxis,y*.325),v,.021),.0065);
 }
 function fields(a,stage){
  for(const e of gaps){
   const bo=e.key==='boRing',third=e.key==='harm';
   if(stage!==(bo?'boRamp':third?'harmonic':'rf'))continue;
   const l=Math.abs(e.s-(bo?a.boS:a.srS)),w=bo?.78:third?.24:.27;
   let amplitude=Math.max(0,1-l/w);
   if(third)amplitude*=a.harmonic;
   if(amplitude>.001){
    cuboid(acceleration,e,0,0,0,.033,.18*amplitude,.23);
    cuboid(gain,e,0,.015,0,.159*amplitude,.029,.038);
   }
  }
 }
 // A deterministic Gaussian cloud. The faint reference bracket remains one
 // original RMS length on either side while the photographed bunch lengthens.
 const longitudinal=Array.from({length:120},(_,j)=>{
  const r=Math.sqrt(-2*Math.log((j+.5)/120)),v=j*2.39996323;
  return [r*Math.sin(v),.026*Math.cos(v*2.1),.022*Math.sin(v*.7)];
 });
 function lengthen(a){
  const d=SR.dir(a.srS),h=right(d),sigma=.131;
  dot(fresh,a.beam,.018);
  for(const [z,x,y] of longitudinal){
   const p=along(along(a.beam,d,z*sigma*a.spread),h,x);p[1]+=y;
   dot(fresh,p,.014);
  }
  for(const sign of [-1,1]){
   for(let j=0;j<18;j++){
    const q=j*TAU/18,p=along(along(a.beam,d,sign*sigma),h,.057*Math.sin(q));
    p[1]+=.057*Math.cos(q);dot(spots,p,.0062);
   }
   const p=along(a.beam,d,sign*sigma*a.spread);p[1]+=.083;
   dot(light,p,.013);
  }
 }
 function animate(a,stage){
  const f=a.f;
  if(stage==='boInjection'){
   const k=kickers.find(e=>e.id==='BO-IN'),size=.022+a.distance*.0037;
   pulse(k,a.kick);
   bunch(fresh,a.beam,BO.dir(a.boS),size*6,size*1.42,size,size,34);
   trace(tails,BO,a.boS,size*29,size,34);
  }else if(stage==='boFocus'){
   for(let i=0;i<=31;i++){
    const s=a.boS-3.1+i*.2,{sigmaX,sigmaY}=profileAt(s),p=BO.at(s),d=BO.dir(s);
    for(const sign of [-1,1]){
     dot(tails,along(p,right(d),sign*sigmaX*.134),.018);
     dot(spots,along(p,v,sign*sigmaY*.134),.018);
    }
   }
   bunch(fresh,a.beam,BO.dir(a.boS),.795,.131*a.sigmaX,.131*a.sigmaY,.022,88,TAU*f*.94);
  }else if(stage==='boRamp'){
   for(const e of boMagnets)cuboid(ramps,e,0,.388,0,e.length*.93,.068,.04+.659*a.fieldT/.873);
   bunch(fresh,a.beam,BO.dir(a.boS),2.72,.38,.26,.427,32);trace(tails,BO,a.boS,13,.44,44);
   fields(a,stage);
  }else if(stage==='extraction'||stage==='transfer'||stage==='monitor'){
   const size=stage==='monitor'?.018:.033;
   if(stage==='extraction'){
    const k=kickers.find(e=>e.id==='BO-OUT');pulse(k,a.kick);
    for(let i=0;i<66;i++)dot(spots,BO.at(stations.extraction+i*.095),.019);
   }
   if(stage!=='monitor'||f<.53){
    bunch(fresh,a.beam,BTS.dir(a.btsM),size*15,size*1.5,size,size,43);
    trace(tails,BTS,a.btsM,stage==='monitor'?.39:2.55,size,32,true);
   }
   if(stage==='monitor')renderSpots(a);
  }else if(stage==='bump'){
   for(const e of kickers)if(e.id.startsWith('K'))pulse(e,a.kick);
   for(let i=0;i<64;i++){
    const s=-3.9+i*.124,ds=stations.exit-s;
    dot(spots,bunchAt(s,a.kick),.021);
    if(ds>0&&BTS.C-ds<=a.btsM)dot(tails,BTS.at(BTS.C-ds),.022);
    else if(ds<=0&&s<=a.srS)dot(tails,bunchAt(s,a.kick,a.offsetMm),.021);
   }
   bunch(stored,a.stored,[1,0,0],.529,.039,.032,.026);
   bunch(fresh,a.beam,f<.5?BTS.dir(a.btsM):[1,0,0],.292,.036,.027,.024);
  }else if(stage==='damping'){
   bunch(stored,a.stored,[1,0,0],.398,.029,.018,.0095,64);
   bunch(fresh,a.beam,[1,0,0],.244,.023,.014,.0095,52);
   for(let i=0;i<52;i++){
    const x=(i/51-.5)*.81;
    dot(spots,along(a.stored,[1,0,0],x),.0035);
    dot(tails,along(a.beam,[1,0,0],x),.0035);
   }
  }else if(stage==='topup'){
   // Show one in four distant buckets, plus the complete group that is
   // being replenished. Their longitudinal phase is locked to the same train.
   for(let i=0;i<448;i++){
    if(i>=40&&i%4)continue;
    dot(stored,SR.at(a.srS-i*spacing),i<40?.223:.296);
   }
   if(f>=.7){
    for(let i=0;i<40;i++){
     const x=a.lead-i*spacing;
     if(x<0)break;
     dot(fresh,refillAt(x-BTS.C),i===0?.524:.315);
    }
   }
  }else if(stage==='storage'){
   bunch(fresh,a.beam,SR.dir(a.srS),2.9,.38,.28,.395);
   trace(tails,SR,a.srS,12,.447,42);
   for(const p of radiators){
    if(p.bl==='15')continue; // first light, routine user mode unconfirmed
    const age=(a.srS-p.s+SR.C)%SR.C;
    if(age<16)for(let j=0;j<7;j++){
     const x=age-j*.56;if(x>0)dot(light,p.at(x),.314-j*.028);
    }
   }
  }else if(stage==='rf'||stage==='harmonic'){
   const size=stage==='rf'?.007+.00332*a.distance:.02;
   if(stage==='harmonic')lengthen(a);
   else bunch(fresh,a.beam,SR.dir(a.srS),size*6.79,.047+size*.66,.034+size*.45,size,72);
   if(stage==='rf')trace(tails,SR,a.srS,size*26,size,28);
   fields(a,stage);
  }
 }
 let previous='';
 function update(stage,f=0,state){
  const active=live.has(stage),overview=stage==='overview';
  const a=state&&state.stage===stage?state:ringState(stage,f);
  const arrival=stage==='wiggler'&&f<.04;
  const appearance=arrival?'approach':stage;
  if(previous!==appearance){
   previous=appearance;
   const bo=stage.startsWith('bo'),bt=['extraction','transfer','monitor','bump'].includes(stage),
    sr=arrival||['bump','damping','topup','storage','rf','harmonic'].includes(stage);
   for(const {m,key,pipe} of surfaces){
    const shown=overview||onBo.has(key)&&bo||onSr.has(key)&&sr||stage==='topup'&&key==='bts'||bt&&(
     ['bts','srm','boOut','srIn'].includes(key)||stage==='extraction'&&key==='bo');
    let opacity=shown?1:active?.106:.031;
    if(stage==='monitor'&&key!=='srm')opacity=key==='bts'?.32:.044;
    if(stage==='extraction'&&key==='bo')opacity=.51;
    if((stage==='bump'||stage==='damping')&&key==='sr')opacity=.22;
    if(stage==='bump'&&key==='srm')opacity=.13;
    if(stage==='rf'&&key==='sr')opacity=.44;
    if(pipe)opacity*=.337;
    const transparent=opacity<.999;
    if(m.material.transparent!==transparent)m.material.needsUpdate=true;
    m.material.transparent=transparent;m.material.depthWrite=!transparent;m.material.opacity=opacity;
   }
   for(const {m,key} of halos)m.visible=overview||stage==='boRamp'&&key==='boRing'||
    (arrival||stage==='storage'||stage==='topup')&&key==='sr';
   for(const m of caps)m.visible=!active||stage==='boRamp'||stage==='storage'||stage==='topup';
  }
  dynamic.visible=active;
  for(const m of moving)m.count=0;
  if(active)animate(a,stage);
  for(const m of moving){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true;}
  return a;
 }
 update('overview');
 return {root,groups,inventory,caps,gaps,monitors,kickers,fanouts,dynamic,fresh,stored,light,image,activeKicks,update};
}
