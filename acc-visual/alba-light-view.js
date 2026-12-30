import {SCW,axis,orbit,rayPoint,gates,rays,horizontalAngle} from './alba-light.js';
import {add,sub,mul,clamp,smooth} from './alba-time.js';
const blue=0x28629c,navy=0x254967,steel=0xaac0d3,white=0xe1eaf2,teal=0x168293,copper=0xca7844,rose=0xb24163,gold=0xf69612,violet=0x8e51ca;
const steps=(n,a,b)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
export function buildLight(kit,root){
 const T=kit.THREE,overlay=new T.Group(),caps=[],obj=new T.Object3D(),tmp=new T.Vector3(),poles=117;
 root.add(overlay);
 const part=(name,id,z,parent=root)=>{const g=new T.Group();g.name=name;g.position.fromArray(axis(z));g.userData.chapter=id;parent.add(g);return g;};
 const block=(g,x,y,z,w,h,d,c,opts)=>kit.box(x,y,z,w,h,d,c,g,opts);
 const post=(g,x,y,z,r,d,c,axis='y')=>kit.cylinder(x,y,z,r,d,c,g,axis);
 const mount=(g,w=.47,d=.38,h=.48)=>{
  block(g,0,-h,0,w,.038,d,navy);block(g,0,-h*.67,0,w*.5,h*.55,d*.61,steel);
  for(const sign of [-1,1])block(g,w*sign*.36,-h*.68,0,.026,h*.53,d*.58,iron);
  block(g,0,-h*.4,0,w,.039,d*.91,teal);
 };
 const iron=0x4e7295;
 const cut=(g,z,r,l,c,top=false)=>{
  const geometry=new T.CylinderGeometry(r,r,l,36,1,true,top?Math.PI/2:-Math.PI/2,Math.PI).rotateX(Math.PI/2);
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color:c,roughness:.43,metalness:.37,side:T.DoubleSide}));
  m.position.z=z;g.add(m);if(top)caps.push(m);return m;
 };
 const scw=part('BL04 · SCW30','wiggler',0);
 for(const side of [-1,1]){
  const g=part('NbTi','wiggler',0,scw);
  if(side>0)caps.push(g);
  const series=(geo,mat,offset,flip)=>{
   const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0xffffff,roughness:.44,metalness:.35}),poles);
   for(let i=0;i<poles;i++){
    const z=(i-58)*SCW.period/2;
    m.setMatrixAt(i,new T.Matrix4().makeTranslation(0,side*offset,z));
    m.setColorAt(i,new T.Color(flip?((i%2===0)===(side===1)?rose:blue):mat));
   }g.add(m);
  };
  series(new T.BoxGeometry(.091,.023,.012),blue,.03,true);
  series(new T.BoxGeometry(.12,.009,.014),copper,.045,false);
  series(new T.BoxGeometry(.071,.004,.009),steel,.017,false);
  block(g,0,side*.063,0,.178,.026,1.81,navy);
 }
 for(const sign of [-1,1]){
  const cap=sign===1;
  cut(scw,0,.185,1.93,iron,cap);cut(scw,0,.155,1.9,steel,cap);
  for(const z of [-.97,-.91,-.6,-.3,0,.3,.6,.91,.97])cut(scw,z,.202,.027,steel,cap);
  for(const z of steps(5,-.87,.87))block(scw,.088*sign,-.103,z,.048,.077,.052,teal);
 }
 for(const dir of [-1,1]){
  const g=part('SCW30 · bellows','wiggler',dir*1.45);
  for(const z of steps(8,-.25,.25))cut(g,z,.088,.023,steel);
  cut(g,0,.056,1,iron);mount(part('SCW30 · support','wiggler',dir*.69),.55,.29,.57);
 }
 // The photon front end follows the tangent. The electron continues on the ring.
 const transport=part('FE04 · white beam','aperture',0);
 function pipe(a,b,r=.139){
  const m=kit.pipe(steps(10,a,b).map(z=>axis(z)),r,0x92acbc,transport);m.scale.x=a<14?2.45:a<25?2.13:a<29?3.4:1;
  m.name='FE04 · pipe '+a+'–'+b;
  Object.assign(m.material,{transparent:true,opacity:.155,depthWrite:false});return m;
 }
 for(const [a,b,r]of [[1.95,10.48,.121],[10.78,13.85,.17],[14.13,18.16,.146],[18.27,20.36,.137],[21.69,22.77,.156],[23,24.45,.128],[25.13,25.48,.126],[25.72,28.28,.092],[28.34,28.9,.096]])pipe(a,b,r);
 for(const z of [3.15,5.13,7.14,9.3,11.55,13.05,15.58,17.09,19.65,22.27,23.91,26.5,27.7]){
  const g=part('FE04 · pump',z<20?'aperture':'mirror',z);
  cut(g,0,.182,.113,navy);cut(g,-.069,.183,.017,steel);post(g,0,-.238,0,.081,.235,iron);mount(g,.435,.23,.69);
 }
 const blades=[];
 for(const aperture of gates.filter(g=>g.w)){
  const {id,z,w,h}=aperture,g=part(id,z<20?'aperture':z<24?'mirror':z<27?'monochromator':'focus',z);
  const mag=z<26?.033:.098,x=w*mag/2,y=h*mag/2;
  for(const sign of [-1,1]){
   const jaw=block(g,sign*(x+.066),0,0,.132,2*y+.24,.126,id==='fixed'?iron:teal);
   const slit=block(g,0,sign*(y+.047),0,x*2,.094,.1,id==='fixed'?copper:blue);
   block(g,sign*(x+.005),0,-.065,.01,2*y,.004,copper);
   block(g,0,sign*(y+.004),-.052,x*2,.008,.006,copper);
   if(id!=='fixed'){post(g,sign*(x+.186),0,0,.024,.115,steel,'x');post(g,sign*(x+.26),0,0,.058,.103,navy,'x');}
   blades.push(jaw,slit);
  }
  mount(g,2*x+.29,.201,.61);
 }
 for(const [name,z]of [['Gate',18.2],['CVD 320 µm',18.7],['CVD 150 µm',18.9],['Be',28.3]]){
  const g=part(name,z<20?'aperture':'focus',z);
  for(const t of [-1,1])cut(g,.023*t,.193,.038,steel,t>0);
  if(name==='Gate'){block(g,0,.345,0,.156,.35,.051,blue);post(g,0,.543,0,.068,.185,steel);}
  else block(g,0,0,0,.42,.202,.009,0x61b8cc,{transparent:true,opacity:.26,depthWrite:false});
 }
 const mirror=part('Si · Rh · Pt','mirror',21);
 mount(mirror,.69,.97,.59);
 const face=part('Mirror coating','mirror',0,mirror);face.rotation.x=-.0125;
 block(face,0,-.061,0,.84,.105,1.2,iron);
 for(const [i,tint]of [0x82a8ca,0xd7d8d2,0x7d919e].entries())block(face,(i-1)*.28,-.006,0,.272,.009,1.19,tint);
 for(const z of [-.37,.37])post(mirror,0,-.169,z,.066,.136,steel);
 const screen=part('Fluorescent screen · out','mirror',23.6);block(screen,0,.26,0,.27,.15,.014,teal);post(screen,0,.39,0,.025,.13,steel);
 const dcm=part('Si(111) · DCM','monochromator',24.8);
 mount(dcm,.637,.681,.57);
 for(const [i,z]of [24.8,SCW.dcm2].entries()){
  const g=part('Si(111) · '+(i+1),'monochromator',z);
  const si=i?1:-1;g.rotation.x=-.5*(Math.atan(.025+.104/(SCW.dcm2-24.8))+Math.atan(.025));
  block(g,0,si*.016,0,.554,.032,.124,0x4a9bac);
  // Cutaway marks emphasise the parallel orientation of the two sets of planes.
  for(const v of [-1,1])for(let j=0;j<4;j++){
   block(g,v*.2774,si*(.003+j*.007),0,.0014,.00165,.118,0xb0f6ff);
  }
  block(g,0,si*.045,0,.59,.023,.138,navy);
  for(const sign of [-1,1]){post(g,sign*.204,si*.07,0,.014,.19,copper,'z');block(g,sign*.268,si*.076,0,.058,.047,.145,0xe9a45a);}
  const cooling=kit.pipe([[-.21,si*.07,.094],[-.3,si*.085,.113],[-.328,si*.12,.04],[-.301,si*.073,-.09]],.011,steel,g);
 }
 for(const [z,vertical]of [[29.9,true],[30.3,false]]){
  const g=part(vertical?'KB · V':'KB · H','focus',z);
  const h=part('W / Si','focus',0,g);
  if(vertical)h.rotation.x=-.066;else h.rotation.y=.048;
  const place=(r,d,w,c)=>vertical?block(h,0,-r,0,w,d,.3,c):block(h,-r,0,0,d,w,.3,c);
  place(.029,.05,.22,iron);place(.003,.006,.2,0x57b8bd);place(.065,.022,.23,navy);
  for(const sign of [-1,1]){const k=sign*.092;if(vertical)post(g,0,-.117,k,.023,.105,copper);else post(g,-.132,0,k,.022,.13,copper,'x');}
  mount(g,.36,.25,.44);
 }
 const ph=part('Pinhole','focus',30.69);
 for(const sign of [-1,1]){
  block(ph,sign*.047,0,0,.069,.17,.018,navy);
  block(ph,0,sign*.049,0,.026,.072,.018,teal);
 }
 const clear=m=>{Object.assign(m.material,{transparent:true,depthWrite:false,depthTest:false,toneMapped:false});m.renderOrder=10;return m;};
 const orbitLine=clear(kit.line(steps(1800,-1.23,1.23).map(orbit),0x226fe3,overlay,.8));
 const guide=clear(kit.line([[0,0,-1.16],[0,0,1.16]],0x607a8d,overlay,.6));
 const bunch=clear(kit.particles(32,.0038,0x1065d4,overlay)),fan=clear(kit.particles(128,.0024,gold,overlay));
 const lines=(n,opacity)=>{
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*6),3),colors=new T.BufferAttribute(new Float32Array(n*6),3);
  geo.setAttribute('position',pos);geo.setAttribute('color',colors);
  const line=clear(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,opacity})));line.frustumCulled=false;overlay.add(line);
  let i=0;const paint=new T.Color();
  return {reset(){i=0;},draw(a,b,c){paint.setHex(c);for(const p of [a,b]){pos.setXYZ(i,...p);colors.setXYZ(i++,paint.r,paint.g,paint.b);}},done(){geo.setDrawRange(0,i);pos.needsUpdate=colors.needsUpdate=true;}};
 };
 const flight=lines(5200,.42),edges=lines(140,.72);
 const front=clear(kit.particles(300,1,0xffffff,overlay)),dead=clear(kit.particles(300,1,0xffffff,overlay));
 const fixed=[];for(const c of root.children)if(c!==overlay)c.traverse(m=>{if(m.material)fixed.push([m.material,m.material.transparent,m.material.opacity,m.material.depthWrite]);});
 let previous;
 function update(stage,f,s){
  const active=!!s,wig=stage==='wiggler',status=active||stage==='overview'||stage==='storage'?'lit':'dim';
  if(status!==previous){
   previous=status;const dim=status==='dim';
   for(const [m,t,o,d]of fixed){m.transparent=dim||t;m.opacity=dim?o*.098:o;m.depthWrite=!dim&&d;m.needsUpdate=true;}
  }
  for(const cap of caps)cap.visible=!active;
  overlay.visible=active;if(!s)return;
  orbitLine.visible=guide.visible=bunch.visible=fan.visible=wig;
  flight.reset();edges.reset();front.count=dead.count=0;
  if(wig){
   kit.setParticles(bunch,steps(24,-.008,.003).map((ds,i)=>add(orbit(s.z+ds),[.002*Math.sin(i*1.63),.003*Math.cos(i*2.85),0])));
   // Show a few tangent emissions at once. The magnified excursion and
   // tangent slopes use different scales. No narrow coherent peak is implied.
   const emitted=[];
   for(let i=0;i<107;i++){
    const u=s.z-.00124*i;if(Math.abs(u)>.875)continue;
    const source=orbit(u),length=(s.z-u)*1.51;
    const destination=add(source,[horizontalAngle(u)*236*length,.026*length*Math.sin(i*5.2),length]);
    emitted.push(destination);if(i%4===0)edges.draw(source,destination,gold);
   }
   kit.setParticles(fan,emitted);
  }else{
   // Orthogonal guides are carried by the same rays and pinch in sequence.
   if(stage==='focus'||stage==='mirror'){
    const focus=stage==='focus',start=focus?29.08:19.07,end=focus?31:22.87;
    const spans=focus?[.02,.04]:[.34,.08];
    for(const sign of [-1,1])for(const j of [0,1]){
     const ray={id:0,h:j?0:sign*spans[0],v:j?sign*spans[1]:0};
     const L=Math.min(end,s.z);
     if(L<=start)continue;
     const pts=steps(30,start,L).map(z=>rayPoint(ray,z));
     for(let i=1;i<pts.length;i++)edges.draw(pts[i-1],pts[i],j?teal:blue);
    }
   }
   const z=s.z,trail=stage==='fan'?Math.max(0,z-5.8):Math.max(0,z-(stage==='aperture'?3.88:stage==='focus'?1.31:1.99));
   for(const r of rays){
    const tip=Math.min(z,r.stop);if(tip<trail)continue;
    const c=r.energy===30?gold:r.energy<30?0xe55534:violet;
    if(r.id%4===0||z>=24.76&&r.energy===30){
     const path=[trail,...[21,24.8,SCW.dcm2,26,27,28,29,29.9,30.3,30.4,30.5,30.6,30.69,30.74,30.87].filter(u=>u>trail&&u<tip),tip];
     for(let i=1;i<path.length;i++)flight.draw(rayPoint(r,path[i-1]),rayPoint(r,path[i]),c);
    }
    const blocked=r.stop<=z;if(blocked&&z-r.stop>.26)continue;
    const m=blocked?dead:front;obj.position.fromArray(rayPoint(r,tip));
    const radius=clamp(s.distance*.0038,.003,.014);
    obj.scale.setScalar(radius*(blocked?1.26:1));obj.updateMatrix();m.setMatrixAt(m.count,obj.matrix);
    m.setColorAt(m.count++,new T.Color(blocked?rose:c));
   }
  }
  flight.done();edges.done();for(const m of[front,dead]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
 }
 return {update,overlay,poles,scw,front};
}
