// The world and the plots share a frame, including the bunch clock.
// All axes stay fixed when a marker, voltage or envelope changes.
import {sections,slots,linacEnergy,linacAxis,injStations as Z,dog,PAR,BO,extractionPath,ramp,synchronization} from './aps-injector.js';
import {injectorReading} from './aps-injector-text.js';
import {clamp} from './aps-time.js';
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
  return {title,description,note,svg:'<g class="aps-axes">'+base+'</g>'+plot+'<g class="aps-readout">'+info+'</g>'};
 };
 if(stage==='gun'){
  const {x,y,base}=axes([-2,0,2,4,6,8,10,12],[0,.5,1],l('Time / ns','时间 / ns'),l('Selected current · relative','选通后的电流 · 相对值'));
  const bars=each(slots,({ns:t,pass})=>{
   const active=t<=s.ns;
   return box(x(t)-2.35,y(1),4.7,y(0)-y(1),active?(pass?blue:amber):'#e7eff6',1);
  });
  const marker=x(clamp(s.ns,-2,12));
  return panel(l('A train within one pulse','一个脉冲内的微束团列'),l('Only the blue part of the RF pulse passes the kicker. The orange packets hit the stop.','偏转器只放行蓝色时间窗内的电子，橙色微束团被挡住。'),l('Schematic gate and RF train','时间窗与脉冲列示意'),base,bars+curve([[marker,34],[marker,190]],violet,2.3)+curve([[x(0),49],[x(10),49]],teal,2.4));
 }
 if(stage==='alpha'){
  const {x,y,base}=axes([-40,-20,0,20,40],[-1,0,1],l('Time from centre / ps','相对束心时刻 / ps'),l('Momentum deviation · relative','相对动量偏差 · 示意'));
  let cloud='';
  for(let i=0;i<55;i++){
   const h=(i-27)/27;
   cloud+=dot(x(-h*s.widthPS*1.7+1.7*Math.cos(4.7*i)),y(.83*h+.09*Math.sin(5.2*i)),h>0?blue:teal,3.2);
  }
  return panel(l('The tail catches the head','束尾追上束头'),l('The time spread narrows while the momentum spread remains. Dashed lines show the incoming correlation.','到达时间差缩小，动量差仍然存在。虚线表示入射时的分布方向。'),l('Illustrative time spread and chirp','时间展宽与能量啁啾示例'),base,guide([[x(-30.6),y(.83)],[x(30.6),y(-.83)]])+cloud);
 }
 if(stage==='linac'||stage==='ltp'){
  const first=stage==='linac',start=first?Z.alphaX+.58:Z.chicaneEnd,end=first?Z.l2End:Z.ltpEnd;
  const {x,y,base}=axes(first?[0,5,10,15,20]:[0,10,20,30,40,45],first?[0,50,100,150]:[150,250,350,450],
   l('Distance along the axis / m','轴向距离 / m'),l('Energy / MeV','能量 / MeV'));
  const ps=[start,...sections.filter(r=>r.a>=start&&r.b<=end).flatMap(r=>[r.a,r.b]),end];
  const pt=t=>[x(t-start),y(linacEnergy(t))];
  const draw=each(sections.filter(r=>r.a>=start&&r.b<=end),r=>box(x(r.a-start),177,x(r.b-start)-x(r.a-start),8,r.name==='L4'?teal:violet));
  return panel(first?l('Four accelerating sections','四段行波加速'):l('From L4 to the branch','经过 L4、L5 到达分岔'),
   l('Coloured bars locate each structure. The dotted guide continues through the field-free gaps.','色条对应各加速结构的位置。虚线延伸至非加速段，能量保持不变。'),
   l('Example energy profile · 425 MeV exit','示例能量曲线 · 出口 425 MeV'),base,draw+guide(ps.map(pt))+curve([...ps.filter(v=>v<s.x),s.x].map(pt),blue,3.1)+dot(...pt(s.x),blue,5));
 }
 if(stage==='chicane'){
  const {x,y,base}=axes([0,2,4,6,8,10,11],[0,.5,1,1.5],l('Axial distance / m','轴向距离 / m'),l('Bend displacement · relative','水平偏移 · 相对值'));
  const trace=(tail,to)=>sample(70,t=>{const a=t*(to-Z.l2End);return [x(a),y(dog(Z.l2End+a)*(tail?1.35:1))];});
  const hit=-88.85;
  const path=trace(false,s.x),low=trace(true,Math.min(s.x,hit));
  return panel(l('Dispersion and a hard edge','色散与刮束器边缘'),l('An orange trajectory ends on the blade. The blue reference orbit exits with no net deflection.','橙色轨迹在刮束片处终止。蓝色参考轨迹经过四次偏转后恢复原来的方向。'),
   l('Horizontal separation enlarged','水平分离放大示意'),base,guide(trace(false,Z.chicaneEnd))+guide(trace(true,hit),amber)+box(x(hit-Z.l2End)-3.2,y(1.5),6.4,y(1.17)-y(1.5),ink)+curve(path,blue,3)+curve(low,amber,2.6)+dot(...path.at(-1))+(!s.tailGone?dot(...low.at(-1),amber):''));
 }
 if(stage==='parStack'){
  const {x,y,base}=axes([0,33.3,66.7,100,133.3],[0,1,2,3,4],l('Time after first injection / ms','首次注入后的时间 / ms'),l('Charge in one bucket / nC','同一桶内的电荷 / nC'));
  const stairs=[[x(0),y(0)]];
  for(let i=0;i<4;i++)stairs.push([x(100*i/3),y(.94*(i+1))],[x(i<3?100*(i+1)/3:133.3),y(.94*(i+1))]);
  const marker=[x(clamp(s.tMS,0,133.3)),y(s.charge)];
  const fill=each(s.clouds.filter(c=>c.age>=0),(c,j)=>box(x(100*j/3),y((j+1)*.94),Math.max(0,marker[0]-x(100*j/3)),y(0)-y(.94)-1,j===s.n-1?'#99d8d1':'#c5def3',1));
  return panel(l('One step per injection','每次注入增加一级'),l('Four 1 nC pulses, each contributing 0.94 nC in this example. The number of filled buckets stays at one.','例中每个 1 nC 脉冲保留 0.94 nC。电荷逐级增加，已占用的桶始终只有一个。'),l('Illustrative capture efficiency','捕获效率示例'),base,fill+guide(stairs)+curve([...stairs.slice(0,2*s.n),marker],blue,2.6)+dot(...marker,blue,5));
 }
 if(stage==='parRF'){
  const {x,y,base}=axes([-3,-2,-1,0,1,2,3],[0,.5,1,1.5],l('Arrival time / ns','到达时间 / ns'),l('Normalised density / ns⁻¹','归一化线密度 / ns⁻¹'));
  const gaussian=sigma=>sample(128,t=>{const ns=6*t-3;return [x(ns),y(Math.exp(-.5*(ns/sigma)**2)/(Math.sqrt(2*Math.PI)*sigma))];});
  return panel(l('Same area, higher peak','面积不变，峰值升高'),l('The dashed profile uses RF1 alone. Adding RF12 moves both edges inward while preserving the integrated charge.','虚线为仅开基波腔的分布。加入十二次谐波后两侧向内收缩，曲线积分保持不变。'),
   l('Zero-current reference widths · interpolated','零电流参考束长 · 中间值为插值'),base,guide(gaussian(1.1324))+curve(gaussian(s.sigmaPS*.001),violet,3));
 }
 if(stage==='ptb'){
  const {x,y,base}=axes([-40,-35,-30,-25,-20],[60,62,64,66,68,70],l('Plan x / m','俯视 x / m'),l('Plan z / m','俯视 z / m'));
  const point=p=>[x(p[0]),y(130-p[2])];
  const map=(p)=>[x(p[0]),y(p[2])];
  const zup=base.replace(/>6[02468]<|>70</g,t=>'>'+(130-Number(t.slice(1,-1)))+'<');
  const path=sample(85,t=>point(extractionPath(t*f)));
  return panel(l('A shared exit and entrance','共用的出入口'),l('The incoming line is dashed. The blue path leaves the same opening and turns toward the booster.','虚线为注入路径。蓝色轨迹从同一开口离开，再转向增强器。'),
   l('Registered plan · approximate positions','总图配准 · 位置为近似值'),zup,curve(sample(130,t=>point(PAR.at(t*PAR.C))),pale,1.8)+guide(sample(45,t=>point(linacAxis(-40+t*(Z.parX+40)))))+guide(sample(80,t=>point(extractionPath(t))),teal)+curve(path,blue,3)+dot(...map([s.point[0],0,130-s.point[2]]),blue,5));
 }
 if(stage==='boCapture'){
  const {x,y,base}=axes([0,4,8,12,16,17],[-1,-.5,0,.5,1],l('Path from kicker / m','距冲击磁铁 / m'),l('Orbit error · relative','残余轨道偏差 · 相对值'));
  const u=clamp((f-.4)/.6),path=t=>[x(17*t),y(Math.sin(4*Math.PI*t)*Math.exp(-3.6*t))];
  return panel(l('The first pass','注入后的首次通过'),l('A small mismatch leaves an oscillation. The decay is accelerated to make the damping visible over the first pass.','微小失配会留下振荡。这里加快了衰减过程，让首次通过时就能看见阻尼。'),
   l('Illustrative mismatch · damping compressed','失配示例 · 阻尼时间压缩'),base,guide(sample(110,path))+curve(sample(110,t=>path(t*u)),blue,2.6)+(f<.4?'':dot(...path(u),blue,5)));
 }
 if(stage==='boRamp'){
  const {x,y,base}=axes([0,50,100,150,190],[0,.25,.5,.75,1],l('Ramp / ms','爬升时间 / ms'),l('Fraction of final value','相对终值的比例'));
  const traces=each([blue,amber],(c,i)=>{
   const pt=t=>{const p=ramp(t);return [x(p.tMS),y(i?p.loss/3.443:p.field)];};
   return guide(sample(48,pt),c)+curve(sample(48,t=>pt(t*f)),c,2.8)+dot(...pt(f),c,4.8);
  });
  return panel(l('The fourth power of energy','能量的四次方'),l('The blue bend field rises nearly linearly. The orange radiated energy per turn climbs as E⁴ on the same orbit.','蓝色弯铁磁场近似线性上升。同一轨道上，橙色的每圈辐射损失按能量的四次方增长。'),l('Four cavities · 1 Hz cycle','四台射频腔 · 1 Hz 周期'),base,traces);
 }
 if(stage==='boSync'){
  const {x,y,base}=axes([0,10,20,30,40],[0,.25,.5,.75,1],l('Example time / ms','示例时间 / ms'),l('Fraction of maximum','相对最大值的比例'));
  const traces=each([blue,violet],(c,i)=>{
   const pt=t=>{const p=synchronization(t);return [x(p.tMS),y(i?p.offsetHz/21.12:p.errorNS/1.2)];};
   return guide(sample(48,pt),c)+curve(sample(48,t=>pt(t*f)),c,2.8)+dot(...pt(f),c,4.8);
  });
  return panel(l('A timing shift that lasts','保留下来的到达时间修正'),l('The purple frequency offset has a finite area. The accumulated advance cancels the blue arrival delay even after that offset vanishes.','紫色频率偏移的积分逐步累积为时间提前量。频率偏移回零时，蓝色的到达延迟也被抵消。'),l('Example bump · 1.2 ns over 40 ms','示例频率修正 · 40 ms 内提前 1.2 ns'),base,traces);
 }
}
