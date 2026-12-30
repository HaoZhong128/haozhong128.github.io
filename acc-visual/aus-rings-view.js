import {BO,SR,BTS,cell,quarter,boMagnets,srMagnets,ids,stations,inner,shift,extraction,boExcursion,srOffset,achromat,refill,incoming,dispersionPath,ringState,focusWave,optics} from './aus-rings.js';
import {add,sub,mul,unit,lerp,clamp,smooth,fraction} from './aus-time.js';
const pi=Math.PI,turn=pi*2,origin=BO.C/2;
const ink=0x203e59,slate=0x537995,steel=0xb3cfdf,white=0xecf7fc,copper=0xd28342,gunmetal=0x254f6e;
const ruby=0xbe344f,navy=0x245993,berry=0x784da0,ochre=0xe4af39,orange=0xea772a,teal=0x128881;
const blue=0x126cc2,red=0xdb5348,green=0x008879,purple=0x824cbe;
const tag={bo:'combined',petra:'boRF',diagnostic:'flatTop',trim:'bump',split:'extract',bts:'bts',match:'match',
 k:'srBump',injection:'inject',screen:'damp',sr:'achromat',id:'stored',rf:'rf'};
const anchor=(p,d)=>({p,d}),on=(r,s)=>anchor(r.at(s),r.dir(s)),sr=s=>on(SR,s),bo=s=>on(BO,s),tr=m=>on(BTS,m);
const ex=x=>anchor(extraction(x),unit(sub(extraction(x+.0001),extraction(x-.0001))));
const move=(e,x=0,y=0,z=0)=>add(add(e.p,mul(e.d,x)),add([0,y,0],mul(inner(e.d),z)));
const sides=[-1,1];
export function buildRings(kit,mark){
 const T=kit.THREE,root=new T.Group(),dynamic=new T.Group(),bins=new Map(),groups={},panels=[];
 root.name='Clayton · 130.2 m booster, BTS and 14 DBA cells';dynamic.name='Clayton · electron orbits';
 kit.equipment.add(root);kit.beam.add(dynamic);
 const inventory={bo:boMagnets,sr:srMagnets,rf:[],ids:[],kickers:[],ba:BTS.bends,btsQ:BTS.quads};
 for(const [key,id]of Object.entries(tag)){
  const g=new T.Group();g.name='Clayton · '+key;g.userData.chapter=id;root.add(g);groups[key]=g;
 }
 const pose=new T.Object3D(),axis=new T.Vector3(1,0,0),q=new T.Quaternion(),v=new T.Vector3();
 const shape={
  box:()=>new T.BoxGeometry(),
  ring:()=>new T.TorusGeometry(1,.108,5,20).rotateY(pi/2),
  tube:()=>new T.CylinderGeometry(1,1,1,12).rotateZ(pi/2),
  bowl:()=>new T.SphereGeometry(1,16,10)
 };
 // Local axes are beam direction, up and radially inward. Rotating around
 // the first places coils and skew poles without changing the beam centre.
 const matrix=(e,x,y,z,w,h,d,roll=0)=>{
  pose.quaternion.setFromAxisAngle(v.set(0,1,0),-Math.atan2(e.d[2],e.d[0]));
  if(roll)pose.quaternion.multiply(q.setFromAxisAngle(axis,roll));
  pose.position.fromArray(e.p).add(v.set(x,y,z).applyQuaternion(pose.quaternion));
  pose.scale.set(w,h,d);pose.updateMatrix();return pose.matrix;
 };
 function part(key,e,x,y,z,w,h,d,col,layer='body',roll=0,primitive='box'){
  // Keep nearby hardware batched while allowing the camera frustum to
  // discard distant sectors, even when the target lies inside the ring.
  const arc=key==='sr'||key==='bo'?Math.floor(Math.atan2(e.p[2],e.p[0])*3/pi):'';
  const id=key+layer+primitive+arc;
  if(!bins.has(id))bins.set(id,{key,layer,primitive,entries:[]});
  bins.get(id).entries.push([matrix(e,x,y,z,w,h,d,roll).clone(),col]);
 }
 function rim(k,e,x,r,color=steel,layer='body'){part(k,e,x,0,0,r,r,r,color,layer,0,'ring');}
 const pipe=(k,e,len,r=.048)=>part(k,e,0,0,0,len,r,r,steel,'pipe',0,'tube');
 const rail=(k,e,len,w,y,color=slate)=>part(k,e,0,y,0,len,.075,w,color);
 function stand(k,e,len,r=.26){
  rail(k,e,len,r*2.2,-.371);rail(k,e,len*.84,r*1.74,-.448,ink);
  for(const z of [-1,1])part(k,e,0,-.315,r*z*.64,len*.68,.097,.05,steel);
 }

 function pole(k,e,l,n,c,sideCut=false){
  const r=k==='bo'?.154:n===4?.199:.18,pitch=2*r*Math.tan(pi/n);
  for(let i=0;i<n;i++){
   const roll=(i+(n===4?.5:0))*turn/n;
   if(sideCut&&Math.sin(roll)<-.6)continue;
   const lid=Math.cos(roll)>.01?'cap':'body';
   part(k,e,0,r,0,l,.045,pitch*.981,c,lid,roll);
   part(k,e,0,.60*r,0,l*.86,.69*r,pitch*.27,ink,lid,roll);
   part(k,e,0,.69*r,0,l*.78,.27*r,pitch*.52,copper,lid,roll);
   part(k,e,0,.32*r,0,l*.93,.118*r,pitch*.22,c,lid,roll);
   if(n===6&&k==='sr')part(k,e,.33*l,.73*r,0,.025,.033,pitch*.55,teal,lid,roll);
  }
 }
 function bending(k,e,l,c,gradient=0){
  for(const sign of sides){
   const layer=sign>0?'cap':'body';
   part(k,e,0,.212*sign,0,l,.12,.536,c,layer);
   for(const z of sides){
    part(k,e,0,.096*sign,z*.066,l*.993,.09+gradient*z,.129,ink,layer);
    part(k,e,0,.134*sign,z*.183,l*.975,.048,.074,copper,layer);
   }
  }
  part(k,e,0,0,.257,l,.41,.069,gunmetal,'cap');
 }
 function corrector(k,e,l,roll=0){
  for(let j=0;j<2;j++){
   const phi=roll+j*pi,cap=j===0?'cap':'body';
   part(k,e,0,.142,0,l,.055,.307,orange,cap,phi);
   part(k,e,0,.091,0,l*.82,.039,.226,gunmetal,cap,phi);
  }
 }
 function bpm(k,e,r=.093){
  rim(k,e,0,r,teal);
  for(let i=0;i<4;i++)part(k,e,0,r+.021,0,.044,.051,.047,i%2?steel:ochre,i===0||i===3?'cap':'body',pi*(i+.5)/2);
 }
 function kicker(k,e,l){
  stand(k,e,l,.19);
  for(const q of sides){
   const cap=q===1?'cap':'body';
   part(k,e,0,q*.17,0,l,.089,.38,berry,cap);
   part(k,e,0,q*.10,0,l*.945,.037,.28,ink,cap);
   for(const z of sides)part(k,e,0,q*.11,.132*z,l*.94,.069,.035,ochre,cap);
   part(k,e,.314*l*q,-.245,-.124,.086,.17,.067,steel);
  }
 }
 function manifold(k,e,l){
  const x=l*.14;
  part(k,e,x,.034,-.399,.155,.144,.47,slate);
  part(k,e,x,.20,-.609,.153,.439,.19,gunmetal);
  part(k,e,x,.414,-.609,.199,.041,.239,steel);
  for(const z of sides){
   part(k,e,-x,z*.304,0,.099,.237,.104,steel,'cap');
   part(k,e,-x,z*.416,0,.151,.045,.155,copper,'cap');
  }
 }
 function cavity(k,e,n){
  const rf=n===1,a=rf?.31:.232,d=rf?.34:.146;
  stand(k,e,rf?.88:1.72,a);
  for(let i=0;i<n;i++){
   const z=(i-.5*(n-1))*.30;
   part(k,e,z,0,0,d,a,a,rf?0xce753b:0xba6332,'shell',0,'bowl');
   rim(k,e,z,a,copper);
   for(const sign of sides){
    rim(k,e,z+sign*d*.78,a*.606,gunmetal,'shell');
    part(k,e,z+sign*d*.766,0,0,.071,.078,.078,ochre,'shell',0,'tube');
   }
  }
  manifold(k,e,rf?.91:1.46);
  if(rf){
   for(const x of [-.25,.25]){
    part(k,e,x,.054,.274,.108,.109,.317,steel,'cap');
    part(k,e,x,.054,.448,.145,.149,.127,ink,'cap');
   }
   inventory.rf.push(e.p);
  }
 }
 function septum(k,e,l,blade=0){
  for(const q of sides){
   const cap=q>0?'cap':'body';
   part(k,e,0,.119*q,0,l,.082,.212,berry,cap);
   part(k,e,0,.066*q,0,l*.98,.023,.149,copper,cap);
   if(blade&&q>0)part(k,e,0,.009,blade,l,.124,.012,ochre);
  }
 }
 // The injection straight from −2.06 m to +2.06 m belongs to the linac
 // branch, including the open chamber shared with the injection kicker.
 for(let j=0;j<4;j++){
  const a=j*quarter;
  for(let i=0;i<65;i++){
   const e=bo(a+2.06+(i+.5)*(quarter-4.12)/65);
   pipe('bo',e,(quarter-4.12)/65+.006,.04);
   rail('bo',e,(quarter-4.12)/65,.461,-.335);
  }
  if(j>0)pipe('bo',bo(a),4.12,.045);
  for(let i=0;i<8;i++){
   const e=bo(a+4.1+i*(quarter-8.2)/7);
   part('bo',e,0,-.531,0,.59,.34,.39,slate);
   part('bo',e,0,-.715,0,.72,.047,.51,ink);
  }
 }
 for(const g of boMagnets){
  const {s,kind:c,length:l}=g,e=bo(s);
  if(c[0]==='B'){
   const f=c==='BF';
   for(let j=-1;j<=1;j++)bending('bo',bo(s+j*l/3),l/3,f?0x2363a2:0xb83f59,f?.024:-.024);
  }else if(c[0]==='C')corrector('bo',e,l,c==='CV'?pi*.5:0);
  else pole('bo',e,l,c[0]==='Q'?4:6,c[0]==='Q'?teal:ochre,s>origin+2.4&&s<origin+3.5);
 }
 cavity('petra',bo(stations.boRF),5);
 for(const q of sides){bpm('diagnostic',bo(quarter+.41*q),.143);rim('diagnostic',bo(quarter+.57*q),0,.093,slate);}
 stand('diagnostic',bo(quarter),1.61,.196);
 for(const s of stations.boBump)corrector('trim',bo(s),.134);
 kicker('split',bo(stations.boK),.98);
 // The thin septum has a straight, visible divider at 18 mm × 6.
 part('split',bo(origin+1.02),0,0,-.108,1.52,.14,.012,ochre);
 for(const [start,len] of [[.26,1.52],[1.91,1.51]]){
  for(let j=0;j<6;j++){
   const e=ex(start+len*(j+.5)/6);septum('split',e,len/6);
  }
 }
 for(let i=0;i<36;i++)pipe('split',ex(-1.86+(i+.5)*5.36/36),5.36/36+.007,.025);
 const tk=m=>m>=BTS.sei?'injection':m>=BTS.match?'match':'bts';
 for(let i=0;i<114;i++){
  const m=(i+.5)*BTS.C/114,e=tr(m),k=tk(m);
  pipe(k,e,BTS.C/114+.006,.046);
  if(m<BTS.sep)rail(k,e,BTS.C/114,.365,-.346);
 }
 for(const {s,length:l} of BTS.bends){
  for(let i=-2;i<=2;i++)bending(tk(s),tr(s+i*l/5),l/5,ruby);
  stand(tk(s),tr(s),l);
 }
 for(const [i,{s,length:l}]of BTS.quads.entries()){
  pole(tk(s),tr(s),l,4,i%2?teal:navy);
  if(i%2===0)part(tk(s),tr(s),0,-.51,0,.269,.31,.25,slate);
 }
 const monitors=[BTS.bends[0].s+1.09,BTS.bends[1].s+1.06,BTS.bends[2].s+1.14,BTS.sei-.24];
 for(const u of monitors)bpm(tk(u),tr(u));
 for(const m of [BTS.quads[0].s*.46,BTS.bends[2].s-1.09])for(let i=-1;i<=1;i++)rim(tk(m),tr(m),.041*i,.118,slate);
 for(const [s,l] of [[BTS.sep,1.47],[BTS.sei,1.9]]){
  for(let j=0;j<6;j++)septum(tk(s),tr(s+(j+.5)*l/6),l/6,s===BTS.sei?-.058:0);
 }

 for(let j=0;j<14;j++){
  const a=j*cell;
  for(let i=0;i<31;i++){
   const e=sr(a+2.2+(i+.5)*(cell-4.4)/31),l=(cell-4.4)/31;
   pipe('sr',e,l+.011,.048);rail('sr',e,l,.624,-.377);
  }
  if(j===4){
   for(const q of sides)pipe('sr',sr(a+q*1.675),1.05);
  }else pipe('sr',sr(a),4.4);
  for(const u of [2.7,4.95,7.71,cell-4.95,cell-2.7]){
   const e=sr(a+u);
   part('sr',e,0,-.558,0,.478,.31,.487,gunmetal);
   part('sr',e,0,-.729,0,.617,.051,.559,slate);
  }
  for(const u of [2.69,3.928,6.3,7.424,cell-6.3,cell-3.928,cell-2.69])bpm('sr',sr(a+u));
 }
 for(const {s,length:l,kind:c} of srMagnets){
  if(c==='B'){
   for(let i=-2;i<=2;i++)bending('sr',sr(s+i*l/5),l/5,ruby,-.023);
  }else pole('sr',sr(s),l,c==='Q'?4:6,c==='Q'?navy:ochre);
 }
 for(const s of stations.srK){kicker('k',sr(s),.487);inventory.kickers.push(sr(s).p);}
 for(const s of stations.rf)cavity('rf',sr(s),1);
 bpm('screen',sr(1.82),.144);
 for(const s of [10*cell-.85,10*cell+.85]){
  bpm('id',sr(s),.156);stand('id',sr(s),.643);
  for(const sign of sides)part('id',sr(s),0,sign*.167,0,.152,.206,.089,copper,'cap');
 }
 // Cryostat, in-vacuum tank, four offset arrays and a conventional
 // permanent-magnet wiggler have different casings and supports.
 for(const device of ids){
  if(device.sector===5)continue;
  const {type,length:l,s}=device,e=sr(s),cryo=type.startsWith('SC'),apple=type==='APPLE-II';
  inventory.ids.push(e.p);stand('id',e,l,.29);
  if(cryo){
   part('id',e,0,0,0,l,.296,.296,0x5f90ad,'shell',0,'tube');
   for(let i=-2;i<=2;i++)rim('id',e,i*l*.218,.303,steel);
   part('id',e,.12,.412,0,.264,.341,.255,slate);
  }else{
   if(type==='IVU'||type==='CPMU')part('id',e,0,0,0,l,.214,.221,steel,'shell',0,'tube');
   const n=apple?24:type==='PMW'?20:32;
   for(const q of sides){
    const cap=q>0?'cap':'body';
    part('id',e,0,q*.259,0,l,.083,.368,slate,cap);
    for(let i=0;i<n;i++)for(const z of apple?sides:[0]){
     part('id',e,(i+.5-n/2+z*q*.18)*l/n,.128*q,z*.083,.96*l/n,.131,apple?.153:.29,(i%2?1:-1)*q>0?ruby:navy,cap);
    }
   }
   for(const q of sides){
    part('id',e,l*.371*q,0,-.231,.09,.729,.092,gunmetal);
    part('id',e,l*.371*q,.336,0,.119,.075,.52,gunmetal,'cap');
   }
  }
 }
 const geom={};
 for(const {key,layer,primitive,entries}of bins.values()){
  const material=new T.MeshStandardMaterial({roughness:.45,metalness:.28});
  const mesh=new T.InstancedMesh(geom[primitive]??=shape[primitive](),material,entries.length);
  const color=new T.Color();
  entries.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c));});
  mesh.name=key+' / '+layer;groups[key].add(mesh);panels.push({mesh,key,layer});
 }
 bins.clear();
 const moving=[];
 function batch(col,n,primitive='dot',alpha=1,depth=false){
  const geometry=primitive==='dot'?new T.SphereGeometry(1,8,5):geom.box;
  const mat=new T.MeshBasicMaterial({color:col,transparent:true,opacity:alpha,depthTest:depth,depthWrite:false});
  const m=new T.InstancedMesh(geometry,mat,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.frustumCulled=false;m.renderOrder=alpha<.6?4:alpha<.98?6:9;m.count=0;dynamic.add(m);moving.push(m);return m;
 }

 const beams={
  fresh:batch(blue,405),stored:batch(green,380),spark:batch(0xf69523,170),red:batch(red,270),
  tail:batch(blue,420,'dot',.56),old:batch(green,480,'dot',.66),axis:batch(0x536e84,307,'dot',.64),
  field:batch(purple,120,'box',.39),light:batch(0xf4a825,116,'box',.65),
  synced:batch(green,44,'box',.72),halo:batch(0x349eda,235,'dot',.29)
 };
 const {fresh,stored,spark,tail,old,axis:guide,field,light,synced,halo}=beams;
 const M=new T.Matrix4();
 function dot(m,p,r){
  M.makeScale(r,r,r);M.setPosition(...p);m.setMatrixAt(m.count++,M);
 }
 function box(m,e,x,y,z,w,h,d){m.setMatrixAt(m.count++,matrix(e,x,y,z,w,h,d));}
 function trace(m,at,start,end,r,n=55){
  for(let i=0;i<=n;i++){const p=at(lerp(start,end,i/n));if(p)dot(m,p,r);}
 }
 function bunch(m,e,length,w,h,r,n=58,phase=0){
  for(let i=0;i<n;i++){
   const phi=i*2.4+phase,tx=i/(n-1)-.5,rho=Math.sqrt(1-4*tx*tx)*(.42+.58*((i*41)%59)/59);
   dot(m,move(e,tx*length,Math.sin(phi)*rho*h,Math.cos(phi)*rho*w),r);
  }
 }

 function ellipse(m,e,h,v,r,n=48){
  for(let i=0;i<n;i++){
   const phase=turn*i/n;
   dot(m,move(e,0,v*Math.cos(phase),h*Math.sin(phase)),r);
  }
 }
 function energise(k,e,v,l){
  const sign=v<0?-1:1,len=(.15+.85*Math.abs(v))*l;
  box(k,e,0,0,0,len,.012,.021);
  for(let j=0;j<6;j++)box(k,e,sign*(len*.5-j*.008),0,0,.009,.014,.012+.011*j);
 }
 function animate(s){
  const {stage,f,u,beam,m}=s;
  if(stage==='combined'){
   trace(guide,BO.at,u-2.39,u+2.39,.011,97);
   for(let j=0;j<9;j++){
    const p=u-.121*j,t=focusWave(p);ellipse(halo,bo(p),.084-.041*t,.084+.041*t,.0098,24);
   }
   bunch(fresh,bo(u),.28,s.h,s.v,.014,110,3*f);
   ellipse(tail,bo(u),s.h,s.v,.011,50);
   for(const b of boMagnets.slice(0,13)){
    if(!b.turn||Math.abs(b.s-u)>2.1)continue;
    for(const side of sides){
     const a=b.kind==='BF'?.096:.182;
     box(b.kind==='BF'?synced:light,bo(b.s),0,-.011,a*side,b.length*.86,.018,.032);
    }
   }
  }else if(stage==='boRF'){
   const e=bo(stations.boRF);
   for(let j=-2;j<=2;j++){
    const v=s.rfSign*(j%2?-1:1);
    energise(v>=0?synced:field,bo(stations.boRF+j*.30),v,.20);
    if(Math.abs(s.x-j*.30)<.12)box(light,e,j*.30,0,0,.127,.254,.157);
   }
   bunch(fresh,bo(u),.127,.034,.025,.009,67);trace(tail,BO.at,u-.396,u,.0089,38);
  }else if(stage==='ramp'){
   for(const b of boMagnets)if(b.turn){
    box(b.kind==='BF'?field:light,bo(b.s),0,.218,0,b.length*.94,.11+.48*smooth(f),.119+.29*smooth(f));
   }
   trace(tail,BO.at,u-8.6,u,.142,73);bunch(fresh,bo(u),1.38,.17+.146*s.size,.14,.187,49);
   dot(halo,beam,.72);dot(fresh,beam,.38);
  }else if(stage==='flatTop'){
   // Repeated stroboscopic observations at the same pair of pickups.
   const e=bo(quarter);
   ellipse(halo,e,.192,.123,.005,77);
   bunch(fresh,e,.12,.191*s.size,.12*s.size,.0072,150,f*4);
   ellipse(tail,e,.191*s.size,.12*s.size,.0063,63);
   for(const q of sides)box(synced,e,.41*q,.06,0,.023,.096+s.size*.168,.049);
  }else if(stage==='bump'||stage==='extract'){
   const split=stage==='extract';
   const at=t=>shift(BO,t,-boExcursion(t)*.006*(split?1:s.strength));
   trace(guide,BO.at,origin-4,origin+3.8,.011,159);
   trace(split?old:tail,at,origin-4,origin+3.48,.012,216);
   if(split){
    trace(tail,extraction,-1.86,Math.max(-1.86,s.x),.017,130);
    if(s.x>=-2.27&&s.x<=-1.32)box(field,bo(stations.boK),0,0,-.093,.888,.215,.227);
    if(s.x>.26&&s.x<3.43)box(light,ex(s.x),0,0,0,.326,.135,.148);
   }else for(const v of stations.boBump)box(field,bo(v),0,0,0,.124,.223*s.strength,.379);
   bunch(fresh,split?ex(s.x):anchor(beam,BO.dir(u)),.32,.031,.026,.015,65);
  }else if(stage==='bts'||stage==='match'){
   for(const p of monitors)if(Math.abs(p-m)<.4)box(synced,tr(p),0,.125,0,.046,.276,.099);
   for(const b of BTS.bends)if(Math.abs(b.s-m)<.82)box(light,tr(b.s),0,-.022,0,1.25,.06,.19);
   trace(tail,BTS.at,Math.max(0,m-1.74),m,.014,66);
   for(let j=1;j<=6;j++){
    const x=Math.max(0,m-j*.154);
    ellipse(halo,tr(x),optics(x),optics(x+1.9),.011,30);
   }
   bunch(fresh,tr(m),.351,s.h,s.v,.017,77);ellipse(tail,tr(m),s.h,s.v,.012);
  }else if(stage==='srBump'||stage==='inject'){
   const full=stage==='srBump';
   const off=x=>shift(SR,x,s.strength*srOffset(x));
   const a=full?cell+2.66:3.4;
   trace(guide,SR.at,-a,a,full?.044:.0092,205);trace(old,off,-a,a,full?.049:.011,270);
   for(const v of stations.srK)box(field,sr(v),0,0,0,.495,.43*s.strength,.545);
   if(full){
    for(let j=-29;j<=29;j++)dot(stored,off(u+j*.60),.088);
    dot(stored,beam,.203);
   }else{
    for(let j=-3;j<=3;j++)bunch(stored,anchor(off(u+.60*j),SR.dir(u+.60*j)),.179,.024,.019,.0097,36);
    const at=x=>x<0?BTS.at(BTS.C+x):shift(SR,x,s.strength*srOffset(0)+s.dx);
    bunch(fresh,anchor(beam,u<0?BTS.dir(m):SR.dir(u)),.212,.044,.028,.0112,74);
    trace(tail,at,u-1.13,u,.010,74);
    if(u<0)box(light,tr(m),0,0,0,.159,.107,.097);
   }
  }else if(stage==='damp'){
   const e=sr(1.82);
   bunch(stored,e,.22,.022,.011,.006,111);
   trace(guide,SR.at,1.15,2.1,.005,44);ellipse(old,e,.031,.017,.0056,47);
   const p=anchor(beam,e.d);
   bunch(fresh,p,.109,.025,.012,.006,76,f*4);ellipse(tail,p,.024,.013,.0055,43);
   for(const q of sides)box(synced,e,0,.053,q*.142,.026,.102+.067*q*s.x,.035);
  }else if(stage==='topUp'||stage==='stored'){
   for(let j=0;j<300;j++)dot(stored,SR.at(u-j*SR.C/360),.218);
   dot(halo,beam,.84);dot(spark,beam,.49);
   if(stage==='topUp'&&s.shot.visibility>0){
    const v=s.shot.visibility;
    for(let j=0;j<refill.n;j++)dot(fresh,incoming(s.shot,j),v*.291);
    if(s.shot.slot>=0&&s.shot.slot<refill.n)dot(halo,SR.at(0),.723);
   }
  }else if(stage==='achromat'){
   trace(guide,SR.at,u-3.2,u+3.2,.012,107);
   for(const q of sides){
    const path=x=>dispersionPath(x,q);
    trace(q>0?tail:old,path,2*cell,u,.019,176);
    bunch(q>0?fresh:stored,anchor(path(u),SR.dir(u)),.237,.028,.022,.018,57);
   }
   dot(spark,beam,.027);
  }else if(stage==='rf'){
   const v=Math.sin(s.phase*pi/180);
   for(const a of stations.rf){
    if(Math.abs(a-u)<.38)box(light,sr(a),0,0,0,.288,.19+.137*v,.248);
   }
   for(const b of srMagnets){
    if(b.kind!=='B'||Math.abs(b.s-u)>1.98)continue;
    for(let j=0;j<39;j++){
     const t=(f*8+j/39)%1,p=b.s-.54+1.08*(j%4)/3;
     if(p<=u)dot(spark,move(sr(p),1.88*t,.01*(j%3),0),.013);
    }
   }
   for(let j=-4;j<=4;j++)if(j!==0)bunch(stored,sr(u+j*SR.C/360),.136,.026,.014,.0105,26);
   bunch(fresh,sr(u),.205,.043,.025,.0156,66);trace(tail,SR.at,u-.68,u,.011,45);
  }
 }

 const labels=[
  ['BD · 8.25°','BD · 8.25°',BO.at(4.1),'combined'],
  ['BF · 3.43°','BF · 3.43°',BO.at(4.1+(quarter-8.2)/14),'combined'],
  ['BD · 8.25°','BD · 8.25°',BO.at(4.1+2*(quarter-8.2)/14),'combined'],
  ['PETRA · 5 cells','PETRA 五单元腔',BO.at(stations.boRF),'boRF','boRF ramp'],
  ['Booster · 130.2 m','增强器 · 130.2 m',BO.at(quarter*.58),'ramp','overview ramp'],
  ['Beam pickups','束流拾取器',BO.at(quarter+.41),'flatTop','flatTop ramp'],
  ['18 mm · septum blade','切割片 · 18 mm',shift(BO,origin+.34,-.108),'bump','bump extract'],
  ['Kicker','引出冲击磁铁',BO.at(stations.boK),'extract','bump extract'],
  ['Thin septum','薄切割磁铁',extraction(1.02),'extract'],
  ['Thick septum','厚切割磁铁',extraction(2.64),'extract'],
  ['BTS','BTS 输运线',BTS.at(BTS.bends[1].s),'bts','overview topUp'],
  ['SEP-3','预切割 SEP-3',BTS.at(BTS.sep+.73),'match','match inject'],
  ['SEI-3 · S01','主切割 SEI-3 · S01',BTS.at(BTS.sei+.99),'inject','match inject srBump'],
  ['S01 · Injection','S01 · 储存环注入',SR.at(0),'inject','overview stored'],
  ['BPM · S01','位置拾取器 · S01',SR.at(1.82),'damp'],
  ['S01 · Refill','S01 · 补注',SR.at(.77),'topUp'],
  ['Storage ring · 215.991 m','储存环 · 215.991 m',SR.at(8*cell),'stored','overview topUp stored'],
  ['B1 · 12.86°','B1 · 12.86°',SR.at(2*cell+4.95),'achromat'],
  ['B2 · 12.86°','B2 · 12.86°',SR.at(3*cell-4.95),'achromat'],
  ['S · Sextupole','S · 六极磁铁',SR.at(2.5*cell),'achromat'],
  ['S06 · RF','S06 · 射频',SR.at(5*cell),'rf','stored']
 ];
 for(const [i,s]of stations.srK.entries()){
  const name=(i<2?'S14':'S02')+' · K'+(i+1);
  labels.push([name,name,SR.at(s),'srBump']);
 }
 for(const [i,s]of stations.rf.entries()){
  const name=(i<2?'S06':'S07')+' · RF '+(i+1);
  labels.push([name,name,SR.at(s),'rf']);
 }
 for(const [i,b]of BTS.bends.entries()){
  const name='BA-3 · '+(i+1);
  labels.push([name,name,BTS.at(b.s),i<3?'bts':'match']);
 }
 for(const [i,m]of monitors.entries())labels.push(['BPM '+(i+1),'位置监测 '+(i+1),BTS.at(m),tk(m)]);
 for(const row of labels)mark(...row);
 let last='';
 function update(stage,f=0,current){
  const s=current===undefined?ringState(stage,f):current;
  const all=stage==='overview',wide=all||stage==='ramp'||stage==='topUp'||stage==='stored';
  const booster=['combined','boRF','ramp','flatTop','bump','extract'].includes(stage);
  const intoRing=['inject','srBump','damp'].includes(stage),transfer=['bts','match'].includes(stage);
  if(last!==stage){
   last=stage;
   for(const {mesh,key,layer} of panels){
    const boKey=['bo','petra','diagnostic','trim','split'].includes(key),transport=['bts','match'].includes(key);
    const srKey=!boKey&&!transport;
    const highlight=all||booster&&boKey||transfer&&transport||
     ['stored','topUp','srBump'].includes(stage)&&srKey||stage==='topUp'&&transport||
     intoRing&&['injection','k','screen'].includes(key)||stage==='match'&&key==='injection'||
     stage==='extract'&&key==='bts'||stage==='inject'&&key==='match'||
     stage==='achromat'&&key==='sr'||stage==='rf'&&['rf','sr'].includes(key);
    let opacity=highlight?1:s?.104:.049;
    if(!s&&!all&&stage==='capture'&&key==='bo')opacity=.54;
    if(!s&&!all&&['ivu','phasing','front'].includes(stage)&&key==='sr')opacity=.21;
    if(stage==='srBump'&&key==='sr')opacity=.58;
    if(stage==='rf'&&key==='sr')opacity=.51;
    if(stage==='inject'&&key==='sr')opacity=.27;
    mesh.visible=layer!=='cap'||wide||!s||stage==='srBump';
    if(layer==='pipe')opacity*=.33;
    if(layer==='shell')opacity*=wide?.85:.31;
    const transparent=opacity<.997;
    if(transparent!==mesh.material.transparent)mesh.material.needsUpdate=true;
    Object.assign(mesh.material,{opacity,transparent,depthWrite:!transparent});
   }
  }
  dynamic.visible=!!s;
  for(const m of moving)m.count=0;
  if(s)animate(s);
  for(const m of moving){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true;}
  return s;
 }
 update('overview',0,null);
 return {inventory,update,groups,root,dynamic,beams,panels};
}
