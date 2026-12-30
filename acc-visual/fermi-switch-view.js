import {lerp,clamp,mul,add} from './fermi-time.js';
import {spreader,dumps,stations,armament,selection} from './fermi-switch.js';
import {tools,series,colors,sides} from './fermi-hardware.js';
const {navy,steel,slate,silver,brass,orange,violet,teal,blue,cyan}=colors;
export function buildSwitch(kit,mark){
 const {group,box,rod,flange,shell,post,channel,pulse,trace,glass}=tools(kit,kit.equipment);
 const coils=[],windows=[],roofs=[],faces=[];
 function dipole(m,i,bend){
  const id=bend?i===0?'dump1':i===1?'peel':'dump2':i<2?'split':i<4?'secondLine':'firstLine';
  const g=group((bend?'B':'D')+(i+1),id,m.point,m.line.dir(m.s));
  const w=bend?.66:.453,L=m.L;
  post(g,.268,w*.85,L*.78,-.242);
  const slab=box(g,0,0,0,w*.65,.145,L*.94,cyan,glass(.08));windows.push(slab);
  const poles=[];
  for(const a of sides){
   const unit=group('Magnet yoke',id,[0,0,0],null,g);
   box(unit,0,a*.19,0,w,.092,L,navy);
   poles.push(box(unit,0,a*.125,0,w*.91,.053,L*.955,brass));
   box(unit,0,a*.087,0,w*.66,.031,L*.89,steel);
   for(const k of sides){
    rod(unit,k*w*.4,a*.146,0,.016,L*1.02,silver,'z');
    for(const z of [-.36,0,.36])rod(unit,k*w*.39,a*.241,z*L,.016,.017,steel);
   }
   if(a===1)roofs.push(unit);
  }
  coils.push(poles);
 }
 stations.split.forEach((m,i)=>dipole(m,i,false));stations.dump.forEach((m,i)=>dipole(m,i,true));
 // Shared vacuum tubes use the common part only once. Magnets at the
 // two Y junctions have open-sided pole gaps for both reference orbits.
 function conduit(r,a,b,id,radius){
  const g=group('Transport chamber',id);
  const points=series(Math.ceil((b-a)*20)+1,t=>r.at(lerp(a,b,t)));
  const pipe=kit.pipe(points,radius,steel,g);Object.assign(pipe.material,glass(.24));
 }
 const fork=spreader[1].bends[2][0]-.435;
 conduit(spreader[0],0,spreader[0].C,'firstLine',.042);
 conduit(spreader[1],fork,spreader[1].C,'secondLine',.042);
 const [d1,d2]=dumps,join=d2.bends[0][0]+d2.bends[0][1]/2,flareLength=2.36;
 conduit(d1,0,d1.C-d2.C+join,'dump1',.035);
 conduit(d2,0,d2.C-flareLength,'dump2',.035);
 // Horizontal spreading in the last field-free drift. The display scale of
 // the fan is independent of the beam width upstream.
 const flare=group('Final drift','dump2',d2.at(d2.C-flareLength/2),d2.dir(d2.C));
 const tube=shell(flare,.035,flareLength,steel,.28),p=tube.geometry.attributes.position;
 tube.name='Dump · horizontal aperture';
 for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1+2.4*(p.getZ(i)/flareLength+.5)));
 tube.geometry.computeVertexNormals();
 for(const u of [0,.33,.67,1])flange(flare,(u-.5)*flareLength,.035,teal,.003).scale.x=1+2.4*u;
 for(const z of [-2,-1]){
  const g=group('Straight photon exit','peel',[271,0,z],[1,0,0]);
  shell(g,.028,8,steel,.21);flange(g,3.71,.037,teal,.005);
 }
 const qset=[...armament];
 for(const [line,list]of [[spreader[0],[1.06,2.23,5.45,6.68,9.37,10.66,18.58,20.47,24.88,28.5,29.39]],[spreader[1],[16.56,19.05,20.19,22.69,28.27,29.44]]]){
  for(const s of list)qset.push({line,s,kind:'Q'});
 }
 for(const [i,{line,s,kind}]of qset.entries()){
  const quad=kind==='Q',id=i<armament.length?'dump2':line===spreader[1]?'secondLine':'firstLine';
  const g=group(quad?'Quadrupole':'Steering corrector',id,line.at(s),line.dir(s));
  const L=quad?.285:.116;
  for(const a of sides){
   faces.push(box(g,a*.118,0,0,.05,.249,L,quad?i%2?teal:0x396fa6:brass));
   const cap=box(g,0,a*.121,0,.237,.044,L,slate);
   if(a>0)roofs.push(cap);
   for(const b of sides){
    const shoe=box(g,a*.071,b*.071,0,.054,.053,L+.022,brass);
    shoe.rotation.z=Math.PI/4;if(b>0)faces.push(shoe);
   }
  }
  for(const a of sides)faces.push(flange(g,a*(L/2+.034),.056,steel,.007));
  if(quad)post(g,.34,.235,.141,-.163);
 }
 const absorber=group('Main dump','dump2',stations.dumpEnd,dumps[1].dir(dumps[1].C));
 post(absorber,.264,.68,1.48,-.388);
 for(let j=0;j<16;j++)rod(absorber,0,0,.068+j*.083,.071+.012*j,.068,j%2?slate:navy,'z');
 for(const sign of sides)for(const x of sides)rod(absorber,sign*.226,x*.209,.68,.029,1.47,brass,'z');
 shell(absorber,.354,1.61,silver,.22).position.z=.697;
 for(const z of [-.083,.286,1.032,1.486])flange(absorber,z,.354,teal,.018);
 for(const m of absorber.children)if(m.isMesh&&m.position.y>-.012&&!m.material.transparent)faces.push(m);
 let cut=null;
 const active=group('Selected pulse','split'),electrons=channel(active,blue,210,1,14),glow=channel(active,0xffffff,141,.82,10);
 const first=channel(active,cyan,180),a=channel(active,orange,188),b=channel(active,violet,188),shower=channel(active,orange,155);
 const routes=[...spreader,...dumps].map(r=>trace(active,series(327,t=>r.at(t*r.C)),blue,.64));
 const tags=[
 ['D1 / D2','共用弯铁 D1、D2',spreader[1].at(6),'split','split overview'],
 ['FEL-1 · −2 m','FEL-1 · 偏移 −2 m',spreader[0].at(27),'firstLine','firstLine selector'],
 ['B1 · 15.7°','B1 · 15.7°',stations.dump[0].point,'dump1'],
 ['D3 / D4','近端磁铁 D3、D4',stations.split[2].point,'selector','selector split'],
 ['FEL-2 · −1 m','FEL-2 · 偏移 −1 m',spreader[1].at(17),'secondLine','selector secondLine'],
 ['B2 · 15.7°','B2 · 15.7°',stations.dump[1].point,'peel'],
 ['B3 · 31.4°','B3 · 31.4°',stations.dump[2].point,'dump2','dump1 dump2'],
 ['B4 · 31.4°','B4 · 31.4°',stations.dump[3].point,'dump2','dump1 dump2'],
 ['Main dump','主收集器',stations.dumpEnd,'dump2','overview dump1 dump2']
 ];
 for(const args of tags)mark(...args);
 const copper=new kit.THREE.Color(brass);
 const channels=[electrons,glow,first,a,b,shower];
 const model={active,channels,electrons,on:selection[0],update(id,f,s){
  const overview=id==='overview',which=s?.line||(['seed1','shear','seed2','echo','harmonic','radiator1','gain1'].includes(id)?1:2),pick=selection[which-1];
  model.on=pick;
  const open=!!s;
  if(open!==cut){
   for(const {material:m}of faces){
    Object.assign(m,{transparent:open,depthWrite:!open,opacity:open?.21:1});
    m.needsUpdate=true;
   }
   cut=open;
  }
  active.visible=!!s;for(const o of roofs)o.visible=!s||id==='selector';
  for(let i=0;i<coils.length;i++){
   const selected=i>=6?i>7||i-5===which:pick.includes(i);
   const intensity=i<2||i>=6?+selected:i<4?s?.change??+selected:1-(s?.change??(which-1));
   for(const o of coils[i])o.material.color.set(overview?brass:slate).lerp(copper,intensity);
   windows[i].material.opacity=s?.028+intensity*.264:.016;windows[i].material.color.set(i<6?cyan:orange);
  }
  for(const m of channels){m.visible=false;m.count=0;}
  routes.forEach((l,i)=>{l.visible=s?.route===[...spreader,...dumps][i];});
  if(!s?.point)return;
  const {route:r,point:p,distance:d}=s;
  const radius=clamp(d*.004,.006,.035);
  if(!s.stopped){
   const cloud=series(150,(u,j)=>{
    const a=Math.max(0,s.s-u*radius*22),[tx,,tz]=r.dir(a);
    const spread=s.photons ? .084*clamp(1-(r.C-a)/flareLength):0;
    const core=radius*Math.exp(-7*u),w=(core+spread)*Math.cos(j*2.7);
    return add(r.at(a),[-tz*w,core*Math.sin(j*2.7),tx*w]);
   });
   pulse(electrons,cloud,radius);pulse(glow,cloud.slice(0,140),radius*1.55);
  }
  if(s.photons){
   const x=s.photons[0],one=which===1;
   if(s.s<8.8||id==='dump2'&&f>.76){
    const cloud=sign=>series(132,(u,j)=>[Math.max(267,x-u*Math.min(1.18,d*.19)),sign*.014+.0026*Math.sin(2.44*j),which-3+.003*Math.cos(j*3.1)]);
    if(one)pulse(first,cloud(0),radius*.73);
    else {pulse(a,cloud(-1),.0062);pulse(b,cloud(1),.0062);}
   }
   if(s.stopped&&s.shower>0){
    const v=s.shower,t=r.dir(r.C);
    pulse(shower,series(140,(u,j)=>add(add(p,mul(t,.034+v*u*1.18)),[.145*u*v*Math.sin(j*2.6),.158*u*v*Math.cos(j*3),0])),.018);
   }
  }
 }};
 model.update('overview',0,null);return model;
}
