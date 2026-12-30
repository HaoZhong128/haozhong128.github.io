import {BO,SR,straight,portS} from './diamond-track.js';
import {boMagnets,srMagnets,devices,stations as st,beamline,fromBooster,ringState,
 bucketS,inward,shift,envelope,gaps,transport,bump,dispersion,wiggle,previousCrest,atRF} from './diamond-rings.js';
import {add,sub,mul,unit,lerp,smooth,fraction,clamp} from './diamond-time.js';
const pi=Math.PI,turn=2*pi,steel=0xb3c9d5,slate=0x577f9c,ink=0x193b51,copper=0xdd8847,graphite=0x335168;
const navy=0x2168a3,teal=0x008471,rasp=0xc04462,berry=0x835394,ochre=0xe5ac3c,orange=0xd77e24;
const blue=0x1369c7,green=0x008576,purple=0x6d40c1,red=0xc94048;
const tag={bo:'fodo',petra:'petra',kick:'extract',sept:'septum',bts:'transfer',k:'bump',sis:'inject',
 sr:'dba',dd:'ddba',id:'buckets',j02:'vmxm',nc:'normal',sc:'srf'};
const anchor=(p,d)=>({p,d}),on=(r,s)=>anchor(r.at(s),r.dir(s)),sr=s=>on(SR,s),bo=s=>on(BO,s),tr=s=>on(beamline,s);
const move=(e,x=0,y=0,z=0)=>add(add(e.p,mul(e.d,x)),add([0,y,0],mul(inward(e.d),z)));
const sides=[-1,1],many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
export function buildRings(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),dynamic=new T.Group(),bins=new Map(),groups={},panels=[];
 root.name='Diamond · 158.4 m / BTS / 561.571 m';dynamic.name='Diamond · injection and acceleration';
 kit.equipment.add(root);kit.beam.add(dynamic);
 const inventory={bo:boMagnets,sr:srMagnets,rf:[],ids:devices,kickers:st.srK,btsQ:st.btsQ};
 for(const [key,id]of Object.entries(tag)){
  const g=new T.Group();g.name='Diamond · '+key;g.userData.chapter=id;root.add(g);groups[key]=g;
 }
 const pose=new T.Object3D(),axis=new T.Vector3(1,0,0),q=new T.Quaternion(),v=new T.Vector3();
 const shape={
  box:()=>new T.BoxGeometry(),
  ring:()=>new T.TorusGeometry(1,.108,5,20).rotateY(pi/2),
  lower:()=>new T.TorusGeometry(1,.108,5,10,pi).rotateZ(pi).rotateY(pi/2),
  upper:()=>new T.TorusGeometry(1,.108,5,10,pi).rotateY(pi/2),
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
 function part(key,e,x,y,z,w,h,d,col,layer='body',roll=0,primitive='box',tilt=0){
  // Keep nearby hardware batched while allowing the camera frustum to
  // discard distant sectors, even when the target lies inside the ring.
  const arc=['sr','bo','id'].includes(key)?Math.floor(Math.atan2(e.p[2]+(key==='bo'?8:0),e.p[0]+(key==='bo'?52:0))*3/pi):'';
  const id=key+layer+primitive+arc;
  if(!bins.has(id))bins.set(id,{key,layer,primitive,entries:[]});
  const tr=matrix(e,x,y,z,w,h,d,roll);
  if(tilt){pose.rotateZ(tilt);pose.updateMatrix();}
  bins.get(id).entries.push([tr.clone(),col]);
 }
 function rim(k,e,x,r,color=steel,layer='body'){
  if(layer==='body'&&['petra','nc','sc'].includes(k)){
   part(k,e,x,0,0,r,r,r,color,layer,0,'lower');
   part(k,e,x,0,0,r,r,r,color,'cap',0,'upper');
  }else part(k,e,x,0,0,r,r,r,color,layer,0,'ring');
 }
 const pipe=(k,e,len,r=.048)=>part(k,e,0,0,0,len,r,r,steel,'pipe',0,'tube');
 const rail=(k,e,len,w,y,color=slate)=>part(k,e,0,y,0,len,.075,w,color);
 function stand(k,e,len,r=.26){
  rail(k,e,len,r*2.2,-.371);rail(k,e,len*.84,r*1.74,-.448,ink);
  for(const z of [-1,1])part(k,e,0,-.315,r*z*.64,len*.68,.097,.05,steel);
 }



 function optics(k,e,l,n,c,r=.076){
  for(let i=0;i<n;i++){
   const a=(i+(n===4?.5:0))*turn/n,lid=Math.cos(a)>.01?'cap':'body';
   const w=2*(r+.1)*Math.tan(pi/n);
   part(k,e,0,r+.103,0,l,.038,w*1.01,c,lid,a);
   part(k,e,0,r+.047,0,l*.89,.093,.048,graphite,lid,a);
   part(k,e,0,r+.047,0,l*.73,.054,.103,copper,lid,a);
   part(k,e,0,r+.007,0,l*.96,.016,.056,steel,lid,a);
   if(n===4)part(k,e,0,r+.128,0,l*.57,.016,.055,ink,lid,a);
  }
 }
 function bending(k,r,s,l,gradient=false){
  const n=Math.ceil(l/.227);
  for(let i=0;i<n;i++){
   const e=on(r,s+l*((i+.5)/n-.5)),w=l/n;
   for(const j of sides){
    const layer=j>0?'cap':'body';
    part(k,e,0,.17*j,0,w+.002,.094,.43,gradient?rasp:navy,layer);
    for(const z of sides){
     part(k,e,0,j*(.082-(gradient?.008*z:0)),.057*z,w,.084+(gradient?.013*z:0),.114,ink,layer);
     part(k,e,0,.112*j,z*.154,w,.061,.067,copper,layer);
    }
    if(i===0||i===n-1)part(k,e,0,.221*j,0,.05,.012,.397,steel,layer);
   }
   part(k,e,0,0,.222,w,.424,.046,graphite,'cap');
  }
 }
 function trim(k,e,l,roll=0){
  for(const j of sides){
   const a=roll+(j<0?pi:0),cap=j>0?'cap':'body';
   part(k,e,0,.143,0,l,.05,.3,orange,cap,a);
   part(k,e,0,.084,0,l*.82,.043,.219,graphite,cap,a);
  }
 }
 function mount(k,e,l){
  part(k,e,0,-.461,0,l,.124,.452,graphite);
  part(k,e,0,-.653,0,Math.min(l*.7,.43),.269,.34,slate);
  part(k,e,0,-.812,0,.58,.05,.45,ink);
 }
 function pickup(k,e){
  for(const q of sides)rim(k,e,q*.063,.1,q===1?teal:steel);
  for(let i=0;i<4;i++){
   const a=pi*.5*i,cap=i===0?'cap':'body';
   part(k,e,0,.122,0,.069,.056,.046,graphite,cap,a);
   part(k,e,0,.092,0,.044,.023,.044,steel,cap,a);
   part(k,e,0,.066,0,.04,.022,.055,copper,cap,a);
  }
 }
 function girder(k,r,a,b,n){
  const w=(b-a)/n;
  for(let i=0;i<n;i++){
   const s=a+(i+.5)*w,e=on(r,s),j=k==='sr'&&Math.abs(s-st.vmxm)<1.25;
   if(!j)pipe(k,e,w+.002,k==='sr'?.034:.038);
   if((k==='bts'&&(s<3.4||s>63))||j)continue;
   rail(k,e,w+.004,.42,-.361,slate);
   if(i%7===3)mount(k,e,.447);
  }
 }
 function kicker(k,e,l){
  // Ferrite gap, conductors, local switch cabinet and return leads.
  for(const j of sides){
   const layer=j>0?'cap':'body';
   part(k,e,0,.138*j,0,l,.068,.483,berry,layer);
   part(k,e,0,.082*j,0,.989*l,.043,.424,ink,layer);
   for(const z of sides)part(k,e,0,.097*j,.227*z,l,.047,.044,copper,layer);
   part(k,e,j*l*.342,-.242,-.152,.057,.21,.06,steel);
   part(k,e,j*l*.342,-.255,-.152,.103,.065,.1,ochre);
  }
  part(k,e,0,-.651,0,l*.915,.448,.454,slate);
  part(k,e,0,-.651,-.234,l*.824,.355,.028,ink);
  for(let i=0;i<5;i++)part(k,e,0,-.529-i*.041,-.249,l*.701,.014,.019,steel);
  if(k==='kick')part(k,e,0,0,0,l+.038,.279,.279,steel,'shell',0,'tube');
  else for(const j of sides)rim(k,e,j*l*.46,.175,steel,'shell');
 }
 function blade(k,a,b,sg=1){
  const n=Math.ceil((b-a)/.12),w=(b-a)/n;
  for(let i=0;i<n;i++){
   const e=tr(a+w*(i+.5));
   // Trim the final facet so the rectangular approximation of the
   // curved septum ends upstream of the exit observation plane.
   const tip=k==='sis'&&i===n-1;
   part(k,e,tip?-.003:0,0,sg*.045,w+(tip?-.006:.001),.117,.011,ochre);
   for(const q of sides){
    const layer=q>0?'cap':'body';
    part(k,e,0,.114*q,-.04*sg,w+.001,.071,.192,berry,layer);
    part(k,e,0,.069*q,-.029*sg,w,.023,.153,copper,layer);
   }
   part(k,e,0,0,-.128*sg,w,.224,.022,ink,'cap');
  }
 }
 girder('bo',BO,2.35,BO.C,538);
 for(const {s,kind,length:l}of boMagnets){
  const e=bo(s);
  if(kind==='B')bending('bo',BO,s,l);
  else if(kind==='S')optics('bo',e,l,6,ochre);
  else if(kind.startsWith('Q')){
   const r=s>157?.21:s>75&&s<76?.135:.076;
   optics('bo',e,l,4,kind==='QF'?navy:teal,r);
  }else trim('bo',e,l,kind==='V'&&s<157?pi/2:0);
 }
 kicker('kick',bo(st.kick),1);
 for(const [a,b]of [[0,.36],[.57,1.77]])blade('sept',a,b);
 girder('bts',beamline,0,68,270);
 for(const m of st.btsB)bending('bts',beamline,m,2.6);
 st.btsQ.forEach((m,i)=>optics('bts',tr(m),.375,4,i%2?teal:navy));
 for(const m of st.btsP)pickup('bts',tr(m));
 for(const m of st.btsJ)for(const q of sides){
  part('bts',tr(m),0,0,q*.102,.207,.126,.066,orange);
  part('bts',tr(m),0,0,q*.196,.076,.051,.151,steel);
  part('bts',tr(m),0,0,q*.292,.106,.135,.11,graphite);
 }
 // The protective beam dump lies along the undeflected tangent at D1.
 const flat=tr(st.btsB[0]-1.3);
 part('bts',flat,2.75,0,0,5.5,.048,.048,slate,'pipe',0,'tube');
 part('bts',flat,5.649,0,0,.639,.438,.398,graphite);
 for(const p of [5.39,5.5,5.61])part('bts',flat,p,0,0,.043,.453,.417,slate);
 blade('sis',66.33,68,-1);
 for(const s of st.srK)kicker('k',sr(s),.6);
 girder('sr',SR,0,portS-3,1257);girder('sr',SR,portS+3,SR.C,253);
 for(const {s,kind,length:l,cell}of srMagnets){
  const k=cell===2?'dd':'sr',e=sr(s);
  if(kind==='B')bending(k,SR,s,l,cell===2);
  else{
   const h=s-portS;
   // A wider first downstream aperture admits the emerging I21 fan.
   optics(k,e,l,kind==='Q'?4:6,kind==='S'?ochre:cell===2?teal:navy,h>9.35&&h<10.3?.238:.078);
  }
 }
 function petra(){
  const k='petra',e=bo(st.petra);
  inventory.rf.push(e.p);stand(k,e,1.77,.29);
  for(const m of gaps){
   const cell=bo(m);
   part(k,cell,0,0,0,.145,.214,.214,copper,'shell',0,'bowl');
   for(const j of sides){
    rim(k,cell,j*.067,.187,copper,'shell');
    rim(k,cell,j*.106,.131,orange,'shell');
    rim(k,cell,j*.143,.072,steel);
   }
   rim(k,cell,0,.218,graphite,'cap');
  }
  part(k,e,0,0,-.288,.121,.124,.32,slate,'cap');
  part(k,e,0,.204,-.404,.136,.49,.138,steel,'cap');
  for(const j of sides)part(k,e,.413*j,.227,-.12,.091,.188,.067,copper,'cap');
  part(k,e,0,-.245,0,1.6,.033,.207,graphite);
 }
 function copperCell(e){
  const k='nc';
  part(k,e,0,0,0,.176,.244,.244,copper,'shell',0,'bowl');
  for(const j of sides){
   rim(k,e,.078*j,.218,orange);rim(k,e,.145*j,.128,copper);
   for(const q of [0,1,2])rim(k,e,j*(.228+.034*q),.084,q===1?teal:steel);
  }
  // The three radial HOM loads, plunger and main input are separate ports.
  for(let i=0;i<3;i++){
   const a=i*turn/3,layer=i===0?'cap':'body';
   part(k,e,0,.275,0,.097,.201,.082,copper,layer,a);
   part(k,e,0,.396,0,.136,.165,.133,graphite,layer,a);
   for(let j=0;j<3;j++)part(k,e,0,.347+.04*j,0,.149,.014,.146,steel,layer,a);
  }
  part(k,e,0,.313,0,.121,.267,.107,ink,'cap',pi*.35);
  part(k,e,0,.437,0,.15,.057,.152,steel,'cap',pi*.35);
  part(k,e,0,.262,0,.089,.179,.086,slate,'cap',-pi*.35);
  stand(k,e,.97,.387);
 }
 function coldCell(e){
  const k='sc';stand(k,e,2.05,.404);
  part(k,e,0,0,0,.192,.28,.28,steel,'shell',0,'bowl');
  part(k,e,0,0,0,1.03,.373,.373,0x5c90ab,'shell',0,'tube');
  for(const j of sides){
   rim(k,e,j*.08,.243,teal);rim(k,e,j*.169,.149,copper);
   rim(k,e,j*.49,.367,ink,'shell');
   for(let i=0;i<6;i++)rim(k,e,j*(.584+i*.048),.174+.015*Math.cos(i*pi),i%2?steel:graphite);
   part(k,e,j*.84,0,0,.216,.113,.113,slate,'shell',0,'tube');
   part(k,e,j*.302,.385,0,.095,.225,.109,teal,'cap');
  }
  part(k,e,-.297,.117,-.422,.156,.168,.491,slate,'cap');
  part(k,e,-.297,.245,-.632,.169,.38,.149,graphite,'cap');
  part(k,e,.102,.41,-.067,.218,.235,.193,steel,'cap');
 }
 petra();
 for(const m of st.rf){
  const e=sr(m.s);inventory.rf.push(e.p);
  if(m.sector===17)coldCell(e);else copperCell(e);
 }
 for(const id of devices){
  const special=id.name==='J02',k=special?'j02':'id',e=sr(id.s),l=id.length;
  const n=special?191:id.type==='APPLE'?26:id.type==='HW'?18:28;
  stand(k,e,l,.29);
  if(id.type==='SCW')part(k,e,0,0,0,l,.298,.298,slate,'shell',0,'tube');
  for(const j of sides){
   const lid=j>0?'cap':'body';
   part(k,e,0,.198*j,0,l,.073,.294,slate,lid);
   if(special){
    part(k,e,0,.087*j,0,l,.107,.068,graphite,lid);
    part(k,e,0,.03*j,0,l,.008,.063,steel,lid);
   }
   for(let i=0;i<n;i++)for(const z of id.type==='APPLE'?sides:[0]){
    const sign=i%2===0?j:-j;
    part(k,e,(i+.5-n*.5+.13*z*j)*l/n,j*(special?.018:.106),special?0:.065*z,.964*l/n,special?.025:.095,special?.041:z?.126:.256,sign>0?rasp:navy,lid);
   }
   part(k,e,j*.34*l,0,-.213,.096,.622,.076,ink,'cap');
   part(k,e,j*.34*l,.271,0,.117,.077,.529,graphite,'cap');
  }
  if(special)for(const q of sides){
   part(k,e,q*1.12,0,0,.247,.076,.076,steel,'pipe',0,'tube');
   rim(k,e,q*1.223,.081,teal);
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
  outline:batch(0xffffff,760,'dot',.95),ink:batch(0x07418a,760),fresh:batch(blue,470),stored:batch(green,1080),spark:batch(0xf2950c,170),red:batch(red,270),special:batch(purple,96),
  tail:batch(blue,740,'dot',.56),old:batch(green,1100,'dot',.66),axis:batch(0x536e84,1048,'dot',.64),
  field:batch(purple,210,'box',.39),light:batch(0xf4a825,240,'box',.65),
  synced:batch(green,103,'box',.72),halo:batch(0x349eda,580,'dot',.29)
 };
 const {fresh,stored,spark,tail,old,axis:guide,field,light,synced,halo,special}=beams;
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
  const {stage,f,beam,u,m}=s;
  if(stage==='fodo'){
   for(let j=-5;j<=5;j++){
    const z=u+j*.281,a=envelope(z);
    ellipse(halo,bo(z),.022*Math.sqrt(a.x),.022*Math.sqrt(a.y),.008,32);
   }
   const w=.022*Math.sqrt(s.tw.x),h=.022*Math.sqrt(s.tw.y);
   bunch(fresh,bo(u),.228,w,h,.012,132,3*f);
   ellipse(tail,bo(u),w,h,.009);
   for(let i=1;i<4;i++)for(const q of sides){
    const e=bo(3.6*i);
    box(i%2?synced:field,e,0,0,q*.103,.201,.066,.021);
    box(i%2?field:synced,e,0,q*.103,0,.201,.021,.066);
   }
  }else if(stage==='petra'){
   for(const [j,z]of gaps.entries()){
    const a=s.force[j];
    energise(a>0?synced:field,bo(z),a,.183);
    if(Math.abs(u-z)<.093)box(light,bo(z),0,0,0,.085,.168,.103);
   }
   bunch(fresh,bo(u),.102,.022,.024,.0071,80);
   trace(tail,BO.at,u-.29,u,.006,52);
  }else if(stage==='ramp'){
   for(const d of boMagnets){
    const h=.056+1.086*s.b;
    if(d.kind==='B')for(const j of [-1,0,1])box(light,bo(d.s+j*.711),0,.26+h/2,0,.705,h,.29);
    if(d.kind.startsWith('Q'))box(d.kind==='QF'?synced:field,bo(d.s),0,.22+h/2,0,.28,h,.188);
   }
   // Gold tangents show where energy is lost. The green pulse marks
   // replenishment, the smaller violet one the net gain at PETRA.
   for(const [v,l] of BO.bends){
    const a=v+l/2,h=(u-a+BO.C)%BO.C;
    if(h>13)continue;
    const p=BO.at(a),t=BO.dir(a),r=.045+.33*Math.sqrt(s.radiation/580);
    for(let k=0;k<=15;k++)dot(spark,add(p,mul(t,h*(1+k/80))),r*(1-h/15));
   }
   const pass=(u-st.petra+BO.C)%BO.C,env=Math.max(0,1-pass/13);
   dot(synced,BO.at(st.petra),.23+(.84+env)*Math.sqrt(s.radiation/580));
   dot(special,BO.at(st.petra+1.83),.14+(1+env*.38)*s.increase/24.1);
   trace(tail,BO.at,u-6.8,u,.117,87);dot(halo,beam,1.09);dot(beams.outline,beam,.72);dot(fresh,beam,.52);
   for(let i=0;i<12;i++)dot(fresh,BO.at(u-.145*i),.23-.012*i);
  }else if(stage==='extract'||stage==='septum'){
   const start=stage==='extract',a=start?u:st.exit+m;
   trace(guide,BO.at,st.kick-2,st.exit+3.7,.009,207);
   trace(tail,fromBooster,a-1.73,a,.0104,176);
   const v=start?s.field:1;
   box(field,bo(st.kick),0,0,0,.94,.183*v,.323);
   if(!start)for(const [begin,end]of [[0,.36],[.57,1.77]]){
    if(m>=begin&&m<=end)box(light,tr(m),0,0,0,.078,.175,.085);
   }
   bunch(fresh,anchor(beam,start?BO.dir(u):beamline.dir(m)),.115,.009,.011,.007,58);
  }else if(stage==='transfer'){
   for(let j=0;j<12;j++){
    const z=m-.244*j,a=transport(z);
    ellipse(halo,tr(z),a.x*1.85,a.y*1.85,.013,24);
   }
   trace(tail,beamline.at,m-2.6,m,.019,113);
   bunch(fresh,tr(m),.284,s.width.x*1.85,s.width.y*1.85,.017,89);
   for(const b of st.btsB)if(Math.abs(m-b)<1.3)box(light,tr(m),0,0,0,.229,.176,.143);
  }else if(stage==='bump'||stage==='inject'){
   const wide=stage==='bump',level=wide?s.strength:1;
   const path=z=>shift(SR,z,.008*bump(z)*level);
   trace(guide,SR.at,-4.41,4.41,wide?.012:.004,290);
   trace(old,path,-4.41,4.41,wide?.019:.006,543);
   for(const [i,z]of st.srK.entries()){
    box(field,sr(z),0,0,.065,.535,level*.157,.308);
    const sign=i===0||i===3?1:-1;
    for(let h=0;h<5;h++)box(light,sr(z),0,.113,sign*(.17-h*.019)*level,.024+h*.029,.024,.024);
   }
   if(wide){
    for(let i=0;i<15;i++)dot(stored,path(-4.4+8.8*((i/15+f)%1)),.038);
    dot(fresh,beam,.035);
   }else{
    trace(tail,beamline.at,m-1.15,m,.006,134);
    for(let j=-4;j<=4;j++){
     const z=u+j*SR.C/936;
     bunch(stored,anchor(path(z),SR.dir(z)),.112,.009,.01,.005,38);
    }
    bunch(fresh,anchor(beam,beamline.dir(m)),.105,.009,.01,.0057,67);
    if(m>66.33)box(light,tr(m),0,0,0,.081,.121,.065);
   }
  }else if(stage==='damp'){
   const a=z=>shift(SR,z,.008*s.old),b=z=>shift(SR,z,.008*s.x);
   trace(guide,SR.at,-.47,.47,.0028,91);trace(old,a,-.47,.47,.0035,109);
   trace(tail,b,.012,.241,.0036,52);
   bunch(stored,anchor(a(0),SR.dir(0)),.097,.007,.007,.0032,57);
   bunch(fresh,anchor(b(0),SR.dir(0)),.105,.006,.008,.0032,64);
  }else if(stage==='buckets'||stage==='topUp'){
   const strip=stage==='buckets',head=u;
   for(let i=0;i<936;i++){
    const z=bucketS(head,i);
    if(i<900)dot(stored,SR.at(z),.254*Math.sqrt(s.charge[i]/s.charge[0]));
    else if(strip)dot(guide,SR.at(z),.085);
   }
   if(strip){
    dot(beams.outline,SR.at(0),1.55);dot(fresh,SR.at(0),1.12);
    for(let j=0;j<32;j++)dot(spark,add(SR.at(head),[2.35*Math.cos(j*Math.PI/16),.089,2.35*Math.sin(j*Math.PI/16)]),.28);
    for(const i of [900,935])dot(spark,SR.at(head+(st.target-i)*SR.C/936),.87);
   }else{
    // A separate amber ring tracks the underfilled bucket from the
    // previous gap view to S01. It disappears only as capture completes.
    if(s.loaded<1){
     const h=SR.at(head),r=2.35*(1-s.loaded);
     for(let j=0;j<32;j++)dot(spark,add(h,[r*Math.cos(j*Math.PI/16),.089,r*Math.sin(j*Math.PI/16)]),.28);
    }
    if(f<.34)trace(tail,fromBooster,s.br-7,s.br,.234,67);
    else if(f<.625)trace(tail,beamline.at,Math.max(0,m-7),m,.232,67);
    else trace(tail,SR.at,u-7,u,.242,67);
    dot(halo,beam,3.12);dot(beams.outline,beam,1.97+.46*s.loaded);dot(fresh,beam,1.36+.46*s.loaded);
   }
  }else if(stage==='dba'||stage==='ddba'){
   const start=straight(s.cell);
   for(const j of [-1,0,1]){
    const path=z=>shift(SR,z,-j*dispersion(z,s.cell)*.7);
    const p=anchor(path(u),SR.dir(u));
    const dotSet=j===0?stored:j>0?fresh:beams.red;
    trace(j===0?old:j>0?tail:guide,path,Math.max(start,u-3.13),u,.018,123);
    bunch(dotSet,p,.227,.022,.021,.016,72);
   }
   for(const b of srMagnets)if(b.cell===s.cell&&b.kind==='B'){
    for(const q of sides){
     box(field,sr(b.s),0,0,.066*q,b.length*.83,.117-(s.cell===2?q*.049:0),.087);
    }
   }
  }else if(stage==='vmxm'){
   const path=z=>shift(SR,z,wiggle(z));
   trace(guide,SR.at,u-.093,u+.15,.00029,242);
   trace(beams.outline,path,u-.095,u+.154,.00056,694);
   trace(beams.ink,path,u-.095,u+.154,.00029,694);
   dot(beams.outline,beam,.00218);dot(fresh,beam,.00171);
   // Straight-ahead wavelets are emitted at each tangent crest.
   for(let i=0;i<5;i++){
    const z=previousCrest(u,s.periods,i),v=(u-z)*1.77;
    for(let j=-9;j<=9;j++)dot(spark,shift(SR,z+v-.000022*j*j,.0062+.00021*j),.00027);
   }
   for(let i=0;i<51;i++)dot(spark,shift(SR,u+.067*i/50,.0062),.00032);
  }else if(stage==='normal'||stage==='srf'){
   for(const m of st.rf){
    const rf=atRF(u,m),v=rf.voltage/m.voltage;
    energise(v>0?synced:field,sr(m.s),v,.242);
    if(Math.abs(u-m.s)<.135)box(light,sr(m.s),0,0,0,.119,.195,.139);
   }
   trace(old,SR.at,u-.49,u,.0057,75);
   bunch(stored,sr(u),.126,.025,.022,.0069,81);
  }else if(stage==='energy'){
   const amt=clamp((s.distance-7.6)/278.4),z=amt*1.24+.038;
   trace(old,SR.at,u-.74-17*amt,u,.011+amt*.242,122);
   if(amt<.2)bunch(stored,sr(u),.105,.024,.02,.0077,71);
   else {dot(beams.outline,beam,z*1.59);dot(stored,beam,z*1.12);}
   for(const m of st.rf)if(amt>.02)box(light,sr(m.s),0,1.07,0,1.3*amt,3.2*amt,.91*amt);
   for(const [v,l]of SR.bends)if(amt>.03)dot(spark,SR.at(v+l*.5),.391*amt);
  }
 }
 const labels=[
  ['Booster · 158.4 m','增强器 · 158.4 m',BO.at(31),'ramp','ramp overview'],
  ['PETRA · 5 cells','PETRA · 五单元',BO.at(st.petra),'petra','petra ramp'],
  ['BEK · 1 m','快踢磁铁 · 1 m',BO.at(st.kick),'extract'],
  ['BEPS · 4.7 mrad','预切割磁铁 · 4.7 mrad',beamline.at(.18),'septum','extract septum'],
  ['BES · 108 mrad','主切割磁铁 · 108 mrad',beamline.at(1.17),'septum','septum overview'],
  ['BTS · 68 m','高能输运线 · 68 m',beamline.at(26),'transfer','overview topUp'],
  ['Dump · inactive','调试收集器 · 未启用',move(flat,5.64),'transfer'],
  ['S01 · 4 kickers','S01 · 四踢注入',SR.at(0),'bump','overview topUp'],
  ['SIS · 150 mrad','注入切割磁铁 · 150 mrad',beamline.at(67.04),'inject','bump inject'],
  ['Septum edge','隔片末端',shift(SR,0,.141),'damp'],
  ['SR · 561.571 m','储存环 · 561.571 m',SR.at(245),'buckets','overview buckets topUp'],
  ['S01 · 499.68 MHz','S01 · 499.68 MHz',SR.at(0),'topUp','buckets'],
  ['D1 · 7.5°','弯铁 1 · 7.5°',SR.at(8.621),'dba'],
  ['D2 · 7.5°','弯铁 2 · 7.5°',SR.at(14.779),'dba'],
  ['VMXm · J02','VMXm · J02',SR.at(st.vmxm),'ddba','overview ddba'],
  ['IVU21','真空内波荡器',SR.at(st.vmxm-.173),'vmxm'],
  ['S16 · Cu','S16 · 铜腔',SR.at(st.rf[0].s),'normal','normal energy'],
  ['S17 · CESR-B','S17 · 超导腔',SR.at(straight(17)),'srf','energy overview'],
  ['S18 · Cu','S18 · 铜腔',SR.at(st.rf[3].s),'energy'],
  ['S21 · I21','S21 · I21',SR.at(portS),'energy']
 ];
 for(let n=1;n<4;n++)labels.push([n%2?'QF':'QD',n%2?'水平聚焦':'竖直聚焦',BO.at(n*3.6),'fodo']);
 for(const [i,u]of st.btsB.entries())labels.push(['BTS · D'+(i+1),'偏转铁 D'+(i+1),beamline.at(u),'transfer']);
 for(let i=0;i<6;i++)labels.push(['QF / QD · '+(i+1),'双联组 '+(i+1),beamline.at(st.btsQ[2*i]+.47),'transfer']);
 for(const [i,u]of st.srK.entries())labels.push(['K'+(i+1),'冲击磁铁 K'+(i+1),SR.at(u),'bump','bump inject']);
 for(const [i,m]of srMagnets.filter(m=>m.cell===2&&m.kind==='B').entries())labels.push(['B'+(i+1)+' · '+m.length+' m','梯度弯铁 '+(i+1),SR.at(m.s),'ddba']);
 for(const [i,u]of st.rf.slice(1,3).entries())labels.push(['CESR-B '+(i+1),'超导腔 '+(i+1),SR.at(u.s),'srf']);
 for(const row of labels)mark(...row);
 const booster=['bo','petra','kick','sept'],main=['k','sis','sr','dd','j02','id','nc','sc'];
 const show={
  fodo:['bo'],petra:['petra'],ramp:booster,extract:['kick','sept'],septum:['kick','sept','bts'],
  transfer:['bts'],bump:['k','sis'],inject:['k','sis'],damp:['sis'],
  buckets:main,topUp:[...main,...booster,'bts'],dba:['sr'],ddba:['dd','j02'],
  vmxm:['j02'],normal:['nc'],srf:['sc'],energy:main
 };
 let last='';
 function update(stage,f=0,current){
  const s=current===undefined?ringState(stage,f):current;
  if(last!==stage){
   last=stage;
   const overview=stage==='overview',wide=overview||['ramp','buckets','topUp','energy'].includes(stage);
   for(const {mesh,key,layer}of panels){
    let opacity=overview||show[stage]?.includes(key)?1:s?.068:.042;
    if(key==='bo'&&['extract','septum','capture'].includes(stage))opacity=.31;
    if(key==='sr'&&['hu56','coherence','separate','resonanceU','inject','bump','damp'].includes(stage))opacity=.289;
    if(key==='sr'&&stage==='separate')opacity=.83;
    if(key==='bts'&&stage==='inject')opacity=.37;
    if(key==='dd'&&stage==='vmxm')opacity=.14;
    mesh.visible=layer!=='cap'||wide||!s&&stage!=='separate';
    if(layer==='pipe')opacity*=wide?.75:.187;
    if(layer==='shell')opacity*=wide?.78:.213;
    const transparent=opacity<.995;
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
 return {inventory,root,groups,panels,dynamic,beams,update};
}
