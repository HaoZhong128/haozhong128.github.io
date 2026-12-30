import {beamWindow} from './flash-cutaway.js';
import {forwardLine as F,FF,pos,track,shots,sheet,plateData,density} from './flash-forward.js';
import {mix,sub,add,mul,clamp,fraction,smooth,lerp} from './flash-time.js';
const pi=Math.PI,tau=pi*2,a=[-1,1],blue=0x136dcc,navy=0x1b4264,iron=0x375875,grey=0x7e9ab1,
 silver=0xc8dfe8,gold=0xc37635,teal=0x078673,ice=0x59c4df,laser=0xbb45ba,hot=0xd44c27,white=0xf8ffff;
const {cell,magnet,exit,board}=FF,seq=(n,f)=>Array.from({length:n},(_,j)=>f(j)),cycle=x=>x-Math.floor(x);
const shade=opacity=>({transparent:true,opacity,depthWrite:false});
export function buildForward(kit,root,mark){
 const T=kit.THREE;
 function group(base,name,id,p=[0,0,0],angle=0){
  const g=new T.Group();g.name='FLASHForward · '+name;g.userData.chapter=id;g.position.fromArray(p);g.rotation.y=-angle;base.add(g);return g;
 }
 const tube=group(root,'transport','ffBranch'),cellRoot=group(root,'plasma cell','ffArgon',[cell,0,4]),spect=group(root,'ESPEC','ffBend');
 const active=group(root,'pulse','ffBranch');
 const box=(g,x,y,z,w,h,d,c,e)=>kit.box(x,y,z,w,h,d,c,g,e);
 const rod=(g,x,y,z,r,l,c,v='y',e)=>kit.cylinder(x,y,z,r,l,c,g,v,e);
 function ring(g,x,y,z,r,h,c,v='x'){
  const m=new T.Mesh(new T.TorusGeometry(r,h,7,32),new T.MeshStandardMaterial({color:c,roughness:.4,metalness:.4}));
  if(v==='x')m.rotation.y=pi/2;if(v==='y')m.rotation.x=pi/2;
  g.add(m);m.position.set(x,y,z);return m;
 }
 function skin(g,x,r,l,c,opacity){
  const m=new T.Mesh(new T.CylinderGeometry(r,r,l,32,1,true).rotateZ(pi/2),new T.MeshStandardMaterial({color:c,...shade(opacity),side:T.DoubleSide}));
  m.position.x=x;g.add(m);return m;
 }
 const tr=kit.pipe(seq(310,j=>F.at((F.C-.32)*j/309)),.033,grey,tube);Object.assign(tr.material,shade(.28));
 const nearCell=group(cellRoot,'interaction region','ffArgon');
 const flank=group(cellRoot,'upstream viewport','ffArgon');
 const plant=group(spect,'magnet case','ffBend');
 const tops=[],objects=[];
 const plinth=(g,w,l,y=-.208)=>{
  box(g,0,y,0,l,.037,w,iron);
  for(const j of a)rod(g,l*.3*j,y-.159,0,.025,.29,grey);
  box(g,0,y-.31,0,l*1.13,.025,w*.86,navy);
 };
 function center(n,id,s){
  const t=F.dir(s);return group(tube,n,id,F.at(s),Math.atan2(t[2],t[0]));
 }
 for(const [j,[s,L]]of F.bends.entries()){
  const g=center('B'+(j+1),j<2?'ffBranch':'ffMatch',s);
  plinth(g,.49,L,-.248);
  for(const v of a){
   const h=group(g,'return yoke',g.userData.chapter);
   box(h,0,v*.177,0,L,.1,.44,navy);
   for(const k of a){
    box(h,0,v*.107,k*.156,L+.032,.045,.073,gold);
    rod(h,k*(L/2-.037),v*.232,.123,.014,.014,silver);
   }
   box(h,0,v*.078,0,L*.98,.042,.258,iron);
   if(v===1)tops.push(h);
  }
 }
 function quad(g,six=false){
  plinth(g,.29,.193,-.183);
  const N=six?6:4;
  for(let j=0;j<N;j++){
   const u=group(g,'pole',g.userData.chapter);u.rotation.x=tau*j/N+pi/N;
   box(u,0,.124,0,.196,.078,six?.119:.173,six?0x7868a5:0x227e90);
   box(u,0,.082,0,.237,.038,six?.065:.098,gold);
   box(u,0,.058,0,.212,.019,six?.036:.043,iron);
  }
  for(const v of a)ring(g,.146*v,0,0,.044,.008,silver);
 }
 for(const s of [3.72,5.22,6.1,8.87,10.4,12.1,13.43,17.34,19.65,22.34,26.7,28.05,32.1,32.9,35.8,38.74,41.44,42.95,43.95,44.68])quad(center('quadrupole','ffMatch',s));
 for(const s of [7.51,11.25,16.62,24.11])quad(center('sextupole','ffMatch',s),true);
 for(const s of [4.38,9.55,16,21.11,27.42,34.5,40,44.32]){
  const g=center('BPM','ffMatch',s);for(const j of a)ring(g,.046*j,0,0,.048,.011,navy);
  for(const j of a)rod(g,0,j*.068,0,.014,.05,gold);
 }
 for(const d of [.46,.94,1.42]){
  const g=group(spect,'imaging triplet','ffBend',[cell+d,0,4]);quad(g);
 }
 const post=group(spect,'post plasma','ffBend',[cell,0,4]);
 skin(post,1.391,.034,2.30,grey,.22);skin(flank,-.182,.029,.276,grey,.19);
 // An open cutaway profile leaves both laser entries and the channel clear.
 for(const v of a){
  const x=v===-1?0:.05;
  ring(flank,x,0,0,.0026,.00038,navy);
  ring(flank,x+.001*v,0,0,.003,.00019,grey);
  box(flank,x,-.004,0,.0035,.001,.006,iron);
  rod(flank,x,-.009,0,.00084,.009,silver);
 }
 box(flank,.025,-.014,0,.066,.003,.023,navy);
 box(flank,.025,-.012,0,.06,.0014,.018,silver);
 for(const z of a)box(nearCell,.025,-.0011,z*.0012,.049,.00056,.0012,0x338597);
 skin(nearCell,.025,.00064,.05,silver,.18);
 for(const [x,L]of [[.0097,.0194],[.0353,.0294]])box(nearCell,x,.00145,0,L,.0007,.0032,0xc7e3ed,shade(.28));
 for(const x of [.006,.044]){
  rod(nearCell,x,-.0032,0,.00036,.0044,gold);
  ring(nearCell,x,-.0049,0,.00048,.00009,navy,'y');
 }
 const port=group(flank,'transverse pulse','ffSpike',[.02,0,0]);
 for(const j of [0,1,2])ring(port,0,.006+j*.002,0,.00225,.00024,iron,'y');
 rod(port,0,.008,0,.0022,.002,0xad69b7,'y',shade(.25));
 // 1.07 m vertically dispersing, horizontally excited analysis magnet.
 const mid=(magnet+exit)/2;
 for(const v of a){
  const g=group(plant,'horizontal poles','ffBend',[mid,-.16,4]);
  box(g,0,0,v*.185,1.07,.57,.095,navy);
  box(g,0,0,v*.093,1.048,.494,.08,iron);
  for(const j of a){
   box(g,0,j*.25,v*.113,1.12,.037,.066,gold);
   rod(g,.517*j,0,v*.106,.024,.475,gold);
  }
  if(v===1)tops.push(g);
 }
 for(const j of a)box(plant,mid,-.16,4+j*.03,1.07,.413,.003,grey,shade(.21));
 box(plant,mid,-.485,4,1.24,.073,.62,navy);
 const D=group(spect,'LANEX','ffImage',[exit,0,4]);
 box(D,.004,-.17,0,.008,.416,.115,0x0b243a);
 box(D,-.53,-.379,0,1.07,.007,.109,0x21455a);
 for(const j of a)box(D,.006,-.17,.061*j,.017,.426,.008,silver);
 // The two displays use different axes. Screen rows are drop in metres.
 // Each column in the monitor is one shot, binned in kinetic energy.
 function image(g,w,h,p,n,m,flip){
  const data=new Uint8Array(4*n*m),texture=new T.DataTexture(data,n,m);
  texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false}));
  mesh.position.fromArray(p);mesh.userData.instrument=true;if(flip)mesh.rotation.y=pi/2;g.add(mesh);
  return {mesh,texture,data,n,m};
 }
 const screen=image(D,.111,.414,[.0085,-.17,0],plateData.cols,plateData.rows,true);
 const control=group(spect,'pulse spectra','ffSeries',board);
 box(control,0,0,-.025,1.067,.649,.047,navy);
 for(const v of a)rod(control,.34*v,-.45,-.06,.018,.32,grey);
 box(control,0,-.617,-.06,1.08,.046,.29,iron);
 const panel=image(control,.98,.568,[0,0,.0001],1000,180,false);
 function rgb(d,i,v,b=0){
  d[4*i]=12+Math.min(243,Math.round(240*v*v+20*b));
  d[4*i+1]=35+Math.min(220,Math.round(212*v+69*b));
  d[4*i+2]=54+Math.min(201,Math.round(155*v+201*b));d[4*i+3]=255;
 }
 let last=-1,lastScan=-1;
 function renderScreen(f){
  const level=Math.round(80*f);
  if(last===level)return;last=level;
  const s=.96*(.34+.66*smooth(level/40))*Math.min(1,level/10);
  for(let j=0;j<plateData.data.length;j++){
   const v=s*Math.pow(plateData.data[j]/9700,.55),high=plateData.energies[Math.floor(j/plateData.cols)]>100;
   rgb(screen.data,j,high?0:v,high?v:0);
  }
  screen.texture.needsUpdate=true;
 }
 function renderShots(count){
  if(lastScan===count)return;
  const {m,n,data,texture}=panel;
  for(let j=lastScan<0?0:Math.min(lastScan,count);j<(lastScan<0?n:Math.max(lastScan,count));j++){
   for(let k=0;k<m;k++){
    const q=shots[j],v=j<count?sheet(q.energy,22+16*(k+.5)/m)*q.charge/24:0;
    rgb(data,k*n+j,Math.min(1,v));
   }
  }
  lastScan=count;texture.needsUpdate=true;panel.mesh.userData.count=count;
 }
 renderShots(0);renderScreen(0);
 function dots(name,n,color,alpha=1){
  const o=kit.particles(n,1,color,active);o.name='FLASHForward · '+name;
  Object.assign(o.material,{transparent:true,depthTest:false,depthWrite:false,opacity:alpha});
  o.renderOrder=alpha<1?8:11;objects.push(o);
  return (p,r,points)=>{
   o.visible=points.length>0;if(!o.visible)return;
   o.position.fromArray(p);o.scale.setScalar(r);kit.setParticles(o,points.map(q=>mul(sub(q,p),1/r)));
  };
 }
 const bunch=dots('driver',165,blue),newborn=dots('trapped electrons',94,teal),electrons=dots('plasma electrons',1850,0x418bba,.69),
       ions=dots('ions',780,0xe89829,.76),light=dots('laser',550,laser),field=dots('return sheath',1300,ice,.71),
       peak=dots('excess charge',570,0xdd623b,.66),capturing=dots('selected electrons',100,teal),
       strike=dots('scintillation',102,0x90e8bf,.85);
 const trails=[680,30].map((energy,j)=>{
  const m=kit.line(seq(100,k=>track(energy,lerp(magnet,exit,k/99))),j?teal:blue,active,.92);
  m.material.depthTest=false;m.renderOrder=9;return m;
 });
 const ruler=kit.line([[exit+.009,-.004,3.948],[exit+.009,-.004,4.052]],hot,active,.84);
 const mover=kit.line([[-.49,-.283,.001],[-.49,.283,.001]],0xf1d698,control,.84);
 function wave(s){
  const {mm,period,spike,captured,driver}=s;
  const L=period*.000001,window=Math.min(.05,Math.max(.00085,s.distance*.81));
  const centre=s.focus[0],radius=clamp(s.distance*.015,.000024,.00035),x0=Math.max(cell,centre-window*.55),x1=Math.min(cell+.05,centre+window*.55);
  const p=[centre,0,4],spread=clamp(window*.00147,.0000012,.000041);
  const bulk=[],gas=[],edge=[],extra=[];
  for(let j=0;j<630;j++){
   const x=lerp(x0,x1,cycle(j*.7530539)),r=radius*Math.sqrt(cycle(j*.6923+.001)),a=j*1.71;
   const d=driver?(driver[0]-x)/L:0,u=d>0&&d<.86?Math.sin(pi*d/.86):0;
   const widened=r+.000066*u*Math.exp(-r/.000065);
   const ion=[x,r*Math.cos(a),4+r*Math.sin(a)];
   if(x<=cell+s.column*.001)gas.push(ion);
   if(j%2===0&&x<=cell+s.column*.001)bulk.push([x,widened*Math.cos(a),4+widened*Math.sin(a)]);
  }
  if(spike>0&&x0<=cell+.02045&&x1>=cell+.01955)for(let j=0;j<490*spike;j++){
   const u=cycle(j*.618),x=cell+.02+.000079*Math.sqrt(-2*Math.log(Math.max(1e-6,u)))*Math.cos(1.522*j);
   const r=.00013*Math.sqrt(cycle(.468*j)),a=j*4.68;
   extra.push([x,r*Math.cos(a),4+r*Math.sin(a)]);
  }
  if(driver)for(let j=0;j<1150;j++){
   const d=1.59*cycle(j*.7165+s.f*.29),a=j*2.39996;
   const w=d<.86?Math.sin(pi*d/.86):.56*Math.sin(pi*(d-.86)/.73);
   const x=driver[0]-L*d,r=.000059*w*(.91+.16*cycle(j*.98412));
   if(x>cell&&x<cell+.05)edge.push([x,r*Math.cos(a),4+r*Math.sin(a)]);
  }
  ions(p,spread,gas);electrons(p,spread*.9,bulk);field(p,Math.min(.000005,spread*1.21),edge);
  peak(p,Math.min(.000009,spread*1.17),extra);
  // Follow one small group from the stationary density peak to the
  // returning sheath. Its colour and phase persist after trapping.
  if(s.i===5&&s.mm>19.81&&s.captured<1){
   const k=smooth(fraction(mm,19.81,20.34)),cloud=[];
   for(let j=Math.ceil(90*captured);j<90;j++){
    const x0=cell+.020+.000027*Math.sin(j*3.2);
    const y0=.000045*Math.sin(j*2.4),z0=.000045*Math.cos(j*2.4);
    const u=lerp(x0,driver[0]-s.lag-.000029*j/90,k);
    cloud.push([u,(1-k)*y0,4+(1-k)*z0]);
   }
   capturing(p,.0000025,cloud);
  }
 }
 function draw(s){
  const {f,i,s:S,driver,witness}=s;
  const d=s.distance;
  if(i===2||i===3){
   const transverse=i===3;
   const z=transverse?.014*(1-smooth(fraction(f,.04,.52))):s.column*.001;
   const p=transverse?[cell+.02,z,4]:[cell+z,0,4];
   const pts=seq(264,j=>{
    const a=j*2.4,r=transverse?.00013+.027*z:.000192;
    const h=r*Math.cos(a)*cycle(.723*j),k=r*Math.sin(a)*cycle(.69*j);
    return transverse?[p[0]+h,z+.0023*cycle(j*.62+f*4),4+k]:[p[0]-.0034*cycle(j*.38+f*7),h,4+k];
   });
   if(i===2||f<.59)light(p,clamp(d*.0018,.000012,.00011),pts);
  }
  if(i>=2&&i<=6)wave(s);
  if(i<2||i>=4&&i<=7){
   const collim=clamp(d*.011,.000025,.027);
   const h=i<=1?collim:i===7?Math.min(.009,collim):.000021;
   const length=i<=1?clamp(.094*d,.0001,.34):i===7?Math.min(.155,d*.081):.000087;
   const cloud=seq(164,j=>{
    const u=j/164,r=h*Math.sin(pi*u)*Math.sqrt(cycle(j*.611)),a=j*2.4;
    const p=i<=1?F.at(Math.max(0,S-u*length)):track(s.driverEnergy,driver[0]-length*u);
    return add(p,[0,r*Math.sin(a),r*Math.cos(a)]);
   });
   const mag=clamp(d*.00283,.0000028,.018);
   bunch(driver,i===7?Math.min(.008,mag):i>=4?Math.min(.0000074,mag):mag,cloud);
   if(witness){
    const scale=i===7?Math.min(.0053,mag*.81):Math.min(.0000054,mag*.89);
    const pts=seq(Math.ceil(90*s.captured),j=>{
     const a=j*2.4,r=scale*1.72*cycle(j*.67),l=i===7?length*.41:.000029;
     const p=track(s.witnessEnergy,witness[0]-l*j/90);
     return add(p,[0,r*Math.sin(a),r*Math.cos(a)]);
    });
    newborn(witness,scale,pts);
   }
  }
  for(const o of trails){
   o.visible=i===7&&s.x>magnet;
   if(o.visible)o.geometry.setDrawRange(0,Math.round(100*fraction(s.x,magnet,exit)));
  }
  ruler.visible=i===8&&f>.18&&f<.83;
  if(ruler.visible){
   const y=-s.row.drop;
   ruler.position.y=y+.004;
  }
  if(i===8&&s.image>0&&s.image<1){
   const p=track(30,exit);
   strike(p,.00023,seq(48,j=>[exit+.009,p[1]+.0019*Math.cos(.98*j+f*24),4+.0032*Math.sin(j*1.43+f*29)]));
  }
 }
 const window=beamWindow(T,root,[],[active,control,screen.mesh]);
 function update(id,f,s){
  active.visible=!!s;
  const i=s?.i??-1;
  for(const o of objects){o.visible=false;o.count=0;}
  for(const t of [...trails,ruler])t.visible=false;
  for(const o of tops)o.visible=!s;
  for(const g of [tube,flank,nearCell,plant,control])g.visible=true;
  mover.visible=i===9;
  if(s){
   const close=s.distance<.032;
   if(close)flank.visible=false;
   if(s.distance<.0035)nearCell.visible=false;
   if(i>=8)plant.visible=false;
   draw(s);mover.position.x=.98*s.shot/1000;
  }
  window(i>=0&&i<=7?s:null);
  renderScreen(s?.image||0);renderShots(i===9?s.shot:0);
 }
 mark('FLASH3 · 8°','FLASH3 · 8°',F.at(2.3),'ffBranch','ffBranch overview');
 mark('−0.8°','反向偏转 −0.8°',F.at(F.bends[2][0]),'ffMatch');
 mark('−7.2°','回正 −7.2°',F.at(F.bends[3][0]),'ffMatch');
 mark('FFQ','末聚焦四极',F.at(44.68),'ffMatch');
 mark('Ar','氩气',pos(20),'ffArgon');
 mark('20 mm','横向激光 · 20 mm',pos(20),'ffSpike');
 mark('Wake','尾场',pos(19.46),'ffCavity');
 mark('Down-ramp','下降沿',pos(20.1),'ffCapture');
 mark('30 MeV','新生束 · 30 MeV',pos(49.83),'ffGain');
 mark('ESPEC','能谱仪 ESPEC',[mid,0,4],'ffBend');
 mark('LANEX','荧光屏 LANEX',track(30,exit),'ffImage');
 mark('1,000 shots','1000 发',board,'ffSeries');
 mark('FLASHForward','等离子体实验',pos(25),'ffArgon','overview');
 update('overview',0,null);return {update,channels:objects,screen,ruler};
}
