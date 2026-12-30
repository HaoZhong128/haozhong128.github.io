import {RIXS,rixsStages,armPoint,mirrorX,diffraction,gratingAt,flightPoint,sensorPoint,cellPoint,collectFrame} from './diamond-rixs.js';
import {clamp,lerp,mix,smooth,fraction} from './diamond-time.js';
const {r1,r2,cols,rows,start,end,dx,dy,zero,loss,scale}=RIXS;
const tau=Math.PI*2,turn=diffraction(0),shift=loss/scale*dy,centre=(rows-1)*.5;
const gold=0xd18336,brass=0xe1a450,steel=0x94afbf,navy=0x1a3f5a,slate=0x42657e,ice=0xe1ecf2;
const teal=0x008d88,green=0x18d6c0,amber=0xffa226,blue=0x1678cb,purple=0x7950c2;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),cycle=n=>n-Math.floor(n);
const fade=opacity=>({transparent:true,opacity,depthWrite:false});
const origin=[0,0,0],elevation=(centre-zero)*dy;
export function buildRIXS(kit,root,mark){
 const T=kit.THREE,ver=(node,name)=>{node.name='I21 · '+name;return node;};
 const group=(g,name,id,p=origin)=>{
  const node=ver(new T.Group(),name);g.add(node);node.position.fromArray(p);
  if(id)node.userData.chapter=id;
  return node;
 };
 const box=(g,p,size,color,extra)=>kit.box(...p,...size,color,g,extra);
 const rod=(g,p,r,h,color,axis='y',extra)=>kit.cylinder(...p,r,h,color,g,axis,extra);
 const metal=(color,extra)=>new T.MeshStandardMaterial({roughness:.39,metalness:.39,color,...extra});
 const flat=(color,extra)=>new T.MeshBasicMaterial({color,...extra});
 function sphere(g,p,r,color,lit=false){
  const m=new T.Mesh(new T.SphereGeometry(r,20,14),lit?metal(color):flat(color));
  g.add(m);m.position.fromArray(p);return m;
 }
 function ring(g,p,r,w,color,axis='y',extra){
  const m=new T.Mesh(new T.TorusGeometry(r,w,8,72),metal(color,extra));
  m.position.fromArray(p);if(axis==='y')m.rotation.x=Math.PI/2;g.add(m);return m;
 }
 function trace(g,points,c,opacity=.85){
  const m=kit.line(points,c,g,opacity);m.frustumCulled=false;
  m.set=points=>{
   const a=m.geometry.attributes.position;
   for(let i=0;i<points.length;i++)a.setXYZ(i,...points[i]);
   a.needsUpdate=true;
  };
  return m;
 }
 const marker=(en,zh,p,id,extra=id)=>mark(en,zh,p,id,extra);
 const local=(en,zh,p,id,extra=id)=>marker(en,zh,armPoint(p),id,extra);
 const fixed=group(root,'pivot','crystal'),signals=group(root,'signals');
 const swing=group(root,'rotating arm','arm'),rays=group(swing,'light paths');
 const bearings=group(root,'floor arcs','arm'),gantry=group(swing,'carriages','arm');
 const guides=group(swing,'vacuum housings','arm'),sample=group(fixed,'CuO₂ patch','crystal');
 const levels=group(signals,'energy levels'),packet=group(signals,'single photon');
 const macro=group(swing,'distant housings','arm');
 // A short sample stalk on the bend axis. The plane is enlarged to show
 // which O atoms share a bond. All Cu sites keep their equilibrium positions.
 rod(fixed,[0,-.085,0],.025,.106,slate);
 rod(fixed,[0,-.028,0],.031,.009,steel);
 rod(fixed,[0,-.014,0],.018,.022,navy);
 rod(fixed,[0,-.0036,0],.024,.0032,gold);
 ring(fixed,[0,-.00198,0],.023,.00047,brass);
 for(let i=0;i<12;i++)rod(fixed,[.0207*Math.cos(i*tau/12),-.00178,.0207*Math.sin(i*tau/12)],.00062,.00048,slate);
 box(fixed,[0,-.00156,0],[.033,.0005,.033],0x587891).rotation.y=.31;
 sample.rotation.y=.31;
 const spacing=.0076,oxygens=[];
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const x=i*spacing,z=j*spacing;
  const cu=sphere(sample,[x,0,z],i||j?.00096:.00105,gold,true);
  if(!i&&!j)ver(cu,'Cu');
  for(const a of [0,2]){
   if((a===0?i:j)===2)continue;
   const p=[x,0,z];p[a]+=spacing/2;
   rod(sample,p,.00015,spacing,steel,a===0?'x':'z');
   const m=sphere(sample,p,.00068,teal,true);
   if(!i&&!j&&!a)ver(m,'oxygen');
   oxygens.push({m,p,a,sign:(i+j)%2?-1:1});
  }
 }
 const halo=ring(signals,origin,.0049,.00012,blue);
 const inner=.00183,outer=.00294;
 for(const r of [inner,outer])ring(levels,origin,r,.000043,0x508cb0);
 const electron=sphere(levels,[inner,0,0],.00027,blue);
 const hole=ver(ring(levels,[inner,.00004,0],.00034,.000081,amber),'vacancy');
 const jump=trace(levels,[[inner,0,0],[outer,0,0]],amber);
 const input=ver(sphere(packet,origin,.00029,blue),'incident photon');
 const output=ver(sphere(packet,origin,.0003,teal),'scattered photon');
 const wave=trace(packet,seq(53,()=>origin),blue,.93);
 const approach=trace(signals,[[0,0,-1],origin],amber,.55);
 const target=group(signals,'focus cone');
 for(const x of [-1,1])for(const y of [-1,1])trace(target,[[x*.002,y*.0005,-.076],origin],amber,.4);
 // The rail is fixed to the floor. Every carriage, M5, SVLS2 and the CCD
 // share the same vertical rotation axis through the illuminated Cu site.
 for(const z of [2.15,7.7,12.86]){
  const points=seq(80,i=>armPoint([0,-.82,z],54+94*i/79));
  kit.pipe(points,.045,steel,bearings);
  for(let j=0;j<points.length;j+=7)box(bearings,points[j],[.14,.09,.14],slate);
 }
 for(const x of [-.145,.145])box(gantry,[x,-.49,6.64],[.077,.16,12.71],slate);
 for(let i=0;i<16;i++)box(gantry,[0,-.483,.53+.804*i],[.42,.105,.055],steel);
 for(const z of [2.15,7.7,12.86]){
  box(gantry,[0,-.735,z],[.54,.14,.48],navy);
  rod(gantry,[0,-.63,z],.19,.14,steel);
  for(const x of [-.165,.165])rod(gantry,[x,-.781,z],.079,.12,gold,'x');
  const h=.43+Math.max(0,(z-r1)*Math.tan(turn));
  for(const x of [-.151,.151])rod(gantry,[x,-.46+h/2,z],.046,h,steel);
 }
 const arc=trace(rays,seq(66,()=>origin),gold);
 const forward=trace(rays,[origin,[0,0,3.35]],amber);
 const beamline=group(rays,'arm centreline');
 for(const [p,q] of [[origin,[0,0,r1]],[[0,0,r1],flightPoint(r2)]]){
  kit.pipe([p,q],.016,teal,beamline);
 }
 const armLights=kit.particles(19,.046,green,beamline);
 const vectors=group(signals,'wavevector triangle','arm');
 const arrows=[amber,teal,purple].map((c,j)=>{
  const g=group(vectors,['ki','kf','ki minus kf'][j]);
  const shaft=rod(g,[0,0,0],.026,1,c);
  const head=new T.Mesh(new T.ConeGeometry(.083,.206,16),flat(c));g.add(head);
  return (a,b)=>{
   const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),len=d.length();
   g.position.copy(p);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
   shaft.scale.y=len-.2;shaft.position.y=(len-.2)/2;head.position.y=len-.103;
  };
 });
 const incomingFull=group(signals,'arm incidence');
 kit.pipe([[0,0,-1],origin],.017,amber,incomingFull);
 function vacuum(g,a,b){
  rod(g,[0,0,(a+b)/2],.087,b-a,steel,'z',fade(.24));
  for(const z of [a,a+.045,b-.045,b])ring(g,[0,0,z],.09,.011,slate,'z');
 }
 vacuum(guides,.32,r1-.2);
 const exitTube=group(guides,'exit tube',null,[0,0,r1]);exitTube.rotation.x=-turn;
 for(const [a,b] of [[.24,3.3],[3.36,6.12],[6.18,8.55],[8.61,10.57]])vacuum(exitTube,a,b);
 for(const [z,y,r] of [[0,0,.22],[r1,0,.23],[flightPoint(r2)[2],flightPoint(r2)[1],.27]]){
  rod(macro,[0,y,z],r,.46,steel,'y',fade(.36));
  for(const h of [-.22,.22])ring(macro,[0,y+h,z],r,.021,navy);
  box(macro,[0,y-.27,z],[r*2.1,.088,r*2.1],slate);
 }
 // The parabolic faces are warped solid meshes, not lines floating above
 // flat blocks. Their common focus is the Cu site at the bearing axis.
 const mirrors=group(swing,'M5a pair','collect'),fan=group(rays,'horizontal fan');
 const active=[];
 for(const side of [-1,1]){
  const shape=(w,offset,c)=>{
   const geometry=new T.BoxGeometry(w,.03,.19,1,1,38),a=geometry.attributes.position;
   for(let i=0;i<a.count;i++){
    const z=a.getZ(i)+.15;
    a.setXYZ(i,a.getX(i)+side*(mirrorX(z)+offset+w/2),a.getY(i),z);
   }
   geometry.computeVertexNormals();
   mirrors.add(new T.Mesh(geometry,metal(c)));
  };
  shape(.0393,.0007,slate);shape(.0007,0,brass);
  for(const z of [.066,.15,.232]){
   const p=[side*(mirrorX(z)+.024),.0153,z];
   rod(mirrors,p,.003,.001,steel);rod(mirrors,[p[0],.01592,z],.0012,.0004,navy);
  }
  for(let i=0;i<10;i++){
   const z=.056+i*.188/9,x=side*mirrorX(z);
   trace(fan,[origin,[x,0,z],[x,0,2.2]],i%2?teal:green,.65);
  }
  const glint=sphere(fan,origin,.00146,amber);
  active.push({side,glint,line:trace(fan,[origin,origin,origin],amber,1)});
 }
 box(mirrors,[0,-.0205,.15],[.11,.008,.201],steel);
 for(const x of [-.033,.033])for(const z of [.079,.219])rod(mirrors,[x,-.031,z],.009,.014,navy);
 const pulses=kit.particles(40,.00059,teal,fan);
 // Spherical substrate with an enlarged set of representative groove marks.
 // The local derivative of groove number follows the Table 5 polynomial.
 const grating=group(swing,'SVLS2','analyser',[0,0,r1]);
 const body=new T.BoxGeometry(.03,.018,.19,1,1,54),a=body.attributes.position;
 for(let k=0;k<a.count;k++){
  const [x,y,z]=gratingAt(a.getZ(k),a.getX(k));
  a.setXYZ(k,x,y+a.getY(k)-.009,z);
 }
 body.computeVertexNormals();grating.add(new T.Mesh(body,metal(0x657e95)));
 box(grating,[0,-.028,0],[.049,.009,.204],navy);
 for(const x of [-.021,.021])for(const z of [-.084,.084]){
  rod(grating,[x,-.019,z],.0028,.016,brass);ring(grating,[x,-.011,z],.0032,.00044,steel);
 }
 const grooveMarks=new T.InstancedMesh(new T.BoxGeometry(.0297,.00014,.00027),metal(ice),91);
 grooveMarks.userData.capacity=91;
 const mat=new T.Matrix4();
 for(let i=0;i<91;i++){
  const u=(i-45)/45,z=.095*(u+.00279*(1-u*u)),p=gratingAt(z);p[1]+=.000065;
  grooveMarks.setMatrixAt(i,mat.makeTranslation(...p));
 }
 grating.add(grooveMarks);
 const groove=box(grating,origin,[.031,.00034,.0013],amber);
 const grooveRays=group(rays,'focused lines'),colourBeams=[];
 // Both M5 strips carry both energies. Rays arriving on opposite ends
 // of the same grating converge vertically to the same calibrated height.
 for(const [h,c] of [[0,teal],[shift,purple]]){
  const paths=[];
  for(const side of [-1,1])for(const j of [-1,0,1]){
   const x=side*mirrorX(.15),p=gratingAt(.083*j,x);p[2]+=r1;
   const q=flightPoint(r2,x,h),m=[x,p[1]*.15/p[2],.15];
   const ray=trace(grooveRays,[origin,m,p,q],c,.69);paths.push({m,p,q,ray});
  }
  const beads=kit.particles(36,.00083,c,grooveRays);
  colourBeams.push({paths,beads,h,c});
 }
 const remote=group(rays,'dispersion traces');
 const flying=[],separation=trace(remote,seq(4,()=>origin),slate);
 for(const [h,c] of [[0,teal],[shift,purple]]){
  const p=flightPoint(0,-mirrorX(.15)),q=flightPoint(r2,-mirrorX(.15),h);
  const rail=trace(remote,[p,q],c,.96),ball=sphere(remote,p,.00128,c);
  flying.push({p,q,rail,ball,h});
 }
 // The physical detector is tilted. Here its face unfolds to expose the
 // calibrated, enlarged synthetic grid. The elastic row is on the chief ray.
 const ccd=group(swing,'CCD','camera',flightPoint(r2));ccd.rotation.x=-turn;
 const casework=group(ccd,'detector carriage','camera');
 const sx=cols*dx,sy=rows*dy,face=group(ccd,'display');
 box(casework,[0,elevation,.009],[sx+.018,sy+.014,.015],navy);
 box(casework,[0,elevation,.002],[sx+.007,sy+.006,.003],steel);
 for(const sign of [-1,1]){
  box(casework,[sign*(sx/2+.005),elevation,.001],[.003,sy+.006,.004],gold);
  for(const y of [elevation-sy/2,elevation+sy/2]){
   rod(casework,[sign*(sx/2+.005),y,-.0017],.001,.0008,navy,'z');
  }
 }
 for(let i=0;i<12;i++)box(casework,[0,elevation+(i-5.5)*.005,.027],[.052,.0015,.021],slate);
 const pixels=new Uint8Array(cols*rows*4),image=new T.DataTexture(pixels,cols,rows,T.RGBAFormat);
 image.magFilter=image.minFilter=T.NearestFilter;image.colorSpace=T.SRGBColorSpace;
 const sheet=ver(new T.Mesh(new T.PlaneGeometry(sx,sy),flat(0xffffff,{map:image,side:T.DoubleSide,toneMapped:false})),'CCD image');
 sheet.position.y=elevation;face.add(sheet);
 const last=ver(sphere(face,origin,.00079,0xffd34d),'last event');
 const arrivals=kit.particles(22,.00034,0xcdfafa,face);
 const hitLines=group(face,'band centres');
 for(const [h,c] of [[0,teal],[shift,purple]])for(const sign of [-1,1]){
  const x=sign*mirrorX(.15);
  ring(hitLines,[x,h,-.0008],.0022,.00021,c,'z');
  trace(hitLines,[[x-.0037,h,-.00056],[x+.0037,h,-.00056]],c);
 }
 const strip=group(face,'row selection');
 const sweep=box(strip,[0,0,-.00051],[(end-start+1)*dx,.00034,.00013],amber);
 const zeroLine=trace(strip,[[-.023,0,-.00041],[.023,0,-.00041]],green);
 const region=group(face,'accepted columns');
 for(const x of [start-.5,end+.5]){
  const u=cellPoint(x,0)[0];
  trace(region,[[u,-(zero+.5)*dy,-.00027],[u,(rows-.5-zero)*dy,-.00027]],ice,.58);
 }
 const plot=group(face,'spectrum');
 box(plot,[-.056,elevation,.001],[.045,sy+.002,.002],navy);
 for(const u of [0,300,600,900,1200]){
  const x=-.035-.041*u/1200;
  trace(plot,[[x,-zero*dy,-.0003],[x,(rows-1-zero)*dy,-.0003]],steel,.35);
 }
 for(const y of [0,shift])trace(plot,[[-.035,y,-.0004],[-.076,y,-.0004]],y===0?green:0xb18aff,.95);
 const profile=ver(trace(plot,seq(rows,()=>origin),0x82fbe3,1),'row profile');
 const pointer=sphere(plot,origin,.00086,amber);
 const link=trace(plot,[origin,origin],amber,.82);
 let previousFrame=null;
 function drawDetector(s,i){
  const {width,count,row}=s,frame=collectFrame(width,count),{raw,dark,hits,spectrum}=frame;
  if(frame!==previousFrame){
   for(let k=0;k<raw.length;k++){
    const a=Math.sqrt(clamp((raw[k]-dark[k])/80)),j=4*k,d=dark[k]*2;
    pixels[j]=13+d+Math.round(229*clamp((a-.45)*1.8));
    pixels[j+1]=35+d+Math.round(202*clamp(a*1.55));
    pixels[j+2]=60+d+Math.round(151*clamp(a*1.7)-116*clamp((a-.64)/.36));
    pixels[j+3]=255;
   }
   image.needsUpdate=true;
   profile.set(seq(rows,k=>[-.035-.041*spectrum[k]/1200,(k-zero)*dy,-.00075]));
   previousFrame=frame;
  }
  last.visible=arrivals.visible=i===9&&count>0;
  if(last.visible){
   const pos=k=>cellPoint(hits[k]%cols,Math.floor(hits[k]/cols));
   last.position.fromArray(pos(count-1));last.position.z=-.00112;
   const ns=Math.min(count,22);
   kit.setParticles(arrivals,seq(ns,k=>{const p=pos(count-1-k);p[2]=-.00086;return p;}));
  }
  hitLines.visible=i===8||i===9&&!count;
  strip.visible=i===10||i===11;zeroLine.visible=i===10;
  region.visible=i===11;plot.visible=i>=11;
  sweep.position.y=(row-zero)*dy;
  pointer.visible=link.visible=i===11;
  if(i===11){
   profile.geometry.setDrawRange(0,row+1);
   const p=[-.035-.041*spectrum[row]/1200,(row-zero)*dy,-.001];
   pointer.position.fromArray(p);link.set([[-.023,p[1],p[2]],p]);
  }else profile.geometry.setDrawRange(0,rows);
 }
 marker('Cu L₃','铜 L₃ 边',[0,0,0],'crystal');
 marker('O','氧',[spacing*.48,0,-.0012],'crystal','crystal phonon');
 marker('2p₃⁄₂','2p₃⁄₂',[inner,0,0],'resonance','resonance elastic');
 marker('3d','3d',[-outer,0,0],'resonance','resonance elastic');
 marker('Cu–O','铜氧键',[0,0,0],'phonon');
 marker('2θ','散射角 2θ',origin,'arm');
 local('M5a','收光镜 M5a',[.012,.015,.15],'collect');
 const originLabel=local('SVLS2','分析光栅 SVLS2',[0,0,r1],'analyser','analyser dispersion');
 const splitLabel=local('Δβ','角度差 Δβ',flightPoint(r2*.5,0,shift*.25),'dispersion','dispersion camera');
 const endLabel=local('CCD','探测器 CCD',flightPoint(r2),'camera','dispersion camera events');
 local('y₀','零点 y₀',flightPoint(r2,-.02,0),'calibrate');
 local('57 meV','57 meV',flightPoint(r2,.015,shift),'calibrate','calibrate spectrum');
 local('Σₓ','按行求和',flightPoint(r2,-.035,0),'spectrum','spectrum resolution');

 function showSample(s,i){
  const {phase,f,angle}=s;
  halo.visible=target.visible=i===0;
  halo.scale.setScalar(2.9-1.9*s.travel);
  levels.visible=i>=1&&i<=3;
  const raised=smooth(fraction(f,.32,.395))-smooth(fraction(f,.515,.59));
  hole.visible=jump.visible=phase==='core';
  electron.position.set(lerp(inner,outer,raised),.00015,.0005*Math.sin(Math.PI*raised));
  packet.visible=i<=3;
  input.visible=i===0||phase==='incident';output.visible=i>0&&phase==='emitted';
  wave.visible=input.visible||output.visible;
  if(!wave.visible)return;
  const d=i===0?.044:i===1?.0057:i===2?.0075:.018;
  const u=input.visible?i===0?f:f/.32:(f-.59)/.41;
  const p=t=>input.visible?[0,0,-d*(1-t)]:armPoint([0,0,d*t],angle);
  const ball=input.visible?input:output,col=input.visible?amber:s.loss?purple:teal;
  ball.position.fromArray(p(u));ball.material.color.setHex(col);ball.scale.setScalar(i===0?1.9:i===3?1.55:1);
  wave.material.color.setHex(col);
  wave.set(seq(53,k=>{
   const q=p(Math.max(0,u-(1-k/52)*.42));
   q[1]+=d*.039*Math.sin(tau*4*k/52)*Math.sin(Math.PI*k/52);
   return q;
  }));
 }
 function showArm(s){
  const {angle,f,momentum}=s;
  const lift=v=>[2.8*v[0],.48,2.8*v[2]],a=lift(origin),b=lift(momentum.incident),c=lift(momentum.scattered);
  arrows[0](a,b);arrows[1](a,c);arrows[2](c,b);
  arc.set(seq(66,k=>armPoint([0,.033,1.46],angle*(k/65-1))));
  forward.set([origin,armPoint([0,.019,3.35],-angle)]);
  kit.setParticles(armLights,seq(19,i=>{
   const d=(r1+r2)*cycle(i/19+f*2.7);
   return d<=r1?[0,0,d]:flightPoint(d-r1);
  }));
 }
 function showFan(s){
  for(const {side,glint,line} of active){
   const p=[side*mirrorX(s.cursor),0,s.cursor];glint.position.fromArray(p);
   line.set([origin,p,[p[0],0,.34]]);
  }
  kit.setParticles(pulses,seq(40,i=>{
   const k=i%10,side=i%20<10?-1:1;
   const z=.056+k*.188/9,x=side*mirrorX(z),u=.354*cycle(5.5*s.f+.117*k+(i>=20?.5:0));
   return [x*Math.min(1,u/z),0,u];
  }));
 }
 function showGrating(s,i){
  groove.visible=i===6;
  if(groove.visible){groove.position.fromArray(gratingAt(s.cursor));groove.position.y+=.00032;}
  for(const {paths,beads,h} of colourBeams){
   const points=[];
   for(let j=0;j<paths.length;j++){
    const v=paths[j],{m,p}=v,q=sensorPoint(p[0],h,s.tilt);
    v.q=q;v.ray.set([origin,m,p,q]);
    for(let k=0;k<6;k++){
     const u=cycle(4*s.f+k/6+j*.045+(h?.088:0));
     if(i===6&&s.travel>.85)points.push(u<.5?mix(m,p,.91+.18*u):mix(p,q,(u-.5)*.039));
     else if(i===8&&s.travel>.92)points.push(mix(p,q,.988+.012*u));
     else points.push(u<.16?mix(m,p,u/.16):mix(p,q,(u-.16)/.84));
    }
   }
   kit.setParticles(beads,points);
  }
  for(const v of flying){
   const q=sensorPoint(v.p[0],v.h,s.tilt);
   v.q=q;v.rail.set([v.p,q]);v.ball.position.fromArray(mix(v.p,q,s.probe/r2));
  }
  const z=s.probe,x=-mirrorX(.15),h=shift*z/r2;
  if(splitLabel?.position?.isVector3)splitLabel.position.lerpVectors(originLabel.position,endLabel.position,z/r2);
  const point=t=>flightPoint(z+t+h*Math.sin(s.tilt),x,h*Math.cos(s.tilt));
  separation.set([flightPoint(z+.003,x),flightPoint(z+.008,x),point(.008),point(.003)]);
 }
 function update(id,f,s){
  const i=s?rixsStages.indexOf(id):-1;
  swing.rotation.y=(s?s.angle:id==='overview'?130:75)*Math.PI/180;
  signals.visible=rays.visible=!!s;
  const remoteView=!s||i===4&&s.travel>.23||i===5&&s.travel<.72;
  macro.visible=guides.visible=remoteView;
  bearings.visible=remoteView;gantry.visible=remoteView||i>=5&&i<=8;
  approach.visible=i>=0&&i<=4;incomingFull.visible=i===4&&s.travel>.24;
  beamline.visible=arc.visible=forward.visible=i===4&&s.travel>.14;
  fan.visible=i===5||i===6&&s.travel<.76;
  grooveRays.visible=i===6||i===7||i===8;
  remote.visible=i===7||i===8&&s.travel<.98;
  groove.visible=i===6;
  face.visible=i>=7;
  ccd.rotation.x=(s?.tilt??(90-RIXS.gamma)*Math.PI/180)-turn;
  vectors.visible=i===4&&s.travel>.89;
  for(const {m,p,a,sign} of oxygens)m.position.setComponent(a,p[a]+sign*.00079*(s?.vibration||0));
  if(!s)return;
  if(i<=4)showSample(s,i);
  else {levels.visible=packet.visible=halo.visible=target.visible=false;}
  if(i===4)showArm(s);
  if(fan.visible)showFan(i===5?s:{...s,cursor:.245});
  if(grooveRays.visible)showGrating(s,i);
  if(face.visible)drawDetector(s,i);
 }
 update('overview',0,null);
 return {update,ccd,vectors,colourBeams};
}
