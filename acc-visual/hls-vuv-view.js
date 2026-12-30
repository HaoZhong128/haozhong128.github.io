// Cutaway optics, BL03U. The chief ray is continuous and the same traced
// ray intersections drive hardware tests, animated particles and the slit.
import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {add,sub,mix,clamp,lerp,TAU} from './hls-time.js';
import {vuvPath as path,VUV as c,slitWidths,ray,pointOnRay,tilt,transmission} from './hls-vuv.js';
const {steel,silver,navy,teal,slate,brass,cyan}=colors;
const violet=0x7535cb,low=0x037fb5,high=0x007f6d,amber=0xe67513,gold=0xe6ad42;
const {M1,G,M2,front,slit,cells,step,gas,C,display,fold}=c;
const at=path.at,axial=[1,0,0],pitch=.0136;
export function buildVUV(kit,root,mark=()=>{}){
 const {T,group,box,rod,flange,shell,post,channel,pulse,trace,glass}=tools(kit,root);
 const make=(title,id,p,d=null,parent=root)=>group('BL03U · '+title,id,p,d,parent);
 const pumpPoints=[],plates=[];
 const label=(en,zh,d,id,where=id)=>mark(en,zh,at(d),id,where);
 function duct(a,b,id,r=.035){
  const p=at(a),q=at(b),d=sub(q,p),L=Math.hypot(...d),g=make('Vacuum transport',id,mix(p,q,.5),d);
  shell(g,r,L,steel,.17);
  const n=Math.ceil(L/1.44);
  for(let j=0;j<=n;j++){
   const z=L*(j/n-.5);flange(g,z,r,slate,.0029);
   if(j>0&&j<n){
    flange(g,z+.014,r,silver,.0026);
    box(g,0,-r-.021,z,.11,.034,.106,teal);
    rod(g,0,-r-.128,z,.017,.193,steel);box(g,0,-r-.23,z,.14,.018,.108,navy);
   }
  }
 }
 const entrance=cells[0]-step/2,end=cells[9]+step/2;
 duct(front,M1-.175,'vuvFan');duct(M1+.175,G-.175,'vuvM1');
 duct(G+.175,M2-.226,'vuvOrder');duct(M2+.226,entrance,'vuvM2');
 duct(end,C-.005,'vuvSample',.025);
 const coupling=make('MS entrance flange','vuvSample',at(C-.005),axial);
 flange(coupling,0,.051,steel,.005);flange(coupling,0,.028,navy,.0036);
 for(let i=0;i<10;i++)rod(coupling,.043*Math.sin(i*TAU/10),.043*Math.cos(i*TAU/10),0,.003,.009,brass,'z');
 // Analytic mirror sag sampled on the visible face. The metal backing
 // lies wholly behind the illuminated surface, including at grazing angles.
 function toroid(g,L,R,rho){
  const geo=new T.PlaneGeometry(L,.030,48,14).rotateX(-Math.PI/2),p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,p.getX(i)**2/(2*R)+p.getZ(i)**2/(2*rho));
  p.needsUpdate=true;geo.computeVertexNormals();
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:gold,side:T.DoubleSide,metalness:.54,roughness:.24}));
  m.name='BL03U · toroidal Au';g.add(m);
  box(g,0,-.01503,0,L,.03,.03,steel);
 }
 function optics(id,d,angle,L){
  const grating=d===G,wide=d===M2,sign=grating?1:-1,p=at(d);
  const housing=make('Optical chamber',id,p,axial),H=wide?.44:.342;
  shell(housing,.118,H,silver,.092);
  for(const h of sides){
   flange(housing,h*H/2,.117,steel,.005);
   flange(housing,h*(H/2-.016),.117,navy,.002);
   for(const t of sides){
    rod(housing,t*.09,h*.069,0,.0036,H,slate,'z');
   }
  }
  post(housing,.19,.21,.18,-.145);
  const base=make(grating?'G1 rotation':'Toroid cradle',id,p);base.rotation.z=angle;
  if(grating){
   box(base,0,.015055,0,L,.03,.03,0x284659);
   box(base,0,.000046,0,L,.00008,.03,gold);
   // The line density is encoded analytically. The visible ribs are enlarged.
   const mesh=new T.InstancedMesh(new T.BoxGeometry(.00078,.00013,.028),new T.MeshStandardMaterial({color:brass,metalness:.5,roughness:.35}),58);
   for(let j=0;j<58;j++)mesh.setMatrixAt(j,new T.Matrix4().makeTranslation((j-28.5)*.00156,.00008,0));
   mesh.name='BL03U · G1 enlarged grooves';base.add(mesh);
   rod(base,0,.026,-.056,.011,.071,slate,'z');rod(base,0,.026,-.098,.032,.022,teal,'z');
   for(let j=-6;j<=6;j++)box(base,.048*Math.sin(j*.114),.026+.048*Math.cos(j*.114),-.094,.0015,.006,.006,brass).rotation.z=-j*.114;
   box(base,0,.08,-.094,.003,.011,.003,navy);
  }else toroid(base,L,d===M1?131.288:82.055,d===M1?1.950:1.219);
  box(base,0,sign*.035,0,L+.013,.008,.05,navy);
  for(const k of sides){
   box(base,L*k*.396,sign*.042,0,.014,.006,.054,teal);
   for(const h of sides)rod(base,L*k*.396,sign*.052,h*.019,.0029,.028,steel);
   rod(base,L*k*.396,sign*.066,0,.006,.039,steel);
   rod(base,L*k*.396,sign*.08,0,.010,.021,brass);
  }
  box(base,0,sign*.095,0,L+.028,.008,.066,slate);
  return base;
 }
 const m1=optics('vuvM1',M1,fold/2,.100),g1=optics('vuvGrating',G,tilt(c.energy),.1),m2=optics('vuvM2',M2,-fold/2,.200);
 // Ten stages with nine conductance-limiting rectangular channels. The
 // drawing expands widths and heights separately to expose the transmitted fan.
 function port(j,x){
  const g=make('Coupling aperture '+(j+1),'vuvCells',at(x));
  const h=(.5+1.30*Math.max(0,1-j/6))*.001*display,w=.0028*6,L=j<4?.01:.02;
  for(const k of sides){
   box(g,0,k*(.044+h/2)/2,0,L,.044-h/2,.078,slate);
   box(g,0,0,k*(.039+w/2)/2,L,h,.039-w/2,steel);
  }
  plates.push(g);
 }
 for(let j=0;j<9;j++)port(j,(cells[j]+cells[j+1])/2);
 const bed=make('Differential pumping manifold','vuvCells',at((entrance+end)/2),axial);
 box(bed,0,-.182,0,.164,.026,end-entrance+.026,navy);
 for(const sign of sides){
  rod(bed,.066*sign,-.058,0,.005,end-entrance,steel,'z');
  box(bed,0,-.262,.368*sign,.153,.147,.039,slate);
  box(bed,0,-.334,.368*sign,.207,.018,.091,teal);
 }
 for(const [j,d]of cells.entries()){
  const inlet=j===5,mask=j===7,id=inlet?'vuvArgon':mask?'vuvSlit':'vuvCells';
  const g=make('Section '+(j+1),id,at(d),axial),edge=inlet?teal:mask?brass:steel;
  shell(g,.056,step,edge,.145);
  for(const k of sides)flange(g,k*(step/2-.006),.056,edge,.0024);
  const tube=make(inlet?'Ar inlet':'Pump port',id,[0,-.078,0],[0,1,0],g);
  shell(tube,.021,.071,slate,.20);flange(tube,-.029,.022,edge,.0036);
  rod(g,0,-.139,0,inlet?.023:.034,.052,inlet?teal:slate);
  for(let k=0;k<4;k++)rod(g,0,-.119-.010*k,0,inlet?.025:.037,.003,inlet?gold:silver);
  if(inlet){
   rod(g,0,.083,0,.012,.062,teal);rod(g,0,.112,0,.018,.012,brass);
   rod(g,.031,.12,0,.007,.065,brass,'x');box(g,.067,.12,0,.019,.032,.035,navy);
  }
  if(!inlet)pumpPoints.push(d);
 }
 // The six rectangular openings are machined into one sliding plate.
 const carriage=make('Micrometer slide','vuvSlit',at(slit));
 const W=.05,outer=.071,thick=.0011;
 const strip=(y,w,z,h)=>{
  const m=box(carriage,0,y,z,thick,h,w,silver);m.name='BL03U · slit plate';
 };
 let bottom=-pitch*.84;
 for(const [i,w]of slitWidths.entries()){
  const a=i*pitch-w*display/2000,b=i*pitch+w*display/2000;
  strip((a+bottom)/2,outer,0,a-bottom);
  for(const k of sides)strip((a+b)/2,(outer-W)/2,k*(outer+W)/4,b-a);
  bottom=b;
 }
 const top=pitch*5.88;
 strip((bottom+top)/2,outer,0,top-bottom);
 rod(carriage,0,top+.044,0,.004,.088,steel);
 const drive=make('Six-position feedthrough','vuvSlit',at(slit));
 for(const k of sides)box(drive,0,.045,k*.039,.009,.185,.005,slate);
 rod(drive,0,.151,0,.013,.066,steel);
 for(let j=0;j<7;j++)rod(drive,0,.162+j*.004,0,.015,.002,teal);
 const active=make('VUV rays','vuvFan',[0,0,0]);
 const cache=new Map(),streams=[];
 function stream(color,r,dy,dz,delta,order=1){
  const g=trace(active,series(6,()=>[0,0,0]),color,.72);g.frustumCulled=false;
  const mesh=channel(active,color,100);
  const entry={g,mesh,r,dy,dz,delta,order};streams.push(entry);return entry;
 }
 const chief=stream(violet,1.1,0,0,0);
 for(const j of sides){
  stream(0x835cd8,.76,j*.00040,0,0);
  stream(0x8772d9,.73,0,j*.00046,0);
 }
 const minus=stream(low,1,0,0,-.003),plus=stream(high,1,0,0,.003),harm=stream(amber,1.1,0,0,0,2);
 const outerRays=sides.map(j=>stream(j<0?0x269bcd:0x24a98f,.50,0,0,j*.026));
 const atoms=channel(active,0x639ab7,280,.54,8),flash=channel(active,amber,130,.94,13),exhaust=channel(active,cyan,150,.63,8);
 const live=[atoms,flash,exhaust];
 const hide=q=>{q.visible=false;q.count=0;};
 const inSlot=(y,index)=>slitWidths.some((w,j)=>Math.abs(y-(j-index)*pitch)<=w*display/2000);
 function showRay(b,s){
  const {dy,dz,delta,order}=b,{i,f,energy:E,slider}=s;
  const secondary=order===2,neighbour=delta!==0,wide=Math.abs(delta)>.01;
  if((wide&&i>5)||(secondary&&(i<3||i>6))||(neighbour&&(i<2||i>8))){b.g.visible=false;hide(b.mesh);return;}
  const e=order*E+delta,k=[e,order,E,dy,dz].join('/');
  let r=cache.get(k);
  if(!r){
   r=ray(e,order,E,dy,dz,display);
   if(cache.size>72)cache.clear();
   cache.set(k,r);
  }
  const R=Math.max(.052,s.distance*.56);
  let lo=Math.max(neighbour?G:0,s.s-R),hi=Math.min(C,s.s+R);
  if(secondary)hi=Math.min(hi,gas-.034+.068*s.gasDepth);
  const stopAt=x=>lerp(M2,slit,(x-r[3][0])/(r[4][0]-r[3][0]));
  if(wide)hi=Math.min(hi,stopAt(at((cells[0]+cells[1])/2-.005)[0]));
  if(!secondary&&!inSlot(r[4][1],slider))hi=Math.min(hi,stopAt(at(slit)[0]-thick/2));
  if(hi<=lo){b.g.visible=false;hide(b.mesh);return;}
  const p=b.g.geometry.attributes.position;
  for(let j=0;j<6;j++)p.setXYZ(j,...pointOnRay(r,clamp(path.route[j],lo,hi)));
  p.needsUpdate=true;b.g.visible=true;
  b.g.material.opacity=secondary?.40:neighbour?.85:b===chief?.81:.49;
  const radius=clamp(s.distance*.00215,.00023,.0054)*b.r;
  const pts=[];
  const trains=secondary?15:10;
  for(let k=0;k<trains;k++){
   const v=frac(k/trains+f*1.51+(secondary?.037:neighbour?.017:0));
   const d=lerp(lo,hi,v);
   if(secondary&&i===6&&d>gas-.034){
    const x=clamp((d-gas+.034)/.068);
    if(transmission(x)<frac(.055+(.618*k)))continue;
   }
   for(let j=0;j<5;j++)pts.push(pointOnRay(r,clamp(d-j*radius*1.48,lo,hi)));
  }
  pulse(b.mesh,pts,radius);
 }
 function particles(s){
  const {i,f}=s;
  if(i!==5&&i!==6&&i!==7)return;
  const far=at(gas),cloud=series(236,(u,j)=>{
   const y=.024*Math.sin(j*13.27+f*2.1),x=.071*(frac(u+.062*f)-.5),z=.025*Math.cos(j*1.877+f*2.7);
   return add(far,[x,y,z]);
  });
  pulse(atoms,cloud,.00073);
  if(i===5){
   const out=[];
   for(const d of pumpPoints)for(let j=0;j<12;j++){
    const u=frac(j/12+f*2.2);
    out.push(add(at(d),[.011*Math.sin(18*j),-.015-u*.092,.009*Math.cos(3*j)]));
   }
   pulse(exhaust,out,.00146);
  }
  if(i===6){
   const glow=[];
   for(let j=0;j<16;j++){
    const u=frac(f*4.3+j*.628),depth=Math.log(1-.9997*frac(.37*j+.097))/Math.log(.0003);
    if(depth>s.gasDepth)continue;
    for(let t=0;t<7;t++)glow.push(add(far,[-.034+.068*depth,.008*u*Math.sin(t*TAU/7),.008*u*Math.cos(t*TAU/7)]));
   }
   pulse(flash,glow,.00059);
  }
 }
 label('BL03U · VUV','BL03U · 真空紫外光',6.35,'vuvFan','vuvFan overview');
 label('M1 · 7°','M1 · 7°',M1,'vuvM1','vuvFan vuvM1 overview');
 label('G1 · 200 / mm','G1 · 200 线/mm',G,'vuvGrating','vuvGrating overview');
 label('mλ','同向的两级光',G+.098,'vuvOrder');
 label('M2 · 7°','M2 · 7°',M2,'vuvM2','vuvOrder vuvM2 overview');
 label('1 → 10','第 1 至 10 腔',cells[2],'vuvCells');
 label('Ar · 6','氩气 · 第 6 腔',gas,'vuvArgon','vuvCells vuvArgon');
 label('Slit · 8','狭缝 · 第 8 腔',slit,'vuvSlit','vuvCells vuvSlit');
 label('G1 scan','扫描光子能量',slit,'vuvScan');
 label('VUV → MS','真空紫外光 → 质谱',C,'vuvSample');
 function update(id,f,s){
  active.visible=!!s;
  g1.rotation.z=s?.angle??tilt(c.energy);
  carriage.position.y=at(slit)[1]-(s?.slider??0)*pitch;
  if(!s)return;
  live.forEach(hide);
  for(const q of streams)showRay(q,s);
  particles(s);
 }
 update('overview',0,null);
 return {update,active,m1,m2,g1,carriage,plates,chief,harm,minus,plus,outer:outerRays};
}
