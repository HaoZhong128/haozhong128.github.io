import {collisionEnergy,MATCH_EV,ringRamp,gunEnergy,coolerState,detectorResponse} from './cryring-physics.js';
import * as L from './cryring-layout.js';
const line=(points,color='#a4b6c5',width=1)=>`<polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}"/>`,txt=(x,y,t)=>`<text x="${x}" y="${y}">${t}</text>`,dot=(x,y,c='#bf8050',r=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const green='#008b83',blue='#297abb',orange='#c77332',red='#c94853',muted='#94aabc',faint='#d8e2ea';
const hline=(x,y,X,Y,c=faint,n=1.4)=>line([[x,y],[X,Y]],c,n);
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const fixed=(x,n=1)=>Number(x).toFixed(n);
export function cryringPlot(stage,s,language='en'){
 const w=(en,zh)=>language==='zh'?zh:en,f=s.progress;
 const note=w('Fixed axes · explanatory model','固定坐标 · 原理示意');
 const chart=(title,description,svg,n=note)=>({title,description,svg,note:n});
 const X=u=>56+582*u,Y=u=>200-160*u;
 const axes=(left,right,name,units,max='1',min='0')=>line([[56,40],[56,200],[638,200]])+txt(56,25,units)+txt(56,222,left)+txt(612,222,right)+txt(268,232,name)+txt(12,44,max)+txt(min==='0'?26:1,201,min);
 const curve=(fn,c=green,n=161)=>line(series(n,u=>[X(u),Y(fn(u))]),c,2.1);
 const mark=(x,y,c=orange)=>dot(X(x),Y(y),c,5);
 const cursor=u=>hline(X(u),40,X(u),200,muted);
  if(stage==='source'){
  let svg=txt(45,27,w('Fluorine · bound electrons','氟原子的束缚电子'));
  for(let i=0;i<=6;i++){
   const x=67+91*i,c=i===s.charge?orange:i<s.charge?green:muted;
   svg+=dot(x,112,c,5)+txt(x-16,184,i?'F '+i+'+':'F')+txt(x-10,211,(9-i)+' e⁻');
   for(let j=0;j<9-i;j++){
    const r=j<2?17:33,t=j<2?j*Math.PI:j*2*Math.PI/7;
    svg+=dot(x+r*Math.cos(t),112+r*Math.sin(t),c,3.1);
   }
  }
  svg+=dot(67+91*s.charge,57,orange,5.5);
  return chart(w('Six ionizations','六次电离'),w('Each lost electron raises the charge by one. F⁶⁺ keeps three electrons.','每少一个电子，电荷态就升一级。F⁶⁺ 还剩三个电子。'),svg);
 }
 if(stage==='extraction'){
  const d=L.ANALYZER.tangent(0),n=L.ANALYZER.tangent(1),o=L.ANALYZER.point(0);
  const xy=p=>[99+156*L.dot(L.sub(p,o),d),35+63*L.dot(L.sub(p,o),n)];
  let svg=txt(44,22,w('Common voltage · equal mass','相同引出电压和离子质量'));
  for(const p of L.SPECTROMETER){
   const c=p.q===6?orange:muted;
   svg+=line(series(65,u=>xy(p.point(u))),c,2.3)+dot(...xy(p.point(s.selection)),c,4.4);
   svg+=txt(xy(p.stop)[0]-13,p.q===6?232:215,'F'+p.q+'+');
  }
  svg+=txt(526,86,'F⁵⁺  ×1.095')+txt(526,116,'F⁶⁺  ×1.000')+txt(526,146,'F⁷⁺  ×0.926');
  return chart(w('Three bend radii','三种偏转半径'),w('The 90° reference orbit passes through the exit slit.','沿 90° 参考轨道的离子穿过出口狭缝。'),svg,w('Relative radii · ideal sector','理想扇形场中的相对半径'));
 }
 if(stage==='rfq'){
  const svg=axes('−1','+1',w('RF phase · relative','相对射频相位'),w('Energy offset · relative','相对能量偏差'),'+0.1','−0.1')+hline(56,120,638,120)+hline(347,40,347,200)+s.rfq.particles.map(p=>dot(347+274*p.phase,120-p.energyOffset*850,p.phase<0?blue:orange,3)).join('');
  return chart(w('RFQ phase compression','RFQ 相位压缩'),w('The distribution narrows before most of the acceleration.','集中加速之前，束流的相位分布先收窄。'),svg);
 }
 if(stage==='injection'){
  let svg=axes(0,4,w('Turn','注入圈数'),w('Relative orbit bump','相对凸轨幅度'))+curve(u=>1-u,green);
  const age=(s.injectedTurns||0)/4;
  for(let i=0;i<=4;i++)svg+=hline(X(.25*i),40,X(.25*i),200);
  svg+=mark(age,1-age)+cursor(age);
  return chart(w('Make room for later turns','为后续注入让出空间'),w('The closed orbit returns towards the reference orbit while the incoming line stays fixed.','入射束线位置保持不变，闭轨向参考轨道逐渐回撤。'),svg);
 }
 if(['capture','coast'].includes(stage)){
  const width=s.phaseWidth;
  let svg=axes(0,1,w('Azimuth / turn','环上位置 / 圈'),w('Relative density','相对密度'));
  for(const o of s.bucketCenters){
   const d=x=>x-o-Math.round(x-o),h=x=>Math.exp(-.5*(d(x)/(.142*width))**2);
   svg+=curve(h,stage==='capture'?orange:green,480)+mark(o-Math.floor(o),1);
  }
  return chart(w('Two moving populations','两组周回粒子'),stage==='capture'?w('The RF gathers particles into opposite buckets.','射频将离子俘获在相隔半圈的两个桶中。'):w('The groups spread around the ring after switch-off.','关闭射频后，两组离子逐渐铺满全环。'),svg,w('Normalized envelopes','归一化分布示意'));
 }
 if(stage==='ramp'){
  const B=x=>ringRamp(x).rigidityTm/1.2,F=x=>ringRamp(x).rfHz/1e6;
  const svg=axes(.3,4,w('Ion energy / MeV per u','离子能量 / MeV 每 u'),w('Field / T  ·  RF / MHz','磁场 / T  ·  射频 / MHz'),'1.1');
  const x=(s.acceleration.energyMeVu-.3)/3.7,map=t=>.5-Math.sin(Math.asin(1-2*t)/3);
  return chart(w('Fixed radius','固定偏转半径'),w('Green follows the rise in dipole field. Blue tracks the RF frequency.','绿色为偏转场，蓝色为射频频率。'),svg+curve(u=>B(map(u))/1.1,green)+curve(u=>F(map(u))/1.1,blue)+cursor(x)+mark(x,B(f)/1.1,green)+mark(x,F(f)/1.1,blue));
 }
 if(stage==='gun'){
  const fn=x=>gunEnergy(x)/2200,u=f*f*(3-2*f);
  return chart(w('Two acceleration gaps','两次加速'),w('The long anode holds the first energy near 500 eV. The second gap completes the velocity match.','管状阳极内约为 500 eV，第二次加速后达到匹配速度。'),axes(0,1,w('Relative position','相对位置'),'E / eV',2200)+curve(fn)+mark(u,fn(u))+txt(310,150,'500 eV')+txt(540,29,'2.19 keV'));
 }
 if(stage==='expansion'){
  const x=u=>coolerState(u).diameterMM/40,y=u=>coolerState(u).transverseMilliEV/100;
  const svg=axes(0,1,w('Expansion stage','磁展开进程'),w('Scaled width and temperature','相对束径和横向热能'))+curve(x,green)+curve(y,blue)+cursor(f)+mark(f,x(f),green)+mark(f,y(f),blue)+txt(483,96,'Ø / 40 mm')+txt(398,176,'kT⊥ / 100 meV');
  return chart(w('Adiabatic expansion','绝热展开'),w('Green grows with the diameter. Blue falls with the transverse thermal energy.','绿色随束径增大，蓝色随横向热能降低。'),svg);
 }
 if(stage==='merge'){
  let svg=txt(42,26,w('Side view · single electron pass','侧视图 · 电子单次通过'));
  const proj=p=>[348+91*p[0],176-66*p[1]];
  svg+=hline(48,176,648,176,orange,4)+line(series(125,u=>proj(L.ELECTRON.point(u))),blue,2.6);
  const x=proj(s.tags[0])[0];
  svg+=dot(x,183,orange,5)+dot(x,170,blue,5)+txt(260,210,'1.1 m')+txt(73,104,'50°')+txt(560,104,'50°');
  return chart(w('Velocity matching','速度匹配'),w('The markers travel together. Only electrons bend out into the collector.','两个标记同速前进，只有电子弯出进入收集器。'),svg);
 }
 if(stage==='cooling'){
  const svg=axes('−0.4','0.4',w('Velocity deviation','速度偏差'),w('Transverse offset','横向偏移'),'+0.25','−0.25')+hline(347,40,347,200)+hline(56,120,638,120)+s.cooling.particles.map(p=>dot(347+p.dv*700,120-p.y*330)).join('');
  return chart(w('Velocity distribution','速度分布'),w('The mean forward speed remains constant. Random motion falls.','平均前进速度相同，无序运动减小。'),svg);
 }
 if(stage==='detune'){
  const E=u=>collisionEnergy(MATCH_EV+40*u-20)/.05;
  const svg=axes('−20','20',w('Electron energy offset / eV','电子能量偏移 / eV'),'Ecm / meV',50)+curve(E,blue)+hline(56,Y(.2),638,Y(.2),muted)+txt(70,Y(.2)-8,'10 meV')+mark(.5+s.detuning.deltaEV/40,s.detuning.collisionEV/.05)+txt(344,219,0);
  return chart(w('Collision energy','碰撞能量'),w('Both signs of detuning give nonnegative energy in the center of mass.','电子加速或减速均可产生非负的质心碰撞能量。'),svg);
 }
 if(stage==='recombination'){
  const r=s.reaction;
  let svg='';
  for(const [i,name]of ['1s','2s','2p','6p'].entries()){
   const y=[198,148,104,44][i];
   svg+=txt(110,y+4,name)+hline(151,y,485,y,muted,2);
  }
  svg+=dot(244,198,blue,5)+dot(267,198,blue,5)+dot(260,r.coreExcited?104:148,orange,5);
  if(r.captured)svg+=dot(343,44,blue,5);
  if(r.stabilized)svg+=line(series(70,u=>[295+289*u,111+6*Math.sin(12*Math.PI*u)]),'#dbaa23',2.6)+txt(571,91,'hν');
  return chart(w('Double excitation','双激发'),w('Capture fills 6p while 2s rises to 2p. The 2p electron returns as a photon leaves.','俘获电子进入 6p，同时 2s 电子跃迁到 2p。发光后，2p 电子回落。'),svg,w('Levels schematic · 10 meV','约 10 meV 共振，能级间距示意'));
 }
 if(stage==='separation'){
  const paths=[L.productOrbit(6),L.productOrbit(5)],o=paths[0].point(0);
  const xy=p=>[64+(p[0]-o[0])*97,59-(p[2]-o[2])*205];
  const u=f*f*(3-2*f);
  let svg=txt(48,25,w('Parent and daughter at fixed momentum','相同动量下的母离子和子离子'));
  for(const [j,p]of paths.entries()){
   const c=j?green:orange;
   svg+=line(series(82,v=>xy(p.point(v))),c,2.2)+dot(...xy(p.point(Math.min(1,u*paths[1].length/p.length))),c,5);
  }
  return chart(w('Two rigidities','两种磁刚度'),w('Green F⁵⁺ reaches the crystal. Orange F⁶⁺ stays on the design orbit.','绿色 F⁵⁺ 抵达晶体，橙色 F⁶⁺ 保持在参考轨道上。'),svg,w('Transverse separation enlarged','横向分离放大'));
 }
 if(stage==='scintillation'||stage==='photomultiplier'){
  const u=s.detector.time;
  let svg=txt(47,27,w('Impact, light, multiplication, anode','撞击、导光、倍增、阳极脉冲'));
  for(const v of [.18,.44,.82,.86])svg+=hline(X(v),48,X(v),196);
  svg+=hline(56,196,638,196)+hline(X(.18),177,X(.44),177,'#d6a72f',5);
  for(let j=0;j<8;j++){
   const a=.44+.38*j/8,y=174-16*j;
   svg+=hline(X(a),y,X(a+.0475),y,blue,2)+txt(X(a),y-8,2**j);
  }
  svg+=curve(t=>detectorResponse(t).pulseAmplitude*.84,green,250)+cursor(u)+txt(67,217,'YAP:Ce')+txt(275,217,'PMT')+txt(546,217,w('Pulse','脉冲'));
  return chart(w('One detector event','一次探测事件'),w('Follow the vertical marker. The particle stops before light enters the PMT.','沿竖线跟随一次事件。离子先停止，随后闪烁光进入倍增管。'),svg,w('Relative time · illustrative gain','相对时间和倍增级数示意'));
 }
 if(stage==='records'){
  const x=t=>X(t/35),q=s.scan;
  let svg='';
  for(const [a,b,color]of [[0,15,green],[15,15.9,muted],[15.9,25,orange],[25,25.9,muted],[25.9,35,blue]])svg+=hline(x(a),54,x(b),54,color,10);
  svg+=hline(x(q.windowMs),35,x(q.windowMs),74,'#253d58',2);
  svg+=txt(92,30,w('Cooling','冷却'))+txt(367,30,w('Ref.','参考'))+txt(540,30,w('Probe','探测'));
  svg+=txt(49,87,0)+txt(x(15)-9,87,15)+txt(x(25)-9,87,25)+txt(x(35)-15,87,'35 ms');
  svg+=txt(42,118,w('Window','时间窗'))+txt(181,118,'Ecm / meV')+txt(330,118,w('Counts','计数'))+txt(449,118,w('Live / s','有效时间 / s'))+txt(577,118,w('Rate / s⁻¹','速率 / s⁻¹'));
  q.records.slice(-4).forEach((r,j)=>{
   const y=142+j*25;
   svg+=txt(42,y,r.kind==='probe'?w('Probe','探测'):w('Ref.','参考'))+txt(183,y,fixed(r.energyEV*1000))+txt(330,y,r.counts)+txt(456,y,r.duration.toFixed(4))+txt(585,y,fixed(r.counts/r.duration));
  });
  return chart(w('Acquisition windows','采集时间窗'),w('Gray bands mark the two 0.9 ms settling intervals. Only completed windows enter the table.','灰带表示两次 0.9 ms 稳定区。只记录完成的采集窗口。'),svg,w('Synthetic sum · 32 repeats','合成计数 · 32 次累加'));
 }
 if(stage==='spectrum'){
  let svg=axes(0,40,'Ecm / meV','α / (10⁻⁹ cm³ s⁻¹)',5);
  const y=b=>Y(b.alpha/5e-9);
  for(const b of s.scan.bins){
   const x=X(b.energyEV/.04),e=160*b.uncertainty/5e-9;
   svg+=hline(x,y(b)-e,x,y(b)+e,green)+dot(x,y(b),green,3.6)+dot(x,Y(b.nominalAlpha/5e-9),muted,3.4);
  }
  const b=s.result;
  svg+=cursor(s.bin/20)+dot(X(s.bin/20),y(b),orange,5)+dot(422,44,green,4)+txt(434,49,'0.6 m')+dot(516,44,muted,4)+txt(528,49,'0.9 m');
  return chart(w('Length dependence','作用长度的影响'),w('Identical records give a 50% larger coefficient for 0.6 m. The shorter length estimates the region near 10 meV.','同一批记录按 0.6 m 计算会高出 50%。较短长度是 10 meV 附近的估计。'),svg,w('Synthetic · counting errors only','合成示例，仅计入计数误差'));
 }
 return null;
}
