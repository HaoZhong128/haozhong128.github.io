import {bendingPoint,bendingState,monochromatorRay,monochromatorState} from './principles-radiation.js';
import {buildSlitDiffraction} from './principle-models-slit-diffraction.js';
import {buildRadiationExcitation} from './principle-models-radiation-excitation.js';
const C={electron:0x008e96,photon:0xb87816,steel:0x8da8bf,blue:0x527fa8,copper:0xb97d62,pale:0xe8eef5};
const samples=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const named=(o,name)=>(o.name=name,o);
function setLine(kit,line,points){if(line.geometry.attributes.position?.count!==points.length){line.geometry.dispose();line.geometry=new kit.THREE.BufferGeometry();}line.geometry.setFromPoints(points.map(p=>new kit.THREE.Vector3(...p)));line.geometry.computeBoundingSphere();}
function bending(kit){
 const trails=kit.layer('trails','电子轨迹'),radiation=kit.layer('radiation','切向辐射光子'),field=kit.layer('magnetic-field','磁场方向');
 // The large open pole gap keeps both the bent orbit and its outgoing tangent visible.
 kit.box(0,-.65,.45,6.3,.4,2.5,0xc5d4df);kit.box(0,1.25,-.55,6.3,.35,.5,C.copper);
 for(const x of [-2,2]){kit.box(x,-1.6,.45,.4,1.5,.65,C.steel);kit.box(x,-2.4,.45,1.7,.16,1.6,C.pale);}
 for(const x of [-2,0,2])kit.arrow([x,.8,.45],[0,-1,0],.9,C.blue,field);
 const path=named(kit.line([[0,0,0],[1,0,0]],C.electron,trails),'bending-electron-path');
 const electron=named(kit.particles(1,.13,C.electron),'bending-electron'),photons=named(kit.particles(6,.09,C.photon,radiation),'bending-photons');
 const rays=Array.from({length:6},()=>kit.line([[0,0,0],[1,0,0]],C.photon,radiation,.55));
 for(const o of [photons,...rays])o.material.userData.comparisonBeam=true;
 kit.label('上磁极剖开 · B 向下',[0,1.65,-.55],kit.equipment);const readout=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 const world=p=>[(p.x-1)*3,0,p.z*3];let last=null;
 return{camera:{position:[1,16,12],target:[1,.1,.8]},caption:'上磁极剖开后可见电子弯转，光子沿各发射点切线直行。常态以青色表示电子、金色表示光子，A/B 按对比颜色显示。几何比例固定，微小辐射锥未展开。',update(r,time,options={}){
  if(last!==r){setLine(kit,path,samples(161,u=>world(bendingPoint(r,-1+4*u))));last=r;}path.visible=options.trails!==false;
  const state=bendingState(r,time);kit.setParticles(electron,[world(state.electron)]);kit.setParticles(photons,state.photons.map(world));
  rays.forEach((ray,i)=>{const photon=state.photons.find(p=>p.id===i),origin=bendingPoint(r,(i+.5)/3);ray.visible=!!photon&&options.trails!==false;setLine(kit,ray,[world(origin),world(photon||origin)]);});
  readout.text=`ρ = ${r.radius.toFixed(2)} m · εc = ${r.criticalKeV.toFixed(2)} keV · 1/γ = ${r.coneMicrorad.toFixed(1)} μrad`;
 }};
}

function monochromator(kit){
 const traces=kit.layer('trails','光路'),fan=kit.layer('angular-spread','入射与出射角展宽'),rejected=kit.layer('rejected','未选中光');
 const crystals=[],supports=[];
 for(let i=0;i<2;i++){const g=new kit.THREE.Group();g.name=`mono-crystal-${i+1}`;kit.equipment.add(g);
  kit.box(0,i===0?-.15:.15,0,1.5,.3,1.35,C.blue,g);for(const y of [-.08,0,.08])kit.line([[-.75,y,0],[.75,y,0]],0xb4cfdf,g,.6);
  crystals.push(g);supports.push(kit.cylinder(0,-1.05,-.5,.32,1.2,C.steel));
 }
 kit.box(0,-1.8,-.5,12,.18,2.8,C.pale);kit.box(.65,0,0,.16,.65,.8,C.steel);kit.label('未选中光 → 吸收体',[.6,-.7,0],rejected);
 const input=kit.line([[-6,0,0],[-3.5,0,0]],C.photon,traces,.65),path=named(kit.line([[0,0,0],[1,0,0]],C.electron,traces),'monochromator-selected-path');
 const rejectLine=kit.line([[-3.5,0,0],[.55,0,0]],C.steel,rejected,.65);
 const photons=named(kit.particles(7,.08,C.electron),'monochromator-selected-photons'),white=named(kit.particles(8,.075,C.photon,rejected),'monochromator-white-photons');
 const fanLines=Array.from({length:6},()=>kit.line([[0,0,0],[1,0,0]],C.electron,fan,.35));
 // Enlarging deviations on the crystal path would move reflection points off
 // the finite crystal. Keep that path physical and enlarge a separate inset.
 const insetLines=Array.from({length:7},()=>kit.line([[0,0,0],[1,0,0]],C.electron,fan,.75));
 const insetBoard=kit.box(3.9,-.5,1.6,3.8,2.8,.08,C.pale);kit.label('入射角示意 ×6000',[3.9,1.05,1.7],fan);
 const firstLabel=kit.label('第一晶体 · 布拉格选能',[-3.5,.8,0],kit.equipment),secondLabel=kit.label('第二晶体 · 平移保持出射',[1,2.2,0],kit.equipment);
 const readout=kit.label('',[0,0,0],kit.root,{placement:'readout'});let last=null;
 const displayedRay=(r,alpha)=>{const ray=monochromatorRay(r,alpha),second=ray.second;
  return[[-6,-2.5*Math.tan(alpha)],r.geometry.first,second,[6,second[1]+(6-second[0])*Math.tan(alpha)]];
 };
 return{camera:{position:[2.5,7,18],target:[0,.2,0]},caption:'两片平行 Si(111) 晶体将选中光两次衍射，出射中心保持平行、固定高度。主光路使用真实交点；独立小窗把入射角放大 6000 倍。金色为宽谱光、青色为选中能带；A/B 按对比颜色显示，均非真实 X 射线颜色。',update(r,time,options={}){
  const g=r.geometry;
  if(last!==r){crystals.forEach((crystal,i)=>{const p=i?g.second:g.first;crystal.position.set(p[0],p[1],0);crystal.rotation.z=r.theta;supports[i].position.x=p[0];supports[i].scale.y=i?2:1;supports[i].position.y=i?-.4:-1.05;});
   setLine(kit,path,[g.first,g.second,[6,1.4]].map(p=>[...p,0]));secondLabel.position.set(g.second[0],2.25,0);firstLabel.position.set(-3.5,.8,0);last=r;
  }
  input.visible=path.visible=rejectLine.visible=options.trails!==false;
  const state=monochromatorState(r,time),sigma=r.params.divergence*1e-6/2.354820045,points=[];
  for(let i=0;i<7;i++){const alpha=(i-3)*.5*sigma,ray=displayedRay(r,alpha),a=ray[state.segment],b=ray[state.segment+1];points.push([a[0]+state.u*(b[0]-a[0]),a[1]+state.u*(b[1]-a[1]),0]);}
  kit.setParticles(photons,points);
  // The reference pulse's rejected part continues straight to a real beam stop.
  const rejectX=-6+state.distance,whitePoints=[];
  for(let i=0;i<8;i++){const x=rejectX-i*.06;if(x>=-6&&x<=.55)whitePoints.push([x,.07*Math.sin(i*2.4),.07*Math.cos(i*2.4)]);}
  kit.setParticles(white,whitePoints);
  fanLines.forEach((line,i)=>{const alpha=(i<3?-1:1)*sigma*(.5+i%3*.5),ray=displayedRay(r,alpha);setLine(kit,line,ray.map(p=>[...p,0]));line.visible=options.trails!==false&&r.params.divergence>0;});
  insetLines.forEach((line,i)=>{const angle=(i-3)*.5*sigma*6000;setLine(kit,line,[[2.4,-.5,1.7],[5.4,-.5+3*Math.tan(angle),1.7]]);});
  insetBoard.visible=options.layers?.['angular-spread']??true;
  readout.text=`θB = ${r.params.angle.toFixed(1)}° · E₀ = ${r.energyKeV.toFixed(3)} keV · 能带 FWHM = ${r.widthEV.toFixed(2)} eV`;
 }};
}
export function buildRadiationPrinciple(id,kit){if(id==='bending-radiation')return bending(kit);if(id==='monochromator')return monochromator(kit);if(id==='slit-diffraction')return buildSlitDiffraction(kit);if(id==='radiation-excitation')return buildRadiationExcitation(kit);return null;}
