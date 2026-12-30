import {RIXS,mirrorX,diffraction,detectorShift,lossAt,observedWidth,collectFrame,densityAt} from './diamond-rixs.js';
const n=v=>+v.toFixed(2),deep='#173c5c',teal='#007e7a',orange='#bc6505',violet='#7441b6',grid='#d3e1ed',grey='#526f84',blue='#1268b1';
const seq=(count,fn)=>Array.from({length:count},(_,i)=>fn(i));
const text=(x,y,s,c=grey,a='start',size=14,bold=false)=>'<text x="'+n(x)+'" y="'+n(y)+'" text-anchor="'+a+'" style="fill:'+c+';font-size:'+size+'px;font-weight:'+(bold?650:450)+'">'+s+'</text>';
const path=(points,c=grid,w=1,dash='none')=>points.length<2?'':'<polyline fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" stroke-linejoin="round" stroke-linecap="round" points="'+points.map(p=>p.map(n).join(',')).join(' ')+'"/>';
const line=(a,b,c,w,d)=>path([a,b],c,w,d);
const dot=(x,y,c,r=5,stroke='#fff')=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="1.4"/>';
function readings(data){
 let s='<rect x="478" y="10" width="222" height="224" rx="11" fill="#e9f2f8"/>';
 for(const [i,[k,v,c]] of data.entries()){
  const y=34+72*i;
  if(i)s+=line([495,y-17],[682,y-17],'#c3d7e6');
  s+=text(495,y,k)+text(495,y+27,v,c||deep,'start',17,true);
 }
 return s;
}
function graph(xs,ys,h,v){
 const x=u=>59+379*(u-xs[0])/(xs.at(-1)-xs[0]),y=u=>185-149*(u-ys[0])/(ys.at(-1)-ys[0]);
 let svg=text(58,19,v,deep,'start',14,true)+text(249,234,h,deep,'middle');
 for(const a of xs)svg+=line([x(a),36],[x(a),185])+text(x(a),207,a,grey,'middle');
 for(const a of ys)svg+=line([59,y(a)],[438,y(a)])+text(50,y(a)+4,a,grey,'end');
 return {x,y,svg};
}
function arrow(a,b,color){
 const phi=Math.atan2(b[1]-a[1],b[0]-a[0]),wing=t=>[b[0]-10*Math.cos(phi+t),b[1]-10*Math.sin(phi+t)];
 return line(a,b,color,2)+path([wing(.5),b,wing(-.5)],color,2);
}
export function rixsPlot(id,s,lang){
 const l=(en,zh)=>lang==='zh'?zh:en,{f,angle,width,count,cursor,row,phase}=s;
 let title,description,note,svg='';
 const xAxis=l('Energy loss / meV','能量损失 / meV'),rows=l('Display row y','显示行 y');
 const angleNote=l('Reference geometry at 930 eV','930 eV 参考几何');
 const losses=[-80,-20,40,100,160,220];
 if(id==='crystal'){
  title=l('The illuminated copper site','光斑照到的铜位点');
  description=l('A small patch of the CuO₂ plane is enlarged. Oxygen atoms connect neighbouring copper sites.','放大铜氧平面的一小片区域，氧原子连接相邻的铜位点。');
  note=l('Bi₂Sr₂₋ₓLaₓCuO₆₊δ · x = 0.6 · schematic','Bi₂Sr₂₋ₓLaₓCuO₆₊δ · x = 0.6 · 示意');
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   const x=259+91*a,y=121+86*b;
   if(a<1)svg+=line([x,y],[x+91,y],grid,4)+dot(x+45.5,y,teal,7);
   if(b<1)svg+=line([x,y],[x,y+86],grid,4)+dot(x,y+43,teal,7);
   svg+=dot(x,y,orange,a||b?10:14);
  }
  svg+=dot(259,121,'none',n(65-41*s.travel),blue)+line([31,159],[243,124],orange,1.7,'4 3');
  svg+=dot(31+212*f,159-35*f,orange,5)+text(24,184,'930 eV',orange)+text(277,110,'Cu',orange)+text(319,113,'O',teal);
  svg+=readings([[l('Resonant site','共振位点'),'Cu L₃',orange],[l('Local coordination','局域配位'),'CuO₄',teal],[l('Incident energy','入射能量'),'930.000 eV',orange]]);
 }else if(id==='resonance'||id==='elastic'||id==='phonon'){
  const incident=phase==='incident',core=phase==='core',out=phase==='emitted';
  title=l('One absorption, one emission','一次吸收，一次发射');
  description=l('The open circle is a core hole. A 3d electron fills it. The energy difference between the two photons stays in the crystal.','空心圆表示芯空穴。一个 3d 电子填补空穴，入射与出射光子的能量差留在晶体中。');
  note=l('Energy levels are schematic','能级间距为示意');
  const y=incident?172:core?58:172;
  svg+=text(88,62,'3d',deep,'end',17,true)+text(88,177,'2p₃⁄₂',deep,'end',17,true);
  for(const h of [58,172])svg+=line([104,h],[400,h],deep,2.5);
  svg+=dot(246,172,'white',10,orange)+dot(246,y,blue,8);
  if(!incident)svg+=arrow([207,161],[207,71],orange);
  if(out)svg+=arrow([285,71],[285,161],s.loss?violet:teal);
  if(incident)svg+=dot(112+105*f/.32,148-75*f/.32,orange);
  if(out)svg+=dot(288+114*(f-.59)/.41,91+43*(f-.59)/.41,s.loss?violet:teal);
  svg+=text(250,29,incident?l('Incoming photon','入射光子'):core?l('Core hole','芯空穴'):l('Radiative decay','辐射退激'),deep,'middle',15,true);
  for(const sign of [-1,1]){
   const d=sign*(68+s.vibration*14);
   svg+=line([246,215],[246+d,215],grid,4)+dot(246+d,215,teal,7);
  }
  svg+=dot(246,215,orange,10)+readings([['Eᵢ','930.000 eV',orange],['E𝒻',out?s.energy.toFixed(3)+' eV':'—',s.loss?violet:teal],['Eᵢ − E𝒻',out?s.loss+' meV':'—',orange]]);
 }else if(id==='arm'){
  title=l('Angle selects momentum transfer','散射角决定动量转移');
  description=l('For elastic scattering both wavevectors have equal length. The purple chord runs from the tip of k𝒻 to the tip of kᵢ. It grows as the arm opens.','弹性散射中两根波矢等长。紫色箭头从散射波矢末端指向入射波矢末端，夹角越大，动量转移越大。');
  note='q = kᵢ − k𝒻     ·     |q| = 2k sin θ';
  const p=[210,187],point=(a,r)=>[p[0]+r*Math.cos(a*Math.PI/180),p[1]-r*Math.sin(a*Math.PI/180)];
  const b=point(0,133),c=point(angle,133);
  svg=line([57,187],[431,187],grey,1.5,'5 4')+path(seq(61,i=>point(i*angle/60,42)),orange,2);
  svg+=arrow(p,b,orange)+arrow(p,c,teal)+arrow(c,b,violet)+dot(...p,deep,4);
  svg+=text(275,212,'kᵢ',orange)+text(c[0]-17,c[1]+5,'k𝒻',teal)+text((b[0]+c[0])/2+13,(b[1]+c[1])/2-6,'q',violet)+text(...point(.51*angle,59),'2θ',orange);
  svg+=readings([['2θ',angle.toFixed(1)+'°',orange],['kᵢ = k𝒻',s.momentum.ki.toFixed(3)+' Å⁻¹',teal],['|q|',s.momentum.q.toFixed(3)+' Å⁻¹',violet]]);
 }else if(id==='collect'){
  title=l('Two strips, one collecting geometry','两条光带，同一收光原理');
  description=l('A ray from the focus of a parabola leaves parallel to its axis. The two mirrors redirect opposite sides of the fan.','从抛物线焦点发出的光经反射后与轴平行。两块收光镜分别接收散射扇的左右两侧。');
  note=l('Plan view · transverse offsets enlarged','俯视图 · 横向偏移已放大');
  const {x,y,svg:g}=graph([0,55,150,245,320],[-16,-8,0,8,16],l('Distance from sample / mm','距样品 / mm'),l('Lateral position / mm','横向位置 / mm'));
  svg=g;
  for(const sign of [-1,1]){
   const u=z=>[x(1000*z),y(sign*1000*mirrorX(z))];
   svg+=path(seq(51,i=>u(.055+i*.19/50)),deep,4)+path([[x(0),y(0)],u(cursor),[x(320),u(cursor)[1]]],teal,2);
   svg+=dot(...u(cursor),orange);
  }
  svg+=readings([[l('Reflection point','反射位置'),(cursor*1000).toFixed(1)+' mm'],[l('Offset','横向偏移'),'±'+(1000*mirrorX(cursor)).toFixed(2)+' mm',teal],[l('Grazing angle','掠入射角'),(90/Math.PI*Math.atan2(mirrorX(cursor),cursor)).toFixed(2)+'°',orange]]);
 }else if(id==='analyser'){
  title=l('Groove density varies along SVLS2','SVLS2 的刻线密度沿镜长变化');
  description=l('The marker traverses the 190 mm ruled length. Density is the number of grooves per millimetre at that position.','标记沿 190 mm 长的刻线区域移动。密度表示该处每毫米的刻线数。');
  note=l('Zhou et al. (2022) · Table 5','Zhou 等（2022）· 表 5');
  const {x,y,svg:g}=graph([-95,-50,0,50,95],[2675,2685,2695,2705,2715],l('Tangential position / mm','切向位置 / mm'),l('Grooves / mm','刻线数 / mm'));
  svg=g+path(seq(191,i=>[x(i-95),y(densityAt((i-95)/1000))]),teal,2.5)+dot(x(1000*cursor),y(densityAt(cursor)),orange,6);
  svg+=readings([[l('Position','位置'),(cursor*1000).toFixed(1)+' mm'],[l('Line density','刻线密度'),densityAt(cursor).toFixed(1)+' mm⁻¹',orange],[l('Curvature radius','曲率半径'),'94.36 m']]);
 }else if(id==='dispersion'||id==='camera'){
  const isCam=id==='camera',d=diffraction(57)-diffraction(0),u=s.probe;
  title=isCam?l('Project onto a tilted CCD','投影到倾斜的 CCD 上'):l('A tiny angular separation','微小的角度差');
  description=isCam?l('At 20° grazing incidence, a small transverse separation spreads over a longer distance on the sensor surface.','在 20° 掠入射下，两束光的横向间距在探测器表面投影为更长的距离。'):l('Distance from the elastic ray grows with the flight path. This plot gives the physical separation before projection onto the CCD.','相对弹性光线的偏移随传播距离增长。图中给出投影到 CCD 前的真实横向间距。');
  note=isCam?l('Physical pitch 13.5 μm · grid enlarged','实际像素间距 13.5 μm · 示意网格已放大'):angleNote;
  const {x,y,svg:g}=graph([0,2.7,5.4,8.1,10.8],isCam?[0,20,40,60,80]:[0,10,20,30],l('After grating / m','离光栅距离 / m'),isCam?l('Projected shift / µm','投影位移 / µm'):l('Transverse shift / µm','横向位移 / µm'));
  const a=isCam?detectorShift(57)/10.8:Math.tan(d);
  svg=g+line([x(0),y(0)],[x(10.8),y(0)],teal,2)+line([x(0),y(0)],[x(10.8),y(1e6*a*10.8)],violet,2.4);
  if(isCam){
   const b=Math.tan(d);
   svg+=line([x(0),y(0)],[x(10.8),y(10.8e6*b)],grey,1.9,'5 4')+dot(x(u),y(1e6*b*u),grey,4);
   svg+=text(430,y(10.8e6*b)-8,l('Normal incidence','正入射'),grey,'end',13)+text(430,32,'γ = 20°',violet,'end',13);
  }
  svg+=dot(x(u),y(0),teal)+dot(x(u),y(1e6*a*u),violet)+readings([['Δβ',(d*1e6).toFixed(3)+' µrad'],[l('Distance','传播距离'),u.toFixed(2)+' m'],[isCam?l('Projected shift','投影位移'):l('Separation','光束间距'),(a*u*1e6).toFixed(1)+' µm',orange]]);
 }else if(id==='calibrate'){
  title=l('From row number to energy loss','从行号到能量损失');
  description=l('The centres are continuous coordinates. A peak at 68.5 spans several integer bins on the display.','峰心坐标可以是小数，中心为 68.5 的峰分布在多个整数显示行中。');
  note=l('Illustrative scale, independent of physical pixel pitch','示例标定，与硬件像素间距分开表示');
  const {x,y,svg:g}=graph([0,40,80,120,150],losses,rows,xAxis);
  svg=g+line([x(0),y(-80)],[x(150),y(220)],deep,2)+line([x(row),y(-80)],[x(row),y(lossAt(row))],orange,1.5,'4 3');
  svg+=dot(x(40),y(0),teal)+dot(x(row),y(lossAt(row)),orange,6)+readings([['y₀','40',teal],['y − y₀',(row-40).toFixed(1)],['ΔE',lossAt(row).toFixed(1)+' meV',orange]]);
 }else{
  const accumulating=id==='events',res=id==='resolution',frame=collectFrame(width,count);
  title=accumulating?l('One exposure builds both lines','两个峰在一次曝光中形成'):res?l('Equal counts, different widths','固定计数，改变分辨率'):l('From two strips to one spectrum','从两条光带得到一条谱线');
  description=accumulating?l('Each hit increments one CCD cell and the corresponding energy bin. Both axes stay fixed.','每次命中增加一个 CCD 单元和对应能量区间的计数。两条坐标轴范围固定。'):res?l('The grey trace is the 35 meV reference. The instrument and intrinsic variances add. The phonon has an intrinsic σ of 4 meV here.','灰线是 35 meV 参考。仪器与本征展宽的方差相加，示例中声子的本征 σ 为 4 meV。'):l('The moving cursor shows the net count in each row after dark subtraction. Both optical paths contribute.','移动的标记显示每行扣除暗底后的净计数，两条收光路径均有贡献。');
  note=l('Synthetic events · fixed axes · 2 meV per bin','合成事件 · 固定坐标轴 · 每格 2 meV');
  const {x,y,svg:g}=graph(losses,[0,300,600,900,1200],xAxis,l('Net counts / bin','每格净计数'));
  const curve=(frame,c,w,n=RIXS.rows)=>path(seq(n,i=>[x(lossAt(i)),y(frame.spectrum[i])]),c,w);
  svg=g;
  for(const [e,c] of [[0,teal],[57,violet]])svg+=line([x(e),36],[x(e),185],c,1.2,'4 4')+text(x(e)+5,49,e+'',c);
  if(res)svg+=curve(collectFrame(35),'#93a9b9',2.6);
  svg+=curve(frame,blue,2.1,id==='spectrum'?row+1:RIXS.rows);
  const k=accumulating&&count?Math.floor(frame.hits[count-1]/RIXS.cols):row;
  if(!res&&count)svg+=dot(x(lossAt(k)),y(frame.spectrum[k]),orange);
  svg+=readings(res?[[l('FWHM','半高全宽'),width+' meV',blue],[l('Instrument σ','仪器响应 σ'),observedWidth(width,false).toFixed(1)+' meV'],[l('Accepted events','接收事件数'),String(count)]]:[[l('Recorded hits','命中总数'),String(count)],['ΔE',lossAt(k)+' meV'],[l('Net counts','净计数'),String(frame.spectrum[k]),orange]]);
 }
 return {title,description,note,svg};
}
