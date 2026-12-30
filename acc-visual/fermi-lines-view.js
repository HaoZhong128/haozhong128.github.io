import {FEL1,FEL2,lineState,wiggle,density,harmonicCrests} from './fermi-lines.js';
import {lerp,clamp,smooth,fraction,mix} from './fermi-time.js';
const pi=Math.PI,tau=2*pi,sides=[-1,1];
const navy=0x23445d,frame=0x537693,pale=0xb8d0da,teal=0x038581,brass=0xc88740;
const coal=0x263849,steel=0x8da6b7,rose=0xc94a63,blue=0x1974ac;
const uv=0xce4099,cyan=0x00a6bd,amber=0xff9e22,violet=0x8555d1;
const frac=x=>x-Math.floor(x);
export function buildLines(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),active=new T.Group();
 root.name='FERMI · undulator hall';active.name='FERMI · current shot';
 kit.equipment.add(root);kit.beam.add(active);
 const inventory=[],panels=[],bins=new Map(),pose=new T.Object3D(),v=new T.Vector3();
 const primitives={
  block:new T.BoxGeometry(),ring:new T.TorusGeometry(1,.12,6,24).rotateY(pi/2),
  tube:new T.CylinderGeometry(1,1,1,16,1,true).rotateZ(pi/2),dot:new T.SphereGeometry(1,8,6)
 };
 const matrix=(p,w,h,d,a=0,b=0)=>{
  pose.position.fromArray(p);pose.rotation.set(0,-a,b,'YXZ');pose.scale.set(w,h,d);pose.updateMatrix();return pose.matrix;
 };
 function part(r,id,x,y,z,w,h,d,c,layer='body',shape='block',a=0,b=0,absolute=false){
  const k=[r.z,id,layer,shape,Math.floor(x/6)].join('/');
  if(!bins.has(k))bins.set(k,{r,id,layer,shape,parts:[]});
  const p=[x,y,(absolute?r.z:r.at(x)[2])+z];
  bins.get(k).parts.push([matrix(p,w,h,d,a,b).clone(),c]);
 }
 function rim(r,id,x,d,c){
  part(r,id,x,0,0,d,d,d,c,'glass','ring');
 }
 function base(r,id,a,b,w=.317){
  const x=(b+a)/2,L=b-a;
  part(r,id,x,-.268,0,L,.044,w,frame);
  part(r,id,x,-.295,0,L*.988,.024,w*.89,navy);
  for(const t of L>3?[.15,.5,.85]:[.21,.79]){
   const s=lerp(a,b,t);
   part(r,id,s,-.411,0,.102,.222,w*.52,steel);
   part(r,id,s,-.344,0,.117,.036,w*.76,navy);
   part(r,id,s,-.523,0,.218,.033,w,teal);
   for(const z of sides)part(r,id,s,-.518,z*w*.39,.16,.033,.018,brass);
  }
 }
 function magnet(r,id,x,length,rot){
  for(const side of sides){
   const layer=side>0?'lid':'body';
   part(r,id,x,side*.093,0,length,.046,.215,navy,layer,'block',rot);
   part(r,id,x,side*.057,0,length*.981,.032,.087,steel,layer,'block',rot);
   for(const z of sides)part(r,id,x,side*.057,z*.066,length*.95,.028,.034,brass,layer,'block',rot);
   part(r,id,x,side*.121,0,length*.89,.016,.167,teal,layer,'block',rot);
  }
  part(r,id,x,.001,-.112,length,.218,.028,frame,'lid','block',rot);
  part(r,id,x,-.191,0,length*.72,.118,.124,steel,'body','block',rot);
 }
 function chicane(r,c){
  const {id,a,b,w,mid}=c;base(r,id,a,b);
  for(const p of c.pieces.filter(p=>p.k)){
   const x=p.x+w/2,d=r.dir(x);
   magnet(r,id,x,w/Math.max(.9,d[0]),Math.atan2(d[2],d[0]));
  }
  for(const x of [a-.036,b+.036])rim(r,id,x,.044,teal);
  if(id==='shear'){
   // The UV mirror occupies the photon axis. The electron bunch
   // passes it on the displaced trajectory in the centre of DS1.
   part(r,id,mid,0,0,.033,.004,.022,0xa2dded,'body','block',0,-pi/8,true);
   part(r,id,mid,-.065,0,.017,.101,.017,brass,'body','block',0,0,true);
   part(r,id,mid,-.175,0,.086,.12,.075,frame,'body','block',0,0,true);
   for(const x of [-.045,.045])part(r,id,mid+x,-.169,-.038,.008,.128,.008,teal,'body','block',0,0,true);
   part(r,id,mid,-.242,0,.15,.022,.116,navy,'body','block',0,0,true);
  }
 }
 function undulator(r,d){
  const {id,a,b,n,period,kind}=d,L=b-a,x=(a+b)/2;
  const planar=d.polarization==='planar',rows=planar?2:4;
  const pitch=period/4;
  base(r,id,a-.044,b+.044);
  let blocks=0;
  for(const sign of sides){
   const layer=sign>0?'lid':'body';
   part(r,id,x,sign*.141,0,L+.06,.052,.207,navy,layer);
   for(const z of sides){
    part(r,id,x,sign*.107,z*.068,L+.04,.016,.029,steel,layer);
    part(r,id,x,sign*.146,z*.102,L+.044,.012,.014,brass,layer);
   }
   for(const z of planar?[0]:sides){
    // In the circular setting opposite diagonal arrays are translated
    // by a quarter period relative to each other.
    const shift=z*sign*period*(d.polarization==='circular'?1/8:d.polarization==='vertical'?1/4:0);
    const gap=planar?.031:.024;
    const w=planar?.126:.058;
    const z0=z*.031;
    part(r,id,x+shift,sign*.090,z0,L,.022,w+.002,frame,layer);
    for(let i=0;i<4*n;i++){
     const pos=a+shift+(i+.5)*pitch;
     const phase=(i+(sign<0?2:0))%4;
     part(r,id,pos,sign*(.079+gap)/2,z0,pitch*.968,.079-gap,w,[rose,steel,blue,pale][phase],layer);blocks++;
    }
   }
   for(let j=0;j<=Math.round(n/7);j++){
    const u=x+L*.915*(j/Math.round(n/7)-.5);
    for(const z of sides)part(r,id,u,sign*.165,z*.054,.018,.006,.018,pale,layer);
   }
  }
  for(const z of [-1,1]){
   const u=x+z*L*.352;
   part(r,id,u,-.208,0,.118,.079,.179,steel);
   part(r,id,u,0,-.132,.062,.477,.042,teal,'lid');
   part(r,id,u,.225,0,.062,.046,.304,navy,'lid');
   for(const s of sides){
    part(r,id,u,.187,s*.055,.027,.059,.027,brass,'lid');
    part(r,id,u,.272,s*.055,.056,.082,.057,steel,'lid');
    part(r,id,u,.32,s*.055,.062,.029,.062,teal,'lid');
   }
  }
  for(const u of [a-.046,b+.046])rim(r,id,u,.038,teal);
  inventory.push({...d,rows,blocks});
 }
 function matching(r,id,x,phase){
  // A quadrupole, BPM feedthroughs and phase trimmer in the drift.
  for(const j of sides){
   const layer=j>0?'lid':'body';
   part(r,id,x,j*.111,0,.216,.031,.234,teal,layer);
   for(const z of sides){
    part(r,id,x,j*.06,z*.061,.167,.063,.064,brass,layer);
    part(r,id,x,j*.041,z*.041,.198,.026,.025,navy,layer);
   }
   part(r,id,x+.217,j*.051,0,.044,.047,.026,frame,layer);
   if(phase)for(let k=-1;k<=1;k++)part(r,id,x-.272+k*.046,j*.057,0,.041,.045,.11,k?frame:rose,layer);
  }
  part(r,id,x,-.192,0,.083,.127,.118,steel);
  part(r,id,x,-.268,0,.38,.035,.29,navy);
  part(r,id,x,-.408,0,.112,.245,.126,frame);
  part(r,id,x,-.532,0,.281,.028,.239,teal);
  for(const u of [x-.139,x+.15,x+.18,x+.25])rim(r,id,u,.034,steel);
 }
 for(const r of [FEL1,FEL2]){
  for(const c of r.chicanes)chicane(r,c);
  for(const d of r.devices)undulator(r,d);
  const all=[{b:204},...r.devices,...r.chicanes,{a:267}].sort((a,b)=>(a.a??204)-(b.a??204));
  function ref(x){return all.find(q=>q.b>x)?.id||(r===FEL1?'gain1':'twoColour');}
  for(let i=1;i<all.length;i++){
   const a=all[i-1].b,b=all[i].a,L=b-a;
   for(let j=0,n=L<.89?0:Math.ceil(L/4.7);j<n;j++){
    const x=a+L*(j+.5)/n;matching(r,ref(x),x,L<1.5);
   }
  }
  // Chicane chambers follow the analytic centreline. Keep a straight
  // shared aperture for the radiation through the delay section.
  const spans=[204,...r.chicanes.flatMap(c=>[c.a,c.b]),267];
  for(let i=1;i<spans.length;i++){
   const a=spans[i-1],b=spans[i],n=Math.ceil((b-a)/(i%2?.52:.052));
   for(let j=0;j<n;j++){
    const x=lerp(a,b,(j+.5)/n),dir=r.dir(x);
    const d=i%2?.018:.024;
    part(r,ref(x),x,0,0,(b-a)/(n*dir[0])+.00003,d,d,pale,'glass','tube',Math.atan2(dir[2],dir[0]));
   }
  }
  for(let i=0;i<2;i++){
   const a=i===0?204:r.devices.at(-1).b,b=i===0?r.devices[0].a:267;
   for(let x=a+.41;x<b-.12;x+=1.07)rim(r,ref(x),x,.033,frame);
  }
 }
 const color=new T.Color();
 for(const [name,{r,id,layer,shape,parts}]of bins){
  const mat=new T.MeshStandardMaterial({roughness:.39,metalness:.31});
  const m=new T.InstancedMesh(primitives[shape],mat,parts.length);
  m.name='FERMI · '+name;m.userData.chapter=id;
  parts.forEach(([m4,c],i)=>{m.setMatrixAt(i,m4);m.setColorAt(i,color.setHex(c));});
  root.add(m);panels.push({m,r,layer});
 }
 bins.clear();
 const beams={};
 function dots(id,c,n,order=8,opacity=1,shape='dot'){
  const mat=new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthTest:false,depthWrite:false});
  const m=new T.InstancedMesh(primitives[shape],mat,n);m.name=id;m.userData.capacity=n;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=order;m.count=0;
  beams[id]=m;active.add(m);return m;
 }
 const electron=dots('electron',0x116bcc,1180,9),lightBlue=dots('quiet',0x309ddc,650,8,.87);
 const outline=dots('edge',0xffffff,1150,5,.93),orbit=dots('orbit',0x0c4379,1150,6,.98);
 const seed=dots('seed',uv,710,10),fundamental=dots('cyan',cyan,720,11),first=dots('amber',amber,720,11),last=dots('violet',violet,720,12);
 const sentry=dots('reference',0x60788f,560,4,.69);
 const ticks=dots('harmonic crests',0xd56b27,17,12,.94,'block');
 const band=dots('density',0x007786,170,7,.82,'block');
 const position=new T.Matrix4();
 function dot(m,p,r){position.makeScale(r,r,r).setPosition(...p);m.setMatrixAt(m.count++,position);}
 const draw=(m,p,q,n,r)=>{for(let i=0;i<n;i++)dot(m,mix(p,q,i/(n-1)),r);};
 // The field is a phase glyph. Its spatial scale is deliberately independent
 // of the magnification of the bunch, the chicane and the undulator gap.
 function wave(channel,r,centre,L,amp,periods,phase,size,circular=false){
  for(let i=0;i<=290;i++){
   const u=i/290,g=.15+.85*Math.sin(pi*u),theta=tau*periods*u-phase;
   const v=amp*g*Math.sin(theta),dz=channel===last?0:v,dy=circular?amp*g*Math.cos(theta):channel===last?v:0;
   dot(channel,[centre+L*(u-.5),dy,r.z+dz],size*g);
  }
 }
 function packet(s,m,phase,offset,width,N,radius){
  const r=s.route;
  for(let i=0;i<N;i++){
   const k=(i*4759)%phase.p.length,u=frac(phase.theta[k]/tau)-.5;
   const p=wiggle(r,s.x+offset+u*width);
   const v=phase.p[k];
   // Vertical coordinate is transverse texture only. The side-to-side
   // position of the selected slice reveals the energy modulation.
   p[1]+=.0014*Math.sin(i*1.78);p[2]+=v*.00127+.00051*Math.cos(i*4.54);
   dot(m,p,radius);
  }
 }
 function animate(s){
  const {x,first:single,route:r,distance:D,stage,f}=s;
  const size=clamp(.00163*D,.00048,.023);
  const fieldSize=clamp(.0022*D,.00066,.026),drift=clamp(.078*D,0,.42);
  const span=Math.min(4.1,D*.49);
  for(let i=0;i<=900;i++){
   const u=x+(i/900-.5)*span*2;
   if(u<204||u>267)continue;
   const p=wiggle(r,u);
   dot(outline,p,D*.00221);dot(orbit,p,D*.00113);
  }
  if(single){
   packet(s,electron,s.slice,0,.105,720,size);
   if(stage==='echo'||stage==='harmonic'||stage==='shear'){
    const bins=density(s.slice,136);
    if(stage==='harmonic'||stage==='echo'&&s.b2>.90){
     const strength=clamp(7*s.bh),h=.00018+.011*strength;
     for(const phase of harmonicCrests(s.slice,17)){
      const u=x+.105*(phase-.5);
      ticks.setMatrixAt(ticks.count++,matrix([u,.013,r.at(u)[2]+.067+h*.5],.00136,.001,h));
     }
    }
    for(let i=0;i<bins.length;i++){
     const u=x+((i+.5)/bins.length-.5)*.105,h=.009*bins[i];
     band.setMatrixAt(band.count++,matrix([u,.013,r.at(u)[2]+.023+h*.5],.00073,.001,h));
    }
   }
   if(stage==='seed1'&&x>211.5||stage==='seed2'){
    wave(seed,r,x,.11,.016,1,0,fieldSize);
   }
   if(stage==='shear'){
    const c=r.chicanes[0],a=[c.mid-.17,.17,r.z],b=[c.mid,0,r.z];
    const tip=lerp(c.mid,c.b+.3,smooth(fraction(f,.40,.97)));
    draw(seed,a,b,104,.00231);draw(seed,b,[tip,0,r.z],177,.0027);
    if(tip>c.mid+.13)wave(seed,r,tip-.06,.12,.013,1,0,fieldSize);
   }
   if(x>226){
    const width=.165+drift,amp=(.004+.026*Math.sqrt(s.gain))*(1+drift);
    wave(fundamental,r,x+.052+width*.37,width,amp,17,tau*(s.modules*2.4),fieldSize);
    for(let i=0;i<90;i++)dot(fundamental,[x+width*i/90,0,r.z],fieldSize*.71);
   }
  }else{
   packet(s,electron,s.prepared,-.073,.070,430,size);
   packet(s,s.m2>0?electron:lightBlue,s.head,.073,.070,430,size);
   // A single long bunch spans both tagged slices. The middle particles
   // follow the same trajectory even while the new seed overtakes them.
   for(let i=0;i<153;i++){
    const p=wiggle(r,x+(i/152-.5)*.084);
    p[1]+=.001*Math.sin(3.73*i);p[2]+=.0016*Math.cos(i*8.65);dot(lightBlue,p,size*.91);
   }
   if(stage==='tail'&&x>207.3)wave(seed,r,x-.073,.073,.017,1,0,fieldSize);
   if(stage==='fresh'){
    const c=FEL2.chicanes[1];
    draw(sentry,[c.a,0,r.z],[c.b,0,r.z],452,.00078);
   }
   if(s.r1>0){
    const boost=smooth(clamp(s.modules*5));
    const L=lerp(.119,.28+drift*.72,boost);
    const centre=x+s.offset+.094*boost;
    wave(first,r,centre,L,.005+.010*s.r1/2+drift*.039,5,
          tau*(x*.56),fieldSize,true);
    if(s.modules>0){
     wave(last,r,centre,L,(.004+.016*Math.sqrt(s.gain))*(1+drift*2.6)*boost,15,
          tau*(x*.56)*3,fieldSize*.91*boost);
    }
   }
  }
 }
 const label=(r,x,id,en,zh,stages=id)=>mark(en,zh,r.at(x),id,stages);
 label(FEL1,214.6,'seed1','U100 · UV 1','U100 · 种子 1');
 label(FEL1,218.225,'shear','DS1 · UV 2','DS1 · 种子 2');
 label(FEL1,221.35,'seed2','U113','U113');
 label(FEL1,222.96,'echo','DS2','DS2');
 label(FEL1,223.89,'harmonic','17 ×','17 倍频');
 label(FEL1,226.68,'radiator1','APPLE-II','APPLE-II');
 label(FEL1,237.5,'gain1','FEL-1 · EEHG','FEL-1 · 回声','gain1 overview');
 label(FEL2,210.5,'tail','U100 · UV','U100 · 紫外');
 label(FEL2,213.23,'bunch6','DS1','DS1');
 label(FEL2,216.48,'r1','R1 · 1','R1 · 第 1 段');
 label(FEL2,219.9,'r1','R1 · 2','R1 · 第 2 段');
 label(FEL2,223.2,'fresh','Delay','电子延迟');
 label(FEL2,226.60,'m2','M2','M2');
 label(FEL2,229,'bunch3','DS2','DS2');
 label(FEL2,234.49,'r2','R2','R2');
 label(FEL2,242.36,'gain2','FEL-2 · R2','FEL-2 · 末级','gain2 overview');
 label(FEL2,255.09,'twoColour','39.9 + 13.3 nm','39.9 + 13.3 nm');
 let lastStage;
 function update(id,f,state){
  const s=state===undefined?lineState(id,f):state;
  if(lastStage!==id){
   lastStage=id;
   const wide=['overview','gain1','gain2','split','firstLine','secondLine','selector'].includes(id);
   for(const {m,r,layer}of panels){
    const chosen=r===s?.route,all=id==='overview'||id==='selector'||id==='split';
    const leaving=(r===FEL1?['firstLine','dump1']:['secondLine','peel','dump2']).includes(id);
    const opacity=(chosen||all||leaving?1:.071)*(layer==='glass'?(wide?.44:.16):1);
    m.visible=layer!=='lid'||!chosen;
    if(m.material.transparent!==(opacity<1))m.material.needsUpdate=true;
    Object.assign(m.material,{opacity,transparent:opacity<1,depthWrite:opacity>=1});
   }
  }
  active.visible=!!s;
  for(const m of Object.values(beams))m.count=0;
  if(s)animate(s);
  for(const m of Object.values(beams)){m.visible=!!m.count;if(m.count)m.instanceMatrix.needsUpdate=true;}
 }
 update('overview',0,null);
 return {root,active,beams,inventory,update};
}
