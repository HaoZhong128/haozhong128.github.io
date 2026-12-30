import {AR,arMagnets,arRing as ring,arRF,arKickers,arIDs,arPorts,track,offset,bump,oscillation,nw14World,optics,testPath} from './ar-ring-orbit.js';
import {arStages,arState} from './ar-ring.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './pf-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,gap,wire,converter,br,brL}=AR;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'ar-'+k;
export function buildArRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('KEK · PF-AR 6.5 GeV',null),active=group('PF-AR · one bunch',null);
 const mount=(z,name,key)=>group(name,ch(key),ring.at(z),ring.dir(z),body);
 const dipoles=[],rfs=[],kickers=[],roofs=[],bpms=[],ids=[],ports=[];
 const cube=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({metalness:.36,roughness:.43});
 const paint=new T.Color(),part=new T.Object3D();
 function batch(g,list,geo=cube){
  const m=new T.InstancedMesh(geo,metal,list.length);
  list.forEach(([x,y,z,w,h,l,c,roll=0,heading=0],i)=>{
   part.position.set(x,y,z);part.scale.set(w,h,l);part.rotation.set(0,heading,roll,'YXZ');part.updateMatrix();
   m.setMatrixAt(i,part.matrix);m.setColorAt(i,paint.setHex(c));
  });
  g.add(m);return m;
 }
 function cap(m,s,r){roofs.push({m,s,r});return m;}


 // Clockwise. The local positive x axis of each magnet points outwards.
 const lenses=arMagnets,points=[...arPorts,{s:wire,p:testPath(0).p,t:testPath(0).t}];
 function block(m){
  const {type,name,s,l}=m;
  const g=mount(s,name,type==='B'?'bend':type==='Q'?'fodo':'sext');
  const low=[],high=[];
  const mid=ring.frame(s);
  const open=points.some(p=>{
   const ds=(s-p.s+C)%C;
   if(ds>11||ds<.45)return false;
   const r=sub(mid.p,p.p),a=p.t[0]*r[2]-p.t[2]*r[0];
   return a>=.001&&a<.39;
  });
  function skin(x,y,z,w,h,d,c,roll=0,heading=0){
   if(open&&x>.005&&type!=='B'){
    const height=(Math.abs(h*Math.cos(roll))+Math.abs(w*Math.sin(roll)))/2;
    if(Math.abs(y)<1e-5){
     if(height<.019)return;
     for(const n of sides)(n>0?high:low).push([x,n*(height+.019)*.5,z,w,height-.018,d,c,0,heading]);
     return;
    }
    if(Math.abs(y)<height+.019)y=Math.sign(y)*(height+.019);
   }
   (y>.0001?high:low).push([x,y,z,w,h,d,c,roll,heading]);
  }
  if(type==='B'){
   dipoles.push(g);
   for(let j=0;j<12;j++){
    const f=ring.frame(m.a+(j+.5)*l/12),d=sub(f.p,mid.p),w=-d[0]*mid.n[0]-d[2]*mid.n[2],z=d[0]*mid.t[0]+d[2]*mid.t[2],h=mid.theta-f.theta;
    const row=(r,y,W,H,c)=>skin(w+r*Math.cos(h),y,z-r*Math.sin(h),W,H,l/12*.999,c,0,h);
    for(const n of sides){
     row(.015,n*.056,.219,.056,0x237491);row(.018,n*.101,.316,.031,brass);
     row(-.011,n*.151,.394,.062,0x254760);row(-.173,n*.077,.071,.154,slate);
     row(.134,n*.058,.032,.061,copper);
    }
   }
  }else{
   const count=type==='S'?6:4;
   for(let j=0;j<count;j++){
    const a=(j+.5)*TAU/count,cs=Math.cos(a),sn=Math.sin(a);
    const radial=(r,w,h,d,c)=>skin(r*cs,r*sn,0,w,h,d,c,a);
    radial(.079,.058,.142/count,l*.941,type==='S'?0x965636:m.pol>0?teal:blue);
    radial(.119,.024,.336/count,l*.879,copper);radial(.145,.031,.658/count,l*.965,slate);
   }
   for(const n of sides){
    skin(0,n*.176,0,.387,.032,l,navy);
    skin(n*.174,n*.082,0,.037,.165,l*.982,steel);
   }
  }
  batch(g,low);cap(batch(g,high),s,l/2);
  const rack=[[0,-.224,0,.414,.046,l,slate],[0,-.268,0,.357,.041,l,teal]];
  for(const n of sides)rack.push([0,-.409,n*l*.311,.201,.259,l*.231,steel],[0,-.555,n*l*.311,.303,.031,l*.284,navy]);
  batch(g,rack);
 }
 for(const m of lenses)block(m);
 const pipe=(a,b,r=.034)=>{const m=kit.pipe(range(a,b,Math.ceil((b-a)*7)+1),r,steel,body);Object.assign(m.material,glass(.167));};
 pipe(.10,C-1.53);
 for(const d of arKickers){
  const g=mount(d.s,'Injection · '+d.name,d.name==='K2'?'kick':d.name==='K3'?'close':'three');
  const ceramic=shell(g,.055,d.l,0x70b9ce,.198);ceramic.scale.y=.599;
  for(const n of sides){
   const rows=[[0,n*.045,0,.159,.024,d.l,d.pol?teal:steel],[0,n*.069,0,.193,.019,.273,brass]];
   for(let j=0;j<14;j++)rows.push([0,n*.091,-.132+(j+.5)*.264/14,.218,.031,.016,j%2?navy:slate]);
   for(const w of sides)rows.push([w*.089,n*.028,0,.015,.056,.273,steel]);
   const slab=batch(g,rows);if(n>0)cap(slab,d.s,d.l/2);
   const f=flange(g,n*(.5*d.l+.004),.053,steel,.003);f.scale.y=.68;
   rod(g,.131,-.064,n*.069,.023,.081,teal,'x');
  }
  post(g,.306,.234,.251,-.136);kickers.push(g);
 }
 for(const z of [.178,1.613,4.613,5.625,9.12,34.52,49.18,53.841,140.21,177.35,282.54]){
  const g=mount(z,'BPM · '+z,'quiet');
  for(const n of sides){
   flange(g,n*.039,.049,slate,.003);
   rod(g,n*.058,0,0,.007,.018,brass,'x');rod(g,0,n*.058,0,.007,.021,brass);
  }
  bpms.push(g);
 }

 // Alternating periodic structure. Each of six cavities has eleven
 // accelerating cells and ten coupling cells. 70 extracted HOM paths.
 const loads=[];
 const profile=[[-.118,.047],[-.105,.078],[-.102,.168],[-.074,.216],[-.034,.222],[0,.226]];
 const shellShape=profile.concat(profile.slice(0,-1).reverse().map(([z,r])=>[-z,r]));
 const shellHalf=[0,1].map(j=>new T.LatheGeometry(shellShape.map(([z,r])=>new T.Vector2(r,z)),31,(j+.5)*Math.PI,Math.PI).rotateX(Math.PI/2));
 const copperSkin=new T.MeshStandardMaterial({color:0xc87941,side:T.DoubleSide,metalness:.425,roughness:.34});
 for(const station of arRF){
  const {s,name,cells,l}=station,g=mount(s,'APS · '+name,name[0]==='E'?'aps':'west');
  const top=[],bottom=[];
  for(const cell of cells){
   const z=cell.s-s;
   for(let j=0;j<2;j++){
    const m=new T.Mesh(shellHalf[j],copperSkin);g.add(m);m.position.z=z;if(j===0)cap(m,cell.s,.127);
   }
   if(cell.n<11){
    const link=flange(g,z+gap/2,.16,brass,.036);cap(link,cell.s+gap/2,.045);
    const tube=shell(g,.061,.089,steel,.52);tube.position.z=z+gap/2;
    for(const n of sides)(n>0?top:bottom).push([0,n*.139,z+gap/2,.057,.033,.135,copper]);
   }
   for(let h=0;h<cell.hom;h++){
    const n=h===0?1:-1;
    const path=[[0,.096,z],[0,.256,z],[n*.189,.309,z],[n*.244,.369,z],[n*.244,.455,z]];
    const m=kit.pipe(path,.0113,navy,g);loads.push({m,n,z:s+z});
    top.push([n*.244,.531,z,.087,.155,.141,slate],[n*.244,.603,z,.103,.018,.163,brass],
      [n*.309,.527,z,.016,.146,.09,cyan],[0,.234,z,.054,.053,.057,steel]);
    for(let j=0;j<4;j++)top.push([n*.244,.484+.029*j,z,.126,.012,.154,teal]);
   }
  }
  cap(batch(g,top),s,l*.5);batch(g,bottom);
  for(const n of sides){
   flange(g,n*(l/2-.017),.091,steel,.016);
   box(g,n*.176,-.268,0,.079,.052,l,steel);
   rod(g,n*.304,-.021,0,.062,.209,slate,'x');
   box(g,n*.409,-.142,0,.122,.29,.211,teal);
  }
  post(g,.421,.48,l*.892,-.37);rfs.push(g);
 }
 // Period counts follow the PF annual machine tables. NW14-20
 // and NW14-36 share a horizontal axis, separated by 5.62 m.
 for(const d of arIDs){
  const {s,l,mm,n,type,name}=d;
  const wide=type==='EMPW',g=mount(s,name,wide?'wiggle':name==='NW14-20'?'u20':name==='NW14-36'?'u36':'northwest');
  if(!wide)shell(g,.135,l,steel,.157);
  const rack=[];
  for(const sign of sides){
   const bars=[],pitch=mm*.0005;
   for(let j=0;j<2*n;j++){
    const z=-n*pitch+(j+.5)*pitch,c=(j%2===0)===(sign>0)?red:blue;
    bars.push([0,.059*sign,z,.122,.087,.932*pitch,c],[0,.11*sign,z,.154,.016,.991*pitch,brass]);
    if(wide)bars.push([sign*.107,0,z+.47*pitch,.057,.081,.957*pitch,c===red?teal:violet]);
   }
   bars.push([0,.153*sign,0,.191,.046,l,teal]);
   const m=batch(g,bars);if(sign>0)cap(m,s,l/2);
   rack.push([-.192,.015,sign*.389*l,.054,.465,.087,navy],[0,-.228,sign*.389*l,.443,.078,.119,slate]);
   rod(g,-.192,.263,sign*.389*l,.032,.092,brass);
  }
  batch(g,rack);post(g,.35,.346,.918*l,-.336);ids.push({g,d});
 }
 for(const p of arPorts){
  const d=p.type==='ID',n=d?10:5.2,first=d?1.93:.22;
  const g=group(p.name+' · '+p.type,ch('ports'),p.p,p.t,body);
  const m=shell(g,.011,n-first,steel,.282);m.position.z=(first+n)*.5;
  if(p.name!=='NW14-36'){
   for(const k of sides)box(g,0,k*.072,n,.167,.108,.166,teal);
   for(let j=0;j<3;j++)flange(g,n-.366-.141*j,.024,slate,.004);
   box(g,0,-.291,n,.114,.291,.165,steel);
  }
  const beam=trace(active,[p.p,add(p.p,mul(p.t,n))],light,.71);ports.push({p,g,beam,n});
 }
 // PF-AR SE2A secondary electrons. Cutaway wire holder and copper
 // converter, a separate momentum-selecting bend and a detector bench.
 const pathZ=z=>testPath(z).p;
 function onArm(z,name,key){
  const a=testPath(z);return group(name,ch(key),a.p,a.t,body);
 }
 const holder=onArm(0,'SE2A · wire scanner','wire');
 const probe=group('Tensioner',ch('wire'),[0,0,0],null,holder);
 rod(probe,0,0,0,.00051,.027,0x34435b);
 for(const n of sides){
  rod(probe,.022,n*.014,0,.0025,.046,brass,'x');
  box(probe,.049,n*.021,0,.014,.023,.019,navy);
 }
 box(probe,.098,0,0,.108,.046,.036,slate);
 rod(holder,.19,0,0,.035,.151,teal,'x');
 const conv=onArm(converter,'SE2A · Cu 16 mm','convert');
 const foil=box(conv,0,0,0,.081,.079,.016,copper);
 for(const n of sides){
  rod(conv,n*.047,0,0,.008,.109,cyan);
  box(conv,0,n*.056,0,.141,.017,.082,slate);
  flange(conv,n*.071,.056,steel,.005);
 }
 const du=kit.pipe(range(0,20.58,189,pathZ),.018,silver,body);Object.assign(du.material,glass(.194));
 const testMagnets=[];
 for(const [j,z] of [5.96,6.65,7.42,8.1,15.51,16.46,17.4].entries()){
  const g=onArm(z,'Test · Q'+(j+1),'select');
  const a=[];
  for(let k=0;k<4;k++){
   const v=TAU*(k+.5)/4;
   for(const [r,w,h,c] of [[.086,.079,.048,j%2?teal:blue],[.139,.024,.11,copper],[.174,.042,.216,navy]]){
    a.push([r*Math.cos(v),r*Math.sin(v),0,w,h,.476,c,v]);
   }
  }
  batch(g,a);post(g,.33,.439,.462,-.289);testMagnets.push(g);
 }
 for(let j=0;j<12;j++){
  const g=onArm(br+brL*((j+.5)/12-.5),'BR','select');
  const a=[];
  for(const n of sides)a.push([0,n*.081,0,.445,.068,brL/12,blue],[0,n*.137,0,.491,.044,brL/12,copper],
    [0,n*.188,0,.546,.053,brL/12,navy],[n*.25,n*.064,0,.036,.132,brL/12,slate]);
  batch(g,a.filter(r=>r[1]<0));cap(batch(g,a.filter(r=>r[1]>0)),wire+br,brL/2);
 }
 const stage=onArm(20.3,'Test · detector stack','test');
 const layers=[];
 for(const z of [-.274,-.187,-.102,.102,.187,.274]){
  const plane=box(stage,0,0,z,.167,.167,.0046,teal);Object.assign(plane.material,glass(.424));layers.push(plane);
  for(const n of sides){
   box(stage,n*.092,0,z,.017,.19,.028,slate);box(stage,0,n*.092,z,.205,.016,.029,brass);
  }
 }
 post(stage,.296,.37,.918,-.205);
 const stored=channel(active,deep,185,.96,16),fresh=channel(active,orange,182,.92,17),train=channel(active,blue,600,.96);
 const photons=channel(active,light,633,.958,14),pos=channel(active,teal,457,.94,14),neg=channel(active,violet,434,.9,14),aux=channel(active,red,361,.96,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];

 const guide=trace(active,range(0,C,2503),deep,.724);
 const track1=trace(active,range(0,C,2883,z=>track(z).p),orange,.812);
 const bumpLine=trace(active,range(-9.43,9.87,330,t=>offset(t,.001*bump(t))),deep,.89);
 const wiggle=trace(active,range(-1.422,1.422,1425,t=>oscillation(t,6050).p),deep,.951);
 const ray=trace(active,[nw14World([0,0,0]),nw14World([10,0,0])],light,.912);
 const route=trace(active,range(0,20.63,185,pathZ),orange,.873);
 const scatter=series(153,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000343,.152);

 function beam(s){
  const {i,loc,u,distance:d,X,Z,inject,arm,onID}=s,w=width(d),r=clamp(w*.817,.000429,.021);
  const span=clamp(.041*d,.004,onID?.006:.171);
  const n=ring.frame(loc).n;
  if(i===24||i===25){
   const x=C*s.revolutions;
   // The bunch and the light it releases part company at each tangent.
   // No reference packet remains parked at S2 during these turns.
   const a=Array.from({length:100},(_,j)=>ring.at(x-1.68*s.wide*(j/99)**2));
   pulse(train,a,w*.94+1.35*s.wide);
   const rays=[];
   if(s.wide>.75)for(const port of arPorts){
    const dt=x-port.s;
    if(dt<0)continue;
    const z=dt%C;
    if(z>38)continue;
    const head=Math.min(30,z);
    for(let j=0;j<57;j++){
     const q=z-8*j/56;
     if(q>=0&&q<=head)rays.push(add(port.p,mul(port.t,q)));
    }
   }
   pulse(photons,rays,.694);
   return;
  }
  if(i===27){
   // Observe the same time slot at S2 on successive passes. The bump
   // collapses before the slow radiation envelope damps the mismatch.
   const h=s.f,phase=ease(h,.41,.99),collapse=1-ease(h,.41,.53);
   const rise=ease(h,.02,.35);
   const incident=-.16*(1-ease(h,.05,.41));
   const osc=-.013*Math.cos(6*TAU*phase)*Math.exp(-5*phase)*(1-ease(h,.86,.99));
   const cloud=incoming=>scatter.map(([a,b,c])=>{
    const t=.006*c;
    let point;
    if(incoming&&h<.41&&incident+t<0&&tr)point=tr.at(tr.C+incident+t);
    else point=offset(t+(incoming?incident:0),.001*bump(t)*rise*collapse+(incoming?osc:0));
    return add(point,[0,.00091*b,.0014*a]);
   });
   pulse(stored,cloud(false),w*.997);pulse(fresh,cloud(true),w*.75);
   return;
  }
  for(const k of inject?[0,1]:[0]){
   const pts=scatter.map(([a,b,c])=>{
    const l=span*c,z=s.s+l;
    let p=ring.at(z);
    if(inject){
     const t=track(z);
     p=k?s.damp?offset(z,.001*s.x):z<0&&tr?tr.at(tr.C+z):t.p:t.stored;
    }
    if(arm)p=ring.at(wire+Math.min(Z,2.74));
    if(i===48)p=s.wide>.25?ring.at(z):pathZ(20.3+l);
    if(onID)p=oscillation(X+l,6050).p;
    const scale=i===41||i===42?.00258:i===28?.0012:r;
    return [p[0]+a*scale*n[0],p[1]+b*scale*.457,p[2]+a*scale*n[2]];
   });
   if(!onID||X<1.43)pulse(k?fresh:stored,pts,w*.911);
  }
  if(i<=7){
   const a=[],b=[];
   for(const k of arKickers){
    for(let j=0;j<23;j++){
     const q=frac(j/23+k.pol*u*2.9);
     (k.pol>0?a:b).push(offset(k.s+(q-.5)*.237,.051,.058));
    }
   }
   pulse(pos,a,Math.min(.017,w));pulse(neg,b,Math.min(.017,w));
  }

  if(i===29){
   const p=[];
   for(const a of arPorts)for(let j=0;j<38;j++)p.push(add(a.p,mul(a.t,(a.type==='ID'?10:5.2)*frac(u*1.6+j*.008))));
   pulse(photons,p,.144);
  }
 }
 function transport(s){
  const {u,i,loc,distance:d}=s,w=width(d),a=[],b=[];
  for(let j=0;j<=182;j++){
   const t=j/182,z=loc+(t-.5)*Math.min(.742*d,14.1),m=optics(z);
   if(i===12||i===15){
    for(const side of sides){
     a.push(offset(z,side*.0046*Math.sqrt(m.bx)));
     b.push(offset(z,0,side*.0046*Math.sqrt(m.by)));
    }
   }else if(i===13){
    const x=.018*(1+.2*Math.cos(u*TAU));
    a.push(offset(z,x-.012*t*t));b.push(offset(z,-x-.012*t*t));
   }else if(i===10||i===14){
    const f=ring.frame(loc);a.push(add(f.p,mul(f.t,t*1.1)));
   }else{
    const q=arIDs.reduce((r,f)=>Math.abs(f.s-loc)<Math.abs(r.s-loc)?f:r,arIDs[0]);
    const pos=q.s+(t-.5)*Math.min(q.l,.821*d),r=(pos-q.s)*1e3/q.mm*TAU-u*TAU;
    const y=q.type==='EMPW'?.009*Math.cos(r):0;
    a.push(offset(pos,.014*Math.sin(r),y));
    if(i===18)b.push(offset(q.s,.017*Math.sin(TAU*t),.012*Math.cos(TAU*t)));
   }
  }
  pulse(i===14||i===10?photons:pos,a,Math.min(.022,w*.734));pulse(neg,b,Math.min(.022,w*.793));
 }
 function rf(s){
  const {i,u,loc,distance:d}=s,w=width(d),a=[],b=[],p=[];
  const station=arRF.reduce((r,f)=>Math.abs(f.s-loc)<Math.abs(r.s-loc)?f:r,arRF[0]);
  for(const {s:z,n} of station.cells){
   const v=(i===35?Math.sin(s.phase):Math.sin(2*TAU*u+.69))*(n%2?1:-1);
   for(let j=0;j<34;j++){
    const t=frac(j/34+u*Math.sign(v)*1.6);
    (v>0?a:b).push(offset(z+.177*(t-.5),.019,.069*Math.abs(v)));
   }
  }
  if(i===37||i===38){
   for(const {n,z} of loads){
    if(Math.abs(z-loc)>.587)continue;
    const path=[[0,.096],[0,.256],[.189,.309],[.244,.369],[.244,.512]];
    for(let j=0;j<62;j++){
     const t=frac(u*1.9-.205*j/62)*4,k=Math.floor(t);
     const [x,y]=mix(path[k],path[k+1],frac(t));p.push(offset(z,-x*n,y));
    }
   }
  }
  pulse(pos,a,Math.min(.013,w*.714));pulse(neg,b,Math.min(.013,w*.714));pulse(photons,p,Math.min(.021,w*1.474));
 }
 function testLine(s){
  const {i,u,Z,distance:d}=s,w=width(d),a=[],b=[],p=[],r=[];
  const pts=(z,q)=>add(pathZ(z),mul(testPath(z).n,q));
  if(i<=42){
   for(let j=0;j<93;j++){
    const t=frac(j/93+u),x=.117*(t-.5);
    a.push(offset(wire+x,-.014,.00053*Math.cos(t*TAU*3)));
    if(i===42&&x>0)p.push(pathZ(x));
   }
  }
  if(i===43||i===44){
   for(let j=0;j<100;j++)p.push(pathZ(Math.min(converter,Z+.026*d)-.28*d*j/99));
  }
  if(i>=44){
   const x=Math.max(converter,Z+(i===47?.284*u:.16*d));
   for(let j=0;j<128;j++){
    const z=lerp(x-.321*d,x,j/127);
    if(z<converter)continue;
    const ds=z-converter;
    a.push(pts(z,.0008*Math.cos(j*1.81)));
    if(ds<.934)b.push(pts(z,.009*ds));
    if(i===46&&z>br-brL/2){
     b.push(testPath(z,-1).p);p.push(testPath(z,0).p);
     r.push(testPath(z,1.48).p);
    }
   }
   if(i===47){
    for(const layer of layers){
     const z=layer.position.z+20.3;
     if(x<z)continue;
     for(let j=0;j<9;j++)r.push(pts(z,.0024*Math.sin(j*TAU/9)));
    }
   }
  }
  pulse(photons,p,w*.844);pulse(fresh,a,w*.772);pulse(neg,b,w*.794);pulse(pos,r,w*1.117);
 }
 function lightFan(s){
  const {i,u,X,distance:d}=s,w=width(d),p=[],a=[],b=[];
  for(let j=0;j<157;j++){
   const t=j/156,base=clamp(X,-1.416,1.415);
   if(i<55){
    const z=base+(.565*t-.255)*Math.min(d,.536);
    a.push(oscillation(z,6050).p);
    const lead=.45*d*t;
    if(i===52){
     const q=oscillation(X,6050),v=ring.frame(src);
     const d=add(q.p,mul(v.t,lead));
     p.push(add(d,mul(v.n,q.slope*lead*6050)));
    }
   }
   if(i===54){
    const z=X+.55*d*t,phase=TAU*(4*t-u*3),scale=.085*d;
    // Show two of the component fields above the orbit, then their full
    // 79-period sum about the photon axis. No coherence between electrons.
    b.push(nw14World([z,.11*d,.36*scale*Math.sin(phase)]));
    b.push(nw14World([z,.16*d,.36*scale*Math.sin(phase+TAU*78*s.mismatch)]));
    p.push(nw14World([z,0,scale*(s.field.re*Math.sin(phase)+s.field.im*Math.cos(phase))]));
   }else if(i>=53){
    const z=Math.max(X,-1.32)+.556*d*t,h=.071*d*(i===55?Math.sin(6*TAU*t-u*TAU):Math.sin(TAU*(3*t-u)));
    p.push(nw14World([z,0,h]));
    if(i<55)b.push(nw14World([z,0,h*.544+.023*d*(i===53?Math.sin(TAU*t):0)]));
    p.push(nw14World([z,0,0]));
   }
  }
  pulse(pos,a,w*.654);pulse(neg,b,w*.721);pulse(photons,p,w*.712);
 }
 function update(id,f,s){
  active.visible=!!s;probe.position.x=s?.i===41?.024*(1-s.u):0;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>16||Math.min(d,C-d)>r+Math.max(.142,s.distance*.82)
    ||s.i===37||s.i===38;
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s)return;
  const {i}=s;guide.visible=i<41||i===48||i===49;track1.visible=i<=22;bumpLine.visible=i<8||i===27;
  wiggle.visible=s.onID;ray.visible=i>=54;route.visible=s.arm||i===48;
  ports.forEach(({beam})=>beam.visible=i===29);
  beam(s);
  if(i===9||i>=10&&i<=19||i===49)transport(s);
  if(i===8||i===20||i>=30&&i<=39)rf(s);
  if(s.arm)testLine(s);
  if(s.onID)lightFan(s);
 }
 const names=['S2','QF','K2','SW13','QD','SW14','K3','K1 · K2 · K3','W1 · W2','NW14','NW14','NW12',
  'FODO','SD','NW10','56 B','NW02','NE01','Eₓ · Eᵧ','NE03','E1 – E4','377.26 m','1.258 µs','τₓ',
  '1 / 640','794.6 kHz','62.92 nC','50 mA','53.7 ps','PF-AR','6.66 MeV','11 + 10','π/2','λ/2','508.57 MHz',
  'φₛ','E2','HOM','70','16 MV','SE2A','5.4 σ','C','γ','Cu','e⁻ · e⁺','BR','e⁻','PF-AR','U20','U36',
  '36 mm','1/γ','λ₁','79','n = 3','11.215 keV','NW14A'];
 arStages.forEach((id,i)=>{
  const v=arState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.008,.226),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,dipoles,kickers,ids,rfs,bpms,ports,loads,testMagnets,foil,probe};
}
