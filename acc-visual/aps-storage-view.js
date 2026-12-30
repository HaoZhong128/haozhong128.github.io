import {SR,BTS,cell,spacing,extraction,kicks,swap,inward,footprint,pickupS,bunchPoint,offset,storageState,monitors,rfBanks,bls,charges,exchangeStart,exchangeEnd,profiles,smoothedCoupling} from './aps-storage.js';
import {BO} from './aps-injector.js';
import {add,sub,mul,mix,lerp,clamp,smooth} from './aps-time.js';
const pi=Math.PI,turn=pi*2;
const ink=0x203e59,slate=0x4d7193,steel=0xb3cfdf,white=0xecf7fc,copper=0xd28342,gunmetal=0x254f6e;
const ruby=0xbe344f,navy=0x245993,berry=0x784da0,ochre=0xe4af39,orange=0xea772a,teal=0x128881;
const blue=0x116bc4,red=0xdb5348,green=0x00857e,purple=0x824cbe;
const tag={ring:'lattice',rail:'stored',ports:'stored',bts:'bts',extract:'extraction',skew:'exchange',
 septum:'septum',sl:'swap',dump:'absorber',bpm:'pickups',rf:'rf',bls:'lengthen'};
const BM=[1,2,5,6,7,8,9,10,11,12,13,15,16,17,19,20,33];
const anchor=(p,d)=>({p,d}),sr=s=>anchor(SR.at(s),SR.dir(s)),tr=m=>anchor(BTS.point(m),BTS.tangent(m));
const move=(e,x=0,y=0,z=0)=>add(add(e.p,mul(e.d,x)),add([0,y,0],mul(inward(e.d),z)));
const shifted=(e,x,y,z)=>anchor(move(e,x,y,z),e.d);
const bendShade=[0xcd3750,0xc32849,0xb31f41,0xa62645,0x962243];
export function buildStorage(kit,mark){
 const T=kit.THREE,root=new T.Group(),dynamic=new T.Group(),bins=new Map(),groups={},panels=[];
 root.name='APS-U · 40 H7BA sectors and BTS';dynamic.name='APS-U · electron bunches, pickups and pulses';
 kit.equipment.add(root);kit.beam.add(dynamic);
 const inventory={magnets:SR.elements,girders:[],sl:kicks,rf:[],ids:[],bm:[]};
 for(const [key,id]of Object.entries(tag)){
  const g=new T.Group();g.name='APS-U · '+key;g.userData.chapter=id;root.add(g);groups[key]=g;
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
  const arc=(key==='ring'&&layer!=='wide'||key==='ports')?Math.floor(Math.atan2(e.p[2],e.p[0])*8/pi):'';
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
 function poles(k,e,len,col,n=4,roll=0){
  const r=n===4?.256:.214,w=2*r*Math.tan(pi/n)*.978;
  for(let j=0;j<n;j++){
   const phi=(j+.5)*turn/n+roll,cap=Math.cos(phi)>.001||Math.sin(phi)<-.97?'cap':'body';
   part(k,e,0,r,0,len,.054,w,col,cap,phi);
   part(k,e,0,.154,0,len*.85,.161,w*.236,ink,cap,phi);
   part(k,e,0,.177,0,len*.8,.061,w*.57,copper,cap,phi);
   part(k,e,0,.086,0,len*.94,.034,w*.28,col,cap,phi);
  }
 }
 function corrector(k,e,l,roll=0){
  for(let j=0;j<2;j++){
   const phi=roll+j*pi,cap=j===0?'cap':'body';
   part(k,e,0,.168,0,l,.055,.348,orange,cap,phi);
   part(k,e,0,.113,0,l*.82,.059,.226,gunmetal,cap,phi);
  }
 }
 function bend(k,e,len,col){
  for(const sign of [-1,1]){
   const layer=sign<0?'body':'cap';
   part(k,e,0,.239*sign,.01,len,.146,.609,col,layer);
   part(k,e,0,.12*sign,0,len*.997,.081,.195,ink,layer);
   for(const side of [-1,1])part(k,e,0,.138*sign,.164*side,len*.987,.042,.075,copper,layer);
  }
  part(k,e,0,0,.295,len,.45,.074,gunmetal,'cap');
 }
 function bpm(k,e,r=.093){
  rim(k,e,0,r,teal);
  for(let i=0;i<4;i++)part(k,e,0,r+.021,0,.044,.051,.047,i%2?steel:ochre,i===0||i===3?'cap':'body',pi*(i+.5)/2);
 }
 // Five mechanical girders per arc. The main bends, reverse bends, normal
 // quadrupoles, sextupoles and trims follow ANL's assembly colour convention.
 for(let i=0;i<40;i++){
  const a=i*cell;
  const mounts=[[2.83,6.17],[6.2,10.948],[10.995,cell-10.995],[cell-10.948,cell-6.2],[cell-6.17,cell-2.83]];
  for(const [lo,hi]of mounts){
   const e=sr(a+(lo+hi)/2),l=hi-lo;
   inventory.girders.push(e.p);
   rail('ring',e,l,.755,-.392);rail('ring',e,l*.985,.68,-.47,steel);
   for(const x of [-.36,.36]){
    part('ring',e,x*l,-.655,0,l*.21,.278,.569,gunmetal);
    part('ring',e,x*l,-.81,0,l*.251,.042,.636,slate);
   }
  }
  for(let j=0;j<26;j++){
   const u=2.65+(j+.5)*(cell-5.3)/26;pipe('ring',sr(a+u),(cell-5.3)/26+.012);
  }
  if(i!==9)pipe('ring',sr(a),5.3);
  for(let j=0;j<8;j++){
   const l=cell/8,e=sr(a+(j+.5)*l);
   part('rail',e,0,-.946,0,l+.033,.51,5.32,0xb8cfdf,'wide');
   for(const sign of [-1,1])part('rail',e,0,-.828,sign*2.47,l+.012,.25,.23,white,'wide');
  }
 }
 for(const m of SR.elements){
  const e=sr(m.s),l=m.length*.963;
  if(m.kind==='gradient'){
   let x=m.s-m.length/2;
   for(const [j,slice]of m.slices.entries()){
    bend('ring',sr(x+slice.length/2),slice.length*.988,bendShade[m.side==='A'?j:4-j]);x+=slice.length;
   }
  }else if(m.kind==='bend')bend('ring',e,l,ruby);
  else if(m.kind==='corrector')corrector('ring',e,l);
  else poles('ring',e,l,m.kind==='reverse'?berry:m.kind==='sext'?ochre:navy,m.kind==='sext'?6:4);
  // At far zoom the sub-metre magnet tops fall below a pixel. A narrow
  // coloured strip retains the true station, length and family at that scale.
  const col={quad:navy,reverse:berry,gradient:ruby,bend:ruby,sext:ochre,corrector:orange}[m.kind];
  part('rail',e,0,.06,0,l,1.57,3.73,col,'wide');
 }
 // Only short ID and bending-magnet front ends are shown. No conjectural
 // experiment names. M4 exits at the published 9π/320 angular separation.
 for(let sector=1;sector<=35;sector++){
  const s=(sector+1)*cell;
  for(const bm of [false,true]){
   if(bm?!BM.includes(sector):sector===8)continue;
   const e=sr(s+(bm?cell/2+.35:0));
   (bm?inventory.bm:inventory.ids).push(e.p);
   if(!bm){
    for(const side of [-1,1]){
     part('ports',e,0,side*.257,0,4.6,.185,.44,gunmetal,side===1?'cap':'body');
     for(let j=0;j<12;j++)part('ports',e,(j-5.5)*.36,side*.116,0,.343,.105,.27,j%2?slate:teal,side===1?'cap':'body');
    }
   }
   const len=bm?22:29;
   part('ports',e,len/2,0,0,len,.063,.063,bm?slate:teal,'pipe',0,'tube');
   part('ports',e,(len+8)/2,-.229,0,len-8,.54,bm?.73:1.12,bm?0x8eabc0:0x558d9d,'wide');
   for(const u of [len-6.4,len-2.1,len-.32]){
    const d=shifted(e,u,0,0);
    part('ports',d,0,-.155,0,.37,.42,.41,bm?slate:teal);rim('ports',d,0,.16,steel);
    part('ports',d,0,-.51,0,.12,.52,.21,ink);
   }
  }
 }
 // Extraction kicker, distinct thin and thick septa, and the two branches
 // of the BTS in their own registered local frames.
 function channel(k,e,l,width,col){
  for(const u of [-1,1]){
   const layer=u>0?'cap':'body';
   part(k,e,0,u*.197,0,l,.089,width,col,layer);
   part(k,e,0,u*.136,0,l*.966,.024,width*.84,copper,layer);
   part(k,e,0,u*.10,0,l*.94,.029,width*.692,steel,layer);
  }
  part(k,e,0,0,.49*width,l,.478,.047,ink,'cap');
  stand(k,e,l*.79,width/2);
 }
 for(const [i,u]of extraction.entries()){
  const e=tr(u.s);
  channel('extract',e,u.length,i?.414:.564,i?teal:berry);
  if(i)part('extract',e,0,0,.113,u.length,.17,.018,copper,'cap');
 }
 for(let i=0;i<86;i++){
  const l=(BTS.length-6.8)/86;pipe('bts',tr(6.8+(i+.5)*l),l+.01,i<35?.066:.039);
 }
 for(const m of BTS.elements){
  const e=tr(m.s),l=m.length*.965,k=m.kind==='skew'?'skew':'bts';
  if(m.kind==='bpm')bpm(k,e,m.sr?.083:.104);
  else if(m.kind==='screen'){
   rim(k,e,0,.13);part(k,e,0,.216,0,.103,.2,.115,slate,'cap');
   part(k,e,0,.356,0,.14,.08,.122,steel,'cap');
  }else{
   stand(k,e,l,.28);
   if(m.kind==='dipole')bend(k,e,l,ruby);
   else if(m.kind==='quad'||m.kind==='skew')poles(k,e,l,k==='skew'?berry:navy,4,k==='skew'?pi/4:0);
   else corrector(k,e,l,m.kind==='horizontal'?pi/2:0);
  }
 }
 const mid=(swap.entry+swap.exit)/2,midPt=bunchPoint(mid,true);
 const sep=anchor(midPt,BTS.dir(1));
 channel('septum',sep,1.493,.331,teal);
 part('septum',sep,0,0,-.084,1.493,.18,.016,copper);
 for(const sign of [-1,1])rim('septum',sep,.704*sign,.084);
 for(const e of kicks){
  const r=sr(e.s),l=e.length;
  stand('sl',r,l,.307);
  for(const u of [-1,1]){
   const z=u*.153+.067;
   part('sl',r,0,0,z,l,.218,.028,gunmetal,'cap');
   part('sl',r,0,-.091,z,l,.042,.045,white);
   part('sl',r,0,-.052,z-.027*u,l*.94,.057,.018,copper);
   part('sl',r,0,-.029,z-.029*u,l*.95,.016,.022,berry);
   for(const sign of [-1,1]){
    part('sl',r,l*.385*sign,-.066,z+.054*u,.053,.061,.096,steel);
    part('sl',r,l*.385*sign,-.046,z+.129*u,.078,.082,.078,ink);
    part('sl',r,l*.385*sign,-.106,z+.154*u,.028,.169,.033,copper);
   }
  }
  part('sl',r,0,-.169,.055,l,.084,.437,slate);
  part('sl',r,0,.171,.055,l,.084,.437,slate,'cap');
 }
 for(const m of monitors)bpm('bpm',sr(m.s),.103);
 const stop=shifted(sr(swap.dump),0,0,swap.dumpOffset);
 part('dump',stop,.213,0,0,.42,.436,.31,ink);
 for(let j=0;j<7;j++)part('dump',stop,.049+j*.048,0,0,.034,.489,.371,j%2?slate:gunmetal);
 part('dump',stop,0,0,0,.039,.406,.283,0x67493b);
 for(const side of [-1,1])part('dump',stop,.19,side*.199,0,.417,.037,.287,copper);
 // Equator, nose cones, annular ribs, flanges, tuner and RF feed. Leave a
 // radial window through each cell when its axial field is being shown.
 function cavity(k,s,harmonic=false){
  const e=sr(s),outer=harmonic?.312:.383,l=harmonic?.53:.687,col=harmonic?steel:copper;
  for(let i=0;i<20;i++){
   const phi=i*turn/20,cap=Math.cos(phi)>-.12&&Math.sin(phi)<.343?'cap':'body';
   const a=.32*outer;
   part(k,e,0,outer,0,l*.51,.048,a,col,cap,phi);
   for(const sign of [-1,1]){
    part(k,e,sign*l*.307,.798*outer,0,.098,.173,a*.781,col,cap,phi);
    part(k,e,sign*l*.386,.483*outer,0,.071,.151,a*.474,col,cap,phi);
    part(k,e,sign*l*.324,.256*outer,0,.151,.044,a*.255,steel,cap,phi);
   }
  }
  for(const u of [-1,1]){
   rim(k,e,u*l*.22,outer+.018,col,'cap');rim(k,e,u*l*.65,.114,steel);
   part(k,e,u*.35,-.272,.078,.041,.472,.041,slate);
  }
  part(k,e,.075,.125,.512,.161,.224,.521,gunmetal);
  part(k,e,.075,.423,.747,.153,.715,.17,slate);
  part(k,e,.075,.781,.747,.215,.039,.231,steel);
  rail(k,e,l*1.23,.826,-.534,ink);
  if(harmonic){
   part(k,e,0,0,0,1.89,.541,.541,0x92c4d5,'pipe',0,'tube');
   for(const u of [-1,1]){
    rim(k,e,u*.86,.554,steel);rim(k,e,u*.731,.537,slate);
    part(k,e,u*.646,-.655,0,.097,.224,.572,gunmetal);
    part(k,e,u*.385,.466,.454,.135,.313,.156,teal,'cap');
   }
  }
 }
 for(const bank of rfBanks)for(const s of bank.cavities){cavity('rf',s);inventory.rf.push(s);}
 cavity('bls',bls,true);
 // One draw call per primitive, subsystem and cutaway plane.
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
 const beams={fresh:batch(blue,400),old:batch(red,336),stored:batch(green,285),spark:batch(0xf18e2e,120,'dot',.91),
   tail:batch(blue,348,'dot',.52),oldTail:batch(red,220,'dot',.55),axis:batch(0x7893a4,305,'dot',.67),
   exchange:batch(green,414,'dot',.63),field:batch(purple,44,'box',.44),glow:batch(0xf6bd50,36,'box',.62),
   redSignal:batch(red,5,'box',.88),blueSignal:batch(blue,5,'box',.88),
  pick:batch(0x01a891,17,'box',.64),ref:batch(blue,360,'dot',.362)};
 const {fresh,old,stored,spark,tail,oldTail,axis:guide,exchange,field,glow,pick,ref}=beams;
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
 function outline(m,point,profile,r,count=48){
  for(let j=0;j<count;j++){
   const a=j*turn/count,x=.185*Math.cos(a),y=.04625*Math.sin(a);
   dot(m,move(point,0,x*profile.s+y*profile.c,x*profile.c-y*profile.s),r);
  }
 }
 function movingThroughBTS(s){
  const {m,profile}=s,e=tr(m);
  if(s.stage==='extraction'){
   trace(guide,x=>BO.at(168+x),m-3,m+3,.014,64);
   const k=tr(0);if(s.kick>.012)box(field,k,0,0,0,.902,.215*s.kick,.274);
   for(const u of extraction.slice(1))if(Math.abs(m-u.s)<u.length*.6)box(glow,tr(u.s),0,-.044,0,u.length,.064,.138);
  }
  if(s.stage==='exchange'){
   for(const m of [exchangeStart+.19,exchangeEnd-.19])outline(exchange,tr(m),profiles(m===exchangeStart+.19?0:1),.0092);
   for(let k=0;k<=7;k++){
    const u=m-k*.153;outline(ref,tr(u),profiles(smoothedCoupling(u)),.0062,36);
   }
   for(let j=0;j<92;j++){
    const a=j*2.4,t=Math.sqrt((j+.5)/92),x=.18*t*Math.cos(a),y=.045*t*Math.sin(a);
    dot(fresh,move(e,.16*Math.sin(4.19*j),x*profile.s+y*profile.c,x*profile.c-y*profile.s),.0122);
   }
   outline(exchange,e,profile,.0107,64);
  }else{
   bunch(fresh,e,.546,.093,.028,.0224,60);trace(tail,BTS.point,m-2.15,m,.022,62);
  }
  for(const u of BTS.elements)if(u.kind==='bpm'&&Math.abs(m-u.s)<.35)box(pick,tr(u.s),0,.063,0,.058,.248,.203);
 }
 function swapPass(s){
  const {stage,s:x}=s,pre=stage==='septum',full=stage==='pickups',size=full?.037:pre?.0175:.0118;
  const pulse=s.pulse;
  if(pre&&Number.isFinite(s.m))for(const u of BTS.elements)if(u.kind==='bpm'&&Math.abs(s.m-u.s)<.35)box(pick,tr(u.s),0,.063,0,.058,.248,.203);
  for(const p of kicks){
   if(pulse>.001)box(field,sr(p.s),0,-.035,.063,p.length*.939,.146*pulse,.215);
   if(Math.abs(x-p.s)<p.length*.54){
    for(const side of [-1,1])box(glow,sr(p.s),0,0,.064+.126*side,p.length*.984,.036,.021);
   }
  }
  if(pre&&x>=swap.entry&&x<=swap.exit)box(field,sep,0,-.029,0,1.493,.135,.145);
  const lo=pre?x-2.9:-3.5,hi=pre?x+2:6.5;
  trace(guide,SR.at,lo,hi,size*.44,115);
  trace(ref,u=>bunchPoint(u,true),lo,Math.min(hi,swap.end),size*.49,96);
  if(!pre)trace(oldTail,u=>bunchPoint(u,false),swap.start,swap.dump,size*.39,82);
  for(const sign of [-1,1])bunch(stored,sr(x+sign*spacing),size*15,size*1.5,size*.8,size,28);
  for(const incoming of [false,true]){
   const dotset=incoming?fresh:old,trail=incoming?tail:oldTail,centre=incoming?s.fresh:s.old;
   if(!centre)continue;
   const e=anchor(centre,SR.dir(x));
   if(incoming)bunch(dotset,e,size*(full?11:14),size*.98,size*.74,size,58);
   else for(const p of footprint){
    const widen=smooth((x-swap.end)/(swap.dump-swap.end));
    dot(old,move(e,Math.min(p.x,swap.dump-x),p.y*(.048+.065*widen),p.z),size*.83);
   }
   trace(trail,u=>bunchPoint(u,incoming),x-(full?1.09:.46),x,size*.68,42);
  }
  if(x>=swap.dump){
   for(const p of footprint){
    const t=s.absorbed;
    dot(spark,move(stop,-.028,p.y*.113,p.z),.015-.005*t);
   }
  }
  if(full)for(const [i,m]of monitors.entries()){
   if(i<s.n){
    const h=.126*m.q,r=.126*m.old,b=.126*m.fresh;
    if(r)box(beams.redSignal,sr(m.s),0,r*.5+.096,0,.134,r,.126);
    if(b)box(beams.blueSignal,sr(m.s),0,r+b*.5+.096,0,.134,b,.126);
    if(i===s.n-1)box(glow,sr(m.s),0,h+.14,0,.198,.083,.196);
   }
  }
 }
 function animate(a){
  const {stage,s,f}=a;
  if(['extraction','bts','exchange'].includes(stage)){movingThroughBTS(a);return;}
  if(stage==='select'){
   // Every increment is a physical crossing of the same readout plane.
   for(const side of [-1,1])box(field,sr(pickupS),0,.38,.55*side,.19,1.38,.118);
   for(let i=-4;i<=4;i++){
    const e=sr(s-i*spacing),v=charges[(i+216)%216];
    bunch(i===0&&i+4<=a.index?old:stored,e,1.39,.127,.117,.128,25);
    if(i+4<=a.index)box(i===0?glow:pick,e,0,.68,0,1.57,1.9*(v-3),.41);
   }
  }else if(stage==='decohere'){
   const e=sr(s);
   trace(guide,SR.at,s-1.54,s+1.54,.0097,86);
   for(const [j,p]of a.cloud.entries())dot(old,move(e,.432*Math.sin(j*2.02),.183*p[0],.030*Math.sin(j*4.70)),.0144);
   for(const sign of [-1,1])for(let i=0;i<38;i++)dot(oldTail,move(e,(i-19)*.025,.183*(a.mean+sign*a.rms),0),.0067);
  }else if(['septum','swap','absorber','pickups'].includes(stage))swapPass(a);
  else if(stage==='stored'){
   for(let j=1;j<216;j++)dot(stored,SR.at(s-j*spacing),1.04);
   bunch(fresh,sr(s),3.2,.77,.72,1.43,34);trace(tail,SR.at,s-15.1,s,1.2,31);
  }else if(stage==='lattice'){
   bunch(fresh,sr(s),.521,.044,.036,.0282,44);trace(tail,SR.at,s-2.41,s,.025,67);
   trace(guide,SR.at,s,s+2.61,.011,44);
   for(const e of SR.elements.slice(0,33)){
    if(Math.abs(e.s-s)>e.length/2+.068)continue;
    const c=sr(e.s);box(e.kind==='reverse'?field:glow,c,0,-.05,0,e.length,.12,.443);
   }
  }else if(stage==='rf'){
   bunch(fresh,sr(s),.368,.056,.042,.0195,51);trace(tail,SR.at,s-1.68,s,.015,65);
   for(const [j,x] of rfBanks[0].cavities.entries()){
    const v=a.forces[j],sign=Math.sign(v),len=.28*Math.abs(v);
    if(len>.012){
     const target=v>0?glow:field;
     box(target,sr(x),0,.114,0,len,.018,.026);
     for(let k=0;k<4;k++)box(target,sr(x),sign*len*(.5-.078*k),.114,0,.017,.021,.025+k*.022);
    }
    const amplitude=Math.exp(-((s-x)**2)/.054);
    if(amplitude<.001)continue;
    box(field,sr(x),0,0,0,.273,.521*amplitude,.168);
    for(let i=0;i<9;i++)box(glow,sr(x),0,(i-4)*.045,0,.194*amplitude,.008,.016);
   }
  }else if(stage==='lengthen'){
   const e=sr(bls);
   for(const [i,z]of a.profile.quantiles.entries())dot(fresh,move(e,z*.15,.052*Math.sin(i*2.7),.041*Math.cos(i*2.7)),.016);
   for(let j=0;j<23;j++){
    const x=(j-11)*.083,h=.141*a.profile.v4*Math.sin(4*x*.44);
    if(Math.abs(h)>.001)box(field,e,x,h/2,0,.053,Math.abs(h),.104);
   }
  }
 }
 const labels=[
  ['Booster exit','增强器引出',tr(0).p,'extraction','extraction'],
  ['AC','脉冲隔板',tr(8.12).p,'extraction'],['DC','直流隔板',tr(9.97).p,'extraction'],
  ['BTS','环间输运线',tr(19.8).p,'bts','overview bts'],
  ['New BPMs','双平面 BPM',tr(BTS.start+1.85).p,'bts'],
  ['EXQ1','斜四极 EXQ1',tr(BTS.start+6.12).p,'exchange','exchange bts'],
  ['EXQ3','斜四极 EXQ3',tr(BTS.start+8.11).p,'exchange'],
  ['EXQ1B','斜四极 EXQ1B',tr(BTS.start+11.36).p,'exchange'],
  ['BB1','弯铁 BB1',tr(BTS.start+17.45).p,'septum'],
  ['CB1','弯铁 CB1',tr(BTS.start+23.56).p,'septum'],
  ['S39 · Stored bunches','S39 · 储存束团',sr(-10.9).p,'select'],
  ['S39 · Vertical motion','S39 · 竖直运动',sr(-9.96).p,'decohere'],
  ['Pulsed septum','脉冲隔板磁铁',midPt,'septum','septum swap'],
  ['S39 · Swap-out','S39 · 整束交换',sr(0).p,'swap','overview stored'],
  ['S40 · BM-A','S40 · 吸收器',stop.p,'absorber','absorber pickups'],
  ['6 GeV · 216 bunches','6 GeV · 216 束团',sr(cell*19).p,'stored','overview stored'],
  ['M1','纵向梯度 M1',sr(4.93).p,'lattice'],['Q4','反向弯铁 Q4',sr(7.115).p,'lattice'],
  ['M2','纵向梯度 M2',sr(9.9).p,'lattice'],['Q8','反向弯铁 Q8',sr(12.84).p,'lattice'],
  ['M4','主弯铁 M4',sr(cell/2).p,'lattice'],['Q8','反向弯铁 Q8',sr(cell-12.84).p,'lattice'],
  ['M2','纵向梯度 M2',sr(cell-9.9).p,'lattice'],['S1','六极 S1',sr(cell-6.61).p,'lattice'],
  ['M1','纵向梯度 M1',sr(cell-4.93).p,'lattice'],
  ['352 MHz · S36','基频腔 · S36',sr(rfBanks[0].s).p,'rf','overview stored'],
  ['1.408 GHz · S38','四次谐波 · S38',sr(bls).p,'lengthen']
 ];
 for(const k of kicks)labels.push([k.name,k.name,sr(k.s).p,'swap']);
 for(const e of monitors)labels.push([e.name,e.name,sr(e.s).p,'pickups']);
 for(const [j,x]of rfBanks[0].cavities.entries())labels.push(['RF '+(j+1),'基频腔 '+(j+1),sr(x).p,'rf']);
 for(const row of labels)mark(...row);
 let lastStage='';
 function update(stage,f=0,current){
  const s=current||storageState(stage,f),active=!!s,wide=stage==='overview'||stage==='stored';
  if(stage!==lastStage){
   lastStage=stage;
   const transfer=['extraction','bts','exchange','septum'].includes(stage),injection=['septum','swap','absorber','pickups'].includes(stage);
   for(const {mesh,key,layer}of panels){
    const isT=['extract','bts','skew'].includes(key),isInjection=['septum','sl','dump','bpm'].includes(key);
    const show=stage==='overview'||stage==='stored'&&!isT||isT&&transfer||
      isInjection&&injection||stage==='lattice'&&key==='ring'||stage==='rf'&&key==='rf'||
      stage==='lengthen'&&key==='bls'||stage==='select'&&key==='ring';
    mesh.visible=layer==='wide'?wide:layer==='cap'?wide||!active:!wide||key!=='ring';
    if(!mesh.visible)continue;
    let opacity=show?1:active?.107:.038;
    if(layer==='pipe')opacity*=.278;
    if(stage==='decohere'&&key==='ring')opacity=.12;
    if(stage==='exchange'&&key==='bts')opacity=.31;
    if(stage==='septum'&&key==='ring')opacity=.23;
    if(stage==='absorber'&&key==='ring')opacity=.34;
    if(stage==='undulator'&&key==='ring')opacity=.18;
    if(stage==='tangent'&&key==='ring')opacity=.28;
    const transparent=opacity<.995;
    if(mesh.material.transparent!==transparent)mesh.material.needsUpdate=true;
    Object.assign(mesh.material,{transparent,opacity,depthWrite:!transparent});
   }
  }
  dynamic.visible=active;
  for(const m of moving)m.count=0;
  if(active)animate(s);
  for(const m of moving){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true;}
  return s;
 }
 update('overview');return {update,root,groups,inventory,dynamic,beams,panels};
}
