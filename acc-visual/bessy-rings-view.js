import {BO,SR} from './bessy-track.js';
import {boMagnets,srMagnets,devices,bpm,stations,twiss,boOffset,beamline,extraction,srOffset,pattern,top,bucketPeriod,ringState,inward,shift,btsSize,incoming,beta} from './bessy-rings.js';
import {add,sub,mul,unit,lerp,clamp,smooth,fraction} from './bessy-time.js';
const pi=Math.PI,turn=pi*2,ink=0x17344f,slate=0x577d9a,steel=0xabc4d3,copper=0xd58842,gunmetal=0x265674;
const ruby=0xb53151,navy=0x225e99,berry=0x71529a,ochre=0xe1b041,orange=0xd88633,teal=0x008278;
const blue=0x126cc2,red=0xd24550,green=0x008675,purple=0x7b43cf;
const tag={bo:'fodo',pick:'position',syn:'synchrotron',trim:'prebump',out:'extract',bts:'transfer',cut:'collimate',
 k:'kickers',entrance:'inject',screen:'damp',sr:'beta',id:'hybrid',time:'timing',rf:'rf'};
const anchor=(p,d)=>({p,d}),on=(r,s)=>anchor(r.at(s),r.dir(s)),sr=s=>on(SR,s),bo=s=>on(BO,s),tr=m=>on(beamline,m);
const move=(e,x=0,y=0,z=0)=>add(add(e.p,mul(e.d,x)),add([0,y,0],mul(inward(e.d),z)));
const sides=[-1,1],keyFor=m=>m<2.3?'out':m<12.68?'bts':m<20?'cut':'entrance';
export function buildRings(kit,mark){
 const T=kit.THREE,root=new T.Group(),dynamic=new T.Group(),bins=new Map(),groups={},panels=[];
 root.name='BESSY II · FODO / transfer / H–L achromats';dynamic.name='BESSY II · circulating and transferred electrons';
 kit.equipment.add(root);kit.beam.add(dynamic);
 const inventory={bo:boMagnets,sr:srMagnets,bpm,rf:[],ids:devices,kickers:stations.srK,btsQ:stations.btsQ,emil:{s:165}};
 for(const [key,id]of Object.entries(tag)){
  const g=new T.Group();g.name='Adlershof · '+key;g.userData.chapter=id;root.add(g);groups[key]=g;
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
  const r=k==='bo'?(sideCut===2?.259:.176):n===4?.180:.158,pitch=2*r*Math.tan(pi/n);
  for(let i=0;i<n;i++){
   const roll=(i+(n===4?.5:0))*turn/n;
   if(sideCut===-1&&Math.sin(roll)<-.46)continue;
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

 // Button pickups at four cardinal points. The active pickup is opened
 // along the beam axis so the electrode currents remain visible together.
 function buttons(e,r,key){
  for(const q of sides)rim(key,e,q*r*.32,r,q===1?teal:steel);
  for(let i=0;i<4;i++){
   const roll=(1-i)*pi/2;
   for(const [offset,w,h,d,c]of [[1.24,.45,.42,.34,ink],[1.02,.29,.18,.29,steel],[.79,.37,.09,.53,copper]]){
    part(key,e,0,r*offset,0,w*r,h*r,d*r,c,'body',roll);
   }
  }
 }
 function kicker(k,e,l,centre=0,half=.18){
  const line=anchor(move(e,0,0,centre),e.d);
  stand(k,line,l,half);
  for(const q of sides){
   const cap=q===1?'cap':'body';
   part(k,line,0,q*.17,0,l,.082,half*2.18,berry,cap);
   part(k,line,0,q*.104,0,l*.983,.037,half*1.97,ink,cap);
   for(const z of sides)part(k,line,0,q*.124,half*z,l,.067,.042,ochre,cap);
   part(k,line,.207*l*q,-.257,-half*.68,.065,.132,.061,steel);
  }
 }
 function rfCavity(k,e,n){
  const main=n===1,R=main?.297:.202,A=main?.284:.142,L=main?.869:1.02;
  stand(k,e,L,R);
  for(let i=0;i<n;i++){
   const z=(i-(n-1)/2)*.30;
   part(k,e,z,0,0,A,R,R,main?0xba6033:0xbc733b,'shell',0,'bowl');
   for(const sign of sides){
    rim(k,e,z+sign*A*.39,R*.93,copper,main?'shell':'body');
    rim(k,e,z+sign*A*.747,R*.65,gunmetal,'shell');
    rim(k,e,z+sign*A*.922,.075,copper,'shell');
   }
  }
  // Fundamental coupler, tuner, and the storage cavities' HOM port loads.
  for(const [j,y,z]of [[1,.035,-.397],[-1,.326,.085]]){
   part(k,e,j*.071,y,z,.148,j<0?.388:.146,j<0?.161:.415,gunmetal,j<0?'cap':'body');
   part(k,e,j*.071,y*1.35,z*1.5,.184,.148,.175,steel,j<0?'cap':'body');
  }
  if(main){
   inventory.rf.push(e.p);
   for(const angle of [.063,.708,1.34]){
    part(k,e,-.099,.306,0,.102,.257,.111,copper,'cap',angle);
    part(k,e,-.099,.472,0,.135,.182,.158,navy,'cap',angle);
   }
  }
 }
 function septum(k,a,b){
  for(let i=0;i<8;i++){
   const e=tr(lerp(a,b,(i+.5)/8)),l=(b-a)/8;
   for(const q of sides){
    const cap=q>0?'cap':'body';
    part(k,e,0,.121*q,0,l,.086,.194,berry,cap);
    part(k,e,0,.069*q,0,l*.975,.018,.148,copper,cap);
   }
  }
 }
 // The first 68 cm after the booster injection centre are drawn by LTB.
 for(let j=0;j<16;j++){
  const a=j*6;
  for(let i=0;i<36;i++){
   const e=bo(a+(i+.5)/6);
   if((j===5&&i<4)||(j===4&&i>=31))continue;
   pipe('bo',e,.169,.034);
   if(i>=4&&i<31)rail('bo',e,.168,.439,-.329);
  }
  for(const dx of [1.34,3,4.7]){
   const e=bo(a+dx);
   part('bo',e,0,-.528,0,.37,.33,.31,slate);
   part('bo',e,0,-.72,0,.55,.056,.486,ink);
  }
 }
 for(const {s,kind:c,length:l}of boMagnets){
  if(c==='B'){
   for(let j=-6;j<=6;j++)bending('bo',bo(s+j*l/13),l/13,ruby);
  }else pole('bo',bo(s),l,c==='S'?6:4,c==='S'?ochre:c==='QF'?navy:teal,(s<1.6||s>94.2)?-1:s>90.68&&s<91.6?2:0);
 }
 for(const s of bpm)buttons(bo(s),s===stations.pickup?.156:.076,s===stations.pickup?'pick':'bo');
 rfCavity('syn',bo(stations.boRF),3);
 for(const m of stations.bump)corrector('trim',bo(m),.13);
 kicker('out',bo(stations.kick),.57);
 // The warm septum, pulsed main septum and the circulating chamber
 // are separate elements. The divider remains outside both trajectories.
 part('out',bo(-.466),0,0,-stations.boBlade,.674,.109,.011,ochre);
 septum('out',.007,.7);septum('out',.851,1.553);
 for(let j=0;j<130;j++){
  const m=beamline.C*(j+.5)/130,e=tr(m),k=keyFor(m);
  pipe(k,e,beamline.C/130+.005,.031);
  if(m>2&&m<19.94)rail(k,e,beamline.C/130+.003,.366,-.329);
 }
 for(const m of stations.btsB){
  const k=keyFor(m);
  for(let i=-4;i<=4;i++)bending(k,tr(m+i*1.778/9),1.778/9,ruby);
  stand(k,tr(m),1.84);
 }
 for(const [i,m]of stations.btsQ.entries()){
  const k=keyFor(m),e=tr(m);
  pole(k,e,.254,4,[1,4,6,9].includes(i)?teal:navy);
  if(i%2===0)part(k,e,0,-.47,0,.244,.274,.224,slate);
 }
 for(const m of [1.81,9.41,16.37,19.883])buttons(tr(m),.087,keyFor(m));
 for(const m of [stations.halo,...stations.scrapers]){
  const e=tr(m),k=keyFor(m);
  for(const z of sides){
   const L=m===stations.scrapers[1]?.084:.088;
   part(k,e,0,0,z*(L+.071),.127,.196,.142,0xca834c);
   part(k,e,0,0,z*(L+.26),.068,.082,.246,steel);
   part(k,e,0,0,z*(L+.39),.149,.147,.139,navy);
   for(const p of sides)part(k,e,.054*p,0,z*(L+.185),.016,.148,.079,ink);
  }
  rim(k,e,-.102,.165,steel);rim(k,e,.096,.165,teal);
 }
 septum('entrance',20.01,21.02);septum('entrance',21.995,23.18);
 part('entrance',sr(-.147),0,0,stations.blade,1.07,.125,.013,ochre);
 for(const s of stations.srK)kicker('k',sr(s),.453,s<0?.053:.142,s<0?.176:.229);
 buttons(sr(stations.observe),.182,'screen');
 for(let j=0;j<16;j++){
  const a=15*j;
  for(let i=0;i<60;i++){
   const e=sr(a+.125+i*.25);
   if((j===7&&i<8)||(j===6&&i>=52))continue;
   pipe('sr',e,.253,.041);
   if(i>=10&&i<50)rail('sr',e,.252,.512,-.346);
  }
  for(const u of [3.36,5.18,7.5,9.82,11.63]){
   const e=sr(a+u);
   part('sr',e,0,-.54,0,.389,.334,.404,gunmetal);
   part('sr',e,0,-.728,0,.504,.055,.49,slate);
  }
 }
 for(const {s,length:l,kind:c}of srMagnets){
  if(c==='B'){
   for(let i=-2;i<=2;i++)bending('sr',sr(s+i*l/5),l/5,ruby);
  }else pole('sr',sr(s),l,c==='Q'?4:6,c==='Q'?navy:ochre);
 }
 for(const s of stations.rf)rfCavity('rf',sr(s),1);
 pole('id',sr(inventory.emil.s),.261,4,teal);
 // The warm APPLE arrays, cold in-vacuum insert and wavelength shifters
 // differ in geometry. Repeated magnetic periods outside L08 are grouped.
 for(const device of devices){
  const {name,length:l,s}=device,e=sr(s),cryo=name.startsWith('7T'),apple=name.startsWith('UE'),cold=name==='CPMU17';
  stand('id',e,l,.27);
  if(cryo){
   part('id',e,0,0,0,l,.303,.303,0x5685a7,'shell',0,'tube');
   for(let i=-2;i<=2;i++)rim('id',e,i*l*.21,.318,steel);
   part('id',e,.104,.417,0,.271,.347,.261,slate);
  }else{
   if(cold)part('id',e,0,0,0,l,.211,.217,steel,'shell',0,'tube');
   const n=apple?28:cold?22:38;
   for(const q of sides){
    const cap=q>0?'cap':'body';
    part('id',e,0,q*.229,0,l,.061,.325,slate,cap);
    for(let i=0;i<n;i++)for(const z of apple?sides:[0]){
     part('id',e,(i+.5-n/2+z*q*.18)*l/n,.119*q,z*.084,.96*l/n,.123,apple?.154:.29,(i%2?1:-1)*q>0?ruby:navy,cap);
    }
   }
   for(const q of sides){
    part('id',e,l*.371*q,0,-.231,.09,.681,.079,gunmetal,'cap');
    part('id',e,l*.371*q,.313,0,.119,.077,.52,gunmetal,'cap');
   }
  }
 }
 buttons(sr(45),.137,'time');
 for(const q of sides)rim('time',sr(45),q*.119,.111,ink);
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
  fresh:batch(blue,470),stored:batch(green,630),spark:batch(0xf2950c,170),red:batch(red,270),special:batch(purple,96),
  tail:batch(blue,420,'dot',.56),old:batch(green,480,'dot',.66),axis:batch(0x536e84,307,'dot',.64),
  field:batch(purple,120,'box',.39),light:batch(0xf4a825,116,'box',.65),
  synced:batch(green,44,'box',.72),halo:batch(0x349eda,350,'dot',.29)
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

 const fillMesh=q=>q.kind==='slice'?spark:q.kind==='solo'?beams.red:q.kind==='ppre'?special:stored;
 function animate(s){
  const {stage,f,u,beam,m}=s;
  if(stage==='fodo'){
   trace(guide,BO.at,u-2.5,u+2.5,.009,118);
   for(let j=-4;j<=4;j++){
    const t=u+.247*j,{x,y}=twiss(t);
    ellipse(halo,bo(t),.038*Math.sqrt(x),.038*Math.sqrt(y),.0078,32);
   }
   const w=.038*Math.sqrt(s.tw.x),h=.038*Math.sqrt(s.tw.y);
   bunch(fresh,bo(u),.232,w,h,.012,143,f*2.7);ellipse(tail,bo(u),w,h,.0094);
   for(const c of [31.3107,34.69]){
    const e=bo(c),focus=c<33;
    for(const sign of sides){
     box(focus?synced:field,e,0,0,.135*sign,.226,.049,.018);
     box(focus?field:synced,e,0,.135*sign,0,.226,.019,.043);
    }
   }
  }else if(stage==='position'){
   const e=bo(u);
   ellipse(halo,e,.064,.064,.0028,65);
   for(let j=0;j<4;j++){
    const a=j*pi/2,l=.23*s.pads[j];
    // Inward and upward buttons are the positive electrodes.
    const p=move(e,0,Math.sin(a)*(.146+l/2),Math.cos(a)*(.146+l/2));
    box(j%2?field:synced,anchor(p,e.d),0,0,0,.032,j%2?l:.033,j%2?.033:l);
    const end=move(e,0,Math.sin(a)*.119,Math.cos(a)*.119);
    for(let k=0;k<14;k++){
     const t=(k/14+f*5)%1;
     dot(j%2?special:old,add(mul(beam,1-t),mul(end,t)),.0014+.004*s.pads[j]);
    }
   }
   bunch(fresh,anchor(beam,e.d),.063,.012,.012,.0033,53);
  }else if(stage==='synchrotron'){
   for(let j=-1;j<=1;j++){
    const x=.3*j,v=s.field*(j===0?1:-1);
    energise(v>=0?synced:field,bo(72+x),v,.172);
    if(Math.abs(s.x-x)<.108)box(light,bo(72+x),0,0,0,.101,.238,.123);
   }
   trace(tail,BO.at,u-.3,u,.007,46);bunch(fresh,bo(u),.106,.026,.023,.0079,71);
  }else if(stage==='white'){
   for(const magnet of boMagnets){
    if(magnet.kind==='S')continue;
    const target=magnet.kind==='B'?light:magnet.kind==='QF'?synced:field;
    const h=.075+.445*s.field;
    if(magnet.kind==='B'){
     for(const j of [-1,0,1])box(target,bo(magnet.s+.855*j),0,.26+.5*h,0,.825,h,.188);
    }else box(target,bo(magnet.s),0,.23+.5*h,0,.261,h,.227);
   }
   trace(tail,BO.at,u-5.5,u,.11,63);bunch(fresh,bo(u),.74,.1,.07,.122,36);
   dot(halo,beam,.438);dot(fresh,beam,.246);
  }else if(stage==='prebump'||stage==='extract'){
   const firing=stage==='extract',scale=firing?1:s.strength;
   const ref=t=>shift(BO,t,-boOffset(t)*scale);
   trace(guide,BO.at,-12.8,5.78,.0095,258);
   trace(firing?old:tail,ref,-12.8,5.78,.017,388);
   if(firing){
    trace(tail,extraction,Math.min(u,stations.kick),u,.016,171);
    if(u>=stations.kick-.35&&u<stations.kick+.37)box(field,bo(stations.kick),0,0,0,.53,.185,.262);
    if(u>-.8&&u<.77)box(light,tr(u+.82),0,0,0,.142,.112,.109);
   }
   for(const t of stations.bump)box(field,bo(t),0,0,0,.155,.188*scale,.408);
   bunch(fresh,anchor(beam,u<-.82?BO.dir(u):beamline.dir(u+.82)),.245,.017,.014,.0095,57);
  }else if(stage==='transfer'||stage==='collimate'){
   const x=stations.scrapers[1],close=stage==='collimate';
   for(const j of stations.btsB)if(Math.abs(m-j)<.805)box(light,tr(m),0,0,0,.184,.145,.112);
   trace(tail,beamline.at,m-1.62,m,.011,101);
   for(let j=0;j<7;j++){
    const p=m-j*.201;
    ellipse(halo,tr(p),btsSize(p),btsSize(p+.95),.0054,22);
   }
   const w=btsSize(m),h=btsSize(m+.95);
   bunch(fresh,tr(m),.196,w,h,close?.006:.012,81);
   if(close){
    for(const sign of sides){
     for(let i=0;i<27;i++){
      const t=m-.152*i/27;
      if(t<x-.0635)dot(beams.red,shift(beamline,t,sign*(.095+.016*Math.cos(i*8.54)),.017*Math.sin(i)),.0056);
      else if(t<x+.045)dot(spark,shift(beamline,x-.066,sign*(.116+.029*Math.cos(i)),.038*Math.sin(i*2.78)),.0064);
     }
    }
   }
  }else if(stage==='kickers'||stage==='inject'){
   const wide=stage==='kickers',p=t=>shift(SR,t,srOffset(t)*s.strength);
   trace(guide,SR.at,-3.12,3.12,.009,157);trace(old,p,-3.12,3.12,.011,228);
   for(const [j,t]of stations.srK.entries()){
    const e=sr(t),x=s.strength;
    box(field,e,0,.021,.087,.309,.161*x,.293);
    const dir=(j===0||j===3)?1:-1;
    for(let k=0;k<8;k++)dot(special,move(e,0,.179,dir*(.027*k*x)+.08),.016*(1-.38*k/8));
   }
   for(let j=-5;j<=5;j++){
    const v=u+.6*j;if(Math.abs(v)>3.169)continue;
    bunch(stored,anchor(p(v),SR.dir(v)),.13,.017,.017,.0103,24);
   }
   if(!wide){
    trace(tail,t=>incoming(t,s.strength),Math.max(-2.76,u-1.93),u,.012,104);
    const e=anchor(beam,u<.4?beamline.dir(beamline.C+u-.4):SR.dir(u));
    bunch(fresh,e,.214,.022,.018,.0101,69);
   }else dot(stored,beam,.068);
  }else if(stage==='damp'){
   const e=sr(u);
   trace(guide,SR.at,u-.55,u+.42,.0041,72);
   bunch(stored,e,.125,.012,.009,.0041,76);
   bunch(fresh,anchor(beam,e.d),.093,.017,.014,.0042,77);
   for(const sign of sides){
    trace(halo,x=>shift(SR,x,sign*.108*s.residual),u-.29,u+.18,.0034,53);
   }
  }else if(stage==='topUp'||stage==='hybrid'){
   for(const q of pattern){
    if(!q.mA)continue;
    const slot=u-(q.n-1)*.6,t=slot-SR.C*Math.round(slot/SR.C);
    const p=s.strength?shift(SR,t,srOffset(t)*s.strength):SR.at(slot);
    dot(fillMesh(q),p,q.kind==='train'?.228:q.kind==='solo'?.482:.364);
    if(q.kind==='solo')dot(halo,p,.694);
   }
   if(stage==='hybrid')dot(fresh,move(sr(45),0,.7),.58);
   if(stage==='topUp'){
    if(f>.513&&f<top.arrival){
     trace(tail,beamline.at,Math.max(0,m-3.75),m,.197,39);dot(fresh,beam,.492);
    }
    if(f>=top.arrival){dot(halo,beam,.747);dot(fresh,beam,.428);}
   }
  }else if(stage==='timing'){
   const e=sr(45);
   for(let j=177;j<=225;j++){
    const d=u-.6*(j-201);if(Math.abs(d-45)>3.2)continue;
    const q=pattern[j-1];
    if(!q.mA){ellipse(halo,sr(d),.051,.051,.006,22);continue;}
    bunch(fillMesh(q),sr(d),q.kind==='solo'?.252:.161,.035,.032,.014,48);
   }
   const gate=pattern[s.bucket-1],v=1-Math.abs(s.dt/bucketPeriod-(s.bucket-201))*2;
   // Teal jaws mark the simulated acquisition window. Only accepted pulses light up gold.
   const h=s.gateOpen?.188:.103;
   for(const sign of sides)box(s.gateOpen?synced:field,e,0,.02,sign*h,.08,.35,.085);
   if(s.pass&&gate.mA){
    box(light,e,0,.186,0,.11,.22+.2*v,.14);
    for(let k=0;k<15;k++)dot(spark,move(e,0,.24+.018*k),.014+.005*v);
   }
  }else if(stage==='beta'){
   trace(guide,SR.at,u-3,u+3,.009,115);
   for(let j=-5;j<=5;j++){
    const t=clamp(m+j*.268,0,15);
    ellipse(halo,sr(30+t),Math.sqrt(beta(t))*.037,.039,.009,28);
   }
   bunch(fresh,sr(u),.22,Math.sqrt(s.b)*.037,.039,.0125,128);
   ellipse(tail,sr(u),Math.sqrt(s.b)*.037,.039,.012);
  }else if(stage==='rf'){
   for(const [i,v] of stations.rf.entries()){
    const x=u-v,force=s.fields[i];
    if(Math.abs(force)>.025)energise(force>=0?synced:field,sr(v),force,.268);
    if(Math.abs(x)<.24){
     box(light,sr(v),0,0,0,.156,.279,.148);
    }
    if(x>.12)dot(spark,move(sr(v),0,.222),.051);
   }
   trace(tail,SR.at,u-.62,u,.009,52);
   bunch(fresh,sr(u),.207,.022,.025,.0103,75);
  }
 }

 const labels=[
  ['QF','水平聚焦',BO.at(31.3107),'fodo'],
  ['B · 22.5°','弯铁 · 22.5°',BO.at(33),'fodo'],
  ['QD','水平散焦',BO.at(34.69),'fodo'],
  ['Button BPM','按钮电极',BO.at(stations.pickup),'position'],
  ['DESY · 3 cells','DESY 三单元腔',BO.at(72),'synchrotron','synchrotron white'],
  ['Booster · 96 m','增强器 · 96 m',BO.at(51),'white','overview white'],
  ['Pre-bump','预凸轨磁铁',BO.at(stations.bump[0]),'prebump'],
  ['Bump crest','凸轨峰值',BO.at(stations.bump[1]),'prebump'],
  ['Fast kicker','快踢磁铁',BO.at(stations.kick),'extract','prebump extract'],
  ['Pre-septum','预切割磁铁',beamline.at(.352),'extract','prebump extract'],
  ['Main septum','主切割磁铁',beamline.at(1.202),'extract'],
  ['Transfer line','全能量输运线',beamline.at(10.834),'transfer','overview topUp'],
  ['Triplet','四极三联组',beamline.at(3.976),'transfer'],
  ['B1 · 22°','第一弯 · 22°',beamline.at(6.345),'transfer'],
  ['Q doublet','四极双联组',beamline.at(8.15),'transfer'],
  ['Halo','束晕准直器',beamline.at(4.857),'transfer'],
  ['Scraper 1','刮束器 1',beamline.at(7.523),'transfer'],
  ['Scraper 2','刮束器 2',beamline.at(13.798),'collimate'],
  ['B2 · 22°','第二弯 · 22°',beamline.at(17.548),'collimate'],
  ['Match','束流匹配',beamline.at(19.187),'collimate'],
  ['H01 · Injection','H01 · 储存环注入',SR.at(0),'inject','overview hybrid topUp'],
  ['Septum 1','切割磁铁 1',beamline.at(20.513),'inject'],
  ['Septum 2','切割磁铁 2',beamline.at(22.51),'inject','kickers inject'],
  ['Orbit pickup','位置探头',SR.at(stations.observe),'damp'],
  ['Refill','补束点',SR.at(.4),'topUp'],
  ['Storage ring · 240 m','储存环 · 240 m',SR.at(120),'hybrid','overview hybrid topUp'],
  ['EMIL · L12','EMIL · L12',SR.at(165),'hybrid','overview hybrid'],
  ['Time gate','时间门',SR.at(45),'timing'],
  ['H03 · high β','H03 · 高 β',SR.at(30),'beta'],
  ['B1','第一弯',SR.at(35.1825),'beta'],
  ['B2','第二弯',SR.at(39.8175),'beta'],
  ['L04 · low β','L04 · 低 β',SR.at(45),'beta'],
  ['L16 · RF','L16 · 主射频',SR.at(225),'rf','hybrid']
 ];
 for(const [i,t]of stations.srK.entries())labels.push(['K'+(i+1),'冲击磁铁 K'+(i+1),SR.at(t),'kickers','kickers inject']);
 for(const [i,t]of stations.rf.entries())labels.push(['RF '+(i+1),'射频腔 '+(i+1),SR.at(t),'rf']);
 for(const row of labels)mark(...row);
 const show={
  fodo:['bo','pick'],position:['pick'],synchrotron:['syn'],white:['bo','pick','syn','trim','out'],
  prebump:['bo','trim','out'],extract:['bo','out','trim'],transfer:['bts','out'],collimate:['cut','entrance'],
  kickers:['k','entrance'],inject:['k','entrance','cut'],damp:['screen'],
  topUp:['sr','id','rf','entrance','bts','cut','k','time','screen'],
  hybrid:['sr','id','rf','entrance','k','time','screen'],timing:['time'],beta:['sr','id','time'],rf:['rf']
 };
 let last='';
 function update(stage,f=0,current){
  const s=current===undefined?ringState(stage,f):current;
  if(last!==stage){
   last=stage;
   const all=stage==='overview',wide=all||['white','topUp','hybrid'].includes(stage);
   for(const {mesh,key,layer}of panels){
    let opacity=all||show[stage]?.includes(key)?1:s?.096:.046;
    if(stage==='capture'&&key==='bo'||['apple','ellipse','tangent'].includes(stage)&&key==='sr')opacity=.30;
    if(stage==='extract'&&key==='bo')opacity=.42;
    if(stage==='prebump'&&key==='bo')opacity=.62;
    if(stage==='position'&&key==='bo')opacity=.053;
    if(stage==='beta'&&key==='id')opacity=.38;
    mesh.visible=layer!=='cap'||wide||!s;
    if(layer==='pipe')opacity*=.28;
    if(layer==='shell')opacity*=wide?.84:.24;
    const transparent=opacity<.996;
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
