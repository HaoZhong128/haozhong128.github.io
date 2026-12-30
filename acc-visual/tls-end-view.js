import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './tls-time.js';
import {U5 as G,MOTT,endPort as at,endPath,endStages,dot,cross,angle,spread,analyzer,result} from './tls-end.js';
const {navy,slate,steel,silver,brass,teal,blue,orange}=colors;
const pink=0xde3d72,ice=0x09bcdb,violet=0x7142c7,gold=0xffac21,red=0xde4550,green=0x069471;
const {X,Y,Z,D,H,V,energy,spacing,hc,mirrors,vfm,sgm,vr,hr,entrance,exit,C,P,N,T,R,pass,fa,O,fb,Au,incoming,branches,counters,card}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,shell,post,channel,pulse,glass,trace}=tools(kit,root);
 const body=group('TLS · 09A2 · transport',endStages[0]),active=group('TLS · 09A2 · interaction',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('TLS · 09A2 · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,h=.25){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,h]);});}
 function pipe(a,b,i,r=.051){
  let segment;
  const n=Math.ceil((b-a)/5.64);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n),len=hi-lo,g=part('transport channel',i,(lo+hi)/2);
   segment=g;shell(g,r,len,steel,.118);
   for(const k of sides)flange(g,k*(len/2-.005),r+.009,slate,.005);
   if(len>.8){
    post(g,.45,.21,.192,-r-.028);
    if(j%2===0){
     rod(g,0,-.137,.24,.032,.16,steel);rod(g,0,-.224,.24,.059,.092,teal);
     for(let h=0;h<3;h++)rod(g,0,-.092-.02*h,.24,.041,.009,silver);
    }
   }cut(g,0,15,.24);
  }
  return segment;
 }


 function tank(name,i,s,len,r){
  const g=part(name,i,s);
  shell(g,r,len,steel,.118);post(g,.437,r*2.35,len*.688,-r-.031);
  for(const j of sides)flange(g,j*len*.5,r+.007,navy,.005);
  lids.push(box(g,0,r+.008,0,r*1.62,.016,len,slate));return g;
 }
 function aperture(name,i,s,w,h,len,r){
  const g=tank(name,i,s,len,r);
  for(const j of sides){
   box(g,j*(.018+w),0,-.011,.036,.068,.009,brass);
   box(g,0,j*(.016+h),.011,.063,.032,.009,steel);
   rod(g,j*.064,0,-.011,.007,.061,silver,'x');rod(g,0,j*.069,.011,.006,.064,silver);
   box(g,j*.101,0,-.011,.024,.032,.042,teal);box(g,0,j*.103,.011,.041,.025,.04,teal);
  }
  cut(g,i-1,i+1,.37);return g;
 }



 for(const p of [[10,12.045,0],[12.95,entrance-.198,1],[entrance+.198,15.32,2],[16.12,exit-.194,4],[exit+.194,23.88,5],[25.3,30.946,8]])pipe(...p);
 aperture('S1',2,entrance,.009,.00049,.394,.112);
 aperture('S2',5,exit,.007,.00039,.388,.116);
 cut(tank('first vertical chamber',1,12.5,.9,.142),0,2,.23);
 cut(tank('SGM turret',3,sgm.x,.8,.149),2,5,.21);
 cut(tank('refocusing pair',6,24.585,1.412,.147),5,8,.24);
 const optics=mirrors.map(({p,t,n,id},j)=>{
  const i=[1,3,6,7][j],g=bases(obj(id,i,p),t,n,cross(t,n)),l=[.586,.18,.5,.5][j];
  if(j!==1){
   box(g,0,-.014,0,l,.024,.05,navy);
   box(g,0,-.001,0,l,.002,.05,j===2?teal:ice);
  }else{
   for(const k of [-1,0,1,2]){
    box(g,0,-.008,.034*k,l,.016,.026,k===0?blue:steel);
    if(!k)for(let h=0;h<31;h++)box(g,-.085+.0056*h,-.00005,0,.0018,.0001,.024,silver);
   }
   box(g,0,-.023,.017,.212,.014,.139,slate);
  }
  for(const k of sides){
   rod(g,k*l*.344,-.038,0,.01,.027,brass);
   box(g,k*l*.344,-.057,0,.038,.011,.062,teal);
  }box(g,0,-.072,0,l+.026,.019,.073,slate);
  cut(g,i-1,i+2,.57);return g;
 });
 const vessel=part('UHV chamber',8,C-.074);
 shell(vessel,.165,.312,silver,.114);
 for(const j of sides)flange(vessel,.156*j,.171,slate,.008);
 post(vessel,.307,.369,.303,-.199);cut(vessel,8,37,.26);
 const holder=bases(obj('Fe / W(110)',9,P),T,mul(H,-1),N);
 box(holder,0,0,-.007,.045,.036,.008,brass);
 box(holder,0,0,-.002,.023,.017,.002,steel);
 box(holder,0,0,-.0005,.017,.014,.001,slate,glass(.51));
 rod(holder,0,0,-.051,.014,.086,navy,'z');
 for(const j of sides)rod(holder,j*.017,0,-.011,.003,.008,steel,'z');
 cut(holder,8,37,.39);
 const coil=obj('pulse magnetization',10,P,H);
 for(const j of sides){
  for(let k=0;k<5;k++)flange(coil,j*(.063+k*.0039),.067,brass,.0026);
  box(coil,0,-.072,j*.065,.037,.012,.039,slate);
 }
 cut(coil,8,37,.41);
 const cone=obj('retarding entrance optics',14,mix(P,fa,.589),N);
 shell(cone,.043,.226,steel,.169);
 for(const k of sides)flange(cone,k*.111,.047,slate,.0049);
 for(let j=0;j<6;j++){
  const z=j*.033-.083;
  const h=shell(cone,.012+j*.003,.018,j%2?teal:brass,.53);h.position.z=z;
  flange(cone,z,.012+j*.003,navy,.0018);
 }
 cut(cone,12,37,.38);
 const hemi=bases(obj('HA150',15,O),T,N,H);
 // Local x = sample tangent, y = outward normal, z = measured spin component.
 for(const [r,color] of [[.122,steel],[.178,teal],[.197,navy]]){
  const geo=new TH.SphereGeometry(r,43,24,0,Math.PI*2,0,Math.PI/2);
  const m=new TH.Mesh(geo,new TH.MeshStandardMaterial({color,roughness:.38,metalness:.47,side:TH.DoubleSide,...glass(r>.19?.08:.26)}));
  hemi.add(m);
  const ring=flange(hemi,0,r,color,.004);ring.rotation.x=Math.PI/2;
 }
 box(hemi,0,-.009,0,.213,.019,.19,slate);
 for(const k of sides)box(hemi,0,-.009,k*.14,.35,.019,.071,navy);
 cut(hemi,13,37,.37);
 const array=bases(obj('eight exit multipliers',17,fb),T,H,incoming);
 for(const k of sides)for(let j=0;j<4;j++){
  const x=k*(.0038+j*.00365);
  box(array,x,0,.0041,.0027,.011,.009,j%2?brass:teal);
  box(array,x,0,.014,.0028,.013,.009,navy);
 }
 for(const j of sides)box(array,0,j*.008,.001,.035,.004,.0018,slate);
 cut(array,15,37,.57);
 const relay=obj('central transfer tube',19,mix(fb,Au,.467),incoming);
 shell(relay,.019,.256,steel,.156);
 for(let j=0;j<8;j++)flange(relay,-.12+j*.0338,.018, j%2?teal:slate,.0026);
 const goldFilm=obj('Au scattering film',20,Au,incoming);
 rod(goldFilm,0,0,.00022,.008,.00044,gold,'z');flange(goldFilm,.0012,.0093,brass,.0019);
 rod(goldFilm,0,0,.015,.012,.024,navy,'z');
 for(const g of [relay,goldFilm])cut(g,16,37,.369);
 const cage=obj('retarding cage',21,Au);
 const frame=new TH.Mesh(new TH.SphereGeometry(.065,28,18),new TH.MeshStandardMaterial({color:steel,side:TH.DoubleSide,...glass(.091)}));
 cage.add(frame);
 const sensors=branches.map((d,j)=>{
  const p=move(Au,d,.071),g=obj('retarding arm '+(j+1),j<2?21:22,p,d);
  const funnel=new TH.Mesh(new TH.CylinderGeometry(.014,.029,.063,28,1,true).rotateX(Math.PI/2),new TH.MeshStandardMaterial({color:j<2?teal:slate,side:TH.DoubleSide,...glass(.26)}));
  g.add(funnel);
  for(let k=0;k<4;k++)flange(g,-.029+.02*k,.027-.0044*k,j%2?brass:slate,.0024);
  rod(g,0,0,.059,.0125,.008,j<2?blue:steel,'z');
  rod(g,0,0,.081,.018,.038,navy,'z');
  flange(g,.062,.021,teal,.003);
  cut(g,16,37,.36);return g;
 });
 const surface=obj('asymmetry channels',28,move(card,Z,-.004));
 box(surface,0,0,-.016,.314,.177,.03,navy);box(surface,0,0,0,.303,.165,.002,0xe5f1f7);
 box(surface,0,-.173,-.015,.025,.172,.035,steel);
 box(surface,0,-.268,-.016,.186,.016,.091,teal);
 cut(surface,20,28,.32);
 const plot=obj('spin readout',28,card,null,active);
 trace(plot,[[-.138,-.059,0],[.138,-.059,0]],slate,.65);
 for(const k of sides)trace(plot,[[k*.054,-.073,0],[k*.054,.073,0]],steel,.35);
 const ray=dots(198,ice),spark=dots(174,gold,.97,14),reference=dots(187,teal);
 const left=dots(237,blue),right=dots(237,pink),low=dots(176,violet),high=dots(176,orange),out=dots(177,teal),inE=dots(210,blue);
 const cloud=dots(481,violet,.65),spin=dots(124,red),spin2=dots(124,ice),sum=dots(215,slate);
 const span=(a,b,n,f)=>series(n,(_,j)=>mix(a,b,frac(j/n+f)));
 function opticsView(s){
  const {i,f,distance:d}=s,a=Math.max(4,s.s-d),b=Math.min(C,s.s+d);
  const r=clamp(.0037*d,.00021,.016);
  pulse(ray,series(169,(_,j)=>at(lerp(a,b,frac(j/169+.55*f)))),r*.74);
  if(i===3||i===4||i===5){
   const lines=[248,282,s.E];
   for(const [j,m] of [left,right,spark].entries()){
    const x=spread(lines[j]);pulse(m,span(sgm.p,x,138,f),clamp(r*.396,.00041,.0028));
   }
  }
 }
 function emitter(s){
  const {i,f,distance:d,mag}=s;
  const r=clamp(.0031*d,.000086,.0014);
  if(i!==10&&i!==26)pulse(ray,span(move(P,D,-.179),P,109,f),r*.85);
  if(i===10||i===26){
   for(let j=0;j<2;j++){
    const a=move(P,T,(j?1:-1)*.008);
    const pts=series(46,t=>move(a,H,.013*mag*(t-.5)));
    pulse(j?spin2:spin,pts,r*.622);
   }
   pulse(spark,[move(P,H,.018*mag)],r*2.4);
   const field=ease(f,.035,.27)*(1-ease(f,.64,.9));
   if(field>0)pulse(reference,series(90,(u,j)=>move(move(P,T,(j%3-1)*.004),H,field*.039*(frac(j/90+f*(i===10?1:-1))-.5))),r*.44);
  }
  if(i===12||i===13){
   pulse(cloud,series(97,(u,j)=>move(move(P,N,.00098*Math.sin(j*.724+f*TAU)),T,.00096*Math.cos(j*2.52))),.00005);
   pulse(spark,[P],.000419);
  }
  if(i>=11&&i<=15)pulse(inE,span(P,fa,158,f),r);
 }
 function energyView(s){
  const {i,f}=s;
  for(const [m,delta] of [[out,0],[low,-.52],[high,.52]]){
   const q=series(169,(_,j)=>analyzer(frac(j/169+f*.82),delta));
   pulse(m,q,clamp(.004*s.distance,.00046,.00227));
  }
  if(i>=17){
   pulse(spark,[analyzer(1,-.52),analyzer(1,.52)],.0011);
   pulse(inE,span(fb,Au,202,f),clamp(s.distance*.004,.00029,.0018));
  }
 }
 function scattering(s){
  const {i,f,mag,m}=s;
  pulse(inE,span(fb,Au,167,f),.00091);
  pulse(spark,[Au],.0031);
  if(i===23){
   // Blue and pink are two independent test electrons in the same arm.
   // Displace their tracks slightly for visibility, but start both at Au.
   const points=[];
   for(const [k,q] of s.filter.entries()){
    const path=u=>move(mix(Au,counters[0],u),H,(k?1:-1)*.004*u);
    const head=path(q.r);
    const trail=q.returning?Math.min(q.initial/q.barrier,q.r+.065):Math.max(0,q.r-.065);
    pulse(k?right:left,series(73,t=>path(lerp(q.r,trail,t))),.000835);
    pulse(k?spin2:out,series(48,t=>path(q.r*t)),.00035);
    points.push(head);
   }
   pulse(spark,points,.00238);
   return;
  }
  const ids=[left,right,low,high];
  for(let j=0;j<4;j++){
   if(j>=2&&i<22)continue;
   const raw=(i===24||i===25||i===27)&&j<2;
   const n=raw?(j===0?s.counts.Nl:s.counts.Nr):Math.round(95*(1+(j===0?1:j===1?-1:0)*mag*m.asym));
   const q=span(Au,counters[j],n,f);
   const c=branches[j],u=unit(cross(c,incoming));
   const fan=series(29,(_,k)=>move(mix(Au,counters[j],frac(f+k/29)),u,.008*Math.sin(k*7.63)));
   pulse(ids[j],raw?q:q.concat(fan),.00116);
  }
  if(i===22||i===25){
   pulse(reference,seq(-.085,.085,76,x=>move(Au,H,x)),.00145);
   pulse(spin,[move(Au,H,.078*mag)],.0052);
  }

 }
 function read(s){
  const {i,t,data,m}=s;
  const pos=(x,y)=>add(card,[x,y,.0034]);
  if(i<30){
   const arr=[m.Lp,m.Rp,m.Lm,m.Rm],max=Math.max(...arr);
   const pts=arr.map((n,j)=>seq(0,1,42,u=>pos((j-1.5)*.061,-.057+.115*n/max*u)));
   pulse(left,pts[0].concat(pts[2]),.00222);pulse(right,pts[1].concat(pts[3]),.00222);
   if(i===29)pulse(spark,seq(-.12,.12,109,x=>pos(x,m.p*.061)),.0013);
   return;
  }
  const curve=key=>data.rows.slice(0,i===30?s.j+1:201).map((q,j)=>pos((j-100)*.00134,-.059+q[key]*.085));
  if(i<33)pulse(sum,curve('I'),.00115);
  if(i>=32)pulse(left,curve('plus'),.00138);
  if(i>=33)pulse(right,curve('minus'),.00138);
  if(i<36)pulse(spark,seq(-.064,.075,57,y=>pos((s.j-100)*.00134,y)),.0009);
 }

 const labels=[
 ['U50','U50',at(8)],['VFM','垂直聚焦镜',vfm.p],['Entrance slit','入射狭缝',at(entrance)],
 ['400 lines/mm','400 线/mm',sgm.p],['Dispersion','色散',at(18)],['Exit slit','出射狭缝',at(exit)],
 ['VRFM','垂直再聚焦',vr.p],['HRFM','水平再聚焦',hr.p],['09A2','09A2',P],
 ['Fe / W(110)','铁膜 / 钨(110)',P],['Magnetization','磁化方向',P],['265 eV','265 eV',P],
 ['Fe 3s','Fe 3s',P],['Normal emission','法向出射',P],['Retarding lens','减速透镜',fa],
 ['HA150','半球分析器',analyzer(.41)],['Energy spread','能量色散',fb],['Exit array','出口阵列',fb],['Central port','中央通道',fb],
 ['Transfer lens','传输透镜',mix(fb,Au,.53)],['Au foil','金靶',Au],['120°','120°',Au],
 ['Spin axis','自旋分量',Au],['Energy filter','能损筛选',counters[0]],['Counters','计数器',Au],['Raw asymmetry','原始不对称度',Au],
 ['Reverse M','反转磁化',P],['Second exposure','第二次曝光',Au],['Cross ratio','交叉比',card],
 ['Sherman factor','谢尔曼函数',card],['Energy scan','能量扫描',card],['Intensity','总强度',card],
 ['Majority','多数自旋',card],['Minority','少数自旋',card],['Main pair','主峰双分量',card],['Satellite','卫星峰',card],
 ['Check the sum','总强度检验',card],['TLS · 09A2','TLS · 09A2',P]
 ];
 labels.forEach(([e,z,p],j)=>mark(e,z,p,endStages[j],endStages[j]));
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c] of cuts){
   const open=i>=a&&i<=b;m.material.transparent=open;m.material.opacity=open?c:1;m.material.depthWrite=!open;
  }
  plot.visible=i>=28;
  if(!s)return;
  if(i<=8)opticsView(s);
  if(i>=9&&i<=15||i===26)emitter(s);
  if(i>=15&&i<=19)energyView(s);
  if(i>=19&&i<=25||i===27||i===28)scattering(s);
  if(i>=28)read(s);
 }
 update('',0,null);
 return {body,active,update,streams,left,right,ray,optics,hemi,array,plot,sensors,coil,goldFilm};
}
