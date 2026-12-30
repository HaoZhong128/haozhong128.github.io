// Ring geometry is illustrative; the maps use dimensionless normalized x,p.
import {tuneObservation,chromaticObservation} from './principle-observation.js';
import {updatePrincipleTrail} from './principle-trail-cache.js';
const TAU=2*Math.PI,CYAN=0x008e96,GOLD=0xb87816,RED=0xc45159,TEAL=0x8da8bf,COPPER=0xb57d58;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const turnAt=t=>clamp(Number.isFinite(t)?t:0,0,24)/24*256;
const points=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const pos=(u,x=0,y=0)=>{const a=TAU*u-Math.PI/2,r=3.8+.55*clamp(x,-4,4);return [r*Math.cos(a),.2+.55*clamp(y,-3,3),r*Math.sin(a)];};
function layer(kit,id,label,parent=kit.beam){if(kit.layer)return kit.layer(id,label,parent);const group=new kit.THREE.Group();group.name=id;parent.add(group);return group;}
function line(kit,parent,color=CYAN,opacity=.7){const l=kit.line([[0,0,0],[0,0,0]],color,parent,opacity);l.userData.trail=true;return l;}
function poles(kit,u,count=4){const group=new kit.THREE.Group(),p=pos(u);group.position.fromArray(p);group.rotation.y=-TAU*u;kit.equipment.add(group);for(let j=0;j<count;j++){const a=TAU*j/count+(count===4?Math.PI/4:0),y=.57*Math.cos(a),z=.57*Math.sin(a);kit.box(0,y,z,.45,.24,.24,j%2?COPPER:GOLD,group);kit.box(0,y*1.35,z*1.35,.28,.32,.32,TEAL,group);}return group;}
function apparatus(kit,id){
 kit.box(0,-1.18,0,10,.18,10,0xdce6ef);
 kit.pipe(points(101,u=>{const p=pos(u);p[1]=-.05;return p;}),.08,TEAL);
 for(let i=0;i<12;i++){const u=(i+.5)/12,p=pos(u),g=poles(kit,u);g.scale.setScalar(.75);kit.box(p[0],-.7,p[2],.28,.8,.28,TEAL);}
 const station=pos(0);kit.cylinder(station[0],station[1],station[2],.37,.14,COPPER,kit.equipment,'z',{transparent:true,opacity:.5});
 kit.label('BPM · 逐圈采样',[station[0],1.5,station[2]],kit.equipment);
 const sextupole=id==='tune'?null:poles(kit,.25,6);
 if(sextupole)kit.label('六极磁铁',[3.8,1.8,0],kit.equipment);
 return {sextupole};
}
function buildTune(kit){
 apparatus(kit,'tune');const trails=layer(kit,'trajectories','横向振荡轨迹'),particles=layer(kit,'particles','电子'),path=line(kit,trails),beam=kit.particles(1,.14,CYAN,particles),info=kit.label('',[0,1,0],particles,{placement:'readout'});beam.name='tune-electrons';
 const sampled=layer(kit,'bpm-sample','最近 BPM 采样'),mark=new kit.THREE.Mesh(new kit.THREE.SphereGeometry(.115,12,10),new kit.THREE.MeshBasicMaterial({color:GOLD}));sampled.add(mark);
 const orbit=(r,n,u)=>pos(u,r.params.amplitude*Math.cos(TAU*r.params.qx*(n+u)),r.params.amplitude*Math.cos(TAU*r.params.qy*(n+u)));
 return {camera:{position:[9,10,14],target:[0,0,0]},caption:'青色探针连续绕行；金点是固定 BPM 最近一次采到的位置，曲线与相空间保留同一次采样。32 圈对应 24 s 演示时间，横向归一化位移 ×0.55；环为等相移示意。',update(r,time,options={}){
  const s=tuneObservation(r,time);updatePrincipleTrail(kit,path,r,()=>points(193,u=>orbit(r,s.n,u)),options,s.n);
  kit.setParticles(beam,[pos(s.u,s.x,s.y)]);mark.position.fromArray(pos(0,s.sample.x,s.sample.y));
  info.text='BPM n = '+s.n+' · X = '+s.sample.x.toFixed(3)+' · P = '+s.sample.p.toFixed(3)+'\nQₓ = '+r.params.qx.toFixed(3)+' · Qᵧ = '+r.params.qy.toFixed(3);
 }};
}
function buildChromaticity(kit){
 const {sextupole}=apparatus(kit,'chromaticity'),trails=layer(kit,'momentum-trajectories','动量分组轨迹'),particles=layer(kit,'particles','动量分组电子'),colors=[0x1763d5,CYAN,GOLD],paths=colors.map(color=>line(kit,trails,color)),beam=kit.particles(17,.095,0xffffff,particles),info=kit.label('',[0,1,0],particles,{placement:'readout'});beam.name='chromaticity-electrons';beam.material.userData.comparisonBeam=true;
 for(const path of paths)path.material.userData.comparisonBeam=true;
 const phaseLayer=layer(kit,'phase-vectors','BPM 归一化相位图'),vectors=Array.from({length:17},(_,i)=>{const l=kit.line([[0,.8,.05],[0,.8,.05]],colors[i<8?0:i===8?1:2],phaseLayer,.55);l.material.userData.comparisonBeam=true;return l;});
 kit.box(0,.8,-.08,3.25,3.25,.04,0xffffff,phaseLayer,{transparent:true,opacity:.9});
 kit.line(points(65,t=>[1.28*Math.cos(t*TAU),.8+1.28*Math.sin(t*TAU),0]),TEAL,phaseLayer,.5);
 kit.line([[-1.4,.8,0],[1.4,.8,0]],TEAL,phaseLayer,.5);kit.line([[0,-.6,0],[0,2.2,0]],TEAL,phaseLayer,.5);
 const average=kit.arrow([0,.8,.1],[1,0,0],1.28,0xc45159,phaseLayer);average.line.material.userData.comparisonBeam=true;average.cone.material.userData.comparisonBeam=true;kit.label('相位图 · 非空间轨迹',[0,2.65,0],phaseLayer);kit.label('矢量平均',[0,-1.15,0],phaseLayer);
 const momentumLegend=kit.label('蓝 δ<0 · 青 δ=0 · 金 δ>0',[0,-1.85,2.8],particles);
 const orbit=(g,n,u)=>{const a=TAU*u-Math.PI/2,x=.8*Math.cos(TAU*g.q*(n+u)),rad=3.8+.55*x+70*g.offset;return [rad*Math.cos(a),.2,rad*Math.sin(a)];};
 let phaseResult,phaseTurn;
 return {camera:{position:[6,9,16],target:[0,.3,0]},caption:'同一组 17 个动量粒子连续绕行，蓝/青/金表示低/零/高动量偏差。中央是最近 BPM 采样的归一化相位图，红箭头为矢量平均，缩短代表退相干而非粒子振幅衰减；A/B 的粒子与箭头改用青/紫。归一化位移 ×0.55，色散位移 ×70。',update(r,time,options={}){
  const s=chromaticObservation(r,time);
  momentumLegend.visible=!options.mode||options.mode==='current';
  for(let i=0;i<3;i++)updatePrincipleTrail(kit,paths[i],r,()=>points(161,u=>orbit(r.groups[i*8],s.n,u)),options,s.n);
  kit.setParticles(beam,s.groups.map(g=>{const a=TAU*s.u-Math.PI/2,rad=3.8+.55*g.x+70*g.offset;return[rad*Math.cos(a),.2,rad*Math.sin(a)];}));
  beam.material.color.setHex(0xffffff);for(let i=0;i<17;i++)beam.setColorAt(i,new kit.THREE.Color(colors[i<8?0:i===8?1:2]));beam.instanceColor.needsUpdate=true;
  if(phaseResult!==r||phaseTurn!==s.n){vectors.forEach((l,i)=>{const g=s.sampleGroups[i];l.geometry.setFromPoints([new kit.THREE.Vector3(0,.8,.05),new kit.THREE.Vector3(g.x*1.6,.8+g.p*1.6,.05)]);l.geometry.computeBoundingSphere();});phaseResult=r;phaseTurn=s.n;}
  average.visible=s.coherence>1e-8;average.setDirection(new kit.THREE.Vector3(s.meanX,s.meanP,0).normalize());average.setLength(Math.max(.0001,1.28*s.coherence),Math.min(.25,.4*s.coherence),Math.min(.14,.2*s.coherence));
  sextupole.scale.x=.6+r.params.strength/50;info.text='BPM n = '+s.n+' · ξ = '+r.chromaticity.toFixed(2)+' · ΔQ = '+r.tuneSpread.toFixed(3)+'\n|⟨X+iP⟩| / 0.8 = '+(100*s.coherence).toFixed(1)+'%';
 }};
}
function buildAperture(kit){const {sextupole}=apparatus(kit,'dynamic-aperture'),trails=layer(kit,'trajectories','探针轨迹'),particles=layer(kit,'particles','探针电子'),losses=layer(kit,'losses','数值发散标记'),path=line(kit,trails),beam=kit.particles(1,.13,CYAN,particles),loss=kit.particles(1,.17,RED,losses),info=kit.label('',[0,1,0],particles,{placement:'readout'}),warning=kit.label('达到数值发散阈值',[0,1.5,-3.8],losses);
 function orbit(r,n,u){const p=r.history[Math.min(n,r.history.length-1)],kick=p.p-r.params.strength*p.x*p.x,mu=TAU*r.params.qx*u;return pos(u,Math.cos(mu)*p.x+Math.sin(mu)*kick);}
 return {camera:{position:[9,10,14],target:[0,0,0]},caption:'单薄六极铁后接线性环；探针与逐圈曲线使用同一映射。横向 ×0.55，超幅截至 ±4；红点表示数值发散，非实际机械孔径。',update(r,time,options={}){const turn=turnAt(time),n=Math.floor(turn),u=turn-n,lost=r.lossTurn!==null&&turn>=r.lossTurn,displayTurn=Math.min(n,Math.max(0,r.history.length-2));updatePrincipleTrail(kit,path,r,()=>points(193,s=>orbit(r,displayTurn,s)),options,displayTurn);kit.setParticles(beam,lost?[]:[orbit(r,n,u)]);kit.setParticles(loss,lost?[pos(0,r.history.at(-1).x)]:[]);warning.visible=lost;warning.position.fromArray(lost?pos(0,r.history.at(-1).x):pos(0));warning.position.y=1.5;sextupole.scale.x=.6+r.params.strength*.5;info.text=`第 ${n} 圈 · λ ${r.params.strength.toFixed(2)} · ${lost?'探针发散':r.lossTurn===null?'256 圈内存活':'跟踪中'}`;}};
}
export function buildDynamicsPrinciple(id,kit){const builders={tune:buildTune,chromaticity:buildChromaticity,'dynamic-aperture':buildAperture};return Object.hasOwn(builders,id)?builders[id](kit):null;}
