import {BO} from './aus-rings.js';
import {geometry as G,lin,ltb,beamSize,matchSize,ray} from './aus-injector.js';
import {add,sub,mul,unit,clamp,smooth,fraction} from './aus-time.js';
const PI=Math.PI,blue=0x116bc4,teal=0x00877d,rf=0x8344c3,amber=0xe6841e,
 navy=0x234362,steel=0x94aec3,ice=0xd0deea,iron=0x537590,coil=0xd38245,
 brass=0xefaf61,bend=0x276ba3,pole=0x233f59;
const span=(n,a,b,fn)=>Array.from({length:n},(_,i)=>fn(a+(b-a)*i/(n-1)));
const slope=(at,s)=>unit(sub(at(s+.0005),at(s-.0005)));
const side=d=>[d[2],0,-d[0]];
const radial=(p,d,x,y,z=0)=>add(p,add(mul(side(d),x),add([0,y,0],mul(d,z))));
export function buildInjector(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),beam=new T.Group();
 root.name='Australian Synchrotron · linac, LTB and injection straight';beam.name='Australian Synchrotron · injector packets';
 kit.equipment.add(root);kit.beam.add(beam);
 const pose=new T.Object3D(),piece=new T.Object3D(),matrix=new T.Matrix4();
 const parts=new Map(),hw=[],routes=[],guides=[],batches={};
 const geo={
  b:new T.BoxGeometry(1,1,1),
  c:new T.CylinderGeometry(1,1,1,14).rotateX(PI/2),
  shell:new T.CylinderGeometry(1,1,1,16,1,true,-PI/2,PI).rotateX(PI/2),
  disc:new T.RingGeometry(.37,1,20,1,PI,PI),
  post:new T.CylinderGeometry(1,1,1,12)
 };
 // Batch by geometry and chapter. Per-instance colours preserve the copper
 // windings, exposed pole faces and steel bases without a draw per pole.
 function frame(p,d,id,zone=id){
  pose.position.fromArray(p);pose.rotation.set(0,Math.atan2(d[0],d[2]),0);pose.updateMatrix();
  const local=pose.matrix.clone();
  function make(shape,x,y,z,w,h,l,c,az=0,cap=false){
   const key=[id,zone,shape,cap].join('/');
   if(!parts.has(key))parts.set(key,{id,zone,shape,cap,items:[]});
   piece.position.set(x,y,z);piece.rotation.set(0,0,az);piece.scale.set(w,h,l);piece.updateMatrix();
   parts.get(key).items.push([matrix.multiplyMatrices(local,piece.matrix).clone(),c]);
  }
  const box=(x,y,z,w,h,l,c,az=0,cap=false)=>make('b',x,y,z,w,h,l,c,az,cap);
  const half=(z,r,l,c,cap=false)=>make('shell',0,0,z,r,r,l,c,cap?PI:0,cap);
  const collar=(z,r,l,c)=>{half(z,r,l,c);half(z,r,l,c,true);};
  const disc=(z,r,c)=>{for(const cap of [false,true])make('disc',0,0,z,r,r,1,c,cap?PI:0,cap);};
  const cyl=(x,y,z,r,l,c)=>make('c',x,y,z,r,r,l,c);
  const post=(x,y,z,r,h,c)=>make('post',x,y,z,r,h,r,c);
  const support=(z,w,h=.43)=>{
   box(0,-h,z,w,.061,.22,iron);box(0,-h-.145,z,.102,.25,.125,steel);box(0,-h-.29,z,w,.055,.3,navy);
  };
  return {box,disc,cyl,post,half,collar,support,p,d,id,zone};
 }
 const at=(fn,s,id,zone)=>frame(fn(s),slope(fn,s),id,zone);
 function finish(){
  for(const [key,{id,zone,shape,cap,items}]of parts){
   const mat=new T.MeshStandardMaterial({roughness:.39,metalness:.36,side:shape==='shell'||shape==='disc'?T.DoubleSide:T.FrontSide});
   const mesh=new T.InstancedMesh(geo[shape],mat,items.length);mesh.name=key;mesh.userData.chapter=id;
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c));});
   root.add(mesh);hw.push({mesh,zone,cap});
  }
  parts.clear();
 }
 function vacuum(points,id,zone,r=.063,opacity=.42){
  const tube=kit.pipe(points,r,steel,root);tube.name=id+' · vacuum';tube.userData.chapter=id;
  Object.assign(tube.material,{transparent:true,opacity,depthWrite:false});routes.push({mesh:tube,zone,opacity});
 }
 function guide(points,ids,c=blue,opacity=.7,depth=false){
  const line=kit.line(points,c,beam,opacity);line.material.depthTest=depth;line.material.depthWrite=false;line.renderOrder=8;
  guides.push({line,ids:ids.split(' ')});return line;
 }
 const linD=slope(lin,0),boD=BO.dir(0);
 const split=(g,x,y,z,w,h,l,c)=>g.box(x,y,z,w,h,l,c,0,y>0);
 // Eyelets, ferrules and girders are left in place when the cover opens.
 function quad(g,L,r,colour){
  for(let i=0;i<4;i++){
   const a=(i+.5)*PI/2;
   const bar=(t,w,h,l,c)=>g.box(-r*t*Math.sin(a),r*t*Math.cos(a),0,w*r,h*r,L*l,c,a,Math.cos(a)>0);
   bar(.93,1.72,.20,1,colour);bar(.633,.32,.46,.94,pole);
   bar(.642,.67,.28,.76,coil);bar(.372,.40,.111,.87,steel);
  }
  for(const sign of [-1,1])g.collar(sign*.49*L,.31*r,.012,steel);
  g.box(0,-r*1.29,0,2.05*r,.028,L*.83,iron);g.box(0,-r*1.52,0,r,.05,L*.63,steel);
 }
 function toroid(g,r,L,col){
  g.collar(0,r,L,col);g.disc(-L/2,r,col);g.disc(L/2,r,col);
  g.collar(-L*.42,r+.004,.006,steel);g.collar(L*.42,r+.004,.006,steel);
 }
 function monitor(u,id,screen=false){
  const g=at(ltb,u,id);
  if(id==='analyser'&&screen){
   for(const k of [-1,1]){
    split(g,0,k*.039,0,.203,.021,.064,iron);
    g.box(k*.101,0,0,.018,.089,.064,iron);
   }
  }else toroid(g,.079,.075,iron);
  if(screen){
   // The actuator is outside the vacuum during normal transport.
   g.post(0,.122,0,.046,.126,steel);g.post(0,.230,0,.015,.112,iron);
   g.box(0,.29,0,.092,.087,.092,navy);g.box(0,.127,0,.042,.038,.006,0x8cba68);
  }else{
   for(const sign of [-1,1])g.cyl(sign*.071,0,0,.013,.061,brass);
   g.box(.065,-.079,0,.069,.041,.055,navy);
  }
 }
 // YU-171 gun: tungsten emitter, a mesh grid and open anode, with the
 // ceramic standoff and supply terminal behind the emitter.
 const dc=at(lin,0,'gun');
 dc.cyl(0,0,-.134,.080,.031,navy);dc.cyl(0,0,-.071,.049,.106,ice);
 for(let i=0;i<7;i++)dc.cyl(0,0,-.116+i*.013,.059,.005,0xeeeee0);
 dc.cyl(0,0,-.017,.052,.022,iron);dc.cyl(0,0,-.004,.029,.008,brass);
 for(let i=-3.5;i<=3.5;i++){
  const length=2*Math.sqrt(.029**2-(.0075*i)**2);
  dc.box(.0075*i,0,.040,.00074,length,.00066,steel);
  dc.box(0,.0075*i,.0406,length,.00074,.00066,steel);
 }
 toroid(at(lin,.040,'gun'),.078,.008,iron);
 dc.collar(.137,.096,.185,steel);dc.collar(.068,.100,.013,iron);
 for(let j=0;j<4;j++){
  const r=.073-.006*j;dc.disc(.227+.0045*j,r,brass);dc.collar(.229+.0045*j,r,.0045,coil);
 }
 dc.collar(.246,.023,.026,steel);
 dc.collar(.284,.049,.013,steel);dc.collar(.297,.053,.01,navy);
 toroid(at(lin,.376,'gun'),.067,.052,0x347e93);
 dc.box(0,-.131,.08,.181,.025,.474,iron);
 for(const z of [-.113,.114,.28])dc.box(0,-.099,z,.088,.06,.053,steel);
 dc.support(.055,.217,.17);
 const heat=kit.cylinder(...lin(-.002),.026,.004,0xee7332,root,'z',{emissive:0xff5813,emissiveIntensity:.48});
 heat.rotation.y=Math.atan2(linD[0],linD[2]);heat.name='Tungsten emitter';
 vacuum([lin(.247),lin(.535)],'gun','gun',.018,.24);
 const sh=at(lin,G.shb,'subharmonic');
 sh.collar(0,.157,.268,coil);sh.collar(0,.162,.041,brass);
 for(const k of [-1,1]){
  sh.disc(k*.133,.157,coil);sh.collar(k*.130,.167,.024,iron);
  sh.disc(k*.134,.062,brass);sh.collar(k*.083,.056,.104,brass);
  sh.collar(k*.032,.041,.014,coil);sh.disc(k*.032,.055,brass);
  sh.collar(k*.166,.030,.117,steel);
 }
 sh.cyl(.15,0,0,.04,.077,iron);sh.box(.194,0,0,.097,.057,.060,brass);sh.post(.227,.064,0,.024,.160,steel);
 sh.support(0,.28,.206);sh.box(0,-.171,0,.125,.052,.12,steel);
 vacuum([lin(.528),lin(.91)],'subharmonic','subharmonic',.020,.14);
 // Solenoids enclose the travelling-wave bunchers. Opening the upper
 // half also exposes the changes in cell pitch between the two sections.
 for(const [i,z]of G.solenoids.entries()){
  const g=at(lin,z,'bunchers');
  g.collar(0,.104,.093,iron);
  for(let j=-2;j<=2;j++)g.collar(j*.014,.106,.0105,coil);
  for(const k of [-1,1]){
   g.collar(k*.042,.111,.012,navy);g.disc(k*.045,.104,iron);g.disc(k*.045,.083,brass);
  }
  g.box(.103,-.046,0,.037,.039,.042,i%2?navy:steel);
  g.box(0,-.125,0,.124,.034,.041,steel);
 }
 at(lin,1.762,'bunchers').box(0,-.164,0,.199,.042,1.73,iron);
 for(const z of [1.14,2.33])at(lin,z,'bunchers').support(0,.233,.218);
 vacuum([lin(.90),lin(2.81)],'bunchers','bunchers',.015,.125);
 for(const [i,v]of G.sections.entries()){
  const id=i<2?'bunchers':i===2?'linac':'triplet',short=i<2,L=v.b-v.a,pitch=L/v.cells;
  const g=at(lin,v.a,id),r=short?.052:.064;
  for(let j=0;j<v.cells;j++){
   const z=pitch*(j+.5);
   g.collar(z,r,pitch*.93,j%3===0?0xd98146:0xda9356);
   g.collar(z-.46*pitch,r*1.037,pitch*.108,brass);
   g.disc(z-.46*pitch,r,j%3===0?brass:coil);
   g.collar(z-.46*pitch,r*.37,pitch*.086,brass);
  }
  g.disc(L,r,brass);
  if(!short){
   // Input/output couplers, parallel coolant returns and a feed elbow.
   for(const z of [.058,L-.058]){
    g.collar(z,.083,.094,iron);g.box(.122,0,z,.135,.067,.076,brass);
    g.box(.196,0,z,.022,.103,.11,iron);
    g.box(.259,0,z,.11,.068,.083,coil);
   }
   g.box(.294,.119,.058,.061,.294,.085,brass);
   g.box(.294,.270,.058,.091,.015,.113,iron);
   for(const a of [.71,2.43,3.85,5.57]){
    const x=.074*Math.cos(a),y=.074*Math.sin(a);
    // Keep the upper return lines with the cover.
    g.box(x,y,L/2,.009,.009,L-.215,0x9f582e,0,y>0);
   }
   g.box(0,-.149,L/2,.188,.049,L-.08,iron);
   for(const z of [.36,1.50,2.60,3.70,4.84]){
    g.collar(z,.077,.033,steel);g.box(0,-.100,z,.087,.065,.055,steel);g.support(z,.269,.206);
   }
   vacuum([lin(v.a),lin(v.b)],id,id,.017,.09);
  }
 }
 for(const [j,z]of G.triplet.entries())quad(at(lin,z,'triplet'),.235,.14,j===1?0x188f8c:0x346ba7);
 vacuum([lin(8.01),lin(9.38)],'triplet','triplet',.023,.32);
 for(const z of [8.095,8.465,8.895,9.292])at(lin,z,'triplet').collar(0,.038,.024,iron);
 // Eleven matching quadrupoles in groups of 3, 1, 2, 2 and 3.
 const branch=u=>u< -9.4?'analyser':'ltb';
 for(const [i,u]of G.match.entries()){
  const last=i>=8,g=at(ltb,u,branch(u));
  quad(g,last?.194:.224,last?.102:(i===3?.157:.138),i%2?0x178888:0x386fa6);
 }
 // Each pole follows the distributed change in tangent.
 for(const [i,u]of G.bends.entries()){
  const w=i===2?.20:.23;
  for(let j=0;j<9;j++){
   const z=u+w*((2*j+1)/9-1),l=2*w/9,g=at(ltb,z,branch(z));
   for(const k of [-1,1]){
    split(g,0,k*.120,0,.302,.056,l*1.12,bend);
    split(g,0,k*.064,0,.184,.054,l*1.10,pole);
    split(g,.121,k*.071,0,.052,.043,l*1.09,coil);
    split(g,-.121,k*.071,0,.052,.043,l*1.09,coil);
   }
   g.box(.162,0,0,.031,.252,l*1.1,iron);
  }
  at(ltb,u,branch(u)).support(0,.34,.194);
 }
 // The dispersive chamber broadens and then narrows again. A round pipe
 // here would make the off-momentum rays appear to cut through the wall.
 const first=G.bends[0]-.23,last=G.bends[1]+.23;
 const chamber=new T.BufferGeometry(),coords=[],indices=[];
 for(let i=0;i<=96;i++){
  const u=first+(last-first)*i/96,w=.021+Math.abs(ray(Math.min(u,G.slit-.046),1.4).x)*.020*(1-smooth(fraction(u,G.slit+.06,last)));
  for(let j=0;j<16;j++){
   const a=j*PI/8,k=16*i+j,h=16*i+(j+1)%16;
   coords.push(...add(ltb(u,w*Math.cos(a)),[0,.022*Math.sin(a),0]));
   if(i<96)indices.push(k,h,h+16,k,h+16,k+16);
  }
 }
 chamber.setAttribute('position',new T.Float32BufferAttribute(coords,3));chamber.setIndex(indices);chamber.computeVertexNormals();
 const shell=new T.Mesh(chamber,new T.MeshStandardMaterial({color:steel,transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false}));
 root.add(shell);routes.push({mesh:shell,zone:'analyser',opacity:.19});
 for(const k of [-1,1]){
  const g=frame(ltb(G.slit+k*.045),boD,'analyser'),w=G.gap*G.amplify/1000;
  g.box(k*(w+.026),0,.013,.052,.069,.026,0xbb7540);
  g.box(k*(w+.001),0,.012,.004,.071,.024,brass);
  g.box(k*.135,0,.016,.083,.031,.029,steel);g.box(k*.206,0,.016,.063,.104,.092,navy);
  g.box(k*.248,0,.016,.023,.078,.074,iron);
  g.cyl(k*.249,0,.016,.012,.099,brass);
 }
 monitor(-13.464,'analyser');monitor(-10.421,'analyser',true);
 monitor(-7.90,'ltb');monitor(-7.47,'ltb',true);monitor(-5.23,'ltb');monitor(-3.884,'ltb');
 for(const [a,b,id]of [[G.exit,first,'analyser'],[last,-9.40,'analyser'],[-9.40,-2.05,'ltb'],[-2.05,-.54,'capture']])
  vacuum(span(44,a,b,u=>ltb(u)),id,id,.021,.38);
 for(const z of [-12.51,-11.953,-9.35,-8.844,-7.162,-6.156,-5.503,-4.678,-4.352,-3.659,-3.12,-2.62,-2.145])
  at(ltb,z,branch(z)).collar(0,.036,.023,iron);
 // The circulating bore is straight. Only the displaced, outer bore
 // sees the septum field. Keep the blade wholly between the two pipes.
 vacuum([BO.at(-2.06),BO.at(2.06)],'capture','capture',.027,.41);
 const septum=frame(BO.at(G.sept),boD,'capture');
 for(const k of [-1,1]){
  split(septum,.163,.071*k,0,.207,.043,1.02,bend);
  split(septum,.157,.044*k,0,.182,.015,1.02,pole);
  split(septum,.234,.045*k,0,.032,.029,.967,coil);
 }
 septum.box(.062,0,0,.006,.088,1.02,brass);
 septum.box(.270,0,0,.027,.177,1.02,iron);
 septum.box(.115,-.117,0,.346,.044,.96,navy);
 for(const z of [-.374,.374])septum.box(.115,-.184,z,.148,.096,.095,steel);
 for(const z of [-1.82,-.38,.18,1.66,1.88])frame(BO.at(z),boD,'capture').collar(0,.045,.035,steel);
 const fast=frame(BO.at(G.kick),boD,'capture');
 for(const k of [-1,1]){
  split(fast,.024,k*.106,0,.31,.036,1,0x216d81);
  split(fast,.024,k*.062,0,.213,.038,.984,pole);
  split(fast,.027,k*.041,0,.171,.009,1,brass);
 }
 fast.box(.158,0,0,.036,.19,.98,iron);
 for(const z of [-.422,-.209,0,.209,.422]){
  fast.box(.212,0,z,.073,.089,.111,ice);fast.box(.263,0,z,.033,.068,.08,coil);
 }
 fast.box(.018,-.155,0,.348,.042,.95,iron);fast.support(0,.302,.218);
 vacuum(span(48,-.54,.44,u=>ltb(u)),'capture','capture',.019,.25);
 finish();
 function dots(key,n,c,r,order=12,opacity=1){
  const mesh=kit.particles(n,r,c,beam);
  Object.assign(mesh.material,{transparent:true,opacity,depthWrite:false,depthTest:false,toneMapped:false});
  mesh.renderOrder=order;mesh.name=key;batches[key]=mesh;return mesh;
 }
 const staging=new T.Matrix4();
 function particles(mesh,points,r){
  mesh.count=Math.min(points.length,mesh.userData.capacity);mesh.visible=mesh.count>0;
  for(let j=0;j<mesh.count;j++){
   const x=points[j],radius=Array.isArray(r)?r[j]:r;
   staging.makeScale(radius,radius,radius);staging.setPosition(...x);mesh.setMatrixAt(j,staging);
  }
  mesh.instanceMatrix.needsUpdate=true;
 }
 const b=batches;
 dots('head',240,blue,1,13);dots('tail',140,teal,1,14);dots('field',350,rf,1,9,.85);
 dots('hot',260,amber,1,12,.89);dots('trace',180,blue,1,9,.40);dots('accents',110,0x622d9c,1,12,.9);
 dots('ring',144,0x009c97,1,10,.81);dots('glow',16,blue,1,8,.18);
 const gates=[-1,0,1].map(i=>kit.arrow(radial(lin(.078),linD,.006,i*.037),linD,.10,blue,beam));
 const chirpArrow=kit.arrow(add(lin(G.shb),[0,.076,0]),linD,.12,rf,beam);
 for(const a of [...gates,chirpArrow]){
  for(const part of [a.line,a.cone])Object.assign(part.material,{transparent:true,depthTest:false,depthWrite:false});
  a.line.renderOrder=10;a.cone.renderOrder=10;
 }
 // Faint traces show the changing envelope instead of a fixed-width tube.
 function envelope(fn,size,a,c,id){
  for(const k of [-1,1])for(const j of [0,1])guide(span(115,a,c,z=>{
   const w=size(z)[j]*1.15;return radial(fn(z),slope(fn,z),j?0:k*w,j?k*w:0);
  }),id,j?teal:blue,.41);
 }
 envelope(lin,beamSize,7.97,9.55,'triplet');envelope(ltb,matchSize,-9.40,-2.05,'ltb');
 for(const [i,e]of G.samples.entries())guide(span(90,G.bends[0]-.23,G.bends[1]+.23,u=>ray(u,e).point),'analyser',[amber,teal,blue,rf,amber][i],.31);
 guide([BO.at(-2.06),BO.at(2.06)],'capture',teal,.72);
 guide(span(90,-2.05,1.80,u=>ltb(u)),'capture',blue,.48);
 guide([lin(.245),lin(.49)],'gun',blue,.37);
 const active='gun subharmonic bunchers linac triplet analyser ltb capture'.split(' ');
 function furniture(stage){
  const i=active.indexOf(stage);
  const level=zone=>stage==='overview'?1:i<0?stage==='combined'&&zone==='capture'?.95:.13:
   Math.abs(active.indexOf(zone)-i)<2?1:.22;
  for(const {mesh,zone,cap}of hw){
   mesh.visible=!(cap&&i>=0&&Math.abs(active.indexOf(zone)-i)<2);
   const alpha=level(zone),m=mesh.material;
   if(m.transparent!==(alpha<1))m.needsUpdate=true;
   m.opacity=alpha;m.transparent=alpha<1;m.depthWrite=alpha>=1;
  }
  for(const {mesh,zone,opacity}of routes)mesh.material.opacity=opacity*level(zone);
  for(const g of guides)g.line.visible=g.ids.includes(stage);
  heat.visible=i===0||stage==='overview';
  chirpArrow.visible=stage==='subharmonic';
 }
 const cloud=(p,d,N,L,x,y=x,j=0)=>span(N,0,1,t=>{
  const a=t*(N-1)*2.399963+j,r=Math.sqrt((.16+t*.94)%1);
  return radial(p,d,r*x*Math.sin(a),r*y*Math.cos(a),L*Math.sin(a*1.1623)*(.57+.42*Math.cos(a*1.617)));
 });
 function turn(p,d,x,y,N=40){return span(N,0,2*PI,a=>radial(p,d,x*Math.cos(a),y*Math.sin(a)));}
 function train(fn,u,size,r,spacing,count,halfLength){
  const ps=[];
  for(let j=0;j<count;j++){
   const z=u-j*spacing,w=size(z);
   ps.push(...cloud(fn(z),slope(fn,z),30,halfLength,w[0]*.84,w[1]*.84,j));
  }
  particles(b.head,ps,r);particles(b.glow,[fn(u)],r*2.5);
 }
 // Plot the moving crest at the true cell pitch. The 8π/9 structure
 // has 2.25 cells per wavelength, while a 2π/3 section has three.
 function travelling(s,v,scale=1){
  const pitch=(v.b-v.a)/v.cells,lambda=pitch*(360/v.phase);
  const waves=[],r=[];
  for(let k=-7;k<=7;k++){
   const z=s+k*lambda;
   if(z<v.a||z>v.b)continue;
   const radius=scale*(.0057-.00041*Math.abs(k));
   for(let j=0;j<14;j++){
    const a=PI*j/13;
    waves.push(radial(lin(z),linD,.037*scale*Math.cos(a),-.037*scale*Math.sin(a)));r.push(radius);
   }
  }
  particles(b.field,waves,r);
 }
 let lastStage='';
 function update(stage,f,state){
  if(stage!==lastStage){furniture(stage);lastStage=stage;}
  beam.visible=!!state&&active.includes(stage);if(!beam.visible)return;
  for(const obj of Object.values(b))obj.visible=false;
  for(const a of gates)a.visible=false;
  const s=state;
  if(stage==='gun'){
   const hot=[],current=[];
   heat.material.emissiveIntensity=.58+.54*Math.sin(PI*f)**2;
   for(let i=0;i<56;i++){
    const a=i*2.39996,r=.023*Math.sqrt((i+.5)/56),t=(i*.136+f*2.45)%1;
    const z=.001+.034*Math.sin(Math.PI*t);
    hot.push(radial(lin(z),linD,Math.cos(a)*r,Math.sin(a)*r));
   }
   // The leading edge reaches the grid as the field switches. Behind
   // it, the space-charge cloud remains on the source side.
   for(let i=0;i<108;i++){
    const t=(i+.5)/108,z=Math.max(0,s.s-(.016+.11*smooth(f/.44))*t);
    if(z<=.001)continue;
    const r=(.016-.008*fraction(z,.044,.245))*Math.sqrt((i*.615)%1),a=i*2.399;
    current.push(radial(lin(z),linD,r*Math.cos(a),r*Math.sin(a)));
   }
   for(const a of gates){a.visible=s.gate>.065;a.setLength(.046+.078*s.gate,.019,.012);}
   particles(b.hot,hot,.0026);particles(b.head,current,.00265+.0015*f);
   particles(b.ring,turn(lin(.040),linD,.030,.030,32),.0015+.0018*s.gate);
  }else if(stage==='subharmonic'||stage==='bunchers'){
   const early=[],late=[];
   for(let i=0;i<134;i++){
    const h=2*(i+.5)/134-1,z=s.s+s.width*h;
    const a=2.399963*i+.9*f,r=beamSize(z)[0]*Math.sqrt((i*.684)%1)*(.79+.21*Math.cos(2.3*h));
    (h<0?late:early).push(radial(lin(z),linD,Math.cos(a)*r,Math.sin(a)*r));
   }
   const size=stage==='subharmonic'?.00335:.0030;
   particles(b.head,early,size);particles(b.tail,late,size);
   if(stage==='subharmonic'){
    const positive=s.s>G.shb,amp=Math.min(1,Math.abs(s.s-G.shb)/.069);
    chirpArrow.setDirection(new T.Vector3(...mul(linD,positive?1:-1)));
    chirpArrow.position.fromArray(add(lin(G.shb+(positive?-1:1)*.070),[0,.082,0]));
    chirpArrow.setLength(.036+amp*.107,.022,.015);
    chirpArrow.setColor(positive?teal:blue);chirpArrow.visible=s.s>.532&&s.s<.910&&amp>.08;
    const field=[];
    for(const sign of [-1,1])for(let j=0;j<16;j++){
     const a=j*2*PI/16;
     field.push(radial(lin(G.shb+sign*.028),linD,.035*Math.cos(a),.035*Math.sin(a)));
    }
    particles(b.field,field,.0025+.0026*amp);
   }else{
    const v=s.s<1.56?G.sections[0]:G.sections[1];
    travelling(s.s,v,.78);
    const near=G.solenoids.filter(z=>Math.abs(z-s.s)<.16);
    particles(b.ring,near.flatMap(z=>turn(lin(z),linD,.076,.076,25)),.0033);
   }
  }else if(stage==='linac'||stage==='triplet'){
   const triplet=stage==='triplet'&&s.s<9.38,v=G.sections[stage==='linac'?2:3];
   const r=clamp(.0038*s.distance,.0034,.0115);
   train(lin,s.s,beamSize,r,.098,4,.012);
   if(triplet){
    const [x,y]=s.size;particles(b.ring,turn(s.point,linD,x*1.29,y*1.29,36),.00265);
    const z=G.triplet.find(q=>Math.abs(q-s.s)<.14);
    if(z)particles(b.field,turn(lin(z),linD,.057,.057,46),.0052);
   }else travelling(s.s,v);
  }else if(stage==='analyser'){
   const stop=[];
   for(const [j,rr]of s.rays.entries()){
    const axis=slope(ltb,rr.u),r=.0041+.0017*s.distance;
    const points=cloud(rr.point,axis,25,.012,.004,.004,j);
    if(!j||j===4){
     if(!rr.blocked)stop.push(...points);
     else{
      const t=fraction(s.u,rr.u,rr.u+.135);
      if(t<1)for(let k=0;k<19;k++){
       const a=k*2.39996,amplitude=.030*t*(.5+.5*Math.sin(k*.522));
       stop.push(radial(rr.point,axis,amplitude*Math.cos(a),amplitude*Math.sin(a),-.006-t*.007));
      }
     }
    }else particles([b.head,b.tail,b.head,b.accents][j],points,r);
   }
   particles(b.hot,stop,.005);
  }else if(stage==='ltb'){
   train(ltb,s.u,matchSize,.011,.088,5,.024);
   const w=matchSize(s.u);
   particles(b.ring,turn(s.point,slope(ltb,s.u),w[0]*1.42,w[1]*1.42),.0045);
   const near=[-7.9,-5.23,-3.884].find(z=>Math.abs(s.u-z)<.36);
   if(near)particles(b.field,turn(ltb(near),slope(ltb,near),.049,.049,40),.008);
  }else if(stage==='capture'){
   train(ltb,s.u,()=>[.008,.008],.008,.046,4,.013);
   const tail=span(43,0,.49,t=>ltb(Math.max(-2.05,s.u-t)));
   particles(b.trace,tail,tail.map((_,j)=>.0083*(1-j/46)));
   const fields=[],pulse=[];
   if(s.u>=-1.84&&s.u<-.35)for(let k=0;k<9;k++){
    const u=-1.51+.112*k;
    for(let j=0;j<6;j++)fields.push(add(ltb(u),[0,(j-2.5)*.012,0]));
   }
   if(s.pulse>.001)for(let k=0;k<17;k++)for(let j=0;j<7;j++){
    pulse.push(radial(BO.at(.485+k*.057),boD,.017,(j-3)*.0104));
   }
   particles(b.field,fields,.0049);particles(b.hot,pulse,.0056*s.pulse);
  }
 }
 mark('Linac · 103 MeV','直线 · 103 MeV',lin(7.95),'linac','overview');
 mark('LTB','直线至增强器',ltb(-6.19),'ltb','overview');
 mark('Cathode','热阴极',lin(0),'gun');mark('Grid','栅极',lin(.04),'gun');mark('Anode','阳极',lin(.235),'gun');
 mark('500 MHz gap','500 MHz 间隙',lin(.72),'subharmonic');mark('Drift','漂移段',lin(1.046),'subharmonic');
 mark('4 cells','四单元',lin(1.32),'bunchers');mark('16 cells','十六单元',lin(2.004),'bunchers');
 mark('Solenoids','螺线管',add(lin(2.43),[0,-.075,0]),'bunchers');
 mark('RF input','射频输入',radial(lin(2.868),linD,.287,.118),'linac');
 mark('Travelling wave','行波加速管',lin(4.082),'linac');mark('Section 1','第一段出口',lin(7.9),'linac');
 for(const [i,z]of G.triplet.entries())mark(['QF','QD','QF'][i],['水平聚焦','水平散焦','水平聚焦'][i],lin(z),'triplet');
 mark('Section 2','第二段加速管',lin(10.146),'triplet');mark('103 MeV', '103 MeV',lin(14.576),'triplet');
 mark('B1','弯铁 B1',ltb(G.bends[0]),'analyser');mark('Slit','能量狭缝',ltb(G.slit),'analyser');mark('B2','弯铁 B2',ltb(G.bends[1]),'analyser');
 mark('FCT','流强监视器',ltb(-7.90),'ltb');
 mark('YAG · out','YAG 屏已收回',add(ltb(-7.47),[0,.19,0]),'ltb');
 mark('B3','弯铁 B3',ltb(G.bends[2]),'ltb');mark('BPM','位置探头',ltb(-3.884),'ltb');
 mark('Q11','四极 Q11',ltb(-2.35),'ltb');mark('Thin septum','薄切割磁铁',ltb(G.sept),'capture');
 mark('Booster orbit','增强器轨道',BO.at(-.15),'capture');
 mark('Pulsed kicker','注入冲击磁铁',BO.at(G.kick),'capture');
 return {root,beam,hw,batches,update};
}
