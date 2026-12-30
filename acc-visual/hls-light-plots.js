import {chart,label,line,dot,blue,violet,teal,orange,grey,navy} from './facility-chart.js';
import {C,ring} from './hls-orbit.js';
import {clamp,lerp,TAU} from './hls-time.js';
import {LIGHT,lightAxes,fieldAt,phase,radius,interference,firstZero,Kfor} from './hls-light.js';
const make=(title,description,note,axes,draw)=>({title,description,note,svg:'<g>'+axes+'</g>'+draw});
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const mark=(a,x,y,c,r=5)=>dot(a.X(x),a.Y(y),c,r);
function hall(s,l){
 const X=x=>219+5.53*x,Y=z=>120+5.53*z;
 const loc=p=>[X(p[0]),Y(p[2])],active=lightAxes[s.selected];
 const axes=line(seq(185,j=>loc(ring.at(C*j/184))),navy,3.8)+label(383,48,l('Insertion devices','插入件光束线'),teal,'start')+label(383,84,l('Bending magnets','弯铁光束线'),blue,'start')+label(383,153,l('Selected branch','当前支路'),navy,'start');
 let body='';
 for(const a of lightAxes){
  const c=a===active?orange:a.source==='id'?teal:blue;
  body+=line(a.points.map(loc),c,a===active?3.6:1.8)+dot(...loc(a.end),c,a===active?5.4:3.7);
 }
 body+=label(383,184,active.id,orange,'start')+label(383,217,active.source==='bend'?l('Dipole tangent','弯铁切线'):l('Straight tangent','直节切线'),navy,'start');
 return make(l('Where each beamline begins','每条光束线从哪里出发'),
  l('Green lines start in straights. Blue lines start in bends. The two BL12B branches share one source. The BL03U segment ends at the front end here.','绿线从直节出发，蓝线从弯铁引出。BL12B 两条分支共用同一光源。此处 BL03U 只画到前端。'),
  l('Plan view · fitted line lengths, pick-off angles and station positions','俯视图 · 支线长度、引出角及线站位置经拟合'),axes,body);
}
function orbit(s,l){
 const X=x=>311+2.32*x,Y=y=>124-2.32*y;
 let axes=label(310,19,l('Transverse displacement / μm','横向位移 / μm'));
 for(const v of [-35,-17.5,0,17.5,35]){
  axes+=line([[X(-35),Y(v)],[X(35),Y(v)]],grey,1)+line([[X(v),Y(-35)],[X(v),Y(35)]],grey,1);
  axes+=label(X(v),229,v)+label(214,Y(v)+4,v,navy,'end');
 }
 axes+=label(411,131,'x')+label(295,39,'y')+label(514,98,l('Electron','电子'),blue)+label(514,155,l('Magnetic field','磁场'),orange);
 const a=phase(s.z),r=radius(s.K)*1e6,p=t=>[X(r*Math.cos(t)),Y(r*Math.sin(t))];
 const foot=p(a),shaft=[X(24*Math.sin(a)),Y(-24*Math.cos(a))];
 const arrow=line([[X(0),Y(0)],shaft],orange,2.8)+dot(...shaft,orange,4.5);
 return make(l('A helix seen end on','沿轴观察螺旋轨迹'),
  l('The blue point circles the axis as the electron advances. The orange vector is the local field. The magnetic force points towards the centre.','电子向前运动时，蓝点绕轴转动。橙色矢量表示局部磁场，磁力则指向圆心。'),
  l('True radius here · 3D displacement enlarged 360× · ideal helical field','图中为计算半径 · 三维横向位移放大 360 倍 · 理想螺旋场'),
  axes,line(seq(101,j=>p(j*TAU/100)),blue)+arrow+dot(...foot,blue,5.7));
}
export function lightPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a,{gamma,edge,period,start,front}=LIGHT;
 if(id==='lightMap')return hall(s,l);
 if(id==='qpuField'){
  const a=chart([0,50,100,150,200,250],[-60,-30,0,30,60],l('Along one period / mm','一个周期内的距离 / mm'),l('Magnetic field / mT','磁场 / mT'));
  const B=(j,x)=>1000*fieldAt(-1.065+x/1000,s.K)[j];
  const x=clamp((s.z+1.065)*1000,0,250);
  return make(l('Two components a quarter cycle apart','两个磁场分量相差四分之一周期'),
   l('When one component peaks, the other crosses zero. Their sum is a rotating vector with nearly constant magnitude.','一个分量达到峰值时，另一个分量过零。两者合成一个大小近乎恒定、方向旋转的矢量。'),
   l('Idealised helical example · pole phases are schematic','理想螺旋场示例 · 磁极相位为示意'),
   a.svg+label(443,22,'Bₓ',blue)+label(566,22,'Bᵧ',teal),
   a.curve(v=>B(0,v),blue)+a.curve(v=>B(1,v),teal)+a.cursor(x,B(0,x),blue)+mark(a,x,B(1,x),teal));
 }
 if(id==='qpuHelix')return orbit(s,l);
 if(id==='vuvCone'){
  const a=chart([-.9,-.6,-.3,0,.3,.6,.9],[0,.25,.5,.75,1],l('Offset from velocity / mrad','相对速度方向的偏角 / mrad'),l('Relative envelope','相对包络'));
  const F=t=>1/(1+(t*gamma/1000)**2)**2,x=s.theta*1000;
  let v='';
  for(const t of [-1,1])v+=line([[a.X(t*1000/gamma),a.Y(0)],[a.X(t*1000/gamma),a.Y(1)]],orange,1.6,'5 4');
  return make(l('The radiation cone sweeps around the axis','辐射锥跟随速度方向转动'),
   l('The dashed lines mark ±1/γ about the instantaneous velocity. The green marker samples angles within this scale. The cone sweeps around the undulator axis.','虚线为瞬时速度两侧的 ±1/γ，绿点取样锥内的不同偏角。电子前进时，辐射锥绕波荡器轴线扫动。'),
   l('Illustrative beaming envelope · angles magnified in 3D','前向辐射包络示意 · 三维夹角已放大'),
   a.svg+label(552,22,'±1 / γ',orange),a.curve(F,violet)+v+a.cursor(x,F(x),teal));
 }
 if(id==='vuvPhase'){
  const a=chart([0,1,2,3,4,5,6,7,8,9],[0,.25,.5,.75,1],l('Completed periods','完成的周期数'),l('Intensity / 81','相对强度（除以 81）'));
  let body='';
  for(const [theta,color] of [[0,violet],[firstZero(s.K),teal]]){
   const pts=seq(10,j=>[a.X(j),a.Y(interference(j,s.energy,s.K,theta))]);
   body+=line(pts,color,2.6)+pts.map(([x,y])=>dot(x,y,color,3.4)).join('')+dot(...pts[s.n],color,6);
  }
  return make(l('Add the fields before squaring','先把场相加，再求模方'),
   l('Violet rises as N². Green advances by one ninth of a cycle per period. At nine periods the field vectors close into a polygon and sum to zero.','紫线按周期数的平方增长。绿线对应的场每过一周期多转九分之一圈。九个周期后矢量首尾闭合，合场为零。'),
   l('One electron at the fundamental · no phase locking between stored electrons','单电子基波干涉 · 储存束中的电子之间没有假定相位锁定'),
   a.svg+label(400,22,l('On axis','轴上'),violet)+label(560,22,l('First minimum','首个零点'),teal),body);
 }
 if(id==='vuvPeak'){
  const a=chart([8,9,10,11,12,13],[0,.25,.5,.75,1],l('Photon energy / eV','光子能量 / eV'),l('Relative intensity','相对强度'));
  const F=(e,K)=>interference(9,e,K);
  return make(l('Change K at fixed electron energy','固定电子能量，改变 K'),
   l('The thin curve holds the original 9.4 eV setting. The moving peak follows the field change. Both curves use the same energy and intensity scales.','细线保留最初的 9.4 eV 设置。主峰随磁场变化而移动。两条曲线始终共用相同的能量和强度刻度。'),
   l('Nine-period interference factor · equal field weights · no absolute flux','九周期干涉因子 · 各周期等权 · 不代表绝对通量'),
   a.svg+label(426,22,l('Initial','初始'),blue)+label(585,22,l('Current','当前'),violet),
   a.curve(e=>F(e,Kfor(9.4)),blue,1.4,256)+a.curve(e=>F(e,s.K),violet,2.8,256)+a.cursor(s.energy,1,orange));
 }
 if(id==='vuvSplit'){
  const a=chart([0,1,2,3,4,5,5.5],[-1.25,-1,-.75,-.5,-.25,0,.25],l('Distance travelled / m','前进路程 / m'),l('Offset from tangent / m','相对切线的偏移 / m'));
  const x=ring.at(C/8)[0],offset=t=>ring.at(C/8+t)[0]-x;
  return make(l('The opening between the two paths','光子与电子逐渐分开'),
   l('Both start on the same tangent. The dashed line marks the dipole entrance. Beyond it the electron acquires a sideways displacement while the photons keep zero offset.','两者最初共用同一条切线。虚线标出弯铁入口。此后电子的横向偏移逐渐增大，光子的偏移仍为零。'),
   l('Calculated centreline · equal distances from the undulator centre','按参考轨道计算 · 横轴从波荡器中心起算'),
   a.svg+label(438,22,l('Electrons','电子'),blue)+label(591,22,l('Photons','光子'),violet),
   a.curve(offset,blue)+a.curve(()=>0,violet,2)+line([[a.X(start),a.Y(-1.25)],[a.X(start),a.Y(.25)]],navy,1.45,'4 4')+mark(a,s.z,offset(s.z),blue)+mark(a,s.z,0,violet));
 }
 if(id==='vuvFront'){
  const a=chart([0,1,2,3,4,5.3],[-3,-1.5,0,1.5,3],l('From the source / m','距光源 / m'),l('Vertical acceptance / mm','竖直接收范围 / mm'));
  const x=s.z;
  const body=[-.5,.5].map(k=>a.curve(d=>k*d,blue,2)+mark(a,x,k*x,violet)).join('');
  return make(l('Accepted width at the front end','光束线前端的接收范围'),
   l('The two edges mark ±0.5 mrad. Their separation reaches 5.3 mm after 5.3 m. This angular window limits which photons can enter the optical system.','两条边界分别对应 ±0.5 毫弧度。前进 5.3 米后，边界相距 5.3 毫米。该接收角限定了能进入光学系统的光子。'),
   l('Point source · angular acceptance only','点光源 · 仅示意接收角'),
   a.svg+label(558,22,'BL03U',teal),body+a.curve(()=>0,violet)+mark(a,x,0,violet));
 }
}
