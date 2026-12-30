import {slitSnapshot,slitIntensity,SLIT} from './principle-slit-diffraction.js';
const cyan=0x008e96,gold=0xb87816,gray=0x8da8bf,pale=0xd4e0eb;
const screenY=theta=>4.2*Math.tan(theta)/Math.tan(SLIT.maxAngleRad);
export function buildSlitDiffraction(kit){
 const jaws=[kit.box(-2,0,0,.6,1,2.2,gray),kit.box(-2,0,0,.6,1,2.2,gray)];jaws[0].name='slit-upper-jaw';jaws[1].name='slit-lower-jaw';
 for(const z of [-1.7,1.7])kit.pipe([[-6.3,-4.8,z],[6.3,-4.8,z]],.08,pale);
 for(const y of [-4.45,4.45])kit.box(6.15,y,0,.12,.1,3.5,gray);
 for(const z of [-1.7,1.7])kit.box(6.15,0,z,.12,8.9,.1,gray);
 kit.label('可调狭缝',[-2,4.1,0],kit.equipment);kit.label('屏幕 · 20 m',[6,5,0],kit.equipment);
 const pattern=kit.layer('diffraction-pattern','衍射条纹'),photonsLayer=kit.layer('photons','传播光点'),trails=kit.layer('trails','主瓣边界'),probeLayer=kit.layer('observation','当前观察方向');
 const aperture=kit.layer('aperture','对照开口边界'),edges=[-1,1].map(()=>kit.line([[-2,0,0],[-2,0,0]],cyan,aperture,.9));
 edges.forEach((edge,i)=>edge.name=`slit-opening-edge-${i}`);
 // One textured screen keeps the fringe display to one draw call per group.
 const pixels=new Uint8Array(601*4).fill(255),texture=new kit.THREE.DataTexture(pixels,1,601,kit.THREE.RGBAFormat);
 texture.magFilter=texture.minFilter=kit.THREE.LinearFilter;texture.needsUpdate=true;
 const screen=new kit.THREE.Mesh(new kit.THREE.PlaneGeometry(1,8.4),new kit.THREE.MeshBasicMaterial({map:texture,color:gold,transparent:true,depthWrite:false,side:kit.THREE.DoubleSide,forceSinglePass:true}));
 screen.rotation.y=Math.PI/2;screen.position.x=6.1;screen.material.userData.comparisonBeam=true;screen.name='slit-fringe-screen';pattern.add(screen);
 const photons=kit.particles(120,.055,gold,photonsLayer);photons.name='slit-photons';photons.material.userData.comparisonBeam=true;
 const probe=kit.particles(1,.12,cyan,probeLayer),ray=kit.line([[-2,0,0],[6,0,0]],cyan,probeLayer,.6);
 const boundaries=[-1,1].map(()=>kit.line([[-2,0,0],[6,0,0]],gray,trails,.4));boundaries.forEach(p=>p.userData.trail=true);
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});let last=null,lastColumn=null;
 const setLine=(line,points)=>{const a=line.geometry.attributes.position;points.forEach((p,i)=>a.setXYZ(i,...p));a.needsUpdate=true;line.geometry.computeBoundingSphere();};
 return{camera:{position:[-12,8,20],target:[0,0,0]},caption:'狭缝与屏幕采用不同的固定横向比例，光点仅示意传播。A/B 时移去叶片，用双色开口边界、分列屏幕对照。细线为第一暗纹方向；屏幕亮度已增强，实际归一强度见曲线，屏外尾部未画出。',update(r,time,options={}){
  const s=slitSnapshot(r,time),gap=r.params.widthUM*.4,column=options.compare?(r===options.compare?.85:-.85):0,changed=last!==r||lastColumn!==column;
  if(last!==r){
   const height=(6.8-gap)/2;jaws.forEach((jaw,i)=>{jaw.scale.y=height;jaw.position.y=(i===0?1:-1)*(gap/2+height/2);});
   for(let i=0;i<601;i++){const theta=Math.atan((i/600*2-1)*Math.tan(SLIT.maxAngleRad));pixels[i*4+3]=Math.round(Math.pow(slitIntensity(r,theta),.35)*217);}texture.needsUpdate=true;
   last=r;
  }
  if(changed){screen.position.z=column;screen.scale.x=options.compare?1.25:2.8;boundaries.forEach((line,i)=>setLine(line,[[-2,0,column],[6,screenY(r.firstMinimumRad)*(i===0?-1:1),column]]));lastColumn=column;}
  jaws.forEach(jaw=>jaw.visible=!options.compare);
  edges.forEach((edge,i)=>{edge.visible=!!options.compare;setLine(edge,[[-2,gap/2*(i===0?-1:1),column-.6],[-2,gap/2*(i===0?-1:1),column+.6]]);});
  boundaries.forEach(line=>line.visible=options.trails!==false);
  const points=[];
  for(let i=0;i<120;i++){
   const initialY=((i+.5)/120-.5)*4.8,z=column+.25*Math.sin(i*2.399963),u=(s.time/4+i*.61803398875)%1,x=-6+12*u;
   if(x<=-2){points.push([x,initialY,z]);continue;}
   if(Math.abs(initialY)>gap/2)continue;
   const travel=(x+2)/8,theta=r.photonAngles[i*37%120];points.push([x,initialY*(1-travel)+screenY(theta)*travel,z*(1-travel)+column*travel]);
  }
  kit.setParticles(photons,points);kit.setParticles(probe,[[5.95,screenY(s.thetaRad),column]]);setLine(ray,[[-2,0,column],[5.95,screenY(s.thetaRad),column]]);
  info.text=`θ ${(s.thetaRad*1e6).toFixed(2)} μrad · y ${s.screenMM.toFixed(3)} mm · I/I(0) ${s.intensity.toFixed(4)}\n${s.description} · 相对透过量 ${(r.transmission*100).toFixed(1)}%`;
 }};
}
