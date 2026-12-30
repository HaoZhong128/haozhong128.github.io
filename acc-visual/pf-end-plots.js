import {chart,label,line,dot,teal,blue,violet,orange,navy,grey,hot} from './facility-chart.js';
import {PF as G,fringe,signalAt,offset,idx,measure,temperature,readAt,heat} from './pf-end.js';
import {lerp,clamp} from './pf-time.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:(a?.svg||'')+svg});
const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const rect=(x,y,w,h,c,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>';
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);

const sim=l=>l('Synthetic water field · illustrative dimensions','合成水温场 · 尺寸示意');
const color=t=>'rgb('+heat(t).join(',')+')';
const pos=l=>l('Transverse position / mm','横向位置 / mm');
const path=(a,fn,c,dash='none')=>line(sequence(G.n,(_,j)=>[a.X(G.coord(j)),a.Y(fn(j))]),c,2.25,dash);
function optics(s,l){
 const {t,i}=s;
 if(i<2||i===4||i===5||i===6){
  const a=chart([-20,-10,0,10,20],[-20,-10,0,10,20],l('Horizontal / mm','水平 / mm'),l('Vertical / mm','竖直 / mm'));
  const factor=i===6?1+t*2.95:1,w=4*factor;
  const g=rect(a.X(-w),a.Y(20),a.X(w)-a.X(-w),149,teal,.19)+bar(a,-4,-20,-4,20,teal,1.35,'4 3')+bar(a,4,-20,4,20,teal,1.35,'4 3');
  return output(a,l('Beam footprint','光斑截面'),i===6?l('The asymmetric cut expands the horizontal strip beyond the original dashed edges.','非对称切割使水平光斑展宽，越过原来的虚线边界。'):l('The tall window matches the fan from the vertical wiggler. Horizontal and vertical scales differ in this plot.','高而窄的窗口匹配竖直光扇。图中横向与竖直方向的刻度比例不同。'),
   i===6?l('Illustrative magnification · 3.95×','示意放大倍率 · 3.95×'):'BL-14C · 40 mm (V) × 8 mm (H)',g+bar(a,-w,0,w,0,orange,2.3));
 }
 if(i===2||i===3){
  const a=chart([12,16,20,24,28],[5,8,11,14,17],l('Photon energy / keV','光子能量 / keV'),l('Bragg angle / °','布拉格角 / °'));
  const bragg=x=>Math.asin(1.239841984/(x*2*G.d220))*180/Math.PI;
  return output(a,l('Bragg condition','布拉格条件'),l('For 17.8 keV X-rays, one Si(220) reflection turns the beam through twice the marked angle.','对 17.8 keV X 射线，Si(220) 单次反射产生的偏转角为所标角度的两倍。'),'2d sin θ = λ',a.curve(bragg,teal)+a.cursor(G.E,bragg(G.E),orange));
 }
 if(i===13){
  const a=chart([0,60,120,180,240,300,360],[0,.25,.5,.75,1],l('Phase difference / °','相位差 / °'),l('Output fraction','输出份额'));
  const f=q=>fringe(q*Math.PI/180),x=360*s.t;
  return output(a,l('Two complementary outputs','两个互补出口'),l('Gold is the imaging port. Blue is the feedback port. In this lossless example the fractions add to one.','金色为成像出口，蓝色为反馈出口。在忽略损失的示例中，两路份额相加为一。'),l('Illustrative phase scan · contrast 0.68','示例相移扫描 · 可见度 0.68'),a.curve(f,orange)+a.curve(q=>1-f(q),blue)+a.cursor(x,s.output,orange)+pt(a,x,1-s.output,blue,5.5));
 }
 if(i===7||i===8||i===11||i===12){
  const x=p=>97+(p[0]-G.S[0])*855,y=p=>62+(p[2]-G.S[2])*1360;
  const point=p=>[x(p),y(p)];
  let g=line([G.S,G.M1,G.A].map(point),teal,3.1)+line([G.S,G.M2,G.A].map(point),violet,3.1);
  for(const [p,n]of [[G.S,'S'],[G.M1,'M₁'],[G.M2,'M₂'],[G.A,'A']]){
   g+=line([[x(p)+6,y(p)-23],[x(p)-6,y(p)+23]],navy,4.5)+label(x(p),y(p)+(y(p)>110?49:-32),n);
  }
  g+=dot(...point(G.sample),orange,8)+label(x(G.sample),127,l('Water','水管'));
  g+=dot(...point(G.ref),violet,7)+label(x(G.ref),38,l('Wedge','光楔'));
  return output(null,l('Two equal geometric paths','两臂几何长度相等'),l('Each arm traverses one straight section and one inclined section. Both meet on the last wafer.','两臂分别走过一段水平光路和一段倾斜光路，在最后一片硅晶体处会合。'),l('Horizontal plane · angular separation enlarged','水平面示意 · 两臂夹角放大'),g);
 }
 if(i===9||i===10){
  const a=chart([0,10,20,30,40],[0,1.5,3,4.5,6],l('Equivalent mean ΔT / °C','等效平均温升 / °C'),l('Phase change / rad','相位变化 / rad'));
  const phi=x=>x*G.conversion*10,sample=s.level*measure().phase[offset(0,G.plane,26)];
  return output(a,l('Thermal expansion and phase','热膨胀与相位'),l('At fixed composition the electron density falls as water expands. The line represents a uniformly heated 10 mm path.','成分固定时，水膨胀会使电子密度下降。图中假设 10 mm 水层均匀升温。'),
   'Δφ = −rₑ λ ∫Δnₑ dl',a.curve(phi,teal)+a.cursor(sample/phi(1),sample,orange));
 }
 if(i===14){
  const a=chart([0,.25,.5,.75,1],[-1,-.5,0,.5,1],l('Time / relative units','相对时间'),l('Drift / relative units','相对漂移'));
  const h=x=>Math.sin(4*Math.PI*x),g=x=>h(x)*Math.exp(-3.1*x);
  return output(a,l('Stabilize the analyzer','稳定分析晶片'),l('The feedback camera detects fringe motion. Teal shows the reduced motion after correcting the crystal angle.','反馈相机检测条纹运动。青线显示校正晶体角度后减小的漂移。'),l('Schematic response · no measured stability data','响应示意 · 非实测稳定性数据'),a.curve(h,orange)+a.curve(g,teal)+a.cursor(t,g(t)));
 }
 const a=chart([-6,-3,0,3,6],[-6,-3,0,3,6],l('Input coordinate / mm','输入坐标 / mm'),l('CCD coordinate / mm','CCD 坐标 / mm'));
 const v=x=>x/1.4,x=12*t-6;
 return output(a,l('Match the fibre taper to the CCD','光纤束与 CCD 匹配'),l('A smaller image fits the CCD. The 9 µm sensor pitch corresponds to about 12.5 µm at the input.','光纤束把图像缩小。CCD 上 9 µm 的像元间距，对应输入端约 12.5 µm。'),l('GOS scintillator · 30 µm','GOS 闪烁层 · 30 µm'),a.curve(v,blue)+a.cursor(x,v(x),orange));
}

let sino;
function map(v){
 if(!sino){
  const bin=Array(35).fill(''),p=measure().phase;
  for(let y=0;y<50;y++)for(let x=0;x<52;x++){
   const c=Math.round(34*clamp(p[offset(y*10,G.plane,x)]/5));
   bin[c]+='M'+(93+9*x)+' '+(27+3*y)+'h9v3h-9z';
  }
  sino=bin.map((d,j)=>'<path fill="'+color(j/34)+'" d="'+d+'"/>').join('');
  for(let j=0;j<30;j++)sino+=rect(594,172-5*j,17,5,color(j/29));
  sino+=label(640,44,'5 rad')+label(637,178,'0')+label(57,41,'0°')+label(50,175,'360°');
 }
 const y=27+v*150/500;
 return sino+line([[93,y],[561,y]],'#ffffff',1.35)+label(327,202,'−6.5 mm     ←      0      →     +6.5 mm');
}
function thermography(s,l){
 const {t,i,frame,view,row}=s,R=measure(),c=offset(0,G.plane,26),z=R.phase[c],base=G.phaseBias(26,G.plane);
 if(i<=21){
  const a=chart([0,60,120,180,240,300,360],[0,.25,.5,.75,1],l('Wedge phase / °','光楔相移 / °'),l('Relative intensity','相对强度'));
  const scan=(x,hot)=>fringe(base+x*Math.PI/180+(hot?z:0));
  let g=a.curve(x=>scan(x,false),blue)+a.curve(x=>scan(x,true),orange);
  for(let j=0;j<3;j++)g+=pt(a,j*120,scan(j*120,i!==18),j===frame?teal:navy,j===frame?6.7:3.8);
  return output(a,l('One pixel, three phase steps','一个像元，三次相移'),l('Blue is the cold reference. Orange is the heated tube. Compare the three intensities at the same wedge positions.','蓝线为冷水，橙线为加热后的水。在同样的三个楔片位置比较强度。'),sim(l),g);
 }
 if(i===22||i===23){
  const a=chart([-6,-3,0,3,6],[-4,-2,0,2,4,6],pos(l),l('Phase difference / rad','相位差 / rad'));
  const u=offset(0,G.plane),p=s.column;
  const g=path(a,j=>R.wrapped[u+j],violet)+(i===23?path(a,j=>R.phase[u+j],teal):'');
  return output(a,l('Continuous phase from three intensities','由三次强度恢复连续相位'),l('Violet wraps at ±π. The continuous curve adds 2π at jumps across this boundary.','紫线在 ±π 处折返。展开时在跨越边界处补回 2π，恢复连续曲线。'),l('Sample row 1.75 mm below the top','距顶部 1.75 mm 的一行'),g+pt(a,G.coord(p),(i===22?R.wrapped:R.phase)[u+p],orange,6));
 }
 if(i===24||i===25)return output(null,l('Phase projections over one turn','一整圈相位投影'),l('The white line marks the current view. A half-turn gives the same projection with its columns reversed.','白线标出当前角度。样品转过半圈后，同一投影的左右顺序颠倒。'),l('500 views · every tenth row shown','500 个角度 · 每隔十行显示一行'),map(view));

 if(i===26){
  const a=chart([-6,-3,0,3,6],[-50,-25,0,25,50],pos(l),l('Filter output / °C','滤波输出 / °C'));
  const u=offset(0,G.plane),v=Math.round(t*(G.n-1));
  return output(a,l('Sharpen the projection','增强投影边缘'),l('The filter generates positive and negative weights. Adding all the views recovers the local temperature.','斜坡滤波产生正负权重。累加各角度的贡献才能得到局部温度。'),'Ram-Lak',path(a,j=>R.filtered[u+j],teal)+pt(a,G.coord(v),R.filtered[u+v],orange,5));
 }
 if(i===27||i===28){
  const a=chart([-6,-3,0,3,6],[0,20,40,60,80],pos(l),l('Temperature / °C','温度 / °C'));
  const temp=j=>i===27?G.origin+R.steps[s.pass][idx(j,26)]:readAt(j,26,row);
  return output(a,l('Reconstruct a diameter','重建一条直径上的温度'),l('Orange shows the synthetic input. Teal is the recovered profile. Finite sampling softens the edges of the tube.','橙线为合成输入，青线为反演结果。有限采样会使管壁边界变得平缓。'),l('50 angles for live backprojection','实时反投影取 50 个角度'),path(a,j=>temperature(j,26,row),orange,'5 4')+path(a,temp,teal));
 }
 const a=chart([0,2,4,6,8,10,12],[20,30,40,50,60],l('Depth below heater / mm','距加热端深度 / mm'),l('Center temperature / °C','管心温度 / °C'));
 const curve=fn=>sequence(G.rows,(_,j)=>[a.X(G.depth(j)),a.Y(fn(26,26,j))]);
 const g=curve(readAt);
 return output(a,l('How heat falls with depth','温度随深度的变化'),l('The input is the dashed orange curve. The teal points come from reconstructed slices. The model assumes a constant expansion coefficient.','橙色虚线表示输入，青点来自逐层反演。模型采用恒定的体膨胀系数。'),sim(l),line(curve(temperature),orange,2.7,'5 4')+g.map((p,j)=>dot(...p,j===row?hot:teal,j===row?6:3.2)).join(''));
}
export function endPlot(stage,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 return (s.i<18?optics:thermography)(s,l);
}

