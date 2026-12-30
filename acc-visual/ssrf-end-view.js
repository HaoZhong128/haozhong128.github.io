import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './ssrf-time.js';
import {LA as G,endPort as at,endPath,endStages,whiteSlit,acceptWhite,dot,cross,science,reciprocal,reflection,chip,xyz,rotate,geo,result} from './ssrf-end.js';
const {navy,slate,steel,silver,brass,teal,blue,orange}=colors;
const pink=0xde3d72,ice=0x09bcdb,violet=0x7142c7,gold=0xffac21,red=0xde4550,green=0x069471;
const {X,Y,Z,D,H,V,N,T,P,L,pitch,nx,ny,detector,fluorescence,mirrors,m1,m2,kv,kh,source,C,mask,first}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,shell,post,channel,pulse,glass,trace}=tools(kit,root);
 const body=group('BL03HB · materials',endStages[0]),active=group('BL03HB · Laue',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('BL03HB · '+name,endStages[i],p,d,g);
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


 for(const q of [[2,17.82,0],[18.18,19.56,2],[20.44,22.56,3],[23.44,25.56,4],[26.44,35.82,6],[36.18,44.88,8],[47.12,50.44,10]])pipe(...q);
 aperture('water-cooled acceptance',2,whiteSlit.s,whiteSlit.hw,whiteSlit.hh,.36,.131);
 aperture('secondary source',8,36,.0015,.001,.36,.126);
 const channels=tank('dual parallel channel cuts',4,23,.88,.154);
 for(const j of sides){
  const z=j*.173;
  for(const k of sides)box(channels,0,.019*k,z,.064,.018,.172,k>0?ice:blue);
  box(channels,j*.036,0,z,.009,.055,.172,slate);
  rod(channels,0,-.051,z,.061,.037,navy);
  for(const k of sides)rod(channels,k*.063,-.054,z,.013,.043,brass);
  rod(channels,0,-.083,z,.079,.027,steel);box(channels,0,-.104,z,.211,.016,.214,teal);
 }
 cut(channels,3,6,.53);
 cut(tank('toroidal horizontal focus',3,20,.88,.133),2,4,.19);
 cut(tank('vertical focus',6,26,.88,.133),5,7,.19);
 cut(tank('Pt mirror pair',11,51,1.12,.147),10,15,.21);
 const optics=mirrors.map(({p,id,t,n},j)=>{
  const i=[3,6,12,13][j],g=bases(obj(id,i,p),t,n,cross(t,n)),l=j<2?.54:.4;
  box(g,0,-.0125,0,l,.021,.044,navy);
  box(g,0,-.001,0,l,.002,.044,j%2?teal:ice);
  box(g,0,-.043,0,l*1.06,.014,.063,steel);
  for(const k of sides){
   rod(g,k*l*.355,-.031,0,.009,.014,brass);
   rod(g,k*l*.355,-.062,0,.009,.023,blue);
   box(g,k*l*.355,-.077,0,.043,.017,.063,slate);
  }cut(g,i-1,i+1,.58);return g;
 });
 const transfer=pipe(44.88,47.12,9);
 const table=part('two extraction rails',9,first),park=part('first KB pair · parked',9,first);
 for(const j of sides){
  box(table,.08,-.259,j*.411,1.198,.021,.137,navy);
  rod(table,.08,-.235,j*.411,.012,1.167,steel,'x');
 }
 box(table,.03,-.263,0,1.258,.044,1.643,slate);
 for(let j=-1;j<=1;j++)for(const k of sides)box(table,.022+j*.549,-.417,k*.673,.064,.312,.073,steel);
 shell(park,.132,1.128,silver,.236);
 for(const k of sides){
  flange(park,k*.564,.138,slate,.006);
  box(park,0,-.164,k*.411,.264,.121,.177,teal);
  box(park,k<0?-.016:0,k>0?-.016:0,k*.24,k<0?.021:.056,k>0?.021:.056,.392,steel);
 }
 cut(park,8,11,.482);
 const scope=part('apertured on-axis microscope',15,51.681);
 for(let k=0;k<7;k++)flange(scope,k*.016-.051,.031-Math.max(0,k-3)*.003,k%2?steel:navy,.0055);
 shell(scope,.025,.132,steel,.225);
 box(scope,0,-.046,-.011,.078,.033,.087,teal);
 for(let i=0;i<3;i++)box(scope,0,-.072-i*.02,-.009,.129,.016,.095,i===1?steel:slate);
 for(const k of sides)rod(scope,.044*k,-.113,-.012,.009,.097,silver,'z');
 cut(scope,14,37,.31);
 const table2=obj('six-axis support',16,P);
 for(let i=0;i<3;i++){
  const y=-.238+.027*i;
  box(table2,.027,y,0,.21-.02*i,.022,.203,i===1?slate:navy);
  rod(table2,-.092+i*.011,y,0,.01,.186,brass,'z');
  box(table2,.047,y+.011,.072,.157,.007,.008,steel);
 }
 for(const k of sides){
  rod(table2,.106,-.372,k*.078,.026,.253,silver);
  rod(table2,-.191,-.372,k*.078,.026,.253,silver);
 }
 box(table2,-.057,-.253,0,.496,.02,.252,teal);
 rod(table2,.057,-.158,0,.083,.026,steel);
 rod(table2,.057,-.141,0,.072,.011,violet);
 for(const k of sides){
  box(table2,.062,-.111,k*.055,.113,.057,.024,navy);
  rod(table2,.064,-.067,k*.058,.027,.033,brass,'z');
 }
 const pivot=bases(obj('azimuth and wafer',17,P),T,mul(H,-1),N);
 rod(pivot,0,0,-.075,.038,.038,teal,'z');
 rod(pivot,0,0,-.037,.012,.043,slate,'z');
 rod(pivot,0,0,-.0095,.019,.014,steel,'z');
 flange(pivot,-.0045,.016,navy,.0018);
 const wafer=box(pivot,0,0,-.0012,.016,.014,.0024,blue);
 box(pivot,.004,.006,-.0001,.0018,.0018,.00018,brass);
 cut(pivot,18,37,.312);
 const arm=obj('one-circle diffractometer',25,P);
 rod(arm,0,0,-.257,.115,.076,navy,'z');
 flange(arm,-.217,.098,brass,.008);flange(arm,-.214,.063,teal,.005);
 for(let i=0;i<16;i++)rod(arm,.079*Math.cos(i*TAU/16),.079*Math.sin(i*TAU/16),-.211,.004,.012,silver,'z');
 box(arm,0,.16,-.232,.079,.327,.044,slate);
 box(arm,0,.277,-.181,.084,.059,.107,steel);
 const panel=bases(obj('PILATUS 2M',26,detector),H,D,V);
 box(panel,0,0,.053,.295,.322,.074,navy);
 for(const k of sides){
  box(panel,k*.138,0,.008,.019,.319,.017,slate);
  box(panel,0,k*.155,.008,.265,.018,.017,steel);
  box(panel,k*.097,0,.093,.014,.281,.013,teal);
 }
 const modules=[];
 for(let j=0;j<8;j++)for(let i=0;i<3;i++){
  const x=(i-1)*494*pitch,y=(j-3.5)*212*pitch;
  modules.push(box(panel,x,y,.005,pitch*487,pitch*195,.01,(i+j)%2?0x1a5269:0x174162));
  for(const k of sides)box(panel,x+k*.036,y,.013,.006,pitch*184,.006,brass);
 }
 const four=obj('four-element fluorescence head',25,fluorescence);
 rod(four,0,0,-.031,.031,.06,slate,'z');
 flange(four,0,.029,silver,.003);
 for(const i of sides)for(const j of sides)rod(four,i*.011,j*.011,.002,.009,.005,brass,'z');
 for(const g of [table2,arm,panel,four])cut(g,16,37,g===panel?.59:.31);

 const unitCell=obj('magnified Si cell',19,P,null,active);
 const axes=[[1,0,0],[0,1,0],[0,0,1]].map(h=>unit(reciprocal(h)));
 bases(unitCell,...axes);
 const scale=.0042;
 const atoms=[],corners=[];
 for(let i=0;i<=2;i++)for(let j=0;j<=2;j++)for(let k=0;k<=2;k++){
  if((i+j+k)%2===0)corners.push([i,j,k].map(x=>x*.5-.5));
 }
 const basis=[[-1,-1,-1],[-1,1,1],[1,-1,1],[1,1,-1]].map(v=>mul(v,.25));
 for(const v of basis)for(const u of corners){
  if(Math.hypot(...sub(v,u))<.44)trace(unitCell,[mul(v,scale),mul(u,scale)],steel,.86);
 }
 for(let i=0;i<3;i++)for(const a of sides)for(const b of sides){
  const point=j=>[j,a,b].map((_,k)=>[j,a,b][(k-i+3)%3]*.5*scale);
  trace(unitCell,[point(-1),point(1)],navy,.48);
 }
 const atom=(v,c)=>{const m=new TH.Mesh(new TH.SphereGeometry(.000244,10,8),new TH.MeshStandardMaterial({color:c}));m.position.fromArray(mul(v,scale));unitCell.add(m);atoms.push(m);};
 for(const v of corners)atom(v,teal);
 for(const v of basis)atom(v,violet);
 const {selected}=result(),family=obj('(224) lattice planes',20,P,null,active);
 const ng=selected.p.gn,w=unit(cross(X,ng));
 bases(family,w,cross(ng,w),ng);
 const planes=series(5,(u,j)=>box(family,0,0,(j-2)*scale/Math.sqrt(24),.0058,.0058,.000027,teal,glass(.13)));
 const patch=selected.a.patch.map(m=>{
  const p=xyz(m.i,m.k),g=obj('pixel',27,p,null,active);
  const c=box(g,0,-pitch*.05,0,pitch*.88,pitch*.075,pitch*.88,teal);
  return {g,c,m};
 });
 const beam=[dots(150,ice),dots(150,violet),dots(150,orange)];
 const paths=dots(565,blue,.61),rays=dots(125,violet,.92),focus=dots(350,gold,.95,15);
 const marks=dots(196,ice,.85,13),old=dots(160,pink,.88,14),newPts=dots(65,gold,.98,16);
 const pole=dots(256,teal,.96),pole2=dots(150,pink,.96),ref=dots(83,blue,.92);
 const pulseRay=(a,b,n,t)=>series(n,(_,j)=>mix(a,b,frac(j/n+t)));
 function transport(s){
  const {i,f,distance:d}=s,t=s.s;
  const left=Math.max(1,t-d*1.11),right=Math.min(C,t+d*1.13);
  const r=clamp(d*.004,.00031,.013);
  if(i<=2){
   // The energy channels use identical angular samples. A white-beam slit
   // rejects directions, not energies. Rejected rays end at a jaw face.
   const stopped=[];
   for(let k=0;k<3;k++){
    const q=[];
    for(let j=0;j<15;j++){
     const ray=acceptWhite((j-7)*.056,.167*Math.sin(j*1.861));
     const limit=Math.min(ray.stop,right);
     if(limit<left)continue;
     for(let m=0;m<10;m++)q.push(ray.point(lerp(left,limit,frac(m*.1+f*.78+.173*j+.037*k))));
     if(!k&&ray.stop<=right)stopped.push(ray.point(ray.stop));
    }
    pulse(beam[k],q,Math.min(.00652,.00125*d));
   }
   if(i===2){
    const ray=s.probe;
    pulse(ref,seq(left,Math.min(right,ray.stop),77,x=>ray.point(x)),.000624);
    if(Number.isFinite(ray.stop))stopped.push(...series(13,(t,j)=>add(ray.point(ray.stop),[0,.00091*Math.sin(TAU*t),.00091*Math.cos(TAU*t)])));
   }
   pulse(old,stopped,.000713);return;
  }
  for(let k=0;k<3;k++){
   const q=series(125,(_,j)=>{
    const x=lerp(left,right,frac(j/125+.42*f+.33*k)),p=at(x),w=Math.min(1,x/18);
    const h=x<20?w:Math.max(.015,x<36?(36-x)/16:x<kh.s?(x-36)/15.24:(C-x)/.61);
    const v=x<26?w:Math.max(.015,x<36?(36-x)/10:x<kv.s?(x-36)/14.76:(C-x)/1.09);
    const sign=j%2?1:-1;
    return add(p,[0,sign*v*r*2*Math.sin(j*3.13+k),sign*h*r*2.8*Math.cos(j*3.91+k)]);
   });
   pulse(beam[k],q,r*.51);
  }
  if(i===8){
   const x=36;
   const q=series(23,(_,j)=>add(at(x-.011),[0,.022*Math.sin(j),.029*Math.cos(j)]));
   pulse(old,q,.0016*(1+Math.sin(f*TAU)*.23));
  }
 }
 function lattice(s){
  const {i,f,t,theta,hit,distance:d}=s,r=Math.min(.009,d*.41);
  if(i<19||i>=30&&i<=34&&d<.148)for(const k of sides){
   const q=pulseRay(move(P,k>0?N:T,-r),move(P,k>0?N:T,r),54,f*.54);
   pulse(k>0?pole:ref,q,r*.014);
  }
  if(i>=18&&i<24){
   const a=move(P,D,-r),b=move(P,hit.out,r);
   pulse(ref,pulseRay(a,P,52,f),r*.021);
   if(i>19){
    pulse(beam[i===23?s.order:1],pulseRay(P,b,47,f),r*.023);
    pulse(pole,pulseRay(P,move(P,hit.gn,r*.89),39,f),r*.024);
    if(i===21||i===22){
     const k=move(P,D,r*.73);
     pulse(old,seq(0,1,54,u=>mix(k,move(P,hit.out,r*.73),u)),r*.012);
     pulse(ref,seq(0,1,33,u=>mix(P,k,u)),r*.012);
    }
    const u=i===23?s.order:0;
    pulse(focus,seq(0,1,9,z=>move(a,D,r*(f+z*.019))),r*(.046+u*.014));
    if(i===23)pulse(newPts,[mix(P,b,f)],r*.11);
   }
  }
  if(i>=30&&i<=34&&d<.148){
   const m=s.data.selected;
   pulse(pole2,pulseRay(P,move(P,m.p.gn,r),52,f),r*.016);
   pulse(focus,pulseRay(P,move(P,hit.gn,r),50,f),r*.015);
   if(i===30||i===33){
    const axis=rotate(T,theta);
    pulse(rays,pulseRay(P,move(P,axis,.0077),30,f),.00012);
    const arc=seq(-.16,theta,24,a=>move(P,rotate(T,a),.0085));
    pulse(marks,arc,.000137);
   }
  }
 }
 function image(s){
  const {i,f,t,distance:d,hit,data,q,theta}=s;
  if(i===27&&d<.024||i===28||i===29&&d<.024){
   const a=data.selected.a;
   patch.forEach(({g,c,m},j)=>{
    const w=clamp(m.w/300),r=i===27?ease(t,.39+.27*j/49,.96):1;
    c.material.color.setRGB(.041+w*r*.91,.14+.39*w*r,.19+.016*w*r);
    g.visible=true;
   });
   if(i>=28){
    const v=xyz(lerp(data.selected.p.i,a.x,i===28?t:1),lerp(data.selected.p.j,a.y,i===28?t:1));
    const q=seq(-.00021,.00021,17,h=>move(v,H,h)).concat(seq(-.00021,.00021,17,h=>move(v,D,h)));
    pulse(focus,q,.000017);pulse(pole,[v],.000044);
   }
   return;
  }
  if(i<24||i===32&&d<.12||i===33||i===34&&d<.1)return;
  const list=q>=1?data.final:data.original,all=q>0&&q<1?data.original.map(m=>reflection(m.hkl,theta)).filter(Boolean):list;
  const n=i===24?Math.ceil(1+17*t):i===25?18+Math.ceil(t*(all.length-18)):all.length;
  const pts=all.slice(0,n);
  if((i===24||i===25||i===31||i===30||i===37)&&d>.069){
   const m=pts.slice(0,19);
   const rays1=m.flatMap((p,j)=>pulseRay(P,p.p,27,f*.67+.156*j));
   pulse(paths,rays1,.00112);
   pulse(rays,pulseRay(move(P,D,-.245),P,61,f),.00155);
   pulse(beam[2],pulseRay(P,hit.p,67,f),.00158);
  }
  const r=clamp(d*.004,.00021,.0022);
  pulse(marks,pts.map(m=>m.p),r);
  if(i===26){
   pulse(pole,pulseRay(P,data.gap.p,60,f),.0012);
   pulse(old,[data.gap.p],.003);
  }
  if(i>=29){
   const m=i<34?data.pairs:i===36?data.hold:data.used.slice(0,s.count);
   pulse(old,m.map(a=>a.p.p),r*1.29);
   pulse(newPts,m.map(a=>i===29?a.p.p:i===30?reflection(a.p.hkl,theta,true)?.p||a.p.p:a.b.hit),r*1.11);
   if(i>=34)pulse(rays,m.flatMap(a=>pulseRay(a.p.p,a.b.hit,8,f*.82)),r*.34);
   if(i===36){
    const h=data.hold[s.n].b.hit;
    const ring=seq(0,TAU,56,a=>move(move(h,H,.012*Math.cos(a)),D,.012*Math.sin(a)));
    pulse(focus,ring,.00105);
    pulse(pole,data.hold.flatMap(({b})=>seq(0,TAU,40,a=>move(move(b.hit,H,.008*Math.cos(a)),D,.008*Math.sin(a)))),.00056);
   }
  }
  if(i<34)pulse(focus,[hit.p],r*1.54);
 }

 const labels=[
  ['2.29 T bend','2.29 T 弯铁',at(4)],['White fan','白光扇',at(12)],['18 m slits','18 m 狭缝',at(18)],
  ['M1 · 20 m','M1 · 20 m',m1.p],['Si(111) pair','Si(111) 双槽晶体',at(23)],['Straight passage','直通白光',at(23)],
  ['M2 · 26 m','M2 · 26 m',m2.p],['Beam waist','二次束腰',at(34)],['36 m · slits','36 m 狭缝',at(36)],
  ['First KB out','前组 KB 移出',at(46)],['Transfer tube','转接真空管',at(46)],['KB · Pt','铂膜 KB 镜',at(51)],
  ['Vertical','垂直聚焦',kv.p],['Horizontal','水平聚焦',kh.p],['51.85 m','51.85 m',P],
  ['Microscope','同轴显微镜',at(51.681)],['XYZ','三轴平移',P],['Orientation stage','转台',P],
  ['Si(111)','Si(111)',P],['Diamond cubic','金刚石结构',P],['(224)','(224)',P],
  ['Elastic ray','弹性散射',P],['9.113 keV','9.113 keV',P],['Three orders','三阶重合',P],
  ['Laue rays','劳厄衍射线',P],['PILATUS 2M','PILATUS 2M',detector],['Module gap','模块间隙',detector],
  ['7 × 7 pixels','7 × 7 像素',selected.a.hit],['Centroid','质心',selected.a.hit],['Initial pattern','初始斑图',selected.a.hit],
  ['Azimuth','方位角',P],['Moved spots','斑点位移',detector],['Plane pole','晶面极点',P],
  ['Rotation axis','转轴',P],['12 pairs','12 对斑点',detector],['Common angle','共同转角',detector],
  ['3 held out','3 对留出斑点',detector],['BL03HB','BL03HB',detector]
 ];
 labels.forEach(([e,z,p],j)=>mark(e,z,p,endStages[j],endStages[j]));
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of patch)m.g.visible=false;
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c] of cuts){
   const open=i>=a&&i<=b;m.material.transparent=open;m.material.opacity=open?c:1;m.material.depthWrite=!open;
  }
  park.position.fromArray(move(at(first),H,-.415*(i===9?ease(f,.17,.87):1)));
  transfer.visible=i!==9;
  transfer.position.fromArray(move(at(first),H,i===10?.415*(1-ease(f,.05,.61)):0));
  bases(pivot,rotate(T,s?.theta||0),rotate(mul(H,-1),s?.theta||0),N);
  unitCell.visible=i===19||i===20;
  family.visible=i===20||i===21||i===22;
  pivot.visible=!(unitCell.visible||family.visible);
  if(!s)return;
  planes.forEach((p,k)=>p.material.opacity=i===20&&k===Math.min(4,Math.floor(f*5))?.55:.13);
  if(i<=17&&!(i===9||i===10&&f<.61))transport(s);
  if(i>=16)lattice(s);
  if(i>=24)image(s);
 }
 update('',0,null);
 return {body,active,update,streams,optics,table2,park,pivot,panel,modules,unitCell,family,patch};
}
