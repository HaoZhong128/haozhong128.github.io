import {SAW,pumpGap,paths,sawStages,delayTrace,frame,fftSpectra,fringe,temperature} from './fermi-saw.js';
import {clamp,lerp,add,sub,mul,mix,smooth,fraction} from './fermi-time.js';
const {cols,rows,sensorWidth,tilt,pitch,omega}=SAW;
const {A,B,probe,signal,specular,mirror,mirrorNormal,ccd,detectorNormal,screen}=paths;
const pi=Math.PI,tau=pi*2,origin=[0,0,0],both=[-1,1];
const navy=0x133950,carbon=0x244a64,steel=0x68889e,silver=0xc1d6df,copper=0xc47a35,ceramic=0xd1e6e9;
const amber=0xff9e22,purple=0x8555d1,teal=0x008778,blue=0x146abc,coral=0xef5a3a,ice=0x74f5ee;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),cycle=x=>x-Math.floor(x);
const width=.052,height=.032,pm=.000075,cycles=12,nx=288,ny=2;
const nm=x=>x*cycles*pitch/width;
export function buildSAW(kit,root,mark){
 const T=kit.THREE;
 const name=(o,s)=>{o.name='TIMER · '+s;return o;};
 function group(base,label,id,p=origin,n){
  const g=name(new T.Group(),label);g.position.fromArray(p);
  if(n)g.lookAt(new T.Vector3(...add(p,n)));
  g.userData.chapter=id;base.add(g);return g;
 }
 const box=(g,p,s,c,m)=>kit.box(...p,...s,c,g,m);
 const rod=(g,p,r,d,c,axis='z',m)=>kit.cylinder(...p,r,d,c,g,axis,m);
 const metal=(color,extra)=>new T.MeshStandardMaterial({color,roughness:.41,metalness:.44,...extra});
 const basic=(color,opts)=>new T.MeshBasicMaterial({color,...opts});
 function mesh(g,what,geom,mat,p=origin){
  const m=name(new T.Mesh(geom,mat),what);g.add(m);m.position.fromArray(p);return m;
 }
 const bead=(g,p,r,c)=>{const m=mesh(g,'pulse',new T.SphereGeometry(r,14,10),basic(c),p);m.userData.emission=true;return m;};
 function rim(g,p,r,w,c){
  return mesh(g,'retainer',new T.TorusGeometry(r,w,8,48),metal(c),p);
 }
 function line(g,title,pts,c,w=.91){
  const m=name(kit.line(pts,c,g,w),title);m.frustumCulled=false;
  m.set=(fn,n=pts.length)=>{
   const a=m.geometry.attributes.position;
   for(let i=0;i<n;i++)a.setXYZ(i,...fn(i));
   m.geometry.setDrawRange(0,n);a.needsUpdate=true;
  };
  return m;
 }
 const sample=group(root,'STO','cross');sample.rotation.x=-tilt;
 const surroundings=group(sample,'sample clamp','cross'),waves=group(sample,'wave components','launch');
 const opt=group(root,'pulses','probe'),pedestal=group(root,'stage','cross');
 // The sample patch is drawn in its own surface frame. Its displacement,
 // width and optical penetration each have a separate display scale.
 box(sample,[0,0,.007],[width,height,.006],0x37648e);
 box(surroundings,[0,0,.013],[.072,.055,.006],copper);
 for(const j of both){
  box(surroundings,[j*.0305,0,.003],[.009,.048,.016],silver);
  box(surroundings,[j*.0305,0,-.0051],[.006,.023,.001],carbon);
  for(const k of both){
   rod(surroundings,[j*.0305,k*.018,-.006],.0027,.0025,navy);
   box(surroundings,[j*.0305,k*.018,-.0075],[.0033,.00056,.00032],silver);
  }
  box(surroundings,[0,j*.022,.007],[.051,.005,.006],steel);
  box(surroundings,[0,j*.022,.0032],[.04,.0015,.002],copper);
 }
 for(const [z,r,len,c] of [[.022,.031,.012,navy],[.031,.038,.007,steel],[.037,.034,.004,teal],[.046,.019,.014,silver]]){
  rod(surroundings,[0,0,z],r,len,c);
 }
 for(let j=0;j<12;j++)rod(surroundings,[.0346*Math.cos(j*pi/6),.0346*Math.sin(j*pi/6),.027],.00165,.004,carbon);
 const support=[0,.009,.052];
 box(pedestal,support,[.071,.045,.021],navy);box(pedestal,[0,.036,.052],[.089,.012,.042],steel);
 for(const j of both){
  rod(pedestal,[j*.027,.054,.052],.008,.029,ceramic,'y');
  rod(pedestal,[j*.027,.071,.052],.012,.012,teal,'y');
 }
 box(pedestal,[0,.085,.052],[.116,.017,.065],carbon);
 const skinGeometry=new T.PlaneGeometry(width,height,nx,ny);
 const skin=mesh(sample,'grating',skinGeometry,metal(0xffffff,{metalness:.09,roughness:.62,side:T.DoubleSide,vertexColors:true}));
 skin.userData.pm=pm;skin.frustumCulled=false;
 const colors=geo=>{
  const a=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3);
  geo.setAttribute('color',a);return a;
 };
 const skinColor=colors(skinGeometry),p=skinGeometry.attributes.position;
 const ends=both.map(k=>{
  const geom=new T.PlaneGeometry(width,.004,nx,12);
  const wall=mesh(sample,'absorption',geom,metal(0xffffff,{side:T.DoubleSide,vertexColors:true,metalness:.03}));
  wall.frustumCulled=false;
  return {k,geom,position:geom.attributes.position,color:colors(geom)};
 });
 const cold=new T.Color(0x205481),hot=new T.Color(0xff9e22),bright=new T.Color(0xffeb88);
 const tmp=new T.Color(),wave0=new T.Color(0x174871),wave1=new T.Color(0x53d6c1);
 const profile=seq(nx+1,i=>{
  const x=(i/nx-.5)*width,u=nm(x);
  const phase=u*tau/pitch;
  return {x,u,phase,cos:Math.cos(phase),flux:fringe(u)};
 });
 let drawn;
 function surface(s){
  const f=s?.f||0,mode=s?.i??-1;
  const amp=s?.amplitude||0,contrast=s?.contrast||0;
  const thermal=(s?.values.thermal||0)/12*(s?.heat||0);
  const active=mode>=3,progress=mode===3?smooth(fraction(f,.04,.34)):active?1:0;
  const key=[mode,amp,contrast,thermal,progress].join('|');
  if(key===drawn)return;drawn=key;
  for(const [j,{x,u,cos,flux}] of profile.entries()){
   const z=-amp*pm*cos;
   tmp.copy(cold).lerp(mode===1?bright:hot,flux*contrast);
   if(active){
    const r=(.5+amp*cos/40);
    tmp.lerp(wave0,progress).lerp(wave1,progress*r).lerp(hot,flux*thermal*.55);
   }
   for(let k=0;k<=ny;k++){
    const i=j+k*(nx+1);p.setZ(i,z);
    skinColor.setXYZ(i,tmp.r,tmp.g,tmp.b);
   }
   for(const wall of ends)for(let k=0;k<=12;k++){
    const a=k/12,i=j+k*(nx+1);
    wall.position.setXYZ(i,x,wall.k*height/2,lerp(z,.004,a));
    const q=temperature(u,40*a)*(mode===2?s.heat:thermal);
    tmp.copy(cold).lerp(hot,q);wall.color.setXYZ(i,tmp.r,tmp.g,tmp.b);
   }
  }
  for(const buffer of [skinGeometry,...ends.map(w=>w.geom)]){
   buffer.attributes.position.needsUpdate=buffer.attributes.color.needsUpdate=true;
   buffer.computeVertexNormals();
  }
 }
 const waveTraces=both.map(j=>{
  const c=j===1?0x71fff7:0xffbc44;
  const trail=line(waves,j===1?'positive x':'negative x',seq(nx+1,()=>origin),c,1);
  const beads=kit.particles(16,.00048,c,waves);
  return {j,c,trail,beads};
 });
 const nodes=group(waves,'nodes','standing');
 for(let j=-cycles;j<cycles;j++){
  const x=width*(.5*j+.25)/cycles;
  line(nodes,'stationary node',[[x,-height*.36,-.00014],[x,height*.36,-.00014]],0x9aebff,.78);
  bead(nodes,[x,0,-.00022],.00039,0xe8fafa);
 }
 const ridge=line(waves,'standing profile',seq(nx+1,()=>origin),0xffffff,1);
 function showWaves(s){
  const {time,values,amplitude,i}=s;
  nodes.visible=i===4;
  ridge.set(j=>[profile[j].x,.0002,-.0001-amplitude*pm*profile[j].cos]);
  for(const {j,trail,beads}of waveTraces){
   trail.visible=beads.visible=i===3;
   if(i!==3)continue;
   const pos=phase=>[phase*width/(tau*cycles),j*.0087,-.0022-values.waveEnvelope*.5*pm*Math.cos(phase-j*omega*time)];
   trail.set(k=>pos(profile[k].phase));
   const t=cycle(j*time/SAW.period);
   kit.setParticles(beads,seq(cycles,k=>pos(tau*(k-cycles/2+t))));
  }
 }
 // Layered pickup face intercepts only +1, not the specular return.
 const collector=group(root,'multilayer','fold',mirror,mirrorNormal);
 const mount=group(collector,'mirror cradle','fold');
 mesh(collector,'coating',new T.CircleGeometry(.017,64),metal(0x9ddddd,{metalness:.62,side:T.DoubleSide}));
 for(let j=0;j<14;j++)rod(mount,[0,0,-.00025-.00051*j],.017,.0005,j%2?navy:0xd4a25b);
 rod(mount,[0,0,-.012],.021,.009,steel);
 for(const j of both){
  box(mount,[j*.021,0,-.01],[.005,.024,.025],carbon);
  rod(mount,[j*.021,0,.004],.00185,.003,copper);
 }
 rim(mount,[0,0,-.0015],.0187,.0016,navy);
 rod(mount,[0,-.032,-.01],.0055,.035,steel,'y');
 rod(mount,[0,-.048,-.01],.013,.011,teal,'y');
 box(mount,[0,-.059,-.01],[.063,.014,.042],carbon);
 const detector=group(root,'CCD','integrate',ccd,detectorNormal);
 const shell=group(detector,'CCD cooling block','integrate');
 box(shell,[0,0,-.022],[.062,.056,.038],carbon);
 box(shell,[0,0,-.0035],[.054,.048,.0066],copper);
 for(const j of both){
  box(shell,[j*.022,0,.0009],[.006,.039,.0026],silver);
  box(shell,[0,j*.018,.0009],[.041,.005,.0026],steel);
  for(const k of both)rod(shell,[j*.022,k*.017,.0027],.00135,.0019,navy);
 }
 for(let k=0;k<5;k++)box(shell,[0,0,-.034-.0038*k],[.069,.06,.0018],steel);
 const data=new Uint8Array(cols*rows*4),texture=new T.DataTexture(data,cols,rows,T.RGBAFormat);
 texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.NearestFilter;
 const image=mesh(detector,'image',new T.PlaneGeometry(sensorWidth,sensorWidth*rows/cols),basic(0xffffff,{map:texture,toneMapped:false}));
 const recent=bead(detector,[0,0,.00031],.00061,amber);
 function read(s){
  const {hits,last,data:d}=frame(s.time,s.shots);
  image.userData.hits=hits;
  for(let j=0;j<d.length;j++){
   const v=Math.log1p(d[j])/Math.log(201),a=4*j;
   data[a]=clamp(12+235*v**2.3,0,255);
   data[a+1]=clamp(32+230*v**.72,0,255);
   data[a+2]=clamp(60+187*v**.67,0,255);
   data[a+3]=255;
  }
  texture.needsUpdate=true;
  recent.visible=s.i===8&&last>=0;
  if(recent.visible)recent.position.set(((last%cols+.5)/cols-.5)*sensorWidth,((Math.floor(last/cols)+.5)-rows/2)*sensorWidth/cols,.00029);
 }
 // The adjacent monitor is an explanatory readout in the same local
 // coordinate frame as the detector, not a second detector.
 const panel=group(root,'readout','scan',screen,detectorNormal);
 box(panel,[0,0,-.0125],[.079,.056,.023],navy);
 box(panel,[0,0,-.00055],[.071,.046,.00094],0x082d43);
 for(let j=0;j<4;j++)rod(panel,[.023+j*.004,-.025,.0001],.001,.0015,j===3?amber:silver);
 // Rails and individual supports remain on the far side of the reflected
 // beam. Their spacing is a drawing convention, not a chamber survey.
 const frameBase=group(root,'optical bench','fold');
 for(const x of [-.073,.077]){
  box(frameBase,[x,-.208,-.066],[.012,.01,.45],carbon);
  box(frameBase,[x,-.202,-.066],[.009,.002,.45],silver);
  for(const z of [-.28,-.146,.048,.143])rod(frameBase,[x,-.2,z],.002,.002,navy,'y');
 }
 for(const z of [-.27,.052,.139]){
  box(frameBase,[.002,-.199,z],[.163,.008,.026],steel);
  for(const x of [-.073,.077])rod(frameBase,[x,-.1935,z],.0032,.004,copper,'y');
 }
 box(frameBase,[.077,-.057,.052],[.016,.278,.019],carbon);
 rod(frameBase,[.077,-.063,.041],.0038,.258,silver,'y');
 box(frameBase,[.059,.085,.052],[.053,.017,.038],steel);
 for(const x of [.023,-.051]){
  box(frameBase,[x,-.185,.139],[.032,.027,.018],carbon);
  box(frameBase,[x,-.191,.139],[.047,.006,.023],teal);
 }
 const foot=new T.Vector3(0,-.059,-.01).applyQuaternion(collector.quaternion).add(collector.position);
 rod(frameBase,[foot.x,(foot.y-.195)/2,foot.z],.0065,.195+foot.y,silver,'y');
 box(frameBase,[foot.x,-.19,-.27],[.039,.012,.036],teal);
 const overlay=group(panel,'display','scan');
 for(let j=0;j<=6;j++)line(overlay,'grid',[[.0105*(j-3),-.018,.0002],[.0105*(j-3),.018,.0002]],0x3c6984,.7);
 for(let j=0;j<=4;j++)line(overlay,'grid',[[-.0315,.009*(j-2),.0002],[.0315,.009*(j-2),.0002]],0x3c6984,.7);
 const pScan=i=>[(i/600-.5)*.063,-.0175+.035*delayTrace[i],.0006];
 const trace=line(overlay,'scan trace',seq(601,pScan),ice,1);
 const dot=bead(overlay,[0,0,.0007],.0011,amber);
 const bars=Object.entries(fftSpectra).map(([id,v],i)=>{
  const pts=seq(v.values.length,k=>[(k*v.df/150-.5)*.063,-.0175+.035*v.values[k],.0007]);
  return {v,graph:line(overlay,i?'late FFT':'early FFT',pts,i?ice:amber,1)};
 });
 const cursor=line(overlay,'cursor',[[0,0,0],[0,0,0]],silver);
 function draw(s){
  const spec=s.i===12,stop=Math.round(s.time);
  dot.visible=trace.visible=!spec;
  if(!spec){trace.geometry.setDrawRange(0,s.i===9?stop+1:601);dot.position.fromArray(pScan(stop));}
  for(const b of bars){
   b.graph.visible=spec;
   b.graph.geometry.setDrawRange(0,Math.min(b.v.values.length,1+Math.ceil(s.freq/b.v.df)));
  }
  const x=(spec?s.freq/150:s.time/600)*.063-.0315;
  cursor.set(j=>[x,j?.018:-.018,.0004]);
 }
 const beam=group(opt,'incident','cross');
 const arms=[A,B,probe].map((v,j)=>{
  const c=j===2?purple:amber,start=mul(v,-.42);
  const ray=line(beam,'incident ray',[start,origin],c,j===2?.56:.87);
  const gap=kit.particles(96,.00092,c,beam);
  const rings=seq(3,()=>rim(beam,origin,.0032,.0003,c));
  for(const r of rings){
   r.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...v));
   r.material.emissive.setHex(c);r.userData.emission=true;
  }
  return {j,v,start,ray,gap,rings};
 });
 const path1=line(opt,'+1 order',[origin,mirror],teal,1);
 const path2=line(opt,'after mirror',[mirror,ccd],teal,1);
 const zeroOrder=line(opt,'specular',[origin,mul(specular,.315)],steel,.63);
 const pulse=name(kit.particles(164,.00112,teal,opt),'arriving order');
 pulse.material.transparent=true;pulse.material.depthWrite=false;
 const speckle=kit.particles(33,.00078,steel,opt);
 const arc=line(opt,'pump angle',seq(49,i=>{
  const a=SAW.half*(2*i/48-1);
  return [-.084*Math.sin(a),0,-.084*Math.cos(a)];
 }),copper);
 function along(s){
  const i=s.i;
  beam.visible=i<=1||i>=5&&i<=6;
  arc.visible=i===0;
  for(const {j,v,start,ray,gap,rings}of arms){
   const active=j===2?i===5:i===0;
   ray.visible=j===2?i===0||i===5||i===6:i===0||i===1;
   gap.visible=active;
   for(const r of rings)r.visible=active;
   if(!active)continue;
   const d=(j===2?.000299792458*s.pathDelay:pumpGap)*(1-(j===2?s.probeTravel:s.pumpTravel));
   const b=j===2?.003:.012;
   const cat=seq(96,k=>{
    const a=k*2.399963,r=.0024*Math.sqrt(k/96);
    const h=r*Math.cos(a),y=r*Math.sin(a);
    return add(mul(v,-d-b*cycle(k*.6517)),[h*v[2],y,-h*v[0]]);
   });
   kit.setParticles(gap,cat);
   rings.forEach((r,k)=>r.position.fromArray(mul(v,-d-b*(.16+.39*k))));
  }
  const emitting=i===6||i===7||i===8;
  path1.visible=i===6||i===7;path2.visible=i===7||i===8;
  zeroOrder.visible=speckle.visible=i===6;pulse.visible=emitting;
  if(!emitting)return;
  if(i===6)kit.setParticles(speckle,seq(32,k=>mul(specular,.288*clamp(s.towardMirror-k*.002))));
  const [p,q,t]=i===6?[origin,mirror,s.towardMirror]:[mirror,ccd,i===7?s.towardCCD:1];
  pulse.material.opacity=i===8?.31:1;
  const pts=seq(i===8?16:96,k=>{
   const u=i===8?1-.13*cycle(s.f*9+k*.612):clamp(t-.057*cycle(k*.639));
   const a=k*2.39996,r=.00112*Math.sqrt(k/96);
   return add(mix(p,q,u),[r*Math.cos(a),r*Math.sin(a),0]);
  });
  // In the detector view use small, sparse arrivals so the growing
  // distribution remains readable through the incoming path.
  const scale=i===8?.16:1;
  pulse.position.fromArray(q);pulse.scale.setScalar(scale);
  kit.setParticles(pulse,pts.map(point=>mul(sub(point,q),1/scale)));
 }
 const label=(en,zh,pos,id,ids=id)=>mark(en,zh,pos,id,ids);
 label('SrTiO₃ (001)','钛酸锶 (001)',[.021,.008,0],'cross','cross');
 label('39.9 nm','39.9 nm 泵浦光',mul(A,-.104),'cross');
 label('Λ · 83.6 nm','条纹 · 83.6 nm',[.011,.009,-.001],'fringes');
 label('1/e · 8 nm','吸收深度 8 nm',[.004,.016,-.002],'heat');
 label('+q','正向声波',[.012,.009,-.004],'launch');
 label('−q','反向声波',[-.012,-.009,-.002],'launch');
 label('Node','波节',[width*.25/cycles,0,0],'standing');
 label('13.3 nm','13.3 nm 探测光',mul(probe,-.015),'probe');
 label('+1','一级衍射',mul(signal,.145),'diffract');
 label('69%','多层膜 · 69%',mirror,'fold','diffract fold');
 label('CCD','探测器 CCD',ccd,'integrate','fold integrate scan');
 label('Δt','延迟扫描',screen,'scan');
 label('51.7 GHz','基频 51.7 GHz',[.014,.006,-.0014],'early');
 label('103.4 GHz','倍频 103.4 GHz',[.013,.003,-.0008],'late');
 label('FFT','傅里叶变换',screen,'fourier');
 const channels=[...waveTraces.map(v=>v.beads),...arms.map(v=>v.gap),pulse,speckle];
 function update(id,f,s){
  for(const m of channels){m.count=0;m.visible=false;}
  if(s?.i!==4)nodes.visible=false;
  const i=s?s.i:-1;
  opt.visible=!!s;waves.visible=i===3||i===4||i===10||i===11;
  overlay.visible=i>=9;recent.visible=false;
  const close=i===0&&s.travel>.6||i>=1&&i<=4||i===10&&s.travel>.8||i===11||i===12&&s.travel<.2;
  surroundings.visible=pedestal.visible=!close;
  collector.visible=frameBase.visible=!close;
  if(!s){
   if(skin.userData.drawn){surface(null);skin.userData.drawn=false;}
   image.visible=false;image.userData.hits=0;return;
  }
  surface(s);skin.userData.drawn=true;along(s);
  if(waves.visible)showWaves(s);
  image.visible=i>=7;
  if(image.visible)read(s);
  if(overlay.visible)draw(s);
 }
 surface(null);update('overview',0,null);
 return {update,channels,nodes};
}
