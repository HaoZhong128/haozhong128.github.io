import {XFM,channels,fieldAt,acquire,rasterIndex,mapRGB} from './aus-maia.js';
import {mul,mix,clamp,fraction,smooth} from './aus-time.js';
import {Z} from './aus-light.js';
const navy=0x19395a,steel=0x92adc4,blue=0x206fa9,teal=0x038380,copper=0xbe7843,iron=0x445f7a,ink=0x132e4a;
const photon=0xffa617,fe=0xff6d28,cu=0x029eac,reject=0xc5365e,silver=0xd7e5ee,cyan=0x26b6d7;
const {nx,ny,pitch,bore,sensorZ,thickness}=XFM,spanX=nx*pitch,spanY=ny*pitch;
const tau=2*Math.PI,list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const colorFor=e=>!e.accepted?reject:e.key==='Fe'?fe:e.key==='Cu'?cu:0xd4dbe1;
const origin=[0,0,0];

// The ore is an invented polished section. This neutral base texture is
// derived from the synthetic morphology, never from the corrected data.
function stoneTexture(){
 const W=nx*8,H=ny*8,pixels=new Uint8Array(W*H*4);
 const field=list(nx*ny,fieldAt);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=i/8-.5,y=(H-1-j)/8-.5,ix=Math.floor(x),iy=Math.floor(y);
  const value=(a,b)=>field[clamp(a,0,nx-1)+clamp(b,0,ny-1)*nx].Fe;
  const a=x-ix,b=y-iy;
  const grain=(1-b)*((1-a)*value(ix,iy)+a*value(ix+1,iy))+b*((1-a)*value(ix,iy+1)+a*value(ix+1,iy+1));
  const v=51+1.49*grain+6*Math.sin(i*.69-j*.78)+5*Math.sin(i*23+j*137)+9*Math.cos(i*.29+j*.231);
  pixels.set([v+grain*.21,v+12,v+22-grain*.33,255],4*(j*W+i));
 }
 return [pixels,W,H];
}
export function buildMaia(kit,root,mark){
 const T=kit.THREE;
 function group(name,id,parent=root){
  const g=new T.Group();g.name=name;g.userData.chapter=id;parent.add(g);return g;
 }
 const slide=group('XFM · XY stage','sample'),base=group('XFM · translation rails','raster');
 const head=group('Maia · head','maia'),housing=group('Maia · body','maia',head);
 const events=group('XFM · signals','event'),atom=group('Fe · K / L','vacancy',events);
 const beam=group('XFM · incident beam','sample',events),returns=group('Maia · collection','maia',events);
 const motion=group('XFM · scan','raster',events);
 const box=(g,x,y,z,w,h,d,c,opts)=>kit.box(x,y,z,w,h,d,c,g,opts);
 const post=(g,x,y,z,r,len,c,axis='z',opts)=>kit.cylinder(x,y,z,r,len,c,g,axis,opts);
 const mat=(c,opts)=>new T.MeshStandardMaterial({color:c,metalness:.38,roughness:.4,side:T.DoubleSide,...opts});
 function rim(g,z,r,w,c,opts){
  const m=new T.Mesh(new T.TorusGeometry(r,w,7,52),mat(c,opts));m.position.z=z;g.add(m);return m;
 }
 function port(g,z,r0,r1,d,c){
  const path=[[r0,-d/2],[r1,-d/2],[r1,d/2],[r0,d/2],[r0,-d/2]].map(([x,y])=>new T.Vector2(x,y));
  const m=new T.Mesh(new T.LatheGeometry(path,64).rotateX(Math.PI/2),mat(c));m.position.z=z;g.add(m);return m;
 }
 function surface(g,name,z,data,w,h,alpha=false){
  const [pixels,width,height]=data,tex=new T.DataTexture(pixels,width,height,T.RGBAFormat);
  tex.colorSpace=T.SRGBColorSpace;tex.magFilter=alpha?T.NearestFilter:T.LinearFilter;tex.minFilter=T.NearestFilter;tex.needsUpdate=true;
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:alpha,side:T.DoubleSide,depthWrite:!alpha,toneMapped:false}));
  plane.position.z=z;plane.rotation.y=Math.PI;plane.name=name;g.add(plane);return plane;
 }
 // Independent translation guides and two micrometer drives. The sample
 // stays normal to the beam while the carriage moves in both directions.
 for(const z of [.007,.014]){
  box(base,0,-.031,z,.089,.005,.006,iron);
  post(base,0,-.027,z,.0015,.083,steel,'x');
 }
 box(base,0,-.037,.011,.086,.006,.025,navy);
 box(base,0,-.042,.011,.102,.003,.033,steel);
 for(const i of [-1,1]){
  box(base,i*.038,-.030,.011,.008,.013,.02,teal);
  box(slide,i*.015,-.011,.004,.003,.038,.005,iron);
  post(slide,i*.0145,0,.001,.0011,.027,steel,'y');
  for(const y of [-.008,.008]){
   box(slide,i*.012,y,.001,.005,.004,.004,steel);
   post(slide,i*.012,y,-.0012,.00087,.0007,iron);
  }
 }
 post(base,.051,-.030,.011,.006,.018,teal,'x');
 post(base,.043,-.030,.011,.004,.004,copper,'x');
 box(slide,0,-.024,.007,.043,.006,.016,blue);
 box(slide,0,-.02,.007,.041,.002,.015,steel);
 post(slide,-.018,-.015,.005,.004,.011,teal,'y');
 box(slide,0,0,.0015,.025,.022,.002,0x84c9d6,{transparent:true,opacity:.32,depthWrite:false});
 box(slide,0,0,.00027,spanX+.0006,spanY+.0006,.00048,iron);
 surface(slide,'XFM · polished grain',0,stoneTexture(),spanX,spanY);
 const rgba=new Uint8Array(nx*ny*4);
 const map=surface(slide,'XFM · measured grid',-.000062,[rgba,nx,ny],spanX,spanY,true);
 map.userData.chapter='map';
 // The sensor is on the source side. An annular case and a distinct
 // central capillary leave a clear, cylindrical 0.5 mm diameter beam path.
 for(const [z,r0,r1,d,c]of [[-.022,.006,.022,.018,navy],[-.030,.001,.018,.002,steel],
  [-.0132,.004,.019,.004,teal],[-.0077,.0144,.019,.0104,iron],[-.0035,.0144,.0195,.002,steel],
  [-.0111,.002,.01445,.0013,ink]])port(housing,z,r0,r1,d,c);
 for(const z of [-.028,-.025,-.022,-.019,-.016])rim(housing,z,.022,.00078,steel);
 for(const i of list(12,j=>j*tau/12)){
  const x=.01742*Math.cos(i),y=.01742*Math.sin(i);
  post(housing,x,y,-.0029,.0007,.00072,navy);
 }
 for(const side of [-1,1]){
  box(housing,side*.023,0,-.022,.004,.031,.021,blue);
  box(housing,side*.024,-.017,-.022,.004,.022,.019,steel);
  box(housing,side*.024,-.031,-.023,.017,.006,.028,navy);
  for(let i=0;i<4;i++)post(housing,side*.012,.0038*(i-1.5),-.0345,.0012,.007,copper);
 }
 const aperture=port(head,-.02045,bore,.00069,.0211,copper);aperture.name='Maia · 0.5 mm bore';
 const mask=port(head,-.01022,bore,.00186,.00042,steel);mask.name='Maia · central aperture plate';
 rim(head,-.00998,.00032,.000064,copper);

 // Keep the annular support and a cut-away readout carrier behind the
 // silicon. The sensor board has a square clearance, the beam a round bore.
 const board=group('Maia · readout carrier','maia',head);
 const pcb=0x165265;
 for(const side of [-1,1]){
  box(board,side*.0065,0,-.01065,.009,.022,.00043,pcb);
  box(board,0,side*.0065,-.01065,.004,.009,.00043,pcb);
  for(const cross of [false,true]){
   const strip=group('Maia · contact strip','maia',board);
   strip.rotation.z=(side>0?0:Math.PI)+(cross?Math.PI/2:0);
   box(strip,0,.01077,-.01027,.0214,.00105,.00031,navy);
   for(const x of [-.0099,.0099])post(strip,x,.01077,-.00999,.00034,.00028,silver);
   for(const x of [-.00645,-.00215,.00215,.00645]){
    box(strip,x,.0109,-.01005,.00383,.00067,.00017,ink);
    box(strip,x,.01037,-.01006,.0029,.00019,.00011,copper);
   }
  }
 }
 const rings=port(board,-.011,.0111,.01448,.00088,iron);
 rings.name='Maia · mounting ring';rim(board,-.01047,.01413,.00021,steel);
 for(let j=0;j<8;j++){
  const a=j*tau/8+Math.PI/8;
  post(board,.01322*Math.sin(a),.01322*Math.cos(a),-.01039,.00043,.00028,silver);
 }
 const pads=new T.InstancedMesh(new T.BoxGeometry(.000928,.000928,thickness),mat(0xffffff),384);
 pads.name='Maia · 384 silicon elements';head.add(pads);
 const matrix=new T.Matrix4(),colour=new T.Color();
 for(const c of channels){
  const [x,y,z]=c.pos;
  pads.setMatrixAt(c.n-1,matrix.makeTranslation(x,y,z-thickness/2));
  pads.setColorAt(c.n-1,colour.setHex(((c.x>=10)^(c.y>=10))?0x397c9d:0x4c92ac));
 }

 const baseline=pads.instanceColor.array.slice(),total=new Uint16Array(channels.length);
 const glow=new T.Color(0x86e9b6);
 let previous=0;
 function showExposure(s){
  const n=s?.processed||0;
  if(previous===n)return;
  previous=n;total.fill(0);
  for(let i=0;i<n;i++){
   const e=s.pixel.events[i];
   if(e.accepted)total[e.n-1]++;
  }
  pads.instanceColor.array.set(baseline);
  for(let i=0;i<total.length;i++)if(total[i]){
   colour.fromArray(baseline,3*i).lerp(glow,1-.56**total[i]);
   pads.setColorAt(i,colour);
  }
  pads.instanceColor.needsUpdate=true;
 }
 const bloom=box(returns,0,0,0,.00105,.00105,.00012,fe);
 bloom.name='Maia · active channel';bloom.material.emissiveIntensity=.87;
 const highlight=rim(returns,0,.00116,.000089,0xffc659);
 highlight.material.emissive.setHex(0xffb22a);highlight.material.emissiveIntensity=.75;
 const incident=kit.particles(80,.000138,photon,beam);
 const throwLength=Z.focus-Z.h;
 const chief=kit.line([[0,0,-throwLength],origin],photon,beam,.7);
 chief.name='XFM · KB to sample';
 const envelope=group('XFM · focused rays','sample',beam);
 // Display envelope enlarged, but it stays inside the physical bore.
 for(let i=0;i<6;i++){
  const theta=tau*i/6;
  kit.line([[.00165*Math.cos(theta),.00165*Math.sin(theta),-throwLength],origin],photon,envelope,.28);
 }
 const aim=rim(beam,-.000067,.000295,.000048,photon);
 aim.material.emissive.setHex(photon);
 const signal=kit.particles(24,.00019,fe,returns),out=kit.particles(24,.00015,cu,returns);
 const hitPath=kit.line([origin,[0,0,sensorZ]],fe,returns,.94);hitPath.frustumCulled=false;
 const trail=kit.particles(90,.000113,fe,returns);
 const rowGuide=kit.line([[-spanX/2,-pitch*.5,-.000116],[spanX/2,-pitch*.5,-.000116]],0xffffff,slide,.77);
 rowGuide.name='XFM · row 10';
 rowGuide.material.toneMapped=false;
 motion.name='XFM · moving cursor';
 const scanPoint=rim(motion,-.000115,.000409,.000056,0xffffff);
 scanPoint.material.emissive.setHex(0xffffff);
 const crossX=kit.line([[-.001,0,-.00011],[.001,0,-.00011]],0xffffff,motion);
 const crossY=kit.line([[0,-.001,-.00011],[0,.001,-.00011]],0xffffff,motion);
 crossX.material.toneMapped=crossY.material.toneMapped=false;
 // An enlarged local shell diagram: only the K electrons and one donor
 // from the L shell are drawn. Radii are not atomic length measurements.
 const nucleus=kit.particles(19,.00032,fe,atom);
 kit.setParticles(nucleus,list(19,i=>[.00066*Math.sin(2.52*i)*Math.sqrt(i/19),.00066*Math.cos(2.52*i)*Math.sqrt(i/19),-.0007-.00019*Math.cos(1.8*i)]));
 const shell=(radius,c)=>rim(atom,-.00068,radius,.00008,c);
 shell(.00235,cyan);shell(.00524,steel);
 const electrons=kit.particles(3,.000432,0x126cc3,atom),exit=kit.particles(1,.000433,blue,atom);
 const vacancy=rim(atom,-.00103,.00053,.00009,0xfeac16);vacancy.position.x=.00235;
 const donor=kit.particles(1,.00045,0x00a59d,atom);
 const photo=kit.particles(1,.00034,photon,atom);
 const track=kit.line([[.00235,0,-.0007],[.0075,.0051,-.002]],blue,atom,.78);
 const line=kit.line([[.00235,0,-.0007],[.0042,-.00312,-.0007]],teal,atom,.8);


 mark('XFM · sample','XFM · 样品',[.0075,.006,0],'sample','overview sample');
 mark('Beam aperture','中心入射孔',[0,0,-.011],'sample');
 mark('Fe · K shell','铁 · K 层',[.00235,0,-.00071],'vacancy','vacancy fluorescence');
 mark('Fe · L shell','铁 · L 层',[-.004,.0034,-.00071],'fluorescence','vacancy fluorescence');
 mark('Maia · 384 Si','Maia · 384 路硅阵列',[-.0088,.0088,sensorZ],'maia','maia event spectrum');
 mark('0.5 mm bore','0.5 mm 小孔',[0,0,sensorZ],'maia');
 mark('Fixed spot','固定光斑',[0,0,0],'raster','raster correct');
 mark('28 × 18 µm','28 × 18 µm',[-.008,.005,0],'map','correct map');
 let lastGrid='';
 function paint(s,mode){
  const key=s.visited+mode;
  if(lastGrid===key)return;
  lastGrid=key;
  rgba.fill(0);const data=acquire();
  for(let i=0;i<s.visited;i++){
   const p=data[rasterIndex(i)];
   rgba.set([...mapRGB(p,mode),255],4*((ny-1-p.y)*nx+p.x));
  }
  map.material.map.needsUpdate=true;
 }
 const target=[.00235,0,-.00071],outer=[.0042,-.00312,-.00071];
 function shells(f,emitting){
  const absorbed=emitting||f>=.46,decay=emitting?smooth(fraction(f,.095,.42)):0;
  const shrink=emitting?1-smooth(fraction(f,.51,.71)):1;
  atom.scale.setScalar(shrink);atom.visible=shrink>.001;
  kit.setParticles(electrons,[[-.00235,0,-.00071],...(!absorbed?[target]:[])]);
  photo.visible=!absorbed;
  if(photo.visible)kit.setParticles(photo,[mix([target[0],target[1],-.0105],target,fraction(f,.025,.46))]);
  vacancy.visible=absorbed&&decay<1;
  vacancy.scale.setScalar(1+.13*Math.cos(31*f));
  track.visible=exit.visible=absorbed&&!emitting&&f<.93;
  if(exit.visible)kit.setParticles(exit,[mix(target,[.0075,.0051,-.002],fraction(f,.46,.93))]);
  line.visible=emitting&&decay<1;
  kit.setParticles(donor,[mix(outer,target,decay)]);
 }
 function endpoint(p,c){
  const [x,y,z]=p;
  bloom.position.set(x,y,z+.000075);highlight.position.set(x,y,z+.00019);
  bloom.material.color.setHex(c);bloom.material.emissive.setHex(c);
  highlight.material.color.setHex(c);highlight.material.emissive.setHex(c);
  hitPath.material.color.setHex(c);trail.material.color.setHex(c);
  const attr=hitPath.geometry.attributes.position;attr.setXYZ(1,x,y,z);attr.needsUpdate=true;
 }
 // As the camera approaches the aperture, open the near side of the tube.
 // The upstream rim still shows the entrance diameter in the section view.
 const section=[aperture,mask];
 function exposeBore(f,active){
  const fractionOpen=active?smooth(fraction(f,.025,.18)):0;
  for(const m of section){
   const n=m.geometry.index.count;
   m.geometry.setDrawRange(0,n-24*Math.round(fractionOpen*n/48));
  }
  for(const m of housing.children){
   const transparent=fractionOpen>0;
   if(m.material.transparent!==transparent)m.material.needsUpdate=true;
   Object.assign(m.material,{opacity:1-.93*fractionOpen,transparent,depthWrite:!transparent});
  }
 }
 function update(stage,f,s){
  events.visible=!!s;
  const collect=stage==='maia',count=stage==='event',hist=stage==='spectrum';
  const scan=stage==='raster',correct=stage==='correct',showMap=stage==='map';
  const shell=stage==='vacancy'||stage==='fluorescence';
  const sensorView=(collect&&f>.1)||count||hist;
  slide.visible=base.visible=!sensorView;
  head.visible=!(shell&&!(stage==='fluorescence'&&f>.69))&&!scan&&!correct&&!showMap;
  housing.visible=!s||stage==='sample'&&f<.43;
  exposeBore(f,stage==='sample');
  map.visible=scan||correct||showMap;
  slide.position.fromArray(s?s.travel:origin);
  rowGuide.visible=!!s?.profile;
  motion.position.x=s?.profile?(XFM.reference%nx-s.profile.cursor)*pitch:0;
  showExposure(count||hist?s:null);
  if(!s)return;
  const {hit,phase,channel}=s;
  beam.visible=stage==='sample'||scan||collect;
  if(beam.visible){
   const L=scan?.007:throwLength;
   kit.setParticles(incident,list(80,i=>[0,0,-L*((i/80-f*(scan?13:4)+14)%1)]));
   chief.visible=!scan;envelope.visible=stage==='sample';aim.scale.setScalar(1+.2*Math.sin(f*tau*13));
  }
  atom.visible=shell;
  if(shell)shells(f,stage==='fluorescence');
  returns.visible=collect||count||hist||stage==='fluorescence'&&f>=.42;
  motion.visible=scan||correct&&f>.2||!!s.profile;
  if(returns.visible){
   const isFlash=count&&phase>=.68||hist||stage==='fluorescence'&&f>=.93;
   const c=stage==='fluorescence'?fe:colorFor(hit);
   endpoint(channel.pos,c);
   bloom.visible=highlight.visible=isFlash;
   highlight.scale.setScalar(hist?1.1:1+.25*Math.sin(phase*tau*4));
   signal.visible=out.visible=collect;
   trail.visible=hitPath.visible=!collect;
   if(collect){
    // Several rays leave the sensor's angular acceptance. Only paths
    // terminating on a silicon pad generate a measured event.
    const seen=[],miss=[];
    for(let i=0;i<24;i++){
     const t=i/24+f*6,j=Math.floor(t),event=s.pixel.events[(37*i+j)%s.pixel.events.length];
     seen.push(mul(channels[event.n-1].pos,t-j));
     const theta=i*tau/24+j,rr=(t-j)*.024;
     miss.push([rr*Math.sin(theta),rr*Math.cos(theta),rr*(.18+.41*Math.sin(4*theta))]);
    }
    out.material.color.setHex(0xe59948);
    kit.setParticles(signal,seen);kit.setParticles(out,miss);
   }else{
    const emitting=stage==='fluorescence',u=emitting?fraction(f,.42,.93):hist?1:clamp(phase/.68);
    const from=emitting?mul(target,1-smooth(fraction(f,.42,.71))):origin;
    const attr=hitPath.geometry.attributes.position;attr.setXYZ(0,...from);attr.needsUpdate=true;
    hitPath.material.opacity=hist?.32:.82;
    const arr=list(42,i=>{
     const t=clamp(u-i*.005),point=mix(from,channel.pos,t);
     if(emitting)point[1]+=.00043*Math.sin(24*Math.PI*t)*Math.sin(Math.PI*t);
     return point;
    });
    kit.setParticles(trail,arr);
   }
  }
  if(map.visible)paint(s,showMap?(f<.31?'Fe':f<.63?'Cu':'mix'):correct?(f<.5?'Fe':'Cu'):'mix');
 }
 update('',0,null);
 return {update};
}
