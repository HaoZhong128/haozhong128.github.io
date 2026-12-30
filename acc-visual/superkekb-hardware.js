import {component} from './bepc-components.js';
import {ease,RING_LENGTH as C,mainRingPoint as ring,mainRingTangent as tangent,injectorPoint as lin,linac,hotGunPoint,driverPoint,drAt as dr,drBranchPoint as branch,pathTangent as dir,sign,sample,incomingPoint,BT,injectionPoint} from './superkekb-layout.js';
const gold=0xd99e4f,steel=0x849eb4,teal=0x46a8a3,maroon=0xb65b62;
export const RF_LAYOUT=[
 ['electron','ARES','Oho D4',.25-6/C,8,1.29],
 ['electron','SCC','Nikko D10',.75-6/C,4,1.86],
 ['electron','SCC','Nikko D11',.75+6/C,4,1.86],
 ['positron','ARES','Oho D5',.25+6/C,6,1.40],
 ['positron','ARES','Fuji D7',.5-5/C,8,.94],
 ['positron','ARES','Fuji D8',.5+11.8/C,8,1.35]
];
// The LER injection point on the near end of the Fuji straight is kept free.
const WIGGLERS=[['electron','Oho D5',.25+5/C],['positron','Oho D4',.25-5/C],['positron','Nikko D10',.75-5/C]];
export function apparatus(kit,groups,tube,label){
 const {THREE:T}=kit,cavities=[],wigglers=[],kickers=[],guns=[],quads=[],gates=[],arcs=[],stationGroups=[];
 const box=(g,c,x,y,z,a,b,d)=>kit.box(x,y,z,a,b,d,c,g);
 function place(parent,name,p,d){
  const g=new T.Group();g.name=name;g.userData.component=name;g.position.set(...p);
  g.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),new T.Vector3(...d).normalize());parent.add(g);return g;
 }
 function rim(g,x,r,w,c=steel){
  const mesh=new T.Mesh(new T.TorusGeometry(r,w,8,24),new T.MeshStandardMaterial({color:c,metalness:.6,roughness:.34}));
  mesh.rotation.y=Math.PI/2;mesh.position.x=x;g.add(mesh);return mesh;
 }
 function sleeve(g,x,r,l,color,opacity=.43){
  const shell=new T.Mesh(new T.CylinderGeometry(r,r,l,32,1,true,.55,Math.PI*1.45),
   new T.MeshStandardMaterial({color,side:T.DoubleSide,metalness:.55,roughness:.27,transparent:true,opacity,depthWrite:false}));
  shell.rotation.z=Math.PI/2;shell.position.x=x;g.add(shell);return shell;
 }
 function magnet(fn,t,parent,kind,scale){
  if(kind!=='rf')return component(kit,kind,parent,fn(t),dir(fn,t),scale);
  const g=place(parent,'rf',fn(t),dir(fn,t));g.scale.setScalar(scale);
  sleeve(g,0,.58,2.45,gold,.4);
  for(let j=-2;j<=2;j++){rim(g,.49*j,.55,.106,gold);rim(g,.49*j-.125,.33,.053,steel);}
  for(const x of [-1.25,1.25])rim(g,x,.33,.091,steel);
  box(g,steel,0,-.78,0,2.14,.12,1.1);box(g,steel,.12,.78,0,.44,.41,.39);
  return g;
 }
 for(const q of ['electron','positron']){
  const e=sign(q)>0,group=e?groups.her:groups.ler,fn=u=>ring(q,u);
  tube(fn,group,e?0x8bb5de:0xe69880,.095,680);
  // Four main bends. Straight sections contain only their own hardware.
  for(let j=0;j<4;j++)for(let i=0;i<17;i++){
   const u=j/4+((j%2?13:18)+(i+.5)*Math.PI*15/17)/C;
   const m=component(kit,i%4===1?'quadrupole':i%4===3?'bpm':'dipole',group,fn(u),tangent(q,u),.55);
   m.userData.ring=q;
  }
  for(const s of [-13,-8.7,8.7,13]){
   const g=component(kit,'quadrupole',groups.interaction,fn(s/C),tangent(q,s/C),.31);
   quads.push({g,q,s});
  }
  for(const [species,name,station,u,n,step] of RF_LAYOUT)if(species===q){
   const set=place(group,station,[0,0,0],[1,0,0]);stationGroups.push(set);
   for(let j=0;j<n;j++){
    const v=u+(j-(n-1)/2)*step/C,g=place(set,name,fn(v),tangent(q,v));
    if(name==='ARES'){
     // Open accelerating cell, coupling cell and offset storage cylinder.
     const k=step<1?.78:1;
     sleeve(g,0,.34,.60*k,gold,.6);for(const side of [-1,1])rim(g,side*.30*k,.33,.037,gold);
     kit.cylinder(0,.55,0,.16,.55*k,steel,g,'x');kit.cylinder(0,1.23,0,.42,.84*k,gold,g,'x');
     box(g,steel,0,.6,0,.15,.72,.16);
     for(const x of [-.37,.37])rim(g,x*k,.415,.029,steel).position.y=1.23;
     if(station!=='Fuji D7')box(g,steel,0,-.52,0,.83,.115,.86);
    }else{
     sleeve(g,0,.59,1.38,steel,.45);for(let j=-3;j<=3;j++)rim(g,j*.138,.39-.019*j*j,.063,0xe4b977);
     for(const side of [-1,1])rim(g,.70*side,.57,.044,steel);
     kit.cylinder(0,.725,0,.106,.57,0xb1c9db,g);
    }
    const marker=rim(g,0,.184,.038,teal);g.userData.station=station;
    cavities.push({q,g,u:v,name,station,marker});
   }
  }
  for(const [species,station,u] of WIGGLERS)if(q===species){
   const g=place(group,'wiggler',fn(u),tangent(q,u));g.userData.station=station;
   for(let j=0;j<18;j++)for(const k of [-1,1])box(g,k*(j%2?1:-1)>0?maroon:0x3f81ad,(j-8.5)*.41,k*.28,0,.37,.25,.51);
   for(const h of [-.49,.49])box(g,steel,0,h,0,7.8,.115,.83);
   wigglers.push(g);
  }
  if(!e)for(const dt of [-.008,0,.008])magnet(fn,.775+dt,group,'dipole',.29);
  const transfer=t=>incomingPoint(q,t),parent=groups.transport,L=BT[q].length;
  tube(transfer,parent,e?0x8bb5de:0xe69880,.078,200);
  for(const arc of BT[q].arcs){
   for(const k of (arc.i===0?[.92]:[.23,.77])){
    const g=magnet(transfer,(arc.s+arc.length*k)/L,parent,'dipole',arc.i===0?.105:Math.min(.31,arc.length*.13));
    g.userData.arc=arc.i;arcs.push({q,i:arc.i,g});
   }
  }
  for(const s of [3.7,6,13.2,BT[q].arcs[3].s+BT[q].arcs[3].length+1.3,BT[q].arcs[4].s-1.7])magnet(transfer,s/L,parent,s===6?'bpm':'quadrupole',.32);
  for(const j of [-1,1])for(const k of [-1,0,1]){
   const g=place(parent,'kicker',injectionPoint(q,3.32*j+k*.38),[-sign(q),0,0]);
   for(const side of [-1,1]){
    box(g,0x7752aa,0,.32*side,0,.336,.15,.73);
    box(g,gold,0,.213*side,0,.323,.058,.533);
   }
   g.userData.bank=j<0?'upstream':'downstream';kickers.push({q,j,g});
  }
  // Aperture spans the circulating centreline and the transient bump.
  const blade=place(parent,'septum',injectionPoint(q,-.46,.402),[-sign(q),0,0]);
  box(blade,0xcd9141,0,0,0,1.24,.27,.024);
  for(const h of [-.195,.195])box(blade,0x9b73b3,0,h,sign(q)*.11,1.26,.066,.238);
  for(const s of [-2.19,1.13,2.2]){
   const g=place(parent,'quad-injection',injectionPoint(q,s,.15),[-sign(q),0,0]);
   for(const k of [-1,1]){
    box(g,maroon,0,k*.32,0,.57,.125,1.13);box(g,gold,0,k*.20,0,.53,.078,.72);
    box(g,maroon,0,0,k*.55,.57,.62,.115);
   }
  }
  label(e?'HER · e⁻ · 7 GeV':'LER · e⁺ · 4 GeV',e?'HER · 电子 · 7 GeV':'LER · 正电子 · 4 GeV',fn(e?.697:.296),group,['overview','rings']);
 }
 // The two sources share the J-arc. Cathode emission and the hot filament
 // originate on distinct lines before a switching magnet.
 tube(lin,groups.linac,steel,.088,265);tube(hotGunPoint,groups.linac,0xa59583,.088,60);
 for(const hot of [false,true]){
  const path=hot?hotGunPoint:lin,t=hot?0:.025;
  const g=place(groups.linac,hot?'thermionic':'RF-photocathode',path(t),dir(path,t));
  sleeve(g,.59,.69,1.94,steel);const cath=kit.cylinder(-.032,0,0,.31,.064,0xc48342,g,'x');
  if(hot)for(let i=0;i<5;i++)rim(g,-.03-i*.062,.214,.037,gold);
  for(const x of [.4,.76,1.12])rim(g,x,.38,.079,hot?steel:gold);
  guns.push({g,cath});
 }
 const laser=kit.line([[-1.37,1.36,0],[0,0,0]],0xa571ce,guns[0].g,.91);
 const light=kit.particles(1,.073,0xa571ce,guns[0].g);
 for(const t of [.052,.126,.144,.162,.18,.198,.411,.434,.455,.478,.621,.635,.824,.849,.874,.899,.924,.949,.972]){
  magnet(lin,t,groups.linac,'rf',.46);
 }
 for(let j=0;j<8;j++)magnet(lin,.22+(j+.5)*.16/8,groups.linac,'dipole',.36);
 for(const t of [.112,.211,.392,.807,.991])magnet(lin,t,groups.linac,'quadrupole',.395);
 const target=place(groups.linac,'target',lin(.51),dir(lin,.51));
 // A physical through-hole on the HER axis remains visible in both modes.
 const face=new T.Shape();face.moveTo(-.61,-.53);face.lineTo(.61,-.53);face.lineTo(.61,.79);face.lineTo(-.61,.79);face.closePath();
 const hole=new T.Path();hole.absarc(0,0,.138,0,Math.PI*2,true);face.holes.push(hole);
 const plate=new T.Mesh(new T.ExtrudeGeometry(face,{depth:.137,bevelEnabled:false,curveSegments:24}),new T.MeshStandardMaterial({color:0xbc8e67,metalness:.62,roughness:.48}));plate.rotation.y=Math.PI/2;plate.position.x=-.0685;target.add(plate);
 rim(target,-.078,.138,.014,steel);rim(target,-.073,.119,.015,gold).position.y=.36;
 tube(t=>driverPoint(.472+.038*t),groups.linac,steel,.055,25);
 const capture=place(groups.linac,'FC',lin(.511),dir(lin,.511));
 for(let i=0;i<8;i++)rim(capture,.115+i*.135,.555-i*.027,.052,0xb76d50);
 for(let i=0;i<13;i++)rim(capture,1.36+i*.219,.51,.049,i<2?gold:teal);
 sleeve(capture,2.72,.304,2.27,0xd2ab68);
 for(const t of [.545,.553,.565,.573]){
  const g=place(groups.linac,'charge-separator',lin(t),dir(lin,t));
  for(const k of [-1,1]){
   box(g,0x366b94,0,0,k*.53,.69,1.31,.19);
   box(g,gold,0,0,k*.37,.53,.97,.11);
  }
  box(g,steel,0,.746,0,.73,.162,1.28);
 }
 tube(t=>addY(lin(.541+.035*t),.241*Math.sin(Math.PI*t)**2),groups.linac,teal,.075,54);
 tube(t=>addY(lin(.541+.023*t),-1.62*ease(t)),groups.linac,steel,.088,48);
 const collector=place(groups.linac,'electron-stop',addY(lin(.564),-1.62),dir(lin,.564));
 box(collector,steel,.28,0,0,.51,.77,.74);
 function addY(p,y){return [p[0],p[1]+y,p[2]];}
 for(let j=0;j<7;j++)magnet(lin,.581+j*.005,groups.linac,'quadrupole',.22);
 tube(dr,groups.damping,0xc0a47d,.105,200);
 for(const which of ['in','out']){
  const path=t=>branch(which,t);tube(path,groups.damping,0xb3bec8,.105,120);
  for(const t of [.085,.31,.735,.90])magnet(path,t,groups.damping,'dipole',.355);
  for(const t of [.195,.634])magnet(path,t,groups.damping,'quadrupole',.34);
  const station=magnet(path,which==='in'?.425:.54,groups.damping,'rf',.425);station.userData.unit=which==='in'?'ECS':'BCS';
 }
 for(const u of [0,.5])for(let j=u===0?0:2;j<10;j++)magnet(dr,u+.209+(j+.5)*.029,groups.damping,j%3===1?'quadrupole':'dipole',.33);
 for(const u of [.026,.065,.653,.692])gates.push({u,g:magnet(dr,u,groups.damping,'kicker',.36)});
 for(const u of [.11,.17,.535,.6])magnet(dr,u,groups.damping,u===.535||u===.6?'rf':'quadrupole',.43);
 label('RF photocathode','射频光阴极',lin(.025),groups.linac,['electron']);
 label('Thermionic gun','热阴极电子枪',hotGunPoint(0),groups.linac,['positron']);
 label('W · 3.5 mm offset','钨靶 · 偏置 3.5 mm',lin(.51),groups.linac,['positron','acceleration']);
 label('FC · solenoid','磁通集中器与螺线管',lin(.529),groups.linac,['positron']);
 label('180° J-arc','180° 回转弧',lin(.30),groups.linac,['electron','positron','acceleration']);
 label('ECS · energy spread','ECS · 能散压缩',branch('in',.425),groups.damping,['damping']);
 label('BCS · bunch length','BCS · 束长压缩',branch('out',.54),groups.damping,['damping']);
 label('DR · 1.1 GeV','阻尼环 · 1.1 GeV',dr(.35),groups.damping,['overview','damping']);
 label('Linac · J','直线加速器 · J 形',lin(.165),groups.linac,['overview','acceleration']);
 label('TSUKUBA · Belle II','筑波 · Belle II',[0,7,-43],groups.interaction,['overview','rings']);
 label('FUJI · separated crossing','Fuji · 分层交叉',[0,1.6,40.65],groups.transport,['overview','injection','rings']);
 label('NIKKO · SCC','Nikko · 超导腔',ring('electron',.736),groups.her,['rings']);
 label('OHO · ARES','Oho · ARES 腔',ring('electron',.232),groups.her,['rings']);
 return {cavities,wigglers,arcs,kickers,guns,target,light,laser,quads,gates};
}
