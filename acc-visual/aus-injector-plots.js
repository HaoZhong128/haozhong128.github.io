// The world and the plots share a frame, including the bunch clock.
// All axes stay fixed when a marker, voltage or envelope changes.
import {geometry as G,widthAt,energyAt,beamSize,matchSize,ray,angle} from './aus-injector.js';
import {injectorReading} from './aus-injector-text.js';
import {clamp} from './aus-time.js';
const ink='#204860',muted='#516d82',grid='#d7e5ef',blue='#116bc4',teal='#00847e',violet='#794dc0',amber='#c26011',pale='#8faabd';
const q=n=>+n.toFixed(2),each=(a,f)=>a.map(f).join('');
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const text=(x,y,s,c=muted,align='start',size=14,bold=false)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-size:'+size+'px;font-weight:'+(bold?630:440)+'">'+s+'</text>';
const curve=(ps,c=grid,w=1.1,d='none')=>ps.length<2?'':'<polyline points="'+ps.map(p=>p.map(q).join(',')).join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+d+'" fill="none"/>';
const dot=(x,y,c=blue,r=4)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width=".8"/>';
const box=(x,y,w,h,c,r=2)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
function axes(xs,ys,hor,vert){
 const x=v=>56+387*(v-xs[0])/(xs.at(-1)-xs[0]),y=v=>187-149*(v-ys[0])/(ys.at(-1)-ys[0]);
 const base=text(55,20,vert,ink,'start',14,true)+text(250,235,hor,ink,'middle')+
  each(xs,h=>curve([[x(h),38],[x(h),187]])+text(x(h),209,h,muted,'middle'))+
  each(ys,v=>curve([[56,y(v)],[443,y(v)]])+text(46,y(v)+4,v,muted,'end'));
 return {x,y,base};
}
const guide=(pts,c=pale)=>curve(pts,c,1.8,'4 4');
export function injectorPlot(stage,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,rows=injectorReading(stage,s,l);
 if(!rows)return null;
 const f=s.f;
 const panel=(title,description,note,base,plot,stats=rows)=>{
  const info=box(483,9,213,224,'#eaf2f7',11)+each(stats,([name,value,c],i)=>{
   const y=34+72*i;
   return (i?curve([[500,y-18],[678,y-18]],'#ccdee9'):'')+text(500,y,name,muted,'start',13)+text(500,y+27,value,c||[blue,teal,ink][i],'start',18,true);
  });
  return {title,description,note,svg:'<g class="aus-axes">'+base+'</g>'+plot+'<g class="aus-readout">'+info+'</g>'};
 };
 const lineAt=(x,c=pale)=>curve([[x,38],[x,187]],c,1.6);
 const run=(x,y,a,b,fn,c,w=2.5)=>curve(sample(105,t=>{const u=a+(b-a)*t;return [x(u),y(fn(u))];}),c,w);
 if(stage==='gun'){
  const {x,y,base}=axes([0,10,20,30,40,45],[0,30,60,90],l('From cathode / cm','距阴极 / cm'),l('Kinetic energy / keV','电子动能 / keV'));
  const graph=box(x(4)-2,38,4,149,s.gate>.5?'#54c6bd':'#e3a161')+box(x(24)-2,38,4,149,'#a7bfcf')+
   run(x,y,0,44.5,u=>energyAt(u/100)*1000,pale)+run(x,y,0,s.s*100,u=>energyAt(u/100)*1000,blue,3.3)+
   text(x(4)+6,58,l('Grid','栅极'),ink)+text(x(24)+8,69,l('Anode','阳极'),ink)+dot(x(100*s.s),y(s.energy*1000),blue,5.4);
  return panel(l('Across the gun gap','电子穿过枪内电势差'),l('The grid gates emission. The potential difference between cathode and anode sets the exit energy.','栅极决定何时放行，阴极与阳极的电势差决定出口动能。'),l('Illustrative field profile · 90 kV gun','场分布示意 · 90 kV 电子枪'),base,graph);
 }
 if(stage==='subharmonic'){
  const {x,y,base}=axes([-90,-45,0,45,90],[-1,-.5,0,.5,1],l('Arrival phase / °','到达相位 / °'),l('Energy change · relative','能量变化 · 相对值'));
  const wave=v=>Math.sin(Math.PI*v/180);
  let graph=run(x,y,-90,90,wave,violet)+curve([[56,y(0)],[443,y(0)]],ink,1.2);
  for(const k of [-1,1]){
   const color=k<0?blue:teal,v=k*54;
   graph+=guide([[x(v),y(0)],[x(v),y(wave(v))]],color)+dot(x(v),y(wave(v)*s.chirp),color,6)+
    text(x(v),k<0?96:144,k<0?l('Early','先到'):l('Late','晚到'),color,'middle',14,true);
  }
  return panel(l('Opposite sides of a zero crossing','过零点两侧的电子'),l('The dots show the changes accumulated in the gap. In the drift the energy stays fixed while the packet gets shorter.','圆点显示在间隙中积累的能量变化。进入漂移段后，电子能量保持不变，束长继续缩短。'),l('Illustrative phases and bunch length','到达相位和束长取示例值'),base,graph);
 }
 if(stage==='bunchers'){
  const {x,y,base}=axes([1.2,1.6,2,2.4,2.8],[0,15,30,45],l('From cathode / m','距阴极 / m'),l('Length / initial length (%)','束长占初始束长的比例 / %'));
  let graph='';
  for(const v of G.sections.slice(0,2)){
   const a=x(v.a),b=x(v.b);
   graph+=box(a,38,b-a,149,'#cde9ee')+text(b+5,57,v.cells+l(' cells',' 单元'),ink);
  }
  const value=u=>100*widthAt(u)/.086;
  graph+=run(x,y,1.17,2.81,value,pale)+run(x,y,1.17,s.s,value,blue,3)+dot(x(s.s),y(value(s.s)),blue,5.5);
  return panel(l('Longitudinal compression','纵向压缩'),l('The shaded intervals show the two wave structures. The beam also shortens in the drift after the first four cells.','底色标明两段行波结构。离开前四单元后，电子在漂移中继续靠拢。'),l('Relative length is schematic','相对束长为示意值'),base,graph);
 }
 if(stage==='linac'){
  const {x,y,base}=axes([0,3,6,9,12],[-1,-.5,0,.5,1],l('Cell spacing from window start','距窗口起点的单元数'),l('Accelerating field · relative','加速场 · 相对值'));
  const i=(s.s-2.81)*30,start=clamp(Math.floor(i/3)*3-3,0,144),p=i-start,field=k=>Math.cos((k-p)*2*Math.PI/3);
  const graph=each(sample(12,t=>t*12),v=>curve([[x(v),y(0)],[x(v),y(field(v))]],'#c2b5df',5))+run(x,y,0,12,field,violet)+
   lineAt(x(p),blue)+dot(x(p),y(1),blue,6.3)+dot(x(p),y(0),blue,3.8);
  return panel(l('One wavelength spans three cells','三个单元对应一个波长'),l('The window advances along the structure. The blue marker stays near the accelerating crest of the travelling wave.','窗口沿加速管移动，蓝点随行波的加速波峰一起前进。'),l('Ideal crest phase · illustrative section energy','理想峰值相位 · 段内能量为示意值'),base,graph);
 }
 if(stage==='triplet'||stage==='ltb'){
  const initial=stage==='triplet',a=initial?8.01:-9.4,b=initial?9.38:-2.05,g=initial?s.s:s.u;
  const {x,y,base}=axes(initial?[8,8.35,8.7,9.05,9.4]:[-9.5,-8,-6.5,-5,-3.5,-2],[0,.5,1],initial?l('From cathode / m','距阴极 / m'):l('Projection on injection axis / m','沿注入直段的投影 / m'),l('Transverse envelope · relative','横向包络 · 相对值'));
  const size=initial?beamSize:matchSize,marker=clamp(g,a,b),qs=initial?G.triplet:G.match.filter(z=>z>=a&&z<=b);
  const graph=each(qs,z=>box(x(z)-7,38,14,149,'#d9e5f0'))+
   each([blue,teal],(c,i)=>run(x,y,a,b,u=>size(u)[i]/.019,c)+dot(x(marker),y(size(marker)[i]/.019),c,5))+
   text(78,173,l('Horizontal','水平'),blue,'start',14,true)+text(226,173,l('Vertical','垂直'),teal,'start',14,true);
  return panel(initial?l('A focus in each plane','两个方向交替聚焦'):l('Transport and matching','输运与匹配'),initial?l('The marker holds at the triplet exit while the bunch accelerates again.','束团进入第二段加速后，标记停在三联组出口。'):l('Grey bars show the remaining quadrupoles on the way to the septum.','灰条标出抵达切割磁铁前还要经过的四极磁铁。'),l('Illustrative envelopes on fixed axes','固定坐标下的包络示意'),base,graph);
 }
 if(stage==='analyser'){
  const {x,y,base}=axes([-14,-13,-12,-11,-10,-9],[-4,-2,0,2,4],l('Projection on injection axis / m','沿注入直段的投影 / m'),l('Dispersive offset / mm','色散引起的偏移 / mm'));
  let graph=box(x(G.slit-.045),y(-G.gap),6,y(-4)-y(-G.gap),ink)+box(x(G.slit+.045),y(4),6,y(G.gap)-y(4),ink);
  for(const [i,r]of s.rays.entries()){
   const c=i===0||i===4?amber:i===1?teal:i===3?violet:blue;
   const end=ray(-9.4,r.delta).u;
   graph+='<g opacity=".24">'+run(x,y,G.exit,end,u=>ray(u,r.delta).x,c,1.8)+'</g>'+
    run(x,y,G.exit,r.u,u=>ray(u,r.delta).x,c,2.5)+dot(x(r.u),y(r.x),c,r.blocked?6:4.5);
  }
  return panel(l('Five momentum samples','五个不同动量的样本'),l('Offsets of ±1.4% reach the two jaws. The reference sample and the ±0.7% pair pass.','动量偏差为 ±1.4% 的两个样本撞上刀口，参考样本及 ±0.7% 的两个样本通过。'),l('Example cut · transverse offsets enlarged in 3D','狭缝开度为示例 · 三维模型放大横向偏移'),base,graph);
 }
 if(stage==='capture'){
  const {x,y,base}=axes([-2,-1,0,1,2],[0,40,80,120,160],l('Along injection straight / m','沿注入直段的位置 / m'),l('Angle to orbit / mrad','与环轨道夹角 / mrad'));
  const graph=box(x(-1.56),38,x(-.54)-x(-1.56),149,'#d3e7f3')+box(x(.44),38,x(1.44)-x(.44),149,s.pulse>.01?'#fae2c6':'#e5eef5')+
   text(x(-1.05),169,l('Septum','切割'),ink,'middle')+text(x(.94),62,l('Kicker','快踢'),ink,'middle')+
   run(x,y,-2,1.8,angle,pale)+run(x,y,-2.05,s.u,angle,blue,3)+dot(x(s.u),y(s.angle),blue,5.4);
  return panel(l('Two bends remove the crossing angle','分两次消除入射夹角'),l('The line falls to 18 mrad after the thin septum, then to zero inside the pulsed kicker.','薄切割磁铁出口还剩 18 mrad，束流通过脉冲快踢时夹角降至零。'),l('Design angles · orbit separation enlarged in 3D','设计偏转角 · 三维模型放大轨道间距'),base,graph);
 }
}
