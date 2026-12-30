import {arc,common,bends,vertical} from './flash-branch.js';
import {tools,colors,sides,frac,series} from './facility-hardware.js';
import {add,mul,unit,lerp,clamp,smooth,fraction} from './flash-time.js';
const {navy,brass,silver,steel,teal,blue,slate,cyan}=colors;
export function buildBranch(kit,mark){
 const {group,box,rod,shell,flange,glass,post,channel,trace,pulse}=tools(kit,kit.equipment);
 const parts=[],panels=[],fields=[];
 // Local x points away from the camera. Remove only the near-side iron,
 // leaving the opposite pole and the underlying support in the same frame.
 const cut=(obj,open)=>{if(open)panels.push(obj);return obj;};
 const sample=(r,a,b,n=121)=>series(n,u=>r.at(lerp(a,b,u)));
 function chamber(r,a,b,id,radius){
  const g=group('Beam chamber',id);
  const m=kit.pipe(sample(r,a,b,Math.ceil((b-a)*9)+3),radius,silver,g);
  Object.assign(m.material,glass(.287));
 }
 chamber(common,0,11.68,'through',.038);
 chamber(common,11.68,14.47,'through',.0069);
 chamber(common,14.47,18,'through',.028);
 chamber(arc,11.68,14.47,'lambert',.0069);
 chamber(arc,14.47,42,'reverseBend',.035);
 for(const [i,[s,L]]of vertical.entries()){
  if(i>=2&&i<=4)continue;
  const kicker=i<2,id=kicker?'kick':'closeArc',line=kicker?common:arc;
  const g=group(kicker?'Flat-top kicker':'Vertical dogleg',id,line.at(s),line.dir(s));
  post(g,.29,.23,L*.62,-.183);
  for(const sign of sides){
   const pack=cut(group('Return yoke',id,[0,0,0],null,g),sign<0);
   const pole=box(pack,sign*.097,0,0,.045,.19,L,brass);
   box(pack,sign*.152,0,0,.067,.29,L,navy);
   for(const t of sides){
    rod(pack,.063*sign,.083*t,0,.009,L+.06,teal,'z');
    box(pack,sign*.146,t*.141,0,.09,.034,L*1.035,slate);
   }
   for(let j=0;j<8;j++)box(pack,sign*.186,0,(j-3.5)*L/8,.012,.15,.021,silver);
   if(kicker)parts.push(pole);
  }
  for(const t of sides)Object.assign(flange(g,t*(L/2+.048),.045,steel,.006).material,glass(.68));
  const field=box(g,0,0,0,.118,.135,L*.94,cyan,glass(.09));
  if(kicker)fields.push(field);
 }
 for(const u of [...vertical.slice(2,5).map(r=>r[0]),15.84,17.28,18.99,23.19,24.74,26.68,27.7,30.58,34.08,36.7,37.82,40.43]){
  const shared=u<12,line=shared?common:arc,id=shared?'kick':u<33?'reverseBend':'closeArc';
  const g=group('Focusing quadrupole',id,line.at(u),line.dir(u));
  for(const sign of sides){
   cut(box(g,.125*sign,0,0,.047,.213,.27,teal),sign<0);
   cut(box(g,0,.125*sign,0,.298,.049,.27,navy),sign>0);
   for(const t of sides)cut(box(g,.074*sign,.074*t,0,.055,.037,.308,brass),sign<0&&t>0).rotation.z=t*sign*Math.PI/4;
   Object.assign(flange(g,sign*.18,.043,steel,.006).material,glass(.7));
  }
  post(g,.32,.2,.153,-.16);
 }
 const sept=group('Lambertson · two bores','lambert',[152.86,0,.043],[1,0,0]);
 for(const sign of sides){
  const pack=cut(group('Septum yoke','lambert',[0,0,0],null,sept),sign>0);
  box(pack,0,sign*.092+.01,0,.276,.075,1.678,navy);
  box(pack,0,.01+sign*.039,0,.26,.018,1.684,brass);
  box(pack,0,.01+sign*.03,0,.25,.006,1.68,steel);
  for(let i=0;i<12;i++)cut(rod(sept,.113*sign,.144,(i-5.5)*.144,.008,.009,silver),true);
 }
 post(sept,.36,.275,1.3,-.137);
 // The exposed web ends at z=4 mm. The observer can see the shielded
 // bore below it and the live upper channel across the full bend.
 box(sept,.08625,.01,0,.0945,.0024,1.68,0xb68344);
 cut(box(sept,-.04725,.01,0,.1725,.0024,1.68,0xb68344),true);
 box(sept,0,.020,0,.256,.014,1.66,cyan,glass(.17));
 for(const [i,[s,L]] of bends.entries()){
  if(i===0)continue;
  const g=group(i===1?'Reverse bend':'Final bend pair','reverseBend',arc.at(s),arc.dir(s));
  const color=i===1?0xac5342:0x1f699d;
  for(const sign of sides){
   const half=group('Pole pack','reverseBend',[0,0,0],null,g);
   box(half,0,.159*sign,0,.39,.076,L,color);
   box(half,0,.098*sign,0,.33,.046,L*.966,brass);
   box(half,0,.068*sign,0,.236,.022,L*.953,slate);
   for(const x of sides)rod(half,.14*x,.121*sign,0,.015,L+.04,silver,'z');
   cut(half,sign>0);
  }
  post(g,.29,.288,L*.67,-.217);
 }
 const active=group('Single selected bunch','through');
 const particles=channel(active,blue,215),glow=channel(active,0xffffff,160,.84,9),vectors=channel(active,0x008778,480);
 const rays=[common,arc].map(l=>trace(active,sample(l,0,l.C,550),blue,.69));
 // The second, unoccupied bore remains a neutral reference.
 const vacant=[common,arc].map(l=>trace(active,sample(l,10.8,16.25),0x597b91,.65));
 for(const [en,zh,line,u,id,ids]of [
  ['Straight bore','直通孔',common,12,'through','through lambert'],['K1 / K2','踢磁铁 K1、K2',common,1.95,'gap','overview gap'],
  ['K1','踢磁铁 K1',common,1.2,'kick'],['Q3','四极铁 Q3',common,10.6,'kick'],
  ['20 mm','竖直间隔 20 mm',arc,12,'lambert','kick lambert'],
  ['6.5°','隔板磁铁 6.5°',arc,13.59,'lambert','lambert overview'],
  ['Reverse bend','反向弯铁',arc,21.3,'reverseBend'],['12°','总偏角 12°',arc,32.5,'reverseBend','reverseBend closeArc'],
  ['36 mm','高度差 36 mm',arc,39.4,'closeArc']])mark(en,zh,line.at(u),id,ids||id);
 const coil=new kit.THREE.Color(brass);
 function update(id,f,s){
  active.visible=!!s;
  for(const panel of panels)panel.visible=!s;
  for(const g of parts)g.material.color.set(s?0x7494ad:brass).lerp(coil,s?.field??0);
  for(const g of fields)g.material.opacity=(s?.field??0)*.16;
  for(const m of [particles,glow,vectors]){m.visible=false;m.count=0;}
  for(const m of [...rays,...vacant])m.visible=false;
  if(!s)return;
  for(let j=0;j<2;j++){
   rays[j].visible=!!s.point&&s.route===[common,arc][j];
   vacant[j].visible=!!s.point&&!rays[j].visible;
  }
  const a=s.field;
  if(a>0&&s.i<3){
   const dots=[];
   for(const [c,L] of vertical.slice(0,2))for(let j=0;j<5;j++){
    const x=c+(j-2)*L*.168;
    for(let w=0;w<30;w++)dots.push([140+x,.042,-.135+.27*frac(w/30+f*2)]);
    for(const k of sides)for(let w=0;w<8;w++)dots.push([140+x+k*.003*w,.042,.136-.004*w]);
   }
   pulse(vectors,dots,.005*a);
  }
  if(!s.point)return;
  const size=clamp(s.distance*.0038,.00081,.018),cloud=series(188,(u,k)=>{
   const a=Math.max(0,s.s-u*size*14),rho=size*(.17+.93*(1-u))*Math.sin(k*11.44);
   return add(s.route.at(a),[0,rho*Math.sin(2.72*k),rho*Math.cos(2.72*k)]);
  });
  pulse(particles,cloud,size);pulse(glow,cloud.slice(0,143),size*1.57);
 }
 update('overview',0,null);return {update,particles,channels:[particles,glow,vectors]};
}
