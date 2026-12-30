// All moving markers use the same snapshot as the model. The faint reference
// traces sample those same equations at fixed times or lattice positions.
import {makeInjector,injectorState,bank,sourceGeometry} from './alba-source.js';
import {BO,BTS,SR,stations,ringState,closedBump,rfState} from './alba-rings.js';

const blue='#1768c9',teal='#007c83',orange='#c05a0b',violet='#7553be',ink='#204860',muted='#547187';
const fixed=(n,d=1)=>(Math.abs(n)<.5*10**(-d)?0:n).toFixed(d);
const q=n=>+n.toFixed(2),pct=(n,d=0)=>fixed(n*100,d)+'%';
const map=(v,f)=>v.map(f).join('');
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const scale=(a,b,c,d)=>v=>c+(v-a)/(b-a)*(d-c);
const txt=(x,y,t,align='start',c=muted,h=14,b=false)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-size:'+h+'px;font-weight:'+(b?600:400)+'">'+t+'</text>';
const line=(pts,c='#dce6ed',w=1,dash='none')=>pts.length<2?'':'<polyline fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'" points="'+pts.map(p=>p.map(q).join(',')).join(' ')+'"/>';
const dot=(x,y,c,r=4,edge='white')=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width=".8"/>';
const rect=(x,y,w,h,c,r=2)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
const ref=pts=>line(pts,'#97afbf',2,'4 4');
function axes(xt,yt,xName,yName,{left=55,right=446,top=36,bottom=188}={}){
 const x=scale(xt[0],xt.at(-1),left,right),y=scale(yt[0],yt.at(-1),bottom,top);
 const grid=txt(left,20,yName,'start',ink,14,true)+(xName?txt((left+right)/2,235,xName,'middle',ink):'')+
  map(xt,v=>line([[x(v),top],[x(v),bottom]],v===0?'#adc5d4':'#dde8ef')+txt(x(v),210,v,'middle'))+
  map(yt,v=>line([[left,y(v)],[right,y(v)]],v===0?'#adc5d4':'#dde8ef')+txt(left-9,y(v)+4,v,'end'));
 return {x,y,grid};
}
function panel(title,description,note,grid,content,rows){
 const info=rect(482,9,214,224,'#eaf2f7',10)+map(rows,([name,value,c],i)=>{
  const y=34+i*72;
  return (i?line([[500,y-18],[678,y-18]],'#ccdee9'):'')+txt(500,y,name,'start',muted,13)+txt(500,y+27,value,'start',c||ink,18,true);
 });
 return {title,description,note,svg:'<g class="alba-axes">'+grid+'</g>'+content+'<g class="alba-readout">'+info+'</g>'};
}
const injector=makeInjector(BO.at(63.2));
const traces=new Map();
function states(stage){
 if(!traces.has(stage)){
  // Never retain full particle arrays for the fixed linac guides.
  const source=stage==='linac'||stage==='dispersion';
  const data=sample(stage==='damping'?240:120,f=>{
   if(!source)return ringState(stage,f);
   const {s,gain,separation}=injectorState(injector,stage,f);
   return {f,s,gain,separation};
  });
  traces.set(stage,data);
 }
 return traces.get(stage);
}
function movingCurve(base,s,point,color=blue){
 const here=point(s),past=base.filter(a=>a.f<s.f).map(point);
 return ref(base.map(point))+line([...past,here],color,3)+dot(...here,color,5.2);
}
const ellipse=(x,y,a,b)=>sample(96,t=>[x(a*Math.cos(2*Math.PI*t)),y(b*Math.sin(2*Math.PI*t))]);
const orbitTurn=BO.C/.299792458;
const tangent=s=>{const [dx,,dz]=BTS.dir(s);return Math.atan2(dz,dx)*180/Math.PI;};
const rfTrace=[0,...SR.elements.filter(e=>e.kind==='bend'||e.kind==='cavity').flatMap(e=>{
 const half=e.kind==='bend'?e.length/2:.13;
 return [e.s-half,e.s,e.s+half];
}),SR.C].map(rfState);

export function acceleratorPlot(stage,s,lang='en'){
 const w=(en,zh)=>lang==='zh'?zh:en;
 if(stage==='prebunch'||stage==='bunch'){
  const capture=stage==='bunch';
  const {x,y,grid}=axes(capture?[-120,-60,0,60,120]:[-400,-200,0,200,400],[-1,-.5,0,.5,1],
   w('Arrival error / ps','到达时间偏差 / ps'),w('PB1 energy modulation · relative','PB1 能量调制 · 相对值'));
  const central=s.particles.filter(p=>p.bucket===0);
  return panel(capture?w('Capture in the buncher','聚束器捕获'):w('Early and late arrivals','早到与晚到的电子'),
   capture?w('The same electrons move closer in time through PB2 and the 22 cells. Their colour preserves the original arrival order.','通过 PB2 和 22 个聚束单元后，到达时间更集中。颜色保留电子起初的先后次序。'):
    w('Late electrons gain more energy at PB1. During the drift they catch up with the early electrons.','晚到的电子在 PB1 多获得一些能量，在漂移段逐渐追上早到的电子。'),
   w('One bucket · blue early, teal late','同一个桶 · 蓝色早到，青色晚到'),grid,
   map(central,p=>dot(x(p.relativePS),y(p.kick),p.dt<0?blue:teal,3.1)),
   [[w('RMS duration','均方根时长'),fixed(s.rmsPS)+' ps',blue],
    [w('Bucket spacing','桶间隔'),fixed((s.particles.at(-1).tauPS-s.particles.at(-1).relativePS)/1000,2)+' ns'],
    capture?[w('Buncher cells','已过聚束单元'),s.cells+' / 22',teal]:[w('Tracked electrons','跟踪电子数'),central.length,teal]]);
 }
 if(stage==='power'){
  const xs=scale(0,8,86,352);
  const grid=txt(22,22,w('Delivered peak power / MW','各端实收峰值功率 / MW'),'start',ink,14,true)+
   map([0,2,4,6,8],v=>line([[xs(v),38],[xs(v),184]])+txt(xs(v),207,v,'middle'))+
   map(bank.drives.slice(1),(name,i)=>txt(67,66+50*i,name,'end',ink,15,true))+
   txt(221,235,w('KA1 feed sequence','KA1 馈电过程'),'middle',ink);
  const bars=map(bank.sectionsMW,(mw,i)=>{
   const on=s.loads[i+1],y=60+50*i,c=i===0?violet:i===1?blue:teal;
   return rect(xs(0),y-11,xs(mw)-xs(0),22,on?c:'#e1eaf1',4)+
    txt(370,y+6,on?fixed(mw)+' MW':'—','start',on?c:muted,15,true);
  });
  return panel(w('One klystron, two structures','一台速调管驱动两段结构'),
   w('The power splits equally at the coupler. Transmission losses leave different peak powers at AS1 and AS2.','耦合器将功率等分。两条馈线的损耗不同，AS1 和 AS2 的实收峰值也不同。'),
   w('Peak values · feed sequence slowed','峰值功率 · 馈电顺序放慢'),grid,bars+rect(86,215,266,3,'#cfdee8')+rect(86,215,266*s.power,3,blue),
   [[w('KA1 peak','KA1 峰值'),bank.peakMW+' MW',blue],[w('PB2 feed','PB2 支路'),s.loads[0]?w('On','已供电'):w('Waiting','等待供电'),violet],
    [bank.standby,w('Hot standby','热备用')]]);
 }
 if(stage==='linac'){
  const {x,y,grid}=axes([-8,-6,-4,-2,0],[0,25,50,75,100],w('Position from linac exit / m','相对直线出口的位置 / m'),w('Cumulative gain / %','累计相对增益 / %'));
  const spans=map(sourceGeometry.sections,([a,b],i)=>rect(x(a),32,x(b)-x(a),4,i?teal:blue));
  const point=p=>[x(p.s),y(100*p.gain)];
  return panel(w('Energy gain along the linac','两段行波结构的能量增益'),
   w('The gain rises inside each structure and stays nearly flat in the gap where quadrupoles focus the beam.','两段结构内增益上升，中间的四极透镜组调节束斑，曲线保持水平。'),
   w('Relative gain · schematic profile','相对增益 · 示意曲线'),grid,spans+movingCurve(states(stage),s,point),
   [[w('Gain so far','累计增益'),pct(s.gain,1),blue],[w('Position','位置'),fixed(s.s,2)+' m'],
    [w('Exit energy','出口能量'),s.energyMeV==null?'—':s.energyMeV+' MeV',teal]]);
 }
 if(stage==='dispersion'){
  const {x,y,grid}=axes([5.8,6.6,7.4,8.2,9.1],[-1.6,-.8,0,.8,1.6],w('From linac exit / m','距直线出口 / m'),w('Transverse offset · relative','横向偏移 · 相对值'));
  const traces=map([-1,1],dir=>movingCurve(states(stage),s,a=>[x(a.s),y(dir*a.separation/2)],dir<0?blue:teal));
  return panel(w('Momentum separates the beam','动量差使束流横向分开'),
   w('The two momentum extremes separate at BPM02 and converge downstream. The centre line follows the reference momentum.','两种极端动量的轨迹在 BPM02 附近分开，再向下游靠拢。中线为参考动量的轨迹。'),
   w('Transverse scale exaggerated','横向偏移放大示意'),grid,
   line([[x(7.22),36],[x(7.22),188]],violet,1.5,'3 4')+traces,
   [[w('Separation · relative','相对间距'),fixed(s.separation,2),teal],[w('Beam position','沿程位置'),fixed(s.s,2)+' m'],['BPM02','7.22 m',violet]]);
 }
 if(stage==='boInjection'){
  const {x,y,grid}=axes([0,200,400,600,833,980],[0,.25,.5,.75,1],w('Time after injection / ns','注入后的时间 / ns'),w('Kicker field · relative','踢磁铁场强 · 相对值'));
  return panel(w('The first return','首圈回到注入点'),
   w('The kicker is off before the bunch comes back. The violet line marks one full turn.','束团再次到达时，踢磁铁已关断。紫色竖线标出一圈的时间。'),
   w('Illustrative pulse shape','脉冲形状示意'),grid,
   line([[x(orbitTurn),36],[x(orbitTurn),188]],violet,2,'4 4')+
   line([[x(s.timeNs),36],[x(s.timeNs),188]],'#7ba6c6',1.2)+movingCurve(states(stage),s,a=>[x(a.timeNs),y(a.kick)]),
   [[w('Elapsed time','经过时间'),fixed(s.timeNs,0)+' ns'],[w('Kicker field','相对场强'),pct(s.kick),blue],[w('One turn','一圈时间'),fixed(orbitTurn,0)+' ns',violet]]);
 }
 if(stage==='boFocus'){
  const {x,y,grid}=axes([-1.5,0,1.5],[-1.5,0,1.5],w('Horizontal / mm','水平 / mm'),w('Vertical / mm','竖直 / mm'),{left:174,right:326});
  const X=s.sigmaX,Y=s.sigmaY;
  return panel(w('Alternating beam widths','交替变化的横纵束宽'),
   w('The ellipse shows one standard deviation. As one plane narrows, the other opens up.','椭圆的两个半轴各为一个标准差。一个方向收窄时，另一个方向随之展宽。'),
   w('Schematic envelope · equal scales','包络示意 · 两轴等比例'),grid,
   ref(ellipse(x,y,1,1))+line(ellipse(x,y,X,Y),ink,2)+line([[x(-X),y(0)],[x(X),y(0)]],blue,3)+line([[x(0),y(-Y)],[x(0),y(Y)]],teal,3),
   [[w('Horizontal σ','水平 σ'),fixed(X,2)+' mm',blue],[w('Vertical σ','竖直 σ'),fixed(Y,2)+' mm',teal],[w('Width / height','宽高比'),fixed(X/Y,2)]]);
 }
 if(stage==='boRamp'){
  const {x,y,grid}=axes([0,30,60,90,120,150],[0,750,1500,2250,3000],w('Ramp time / ms','爬升时间 / ms'),w('Electron energy / MeV','电子能量 / MeV'),{left:61,right:388});
  const ticks=map([0,.25,.5,.75,1],p=>txt(411,y(p*3000)+4,fixed(.873*p,3),'start',teal,13));
  const field=rect(395,y(3000),8,152,'#deebf0',3)+rect(395,y(3000*s.fieldT/.873),8,152*s.fieldT/.873,teal,3);
  return panel(w('Energy and guide field','能量与弯转磁场同步爬升'),
   w('The green field gauge rises with the beam energy. Stronger bending keeps the beam on the same orbit.','右侧绿色刻度随电子能量上升。弯铁场强同步增大，使束流沿原轨道运行。'),
   w('Illustrative 150 ms ramp','150 ms 爬升示意'),grid+txt(418,20,'B / T','start',teal,14,true)+ticks,
   movingCurve(states(stage),s,a=>[x(a.rampMs),y(a.energyMeV)])+field,
   [[w('Energy','能量'),fixed(s.energyMeV,0)+' MeV',blue],[w('Dipole field','弯铁场强'),fixed(s.fieldT,3)+' T',teal],[w('Ramp time','爬升时间'),fixed(s.rampMs)+' ms']]);
 }
 if(stage==='extraction'||stage==='transfer'){
  const {x,y,grid}=axes([0,5,10,15,20,26],[-40,-30,-20,-10,0],w('From extraction kicker / m','距引出踢磁铁 / m'),w('Beam heading in plan / °','俯视束流航向 / °'));
  const point=d=>[x(d),y(tangent(d))];
  const first=stage==='extraction';
  const seals=map([stations.boSeptum,stations.srSeptum],d=>line([[x(d),36],[x(d),188]],violet,1.6,'3 4'));
  const curve=ref(sample(216,t=>point(t*BTS.C)))+line(sample(172,t=>point(t*s.btsM)),blue,3)+dot(...point(s.btsM),orange,5);
  return panel(first?w('Leaving the booster','离开增强器'):w('Matching the storage ring','对准储存环切线'),
   first?w('The beam crosses a booster bend, then the extraction septum turns it away from the closed orbit.','电子束先经过增强器弯铁，引出隔板磁铁再将它偏离闭轨。'):
    w('Two transport bends and the final septum turn the beam parallel to the storage-ring straight.','两块输运线弯铁和末端隔板磁铁将束流转至与储存环直段平行。'),
   w('Schematic path · violet septa','示意路径 · 紫色为隔板磁铁'),grid,seals+curve,
   [[w('Position','沿程位置'),fixed(s.btsM,2)+' m'],[w('Heading','束流航向'),fixed(tangent(s.btsM),2)+'°',orange],
    first?[w('Extraction kick','引出脉冲'),pct(s.kick),blue]:[w('SR tangent','储存环切线'),'0.00°',blue]]);
 }
 if(stage==='monitor'){
  const {x,y,grid}=axes([-.8,-.4,0,.4,.8],[-.4,-.2,0,.2,.4],w('Horizontal / mm','水平 / mm'),w('Vertical / mm','竖直 / mm'),{left:95,right:399});
  const pts=s.monitorHits;
  function rms(i){
   if(pts.length<2)return '—';
   const m=pts.reduce((a,p)=>a+p[i],0)/pts.length;
   return fixed(Math.sqrt(pts.reduce((a,p)=>a+(p[i]-m)**2,0)/pts.length),3)+' mm';
  }
  return panel(w('Light on the CCD','CCD 上的光斑'),
   w('The camera collects light from the bend. The displayed widths are calculated from the hits already recorded.','相机接收弯铁发出的光。右侧的束宽由当前已记录的光点计算。'),
   w('Synthetic spot · equal scales','合成光斑 · 两轴等比例'),grid,
   map(pts,([a,b])=>dot(x(a),y(b),blue,2.4,'none')),
   [pts.length?[w('Recorded hits','记录光点数'),pts.length,blue]:[w('Light path to CCD','到 CCD 的光程进度'),pct(s.photonProgress),blue],[w('Horizontal σ','水平 σ'),rms(0)],[w('Vertical σ','竖直 σ'),rms(1),teal]]);
 }
 if(stage==='bump'){
  const {x,y,grid}=axes([-4,-2,0,2,4,5],[-25,-15,-5,0,5,15],w('From straight centre / m','距长直段中心 / m'),w('Horizontal position / mm','水平位置 / mm'));
  const shape=k=>[-4,...stations.kickPos,5].map(d=>[x(d),y(closedBump(d)*k)]);
  const storedX=s.stored[0],storedY=closedBump(storedX)*s.kick;
  const newX=s.srS,newY=closedBump(newX)*s.kick+s.offsetMm;
  return panel(w('A local orbit bump','四踢形成局部轨道凸起'),
   w('The stored orbit shifts inward between the middle kickers. After injection the blue point oscillates about this orbit.','中间两台踢磁铁之间的储存束向内平移。蓝点从隔板出口进入后，围绕储存束轨道振荡。'),
   w('Teal stored orbit · blue injected beam','青色储存轨道 · 蓝色注入束'),grid,
   ref(shape(1))+line(shape(s.kick),teal,2.8)+dot(x(storedX),y(storedY),teal,4.7)+
   (s.f>=.5?dot(x(newX),y(newY),blue,5.3):''),
   [[w('Pulse time','脉冲时间'),fixed(s.timeNs/1000,2)+' μs'],[w('Bump plateau','轨道平台'),fixed(s.bumpMm)+' mm',teal],
    [w('New beam offset','新束相对偏移'),s.f>=.5?fixed(s.offsetMm)+' mm':'—',blue]]);
 }
 if(stage==='damping'){
  const {x,y,grid}=axes([-15,-10,-5,0,5,10,15],[-1.5,-1,-.5,0,.5,1,1.5],w('Horizontal offset / mm','水平偏移 / mm'),w('Angle / mrad','偏角 / mrad'),{left:137,right:361});
  const marker=a=>[x(a.offsetMm),y(a.slopeMrad)];
  const tail=states(stage).filter(a=>a.f<s.f).map(marker);
  return panel(w('The centroid spirals inward','束团质心的阻尼螺旋'),
   w('Each point pairs the horizontal offset with its slope. The orbit amplitude falls by a factor of e in about 3.2 ms.','每个点对应一对水平偏移与偏角。约 3.2 ms 后，振幅降到初值的 1/e。'),
   w('Sampled phase · fixed scales','相位抽样 · 固定坐标'),grid,
   line([...tail,marker(s)],teal,2.4)+dot(...marker(s),blue,5.2),
   [[w('Elapsed time','经过时间'),fixed(s.dampingMs,2)+' ms'],[w('Offset','位置偏移'),fixed(s.offsetMm,2)+' mm',blue],[w('Angle','偏角'),fixed(s.slopeMrad,3)+' mrad',teal]]);
 }
 if(stage==='topup'){
  const {x,y,grid}=axes([0,5,10,15,20],[247.5,248,248.5,249,249.5,250],'',w('Current / mA  ·  Time / min','电流 / mA  ·  时间 / min'),{left:66,right:444});
  const point=a=>[x(a.topupMin),y(a.currentMA)];
  const rows=map(Array.from({length:40},(_,i)=>i),i=>rect(71+9.34*i,223,6,9,i<s.buckets?teal:'#cedee7',1));
  // The train arrives at minute 20. The forty rectangles are a separate
  // counter so that the last pulse does not extend the physical time axis.
  return panel(w('Restoring the current','补回储存电流'),
   w('At minute 20 the new train replenishes the ring. Each small rectangle represents one bucket in this train.','第 20 分钟开始补束。每个小格表示本次列车补入的一个桶。'),
   w('One illustrative fill cycle','一次补束周期示意'),grid,
   movingCurve(states(stage),s,point,teal)+rows,
   [[w('Stored current','储存电流'),fixed(s.currentMA,2)+' mA',teal],[w('Time','时间'),fixed(s.topupMin)+' min'],[w('Buckets refilled','本次补入桶数'),s.buckets+' / 40',blue]]);
 }
 if(stage==='rf'){
  const {x,y,grid}=axes([0,67.2,134.4,201.6,268.8],[-400,-300,-200,-100,0,100,200],w('Position in ring / m','环上位置 / m'),w('Energy relative to entry / keV','相对入圈能量 / keV'),{left:57,right:439});
  const point=a=>[x(a.srS),y(a.deltaKeV)];
  const passed=rfTrace.filter(a=>a.srS<s.srS);
  const stations=map(SR.elements.filter(e=>e.kind==='cavity'),e=>line([[x(e.s),36],[x(e.s),188]],'#b9a2d9',1.25,'4 4'));
  return panel(w('Energy balance in one turn','一圈内的能量收支'),
   w('Each bend takes energy away. The six cavities restore it in three pairs, returning the beam to its starting energy.','电子在弯铁中辐射失能。三组共六只射频腔分次补能，回到起点时能量恢复。'),
   w('Dipole losses only · schematic','仅计弯铁辐射损失 · 示意'),grid,
   stations+ref(rfTrace.map(point))+line([...passed.map(point),point(s)],blue,2.5)+dot(...point(s),orange,5),
   [[w('Energy change','能量变化'),fixed(s.deltaKeV)+' keV',orange],[w('Cavities passed','已过基频腔'),s.rfCount+' / 6',violet],[w('Ring position','环上位置'),fixed(s.srS)+' m',blue]]);
 }
 if(stage==='harmonic'){
  const volts=axes([-60,0,60],[-1,0,1],w('Phase / °','相位 / °'),w('Voltage / V₁','电压 / V₁'),{left:45,right:217});
  const density=axes([-5,0,5],[0,.5,1],w('Time / σ₀','时间 / σ₀'),w('Line density','相对线密度'),{left:286,right:453});
  const a=.29*s.harmonic;
  const voltage=h=>sample(88,t=>{
   const angle=t*120-60,r=angle*Math.PI/180;
   return [volts.x(angle),volts.y(Math.sin(r)-h*Math.sin(3*r))];
  });
  const envelope=(spread,peak)=>sample(88,t=>{
   const u=10*t-5;
   return [density.x(u),density.y(peak*Math.exp(-.5*(u/spread)**2))];
  });
  return panel(w('Flattening the RF voltage','谐波腔展束'),
   w('Reducing the voltage slope at the centre lengthens the bunch. At fixed charge the peak density drops. Dashed curves show the initial state.','中心电压斜率减小时，束团变长。总电荷不变，峰值线密度随之降低。虚线表示初始状态。'),
   w('Illustrative harmonic setting','谐波设置示例 · 非运行读数'),volts.grid+density.grid,
   ref(voltage(0))+line(voltage(a),violet,2.7)+ref(envelope(1,1))+line(envelope(s.spread,s.peak),teal,2.7),
   [[w('Relative slope','相对斜率'),fixed(1-3*a,2),violet],[w('Bunch length / σ₀','束长 / σ₀'),fixed(s.spread,2),teal],[w('Relative peak','相对峰值'),pct(s.peak,1)]]);
 }
 return null;
}
