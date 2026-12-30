// Independent teaching scenes. World coordinates and transverse magnification
// stay fixed as controls change; all animation is a pure function of time.
import {transverseState,particlesFor,applyMatrix} from './principle-transverse-state.js';
import {buildCoupling} from './principle-models-coupling.js';
import {updatePrincipleTrail} from './principle-trail-cache.js';
import {buildSpaceCharge} from './principle-models-space-charge.js';
import {buildSolenoid} from './principle-models-solenoid.js';
import {buildDipole as buildSectorDipole} from './principle-models-dipole.js';
import {buildAchromat,buildDispersionOptics} from './principle-models-achromat.js';
const CYAN=0x008e96,TEAL=0x8da8bf,COPPER=0xb57d58,GOLD=0xb87816;
const TAU=2*Math.PI;
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const clock=t=>limit(Number.isFinite(t)?t:0,0,24)/24;
const points=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const phase=(t,i,n)=>i===0?t:(t+i/n)%1;
const sample=(array,t)=>array[Math.round(limit(t,0,1)*(array.length-1))];
function trace(kit,color=CYAN,opacity=.7,parent=kit.layer('trails','轨迹')){const line=kit.line([[0,0,0],[0,0,0]],color,parent,opacity);line.userData.trail=true;return line;}
function segmentTrace(kit,color,parent){const line=new kit.THREE.LineSegments(new kit.THREE.BufferGeometry(),new kit.THREE.LineBasicMaterial({color,transparent:true,opacity:.7}));line.userData.trail=true;parent.add(line);return line;}
function clippedSegments(path,key,extent,map){
 const out=[];
 for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],delta=b[key]-a[key];let lo=0,hi=1;
  if(Math.abs(delta)<1e-30){if(Math.abs(a[key])>extent)continue;}else{const t1=(-extent-a[key])/delta,t2=(extent-a[key])/delta;lo=Math.max(0,Math.min(t1,t2));hi=Math.min(1,Math.max(t1,t2));if(lo>hi)continue;}
  for(const t of [lo,hi])out.push(map({s:a.s+t*(b.s-a.s),[key]:a[key]+t*delta}));
 }return out;
}
function base(kit,left=-5,right=5){
 kit.box((left+right)/2,-1.45,0,right-left+1,.18,3.5,0xdce6ef);
 for(const x of [left+1,right-1])kit.box(x,-1.05,0,.32,.7,1.8,TEAL);
 kit.line([[left,0,0],[right,0,0]],0x708299,kit.equipment,.35);
}
function ring(kit,x,y=0,z=0,r=.65,color=COPPER,parent=kit.equipment){
 const mesh=new kit.THREE.Mesh(new kit.THREE.TorusGeometry(r,.085,8,40),new kit.THREE.MeshStandardMaterial({color,metalness:.65,roughness:.3}));mesh.rotation.y=Math.PI/2;mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function quadPolarity(group,polarity){
 for(const pole of group.children.filter(o=>o.userData.poleSign))pole.material.color.setHex(polarity===0?TEAL:pole.userData.poleSign*polarity>0?GOLD:COPPER);
}
function quad(kit,x,length=.7,polarity=1){
 const group=new kit.THREE.Group();kit.equipment.add(group);group.position.x=x;
 // Normal quadrupole poles lie on the diagonals of the uncoupled beam planes.
 const a=.78/Math.sqrt(2);
 for(const [y,z] of [[a,a],[-a,-a],[a,-a],[-a,a]]){
  const pole=kit.box(0,y,z,length,.43,.43,TEAL,group);pole.userData.poleSign=Math.sign(y*z);
  kit.box(0,y*1.17,z*1.17,length*.7,.52,.52,COPPER,group);
 }
 quadPolarity(group,polarity);
 ring(kit,-length*.55,0,0,.58,0xa9bdcf,group);ring(kit,length*.55,0,0,.58,0xa9bdcf,group);
 return group;
}
function dipole(kit,x,length=1.3){
 const group=new kit.THREE.Group();kit.equipment.add(group);group.position.x=x;
 kit.box(0,-.82,0,length,.3,2.1,TEAL,group);kit.box(0,.82,0,length,.3,2.1,TEAL,group);
 kit.box(0,0,-.92,length,1.6,.28,TEAL,group);
 for(const y of [-.57,.57]){kit.box(0,y,0,length*.85,.15,1.4,COPPER,group);kit.box(0,y*1.4,-.65,length*.7,.3,.35,GOLD,group);}
 return group;
}
function diagnostic(kit,x){ring(kit,x,0,0,.68);kit.box(x,-.92,0,.2,.5,.35,TEAL);kit.box(x,.9,0,.18,.3,.35,COPPER);}
function envelope(kit,result,map,lines,options){
 for(let i=0;i<lines.length;i++){const angle=i*Math.PI/2;updatePrincipleTrail(kit,lines[i],result,()=>result.envelope.map(p=>map(p,angle)),options);}
}

function buildQuadrupole(kit){
 const xLayer=kit.layer('x-plane','x 平面轨迹'),yLayer=kit.layer('y-plane','y 平面轨迹'),forceLayer=kit.layer('force','横截面电子受力'),polesLayer=kit.layer('pole-labels','磁极 N / S');
 base(kit,-5,6);const magnet=quad(kit,-2,.95),xline=trace(kit,CYAN,.7,xLayer),yline=trace(kit,0x1763d5,.65,yLayer),xbeam=kit.particles(32,.075,CYAN,xLayer),ybeam=kit.particles(32,.075,0x1763d5,yLayer);
 const mirrored=[trace(kit,CYAN,.7,xLayer),trace(kit,0x1763d5,.65,yLayer)];
 const a=.78/Math.sqrt(2),poleLabels=[[a,a],[-a,-a],[a,-a],[-a,a]].map(([y,z])=>kit.label('',[-2,y*1.9,z*1.9],polesLayer));
 const forces=[[.38,0],[-.38,0],[0,.38],[0,-.38]].map(([y,z])=>kit.arrow([-2,y,z],[0,1,0],.6,CYAN,forceLayer));
 kit.label('横截面：Fₓ ∝ −Gx，Fᵧ ∝ +Gy',[-2,-1.9,.9],forceLayer);
 diagnostic(kit,-4.7);diagnostic(kit,5.5);
 const title=kit.label('x 聚焦 · y 散焦',[-2,1.9,0],kit.root,{placement:'readout'});kit.label('两平面偏移 ×110；超幅显示至边界',[3,-1.85,0]);
 const map=(r,p,plane)=>[-4+2*(p.s+1),plane===0?limit(p.x*110,-4.8,4.8):0,plane===1?limit(p.y*110,-4.8,4.8):0];
 return {camera:{position:[1,9,18],target:[1,0,0]},caption:'青色为 x 平面，蓝色为 y 平面；每个平面显示磁中心两侧对称入射的电子。翻转梯度，聚焦与散焦互换。偏移 ×110，超出显示范围部分裁切。',update(r,time,options={}){
  magnet.position.x=-2+r.params.length;magnet.scale.x=r.params.length/.5;
  quadPolarity(magnet,Math.sign(r.k));
  poleLabels.forEach((label,i)=>{label.position.x=magnet.position.x;label.text=r.k===0?'0':((i<2?1:-1)*r.k>0?'N':'S');});
  forces.forEach((arrow,i)=>{const sign=i%2===0?1:-1,isX=i<2,polarity=Math.sign(r.k)||1;arrow.position.x=magnet.position.x;arrow.visible=r.k!==0;arrow.setDirection(new kit.THREE.Vector3(0,isX?-polarity*sign:0,isX?0:polarity*sign));arrow.setLength(.35+Math.abs(r.params.gradient)*.012,.2,.13);});
  updatePrincipleTrail(kit,xline,r,()=>r.path.map(p=>map(r,p,0)),options);updatePrincipleTrail(kit,yline,r,()=>r.path.map(p=>map(r,p,1)),options);
  mirrored.forEach((line,plane)=>updatePrincipleTrail(kit,line,r,()=>r.path.map(p=>{const v=map(r,p,plane);v[plane+1]*=-1;return v;}),options));
  const t=clock(time);for(const [plane,beam] of [[0,xbeam],[1,ybeam]])kit.setParticles(beam,points(32,(_,i)=>{const v=map(r,sample(r.path,phase(t,Math.floor(i/2),16)),plane);v[plane+1]*=i%2?1:-1;return v;}));
  title.text=r.k>0?'x 聚焦 · y 散焦':r.k<0?'x 散焦 · y 聚焦':'零梯度：两平面漂移';
 }};
}

function buildFodo(kit){
 const xLayer=kit.layer('x-plane','x 平面轨迹'),yLayer=kit.layer('y-plane','y 平面轨迹');
 base(kit,-6,19);const magnets=Array.from({length:21},(_,i)=>quad(kit,0,.3,i%2?-1:1));const xbeam=kit.particles(32,.07,CYAN,xLayer),ybeam=kit.particles(32,.07,0x1763d5,yLayer),horizontal=segmentTrace(kit,CYAN,xLayer),vertical=segmentTrace(kit,0x1763d5,yLayer);
 const info=kit.label('F → D → F：交替梯度',[-2,2.2,0],kit.root,{placement:'readout'});kit.label('固定 ±4 mm 视野 · 非物理孔径',[4,-1.9,0]);
 const map=(p,plane)=>[-5+p.s*.6,plane===0?p.x*650:0,plane===1?p.y*650:0];
 return {camera:{position:[2,10,22],target:[2,0,0]},caption:'F / D 四极磁铁交替排列；固定横向倍率让稳定振荡和过强聚焦后的发散可直接比较。',update(r,time,options={}){
  magnets.forEach((m,i)=>{m.visible=i<=r.params.cells*2;m.position.x=-5+i*r.params.drift*.6;m.scale.y=m.scale.z=.7+.35/r.params.focalLength;});
  updatePrincipleTrail(kit,horizontal,r,()=>clippedSegments(r.path,'x',.004,p=>map(p,0)),options);updatePrincipleTrail(kit,vertical,r,()=>clippedSegments(r.path,'y',.004,p=>map(p,1)),options);
  const t=clock(time);for(const [plane,beam,key] of [[0,xbeam,'x'],[1,ybeam,'y']])kit.setParticles(beam,points(32,(_,i)=>sample(r.path,phase(t,i,32))).filter(p=>Math.abs(p[key])<=.004).map(p=>map(p,plane)));
  info.text=(r.stable?`FODO 稳定 · 单周期相移 ${(r.phase*180/Math.PI).toFixed(1)}°`:'聚焦过强：横向振幅增长')+` · max |x,y| = ${(r.maxAmplitude*1000).toPrecision(3)} mm`;
 }};
}

function buildTransport(kit,id){
 const matching=id==='matching',scale=matching?10000:5000;
 base(kit);diagnostic(kit,-5);diagnostic(kit,5);
 if(matching)for(let i=1;i<8;i++){ring(kit,-5+i*1.25,0,0,.82,TEAL);kit.box(-5+i*1.25,-.97,0,.22,.4,.5,COPPER);}
 const beam=kit.particles(96,.065),edges=[trace(kit,CYAN,.6,kit.layer('envelope','束流包络')),trace(kit,CYAN,.6,kit.layer('envelope','束流包络'))];beam.name=id+'-cohort';
 const rays=Array.from({length:5},()=>trace(kit,CYAN,.18)),reference=matching?trace(kit,GOLD,.6,kit.layer('reference','匹配参考')):null;
 const scan=kit.box(-5,0,0,.025,matching?5.4:8,1.2,0x008e96,kit.layer('diagnostic','诊断切面'),{transparent:true,opacity:.07});
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});kit.label('入口诊断',[-5,-1.9,0]);kit.label('出口诊断',[5,-1.9,0]);
 const worldS=s=>-5+s/(matching?4:1);
 return {camera:{position:[0,5,19],target:[0,0,0]},caption:matching?'同一批粒子穿过恒定聚焦通道；青色切面、相空间和包络光标同步。只展示 x 平面，横向 ×10000；金线为匹配的 1 rms 束斑。':'同一批粒子自由漂移：x′ 不变，x 随距离改变。青色切面和相空间同步；只展示 x 平面，横向 ×5000，包络为 ±1 rms。',update(r,time,options={}){
  const state=transverseState(r,id,time),input=particlesFor(r);
  edges.forEach((line,i)=>updatePrincipleTrail(kit,line,r,()=>r.envelope.map(p=>[worldS(p.s),(i?1:-1)*p.sigma*scale,0]),options));
  rays.forEach((line,i)=>updatePrincipleTrail(kit,line,r,()=>r.envelope.map(p=>[worldS(p.s),applyMatrix(p.matrix||[1,p.s,0,1],input[i*17])[0]*scale,0]),options));
  if(reference)updatePrincipleTrail(kit,reference,r,()=>[[-5,r.matchedSigma*scale,0],[5,r.matchedSigma*scale,0]],options);
  scan.position.x=worldS(state.s);kit.setParticles(beam,state.particles.map(p=>[worldS(state.s),p[0]*scale,0]));
  info.text='s = '+state.s.toFixed(2)+' m · σₓ = '+(state.sigma*1e6).toFixed(1)+' μm\nε = '+r.params.emittance.toFixed(2)+' nm·rad'+(matching?' · Bmag = '+r.mismatch.toFixed(2):' · α(s) = '+state.alpha.toFixed(2));
 }};
}
function buildEmittance(kit){return buildTransport(kit,'emittance');}
function buildMatching(kit){return buildTransport(kit,'matching');}

function buildOrbit(kit){
 const radius=4.5,pos=(s,offset=0)=>{const a=TAU*s/120-Math.PI/2;return [(radius+offset)*Math.cos(a),.2,(radius+offset)*Math.sin(a)];};
 kit.pipe(points(121,t=>{const p=pos(t*120);p[1]=-.14;return p;}),.12,TEAL);
 for(let i=0;i<16;i++){const p=pos((i+.5)*120/16);kit.cylinder(p[0],-.18,p[2],.2,.35,COPPER);}
 const correctors=[.22,.68].map(f=>{const p=pos(f*120),g=dipole(kit,p[0],.7);g.position.z=p[2];g.rotation.y=-TAU*f;g.scale.set(.65,.65,.65);return g;});
 const error=pos(0);kit.box(error[0],.05,error[2],.55,.75,.45,COPPER);kit.label('误差踢',[error[0],1.1,error[2]]);
 const before=trace(kit,GOLD,.38,kit.layer('reference','校正前轨道')),after=trace(kit),beam=kit.particles(80,.075),info=kit.label('16 BPM · 2 校正铁',[0,.3,0],kit.root,{placement:'readout'});
 correctors.forEach((g,i)=>kit.label(`C${i+1}`,[g.position.x,1.1,g.position.z]));
 return {camera:{position:[0,11,14],target:[0,0,0]},caption:'参考环、BPM、误差踢和两台校正铁；青色为校正后电子，金线为校正前轨道。横向位移 ×900。',update(r,time,options={}){
  updatePrincipleTrail(kit,before,r,()=>r.orbit.map(p=>pos(p.s,p.before*900)),options);updatePrincipleTrail(kit,after,r,()=>r.orbit.map(p=>pos(p.s,p.after*900)),options);
  const t=clock(time);kit.setParticles(beam,points(80,(_,i)=>{const p=sample(r.orbit,phase(t,i,80)),v=pos(p.s,p.after*900);v[1]+=.025*Math.sin(i*2.4);return v;}));
  info.text=`校正 ${(r.params.correction*100).toFixed(0)}% · rms ${(r.rmsBefore*1000).toFixed(3)} → ${(r.rmsAfter*1000).toFixed(3)} mm`;
 }};
}

export function buildTransversePrinciple(id,kit){
 const builders={magnet:buildSectorDipole,quadrupole:buildQuadrupole,fodo:buildFodo,emittance:buildEmittance,matching:buildMatching,dispersion:buildDispersionOptics,achromat:buildAchromat,orbit:buildOrbit,'space-charge':buildSpaceCharge,solenoid:buildSolenoid,coupling:buildCoupling};
 return Object.hasOwn(builders,id)?builders[id](kit):null;
}
