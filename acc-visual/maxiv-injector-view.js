import {tools,colors,series,frac,sides} from './facility-hardware.js';
import {R1,R3,ringFor,gun,linac,photo,bc1,bc2,rf,transferOptics} from './maxiv-orbit.js';
import {injectorStages,injectorState,local,chop,select,train,filterAt,achromat} from './maxiv-injector.js';
import {add,sub,mul,mix,lerp,clamp,unit,ease,TAU} from './maxiv-time.js';
const {navy,steel,slate,teal,blue,brass,silver}=colors;
const copper=0xd37232,bright=0xf5ad56,sea=0x36a1b8,red=0xbd3c39,plum=0x7849bf,ink=0x0058c8,gold=0xf28a13;
const seq=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
const mean=(x,y)=>.5*(x+y);
export function buildInjector(kit,root,mark=()=>{},r){
 const R=ringFor(r),path=R.path,ids=injectorStages(R);
 const {T,group,box,rod,flange,glass,shell,post,trace,channel,pulse}=tools(kit,root);
 const on=(p,s,name,id)=>group(name,id,p.at(s),p.dir(s));
 const at=(s,name,id)=>on(linac,s,name,'mx-'+id);
 const my='tr'+R.n+'-',tag=(name,id,xyz)=>mark(name[0],name[1],xyz,id,id);
 const covers=[],cavities=[],power=[],compressors=[],ramps=[],rails=[];
 const cube=new T.BoxGeometry(),arc=new T.TorusGeometry(1,.112,5,20,Math.PI);
 const paint=new T.MeshStandardMaterial({color:0xffffff,metalness:.39,roughness:.42});
 const tmp=new T.Object3D(),color=new T.Color();
 function set(g,items,geometry=cube){
  const q=new T.InstancedMesh(geometry,paint,items.length);
  items.forEach(([x,y,z,w,h,d,c,a=0],i)=>{
   tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,0,a);tmp.updateMatrix();
   q.setMatrixAt(i,tmp.matrix);q.setColorAt(i,color.setHex(c));
  });g.add(q);return q;
 }
 function hide(m,p,s,span){
  covers.push({m,target:p.at(s),span});return m;
 }
 function tube(p,a,b,r=.028,id=null){
  const g=on(p,(a+b)/2,'Beam tube',id);shell(g,r,b-a,steel,.145);
  for(const k of sides)flange(g,k*(b-a)*.5,r*1.1,steel,Math.min(.004,r*.13));
  return g;
 }
 function support(p,s,id,rad=.055){
  const g=on(p,s,'BPM',id);flange(g,0,rad,slate,.008);
  for(const j of sides)rod(g,rad*j,0,0,.011,.021,teal,'x');
  post(g,.3,.151,.132,-rad-.03);return g;
 }
 function quad(p,s,L,id,name='Q',code=teal,r=.063,poles=4){
  const g=on(p,s,name,id);
  const far=[],near=[];
  for(let j=0;j<poles;j++){
   const a=TAU*(j+.5)/poles,x=Math.cos(a),y=Math.sin(a);
   const blocks=y>0?near:far;
   for(const [radius,h,w,d,c]of [[1.42,.6,1.9,.88,code],[.93,.53,.91,1,copper],[.59,.38,.49,.79,navy]]){
    blocks.push([x*r*radius,y*r*radius,0,h*r,w*r*4/poles,L*d,c,a]);
   }
  }
  set(g,far);hide(set(g,near),p,s,L/2);post(g,.26,3.34*r,L*.84,-r*2.07-.015);return g;
 }
 function bend(p,m,id,up=false){
  const {s,L,a,b,name}=m,g=on(p,s,name,id);
  const subs=Math.max(6,Math.ceil(Math.abs(m.angle)*17));
  const short=L<.2,r=short?.046:.094;
  for(let j=0;j<subs;j++){
   const u=lerp(a,b,(j+.5)/subs),p0=p.at(u),d=p.dir(u);
   const abs=group(name+' · gap',id,p0,d);
   g.attach(abs);
   const w=L/subs*1.009;
   const parent=up?group('Vertical poles',id,[0,0,0],null,abs):abs;
   if(up)parent.rotation.z=Math.PI/2;
   const blocks=[];
   for(const k of sides){
    blocks.push([0,k*.88*r,0,r*1.88,r*.74,w,k>0?red:blue]);
    blocks.push([0,k*.46*r,0,r*.92,r*.29,w*.98,navy]);
    for(const f of sides)blocks.push([f*.63*r,k*.55*r,0,r*.27,r*.41,w*.947,bright]);
   }
   set(parent,blocks);
  }
  if(name==='DIC'||name==='DIE'){
   const brace=group('Outboard support',id,[-.247,0,0],null,g);
   post(brace,.237,2.56*r,L*.79,-r*1.54-.017);
   box(g,-.157,-.111,0,.186,.04,.224,slate);
  }else post(g,.237,2.56*r,L*.79,-r*1.54-.017);
  return g;
 }
 // Thermionic gun and dormant UV gun occupy different axes.
 const cath=at(0,'BaO','heat');
 rod(cath,0,0,-.0039,.018,.0077,brass,'z');
 for(const sign of sides)rod(cath,.011*sign,0,-.033,.0028,.055,red,'z');
 for(let j=0;j<6;j++)flange(cath,-.015-j*.005,.013,copper,.00145);
 for(const [s,L,r]of [[.016,.031,.039],[.059,.053,.046]]){
  const q=at(s,'RF gun cell','capture');shell(q,r,L,copper,.23);
  for(const k of sides)flange(q,L*.44*k,k>0?.013:r,copper,.0037);
  box(q,0,-r-.007,0,r*.63,.029,L*.65,brass);
 }
 const cold=on(photo,.115,'UV photocathode · SPF',null);
 shell(cold,.068,.228,brass,.6);
 for(let j=0;j<7;j++)flange(cold,-.1+.03*j,.06,copper,.01);
 for(const k of sides)box(cold,.086*k,0,0,.055,.071,.142,slate);
 post(cold,.24,.21,.172,-.1);tube(photo,.24,photo.C-.12,.024);
 const pair=on(photo,.362,'SOLA',null);
 for(let j=0;j<10;j++)flange(pair,.015*j-.07,.066,j%3?steel:copper,.012);
 for(const s of [1.04,1.9])support(photo,s,null);
 for(const s of [.216,.394]){
  const g=at(s,'SOLT','solenoid');
  shell(g,.061,.114,slate,.17);
  const rings=series(12,u=>[0,0,(u-.5)*.113,.047,.047,.049,copper]);
  set(g,rings,arc);hide(set(g,rings.map(v=>v.concat(Math.PI)),arc),linac,s,.061);
  for(const k of sides)flange(g,k*.061,.052,blue,.009);
  post(g,.17,.125,.105,-.09);
 }
 tube(linac,.087,gun.filter-.015,.013,'mx-gate');
 for(const [j,s]of [gun.chopper,.912].entries()){
  const g=at(s,'Stripline '+(j+1),j?'gate':'harmonics');
  for(const k of sides){
   box(g,0,k*.016,0,.036,.004,.178,k>0?brass:sea);
   for(const z of [-.065,.065])rod(g,0,k*.034,z,.005,.034,navy);
   box(g,0,k*.057,0,.063,.012,.135,slate);
  }
  for(const k of sides)flange(g,k*.101,.043,steel,.005);
  shell(g,.044,.19,silver,.15);post(g,.24,.145,.131,-.089);
 }
 const jaw=at(gun.aperture,'2 mm opening','aperture');
 for(const k of sides){
  box(jaw,0,.014*k,0,.05,.026,.0078,teal);rod(jaw,0,k*.043,0,.007,.032,steel);
  box(jaw,0,.061*k,0,.054,.018,.05,slate);
 }
 for(const s of [1.236,1.304,1.39,1.468])quad(linac,s,.025,'mx-analyze','QST',slate,.026);
 for(const d of linac.bends.slice(0,2))bend(linac,d,'mx-'+(d.s<gun.slit?'analyze':'join'));
 const slit=at(gun.slit,'Momentum slit','analyze');
 for(const k of sides){box(slit,k*.018,0,0,.03,.053,.011,brass);rod(slit,k*.055,0,0,.008,.042,steel,'x');}
 tube(linac,gun.filter+.154,gun.join-.154,.016,'mx-analyze');
 quad(linac,2.06,.04,'mx-join','QT',blue,.036);
 tube(linac,gun.join,rf[0].a,.019,'mx-match');
 for(const s of [2.65,2.9,3.2,3.44])quad(linac,s,.07,'mx-match','QE',teal,.048);
 // Instanced open copper ribs expose the travelling field from above.
 // Power racks are spaced with each RF unit. Their gallery is schematic.
 function station(m,id){
  const g=on(linac,m.a+.32,'RF · '+m.unit,id);
  box(g,.301,.147,0,.175,.35,.327,navy);
  box(g,.296,.33,0,.21,.04,.358,steel);
  rod(g,.31,.468,.113,.051,.244,teal);
  for(let j=0;j<6;j++)rod(g,.31,.394+j*.031,.113,.059,.009,copper);
  for(const z of [-.114,-.013]){
   rod(g,.194,.48,z,.047,.198,brass);
   for(const k of sides)rod(g,.194,.48+k*.095,z,.051,.01,steel);
  }
  box(g,.248,.596,0,.195,.032,.244,navy);box(g,.082,.479,0,.121,.041,.071,steel);
  box(g,.037,.269,0,.041,.407,.071,slate);
  box(g,.012,.089,0,.071,.05,.09,steel);
  return g;
 }
 for(const [i,m]of rf.entries()){
  const id=!i?'mx-wave':i<=2?'mx-pair':i<=10?'mx-i05':i<=18?'mx-i09':i<=21?'mx-under':i<=32?'mx-i16':'mx-i19';
  const link=ids.includes(id)?id:null;
  if(!i||i%2)power.push(station(m,link));
  const g=on(linac,m.s,m.name,link);cavities.push(g);g.userData.device=m;
  const rings=series(150,(u,j)=>[0,0,(u-.5)*4.964,.047,.047,.074,j%6?copper:bright]);
  set(g,rings.map(v=>v.concat(Math.PI)),arc);hide(set(g,rings,arc),linac,m.s,2.51);
  shell(g,.052,4.97,brass,.108);
  for(const k of sides){
   flange(g,k*2.476,.058,steel,.009);
   rod(g,k*.056,-.038,0,.006,4.91,steel,'z');
   for(const h of [-1,1])box(g,k*.044,-.082,h*1.65,.027,.079,.144,steel);
  }
  post(g,.24,.23,.148,-.128);
  box(g,0,-.126,0,.19,.034,4.83,slate);
  if(i%2)tube(linac,m.b,m.b+.32,.027,link);
 }
 const spans=[[rf[0].b,rf[1].a],[rf[2].b,bc1.a],[bc1.b,rf[3].a],[R1.takeoff+1.027,rf[19].a],[R3.takeoff+1.027,bc2.a]];
 for(let i=4;i<38;i+=2)if(i!==18)spans.push([rf[i].b,rf[i+1].a]);
 for(const [a,b]of spans){
  tube(linac,a,b);support(linac,a+.19,null);
  if(b-a>1.48)support(linac,b-.183,null);
 }
 for(const [a,b,id]of [[rf[2].b,bc1.a,'mx-ms1'],[bc1.b,rf[3].a,'mx-train'],[R3.takeoff+1.027,bc2.a,null]]){
  for(const t of [.11,.26,.68,.8,.93])quad(linac,lerp(a,b,t),.2,id,'Matching quadrupole',teal);
  const scope=on(linac,lerp(a,b,.5),'Profile monitor',id);
  shell(scope,.077,.18,steel,.21);rod(scope,0,.149,0,.042,.124,slate);
  box(scope,0,.211,0,.119,.058,.088,blue);box(scope,0,.053,0,.032,.033,.004,bright);
 }
 for(const c of [bc1,bc2]){
  const id=c===bc1?'mx-dispersion':null;
  for(const m of c.bends)compressors.push(bend(linac,m,id));
  for(const m of c.quads)quad(linac,m.s,m.L,id,m.name,teal);
  for(const m of c.sexts)quad(linac,m.s,m.L,id,m.name,plum,.069,6);
  for(let j=1;j<8;j++)tube(linac,c.bends[j-1].b,c.bends[j].a,.023,id);
 }
 // BC2 and SP2 are an unoccupied downstream reference. A ring train
 // leaves earlier and never appears in the short-pulse magnets.
 for(let j=0;j<8;j++){
  const a=lerp(bc2.b,linac.C,j/8),b=lerp(bc2.b,linac.C,(j+1)/8);
  tube(linac,a,b,.037);
  if(j<4)quad(linac,a+.85,.2,null,'SP2',slate);
  if(j===4||j===5){
   const u=on(linac,mean(a,b),'SPF',null);
   for(const k of sides)set(u,series(80,(t,n)=>[0,k*.059,(t-.5)*4.94,.108,.051,.059,n%2?blue:red]));
  }
 }
 const stop=on(linac,linac.C+.47,'SP2 dump',null);
 rod(stop,0,0,0,.205,.926,slate,'z');
 for(const k of sides)flange(stop,k*.406,.21,navy,.012);
 function ramp(X){
  const {transfer:T,branch,blade,ip,offset}=X;
  const [a,b,c,d]=T.bends;
  const tag=k=>X===R?my+k:X===R1?'mx-bypass':null;
  const kicks=[],quads=[],bends=[];
  const last=rf[X===R1?18:38],trip=X===R1?'mx-triplet':R===R3?'mx-match3':null;
  tube(linac,last.b,branch,.033,trip);
  for(const t of [.18,.42,.66])quad(linac,lerp(last.b,branch,t),.2,trip,'Triplet',teal);
  support(linac,branch-.4,trip);
  for(const [j,m]of X.kicks.entries()){
   const q=on(linac,m.s,'DIH'+(j+1),tag(j?'parallel':'steer'));
   const z=j?offset+.024:0;
   for(const k of sides){
    const block=group('DIH · pulsed iron',tag('steer'),[0,0,0],null,q);
    if(k>0)hide(block,linac,m.s,.2);
    box(block,-z*.5,k*.07,0,.184,.068,.399,blue);
    box(block,-z*.5,k*.035,0,.129,.022,.387,navy);
    for(const h of sides)box(block,-z*.5+h*.067,k*.037,0,.022,.042,.38,copper);
   }
   post(q,.32,.231,.22,-.132);kicks.push(q);
  }
  tube(linac,branch,X.takeoff,.064,tag('parallel'));
  // Charge can take a field-free horizontal passage while the adjacent
  // iron provides the permanent vertical bend. At the top the field-free
  // trajectory is the stored orbit, not the underground straight line.
  for(const [m,top]of [[a,false],[d,true]]){
   const id=tag(top?'blade':'channel');
   const z=top?0:-.024;
   const origin=top?X.world([ip,0,0]):[T.at(0)[0],-5.6,z];
   const g=group(m.name,id,origin,[1,0,0]);
   const x=top?Math.sin(Math.abs(m.angle))*m.L/Math.abs(m.angle):Math.sin(m.angle)*m.L/m.angle;
   const centre=x*(top?-.5:.5),gap=top?blade:offset-z-.009;
   const h=top?.015:.027;
   const boundary=top?.0025:.004;
   const waist=box(g,-gap-boundary*.5,0,centre,boundary,.082,x,brass);
   waist.name=m.name+' · partition';
   const face=group('SM · shield',id,[0,0,0],null,g);
   hide(face,T,m.s,x/2);
   box(face,0,h+.012,centre,2*gap,.024,x,slate);
   box(g,0,-h-.012,centre,2*gap,.024,x,slate);
   box(g,gap+.009,0,centre,.018,h*2,x,navy);
   for(const sign of sides){
    const y=sign*h;
    box(sign>0?face:g,0,y,centre,gap*1.98,.002,x,sea);
   }
   for(const k of sides){
    const slab=group('SM · yoke',id,[0,0,0],null,g);
    box(slab,-.036,k*.149,centre,.215,.046,x*.997,blue);
    if(k>0)hide(slab,T,m.s,x/2);
    for(const sign of sides)box(slab,-.036+sign*.088,k*.109,centre,.022,.063,x*.923,brass);
   }
   post(g,.273,.221,.49,-.192);
   for(let j=0;j<14;j++){
    const v=on(T,lerp(m.a,m.b,(j+.5)/14),'SM · bent channel',id);
    const back=group('SM · inner pole',id,[0,0,0],null,v);
    hide(back,T,m.s,x/2);
    for(const k of sides){
     const parent=k<0?back:v;
     box(parent,k<0?-.023:-.0004,0,0,k<0?.029:.00075,.045,m.L/14,steel);
     if(k<0)box(parent,-.034,0,0,.012,.06,.069,copper);
    }
   }
   bends.push(g);
  }
  bends.push(bend(T,b,tag('tilt'),true),bend(T,c,tag('return'),true));
  for(const [u,v]of [[a.b,b.a],[b.b,c.a],[c.b,d.a]])tube(T,u,v,.027,tag('mirror'));
  for(const m of T.quads){
   quads.push(quad(T,m.s,m.L,tag(m.s<T.C/2?'focus':'mirror'),m.name,m.family===2?blue:teal,.075));
   support(T,m.s+.28,tag('focus'),.049);
  }
  for(const j of [2,4,6,8]){
   const p=on(T,b.b+T.middle*j/10,'Alignment fiducial',tag('mirror'));
   flange(p,0,.037,steel,.004);
  }
  // A cutaway bridge at floor level provides a height reference.
  const h=group('Ring level',tag('close'),X.world([ip-1.5,-1.29,.39]));
  for(const j of [-1,1])box(h,-.26,0,j*.96,3.14,.074,.64,silver,glass(.38));
  rails.push(h);
  ramps.push({R:X,bends,quads,kicks});
 }
 ramp(R1);ramp(R3);
 const active=group('MAX IV · selected bunches',null),channels=[];
 function make(c,n,a=1,order=12){const g=channel(active,c,n,a,order);channels.push(g);return g;}
 const beam=make(ink,512,.99,19),tails=make(ink,432,.86,13),spark=make(0xffbf4d,184,.94,17),
  lost=make(red,433,.9,13),field=make(plum,646,.76,14),pick=make(teal,336,.92,16),
  plus=make(gold,560,.9,14),minus=make(0x11988c,560,.91,14),stored=make(0x06479d,318,.94,15);
 const traceFor=(p,a,b,n,c)=>trace(active,seq(a,b,n,u=>p.at(u)),c,.49);
 const full=traceFor(path,0,path.C,2400,ink);
 const guide=traceFor(linac,R.branch-1,R.takeoff+3.5,210,slate);
 const storedAxis=trace(active,[R.world([R.ip-1.23,0,0]),R.world([R.ip+.32,0,0])],0x06479d,.53);
 const selected=R1.transfer,alt=traceFor(selected,-2.87,1.32,117,slate);
 for(const id of ids){
  const s=injectorState(id,.57,R),P=s.point,key=s.key;
  const pair={
   heat:['BaO · hot cathode','BaO · 热阴极'],capture:['1½ RF cells','1.5 腔射频枪'],solenoid:['SOLT','SOLT 螺线管'],harmonics:['100 + 300 + 700 MHz','100 + 300 + 700 MHz'],
   gate:['Bipolar gate','双极性选通'],aperture:['2 mm','2 mm 孔阑'],analyze:['DIPT · filter','DIPT · 能量选择'],join:['SPF · idle','SPF · 本次关闭'],
   match:['QE · match','QE · 匹配'],sled:['SLED','SLED 储能腔'],wave:['2.998 GHz','约 3 GHz'],tube:['I-00','I-00'],pair:['I-01','I-01'],
   ms1:['MS1','MS1 匹配段'],dispersion:['BC1 · DIA','BC1 · 梯度弯铁'],achromat:['SXL','SXL 六极铁'],translate:['BC1 · II','BC1 · 第二段'],
   train:['MS2','MS2 匹配段'],i05:['I-02 → I-05','I-02 → I-05'],i09:['I-06 → I-09','I-06 → I-09'],triplet:['1.5 GeV','1.5 GeV'],
   bypass:['DIH · off','DIH · 关闭'],straight:['SM1A','SM1A'],under:['Below R1','小环下方'],i16:['I-12 → I-16','I-12 → I-16'],i19:['I-17 → I-19','I-17 → I-19'],match3:['3 GeV','3 GeV'],
   steer:['DIH · 1','DIH · 第一弯'],parallel:['DIH · 2','DIH · 第二弯'],channel:['SM'+R.n+'A','SM'+R.n+'A'],
   rise:['TR'+R.n,'TR'+R.n],tilt:[R.n===1?'27°':'21.5°',R.n===1?'27°':'21.5°'],focus:['QF1 · QF2','QF1 · QF2'],mirror:['QF3 · QF4','QF3 · QF4'],close:['QF5 · QF6','QF5 · QF6'],
   return:['DID','DID 竖弯'],blade:['SM'+R.n+'B','SM'+R.n+'B'],beside:['2.5 mm blade','2.5 mm 隔板']
  }[key];
  tag(pair,id,P);
 }
 function bunches(st){
  const {s,t,key,distance:D}=st,p=[],tail=[];
  const tint=st.stage.startsWith('tr')?0xdb5916:ink;
  for(const m of [beam,tails,full])m.material.color.setHex(tint);
  const gunMode=s<gun.exit,focus=clamp(D*.0049,.00032,.115);
  const width=key==='aperture'?.00046:Math.min(focus,.051);
  const sigma=gunMode?.0028:clamp(D*.0054,.00059,.046);
  function bunch(center,factor,j,pts,count){
   for(let k=0;k<count;k++){
    const z=k*2.39996,d=.92*Math.sqrt(frac(k*.27183)),a=(frac(.75487767*k)-.5)*factor;
    const u=Math.min(path.C,Math.max(0,center+a)),w=sigma*d;
    pts.push(local(path,u,w*Math.sin(z),w*Math.cos(z)));
   }
  }
  const extra=key==='heat'?.002*t:0;
  bunch(s+extra,Math.min(.19,D*.046),0,p,63);
  for(const v of st.packets.slice(1))if(v>gun.join&&s-v<D*.824)bunch(v,Math.min(.17,D*.059),v,tail,26);
  pulse(beam,p,width);pulse(tails,tail,width*.78);
 }
 function source(st){
  const {key,s,t,f}=st;
  if(key==='heat'||key==='capture'){
   const hot=[],captured=[];
   for(let j=0;j<108;j++){
    const a=2.3999*j,r=.014*Math.sqrt(j/108),y=r*Math.cos(a),z=r*Math.sin(a);
    if(j/108<=st.emitted)hot.push(local(linac,.0002,y,z));
    if(key==='capture')captured.push(local(linac,gun.exit*j/108,.018*Math.sin(3*Math.PI*j/108-TAU*t),0));
   }
   pulse(spark,hot,.00102);pulse(field,captured,.00075);
  }
  if(key==='solenoid'){
   const p=[];for(let k=0;k<4;k++)for(let j=0;j<68;j++){
    const u=j/67,a=TAU*(u*1.25+k/4+t),v=.0123-.0088*u;
    p.push(local(linac,lerp(.095,.42,u),v*Math.sin(a),v*Math.cos(a)));
   }
   pulse(minus,p,.00075);
  }
  if(['harmonics','gate','aperture'].includes(key)){
   const dump=[],through=[],waves=[];
   for(let j=-15;j<15;j++){
    const scale=key==='aperture'?1:.55,progress=frac((j+15)/30+t*.926),b=Math.round(st.gate);
    const point=key==='aperture'?lerp(1.064,1.20,progress):lerp(.487,1.17,progress);
    const pass=select((key==='gate'?b:0)*30+j),bias=key==='gate'&&(b<0||b>9)?.012:0;
    const y=(.001*chop(j)+bias)*ease(point,.581,gun.aperture);
    if(!pass&&point>=gun.aperture)continue;
    for(let k=0;k<5;k++)(pass?through:dump).push(local(linac,point-k*.0004*scale,y,0));
   }
   if(key!=='aperture'){
    const mid=key==='harmonics'?gun.chopper:.912;
    for(let j=0;j<125;j++){
     const x=j/124;
     waves.push(local(linac,mid+.18*(x-.5),key==='harmonics'?(chop(30*(x+t))-.005)*.001:.012*(ease(st.gate,-1,0)-ease(st.gate,9,10)),.004));
    }
   }
   pulse(field,waves,.00081);pulse(lost,dump,key==='aperture'?.00047:.00098);pulse(pick,through,.00049);
  }
  if(key==='analyze'||key==='join'){
   const p=seq(gun.filter,Math.min(gun.slit-.009,Math.max(gun.filter,s)),76,v=>local(linac,v,0,filterAt(v,-.10)));
   if(s>gun.filter)pulse(lost,p,.00134);
  }
 }
 function rfField(st){
  const {key,t,s,rf:m,fill,reverse,distance:D}=st;
  if(key==='sled'){
   const stored=[],powerOut=[];
   for(const v of [-.114,-.013]){
    for(let j=0;j<103;j++){
     const a=TAU*j/25-TAU*t*3;
     if(j/103<=fill*(1-.92*reverse))stored.push(local(linac,rf[0].a+.32+v+.04*Math.sin(a),.386+.18*j/103,-.194+.04*Math.cos(a)));
    }
   }
   for(let j=0;j<97;j++){
    const a=j/96;
    if(a<=reverse)powerOut.push(local(linac,rf[0].a+.32,.47-.38*a,-.037-.157*(1-ease(a,0,.35))));
   }
   pulse(field,stored,.0075);pulse(spark,powerOut,.008);
  }else if(m&&D<6){
   const p=[],r=[];
   for(let j=0;j<310;j++){
    const a=lerp(Math.max(m.a,s-.49),Math.min(m.b,s+.49),j/309);
    const amp=.019*Math.cos(TAU*10*(a-s)),pos=local(linac,a,amp,0);
    (amp>0?p:r).push(pos);
   }
   const w=clamp(.0019*D,.0014,.0048);pulse(field,p,w);pulse(spark,r,w);
  }
 }
 function optics(st){
  const {key,s,tr,distance:D}=st;
  if(s>=bc1.a&&s<=bc1.b){
   for(const k of sides){
    const p=seq(Math.max(bc1.a,s-D*.52),s,197,v=>local(path,v,0,k*.121*achromat(v)));
    pulse(k>0?plus:minus,p,clamp(D*.00211,.0022,.0085));
   }
  }
  if(key==='steer'||key==='parallel'||key==='bypass'||key==='straight'){
   const p=[],i=(key==='bypass'||key==='straight')?R1:R;
   for(const m of i.kicks)if(m.a<s&&s<m.b+.8&&i===R){
    for(let j=0;j<81;j++)p.push(local(path,m.a+j*m.L/80,.018*Math.sin(6*Math.PI*j/80),0));
   }
   pulse(field,p,.0022);
  }
  if(tr>=0&&tr<R.transfer.C-1.03){
   const w=clamp(D*.00202,.00136,.0064);
   for(const k of sides){
    const p=seq(Math.max(R.takeoff,s-D*.5),s,147,x=>{
     const D=transferOptics(R,x-R.takeoff).disp;
     return local(path,x,k*D*.021,0);
    });
    pulse(k>0?plus:minus,p,w);
   }
  }
  if(key==='beside'||key==='blade'){
   const x=st.point[0]-R.origin[0],p=[];
   for(let j=0;j<130;j++){
    const a=frac(j*.743);
    p.push(R.world([x+(a-.5)*Math.min(.18,D*.061),.00071*Math.sin(2.39*j),.0006*Math.cos(2.39*j)]));
   }
   pulse(stored,p,clamp(D*.0033,.00048,.0024));
  }
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,target,span}of covers)m.visible=!s||Math.hypot(...sub(s.focus,target))>span+Math.max(.11,s.distance*.61);
  for(const m of channels){m.visible=false;m.count=0;}
  if(!s)return;
  guide.visible=s.s>=R.branch-.08&&s.tr<1.42;
  storedAxis.visible=s.tr>R.transfer.C-2.01;
  alt.visible=R===R3&&s.s>=R1.branch-.08&&s.s<R1.takeoff+1.55;
  full.visible=true;
  bunches(s);if(s.s<=gun.join)source(s);rfField(s);optics(s);
 }
 update('',0,null);
 return {update,active,channels,ramps,covers,cavities,power,compressors};
}
