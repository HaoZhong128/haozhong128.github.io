import {DETECTOR} from './ithemba-spectrometer.js';
import {firstPassages,cyclotronState} from './ithemba-physics.js';
const n=(v,d=2)=>Number.isFinite(v)?v.toFixed(d):'—';
const text=(x,y,s,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
function graph(domain,xlabel,ylabel,xticks,yticks){
 const x=v=>55+(v-domain.x[0])/(domain.x[1]-domain.x[0])*610,y=v=>185-(v-domain.y[0])/(domain.y[1]-domain.y[0])*145;
 let svg=`<path d="M55 30V185H675" class="ithemba-axis"/>`;
 for(const v of xticks)svg+=`<path d="M${x(v)} 40V185" class="ithemba-guide"/>`+text(x(v),207,v);
 for(const v of yticks)svg+=`<path d="M55 ${y(v)}H665" class="ithemba-guide"/>`+text(45,y(v)+5,v,'end');
 svg+=text(360,235,xlabel)+text(55,20,ylabel,'start');return {x,y,svg};
}
const line=(points,color='#398c9b')=>`<polyline points="${points.map(p=>p.map(v=>n(v,2)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5"/>`;
const dot=(x,y,color='#c96f55')=>`<circle cx="${x}" cy="${y}" r="4.2" fill="${color}"/>`;
export function ithembaPlot(stage,state,language='en'){
 const w=(en,zh)=>language==='zh'?zh:en,synthetic=w('Synthetic signals · fixed axes','合成信号 · 固定坐标');let domain,g,title,description,note=synthetic;
 if(stage==='source-extraction'){
  const q=state.twist,phi=q.rotationDeg*Math.PI/180,r=78*q.fraction,dx=r*Math.cos(phi),dy=r*Math.sin(phi);
  domain={x:[-1,1],y:[-1,1]};
  const grid='<circle cx="350" cy="117" r="78" fill="none" stroke="#ced6de" stroke-dasharray="5 4"/>';
  g={svg:grid+line([[237,117],[463,117]],'#d4dce4')+line([[350,22],[350,213]],'#d4dce4')};
  g.svg+=line([[350-dx,117+dy],[350+dx,117-dy]],'#99a5b5')+dot(350-dx,117+dy,'#9359b2')+dot(350+dx,117-dy,'#057a86');
  g.svg+=dot(115,117,'#9359b2')+text(150,123,'−Δp')+dot(533,117,'#057a86')+text(569,123,'+Δp')+text(350,236,w('Local transverse plane','局部横截面'));
  title=w('The dispersion plane','色散方向');description=w('Teal and purple mark opposite momentum offsets in the same bunch.','青色和紫色代表同一束团内动量偏高及偏低的质子。');note=w('Separation enlarged · 90° rotation','分离尺度放大 · 转动 90°');
 }else if(stage==='ssc-gaps'){
  const q=state.acceleration;
  domain={x:[0,1],y:[8,8.8]};g=graph(domain,w('First revolution · T in MeV','首圈进度 · 动能单位 MeV'),'',[0,.25,.5,.75,1],[8,8.4,8.8]);
  for(const [i,p] of firstPassages.entries()){
   g.svg+='<path d="M'+g.x(p)+' 39V185" stroke="#c7ab81" stroke-dasharray="5 4"/>'+text(g.x(p),24,'G'+(i+1));
  }
  const points=Array.from({length:Math.ceil(480*q.turns)+1},(_,i)=>{const t=Math.min(q.turns,i/480);return [g.x(t),g.y(cyclotronState('ssc',t).energyMeV)];});
  g.svg+=line(points)+dot(g.x(q.turns),g.y(q.energyMeV));
  title=w('Four crossings · first revolution','首圈四次过隙');description=q.inGap?w('G'+(q.gapIndex+1)+' · accelerating field','G'+(q.gapIndex+1)+' · 间隙电场正在加速'):w('Between gaps · constant energy','间隙之间 · 动能保持不变');note=w('Example gain 0.20 MeV per gap · crossings slowed','示意增益 0.20 MeV / 隙 · 过隙动作已放慢');
 }else if(stage==='drift'||stage==='avalanche'){
  const a=state.focusResponse,h=state.focusWire,d=a.arrivalNs*DETECTOR.driftMmPerNs,ns=a.elapsedNs;
  domain={x:[0,180],y:[0,8]};g=graph(domain,w('Gas clock / ns','气体电离后时间 / ns'),w('Distance to anode / mm','距阳极丝 / mm'),[0,60,120,180],[0,4,8]);
  const end=g.x(ns),remain=d*(1-a.progress);
  g.svg+=line([[g.x(0),g.y(d)],[g.x(Math.min(ns,a.arrivalNs)),g.y(remain)],[end,g.y(remain)]])+dot(end,g.y(remain));
  if(a.progress===1)g.svg+=text(665,68,w('At the wire','已达阳极丝'),'end');
  title='X1 · '+w('wire ','丝号 ')+h.wire;
  description=a.recordReady?w('Common stop · '+h.tdc+' counts × 100 ps','公共停止 · '+h.tdc+' 个计数 × 100 ps'):a.progress<1?w('Drifting · no pulse yet','漂移中 · 尚无脉冲'):w('Near-wire multiplication','阳极丝附近倍增');
  note=w('Synthetic clock · depth enlarged','合成时序 · 漂移距离已放大');
 }else if(stage==='buncher'){
  domain={x:[-1.2,1.2],y:[-15,15]};g=graph(domain,w('Position relative to bunch centre · schematic','相对束团中心的位置 · 示意'), 'ΔE / keV',[-1,0,1],[-12,0,12]);
  for(const p of state.buncher.particles)g.svg+=dot(g.x(p.offset),g.y(p.deltaEnergyKeV));
  title=w('Longitudinal bunching','纵向聚束');description=w('Energy changes in the gaps; position compresses downstream.','间隙内改变能量，后续漂移使位置压缩。');note=w('Illustrative ±12 keV modulation · axes do not rescale','±12 keV 调制为示意 · 坐标不自动缩放');
 }else if(['spc2-acceleration','ssc-acceleration'].includes(stage)){
  const q=state.acceleration,limit=q.machine==='spc2'?8:200;domain={x:[0,12],y:[0,limit]};g=graph(domain,w('Visible turns · grouped','可见周回 · 合并展示'),'T / MeV',[0,3,6,9,12],[0,limit/2,limit]);
  const points=Array.from({length:Math.ceil(q.turns*90)+1},(_,i)=>{const t=Math.min(q.turns,i/90);return [g.x(t),g.y(cyclotronState(q.machine,t).energyMeV)];});g.svg+=line(points)+dot(g.x(q.turns),g.y(q.energyMeV));
  title=w('Energy gained at RF gaps','RF 间隙处的能量增益');description=w('Magnetic bending preserves kinetic energy between crossings.','两次穿越间隙之间，磁弯转不改变动能。');note=w('Visible revolutions group many real turns','一个可见周回概括多次真实周回');
 }else if(stage==='records'){
  const m=state.measurement,rows=m.event.wires.filter(h=>h.plane==='X1').slice(0,6);domain=null;g={svg:text(35,23,w('Plane / wire','平面 / 丝号'),'start')+text(255,23,'TDC / 100 ps','start')+text(470,23,w('Wire position / mm','丝位置 / mm'),'start')};
  rows.forEach((r,i)=>{const y=54+i*28;g.svg+=text(35,y,`${r.plane} / ${r.wire}`,'start')+text(255,y,r.tdc,'start')+text(470,y,n(r.wireMm,1),'start');});
  title=w('Digitized event','数字化事件');description=w(`${m.event.wires.length} wire records · two-paddle coincidence`,`${m.event.wires.length} 条丝记录 · 双闪烁体符合`);
 }else if(stage==='track'){
  const plane=state.measurement.track.planes[0];domain={x:[-20,50],y:[0,8]};g=graph(domain,w('X1 wire coordinate / mm','X1 丝坐标 / mm'),w('Drift distance / mm','漂移距离 / mm'),[-20,0,20,40],[0,4,8]);
  for(const h of plane.hits)g.svg+=dot(g.x(h.wireMm),g.y(h.distanceMm));
  if(plane.ready){const a=plane.interceptMm-8*plane.slope,b=plane.interceptMm+8*plane.slope;g.svg+=line([[g.x(a),g.y(8)],[g.x(plane.interceptMm),g.y(0)],[g.x(b),g.y(8)]]);}
  title=w('Fit the drift pattern','拟合漂移分布');description=w('X1 timing distances locate the V minimum; X/U at two stations determine the track.','X1 时间换算距离定位 V 形谷底；两站 X/U 共同确定轨迹。');
 }else if(stage==='calibration'){
  const m=state.measurement;domain={x:[-220,220],y:[590,650]};g=graph(domain,w('Measured focal position / mm','测得焦平面位置 / mm'),'p / MeV/c',[-200,0,200],[590,620,650]);
  for(const r of m.references)g.svg+=dot(g.x(r.xMm),g.y(r.momentumMeVc));
  if(m.calibration.ready){
   const c=m.calibration;g.svg+=line([-220,220].map(v=>[g.x(v),g.y(c.intercept+c.slope*v)]));
   if(m.reconstruction.ready){const x=g.x(m.track.xMm),y=g.y(m.reconstruction.momentumMeVc);g.svg+=line([[x,185],[x,y],[55,y]],'#aeb2c3')+dot(x,y,'#7856be');}
  }
  title=w('Reference calibration','参考标定');description=w(`${m.references.length} / 4 reference events measured`,`${m.references.length} / 4 个参考事件已测得`);note=w('Synthetic known references · first-order fit','合成已知参考 · 一阶拟合');
 }else if(stage==='spectrum'){
  const m=state.measurement;domain={x:[8,24],y:[0,50]};g=graph(domain,w('Excitation energy / MeV','激发能 / MeV'),w('Accepted events','有效事件'),[8,12,16,20,24],[0,25,50]);
  for(const bin of m.histogram)g.svg+=`<rect x="${g.x(bin.low)+.5}" y="${g.y(bin.count)}" width="${610/80-1}" height="${185-g.y(bin.count)}" rx="1" fill="#398c9b"/>`;
  if(m.reconstruction.ready&&m.events.some(e=>e.id===m.event.id)){const x=g.x(m.reconstruction.excitationMeV);g.svg+='<path d="M'+x+' 44V185" stroke="#7651bc" stroke-dasharray="5 3" stroke-width="3"/>'+text(x,35,n(m.reconstruction.excitationMeV,3)+' MeV');}
  title=w('Reconstructed spectrum','重建能谱');description=w(`${m.accepted} accepted / ${m.events.length} recorded events`,`${m.accepted} 个有效事件 / ${m.events.length} 个记录事件`);note=w('Synthetic peaks · 0° target-angle assumption','合成峰 · 靶处散射角假定为 0°');
 }else return null;
 return {title,description,note,svg:g.svg,domain};
}
