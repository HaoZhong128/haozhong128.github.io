import {chart,label,line,dot,blue,violet,teal,orange,grey,navy,hot} from './facility-chart.js';
import {ease,rad} from './lcls-time.js';
import {CXI as G,cxiPath,cxiPort,cxiBranches,rayWidth,transmission,profile,spherePair,detectorPixel,residual,fitData,scan,fitPair,planePixels} from './lcls-cxi.js';

const plot=(a,title,description,note,marks,base='')=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});
const seg=(a,x,y,u,v,c,w=2,dash)=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const mark=(a,x,y,c,r=5)=>dot(a.X(x),a.Y(y),c,r);
const dist=l=>l('Distance from HXR exit  /  m','距硬线波荡器出口  /  m');
const example=l=>l('Illustrative optical stations · transverse scale enlarged','光学元件位置示意 · 横向比例放大');
const sim=l=>l('Synthetic diffraction · two identical spheres · small angles','模拟衍射 · 两个相同的球 · 小角度近似');
function jaws(s,l){
 const front=s.i===0,x0=front?G.slit:G.guard,x=s.x-x0;
 const a=chart(front?[-12,-9,-6,-3,0,1]:[-50,-40,-30,-20,-10,0,2],[-2,-1,0,1,2],l('Distance from jaws  /  m','相对狭缝的位置  /  m'),l('Offset / half opening','偏移量 / 半孔径'));
 const left=front?-12:-50,right=front?1:2;
 let marks='',base='';
 for(const k of [-1,1]){
  base+=seg(a,0,k,0,k*2,navy,7);
  for(const y of [.4,1.4,1.7]){
   const end=k*y,blocked=y>1,X=blocked?Math.min(x,0):x;
   base+=seg(a,left,end,blocked?0:right,end,grey,1.2);
   marks+=seg(a,left,end,X,end,blocked?orange:teal,2)+mark(a,X,end,blocked?orange:teal,4.5);
  }
 }
 marks+=seg(a,left,0,x,0,violet,2.5)+mark(a,x,0,violet);
 return plot(a,front?l('Which rays clear the entrance?','哪些光线穿过入口？'):l('Reject light outside the guard slit','挡住防散射狭缝外的光线'),
  l('Orange rays stop at the jaws. Rays inside the opening travel farther downstream.','橙色光线被狭缝挡住，开口内的光线继续向下游前进。'),
  l('One transverse slice · illustrative aperture and halo','横向剖面 · 孔径与光晕为示意'),marks,base);
}
function fee(s,l){
 const {i,x}=s;
 if(i===1){
  const a=chart([76.5,77,77.5,78,78.5,79],[0,25,50,75,100],dist(l),l('Collected signal  /  %','累计荧光信号  /  %'));
  const fn=u=>100*ease(u,G.gas-.127,G.gas+.127+.569);
  return plot(a,l('Integrate the fluorescence','对荧光信号积分'),
   l('The normalized signal rises as light from the gas reaches the collectors.','氮气发出的光陆续抵达收集器，归一化的累计信号逐渐上升。'),
   l('Example response · detector delay stretched along the path','响应示意 · 探测延迟沿光路展开'),a.cursor(x,fn(x)),a.curve(fn,teal));
 }
 if(i===2||i===3){
  const a=chart([78,84,90,96,102,108],[0,15,30,45,60],dist(l),l('Lateral shift  /  mm','横向偏移  /  mm'));
  const z=u=>cxiPort(u)[2]*1000;
  let base=seg(a,78,0,108,0,navy,1.4,'5 4');
  for(const m of cxiPath.mirrors.slice(0,2))base+=seg(a,m.x,0,m.x,60,grey,1.5,'4 4')+label(a.X(m.x),i===2?61:58,m.id);
  const points=[78,92.4,103.7,108].map(v=>[a.X(v),a.Y(z(v))]);
  return plot(a,l('Parallel exit, shifted beam','出射方向平行，光路横移'),
   l('At the first mirror the slope changes. At the second the slope returns to zero while the 47.46 mm offset remains.','第一块镜面改变斜率，第二块镜面使斜率回到零，保留约 47.46 毫米的横移。'),
   l('Example spacing 11.3 m · deflection 4.2 mrad per reflection','镜间距示例 11.3 m · 每次偏转 4.2 mrad'),a.cursor(x,z(x),orange),base+line(points,violet,3));
 }
 if(i===4){
  const a=chart([105,111,117,123,129,135,141,144],[0,2,4,6,8,10],dist(l),l('Order separation  /  mm','衍射级次间距  /  mm'));
  const h=v=>Math.max(0,Math.min(v,G.crystal)-G.grating)*Math.tan(G.gratingAngle)*1000,z=Math.min(x,G.crystal);
  const branch=seg(a,G.grating,0,G.crystal,h(G.crystal),teal,3);
  const tags=label(a.X(G.grating),a.Y(1.6),'+1',teal,'end')+label(a.X(G.crystal),a.Y(8.4),'Si(111)',teal)+label(a.X(124),a.Y(1),l('0 → CXI','零级 → CXI'),violet);
  return plot(a,l('From grating to crystal','从光栅到晶体'),
   l('The green first order separates from the violet zero order and reaches Si(111). Only the central ray continues to CXI.','绿色一级光离开紫色零级光并到达 Si(111)。中心光线继续前往 CXI。'),
   l('100 nm example pitch · first order shown up to the crystal','示例光栅周期 100 nm · 一级光画至晶体处'),mark(a,x,0,violet)+(x>=G.grating?mark(a,z,h(z),teal):''),seg(a,105,0,144,0,violet)+branch+tags);
 }
 if(i===5){
  const a=chart([140,160,180,200,220,240,260],[400,460,520,580,640,700],dist(l),l('Free beam FWHM  /  µm','自由传播半高全宽  /  µm')),width=u=>1e6*rayWidth(u);
  return plot(a,l('Divergence adds up over the tunnel','发散角如何影响远端束宽'),
   l('Follow the width predicted by combining a 60 µm source width and a 2 µrad divergence in quadrature.','将 60 微米的等效源宽与 2 微弧度发散造成的展宽平方相加再开方，得到随位置变化的束宽。'),
   l('Near 8 keV · free propagation, before focusing','约 8 keV 的束流示例 · 聚焦前自由传播'),a.cursor(x,width(x)),a.curve(width,violet));
 }
 const a=chart([150,200,250,300,350,400],[-1,-.5,0,.5,1],dist(l),l('Offset from direct beam  /  m','相对直通光路偏移  /  m'));
 const base=cxiBranches.map(({id,points})=>{
  const pts=points.map(([v,,z])=>[a.X(v),a.Y(z-cxiPort(123)[2])]),[X,Y]=pts.at(-1);
  return line(pts,'#96abba',2.5)+label(X+9,Y+5,id,navy,'start');
 }).join('')+seg(a,150,0,G.ip,0,violet,3)+label(a.X(G.ip)+9,a.Y(0)+5,'CXI',violet,'start');
 return plot(a,l('Independent far-hall branches','远厅的多条独立光路'),
  l('Trace the violet pulse on the main path. Grey lines show alternative destinations.','跟随紫色脉冲沿主线前进，灰线标出其他可选的实验站。'),example(l),mark(a,x,0,violet,6),base);
}
function filters(s,l){
 if(s.i===7){
  const a=chart([0,20,40,60,80,100,120],[0,25,50,75,100],l('Silicon thickness  /  µm','硅片总厚度  /  µm'),l('Transmitted intensity  /  %','透射强度  /  %'));
  const f=x=>100*transmission(x);
  return plot(a,l('Attenuation through two foils','两片硅的衰减效果'),
   l('Read the transmission at 20 µm, then follow the dot to 100 µm after the second foil.','先读 20 微米处的透射率。光穿过第二片后，圆点移至 100 微米处。'),
   l('8 keV · Si · mass attenuation 64.68 cm²/g','8 keV · 硅 · 质量衰减系数 64.68 cm²/g'),
   a.cursor(s.filter,f(s.filter),orange),a.curve(f,teal)+[20,100].map(v=>mark(a,v,f(v),teal,4.5)).join(''));
 }
 const a=chart([0,10,20,30,40,50],[0,1,2],l('Time  /  ms','时间  /  ms'),l('1 · incoming     2 · selected','1 · 入射脉冲     2 · 选出脉冲'));
 let base='',marks='';
 for(let j=0;j<4;j++){
  const t=j*1000/G.rate,yes=j%2===0,c=yes?teal:orange;
  base+=seg(a,t,.1,t,1,grey,6)+mark(a,t,1,grey);
  if(yes)base+=seg(a,t,1.2,t,2,grey,6)+mark(a,t,2,grey);
  if(t<=s.pulseTime)marks+=seg(a,t,.1,t,1,c,5)+mark(a,t,1,c)+(yes?seg(a,t,1.2,t,2,teal,5)+mark(a,t,2,teal):'');
 }
 return plot(a,l('One out of every two pulses','每两发通过一发'),
  l('Green marks accepted pulses. Orange marks pulses intercepted by the shutter.','绿色表示通过快门的脉冲，橙色表示被快门拦下的脉冲。'),
  l('Example train · 16.67 ms between incident pulses','示例序列 · 相邻入射脉冲相隔 16.67 ms'),marks+seg(a,s.pulseTime,0,s.pulseTime,2,violet,1.5,'4 3'),base);
}
function focus(s,l){
 const close=s.i===12;
 const a=chart(close?[-8,-6,-4,-2,0,2]:[-9.1,-8.8,-8.5,-8.2,-7.9,-7.6],close?[0,200,400,600,800]:[760,790,820,850,880],l('Along beam from focus  /  m','相对焦点的轴向位置  /  m'),l('Projected FWHM  /  µm','投影半高全宽  /  µm'));
 const x=s.x-G.ip,u=v=>1e6*rayWidth(G.ip+v,0),v=z=>1e6*rayWidth(G.ip+z,1);
 const base=a.curve(u,teal,3.7)+a.curve(v,orange,2.1)+(close?label(a.X(0),a.Y(110),'1.3 µm',navy):[0,1].map(j=>{
  const X=cxiPath.mirrors[j+2].x-G.ip;return seg(a,X,760,X,880,navy,1.3,'3 5')+label(a.X(X),a.Y(846),j?'KB1b':'KB1a',navy,j?'start':'end');
 }).join(''));
 return plot(a,close?l('Two widths at one waist','两个方向在同一位置会聚'):l('Orthogonal planes, separate reflections','两个正交平面分别聚焦'),
  l('Green follows the first focusing plane. Orange follows the second. Both widths reach 1.3 µm at the sample.','绿色表示第一块镜面负责的方向，橙色表示第二个方向。两者在样品处都收缩至 1.3 微米。'),
  l('Paraxial envelope · ideal 8 keV focus','近轴包络 · 8 keV 理想焦斑'),mark(a,x,u(x),teal,6.3)+mark(a,x,v(x),orange,4.5),base);
}
function sample(s,l){
 const {i,t,fs}=s;
 if(i===13||i===16){
  const a=chart([-50,-25,0,25,50],[-40,-20,0,20,40],l('Horizontal  /  nm','水平方向  /  nm'),l('Vertical  /  nm','竖直方向  /  nm'));
  // The detector's transverse coordinates are used here as well.
  const x=s.d/2*Math.cos(s.phi),y=s.d/2*Math.sin(s.phi),h=i===13?52*s.edit:0;
  const R=a.X(8)-a.X(0),r=a.Y(0)-a.Y(8),frame=(x,y,c)=>
   '<ellipse cx="'+a.X(x)+'" cy="'+a.Y(y)+'" rx="'+R*(1-.98*s.damage)+'" ry="'+r*(1-.98*s.damage)+'" fill="'+c+'"/>';
  let marks='';
  for(const k of [-1,1]){
   const p=k*x,q=h+k*y;
   if(q<48)marks+=frame(p,q,k>0?orange:teal);
   if(i===16){
    for(let j=0;j<35;j++){
     const az=2.39996*j,d=7.8+18*t*(.45+.55*((j*.381)%1));
     marks+=mark(a,p+d*Math.cos(az),q+d*Math.sin(az),hot,2.35);
    }
   }
  }
  if(i===13)marks+=seg(a,0,36,0,36-27*t,teal,2.8)+mark(a,0,36-27*t,teal,4.5);
  return plot(a,i===13?l('View along the incident beam','沿入射光方向看双球'):l('The original arrangement is lost','初始排列逐渐消失'),
   i===13?l('The two centres cross the target plane together. Each radius is 8 nm.','两个球心一起进入照射区域，每个球的半径为 8 纳米。'):l('Red points trace the fragments. The recorded wave left the pair before this expansion.','红点追踪扩散的碎片，形成图样的散射波在此之前已离开双球。'),
   l('Example pair · schematic motion · axes scaled independently','双球示例 · 运动示意 · 两轴比例不同'),marks,seg(a,0,-40,0,40,grey,1.5,'4 4'));
 }
 if(i===14){
  const a=chart([-80,-60,-40,-20,0,20,40,60,80],[0,25,50,75,100],l('Time relative to peak  /  fs','相对峰值时间  /  fs'),l('Pulse intensity  /  %','脉冲强度  /  %')),fn=f=>100*Math.exp(-4*Math.LN2*(f/40)**2);
  const base=a.curve(fn,violet)+seg(a,-20,50,20,50,teal,3)+label(a.X(0),a.Y(38),'40 fs',teal);
  return plot(a,l('The front half of a pulse','脉冲的前半段'),
   l('The dot approaches the peak. The green segment spans the time between half-maximum crossings.','圆点向峰值移动，绿线标出两次经过半高处的时间间隔。'),
   l('Gaussian example · 40 fs FWHM','高斯脉冲示例 · 半高全宽 40 fs'),a.cursor(fs,s.pulse*100,orange),base);
 }
 if(i===15){
  const a=chart([0,.5,1,1.5,2,2.5,3],[0,.25,.5,.75,1],l('Path difference  /  λ','光程差  /  λ'),l('Normalized interference','归一化干涉因子'));
  const f=u=>.5*(1+Math.cos(2*Math.PI*u));
  return plot(a,l('Phase contrast across directions','沿不同方向比较相位差'),
   l('Sweep the observation direction. Integer wavelength differences reinforce the waves. An extra half wave cancels them.','改变观察方向。光程差等于整数个波长时两波相长，再多半个波长时相消。'),
   l('Equal amplitudes · direction scan, separate from pulse time','等振幅示例 · 横轴扫描观察方向，与脉冲时间独立'),a.cursor(t*3,f(t*3),orange),a.curve(f,violet));
 }
 const a=chart([0,100,200,300,400,500],[0,4,8,12,16],l('Distance from sample  /  mm','距样品  /  mm'),l('Transverse radius  /  mm','横向半径  /  mm'));
 let base='',marks='';
 for(const [angle,c]of [[.01,teal],[.02,blue],[.03,violet]]){
  const x=s.flight*1000;
  base+=seg(a,0,0,500,500*angle,c,2)+label(a.X(500)+7,a.Y(500*angle)+5,(angle*1e3)+' mrad',c,'start');
  marks+=mark(a,x,x*angle,c,5.5);
 }
 return plot(a,l('Angle becomes displacement','散射角如何映射到位移'),
  l('Follow three example directions to the detector. Doubling the angle doubles the radius at the same distance.','沿三个示例方向跟随光子到达探测器。探测距离不变时，角度加倍，半径也加倍。'),
  l('Small angles · flight shown at reduced speed','小角度近似 · 飞行过程减速显示'),marks,base);
}

// Project a cropped detector field in SVG. The sample density is deliberately
// lower than on the 3D panels. Every sample snaps to the same 75 µm grid.
const palette=['#0b1930','#0d2843','#0f3856','#155a77','#117f94','#13a2bb','#25bac8','#7fcba9','#b8d58b','#f2d863','#ffdd64'];
const dim=74,span=29.6,unit=2.5,L=41,T=29;
const samples=[];
for(let j=0;j<dim;j++)for(let k=0;k<dim;k++){
 const h=span*((k+.5)/dim-.5),v=span*(.5-(j+.5)/dim);
 const p=detectorPixel(h,v);if(!p)continue;
 samples.push([p.h,p.v,'M'+(L+unit*k)+' '+(T+unit*j)+'h2.53v2.53h-2.53Z']);
}
let last='',cache='';
function thumbnail(s){
 const key=s.d+' '+s.phi;
 if(last===key)return cache;
 const paths=palette.map(()=>''),k=2*Math.PI*s.d/(G.lambda*G.L*1000),u=k*Math.cos(s.phi),v=k*Math.sin(s.phi);
 for(const [h,y,stamp]of samples){
  const I=profile(Math.hypot(h,y))*.5*(1+Math.cos(h*u+y*v));
  paths[Math.min(10,Math.floor(17*I**.24))]+=stamp;
 }
 last=key;
 cache='<g data-cxi-frame="sampled" shape-rendering="crispEdges">'+paths.map((p,i)=>p?'<path fill="'+palette[i]+'" d="'+p+'"/>':'').join('')+'</g>';
 return cache;
}
function patterns(s,l){
 const {i,t,phi,d}=s;
 const a={svg:label(134,19,l('Detector centre','探测器中心'))+label(134,236,l('29.6 mm across','视场宽 29.6 mm'))};
 let base='',marks='';
 const X=L+dim*unit/2,Y=T+dim*unit/2;
 if(i===18){
  const scale=1.05;
  a.svg=label(134,19,l('Eight modules','八个模块'))+label(134,236,l('Opening · 9 mm','直通孔 · 9 mm'));
  for(const m of G.modules){
   const p=[[0,0],[m.W,0],[m.W,m.H],[0,m.H]].map(([u,v])=>{
    const [h,y]=m.at(u,v);return [X+h*scale,Y-y*scale].join(',');
   });
   marks+='<polygon points="'+p.join(' ')+'" fill="'+(m.i%2?blue:teal)+'" opacity="'+(.21+.79*s.read)+'"/>';
  }
 }else{
  marks+=thumbnail(s);
  const a=21*Math.cos(phi),b=-21*Math.sin(phi);
  marks+=line([[X-a,Y-b],[X+a,Y+b]],orange,2.6)+dot(X+a,Y+b,orange,4.2);
 }
 const PX=r=>295+(r-4)*42,PY=y=>190-145*y;
 for(let j=0;j<=4;j++){
  const y=PY(j/4);
  base+=line([[295,y],[673,y]],grey,1)+label(285,y+4,j/4,navy,'end');
 }
 for(const v of [4,6,8,10,12])base+=label(PX(v),212,v);
 base+=label(295,19,l('Relative intensity · fourth root','相对强度 · 四次方根'),navy,'start')+label(673,236,l('Radius along pair  /  mm','沿双球连线的半径  /  mm'),navy,'end');
 const points=[],band=[],sampled=[];
 for(let j=0;j<=270;j++){
  const r=4+j/30,h=r*Math.cos(phi),v=r*Math.sin(phi),p=detectorPixel(h,v),x=PX(r);
  points.push([x,PY(profile(r)**.25)]);
  if(!p)continue;
  band.push([x,PY(spherePair(h,v,d,phi)**.25)]);
  if(j%5===0&&i===18&&r<=4+s.read*9)sampled.push(dot(x,PY(spherePair(p.h,p.v,d,phi)**.25),orange,2.6));
 }
 base+=line(points,teal,2.3)+line([[PX(G.firstZero),42],[PX(G.firstZero),190]],navy,1.25,'3 5')+label(PX(G.firstZero)+7,67,'6.93 mm',navy,'start');
 marks+=line(band,violet,2.3)+sampled.join('');
 if(i===19){
  const r=s.scanRadius,h=r*Math.cos(phi),v=r*Math.sin(phi);
  if(detectorPixel(h,v))marks+=dot(PX(r),PY(spherePair(h,v,d,phi)**.25),orange,5.4)+dot(X+h*dim*unit/span,Y-v*dim*unit/span,orange,4.5);
 }
 if(i===20||i===21)marks+=label(667,88,i===20?(phi/rad).toFixed(1)+'°':s.width.toFixed(3)+' mm',orange,'end');
 const titles=[l('Read the active pixels','读取有效像素'),l('A fixed spherical envelope','球形包络的第一个零点'),l('Fringes rotate with the sample','样品朝向与条纹转动'),l('The envelope stays put','包络不动，条纹变密')];
 const descriptions=[l('The orange points sample active pixels along a radial cut. The direct beam passes between the eight modules.','橙点表示径向剖面上的有效像素，直通光穿过八个模块间的开孔。'),l('The green envelope first vanishes at 6.93 mm. Follow the orange dot along the violet two-sphere profile.','绿色包络的第一个零点在 6.93 毫米处。跟随橙点沿紫色双球剖面移动。'),l('The orange diameter turns with the pair. The profile measured along it stays nearly unchanged.','橙色直径跟随双球连线转动，沿这一直径取出的强度剖面基本不变。'),l('Compare fringe density inside the same green envelope as the separation increases.','增大球心距时，对照同一绿色包络内的条纹密度。')];
 return plot(a,titles[i-18],descriptions[i-18],i===18?sim(l):l('Synthetic centre crop · contrast enhanced · white gaps excluded','模拟中心裁图 · 对比度增强 · 留白处无数据'),marks,base);
}
function fit(s,l){
 const X=r=>54+(r-4)*21.5,Y=y=>193-y*.201,W=d=>442+(d-35)*3.97,Q=e=>193-e*.93;
 const a={svg:label(54,23,l('Observed pixels and trial profile','有效像素与候选模型'),navy,'start')+label(442,23,l('RMS residual','均方根残差'),navy,'start')};
 let base='';
 for(const v of [0,175,350,525,700])base+=line([[54,Y(v)],[384,Y(v)]],grey,1)+label(46,Y(v)+5,v,navy,'end');
 for(const v of [0,80,160])base+=line([[442,Q(v)],[680,Q(v)]],grey,1)+label(435,Q(v)+5,v,navy,'end');
 for(const r of [4,8,12,16])base+=label(X(r),215,r);
 for(const d of [35,50,65,80,95])base+=label(W(d),215,d);
 base+=label(384,238,l('Radius  /  mm','半径  /  mm'),navy,'end')+label(680,238,l('Trial separation  /  nm','候选中心距  /  nm'),navy,'end');
 base+=line(scan.map(p=>[W(p.d),Q(p.err)]),teal,2.25)+fitData.map(p=>dot(X(p.r),Y(p.y),navy,2.5)).join('');
 const trial=fitData.map(p=>[X(p.r),Y(G.Ng*spherePair(p.h,p.v,s.trial,fitPair.phi))]);
 const marks=line(trial,orange,1.8)+dot(W(s.trial),Q(residual(s.trial)),orange,5.5)+label(680,43,s.trial.toFixed(1)+' nm',orange,'end');
 return plot(a,l('Estimate projected spacing','估算双球投影间距'),
  l('Left, a cut through the fitted fringe normal. Right, the error across all '+planePixels.length+' valid samples in the plane. The minimum gives the spacing.','左图按拟合的条纹法线方向取样。右图使用平面内全部 '+planePixels.length+' 个有效采样点计算误差，最小值对应拟合间距。'),
  l('Fitted normal · ','拟合条纹法线 · ')+(fitPair.phi*180/Math.PI).toFixed(2)+'°  /  '+l('0.5 nm steps · synthetic','步长 0.5 nm · 合成数据'),marks,base);
}
const charts=[jaws,fee,fee,fee,fee,fee,fee,filters,filters,jaws,focus,focus,focus,sample,sample,sample,sample,sample,patterns,patterns,patterns,patterns,fit];
export function cxiPlot(id,s,lang='en'){
 return charts[s.i](s,(en,zh)=>lang==='zh'?zh:en);
}
