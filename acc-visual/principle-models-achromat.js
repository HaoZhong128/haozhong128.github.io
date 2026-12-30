import {achromatAt,achromatState} from './principle-achromat.js';
import {dispersionState} from './principle-dispersion.js';
import {updatePrincipleTrail} from './principle-trail-cache.js';
const teal=0x008e96,blue=0x1763d5,gold=0xb87816,gray=0x8da8bf,copper=0xb57d58,SCALE=600;
function apparatus(kit,id){
 const isDisp=id==='dispersion',X=s=>isDisp?-5+10*s/12:-4+2*s,mid=isDisp?6:2,end=isDisp?12:4;
 kit.box(0,-2,0,13,.15,6.2,0xdce6ef);kit.line([[-6.2,0,0],[6.2,0,0]],gray,kit.equipment,.4);
 for(const [s,name] of [[0,'B1'],[end,'B2']]){const x=X(s);kit.box(x,-.48,0,.35,.18,4.8,copper);kit.box(x,.48,-1.6,.35,.18,1.6,copper);kit.box(x,0,-2.35,.45,1.1,.2,gray);kit.label(name,[x,.95,-1],kit.equipment);}
 const quad=new kit.THREE.Group();quad.position.x=X(mid);quad.name='achromat-quad';kit.equipment.add(quad);
 for(const [y,z] of [[1.4,1.4],[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4]]){kit.box(0,y,z,.45,.5,.5,y*z>0?gold:blue,quad);kit.box(0,y*1.15,z*1.15,.3,.55,.55,copper,quad);}
 kit.label('Q',[X(mid),2.15,0]);kit.label('参考轨道已展开',[.3,-2.4,0]);
 return {X,mid,end,quad};
}
function build(kit,id){
 const disp=id==='dispersion',{X,quad}=apparatus(kit,id),state=disp?dispersionState:achromatState;
 const colors=[blue,teal,gold],beam=kit.particles(disp?96:3,disp?.055:.11,0xffffff);beam.name=id+'-cohort';beam.material.userData.comparisonBeam=true;
 const trails=kit.layer('trails','动量分组轨迹'),lines=colors.map(color=>{const l=kit.line([[0,0,0],[0,0,0]],color,trails);l.userData.trail=true;l.material.userData.comparisonBeam=true;return l;});
 const scan=kit.box(-5,0,0,.02,.4,5.4,teal,kit.layer('diagnostic','当前诊断切面'),{transparent:true,opacity:.09});
 const legend=kit.label('蓝：低动量 · 金：高动量',[.3,2.65,0]);
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'}),world=(s,x,i=0)=>[X(s),disp?.035*Math.sin(i*2.4):.06*(i-1),SCALE*x];
 return {camera:{position:[7,11,18],target:[.3,0,0]},caption:disp?'两台薄弯铁和中央薄四极铁产生闭合色散隆起；同一个确定性束团经过移动诊断面。散点的均值和 rms 与读数一致。参考轨道展开，横向位移 ×600；元件宽度为示意。':'B1 产生动量分离，Q 使轨迹回拢，B2 消除剩余角度差。三个粒子从同一位置出发；纵向按 s 展开，横向位移 ×600，竖向微小错开只为分清颜色。元件宽度为薄透镜示意。',update(r,time,o={}){
  const q=state(r,time);scan.position.x=X(q.s);kit.setParticles(beam,q.particles.map((p,i)=>world(q.s,p.x,i)));
  beam.material.color.setHex(0xffffff);q.particles.forEach((p,i)=>{const c=disp?p.delta-r.delta:p.delta,tolerance=disp?.3*r.spread:1e-12;beam.setColorAt(i,new kit.THREE.Color(colors[c<-tolerance?0:c>tolerance?2:1]));});beam.instanceColor.needsUpdate=true;
  lines.forEach((l,i)=>updatePrincipleTrail(kit,l,r,()=>r.path.map(p=>world(p.s,p.d*(disp?r.delta+(i-1)*r.spread:(i-1)*r.delta),disp?0:i)),o));
  legend.visible=!o.mode||o.mode==='current';quad.children.forEach((p,i)=>{p.material.opacity=disp||r.params.strength>0?1:.3;p.material.transparent=p.material.opacity<1;});
  info.text=disp?`s = ${q.s.toFixed(3)} m · D = ${q.d.toFixed(3)} m\n⟨x⟩ = ${(q.x*1000).toFixed(3)} mm · σₓ = ${(q.sigma*1000).toFixed(3)} mm`:`s = ${q.s.toFixed(3)} m · D = ${q.d.toFixed(3)} m · D′ = ${q.dp.toFixed(3)}\nΔx(±δ) = ${(2*Math.abs(q.d)*r.delta*1000).toFixed(3)} mm · Δx′(±δ) = ${(2*Math.abs(q.dp)*r.delta*1000).toFixed(3)} mrad`;
 }};
}
export const buildAchromat=kit=>build(kit,'achromat');
export const buildDispersionOptics=kit=>build(kit,'dispersion');
