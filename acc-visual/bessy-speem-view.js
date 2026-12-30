import {scope as C,incidence,ray,pointAt,field,arrivals,probes,paint,centre,cascades,escape} from './bessy-speem.js';
import {add,mul,lerp,mix,smooth,clamp,fraction} from './bessy-time.js';
const navy=0x183d61,steel=0x98b1c1,teal=0x007f82,copper=0xc67431,iron=0x425f7d,blue=0x126cc2;
const green=0x009889,gold=0xffa512,orange=0xec6425,purple=0x774db5;
const tau=Math.PI*2,list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const O=[0,0,0],d=C.detector,size=C.size*6;
export function buildSpeem(kit,root,mark){
 const T=kit.THREE;
 function group(name,id,parent=root){
  const g=new T.Group();g.name=name;g.userData.chapter=id;parent.add(g);return g;
 }
 const column=group('SPEEM · optics','electronLens'),stand=group('SPEEM · sample stage','surface');
 const exit=group('SPEEM · camera','pixels'),events=group('SPEEM · signals','surface');
 const xray=group('SPEEM · illumination','surface',events);
 const section=group('SPEEM · Fe cross-section','absorption',events);
 const extraction=group('SPEEM · acceleration','extractImage',events);
 const paths=group('SPEEM · trajectories','electronLens',events);
 const comparison=group('SPEEM · helicity pair','normalize',events);
 const point=group('SPEEM · reference pixel','projection',events);
 const box=(g,p,size,c,opts)=>kit.box(...p,...size,c,g,opts);
 const post=(g,p,r,h,c,axis='y')=>kit.cylinder(...p,r,h,c,g,axis);
 function solid(g,geometry,c,p,props){
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color:c,roughness:.38,metalness:.35,side:T.DoubleSide,...props}));
  m.position.fromArray(p);g.add(m);return m;
 }
 function ring(g,p,r,t,c,axis='y',props){
  const geometry=new T.TorusGeometry(r,t,7,64);
  if(axis==='y')geometry.rotateX(Math.PI/2);if(axis==='x')geometry.rotateY(Math.PI/2);
  return solid(g,geometry,c,p,props);
 }
 function tube(g,y,r,R,height,c){
  const path=[[r,-height/2],[R,-height/2],[R,height/2],[r,height/2],[r,-height/2]].map(([x,y])=>new T.Vector2(x,y));
  return solid(g,new T.LatheGeometry(path,64),c,[0,y,0]);
 }
 // Copper mount, ceramic breaks, micrometer rails and sample contact.
 for(const k of [-1,1]){
  box(stand,[k*.023,-.032,0],[.012,.012,.086],steel);
  post(stand,[.035*k,-.060,0],.006,.096,iron,'z');
  post(stand,[.023*k,-.013,0],.005,.016,0xe6e3d5);
  box(stand,[.019*k,-.004,0],[.009,.002,.013],copper);
  post(stand,[.019*k,-.0026,0],.002,.0016,iron);
 }
 box(stand,[0,-.051,0],[.092,.013,.095],navy);box(stand,[0,-.040,0],[.078,.006,.069],iron);
 post(stand,[0,-.023,0],.031,.006,teal);post(stand,[0,-.011,0],.027,.006,steel);
 post(stand,[0,-.006,0],.023,.004,navy);
 box(stand,[0,-.003,0],[.031,.002,.030],copper);
 box(stand,[0,-.0012,0],[.023,.0016,.023],steel);
 box(stand,[0,-.0002,0],[.020,.0004,.020],0x486579);
 // Extractor, objective, intermediate image and projector. The camera
 // sees a physical section through the negative-x half of the lenses.
 const shell=[],spokes=[];
 function barrel(y,rin,rout,h,c,id='electronLens'){
  const m=tube(column,y,rin,rout,h,c);m.name='SPEEM · '+id;m.userData.chapter=id;shell.push(m);
 }
 barrel(.021,.011,.032,.004,copper,'extractImage');
 barrel(.026,.013,.034,.006,steel,'extractImage');
 barrel(.036,.014,.034,.012,iron,'extractImage');
 for(const [y,ri,ro,h] of [[C.objective,.017,.046,.044],[C.projector,.023,.053,.054]]){
  barrel(y,ri,ri+.005,h,copper);barrel(y,ri+.005,ro,h*.73,navy);
  for(const k of [-1,1]){
   barrel(y+k*h*.438,ri+.004,ro+.003,h*.12,steel);
   barrel(y+k*h*.58,ri,ro-.006,h*.13,teal);
  }
  for(let j=-3;j<=3;j++)barrel(y+h*.1*j,ro,ro+.003,h*.063,copper);
 }
 for(const [y,r,h]of [[.129,.025,.074],[.292,.036,.096]]){
  barrel(y,r,r+.003,h,iron);
  for(const side of [-1,1]){
   barrel(y+side*h*.41,r+.002,r+.013,.006,steel);
   barrel(y+side*h*.34,r+.001,r+.009,.004,teal);
  }
 }
 for(const k of [-1,1])for(const j of [-1,1]){
  const m=post(column,[k*.041,.200,j*.043],.0026,.331,steel);
  if(k<0)spokes.push(m);
 }
 // The ideal unfolded image ends on the lower face. The measured image
 // is shown on the upper face so the column cannot hide the readout.
 post(exit,[0,d+.0024,0],.044,.004,navy);post(exit,[0,d+.005,0],.043,.003,teal);
 box(exit,[0,d+.0066,0],[.058,.0011,.058],iron);
 for(const sign of [-1,1]){
  for(const i of [-1,0,1]){
   box(exit,[sign*.0315,d+.0065,i*.014],[.0045,.001,.011],0xb4c8d6);
   for(let j=-2;j<=2;j++)box(exit,[sign*.0295,d+.0072,i*.014+.00172*j],[.003,.00025,.00055],copper);
  }
  box(exit,[0,d+.0067,sign*.032],[.044,.001,.0034],steel);
 }
 const detectorPlate=box(exit,[0,d+.00020,0],[size,.0004,size],0x245572);
 detectorPlate.name='SPEEM · detector plane';
 for(const sign of [-1,1])for(let j=-8;j<=8;j++)box(exit,[sign*.030,d-.00037,j*.003],[.004,.00055,.00143],copper);
 // Textures use sample x to the right, z down the image. No screen-space
 // scan is used. Each simulated exposure contains all 256² object points.
 function image(g,name,w,p,small=false){
  const n=small?128:256,bytes=new Uint8Array(n*n*4),tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);
  tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;
  const m=new T.Mesh(new T.PlaneGeometry(w,w).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false}));
  m.name=name;m.position.fromArray(p);g.add(m);
  let previous='';
  function fill(key,colour){
   if(previous===key)return;
   previous=key;
   for(let j=0;j<n;j++)for(let k=0;k<n;k++){
    const idx=4*((n-1-j)*n+k),rgb=colour((j*256+k)*(256/n));
    bytes[idx]=rgb[0];bytes[idx+1]=rgb[1];bytes[idx+2]=rgb[2];bytes[idx+3]=255;
   }
   tex.needsUpdate=true;
  }
  return {m,fill};
 }
 const polished=image(stand,'SPEEM · iron film',C.size,[0,.00004,0],true);
 polished.fill('film',i=>{
  const b=Math.round(114+field()[i].B*.028+4*Math.sin(i*1.62));return [b-28,b-9,b];
 });
 const active=image(exit,'SPEEM · image',size,[0,d+.00725,0]);
 const grid=image(exit,'SPEEM · contact grid',size,[0,d-.00009,0],true);
 grid.fill('blank',i=>i%8===0||Math.floor(i/256)%8===0?[48,94,119]:[28,59,89]);
 // At the receiving end of the column expose the landing face. A
 // transparent backing shows electrons arriving from below the detector.
 const meshGrid=group('SPEEM · pixel boundaries','pixels',paths);
 for(let j=0;j<=16;j++){
  const off=size*(j/16-.5);
  for(const k of [false,true]){
   const p=[-size/2,size/2].map(t=>k?[t,d+.00008,off]:[off,d+.00008,t]);
   kit.line(p,j%4===0?navy:teal,meshGrid,j%4===0?.69:.29);
  }
 }
 let sensorCut=false;
 function receiving(open){
  if(sensorCut===open)return;
  sensorCut=open;
  for(const m of exit.children)if(m!==active.m){
   const opacity=m===grid.m?.09:m===detectorPlate?.12:.067;
   Object.assign(m.material,{transparent:open,opacity:open?opacity:1,depthWrite:!open});
   m.material.needsUpdate=true;
  }
 }
 const panes=[];
 for(const h of [1,-1]){
  const x=-h*.045;
  box(comparison,[x,d+.00725,0],[.030,.0007,.030],navy);
  box(comparison,[x,d+.00785,-.01435],[.028,.0004,.0009],h>0?gold:purple);
  const pane=image(comparison,'SPEEM · I'+(h>0?'+':'−'),.027,[x,d+.00785,0]);
  const marker=ring(comparison,O,.00085,.00012,0xffffff,'y',{emissive:0xffffff});
  const outline=ring(comparison,O,.00102,.000081,navy);
  marker.name=h>0?'SPEEM · I+ probe':'SPEEM · I− probe';
  panes.push({h,pane,marker,outline});
 }
 // The gold reference is the in-plane component of the incident beam.
 const compass=group('SPEEM · model directions','projection',point);
 function arrow(name,c,r){
  const a=new T.ArrowHelper(new T.Vector3(0,0,1),new T.Vector3(),r,c,.00275,.00161);
  a.name=name;
  const shaft=post(a,[0,r*.4,0],.00026,r*.8,c);
  for(const m of [a.line,a.cone,shaft]){
   m.material.transparent=true;m.material.opacity=.94;m.material.depthWrite=false;
  }
  compass.add(a);return a;
 }
 const reference=arrow('SPEEM · in-plane k',gold,.008),model=arrow('SPEEM · model M',teal,.010);
 reference.position.x=-.0023;model.position.x=.0018;
 const flash=kit.particles(42,.00024,gold,point);
 flash.name='SPEEM · sampled arrivals';
 const reticle=ring(point,O,.00157,.00015,0xffffff,'y',{emissive:0xffffff});
 const halo=ring(point,O,.00186,.000095,0x19314a);
 const help=kit.line([[-.027,0,0],[.027,0,0]],0xeee684,point,.63);
 kit.line([mul(incidence,-.5),O],gold,xray,.73);
 const beam=kit.particles(111,.00025,gold,xray);
 const fieldMark=box(xray,[0,.000116,0],[.009,.000022,.009],0x46f1ed,{transparent:true,opacity:.13,depthWrite:false});
 const outline=kit.line([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,z])=>[x*.0045,.00015,z*.0045]),0x21efe4,xray,.9);
 const illuminated=ring(xray,[0,.0001,0],.00615,.000074,gold,'y',{emissive:0xff9b10});
 illuminated.scale.z=1.37;
 // Local Fe excitation. The section is a level diagram in the film, with a
 // core orbit and a four-lobed d-state symbol, not a calculated orbital.
 const origin=group('SPEEM · Fe atom','absorption',section);
 origin.position.fromArray(centre);
 box(section,[.0024,-.00287,.005],[.0045,.00563,.021],0x568296,{transparent:true,opacity:.19,depthWrite:false});
 for(let j=0;j<3;j++)box(section,[.0008,-.005-j*.00036,.005],[.0032,.00026,.021],j===1?iron:teal);
 box(section,[.0008,-.000056,.005],[.0016,.000112,.021],0x58bdd0,{transparent:true,opacity:.65,depthWrite:false});
 const nuclei=kit.particles(33,.000118,0x68889c,section);
 kit.setParticles(nuclei,list(33,i=>[.0007,-.00065-.0016*Math.floor(i/11),-.004+.00183*(i%11)]));
 const atom=kit.particles(15,.000144,orange,origin);
 kit.setParticles(atom,list(15,i=>[.0001*Math.cos(i*1.27),.000198*Math.sin(2.44*i),.000197*Math.cos(2.44*i)]));
 ring(origin,O,.00077,.000037,0x006fa9,'x');
 for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
  const m=solid(origin,new T.SphereGeometry(1,22,12),green,[0,.00119*Math.cos(a),.00119*Math.sin(a)],{transparent:true,opacity:.30,depthWrite:false});
  m.scale.set(.00036,.00071,.00034);m.rotation.x=a;
 }
 const core=kit.particles(4,.000181,blue,origin);
 kit.setParticles(core,list(4,i=>[0,.00077*Math.sin(i*1.28+1.32),.00077*Math.cos(i*1.28+1.32)]));
 const promoted=kit.particles(1,.000205,blue,origin),vacancy=ring(origin,[-.00017,0,.00077],.00024,.000041,gold,'x');
 const source=[-.00016,0,.00077],final=[-.0001,0,.0016];
 const burst=kit.particles(54,.000106,gold,section);
 const eject=kit.particles(8,.00018,blue,section);
 const tails=cascades.map(([a,b],i)=>kit.line([a,b],i>4?0x7e8790:blue,section,.64));
 // The two colours refer to different object points. All rays in one
 // bundle share the same point at the intermediate and final images.
 const packets=[];
 const fan=[[-.045,-.045],[.045,.045],[-.045,.045],[.045,-.045],[0,0],[.045,0],[-.045,0],[0,.045],[0,-.045]];
 for(const [j,i]of probes.slice(0,2).entries()){
  const color=j===0?blue:green;
  const groupRay=group('SPEEM · bundle '+j,'electronLens',paths);
  for(const [u,w] of fan){
   const p=[0,C.objective,C.image,C.projector,d];
   kit.line(p.map(y=>ray(i,u,w,y)),color,groupRay,.38);
  }
  const cloud=kit.particles(81,.00101,color,groupRay);
  const spot=ring(groupRay,ray(i,0,0,C.detector-.00032),.00265,.00038,color,'y',{emissive:color});
  const firstMark=ring(groupRay,ray(i,0,0,C.image),.00205,.00022,color,'y',{emissive:color});
  packets.push({i,cloud,spot,firstMark});
 }
 const wide=kit.particles(290,.00054,0x6ac2db,paths);
 const arrows=[];
 for(const k of [-1,1])for(const z of [-.009,.009]){
  const a=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(k*.0066,.002,z),.0145,0x7751b8,.0026,.0016);
  arrows.push(a);extraction.add(a);
 }
 mark('SPEEM · Fe L₃','SPEEM · 铁 L₃ 边',O,'surface','overview');
 mark('Fe film','含铁薄膜',[.0045,0,.0045],'surface');
 mark('Objective','物镜',[0,C.objective,0],'electronLens','surface electronLens');
 mark('Fe · 2p₃/₂','铁 · 2p₃/₂',add(centre,source),'absorption');
 mark('3d','3d 态',add(centre,final),'absorption');
 mark('Secondary e⁻','次级电子',escape[1],'cascade');
 mark('Cathode','阴极样品',[0,0,.003],'extractImage');
 mark('Extractor','提取电极',[0,C.gap,.011],'extractImage');
 mark('Intermediate image','中间像',[0,C.image,0],'electronLens');
 mark('Projector','投影镜',[0,C.projector,.021],'electronLens');
 mark('TimePix3','TimePix3',[.026,d,-.026],'pixels');
 mark('h = +1','正螺旋度',[-.025,d+.0075,-.027],'positive');
 mark('h = −1','负螺旋度',[-.025,d+.0075,-.027],'negative');
 mark('I₊','I₊',[-.045,d+.008,-.014],'positive','normalize dichroism');
 mark('I₋','I₋',[.045,d+.008,-.014],'negative','normalize dichroism');
 mark('XMCD','磁圆二色性',[0,d+.008,-.027],'projection','dichroism projection');
 const particleId=(i)=>((i*23209+12138)%65536);
 let lastCut;
 function reveal(cut){
  if(lastCut===cut)return;lastCut=cut;
  for(const m of shell)m.geometry.setDrawRange(0,m.geometry.index.count*(cut?.5:1));
  for(const m of spokes)m.visible=!cut;
 }
 function excite(stage,f){
  const cascade=stage==='cascade';
  const t=cascade?1:smooth(fraction(f,.40,.74));
  origin.scale.setScalar(cascade?1-smooth(fraction(f,.24,.46))*.99:1);
  kit.setParticles(promoted,[mix(source,final,t)]);vacancy.visible=t>.1;
  burst.visible=!cascade&&f<.40;
  if(burst.visible){
   const p=fraction(f,.08,.40);
   kit.setParticles(burst,list(54,k=>{
    const u=k/53,phase=6*Math.PI*u;
    const v=add(centre,mul(incidence,-.016*(1-p)-.0037*u));
    return add(v,[.00055*Math.sin(phase),.00052*Math.cos(phase),.000149*Math.cos(phase)]);
   }));
  }
  const moving=[];
  for(const [i,[a,b,lo,hi]]of cascades.entries()){
   const u=fraction(f,lo,hi),m=tails[i];
   m.visible=cascade&&u>0;
   if(!m.visible)continue;
   const p=mix(a,b,u);
   const attr=m.geometry.attributes.position;attr.setXYZ(1,...p);attr.needsUpdate=true;m.frustumCulled=false;
   m.material.opacity=.74-.51*fraction(f,hi,hi+.2);
   if(u<1||i>=2&&i<=4)moving.push(p);
  }
  kit.setParticles(eject,moving);
 }
 function expose(stage,f,s){
  const below=stage==='extractImage',pixels=stage==='pixels';
  const radius=below?.18:stage==='electronLens'?.67:.74;
  for(const {i,cloud,spot,firstMark}of packets){
   const arr=[];
   for(const [u,w]of fan)for(let j=0;j<8;j++){
    const y=clamp(s.y-j*(below?.00027:.00161),0,d);
    arr.push(mul(ray(i,u,w,y),1/radius));
   }
   cloud.scale.setScalar(radius);kit.setParticles(cloud,arr);
   spot.visible=pixels&&f>.43;firstMark.visible=stage==='electronLens';
  }
  for(const a of arrows)a.setLength(.011+.004*Math.sin(7*f)**2,.0023,.0015);
  wide.visible=pixels;
  if(pixels){
   const all=list(260,i=>{
    const x=particleId(i),t=clamp((f-.015-.00084*i)*2.52);
    return ray(x,.024*Math.sin(i*6.83),.024*Math.cos(i*2.1),lerp(.26,C.detector-.00035,t));
   });
   kit.setParticles(wide,all);
  }
 }
 function refresh(s){
  const key=[s.stage,s.h,s.step,s.alpha].join('.');
  active.fill(key,i=>paint(i,s));
  if(comparison.visible){
   for(const {h,pane,marker,outline}of panes){
    const [x,,z]=pointAt(s.probe,3);
    marker.position.set(x-h*.045,d+.00816,z);
    outline.position.copy(marker.position);
    const mode={stage:'normalize',h,step:C.steps,alpha:s.stage==='normalize'?s.alpha:1};
    pane.fill(String(mode.alpha),i=>paint(i,mode));
   }
  }
  flash.visible=s.stage==='positive'||s.stage==='negative';
  if(flash.visible){
   flash.material.color.setHex(s.h===1?gold:purple);
   kit.setParticles(flash,arrivals(s).map(i=>add(pointAt(i,6),[0,d+.00758,0])));
  }
  const [x,,z]=pointAt(s.probe,6);
  reticle.position.set(x,d+.00755,z);halo.position.copy(reticle.position);
  compass.visible=s.stage==='projection';
  if(compass.visible){
   compass.position.set(x,d+.00806,z);
   model.setDirection(new T.Vector3(...s.M));
  }
  help.visible=s.stage==='projection';help.position.set(0,d+.00749,z);
 }
 function update(stage,f,s){
  events.visible=!!s;
  const atomView=stage==='absorption'||stage==='cascade',optics=['extractImage','electronLens','pixels'].includes(stage);
  const frame=['positive','negative','normalize','dichroism','projection'].includes(stage);
  applyMode(stage,atomView,optics,frame);
  receiving(stage==='pixels');meshGrid.visible=stage==='pixels';
  if(!s)return;
  if(xray.visible){
   const length=stage==='surface'?Math.min(.5,.83*s.distance):.033;
   kit.setParticles(beam,list(105,i=>mul(incidence,-length*((i/105+7-f*6)%1))));
   const a=smooth(fraction(f,.55,.86));fieldMark.material.opacity=.1+.15*a;
   outline.visible=illuminated.visible=stage==='surface';
  }
  if(atomView)excite(stage,f);
  if(optics)expose(stage,f,s);
  if(frame)refresh(s);
 }
 function applyMode(stage,atomView,optics,frame){
  reveal(optics||stage==='surface');stand.visible=!atomView;
  column.visible=!atomView&&!frame;exit.visible=!atomView;
  xray.visible=stage==='surface'||stage==='extractImage';
  section.visible=atomView;paths.visible=optics;extraction.visible=stage==='extractImage';
  active.m.visible=frame;point.visible=frame;
  comparison.visible=stage==='normalize'||stage==='dichroism';
 }
 update('overview',0,null);
 return {update};
}
