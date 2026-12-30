import {arms,input,mirrors,pumpAdvance} from './fermi-timer.js';
import {tools,colors,sides,frac} from './fermi-hardware.js';
import {unit,add,mul,mix,sub,lerp,clamp,smooth,fraction} from './fermi-time.js';
const {navy,slate,brass,steel,teal,silver,orange,violet}=colors;
export function buildTimer(kit,root,mark){
 const {T,group,box,rod,post,trace,channel,pulse,glass}=tools(kit,root);
 const setup=arms(0),fixed=mirrors(0),parts={};
 // The silver face is perpendicular to the local z axis. A shallow
 // tangential figure distinguishes the three focusing optics.
 for(const m of fixed){
  const {name,p,normal}=m,focus=name.startsWith('FM'),ml=name.startsWith('ML');
  const id=ml?'delay':focus?'focus':['M3','M4'].includes(name)?'delay':'splitter';
  const g=group(name,id,p,normal),W=ml?.019:focus?.132:.286,H=ml?.017:.073,D=ml?.005:.042;
  const edge=name==='M1'||name==='M2';
  if(edge){
   // Run the long dimension back along the footprint. This puts a horizontal
   // edge across the incident beam at M1 and a vertical one at M2.
   const n=new T.Vector3(...normal),x=new T.Vector3(...m.incident).negate().projectOnPlane(n).normalize();
   g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,n.clone().cross(x),n));
  }
  parts[name]=g;
  const shell=group('Mirror mount · '+name,id,[0,0,0],null,g);
  if(edge)shell.position.x=W*.5+.001;
  const plate=new T.BoxGeometry(W,H,D,42,4,1),pos=plate.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),sag=focus?.08*x*x+.12*y*y:0;
   pos.setZ(i,pos.getZ(i)-D/2-(ml?.0018:.00005)+sag);
  }
  plate.computeVertexNormals();
  const substrate=new T.Mesh(plate,new T.MeshStandardMaterial({color:ml?navy:0x86c8d4,metalness:.54,roughness:.28}));shell.add(substrate);
  if(ml){
   for(let j=0;j<9;j++)box(shell,0,0,-.00015-.000195*j,W,H,.000185,j%2?0x93b7e7:0x9359cd);
  }else{
   for(const j of sides){
    box(shell,0,j*H*.48,-D-.009,W*.92,.011,.022,brass);
    for(const k of sides)rod(shell,k*W*.4,j*H*.38,-D-.026,.006,.019,steel,'z');
   }
  }
  const holder=group('Mirror pedestal',id,[0,0,0],null,g);holder.quaternion.copy(g.quaternion).invert();
  const centre=add(mul(normal,ml?-.006:-.055),new T.Vector3(shell.position.x,0,0).applyQuaternion(g.quaternion).toArray());
  if(name==='M3'||name==='M1'){
   box(holder,centre[0]-.066,centre[1],centre[2],.139,.016,.048,steel);
   centre[0]-=.132;
  }
  const depth=ml?.048:.26;
  rod(holder,centre[0],-depth*.5+centre[1]-.003,centre[2],ml?.0024:.018,depth,slate);
  box(holder,centre[0],-depth+centre[1],centre[2],ml?.021:.139,ml?.005:.023,ml?.047:.218,teal);
  if(!ml){
   rod(holder,centre[0],-.128+centre[1],centre[2],.03,.052,brass);
   for(const j of sides)rod(holder,centre[0]+j*.048,-depth+.017+centre[1],centre[2],.008,.018,silver);
  }
  if(name==='ML2'||name==='ML3'){
   const rail=group('Translation slide','delay',[p[0]+.047,-.057,p[2]]);
   for(const j of sides)rod(rail,0,0,j*.014,.002,.152,silver,'x');
   box(rail,0,-.007,0,.174,.009,.049,navy);
   for(let j=0;j<19;j++)box(rail,-.045+.005*j,-.0026,.021,.00039,.00072,j%5?.003:.006,0xe8c279);
  }
 }
 const limits=[];
 for(const [i,path]of [setup.A,setup.B].entries()){
  const u=path.s[1]+2.65,p=path.at(u),d=unit(sub(path.points[2],path.points[1]));
  const filter=group('Filter '+(i?'B':'A'),'pumps',p,d);
  post(filter,.22,.162,.106,-.087);
  for(const j of sides){
   box(filter,.062*j,0,0,.022,.162,.038,navy);
   box(filter,0,.067*j,0,.112,.027,.038,teal);
   for(const k of sides)rod(filter,.059*j,.065*k,0,.006,.045,brass,'z');
  }
  box(filter,0,0,0,.104,.108,.003,0xdc893b,glass(.48));limits.push(u);
 }
 const beam=group('TIMER · wavefront division','splitter'),orangeSet=channel(beam,orange,1550),purpleSet=channel(beam,violet,1280);
 const absorbed=channel(beam,0xe34429,210),filaments=[];
 for(const [p,c]of [[setup.lead,teal],[setup.A,orange],[setup.B,orange],[setup.probe,violet]]){
  const line=trace(beam,p.points,c,.72);line.frustumCulled=false;filaments.push(line);
 }
 const marker=(en,zh,p,id,stages)=>mark(en,zh,add(p,[0,.066,0]),id,stages);
 marker('SM','切换镜 SM',input[1],'splitter','overview splitter');
 marker('M1 · ½','M1 · 分出一半',input[2],'splitter');
 marker('M2','分束镜 M2',input[3],'pumps','splitter pumps');
 for(let i=0;i<2;i++)marker('Filter '+(i?'B':'A'),'滤片 '+(i?'B':'A'),[setup.A,setup.B][i].at(limits[i]),'pumps');
 marker('M3','折返镜 M3',setup.probe.points[1],'delay');marker('M4','折返镜 M4',setup.probe.points[2],'delay');
 marker('ML1','多层膜 ML1',setup.probe.points[3],'delay');
 marker('ML4','多层膜 ML4',setup.probe.points[6],'delay');
 mark('13.4 nm','中心波长 13.4 nm',setup.probe.points[3],'coatings');
 for(const [p,n]of [[setup.A,'A'],[setup.B,'B'],[setup.probe,'pr']])marker('FM · '+n,'聚焦镜 '+n,p.points.at(-2),'focus',n==='pr'?'focus':'pumps focus');
 const channels=[orangeSet,purpleSet,absorbed];
 function place(paths){
  parts.ML2.position.fromArray(paths.probe.points[4]);parts.ML3.position.fromArray(paths.probe.points[5]);
  const {probe}=paths;
  const pos=filaments[3].geometry.attributes.position;
  probe.points.forEach((p,i)=>pos.setXYZ(i,...p));pos.needsUpdate=true;
 }
 function update(id,f,s){
  const paths=s?.arms||setup;
  place(paths);beam.visible=!!s;
  for(const m of channels){m.visible=false;m.count=0;}
  for(const l of filaments)l.visible=false;
  if(!s)return;
  const {lead,A,B,probe}=paths;
  const split=id==='splitter',pump=id==='pumps',delay=id==='delay',stack=id==='coatings',focus=id==='focus';
  filaments[0].visible=split;filaments[1].visible=filaments[2].visible=split||pump||focus;
  filaments[3].visible=!pump;
  const warm=[],cold=[],rejected=[],size=clamp(s.distance*.0028,.000245,.018);
  const packet=(r,d,w,n,fn)=>{
   for(let i=0;i<n;i++){
    const l=d-w*(1-frac(f*3+i*.618034));
    if(l<0||l>r.C)continue;
    fn(l,r.at(l),i);
   }
  };
  function both(p,i){
   const h=clamp(size*.83,.00033,.0041);
   warm.push(add(p,[0,-h*1.22,h*Math.sin(i*4)]));cold.push(add(p,[0,h*1.22,h*Math.cos(i*4)]));
  }
  if(split){
   const d=s.pulseDistance;
   packet(lead,d,1.45,210,(l,p,i)=>both(p,i));
   if(d>=lead.s[2]){
    const t=d-lead.s[2];
    packet(probe,t,1.24,140,(l,p,i)=>both(p,i));
    if(d>lead.C)for(const path of [A,B])packet(path,t,1.24,135,(l,p,i)=>{if(l>=path.s[1])both(p,i);});
   }
  }else if(pump){
   const d=lerp(A.s[1]+pumpAdvance,A.C,smooth(fraction(f,0,.93)));
   for(const [j,r]of [A,B].entries()){
    packet(r,d,Math.min(3.6,s.distance*.58),240,(l,p,i)=>{
     if(l<limits[j])both(p,i);else warm.push(p);
     if(Math.abs(l-limits[j])<.105)rejected.push(add(r.at(limits[j]),[.029*Math.sin(i),.029*Math.cos(i*3),0]));
    });
    for(let i=0;i<131;i++)warm.push(r.at(lerp(limits[j],r.C,frac(i/131+f*.68))));
   }
  }else if(delay||stack){
   const lo=probe.s[3],hi=probe.s[6];
   const centre=stack?lo:lerp(0,lo,smooth(fraction(f,0,.44)));
   // Show both wavelengths up to ML1. Place the colour offset transverse to
   // the incoming ray so the rejected long wave never crosses the surface.
   const separation=clamp(size*1.52,.00052,.0055);
   const incident=p=>{warm.push(add(p,[0,-separation,0]));cold.push(add(p,[0,separation,0]));};
   packet(probe,centre+Math.min(.49,s.distance*.23),Math.min(5,s.distance*.63),282,(l,p)=>{
    if(l<lo)incident(p);else cold.push(add(p,[0,separation*(1-fraction(l,lo,lo+.012)),0]));
   });
   for(let j=3;j<=6;j++){
    const m=probe.points[j];
    for(let i=0;i<90;i++){
     const p=mix(probe.points[j-1],m,frac(i/90+f*3));
     if(j===3)incident(p);else cold.push(p);
    }
    if(j===3)for(let i=0;i<44;i++){
     const a=i*2.4,r=.0016*frac(i*.61+f*4);
     rejected.push(add(m,[r*Math.cos(a),-separation+r*Math.sin(a),r*Math.cos(a)]));
    }
   }
   packet(probe,hi+.68,.68,85,(l,p)=>cold.push(p));
  }else{

   for(const [j,r]of [A,B,probe].entries()){
    const set=j===2?cold:warm,gap=j===2?s.probeGap:s.gap;
    packet(r,r.C-gap,Math.min(1.4,s.distance*.24),178,(l,p,i)=>set.push(add(p,[0,size*.68*Math.cos(i),0])));
    for(let i=0;i<133;i++)set.push(r.at(r.C-gap-frac(f+i/133)*Math.min(6,s.distance*.55)));
   }
  }
  pulse(orangeSet,warm,size);pulse(purpleSet,cold,size);pulse(absorbed,rejected,size*.86);
 }
 return {update,channels,parts,setDelay:ps=>place(arms(ps))};
}
