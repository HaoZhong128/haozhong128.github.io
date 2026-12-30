import {XPCS,pixelP,referenceFrame,shells,specklesAt,particlesAt,excluded} from './aps-xpcs.js';
import {clamp,mix} from './aps-time.js';
const navy=0x25435f,iron=0x547694,steel=0xb6cadd,copper=0xc17945,teal=0x008e96,orange=0xf89d10,ink=0x10213b;
const tau=Math.PI*2,zD=XPCS.distance,N=XPCS.side,half=(N-1)/2,span=.188,pitch=span/N;
const point=([x,y,z])=>[-x*.011,y*.011,z*.011];
const panel=(x,y,offset=.001)=>[-x*pitch,y*pitch,zD-offset];
const steps=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
function palette(){
 const stops=[[9,21,48],[21,54,102],[20,123,166],[46,198,198],[241,224,105],[255,145,36],[255,248,210]];
 return steps(512,i=>{
  const t=i/511*(stops.length-1),j=Math.min(stops.length-2,Math.floor(t));
  return mix(stops[j],stops[j+1],t-j).map(Math.round);
 });
}
const colors=palette();
export function buildXPCS(kit,root,mark){
 const T=kit.THREE;
 function group(name,chapter,parent=root){
  const g=new T.Group();g.name=name;g.userData.chapter=chapter;parent.add(g);return g;
 }
 const cell=group('8-ID-I · sample cell','sample'),tube=group('8-ID-I · flight tube','speckle'),detector=group('8-ID-I · CdTe camera','speckle');
 const events=group('8-ID-I · events','speckle'),motion=group('Projected motion','brownian',events),flight=group('Small-angle flux','speckle',events);
 const box=(g,x,y,z,w,h,d,c,opt)=>kit.box(x,y,z,w,h,d,c,g,opt);
 const rod=(g,x,y,z,r,l,c,ax='z',opt)=>kit.cylinder(x,y,z,r,l,c,g,ax,opt);
 function rim(g,z,r,w,c,open=false){
  const geom=new T.TorusGeometry(r,w,7,52,open?Math.PI*1.18:tau);
  const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:c,metalness:.5,roughness:.36}));
  if(open)m.rotation.z=-Math.PI*.62;
  m.position.z=z;g.add(m);return m;
 }
 // Cell windows separate from the mount. The projected particle patch
 // is magnified independently from the physical sample holder.
 for(const sign of [-1,1]){
  const z=.012*sign;
  rim(cell,z,.047,.0057,iron);rim(cell,z*.92,.041,.0018,copper);
  rod(cell,0,0,z,.04,.0013,0x6fbada,'z',{opacity:.115,transparent:true,depthWrite:false});
  for(const i of steps(8,i=>i*tau/8)){
   const x=.047*Math.cos(i),y=.047*Math.sin(i);
   rod(cell,x,y,z*1.41,.00255,.003,steel);
   rod(cell,x,y,z*1.53,.00104,.0031,ink);
  }
  box(cell,sign*.054,0,0,.011,.057,.032,teal);
  box(cell,sign*.053,-.047,0,.009,.06,.027,iron);
 }
 rod(cell,0,0,0,.04,.022,0x71d6dd,'z',{transparent:true,opacity:.13,depthWrite:false});
 for(const [y,w,h,d,c] of [[-.076,.14,.009,.07,steel],[-.087,.127,.014,.062,navy],[-.1,.145,.011,.09,teal],[-.112,.165,.012,.12,iron],[-.127,.185,.018,.135,navy]])
  box(cell,0,y,0,w,h,d,c);
 for(const sign of [-1,1])rod(cell,sign*.082,-.087,0,.008,.029,copper,'x');
 for(const z of [-.175,-.168,-.12,-.114,-.108])rim(cell,z,.016,.0022,z<-.16?navy:steel);
 rod(cell,0,0,-.14,.013,.063,teal,'z',{opacity:.18,transparent:true,depthWrite:false});
 box(cell,0,-.075,-.14,.024,.114,.04,steel);
 mark('8-ID-I · sample','8-ID-I · 样品',[0,0,0],'sample','overview sample');
 mark('6 µm','6 μm',[.034,.009,0],'brownian','sample brownian');
 // Axial cutaway keeps the flight path and both faces visible.
 const tubeSkin=new T.Mesh(new T.CylinderGeometry(.202,.202,10.66,40,1,true,0,2.68).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:steel,roughness:.4,transparent:true,opacity:.31,side:T.DoubleSide,depthWrite:false}));
 tubeSkin.position.z=5.83;tube.add(tubeSkin);
 for(const z of [.5,.61,2.6,4.7,6.8,8.9,10.95,11.16]){
  rim(tube,z,.205,.014,iron,true);rim(tube,z+.032,.204,.011,steel,true);
 }
 for(const sign of [-1,1])box(tube,sign*.165,-.28,5.84,.04,.052,10.94,iron);
 for(const z of [1.2,3.6,6,8.4,10.8]){
  box(tube,0,-.32,z,.52,.054,.21,navy);
  box(tube,0,-.249,z,.235,.098,.14,teal);
 }
 mark('Flight tube','飞行管',[0,-.18,5.82],'speckle');
 // A magnified 137 × 137 crop of one module, behind a beamstop.
 box(detector,0,0,zD+.218,.262,.25,.373,navy);
 box(detector,0,0,zD+.021,.248,.237,.041,ink);
 for(const sign of [-1,1]){
  box(detector,sign*.11,0,zD+.002,.022,.229,.014,steel);
  box(detector,0,sign*.104,zD+.001,.204,.016,.014,iron);
  box(detector,sign*.124,0,zD+.126,.014,.23,.22,teal);
  for(const y of [-.096,0,.096])rod(detector,sign*.11,y,zD-.005,.0034,.004,navy);
  for(let j=0;j<9;j++)box(detector,sign*.132,0,zD+.16+.023*j,.009,.17,.012,iron);
 }
 for(const z of [zD+.06,zD+.29]){
  box(detector,0,-.152,z,.219,.069,.058,steel);box(detector,0,-.202,z,.32,.037,.09,teal);
 }
 rod(detector,0,0,zD-.009,7*pitch,.005,navy);
 rim(detector,zD-.012,6.5*pitch,.0007,copper);
 box(detector,0,-.049,zD-.009,2.9*pitch,.096,.002,iron);
 mark('EIGER · CdTe','EIGER · 碲化镉',[.105,.09,zD],'speckle','speckle shells relax diffusion');
 mark('P', 'P',panel(...pixelP,.004),'pairs','pairs');
 const data=new Uint8Array(N*N*4),tex=new T.DataTexture(data,N,N,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;
 const screen=new T.Mesh(new T.PlaneGeometry(span,span),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false}));
 screen.name='EIGER · active window';screen.rotation.y=Math.PI;screen.position.z=zD;events.add(screen);
 const cursor=new T.Mesh(new T.RingGeometry(.004,.0053,36),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,toneMapped:false}));
 cursor.position.fromArray(panel(...pixelP,.002));events.add(cursor);
 const row=kit.line([panel(-68,pixelP[1]),panel(68,pixelP[1])],0xffffff,events,.62);
 // Magnified, spatially registered neighbourhoods, showing real samples
 // from this synthetic frame sequence on both sides of the same beamstop.
 const pairViews=group('EIGER · paired pixels','pairs',events);
 function patch(fixed){
  const M=21,h=(M-1)/2,dx=fixed?.048:-.048,c=fixed?0x10cfc8:orange;
  const at=(x,y,z=0)=>[dx+x,-.047+y,zD-.016-z];
  const rgba=new Uint8Array(M*M*4),texture=new T.DataTexture(rgba,M,M,T.RGBAFormat);
  texture.colorSpace=T.SRGBColorSpace;texture.magFilter=texture.minFilter=T.NearestFilter;
  const mesh=new T.Mesh(new T.PlaneGeometry(.0588,.0588),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false}));
  mesh.name=fixed?'EIGER · I(t)':'EIGER · I(t + τ)';
  mesh.rotation.y=Math.PI;mesh.position.fromArray(at(0,0));pairViews.add(mesh);
  const frame=new T.MeshBasicMaterial({color:c,toneMapped:false});
  for(const sign of [-1,1])for(const hor of [true,false]){
   const edge=new T.Mesh(new T.BoxGeometry(hor?.063:.002,hor?.002:.063,.0005),frame);
   edge.position.fromArray(at(hor?0:sign*.0305,hor?sign*.0305:0,.0002));pairViews.add(edge);
  }
  const centre=new T.Mesh(new T.RingGeometry(.0024,.0031,36),cursor.material);
  centre.position.fromArray(at(0,0,.00045));pairViews.add(centre);
  let previous=-1;
  return t=>{
   const key=fixed?referenceFrame:t;
   if(previous===key)return;
   const source=fixed?specklesAt(key):null;
   for(let j=0;j<M;j++)for(let i=0;i<M;i++){
    const k=(half+pixelP[1]+j-h)*N+half+pixelP[0]+i-h;
    const rgbaAt=4*(j*M+i);
    if(source){
     const rgb=colors[Math.round(511*(1-Math.exp(-source[k]*.51)))];
     rgba[rgbaAt]=rgb[0];rgba[rgbaAt+1]=rgb[1];rgba[rgbaAt+2]=rgb[2];
    }else for(let v=0;v<3;v++)rgba[rgbaAt+v]=data[4*k+v];
    rgba[rgbaAt+3]=255;
   }
   texture.needsUpdate=true;previous=key;
  };
 }
 const patches=[patch(true),patch(false)];
 const overlays=shells.map(s=>{
  const path=steps(145,i=>panel(s.radius*Math.cos(Math.PI*i/144),s.radius*Math.sin(Math.PI*i/144),.0012));
  const outline=kit.line(path,s.bright,events,.87);outline.material.toneMapped=false;
  const dots=kit.particles(s.pixels.length,.00165,s.bright,events);
  kit.setParticles(dots,s.pixels.map(([x,y])=>panel(x,y,.002)));dots.material.toneMapped=false;
  return {outline,dots};
 });
 const grains=kit.particles(XPCS.count,.00165,0x047f98,motion),tracked=kit.particles(5,.00234,0xe76828,motion);
 const tracks=steps(5,j=>{const l=kit.line(steps(61,()=>[0,0,0]),0x97471c,motion,1);l.frustumCulled=false;return l;});
 const incident=kit.particles(54,.00157,orange,motion),scattered=kit.particles(160,.0078,orange,flight);
 rod(motion,0,0,0,.031,.019,0xf6c755,'z',{opacity:.09,transparent:true,depthWrite:false});
 const axes=steps(10,j=>{
  const a=tau*j/10,r=.083;
  return kit.line([[0,0,0],[r*Math.cos(a),r*Math.sin(a),zD]],0xffa322,flight,.57);
 });
 let lastFrame=-1;
 function paint(frame){
  if(frame===lastFrame)return;
  lastFrame=frame;const image=specklesAt(frame);
  for(let i=0;i<image.length;i++){
   const rgb=excluded(i%N-half,Math.floor(i/N)-half)?[8,17,32]:colors[Math.round(511*(1-Math.exp(-image[i]*.51)))];
   data[4*i]=rgb[0];data[4*i+1]=rgb[1];data[4*i+2]=rgb[2];data[4*i+3]=255;
  }
  tex.needsUpdate=true;
 }
 function update(stage,f,s){
  events.visible=!!s;screen.visible=!!s&&s.travel>.96;
  if(!s)return;
  const {frame,travel}=s;
  motion.visible=travel<.06;flight.visible=stage==='speckle'&&travel>.00001&&travel<.996;
  if(motion.visible){
   const active=s.particles.map(point);
   kit.setParticles(grains,active);kit.setParticles(tracked,s.field?[active[s.field.n-1]]:active.slice(0,5));
   const speed=stage==='sample'?4*f:2*f;
   kit.setParticles(incident,steps(54,i=>[.003*Math.cos(3.7*i),.003*Math.sin(3.7*i),-.183+.183*((i/54+speed)%1)]));
   for(const [j,l]of tracks.entries()){
    l.visible=stage==='brownian'||stage==='speckle';
    if(!l.visible)continue;
    const a=l.geometry.attributes.position;
    for(let i=0;i<=Math.min(60,frame);i++)a.setXYZ(i,...point(particlesAt(i)[j]));
    a.needsUpdate=true;l.geometry.setDrawRange(0,Math.min(61,frame+1));
   }
  }
  if(flight.visible){
   for(const line of axes)line.scale.setScalar(travel);
   kit.setParticles(scattered,steps(160,i=>{
    const a=tau*(i%10)/10,u=clamp(travel-.115*Math.floor(i/10)/15);
    return [.083*u*Math.cos(a),.083*u*Math.sin(a),zD*u];
   }));
  }
  if(screen.visible)paint(frame);
  pairViews.visible=stage==='pairs';
  if(pairViews.visible)for(const draw of patches)draw(frame);
  row.visible=stage==='speckle'&&travel>.96;cursor.visible=row.visible||stage==='pairs';
  for(const [j,{dots,outline}] of overlays.entries()){
   const progress=clamp(s.scan-j);dots.visible=outline.visible=progress>0;
   if(!outline.visible)continue;
   dots.count=Math.floor(progress*shells[j].pixels.length);
   outline.geometry.setDrawRange(0,1+Math.round(progress*144));
   const fade=stage==='relax'?clamp((s.series[j].g2[s.lag]-1)/(s.series[j].g2[0]-1)):stage==='diffusion'&&j>s.zone?.07:1;
   outline.material.opacity=.24+.71*fade;
   dots.material.transparent=true;dots.material.opacity=.36+.64*fade;
  }
 }
 update('',0,null);
 return {update};
}
