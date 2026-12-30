import {BO,SR,portS} from './cls-track.js';
import {boMagnets,srMagnets,devices,stations as st,beamline,extraction,incoming,boBump,srBump,
 envelope,gaps,ringState,inward,shift,population,stop,rotated} from './cls-rings.js';
import {add,sub,mul,lerp,smooth,fraction} from './cls-time.js';
const pi=Math.PI,turn=pi*2,ink=0x17344f,slate=0x577d9a,steel=0xabc4d3,copper=0xd58842,gunmetal=0x265674;
const ruby=0xb53151,navy=0x225e99,berry=0x71529a,ochre=0xe1b041,orange=0xd88633,teal=0x008278;
const blue=0x126cc2,red=0xd24550,green=0x008675,purple=0x7b43cf;
const tag={bo:'lattice',syn:'doris',trim:'bump',out:'extract',bts:'bts',cut1:'halo',cut2:'scrape',
 k:'kickers',entrance:'inject',screen:'tune',sr:'gradient',id:'current',rf:'rf',fa:'feedback',clock:'clock'};
const anchor=(p,d)=>({p,d}),on=(r,s)=>anchor(r.at(s),r.dir(s)),sr=s=>on(SR,s),bo=s=>on(BO,s),tr=m=>on(beamline,m);
const move=(e,x=0,y=0,z=0)=>add(add(e.p,mul(e.d,x)),add([0,y,0],mul(inward(e.d),z)));
const sides=[-1,1];
export function buildRings(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),dynamic=new T.Group(),bins=new Map(),groups={},panels=[];
 root.name='CLS · BR / BTS / S01–S12';dynamic.name='CLS · charge, clocks and optics';
 kit.equipment.add(root);kit.beam.add(dynamic);
 const inventory={bo:boMagnets,sr:srMagnets,rf:[],ids:devices,kickers:st.srK,btsQ:st.btsQ};
 for(const [key,id]of Object.entries(tag)){
  const g=new T.Group();g.name='CLS · '+key;g.userData.chapter=id;root.add(g);groups[key]=g;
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
 function part(key,e,x,y,z,w,h,d,col,layer='body',roll=0,primitive='box',tilt=0){
  // Keep nearby hardware batched while allowing the camera frustum to
  // discard distant sectors, even when the target lies inside the ring.
  const arc=key==='sr'||key==='bo'?Math.floor(Math.atan2(e.p[2],e.p[0])*3/pi):'';
  const id=key+layer+primitive+arc;
  if(!bins.has(id))bins.set(id,{key,layer,primitive,entries:[]});
  const tr=matrix(e,x,y,z,w,h,d,roll);
  if(tilt){pose.rotateZ(tilt);pose.updateMatrix();}
  bins.get(id).entries.push([tr.clone(),col]);
 }
 function rim(k,e,x,r,color=steel,layer='body'){part(k,e,x,0,0,r,r,r,color,layer,0,'ring');}
 const pipe=(k,e,len,r=.048)=>part(k,e,0,0,0,len,r,r,steel,'pipe',0,'tube');
 const rail=(k,e,len,w,y,color=slate)=>part(k,e,0,y,0,len,.075,w,color);
 function stand(k,e,len,r=.26){
  rail(k,e,len,r*2.2,-.371);rail(k,e,len*.84,r*1.74,-.448,ink);
  for(const z of [-1,1])part(k,e,0,-.315,r*z*.64,len*.68,.097,.05,steel);
 }


 function quad(k,e,l,n,c,hole=.075){
  const r=hole+.092,pitch=2*r*Math.tan(pi/n);
  for(let i=0;i<n;i++){
   const a=(i+(n===4?.5:0))*turn/n,lid=Math.cos(a)>.01?'cap':'body';
   part(k,e,0,r,0,l,.042,pitch*1.01,c,lid,a);
   part(k,e,0,hole+.045,0,l*.85,.092,.049,ink,lid,a);
   part(k,e,0,hole+.047,0,l*.68,.047,.103,copper,lid,a);
   part(k,e,0,hole+.007,0,l*.91,.017,.05,steel,lid,a);
   if(n===6)part(k,e,.38*l,r-.029,0,.018,.018,pitch*.56,teal,lid,a);
  }
 }
 function dipole(k,e,l,gradient=false){
  for(const j of sides){
   const lid=j>0?'cap':'body';
   part(k,e,0,.194*j,0,l,.109,.519,gradient?ruby:0x31598a,lid);
   for(const z of sides){
    // The storage ring has a transverse gradient and an open photon side.
    part(k,e,0,(.099-z*(gradient?.009:0))*j,z*.071,l*.991,gradient?.088+z*.016:.088,.142,ink,lid);
    part(k,e,0,.125*j,z*.186,l*.983,.053,.066,copper,lid);
   }
  }
  part(k,e,0,0,.245,l,.394,.046,gunmetal,'cap');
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

 function powered(k,e,n){
  const cold=n===1;
  inventory.rf.push(e.p);
  const L=cold?1.59:1.58;
  stand(k,e,L,.32);
  // The copper DORIS cells use two independently phased strings.
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*.29977,R=cold?.248:.196,A=cold?.214:.14;
   part(k,e,x,0,0,A,R,R,cold?steel:copper,'shell',0,'bowl');
   for(const j of sides){
    rim(k,e,x+j*A*.39,R*.94,cold?teal:copper);
    rim(k,e,x+j*A*.75,R*.68,gunmetal,'shell');
    rim(k,e,x+j*A*.94,.064,steel);
   }
  }
  if(cold){
   part(k,e,0,0,0,.93,.36,.36,0x6693b1,'shell',0,'tube');
   for(const j of sides){
    rim(k,e,j*.45,.349,ink,'shell');
    for(let i=0;i<6;i++)rim(k,e,j*(.497+i*.043),.163+.012*Math.cos(i*pi),i%2?copper:gunmetal);
    part(k,e,j*.567,.123,-.126,.071,.142,.046,teal,'cap');
   }
   part(k,e,.257,.056,-.394,.177,.147,.528,slate,'cap');
   part(k,e,.257,.194,-.621,.188,.296,.162,gunmetal,'cap');
   part(k,e,-.237,.357,0,.132,.25,.116,copper,'cap');
  }else{
   part(k,e,-.323,.065,-.262,.117,.106,.33,slate);
   part(k,e,-.323,.248,-.395,.091,.406,.108,copper);
   part(k,e,-.323,.455,-.395,.19,.052,.166,steel);
   part(k,e,0,.224,0,1.43,.028,.088,steel,'cap');
  }
 }
 function septum(k,a,b){
  for(let i=0;i<10;i++)for(const j of sides){
   const e=tr(lerp(a,b,(i+.5)/10)),l=(b-a)/10,lid=j>0?'cap':'body';
   part(k,e,0,.124*j,0,l,.081,.167,berry,lid);
   part(k,e,0,.078*j,0,l,.022,.143,copper,lid);
  }
 }
 function transformer(k,e){
  for(let j=-2;j<=2;j++)rim(k,e,j*.033,.134,j%2?steel:teal);
  part(k,e,0,.153,0,.12,.067,.118,ink,'cap');
 }
 function scraper(k,m){
  const e=tr(m);
  for(const j of sides){
   const x=j*.052;
   part(k,e,x,0,j*.124,.015,.153,.16,copper,'body',0,'box',-pi/4);
   part(k,e,x,0,j*.249,.062,.062,.215,steel);
   part(k,e,x,0,j*.375,.137,.146,.123,navy);
   for(const z of [0,1,2,3])part(k,e,x,0,j*(.24+z*.018),.093,.088,.008,slate);
   rim(k,e,.175*j,.151,steel);rim(k,e,.192*j,.15,teal);
  }
  // Viewport, objective and triggered optical camera below the copper.
  for(const [y,l,r,color]of [[-.166,.027,.125,teal],[-.261,.072,.084,ink],[-.308,.016,.091,steel]]){
   part(k,e,0,y,0,l,r,r,color,'body',0,'tube',pi/2);
  }
  part(k,e,0,-.397,0,.19,.139,.176,gunmetal);
  part(k,e,0,-.471,0,.162,.015,.143,orange);
  part(k,e,0,-.53,0,.36,.07,.34,slate);
 }
 function girder(r,k,a,b,n,skip){
  for(let i=0;i<n;i++){
   const s=lerp(a,b,(i+.5)/n),l=(b-a)/n;
   if(skip(s))continue;
   const e=on(r,s);pipe(k,e,l+.003,.041);
   if(k!=='bts'||s>2.6&&s<beamline.C-3.31&&!st.scrapers.some(m=>Math.abs(s-m)<.44))rail(k,e,l+.005,.448,-.345);
   if(i%10===4&&k!=='bts'){
    part(k,e,0,-.543,0,.339,.33,.319,slate);
    part(k,e,0,-.738,0,.48,.056,.432,ink);
   }
  }
 }
 girder(BO,'bo',0,BO.C,504,()=>false);
 for(const {s,kind:k,length:l}of boMagnets){
  const e=bo(s),near=s>40&&s<49;
  if(k==='B')for(let i=-7;i<=7;i++)dipole('bo',bo(s+i*l/15),l/15);
  else if(k==='QF'||k==='QD')quad('bo',e,l,4,k==='QD'?teal:navy,near?.119:.076);
  else if(k==='P')buttons(e,near?.221:.084,'bo');
  else corrector('bo',e,l,k==='V'?pi*.5:0);
 }
 for(const s of st.boRF)powered('syn',bo(s),5);
 for(const s of st.bump)corrector('trim',bo(s),.219);
 kicker('out',bo(st.kick),.528);
 transformer('clock',bo(38.38));
 septum('out',0,1.16);
 part('out',bo(st.exit),0,0,-.09375,1.16,.124,.0075,ochre);
 girder(beamline,'bts',0,beamline.C,222,()=>false);
 for(const m of st.btsB){
  for(let i=-7;i<=7;i++)dipole('bts',tr(m+i*2.28/15),2.28/15);
  stand('bts',tr(m),1.53);
 }
 for(const [i,m]of st.btsQ.entries()){
  const e=tr(m);
  quad('bts',e,.29,4,i%2?navy:teal);
  if(i%2)part('bts',e,0,-.536,0,.29,.324,.28,ink);
 }
 for(const [j,m]of st.scrapers.entries())scraper('cut'+(j+1),m);
 transformer('clock',tr(st.ict));
 septum('entrance',beamline.C-2.82,beamline.C-1.52);
 septum('entrance',beamline.C-1.16,beamline.C);
 part('entrance',sr(st.inj-.58),0,0,.081,1.16,.116,.009,ochre);
 for(const s of st.srK)kicker('k',sr(s),.445,Math.abs(s)<4?.044:0,.143);
 girder(SR,'sr',0,SR.C,840,s=>Math.abs(s-portS)<1.01);
 for(const {s,kind:k,length:l}of srMagnets){
  const e=sr(s),key=k==='QFA'||k==='QFB'?'fa':'sr';
  if(k==='B')for(let j=-6;j<=6;j++)dipole('sr',sr(s+j*l/13),l/13,true);
  else if(k==='C')corrector('sr',e,l);
  else quad(key,e,l,k==='S'?6:4,k==='S'?ochre:k==='QFA'?navy:k==='QFB'?0x337c9b:teal,.092);
 }
 buttons(sr(st.pickup),.165,'screen');
 for(const j of sides)rim('screen',sr(st.pickup),j*.149,.107,teal);
 transformer('clock',sr(st.pickup-1.42));
 powered('rf',sr(st.rf),1);
 // Secondary IDs are located by straight. Show representative polarity groups
 // without implying a second line for the dual-period S09 Apple-II.
 for(const d of devices){
  const k='id',e=sr(d.s),l=d.length,n=d.name.startsWith('APPLE')?36:26;
  const apple=d.name.includes('APPLE'),cold=d.name.includes('SCW');
  stand(k,e,l);
  if(cold)part(k,e,0,0,0,l,.281,.281,steel,'shell',0,'tube');
  for(const j of sides){
   const lid=j>0?'cap':'body';
   part(k,e,0,j*.193,0,l,.064,.317,slate,lid);
   for(let i=0;i<n;i++)for(const z of apple?sides:[0]){
    const sign=i%2===0?j:-j;
    part(k,e,(i+.5-n*.5+.153*z*j)*l/n,.113*j,.073*z,.96*l/n,.095,apple?.142:.28,sign>0?ruby:navy,lid);
   }
   part(k,e,j*l*.341,0,-.227,.109,.6,.077,ink,'cap');
   part(k,e,j*l*.341,.283,0,.121,.06,.55,gunmetal,'cap');
  }
 }
 for(const sector of [4,7,10,11])for(const x of [-2.13,0,2.13])corrector('id',sr((sector-1)*14.24+x),.168);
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
  field:batch(purple,120,'box',.39),light:batch(0xf4a825,116,'box',.65),brMeter:batch(blue,1,'box',.72),
  synced:batch(green,60,'box',.72),halo:batch(0x349eda,580,'dot',.29)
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
  const {stage,f,u,m,beam}=s;
  if(stage==='lattice'){
   for(let i=-4;i<=4;i++){
    const t=u+i*.309,a=envelope(t);
    ellipse(halo,bo(t),.027*Math.sqrt(a.x),.027*Math.sqrt(a.y),.0084,32);
   }
   const w=.027*Math.sqrt(s.tw.x),h=.027*Math.sqrt(s.tw.y);
   bunch(fresh,bo(u),.229,w,h,.013,142,2.7*f);
   ellipse(tail,bo(u),w,h,.009);
   for(const j of [1,2])for(const sign of sides){
    const a=bo(j*BO.C/28);
    box(j===1?synced:field,a,0,0,.13*sign,.19,.046,.018);
    box(j===2?synced:field,a,0,.13*sign,0,.19,.018,.046);
   }
  }else if(stage==='doris'){
   for(const z of gaps){
    const v=Math.cos(pi*(u-z)/.29977);
    energise(v>=0?synced:field,bo(z),v,.184);
    if(Math.abs(u-z)<.089)box(light,bo(z),0,0,0,.072,.23,.113);
   }
   bunch(fresh,bo(u),.112,.024,.021,.0069,80);
   trace(tail,BO.at,u-.29,u,.0058,47);
  }else if(stage==='rampBR'){
   for(const {s:z,kind:k}of boMagnets){
    const h=.057+.55*s.field;
    if(k==='B')for(const j of [-1,0,1])box(light,bo(z+.74*j),0,.284+h/2,0,.718,h,.194);
    else if(k==='QF'||k==='QD')box(k==='QF'?synced:field,bo(z),0,.263+h/2,0,.331,h,.19);
   }
   trace(tail,BO.at,u-4.66,u,.087,61);dot(halo,beam,.42);dot(fresh,beam,.229);
   for(let j=1;j<9;j++)dot(fresh,BO.at(u-.131*j),.112-.006*j);
  }else if(stage==='bump'||stage==='extract'){
   const active=stage==='extract',str=active?1:s.strength;
   trace(guide,BO.at,40.33,54.05,.011,235);
   trace(active?old:tail,t=>shift(BO,t,-.005*boBump(t)*str),40.33,54.05,.0138,295);
   if(active){
    trace(tail,extraction,st.kick-.82,u,.0123,242);
    if(Math.abs(u-st.kick)<.372)box(light,bo(st.kick),0,0,0,.428,.181,.238);
    if(m>=0&&m<=1.16)box(light,tr(m),0,0,0,.127,.158,.117);
    bunch(fresh,anchor(beam,m<0?BO.dir(u):beamline.dir(m)),.193,.011,.013,.0093,52);
   }else{
    for(let i=0;i<8;i++){
     const p=40.88+12.6*((2*f)%1)-i*.156;
     dot(fresh,shift(BO,p,-.005*boBump(p)*str),.046);
    }
   }
   for(const z of st.bump)box(field,bo(z),0,0,0,.179,.185*str,.334);
  }else if(stage==='halo'||stage==='scrape'){
   const active=st.scrapers[s.j];
   for(const a of population){
    const z=stop(a);
    if(m<z){
     const v=rotated(a,m),marker=z===Infinity?fresh:z<7?beams.red:special;
     dot(marker,shift(beamline,m,.044*v.x,.041*v.y),.0051);
     for(let j=1;j<10;j++){
      const pos=m-.017*j,point=rotated(a,pos);
      dot(z===Infinity?halo:tail,shift(beamline,pos,.044*point.x,.041*point.y),.0039-.00031*j);
     }
    }else if(m<z+.439){
     const p=rotated(a,z),t=(m-z)/.439;
     dot(spark,shift(beamline,z,.044*p.x,-.237*t+.041*p.y*(1-t)),.0062);
     if(t<.23)dot(light,shift(beamline,z,.044*p.x,.041*p.y),.019);
    }
   }
   for(let j=-1;j<=1;j+=2){
    trace(guide,t=>shift(beamline,t,j*.044),active-.34,active+.349,.00172,48);
   }
  }else if(stage==='bts'){
   const r=1+.52*Math.sin(m*1.14);
   bunch(fresh,tr(m),.267,.052*r,.044*(2-r),.013,85);
   trace(tail,beamline.at,m-1.34,m,.0139,93);
   for(let i=0;i<8;i++){
    const z=m-.19*i,v=.5*Math.sin(z*1.14);
    ellipse(halo,tr(z),.052*(1+v),.044*(1-v),.0086,25);
   }
   for(const z of st.btsB)if(Math.abs(z-m)<1.13)box(light,tr(m),0,0,0,.129,.16,.116);
  }else if(stage==='clock'){
   const clips=[[BO,st.exit,s.br,fresh,tail],[SR,st.inj,s.sr,stored,old]];
   for(const [r,z,t,tag,trail]of clips){
    const a=z+t*r.C;
    trace(trail,r.at,a-6,a,.153,65);
    dot(tag,r.at(a),.437);
    for(let j=0;j<45;j++){
     const w=j*turn/45;
     dot(spark,move(on(r,z),.675*Math.cos(w),.21,.675*Math.sin(w)),.092);
    }
   }
  }else if(stage==='kickers'||stage==='inject'){
   const large=stage==='kickers',a=large?-12.6:-2.65,b=large?12.6:2.6;
   const paths=t=>shift(SR,t,-.004*srBump(t)*(large?s.strength:1));
   trace(guide,SR.at,a,b,large?.022:.005,202);
   trace(old,paths,a,b,large?.036:.009,369);
   for(const z of st.srK)box(field,sr(z),0,0,0,.399,(large?s.strength:1)*.244,.193);
   if(large){
    for(let j=0;j<14;j++)dot(stored,paths(a+(b-a)*((j/14+2*f)%1)),.073);
   }else{
    trace(tail,beamline.at,m-1.35,m,.0081,113);
    bunch(fresh,anchor(beam,beamline.dir(m)),.137,.009,.013,.005,64);
    for(let j=-3;j<=3;j++){
     const z=u+.59954*j;
     bunch(stored,anchor(paths(z),SR.dir(z)),.118,.009,.01,.005,34);
    }
   }
  }else if(stage==='damp'){
   const a=z=>shift(SR,z,-.004*s.old),b=z=>shift(SR,z,-.004*s.offset);
   trace(guide,SR.at,u-.55,u+.55,.0029,89);trace(old,a,u-.46,u+.46,.0029,97);
   trace(tail,b,u+.014,u+.199,.0027,59);
   bunch(stored,anchor(a(u),SR.dir(u)),.126,.006,.008,.0036,68);
   bunch(fresh,anchor(b(u+.059),SR.dir(u)),.109,.006,.008,.0032,71);
   if(s.strength>.001)box(field,sr(st.srK[2]),0,0,0,.23,.128*s.strength,.19);
  }else if(stage==='current'){
   for(let i=0;i<255;i++)dot(stored,SR.at(s.u-i*SR.C/285),.097);
   if(f<.26){trace(tail,extraction,s.br-3.8,s.br,.14);dot(fresh,beam,.289);}
   else if(f<.70){trace(tail,beamline.at,Math.max(0,m-5),m,.139);dot(fresh,beam,.315);}
   else{trace(tail,SR.at,st.inj+(f-.7)*SR.C*2-5,st.inj+(f-.7)*SR.C*2,.147);dot(fresh,beam,.372);}
   s.meters.forEach(({s:z,fill,flash,q},i)=>{
    const p=[bo,tr,sr][i](z);
    if(fill>0)box([beams.brMeter,field,synced][i],p,0,.35+1.64*q*fill,0,.41,3.28*q*fill,.41);
    if(flash>.003)for(let j=0;j<36;j++){
     const a=turn*j/36,r=.36+flash*.93;
     dot(spark,move(p,r*Math.cos(a),.23,r*Math.sin(a)),.053+.078*flash);
    }
   });
  }else if(stage==='gradient'){
   const a=2*14.24;
   for(const z of [4.76,9.48])for(let j=-4;j<=4;j++){
    const e=sr(a+z+.197*j);
    for(const sg of sides)box(field,e,0,0,.059*sg,.094,.12+.054*sg,.056);
   }
   trace(tail,SR.at,u-1.27,u,.0094,67);
   const w=.041+.015*Math.cos(s.pos*.9),h=.021*Math.sqrt(s.y);
   bunch(stored,sr(u),.249,w,h,.013,111);ellipse(old,sr(u),w,h,.0074);
  }else if(stage==='rf'){
   const e=sr(st.rf);
   energise(s.voltage>0?synced:field,e,s.voltage/2.4,.312);
   trace(old,SR.at,u-.423,u,.005,61);
   if(Math.abs(u-st.rf)<.135)box(light,e,0,0,0,.082,.205,.175);
   bunch(stored,sr(u),.115,.024,.019,.0061,76);
  }else if(stage==='tune'){
   const e=sr(u);
   for(let j=0;j<108;j++){
    const t=s.cycle-j*.016;
    dot(tail,move(e,0,.040*Math.sin(turn*t*s.y),.042*Math.cos(turn*t*s.x)),.0036-.000028*j);
   }
   for(let i=0;i<4;i++){
    const z=i*pi/2,face=move(e,0,.124*Math.sin(z),.124*Math.cos(z));
    for(let j=0;j<20;j++)dot(i%2?special:old,add(beam,mul(sub(face,beam),j/20)),.00161);
   }
   bunch(stored,anchor(beam,e.d),.063,.01,.009,.0038,57);
  }else if(stage==='feedback'){
   for(const q of srMagnets)if(q.kind==='QFA'||q.kind==='QFB'){
    const a=q.kind==='QFA',z=(a?s.a:s.b);
    for(const j of sides)box(a?synced:field,sr(q.s),0,j*.117,0,.123+.177*Math.abs(z),.044,.134);
   }
   // Multiple stored bunches continue through both families while the settings settle.
   for(let j=-7;j<=4;j++){
    const z=u+j*.59954;
    if(z>=portS-.355)continue;
    bunch(j?stored:fresh,sr(z),j?.15:.175,.022,.025,j?.0086:.012,35);
   }
   const fade=1-smooth(fraction(f,.65,1));
   for(let j=0;j<160;j++){
    const z=portS-5.54+j*.0404,t=j/48;
    if(fade>.01)dot(tail,shift(SR,z,.099*fade*Math.cos(turn*t),.077*fade*Math.sin(turn*t)),.007*fade);
   }
  }
 }
 const labels=[
  ['Booster · 102.528 m','增强器 · 102.528 m',BO.at(22),'rampBR','rampBR overview clock'],
  ['QF','水平聚焦',BO.at(BO.C/28),'lattice'],['B · 18°','弯铁 · 18°',BO.at(BO.C*1.5/28),'lattice'],
  ['QD','竖直聚焦',BO.at(2*BO.C/28),'lattice'],
  ['DORIS I','五单元腔 I',BO.at(st.boRF[0]),'doris','doris rampBR'],
  ['DORIS II','五单元腔 II',BO.at(st.boRF[1]),'doris'],
  ['3 bumpers','三块凸轨磁铁',BO.at(st.bump[1]),'bump'],
  ['Fast kicker','快踢磁铁',BO.at(st.kick),'extract','bump extract'],
  ['BR septum','增强器引出切割铁',beamline.at(.58),'extract','bump extract overview'],
  ['Scraper A','刮板 A',beamline.at(st.scrapers[0]),'halo'],
  ['Scraper B','刮板 B',beamline.at(st.scrapers[1]),'scrape'],
  ['BTS','高能输运线',beamline.at(st.btsB[1]),'bts','overview current'],
  ['BR · 171', '增强器 · 171',BO.at(st.exit),'clock'],
  ['SR · 285','储存环 · 285',SR.at(st.inj),'clock'],
  ['S01 · 4 kickers','S01 · 四踢注入',SR.at(0),'kickers','overview current'],
  ['8.38°','厚切割铁 · 8.38°',beamline.at(beamline.C-2.17),'inject'],
  ['7.62°','薄切割铁 · 7.62°',beamline.at(beamline.C-.58),'inject'],
  ['Sep. blade','隔片',shift(SR,st.inj-.172,.081),'damp'],
  ['Storage ring · 170.88 m','储存环 · 170.88 m',SR.at(76.2),'current','current overview clock'],
  ['BR PCT','BR 电流互感器',BO.at(38.38),'current'],
  ['BTS ICT','BTS 积分电流互感器',beamline.at(st.ict),'current'],
  ['SR PCT','SR 电流互感器',SR.at(st.pickup-1.42),'current'],
  ['S12 · CESR-B','S12 · 超导腔',SR.at(st.rf),'rf','current overview rf'],
  ['S02 · iGp12','S02 · 逐束团信号',SR.at(st.pickup),'tune'],
  ['QFA','四极铁 QFA',SR.at(portS-2.70),'feedback'],
  ['QFB','四极铁 QFB',SR.at(portS-3.43),'feedback']
 ];
 st.btsB.forEach((m,i)=>labels.push(['B'+(i+1)+' · 18°','弯铁 '+(i+1)+' · 18°',beamline.at(m),'bts']));
 st.srK.forEach((s,i)=>labels.push(['K'+(i+1),'冲击磁铁 K'+(i+1),SR.at(s),'kickers','kickers inject']));
 for(const [s,n]of [[2.7,'QFA'],[4.76,'B1'],[6.73,'QFC'],[9.48,'B2'],[10.81,'QFB']])labels.push([n,n,SR.at(28.48+s),'gradient']);
 for(const row of labels)mark(...row);
 const srAll=['sr','fa','rf','entrance','k','screen','id','clock'],brAll=['bo','syn','out','trim'];
 const show={
  lattice:['bo'],doris:['syn'],rampBR:brAll,bump:brAll,extract:['out','trim','bts'],
  halo:['cut1','bts'],scrape:['cut2','bts'],bts:['bts','clock'],clock:[...srAll,...brAll],
  kickers:['k','sr','fa','entrance'],inject:['k','entrance'],damp:['entrance','k'],
  current:[...srAll,'bts','cut1','cut2'],gradient:['sr','fa'],rf:['rf'],tune:['screen'],feedback:['fa']
 };
 let last='';
 function update(stage,f=0,current){
  const s=current===undefined?ringState(stage,f):current;
  if(last!==stage){
   last=stage;
   const all=stage==='overview',wide=all||['rampBR','current','clock'].includes(stage);
   for(const {mesh,key,layer}of panels){
    let opacity=all||show[stage]?.includes(key)?1:s?.077:.052;
    if(stage==='capture'&&key==='bo')opacity=.43;
    if(['poles','wiggle','spectrum','accept'].includes(stage)&&['sr','fa'].includes(key))opacity=.25;
    if(stage==='extract'&&key==='bo')opacity=.49;
    if(stage==='bump'&&key==='bo')opacity=.45;
    if(stage==='kickers'&&['sr','fa'].includes(key))opacity=.5;
    if(['tune','damp'].includes(stage)&&key==='sr')opacity=.14;
    if(stage==='feedback'&&key==='sr')opacity=.33;
    mesh.visible=layer!=='cap'||wide||!s;
    if(layer==='pipe')opacity*=.21;
    if(layer==='shell')opacity*=wide?.76:.195;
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
