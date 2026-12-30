import {KOTO,KOTO_CELLS,kotoPoint,kotoState} from './jparc-koto.js';

const TAU=Math.PI*2;
const steel=0x7893a9,dark=0x324f69,copper=0xc36a37,brass=0xc59338,cyan=0x338e9d;
const color={proton:0xef6a16,kl:0x682fbb,neutron:0x526372,gamma:0xf58a05,
 'charged+':0xc92154,'charged-':0x065ec9,halo:0x58849b};
const stages=['target','neutral','decay','clusters','vertex','veto'];
const clamp=x=>Math.max(0,Math.min(1,x));

function tools(T){
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,9);
 const rod=new T.CylinderGeometry(1,1,1,10);
 const disk=new T.TorusGeometry(1,.052,6,40);
 const o=new T.Object3D(),dir=new T.Vector3(),up=new T.Vector3(0,1,0),m=new T.Matrix4(),c=new T.Color();
 function add(parent,name,obj=new T.Group()){
  obj.name=name;parent.add(obj);return obj;
 }
 function batch(parent,name,n,geometry=cube,order=0,opacity=1){
  const mat=order?new T.MeshBasicMaterial({depthTest:false,depthWrite:false,transparent:true,toneMapped:false,opacity}):
   new T.MeshStandardMaterial({roughness:.43,metalness:.27,transparent:true,opacity,depthWrite:opacity>=.95});
  const mesh=add(parent,name,new T.InstancedMesh(geometry,mat,n));mesh.count=0;mesh.renderOrder=order;
  if(order){mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);}
  return mesh;
 }
 function put(mesh,p,d,col,rz=0){
  o.position.fromArray(p);o.scale.fromArray(d);o.rotation.set(0,0,rz);o.updateMatrix();
  write(mesh,o.matrix,col);
 }
 function write(mesh,matrix,col){mesh.setMatrixAt(mesh.count,matrix);mesh.setColorAt(mesh.count++,c.set(col));}
 function connect(mesh,a,b,r,col){
  dir.fromArray(b).sub(o.position.fromArray(a));const length=dir.length();
  if(length<1e-8)return;
  o.position.addScaledVector(dir,.5);o.scale.set(r,length,r);o.quaternion.setFromUnitVectors(up,dir.normalize());
  o.updateMatrix();write(mesh,o.matrix,col);
 }
 function mark(mesh,p,r,col){m.makeScale(r,r,r).setPosition(...p);write(mesh,m,col);}
 function pipe(parent,name,r,a,b,col,alpha=.17){
  const geo=new T.CylinderGeometry(r,r,b-a,48,1,true);geo.rotateX(TAU/4);
  const mesh=batch(parent,name,1,geo,0,alpha);
  mesh.material.side=T.DoubleSide;mesh.material.forceSinglePass=true;
  put(mesh,[0,0,(a+b)/2],[1,1,1],col);
  return mesh;
 }
 function alpha(mesh,a){mesh.material.opacity=a;mesh.material.depthWrite=a>=.95;mesh.visible=a>0;}
 return {T,cube,sphere,rod,disk,add,batch,put,write,connect,mark,pipe,alpha};
}

function target(g,frame){
 const {add,batch,put,connect,pipe,alpha}=g;
 const body=add(frame,'T1');body.userData.chapter='target';
 // Split, water-cooled fixed target. The two rows have a staggered seam
 // and each has six gold sections. Fine transverse features are enlarged.
 const blocks=batch(body,'Gold segments',12),lower=batch(body,'Cu cooling block',1),upper=batch(body,'Cu cutaway',1);
 const coolant=batch(body,'Water channels',12,g.rod),joints=batch(body,'Cooling manifold',12,g.rod);
 for(const sign of [-1,1]){
  put(sign>0?upper:lower,[0,.019*sign,0],[.087,.025,.075],copper);
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.011;
   put(blocks,[x,sign*.00315+.001*(i-2.5)/6,0],[.011-(i===0||i===5?0:.00022),.006,.014],i%2?0xf9bd29:0xe79806);
   const p=[-.045,sign*.018,(i-2.5)*.011];
   connect(coolant,p,[.045,p[1],p[2]],.0029,cyan);
   connect(joints,p,[-.061,p[1]*1.09,p[2]],.0033,steel);
  }
 }
 const axis=add(body,'Primary line');axis.rotation.y=TAU/4;
 pipe(axis,'Incident pipe',.013,-.7,-.078,steel);
 pipe(axis,'Straight primary continuation',.026,.15,36,steel,.26);
 const braces=batch(axis,'Primary flange',10,new g.T.TorusGeometry(.031,.005,6,30));
 for(const z of [.16,.22,.78,1.3,2.1,3.8,5.6,8.4,12,17])put(braces,[0,0,z],[1,1,1],dark);
 return stage=>{
  alpha(upper,stage==='target'?.13:.84);alpha(lower,.86);alpha(coolant,stage==='target'?.45:.76);
 };
}

function transport(g,line){
 const {batch,put,pipe,T,alpha}=g;
 const body=g.add(line,'Neutral beamline');body.userData.chapter='neutral';
 pipe(body,'Neutral vacuum duct',.065,.247,6.4,steel);
 pipe(body,'Entrance channel',.052,10.5,11.38,steel);
 pipe(body,'Exit window',.06,20,20.54,steel);
 const windows=batch(body,'Beam windows',4,new T.CylinderGeometry(.065,.065,1,32).rotateX(TAU/4),0,.38);
 for(const [s,t] of [[.247,.008],[3.097,.0002],[6.4,.0001],[20,.000125]])
  put(windows,[0,0,s+t/2],[1,1,t],steel);
 const lead=batch(body,'Pb absorber',1,g.cube,0,.68);
 put(lead,[0,0,KOTO.lead+.035],[.28,.28,.070],0x52667b);
 const ports=batch(body,'Neutral flanges',9,new T.TorusGeometry(.073,.012,6,28));
 for(const s of [.247,1.5,3.097,3.7,3.82,5.51,6.4,10.62,20.05])put(ports,[0,0,s],[1,1,1],dark);
 const cuts=[];
 // The transverse aperture changes along each collimator. Each segment has
 // two side walls, a floor and a translucent lid, leaving the central ray open.
 function collimator(name,z,length,inlet,exit,n){
  const root=g.add(body,name),walls=batch(root,'Iron and tungsten',n*3),lid=batch(root,'Access cutaway',n);
  const feet=batch(root,'Supports',n);
  cuts.push(lid);
  for(let i=0;i<n;i++){
   const r=inlet+(exit-inlet)*i/(n-1),h=.21-r,at=z+(i+.5)*length/n;
   const tint=i===0||i===n-1?0x4c6077:i%2?0x8298ab:0x6a8398;
   const span=length/n-.005;
   for(const sign of [-1,1]){
    put(walls,[sign*(r+h/2),0,at],[h,2*r,span],brass);
    put(sign>0?lid:walls,[0,sign*(r+h/2),at],[.42,h,span],tint);
   }
   put(feet,[0,-.255,at],[.48,.08,span*.7],dark);
  }
 }
 collimator('C1',KOTO.first,4,.023,.036,10);
 collimator('C2',KOTO.second,5,.032,.04,12);
 const yoke=batch(body,'Sweeper',5),coils=batch(body,'Sweeper coils',14);
 const middle=KOTO.sweep+.75;
 for(const sign of [-1,1]){
  put(yoke,[0,sign*.32,middle],[.88,.18,1.5],0x34688f);
  put(yoke,[0,sign*.204,middle],[.69,.06,1.47],steel);
  for(let i=0;i<7;i++)put(coils,[0,sign*.139,middle+(i-3)*.204],[.67,.054,.184],copper);
 }
 put(yoke,[-.39,0,middle],[.086,.49,1.5],dark);
 return stage=>{
  const active=stage==='neutral';
  for(const lid of cuts)alpha(lid,active?.075:.68);
  alpha(yoke,active?.33:.92);alpha(coils,active?.41:.87);alpha(lead,active?.53:.91);
 };
}

function detector(g,line){
 const {T,add,batch,put,pipe,alpha}=g;
 const body=add(line,'KOTO detector');body.position.z=KOTO.front;body.userData.chapter='decay';
 const zPlane=KOTO.csi-KOTO.front;
 const vessel=pipe(body,'Vacuum decay vessel',1.72,.8,7.27,steel,.065);
 const rims=batch(body,'Vessel ribs',7,new T.TorusGeometry(1.72,.035,6,72));
 for(const z of [.8,1.04,2.4,3.94,5.37,7.03,7.27])put(rims,[0,0,z],[1,1,1],dark);
 const shells=[];
 function barrel(name,r0,r1,start,end,n,colors){
  const shell=add(body,name);
  const sector=new T.BoxGeometry(),v=sector.attributes.position;
  for(let i=0;i<v.count;i++){
   const r=v.getX(i)>0?r1:r0;
   v.setY(i,v.getY(i)*r/r0);
  }
  sector.computeVertexNormals();
  const back=batch(shell,name+' lower',n,sector),cover=batch(shell,name+' upper',n,sector);
  const radius=(r0+r1)/2;
  for(let i=0;i<n;i++){
   // Centre panels on the cardinal axes so the chosen veto photon actually
   // strikes an inner-barrel panel, rather than a seam between two panels.
   const a=i*TAU/n;
   put(Math.sin(a)>.02?cover:back,[radius*Math.cos(a),radius*Math.sin(a),(start+end)/2],
    [r1-r0,2*r0*Math.tan(Math.PI/n)*.984,end-start],colors[i%colors.length],a);
  }
  shells.push({back,cover});
 }
 barrel('Front barrel',.33,.84,-.37,2.76,32,[0x498899,0x68aab0]);
 barrel('Main barrel',1.015,1.49,1.21,6.92,48,[0x487994,0x325c76,0x678fac]);
 barrel('Inner barrel',KOTO.ibRadius,.972,2.99,5.49,32,[0x459e95,0x73beb6]);
 barrel('Outer edge veto',.935,1.008,zPlane,zPlane+.51,48,[brass,copper]);
 const ucv=batch(body,'UCV',12),ncc=batch(body,'NCC',64);
 for(let i=0;i<12;i++)put(ucv,[(i-5.5)*.024,0,-.92],[.023,.285,.001],cyan);
 for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
  const x=(i+.5)*.073,y=(j+.5)*.073;
  if(Math.max(Math.abs(x),Math.abs(y))<.09||Math.hypot(x,y)>.31)continue;
  put(ncc,[x,y,2.28],[.071,.071,.45],(i+j)%2?brass:copper);
 }
 const cv=batch(body,'CV layers',96);cv.userData.chapter='veto';
 for(let plane=0;plane<2;plane++)for(let i=-18;i<18;i++){
  const y=(i+.5)*.05,halfWidth=Math.sqrt(.92**2-y*y);
  const z=zPlane-.31+.19*plane;
  const strip=(x,w)=>put(cv,plane?[y,x,z]:[x,y,z],plane?[.047,w,.004]:[w,.047,.004],plane?cyan:0x59ac9d);
  if(Math.abs(y)<.1){for(const sign of [-1,1])strip(sign*(halfWidth+.075)/2,halfWidth-.075);}
  else strip(0,halfWidth*2);
 }
 const csi=batch(body,'CsI',KOTO_CELLS.length);csi.userData.chapter='clusters';
 for(const c of KOTO_CELLS){
  const alternate=(Math.round((c.x+c.y)/c.size)&1)!==0;
  put(csi,[c.x,c.y,zPlane+.25],[c.size*.957,c.size*.957,.5],
   c.size<.05?(alternate?0x7bbec9:0x60a9bc):(alternate?0x486f93:0x5a87a5));
 }
 const rails=batch(body,'Readout bands',2,new T.TorusGeometry(.947,.027,6,72));
 for(const z of [zPlane-.025,zPlane+.53])put(rails,[0,0,z],[1,1,1],dark);
 const collars=batch(body,'Downstream collars',16);
 for(const at of [7.54,8.83,10.4,10.58]){
  for(const sign of [-1,1]){
   put(collars,[0,.178*sign,at],[.52,.146,.11],dark);
   put(collars,[.178*sign,0,at],[.146,.21,.11],brass);
  }
 }
 pipe(body,'Decay channel',.10,6.66,10.65,steel);
 const bhpv=batch(body,'BHPV',16),lead=batch(body,'BHPV converters',16);
 bhpv.userData.chapter='veto';
 for(let i=0;i<16;i++){
  const z=KOTO.bhpvZ+i*.363;
  put(bhpv,[0,0,z+.161],[.34,.34,.31],i%2?0x72b5c2:0x97c8d0);
  put(lead,[0,0,z],[.35,.35,.011],dark);
 }
 return stage=>{
  const front=stage==='clusters',inside=front||stage==='vertex'||stage==='decay'||stage==='veto';
  for(const {back,cover} of shells){
   alpha(back,front?.022:inside?.29:.82);alpha(cover,front?0:inside?.033:.48);
  }
  alpha(vessel,inside?.019:.11);alpha(rims,front?.063:inside?.26:.61);
  alpha(ucv,front?0:inside?.14:.47);alpha(ncc,front?0:inside?.14:.8);
  alpha(cv,front?.009:inside?.07:.45);alpha(csi,front?.99:inside?.74:.94);
  alpha(bhpv,.61);alpha(lead,.85);
 };
}

function animation(g,frame,line){
 const {T,add,batch,put,mark,connect}=g;
 const root=add(frame,'KOTO event');
 const local=add(line,'KOTO detector response');
 const dynamic=[];
 function layer(parent,name,n,geometry,order,alpha=1){
  const m=batch(parent,name,n,geometry,order,alpha);dynamic.push(m);return m;
 }
 const beads=layer(root,'KOTO particles',16,g.sphere,76);
 const outline=layer(root,'Particle outlines',16,g.sphere,75,.93);
 const halo=layer(root,'Particle halos',16,g.sphere,74,.21);
 const trails=layer(root,'Flight paths',48,g.rod,50,.9);
 const borders=layer(root,'Flight outlines',48,g.rod,49,.86);
 const showers=layer(local,'CsI readout',140,g.cube,60);
 const impact=layer(local,'CsI arrivals',2,g.disk,58);
 const centers=layer(local,'Cluster centers',2,g.disk,65);
 const centroid=layer(local,'Centroids',2,g.sphere,66);
 const trial=layer(root,'Trial projection',2,g.rod,55,.52);
 const fit=layer(root,'Reconstructed photons',2,g.rod,58);
 const vertex=layer(root,'Fitted decay point',1,g.sphere,68);
 const momentum=layer(root,'Transverse momentum',1,g.rod,69);
 const tip=layer(root,'Transverse momentum arrow',1,new T.ConeGeometry(.047,.125,12),70);
 const veto=layer(root,'Veto pulses',2,g.sphere,76);
 const rings=layer(local,'Veto rings',2,g.disk,72);
 const flash=layer(root,'Target flash',1,g.sphere,79,.35);
 const warm=new T.Color(0xffcb45),hot=new T.Color(0xc32915),mix=new T.Color();
 function stroke(a,b,r,c){
  connect(borders,a,b,r*1.65,0xffffff);connect(trails,a,b,r,c);
 }
 function fly(s){
  const close=s.stage==='target',transport=s.stage==='neutral';
  const size=close?.0023+Math.min(.018,Math.abs(s.head[0])*.016):transport?.04:.051;
  for(const p of s.particles){
   const main=p.kind==='kl'||p.kind==='proton';
   const radius=size*(main?1:p.from?.77:.43);
   const tint=color[p.kind];
   mark(beads,p.p,radius,tint);mark(outline,p.p,radius*1.2,0xffffff);mark(halo,p.p,radius*1.83,tint);
   if(p.from)stroke(p.from,p.p,.015,tint);
   else if(p.kind==='proton')stroke([Math.max(-.7,p.p[0]-.32),0,0],p.p,size*.31,tint);
   else if(p.kind==='kl'){
    const start=close?0:transport?Math.max(0,s.s-2):Math.max(s.background?KOTO.front+2.55:KOTO.exit,s.s-2);
    stroke(kotoPoint(start),p.p,size*.29,tint);
   }else if(close)stroke([0,0,0],p.p,size*.12,tint);
  }
  if(close&&s.progress>=.4&&s.progress<.46)
   mark(flash,[0,0,0],.004+.028*(s.progress-.4)/.06,0xff9200);
  if(transport){
   // Sample the same motion as the beads so the swept tracks bend only in
   // the dipole. Keep these trails visible briefly as the charges leave.
   const end=Math.min(s.s,14.799),begin=Math.max(2,s.s-2.85);
   if(begin<end){
    let prev=null;
    for(let i=0;i<=12;i++){
     const u=begin+(end-begin)*i/12;
     const charged=kotoState('neutral',(u-2)/18).particles.filter(p=>p.kind.startsWith('charged'));
     if(prev)charged.forEach((p,j)=>stroke(prev[j].p,p.p,.007,color[p.kind]));
     prev=charged;
    }
   }
  }
 }
 function response(s){
  const bg=s.background,z=KOTO.csi;
  for(const h of s.deposits){
   if(s.stage==='decay'||bg)stroke(s.origin,kotoPoint(z,h.x,h.y),.012,color.gamma);
   if(!s.records.length)mark(impact,[h.x,h.y,z-.013],.059,color.gamma);
  }
  for(const r of s.records){
   const cell=KOTO_CELLS[r.channelId],energy=(r.adc-KOTO.pedestal)*KOTO.gainMeV;
   const w=cell.size*.956;
   put(showers,[cell.x,cell.y,z-.005],[w,w,.008],mix.copy(warm).lerp(hot,clamp(Math.sqrt(energy/75))));
  }
  for(const h of s.clusters){
   const center=[h.x,h.y,z-.013];
   mark(centers,center,.095,0x263e65);mark(centroid,center,.011,0xffffff);
  }
  if(s.stage==='vertex'&&!s.fit){
   const at=kotoPoint(KOTO.front+s.trial.z);
   mark(vertex,at,.055,0x566195);
   for(const h of s.clusters)connect(trial,at,kotoPoint(z,h.x,h.y),.012,0x566195);
  }
  if(s.fit){
   const at=kotoPoint(KOTO.front+s.fit.z),tint=bg?0xbf284b:0x007e89;
   for(const h of s.clusters)connect(fit,at,kotoPoint(z,h.x,h.y),.016,tint);
   mark(vertex,at,.058,tint);
   const end=kotoPoint(KOTO.front+s.fit.z,.0022*s.fit.pxMeV,.0022*s.fit.pyMeV);
   connect(momentum,at,end,.019,0x7044bd);
   const delta=new T.Vector3(...end).sub(new T.Vector3(...at)).normalize();
   const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta);
   g.write(tip,new T.Matrix4().makeRotationFromQuaternion(q).setPosition(...end),0x7044bd);
  }
  for(const hit of s.vetoHits){
   const [x,y,z]=hit.p;
   const at=[x*Math.sin(KOTO.angle)-z*Math.cos(KOTO.angle),y,x*Math.cos(KOTO.angle)+z*Math.sin(KOTO.angle)];
   stroke(s.origin,hit.p,.012,0xd63149);
   mark(veto,hit.p,.088,0xd21f46);mark(rings,at,.17+.025*Math.cos(45*s.progress),0xdd2a46);
  }
 }
 return s=>{
  for(const m of dynamic)m.count=0;
  if(stages.includes(s.stage)){
   fly(s);response(s);
  }
  for(const m of dynamic){
   m.visible=m.count>0;
   if(!m.visible)continue;
   m.instanceMatrix.needsUpdate=true;
   if(m.instanceColor)m.instanceColor.needsUpdate=true;
  }
 };
}

export function buildKoto(kit,frame){
 const g=tools(kit.THREE),line=g.add(frame,'KOTO axis');
 line.rotation.y=TAU/4-KOTO.angle;
 const gold=target(g,frame),beamline=transport(g,line),instrument=detector(g,line);
 const play=animation(g,frame,line);
 let previous;
 function update(stage,f){
  const state=kotoState(stage,f);
  if(previous!==stage){gold(stage);beamline(stage);instrument(stage);previous=stage;}
  play(state);return state;
 }
 update('overview',0);
 return {update};
}
