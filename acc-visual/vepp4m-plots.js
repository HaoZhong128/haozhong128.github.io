import {beamRamp,clamp,fraction,profile,rfDrive,separation,smooth,spreadW} from './vepp4m-physics.js';
import {DR,k500,injector,mainRing as ring,wrap,join} from './vepp4m-layout.js';
import {KEDR,KEDR_SOURCES} from './vepp4m-kedr.js';

const blue='#1768c9',orange='#d66712',teal='#007c83',rose='#be325e',violet='#7553be',ink='#204860',muted='#547187';
const q=n=>+n.toFixed(2),fmt=(a,d=1)=>Number.isFinite(a)?a.toFixed(d):'—';
const txt=(x,y,t,align='start',c=muted,h=14,b=false)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-size:'+h+'px;font-weight:'+(b?600:400)+'">'+t+'</text>';
const group=(id,body)=>'<g class="v4-'+id+'">'+body+'</g>';
const line=(points,c='#dce6ed',w=1,dash='none')=>points.length<2?'':'<polyline fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-dasharray="'+dash+'" points="'+points.map(p=>p.map(q).join(',')).join(' ')+'"/>';
const dot=(x,y,c,r=3.5,stroke='white')=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width=".8"/>';
const rect=(x,y,w,h,c,r=2)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
const bar=(cx,y,y0,w,c)=>rect(cx-w/2,Math.min(y,y0),w,Math.abs(y-y0),c,1.3);
const map=(a,fn)=>a.map(fn).join('');
const sample=(fn,N=96)=>Array.from({length:N+1},(_,i)=>fn(i/N));
const scale=(a,b,u,v)=>t=>u+(v-u)*(t-a)/(b-a);
const sum=(list,fn)=>list.reduce((v,p)=>v+fn(p),0);

// Keep axis units, extents and tick density independent of the current frame.
function axes(xt,yt,xName,yName,{left=55,right=449,top=34,bottom=192,labels=[],yLabels=[],step=14}={}){
 const x=scale(xt[0],xt.at(-1),left,right),y=scale(yt[0],yt.at(-1),bottom,top);
 const grid=txt(left,20,yName,'start',ink,14,true)+txt((left+right)/2,236,xName,'middle',ink)+
  map(xt,(v,i)=>line([[x(v),top],[x(v),bottom]],v===0?'#b6cad6':'#dce7ee')+
   (labels[i]===null?'':txt(x(v),214,labels[i]??v,'middle',muted,step)))+
  map(yt,(v,i)=>line([[left,y(v)],[right,y(v)]],v===0?'#b6cad6':'#dce7ee')+
   (yLabels[i]===null?'':txt(left-9,y(v)+4.5,yLabels[i]??v,'end',muted,step)));
 return {x,y,grid};
}
function panel(title,description,note,grid,content,rows){
 const info=rect(482,9,214,224,'#eaf2f7',10)+map(rows,([name,value,c],i)=>{
  const y=34+i*72;
  return (i?line([[500,y-18],[678,y-18]],'#ccdee9'):'')+txt(500,y,name,'start',muted,13)+txt(500,y+27,value,'start',c||ink,18,true);
 });
 return {title,description,note,svg:group('plot',group('axes',grid)+content+group('readout',info))};
}
const percentage=n=>fmt(100*n)+'%';
const transport=join([injector.electron.drOut,k500]);
const altitude=u=>transport.point(u)[1]-DR.center[1];
const rfProfile=sample(f=>{
 const s=-15+30*f;
 return [s,rfDrive({s,sign:s>=0?1:-1}).gain];
},480);
const mono=(w)=>w('Fixed axes · schematic','固定坐标 · 示意量');

export function v4Plot(stage,s,lang='en'){
 const w=(en,zh)=>lang==='zh'?zh:en,f=clamp(s.progress);
 const synthetic=w('Synthetic event · fixed axes','合成事例 · 固定坐标');
 if(stage==='damping'){
  const d=s.damping,t=[-1,-.5,0,.5,1];
  const {x,y,grid}=axes(t,t,w('Position · relative','横向位置 · 相对值'),w('Momentum · relative','横向动量 · 相对值'),{left:164,right:322});
  return panel(w('Damping in phase space','相空间阻尼'),
   w('The same particles rotate and move towards the centre while the ring restores their mean energy.','粒子绕中心旋转并逐渐聚拢，射频腔补回平均辐射损失。'),mono(w),grid,
   map(d.particles,([u,v])=>dot(x(u),y(v),teal,3.2)),
   [[w('Beam energy','束流能量'),fmt(s.energy,0)+' MeV'],[w('RMS width','均方根束宽'),fmt(d.rms,3),teal],[w('Sample particles','示意粒子数'),d.particles.length]]);
 }
 if(stage==='k500'){
  const {x,y,grid}=axes([0,32,64,96,128],[-6,-4,-2,0,2],w('From the damping ring / m','自阻尼环起的路径长度 / m'),w('Height above ring orbit / m','相对阻尼环的高度 / m'));
  const d=f<.17?injector.electron.drOut.length*f/.17:injector.electron.drOut.length+k500.length*.935*fraction(f,.17,1);
  const height=s.beams[0].p[1]-DR.center[1],curve=u=>[x(transport.length*u),y(altitude(u))];
  return panel(w('Below the collider','穿过主环下方'),
   w('The beam descends into the tunnel and climbs to VEPP-3. Crossings in plan are at different heights.','束流先下行进入隧道，再上行至 VEPP-3。俯视图中的交叉点有高度差。'),
   w('Ring exit and K-500 · schematic','阻尼环引出与 K-500 · 示意'),grid,
   line(sample(curve),'#91aebf',2,'4 4')+line(sample(u=>curve(u*d/transport.length)),teal,3)+dot(x(d),y(height),blue,5),
   [[w('Path length','路径长度'),fmt(d)+' m'],[w('Current height','当前相对高度'),fmt(height,2)+' m',teal],[w('VEPP-3 height','VEPP-3 相对高度'),fmt(altitude(1),3)+' m']]);
 }
 if(stage==='ramp'||stage==='v3-ramp'){
  const main=stage==='ramp',tag=main?'main':'v3';
  const {x,y,grid}=axes([0,25,50,75,100],main?[1800,2600,3400,4200,5000]:[400,800,1200,1600,2000],w('Ramp progress / %','升能进度 / %'),w('Beam energy / MeV','单束能量 / MeV'),{left:65});
  const curve=u=>[x(u*100),y(beamRamp(tag,u).mev)],r=s.ramp;
  return panel(main?w('VEPP-4M energy ramp','VEPP-4M 升能'):w('VEPP-3 energy ramp','VEPP-3 升能'),
   w('Magnetic rigidity rises with momentum. The guide field must follow it to keep the beam on its orbit.','动量增加时磁刚度随之增大，导引磁场也需同步增强以维持轨道。'),
   w('Illustrative ramp timing','升能时间示意'),grid,
   line(sample(curve),'#8eacbf',2,'4 4')+line(sample(u=>curve(u*f)),blue,3)+dot(x(f*100),y(r.mev),orange,5),
   [[w('Single beam','单束能量'),fmt(r.mev,main?3:1)+' MeV',blue],[w('Rigidity Bρ','磁刚度 Bρ'),fmt(r.brho,3)+' T·m'],[w('Ramp progress','升能进度'),percentage(f)]]);
 }
 if(stage==='separation'||stage==='merge'){
  const close=stage==='merge',C=ring.length;
  const {x,y,grid}=axes(close?[-4,-2,0,2,4]:[0,.25,.5,.75,1],[-1,-.5,0,.5,1],
   close?w('Distance from KEDR / m','相距 KEDR 中心 / m'):w('Position around ring / turn','环上位置 / 圈'),
   w('Vertical orbit · relative','竖直轨道 · 相对高度'),{left:64,right:442});
  const sign=[1,-1],colors=[blue,orange],closed=close?smooth(f/.58):0;
  let picture=map(sign,(b,i)=>line(sample(t=>{
   const u=close?8*t-4:t;
   return [x(u),y(separation(close?u+ring.half:u*C,b,closed)/.06)];
  },256),colors[i],2));
  picture+=map(s.beams,(b,i)=>dot(x(close?(i?b.s+ring.half:b.s-ring.half):wrap(b.s/C)),y(b.p[1]/.06),colors[i],i?4.5:6.5));
  const station=close||s.encounter==='ip'?'KEDR':w('Technical','技术区');
  return panel(close?w('Bringing the beams together','束流合并'):w('Passing above and below','竖直分离'),
   close?w('Only the KEDR bump closes. Both bunches now reach the same height at the collision point.','只消除 KEDR 处的轨道凸起，让两束粒子在对撞点达到相同高度。'):
    w('Four local orbit bumps keep the beams apart. With one bunch each they pass twice per turn.','四处局部凸起把轨道分开。每束各一个束团时，每圈有两次交会。'),
   w('Magnified offsets · e⁻ blue, e⁺ orange','偏移量放大 · 蓝色电子，橙色正电子'),grid,picture,
   [[w('Encounter region','交会区域'),station],[w('Electron height','电子相对高度'),fmt(s.beams[0].p[1]/.06,2),blue],[w('Positron height','正电子相对高度'),fmt(s.beams[1].p[1]/.06,2),orange]]);
 }
 if(stage==='rf'){
  const {x,y,grid}=axes([-15,-10,-5,0,5,10,15],[-1,-.5,0,.5,1],w('From technical centre / m','距技术区中心 / m'),w('Field and work · relative','电场与做功 · 相对值'));
  const b=s.beams[0],a=s.field;
  const wave=map([1,-1],sign=>line(rfProfile.map(([u,g])=>[x(u),y(sign*g)]),sign>0?teal:violet,2.1));
  return panel(w('Work in five RF gaps','五个射频间隙的做功'),
   w('Charge and direction both reverse. The same leftward field gives positive work to both beams.','电荷与运动方向同时反转，同一向左的电场对两束粒子都做正功。'),
   w('Sampled at passage · schematic','粒子通过时的场 · 示意'),grid,wave+
    line([[x(b.s),y(-1)],[x(b.s),y(1)]],muted,1,'4 3')+dot(x(b.s),y(a.voltage),violet,4)+dot(x(b.s),y(a.gain),teal,4),
   [[w('Particle','粒子'),b.species==='electron'?'e⁻ →':'← e⁺',b.s>0?blue:orange],[w('Field along x','沿 x 的电场'),fmt(a.voltage,2),violet],[w('Work · relative','做功 · 相对值'),fmt(a.gain,2),teal]]);
 }
 if(s.spin)return spinPlot(stage,s.spin,w);
 if(s.kedr)return detectorPlot(stage,s.kedr,f,w,synthetic);
 if(s.scan)return spectrum(stage,s.scan,w);
 return null;
}

function spinPlot(stage,a,w){
 if(stage==='polarization'){
  const {x,y,grid}=axes([0,425,850,1275,1700],[0,.2,.4,.6,.8],w('Time after ramp / s','升能后时间 / s'),w('Vertical polarization','竖直极化度'));
  return panel(w('Spin alignment','自旋极化积累'),
   w('Synchrotron radiation favours one spin direction. The net polarization grows gradually.','同步辐射使两种自旋翻转概率不同，束流逐渐积累净极化。'),
   w('Illustrative buildup','极化积累示意'),grid,
   line(a.history.map(h=>[x(h.timeS),y(h.polarization)]),teal,2.7)+dot(x(a.elapsedS),y(a.polarization),blue,5),
   [[w('Elapsed time','已经过时间'),fmt(a.elapsedS,0)+' s'],[w('Polarization','极化度'),percentage(a.polarization),teal],[w('Spin axis','自旋参考轴'),w('Vertical','竖直方向')]]);
 }
 if(stage==='gem'){
  const {x,y,grid}=axes([-10,-5,0,5,10],[-.5,-.25,0,.25,.5],w('Vertical position / mm','竖直位置 / mm'),w('L − R · percentage points','左旋 − 右旋 · 百分点'),{left:66});
  // Accumulate both helicities before dividing small integer samples. This
  // avoids spurious large asymmetries in the first few counts on frame seeks.
  const ready=Math.min(a.counts.left,a.counts.right)>=2000;
  const bars=ready?map(a.profile,h=>bar(x(h.yMM),y(100*h.difference),y(0),16,h.difference<0?orange:blue)):
   txt(x(0),y(.15),w('Accumulating both helicities','正在积累两种旋向的计数'),'middle',muted,14);
  return panel(w('Helicity asymmetry','圆偏振反转与不对称'),
   w('Normalize each helicity by its own total. Subtraction reveals an opposite imbalance above and below the centre.','分别用两种旋向的总计数归一化，再相减。中心上方和下方出现相反的差异。'),
   w('Synthetic counts · 1D projection','合成计数 · 一维投影'),grid,bars,
   [[w('Left helicity','左旋计数'),a.counts.left,blue],[w('Right helicity','右旋计数'),a.counts.right,orange],
    [w('Up/down asymmetry','上下不对称度'),!ready||a.asymmetry==null?'—':fmt(a.asymmetry*100,2)+'%',teal]]);
 }
 if(stage==='depolarize'){
  const {x,y,grid}=axes([216.5,216.9,217.3,217.7,218.1],[0,.2,.4,.6,.8],w('Decreasing drive frequency / kHz','退极器频率 / kHz · 从高向低'),w('Measured polarization','测得的极化度'),{right:440});
  const res=a.result;
  const samples=a.scan.map(b=>[x(b.frequencyHz/1000),y(b.polarization)]);
  let plot=line(samples,teal,2)+map(samples,v=>dot(...v,teal,3.8));
  const hz=res?.frequencyHz??a.frequencyHz;
  plot+=line([[x(hz/1000),y(0)],[x(hz/1000),y(.8)]],res?rose:muted,1.5,'5 3');
  return panel(w('Resonant depolarization','共振退极化测能'),
   w('Sweep from right to left. The sharp drop identifies the resonance. The approximate beam energy selects the spin-tune branch.','从右向左扫频，极化度突降处给出共振频率。根据已知的能量范围选取自旋工作点分支。'),
   w('Synthetic scan · νₛ = 11 − fᵈ / fᵣₑᵥ','合成扫描 · νₛ = 11 − fᵈ / fᵣₑᵥ'),grid,plot,
   [[res?w('Resonance','共振频率'):w('Drive frequency','驱动频率'),fmt(hz/1000,3)+' kHz',res?rose:ink],
    [w('Spin tune νₛ','自旋工作点 νₛ'),res?fmt(res.spinTune,6):'—',teal],
    [w('Beam energy','束流能量'),res?fmt(res.energyMeV,3)+' MeV':'—',blue]]);
 }
 return null;
}

function detectorPlot(stage,k,f,w,synthetic){
 const time=[w('Since collision','碰撞后时间'),fmt(k.timeNS,2)+' ns',blue];
 if(stage==='collision'){
  const {x,y,grid}=axes([0,.1,.2,.3,.4,.45],[0,30,60,90,120],w('Time since collision / ns','碰撞后时间 / ns'),w('Radius of an ionization hit / mm','电离击中半径 / mm'));
  return panel(w('First signals','最早的信号'),
   w('Six charged particles cross successive layers. Neither photon leaves a charged track.','六个带电粒子依次穿过各层。两个光子都不会留下带电径迹。'),
   synthetic,grid,map(k.trackerHits,h=>dot(x(h.t),y(1000*Math.hypot(...h.xy)),teal,3.9)),
   [time,[w('Vertex hits','顶点探测器击中'),k.trackerHits.length,teal],[w('Photons in flight','飞行中的光子'),k.photons.length,orange]]);
 }
 if(stage==='tracking'){
  const {x,y,grid}=axes([-.55,0,.55],[-.55,0,.55],'x / m','y / m',{left:163,right:321});
  return panel(w('Track samples','径迹采样'),
   w('View along the beam axis. Vertex hits in blue continue into teal drift chamber hits.','沿束轴观察，蓝色顶点探测器击中向外延伸，接上青色的漂移室击中。'),
   w('Synthetic hits · equal scales','合成击中 · 两轴等比例'),grid,
   map(k.trackerHits,h=>dot(x(h.xy[0]),y(h.xy[1]),h.system==='VD'?blue:teal,1.8,'none')),
   [time,[w('Vertex detector','顶点探测器'),k.trackerHits.filter(h=>h.system==='VD').length,blue],[w('Drift chamber','漂移室'),k.trackerHits.filter(h=>h.system==='DC').length,teal]]);
 }
 if(stage==='showers'){
  const {x,y,grid}=axes([-180,-90,0,90,180],[0,50,100,150,200],w('Cell azimuth / degrees','单元方位角 / 度'),w('Energy per cell / MeV','各单元能量 / MeV'));
  const signal=k.calo.slice().sort((a,b)=>b.energy-a.energy);
  return panel(w('Calorimeter deposits','量能器沉积'),
   w('Liquid krypton samples the barrel and CsI covers the ends. One particle can light several cells.','液氪量能器覆盖桶部，碘化铯晶体覆盖端部。一个粒子可在多个相邻单元沉积能量。'),
   synthetic,grid,map(signal,h=>{
    const a=180*Math.atan2(h.p[1],h.p[0])/Math.PI,c=h.system==='CsI'?orange:teal;
    return line([[x(a),y(0)],[x(a),y(h.energy*1000)]],c,1.8)+dot(x(a),y(h.energy*1000),c,3.8);
   }),[time,...['LKr','CsI'].map((m,i)=>[m+w(' deposits',' 沉积能量'),fmt(1000*sum(signal,h=>h.system===m?h.energy:0),0)+' MeV',i?orange:teal])]);
 }
 if(stage==='trigger'){
  const {x,y,grid}=axes([0,25,50,75,100],[0,1,2,3,4,5,6,7],w('Readout sequence / %','读出进度 / %'),w('Fragments by source','各子系统事例片段'),{yLabels:KEDR_SOURCES.slice().reverse(),left:62,step:13});
  const cursor=line([[x(100*f),y(0)],[x(100*f),y(7)]],muted,1.1,'4 4');
  const records=map(k.fragments,h=>{
   const yy=y(7-KEDR_SOURCES.indexOf(h.source)),xx=x(100*h.arrival);
   return line([[xx,yy],[x(100*f),yy]],teal,3.5)+dot(xx,yy,teal,4.7);
  });
  return panel(w('Build one event','组装一个事例'),
   w('After the trigger, each readout group sends a fragment with a common event ID. Even an empty group must report.','触发后，各路送来带同一事例编号的片段。即使没有击中也要返回空片段。'),
   w('Synthetic readout timing','合成读出时序'),grid,cursor+records,
   [[w('Trigger','触发状态'),k.triggered?w('Accepted','通过'):k.primary?w('Primary','一级触发'):w('Waiting','等待'),blue],
    [w('Fragments','已到达片段'),k.fragments.length+' / '+KEDR_SOURCES.length,teal],
    [w('Assembly','事例组装'),k.built?w('Complete','已完成'):w('Pending','等待中')]]);
 }
 if(stage==='reconstruction'){
  const {x,y,grid}=axes([0,1,2,3,4,5,6,7,8,9],[0,.5,1,1.5,2,2.5],w('Track or neutral cluster','带电径迹或中性能簇'),w('Reconstructed energy / GeV','重建能量 / GeV'),
   {labels:[null,'1','2','3','4','5','6','γ₁','γ₂',null]});
  const tracks=map(k.fits,(h,i)=>bar(x(i+1),y(Math.hypot(h.p,KEDR.chargedMass)),y(0),25,h.q>0?rose:teal));
  const gammas=map(k.clusters,(h,i)=>bar(x(i+7),y(h.energy),y(0),25,orange));
  return panel(w('From hits to particles','从击中到粒子'),
   w('Track momenta give energies under the pion hypothesis. Two unmatched photon clusters give the π⁰ mass.','假定带电粒子为 π 介子，由动量计算能量。两个未匹配带电径迹的光子簇给出 π⁰ 质量。'),
   synthetic,grid,tracks+gammas,[[w('Tracks / photons','径迹数 / 光子数'),k.fits.length+' / '+k.clusters.length,teal],
    [w('Two-photon mass','双光子不变质量'),k.pi0Mass==null?'—':fmt(1000*k.pi0Mass)+' MeV/c²',orange],
    [w('Visible energy','可见能量'),k.visibleEnergy==null?'—':fmt(k.visibleEnergy,3)+' GeV',blue]]);
 }
 return null;
}

function spectrum(stage,a,w){
 const fit=stage==='mass',xt=[4710,4720,4730,4740,4750];
 const {x,y,grid}=axes(xt,fit?[0,5,10,15]:[0,3,6,9,12,15],w('Single-beam energy / MeV','单束能量 / MeV'),
  w('Visible hadronic cross section / nb','可见强子截面 / nb'),{right:440,bottom:fit?126:192});
 const points=map(a.points,p=>dot(x(p.E),y(p.sigma),blue,2.4,'none'));
 const errors=group('errors',map(a.points,p=>{
  const u=x(p.E),hi=y(p.sigma+p.error),lo=y(p.sigma-p.error);
  return line([[u,hi],[u,lo]],ink,1.3)+line([[u-4,hi],[u+4,hi]],ink,1.4)+line([[u-4,lo],[u+4,lo]],ink,1.4);
 }));
 if(!fit){
  const last=a.points.at(-1),cursor=x(a.row.E);
  const mark=line([[cursor,y(0)],[cursor,y(15)]],orange,1.3,'4 4');
  return panel(w('Seven energy settings','七个能量点'),
   w('Subtract background and divide by integrated luminosity. Only completed settings enter the plot.','事例计数扣除本底后除以积分亮度。只有完成取数的能量点才加入图中。'),
   w('Synthetic points · ±1σ statistical','合成数据点 · ±1σ 统计误差'),grid,mark+errors+points,
   [[w('Latest signal count','最近净计数'),last?last.n-last.bg:'—',blue],
    [w('Integrated luminosity','对应积分亮度'),last?last.lumi+' nb⁻¹':'—'],
    [w('Visible cross section','可见截面'),last?fmt(last.sigma,2)+' nb':'—',teal]]);
 }
 const t=a.trial,model=E=>t.base+t.height*profile(E,t.mass),yr=scale(-6,6,194,146);
 const residualGrid=map([-6,0,6],v=>line([[x(4710),yr(v)],[x(4750),yr(v)]],v===0?'#99afbe':'#dce6ed')+
   txt(x(4710)-9,yr(v)+4,v,'end',muted,12))+txt(x(4750),141,w('Data − model / nb','数据 − 模型 / nb'),'end',muted,12);
 const residuals=group('residuals',map(a.points,p=>{
  const r=p.sigma-model(p.E);
  return bar(x(p.E),yr(r),yr(0),11,r<0?orange:teal)+dot(x(p.E),yr(r),r<0?orange:teal,2.7,'none');
 }));
 const curve=line(sample(u=>[x(4710+40*u),y(model(4710+40*u))],160),violet,2.3);
 return panel(w('Fit the Υ(1S) peak','拟合 Υ(1S) 峰'),
  w('Vary the mass to minimize χ². Residuals shrink below. The spread σW belongs to the collision energy.','改变质量参数使 χ² 最小。下图显示逐渐缩小的残差。σW 表示质心能量的展宽。'),
  w('Synthetic fit · W ≈ 2E','合成数据拟合 · W ≈ 2E'),grid+residualGrid,curve+errors+points+residuals,
  [[a.fit?w('Fitted mass','拟合质量'):w('Trial mass','试探质量'),fmt(t.mass,2)+' MeV/c²',violet],
   [w('Collision spread σW','质心能散 σW'),fmt(spreadW,2)+' MeV'],['χ²',fmt(t.chi2,2),teal]]);
}
