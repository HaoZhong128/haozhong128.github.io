import {orbit,poles,plates,source,transmission,settings,flight,gate,slit,fan} from './cls-light.js';
import {clamp,add,sub,mul,mix,lerp,smooth,fraction} from './cls-time.js';
const navy=0x153955,iron=0x37546d,light=0xabbec9,steel=0x62849c,teal=0x00847d,copper=0xbf783c,blue=0x146acd,red=0xd63a4d;
const amber=0xf69c0d,violet=0x784bc3,side=[-1,1],pi=Math.PI;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const glass=opacity=>({transparent:true,opacity,depthWrite:false});
const lift=x=>smooth(fraction(x,.16,.76));
const magnification=460;
const path=(z,factor=magnification)=>[factor*orbit(z).x,0,z];
export function buildLight(kit,root,mark,stored){
 const T=kit.THREE;
 const group=(name,id,p=[0,0,0],parent=root)=>{
  const g=new T.Group();g.position.fromArray(p);g.name=name;g.userData.chapter=id;parent.add(g);return g;
 };
 const box=(g,x,y,z,w,h,d,c,m)=>kit.box(x,y,z,w,h,d,c,g,m);
 const rod=(g,x,y,z,r,len,c,axis='y',m)=>kit.cylinder(x,y,z,r,len,c,g,axis,m);
 function metal(color,m){return new T.MeshStandardMaterial({color,metalness:.49,roughness:.37,...m});}
 function rim(g,z,r,b,c){
  const m=new T.Mesh(new T.TorusGeometry(r,b,8,48),metal(c));m.position.z=z;g.add(m);return m;
 }
 function sheath(g,z,r,L,c,alpha,half=false){
  const geo=new T.CylinderGeometry(r,r,L,44,1,true,half?pi*.5:0,half?pi:2*pi).rotateX(pi/2);
  const m=new T.Mesh(geo,metal(c,{side:T.DoubleSide,...glass(alpha)}));m.position.z=z;g.add(m);
  return m;
 }
 function foot(g,w,h,d,y=-.112){
  box(g,0,y,0,w,.021,d,iron);
  for(const x of side){
   box(g,x*w*.34,y-h/2,0,.038,h,.71*d,navy);
   for(const a of side)rod(g,x*w*.34,y-h*.5,a*.27*d,.023,h,steel);
  }
  box(g,0,y-h,0,w*1.1,.029,d,teal);
 }
 const assembly=group('S05 · cryostat','poles'),upper=group('Upper lid','poles',[0,0,0],assembly);
 foot(assembly,.52,.244,.85,-.306);
 const shell=sheath(assembly,0,.292,1.03,steel,.71);
 for(const j of side){
  rim(assembly,.513*j,.285,.02,iron);rim(assembly,.489*j,.289,.014,teal);
  for(const s of side)rim(assembly,.571*j+s*.028,.073,.011,light);
  sheath(assembly,.751*j,.052,.478,steel,.34);
  rod(upper,0,.326,.288*j,.076,.221,iron);rod(upper,0,.445,.288*j,.095,.023,light);
  for(let i=0;i<5;i++)rod(upper,0,.335+.019*i,.288*j,.08,.007,copper);
 }
 const banks=[];
 for(const y of side){
  const cover=group(y>0?'Top magnetic array':'Lower magnetic array','poles',[0,0,0],assembly);banks.push(cover);
  const blocks=new T.InstancedMesh(new T.BoxGeometry(.076,.029,.014),metal(0xffffff),27);
  blocks.name=y>0?'North bank':'South bank';cover.add(blocks);
  const coils=new T.InstancedMesh(new T.BoxGeometry(.099,.024,.02),metal(copper),27);cover.add(coils);
  const plinth=new T.InstancedMesh(new T.BoxGeometry(.107,.009,.022),metal(light),27);cover.add(plinth);
  poles.forEach(({z,sign,end},i)=>{
   const at=(h,dx=0)=>new T.Matrix4().makeScale(1,1,end?.51:1).setPosition(dx,h*y,z);
   blocks.setMatrixAt(i,at(.027));blocks.setColorAt(i,new T.Color(sign*y>0?blue:red));
   coils.setMatrixAt(i,at(.053));plinth.setMatrixAt(i,at(.069));
  });
  box(cover,0,y*.092,0,.131,.036,.674,iron);
  for(const x of side){
   rod(cover,x*.049,y*.112,0,.008,.728,teal,'z');
   for(const z of [-.276,-.138,0,.138,.276])rod(cover,x*.054,.089*y,z,.006,.048,light);
  }
 }
 const guide=group('Opposing fields','poles',[0,0,0],assembly);
 for(const p of poles.slice(1,-1)){
  const ar=kit.arrow([-.004,-p.sign*.0105,p.z],[0,p.sign,0],.021,p.sign>0?blue:red,guide);
  ar.setLength(.021,.004,.0028);
 }
 
 const panels=[];
 function module(name,id,z,width=.345){
  const g=group(name,id,[0,0,z]);panels.push(g);foot(g,width,.235,.24);
  box(g,0,-.086,0,width,.036,.17,steel);
  for(const x of side){
   box(g,x*(width/2-.012),0,0,.021,.136,.163,navy);
   for(const a of side)rod(g,x*(width*.5-.013),.066,a*.053,.006,.013,copper);
  }
  return g;
 }
 function blades(name,id,z,h,v){
  const g=module(name,id,z,2*h+.174);
  for(const a of side){
   box(g,0,a*(v+.026),0,2*h+.023,.052,.042,copper);
   box(g,a*(h+.025),0,-.044,.05,.106,.03,iron);
   rod(g,0,a*(v+.075),0,.013,.047,steel);
   rod(g,0,a*(v+.104),0,.024,.026,teal);
  }
  return g;
 }
 blades('POE1 · fixed mask','accept',gate,.002*gate,.00015*gate);
 for(const [i,p]of plates.entries()){
  const width=i===4?.208:.082;
  const g=module(p.name,i===4?'aperture':'filters',p.z,width+.13);
  const foil=box(g,0,0,0,width,.068,.001*p.mm,i===4?0x3b5374:i===3?0x20354a:i===0?0x41bfdf:light,glass(i===0?.52:.72));
  foil.name=p.name;
  for(const x of side){
   box(g,x*(width/2+.013),0,0,.026,.098,.03,copper);
   box(g,0,x*.044,0,width,.022,.022,copper);
   rod(g,x*(width/2+.016),.025,0,.005,.146,teal);
   rod(g,x*(width/2+.016),.101,0,.009,.022,steel);
  }
 }
 blades('POE3 · aperture','aperture',slit,.09,.005);
 const pipe=(a,b,r,y=0)=>{
  const g=group('Vacuum transport',a<15?'filters':'mono',[0,y,(a+b)/2]);
  sheath(g,0,r,b-a,steel,.16);
  const sections=Math.ceil((b-a)/3.9);
  for(let i=0;i<=sections;i++){
   const z=(b-a)*(i/sections-.5);
   rim(g,z,r,.077*r,i===sections?teal:iron);
   if(i>0&&i<sections){
    box(g,0,-r-.15,z,r*.66,.29,.061,steel);box(g,0,-r-.32,z,r*1.6,.055,.182,navy);
   }
  }
 };
 for(const [a,b,r,y]of [[7.88,9.41,.081],[9.9,10.61,.08],[11.1,11.68,.08],[12.13,12.48,.08],[12.92,13.91,.08],[14.48,40.95,.149],[41.53,43.21,.15],[44.95,54.71,.153,.016]])pipe(a,b,r,y);
 const dclm=group('POE3 · DCLM','laue',[0,0,44.4]);
 foot(dclm,.441,.24,1.14,-.289);
 for(const x of side)box(dclm,x*.115,-.181,0,.037,.029,.811,steel);
 const carriers=[];
 for(const j of [0,1]){
  const sign=j?-1:1;
  const g=group('Si '+(j+1),j?'offset':'laue');carriers.push(g);
  const wafer=new T.BoxGeometry(.19,.014,.002,1,22,1),pos=wafer.attributes.position;
  for(let k=0;k<pos.count;k++)pos.setZ(k,pos.getZ(k)+sign*pos.getY(k)**2/(2*10));
  wafer.computeVertexNormals();
  const w=new T.Mesh(wafer,metal(j?0x56afbe:0x58afd5,glass(.58)));g.add(w);
  w.name='Si(111) · '+(j+1);
  for(const y of side){
   box(g,0,y*.012,0,.206,.01,.014,j?teal:copper);
   box(g,0,y*.024,0,.251,.011,.018,navy);
   if(!j)rod(g,0,y*.0185,0,.003,.214,0x008898,'x');
  }
  for(const a of side){
   box(g,a*.107,0,0,.014,.071,.033,iron);
   rod(g,a*.111,-.081,0,.009,.122,light);rod(g,a*.111,-.122,0,.014,.056,teal);
   for(const b of side)rod(g,a*.117,b*.018,0,.005,.046,copper,'z');
  }
  box(g,0,-.151,0,.275,.033,.093,iron);
  for(const a of side)box(g,0,-.096,a*.027,.268,.011,.014,steel);
  box(g,0,-.065,0,.28,.036,.071,navy);
  rod(g,.15,-.063,0,.016,.033,teal,'x');
  g.userData.wafer=w;
 }
 const absorber=group('White beam stop','offset',[0,-.0235,44.499]);
 box(absorber,0,0,0,.211,.057,.026,copper);
 for(let j=0;j<11;j++)box(absorber,(j-5)*.018,-.008,.022,.009,.041,.018,steel);
 for(const a of side)rod(absorber,a*.08,-.08,0,.013,.114,iron);
 const active=group('BMIT rays','poles'),bundle=group('Wiggler detail','wiggle',[0,0,0],active);

 const clouds=[];
 function channel(n,c){
  const m=kit.particles(n,.001,c,active);
  Object.assign(m.material,{depthTest:false,depthWrite:false,transparent:true,opacity:.958});
  m.renderOrder=12;clouds.push(m);return m;
 }
 const eBeam=channel(170,0x00a6fb),photons=channel(960,amber),low=channel(390,red),mid=channel(360,violet),heat=channel(380,0xf25427);
 function pulse(m,points,r){
  if(!points.length)return;
  const a=r/.001;
  m.visible=true;m.position.fromArray(points[0]);m.scale.setScalar(a);
  kit.setParticles(m,points.map(p=>mul(sub(p,points[0]),1/a)));
 }
 const trace=(g,pts,c,opacity=1)=>{
  const l=kit.line(pts,c,g,opacity);l.material.depthWrite=false;l.material.depthTest=false;l.renderOrder=8;return l;
 };
 const ribbon=new T.CatmullRomCurve3(seq(650,u=>new T.Vector3(...path(lerp(-.312,.312,u)))));
 for(const [r,c,order] of [[.00067,0xffffff,8],[.00032,0x16549b,9]]){
  const m=new T.Mesh(new T.TubeGeometry(ribbon,760,r,5,false),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.93,depthTest:false,depthWrite:false}));
  m.renderOrder=order;bundle.add(m);
 }
 const rays=group('Tangent fan','spectrum',[0,0,0],active);
 const emitted=[];
 for(let i=0;i<17;i++){
  const z=.149+i*.0098,m=orbit(z);
  const points=seq(46,u=>add(path(z,133),[u*m.slope*133*.694,0,u*.694]));
  const line=trace(rays,points,amber,.39);emitted.push({z,line,points});
 }
 const passFan=group('Mask cone','accept',[0,0,0],active);
 const project=(z,p)=>[p.h*z,p.v*z,z];
 for(const r of fan.filter((p,i)=>i%5===0)){
  trace(passFan,[project(.312,r),project(r.pass?10.7:gate,r)],r.pass?amber:0xc36751,.33);
 }
 trace(passFan,seq(155,u=>stored(.312+u*9.7)),blue,.73);
 const spread=group('Hot spectrum','filters',[0,0,0],active);
 for(const y of side)for(const x of side)trace(spread,[[x*.018,y*.0014,9.65],[x*.088,y*.006,44]],amber,.44);
 const branch=group('Diffracted and transmitted beams','laue',[0,0,0],active);
 const diffraction=[-.0037,0,.0037].map(()=>trace(branch,seq(4,()=>[0,0,0]),amber,.93));
 trace(branch,[[0,0,44.01],[0,0,44.486]],red,.56);
 const alignment=group('Fixed beam height','mono',[0,0,0],active);
 for(const j of [-1,0,1])trace(alignment,[[j*.008,.016,44.55],[j*.011,.016,54.99]],amber,.7);
 // Side-window section through the actual Bragg-plane direction.
 const lattice=group('111 planes','laue',[0,0,0],active);
 for(const a of [-1,1])for(let i=-3;i<=3;i++)trace(lattice,[[a*.017,i*.0017,-.006],[a*.017,i*.0017,.006]],violet,.76);
 const bar=(name,p,id,cn,stages)=>mark(name,cn,p,id,stages);
 bar('S05 · 4.3 T',[0,.172,0],'poles','S05 · 4.3 T','overview poles');
 bar('48 mm',[.04,-.046,-.041],'wiggle','48 mm','wiggle poles');
 bar('K ≈ 16.6',[.035,.023,.218],'spectrum','K ≈ 16.6');
 bar('05ID-2',[0,0,6.1],'accept','05ID-2','overview accept');
 bar('POE1',[0,.11,gate],'accept','前端 POE1','accept filters');
 for(const [j,p] of plates.entries())bar(p.name,[0,.052,p.z],j===4?'aperture':'filters',p.name);
 bar('180 × 10 mm',[.095,0,slit],'aperture','180 × 10 mm','aperture laue');
 bar('Si (111) · 1',[0,-.047,44.29],'laue','硅 (111) · 1','laue offset');
 bar('Si (111) · 2',[0,.045,44.55],'offset','硅 (111) · 2','laue offset');
 bar('POE3 · DCLM',flight(44.4),'laue','POE3 · 双晶单色器','overview');
 bar('70 keV',flight(51.42),'mono','70 keV');
 bar('SOE1 · CT',flight(55),'cell','SOE1 · 断层成像','overview');
 // Beam from different passes through the filter stack. Sample ranks are
 // stable across scrubbing. Each colour has the same starting population.
 const packets=seq(96,(_,j)=>({x:((j*.38197)%1-.5)*.0035,y:((j*.78377)%1-.5)*.000198,t:(j*.22763)%1,rank:(j+.5)/96}));
 const frac=x=>x-Math.floor(x);
 const filterGroups=[[10,low],[20,mid],[70,photons]].map(([e,m])=>({e,m,t:seq(6,(_,i)=>transmission(e,i))}));
 const edges=plates.map(p=>p.z).concat(Infinity);
 function filters(s){
  const radius=clamp(s.distance*.003,.0008,.048),loss=[];
  for(const [j,{m,t}] of filterGroups.entries()){
   const points=[];
   for(const p of packets){
    const which=t.findIndex(r=>p.rank>r),stop=which<0?Infinity:edges[which-1];
    const z=s.z+(frac(p.t+5*s.f+j/3)-.51)*Math.min(s.distance*.44,3.2);
    if(z>=stop){
     if(z-stop<.096&&s.z<stop+.23)loss.push([p.x*stop,p.y*stop,stop-.002]);
     continue;
    }
    if(z>slit&&Math.abs(p.y*slit)>.005)continue;
    points.push([p.x*z,p.y*z,z]);
   }
   pulse(m,points,radius*.88);
  }
  pulse(heat,loss,radius*1.15);
 }
 function choose(s){
  const {e,f,setting:{a,b}}=s;
  for(let i=0;i<3;i++){
   const l=diffraction[i],p=l.geometry.attributes.position;
   [44.01,a,b,44.91].forEach((z,j)=>p.setXYZ(j,0,flight(z,e)[1]+(i-1)*.0037,z));
   p.needsUpdate=true;l.frustumCulled=false;
  }
  const good=[],stop=[],flash=[];
  for(let j=0;j<88;j++){
   const x=(frac(j*.619)-.5)*.118,y=(frac(j*.2237)-.5)*.0073;
   const walk=z=>add(flight(z,e),[x,y,0]);
   const u=frac(j*.113+f*3),span=s.stage==='laue'?.29:.65;
   const z=s.z+(u-.51)*span;
   good.push(walk(z));if(z<44.486)stop.push([x,y,z]);else if(z<44.517)flash.push([x,y,44.486]);
  }
  for(let i=0;i<3;i++)for(let j=0;j<58;j++){
   const z=44.15+.59*frac(f*2.4+j/58);
   good.push(add(flight(z,e),[0,(i-1)*.0035,0]));
  }
  pulse(photons,good,.00113);pulse(low,stop,.00091);pulse(heat,flash,.00143);
 }
 function update(id,f,s){
  const opening=id==='poles',wig=id==='wiggle',spec=id==='spectrum',accept=id==='accept';
  const start=wig||spec,early=start||opening,crystals=id==='laue'||id==='offset';
  const h=start?1:opening?lift(f):0;
  shell.visible=h<.99;shell.material.opacity=.71*(1-h);
  upper.position.y=.29*h;upper.visible=h<.995;
  banks[1].position.y=.163*h;banks[1].visible=h<.995;
  guide.visible=opening&&f>.27;
  for(const g of panels)for(const o of g.children){
   const cut=s&&Math.abs(s.z-g.position.z)<1.8;
   o.visible=!(cut&&o.position.x<-.025&&(o.position.z>-.035||o.position.y>.06));
  }
  const {a,b,theta}=s?.setting||settings();
  for(const [j,g] of carriers.entries()){
   g.position.set(0,j?.016:0,j?b:a);
   g.userData.wafer.rotation.x=-(theta+15*pi/180);
   for(const part of g.children)part.visible=!(crystals&&(part.position.x<-.092||part.position.y>0&&part.position.x===0));
  }
  active.visible=!!s;
  if(!s)return;
  for(const m of clouds)m.visible=false;
  bundle.visible=early&&h>.05;rays.visible=spec;
  passFan.visible=accept;spread.visible=id==='filters'||id==='aperture';
  branch.visible=crystals;alignment.visible=id==='mono';
  lattice.visible=id==='laue';lattice.position.set(0,0,a);lattice.rotation.x=-theta;
  const {z,distance:r}=s;
  if(early){
   const factor=spec?lerp(460,133,smooth(f/.14)):460;
   bundle.scale.x=factor/460;
   const radius=clamp(.005*r,.00112,.0046);
   const tail=seq(65,(u,j)=>add(path(z-u*(spec?.051:.021),factor),[.00046*Math.sin(j*1.73),.00045*Math.cos(j*3.1),0]));
   pulse(eBeam,tail,radius);
   if(spec){
    const out=[];
    for(const {z:emit,line,points} of emitted){
     const u=clamp((z-emit)*6+Math.max(0,f-.73)*2.92);
     line.visible=u>0;line.geometry.setDrawRange(0,Math.round(45*u)+1);
     if(!line.visible)continue;
     for(let i=0;i<16;i++)out.push(mix(points[0],points.at(-1),u*(1-i/19)));
    }
    pulse(photons,out,r*.0027);
   }
  }else if(accept){
   const theta=easeGate(f);
   const blueZ=lerp(.312,10.26,theta);
   pulse(eBeam,seq(71,u=>stored(blueZ-u*.067*r)),r*.00397);
   const keep=[],block=[];
   for(const p of fan){
    if(p.pass||z<gate)keep.push(project(z,p));
    else if(z<gate+.43)block.push(project(gate-.001,p));
   }
   pulse(photons,keep,Math.min(.0021*r,.016));pulse(heat,block,.0022);
  }else if(id==='filters'||id==='aperture')filters(s);
  else if(crystals)choose(s);
  else{
   const pts=seq(175,(_,j)=>{
    const v=clamp(z+r*(frac(f*5+j*.224)-.97)*.19,44.55,55);
    return [(frac(j*.618)-.5)*.022,.016+(frac(j*.3881)-.5)*.00748,v];
   });
   pulse(photons,pts,r*.00235);
  }
 }
 function easeGate(f){return smooth(fraction(f,0,.85));}
 return {update};
}
