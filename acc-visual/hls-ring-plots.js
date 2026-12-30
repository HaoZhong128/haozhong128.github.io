import {chart,label,line,dot,teal,orange,blue,grey,violet,navy} from './facility-chart.js';
import {C,half,ring,lattice} from './hls-orbit.js';
import {clamp,rad,ease} from './hls-time.js';
import {RF,rho,arc,pair,sext,button,lenses,sectorD,sextStrength,ringReadings,turnLoss,cavityVoltage,bunchWidth,density} from './hls-ring.js';
export function ringPlot(id,s,lang='en'){
 if(!s)return null;
 const l=(a,b)=>lang==='zh'?b:a;
 const local=l('Orbit coordinate / m','沿环位置 / m'),distance=l('Distance / m','行程 / m'),sim=l('Illustrative optics','示意光学模型');
 const panel=(a,b,title,description,note=sim)=>({title,description,note,svg:'<g class="hls-axes">'+a.svg+'</g>'+b});
 const tick=(a,x,c=grey)=>line([[a.X(x),40],[a.X(x),193]],c,1.5,'4 4');
 const trace=(a,x,y,c)=>dot(a.X(x),a.Y(y),c,5.2);
 if(id==='ringOrbit'){
  const a=chart([0,20,40,60,80],[0,70,140,210,280],distance,l('Travel time / ns','已过时间 / ns'));
  return panel(a,tick(a,C)+a.curve(x=>x/.299792458,blue)+a.cursor(s.progress,s.elapsed)+label(a.X(C)-8,58,l('One turn','一圈'),navy,'end'),l('A turn takes 220.6 ns','一圈约 220.6 纳秒'),l('The clock crosses the dashed line after one complete turn. At 800 MeV the orbital speed is extremely close to the speed of light.','虚线处恰好走完一圈。800 兆电子伏的电子以极接近光速的速度绕环运行。'),l('Time calculated from 66.13 m','由 66.13 米周长换算'));
 }
 if(id==='ringDipole'){
  const a=chart([0,.425,.85,1.275,1.7],[0,15,30,45],l('Distance in dipole / m','弯铁内行程 / m'),l('Deflection / °','偏转角 / °'));
  return panel(a,a.curve(x=>x/rho/rad,blue)+a.cursor(1.7*s.bend,s.angle),l('Turn angle grows along the arc','偏转角随弧长增加'),l('The accumulated angle is the arc length divided by the bending radius. Eight sectors of 45° close the orbit.','已偏转角等于弧长除以弯曲半径。每块弯铁转过 45°，八块恰好闭合一圈。'),l('Uniform sector field','均匀扇形磁场'));
 }
 if(id==='ringFan'){
  const a=chart([0,5,10,15,20,22.5],[0,45,90,135,180],l('Turn after magnet centre / °','过弯铁中心后的转角 / °'),l('Departure from the tangent / mm','偏离切线 / mm'));
  const gap=t=>1000*rho*(1-Math.cos(t*rad)),t=clamp(s.angle-22.5,0,22.5);
  return panel(a,a.curve(gap,blue)+a.cursor(t,gap(t),orange),l('Where the paths separate','光与电子从哪里分开'),l('Use the ray emitted at the centre as a straight reference. The perpendicular separation of the electron from that ray grows as ρ(1 − cos θ).','以弯铁中点发出的光线为基准。电子到这条切线的垂直距离按 ρ(1 − cos θ) 增长。'),l('Circular arc and tangent','圆弧与切线'));
 }
 if(id==='ringQuad'||id==='ringDoublet'){
  const a=chart([13.1,13.4,13.7,14,14.3,14.6],[0,.4,.8,1.2,1.6],local,l('Beam edge / input offset','束流边缘 / 初始离轴量'));
  const body=pair.map(p=>tick(a,p)).join('')+a.curve(x=>lenses(x)[0],orange)+a.curve(x=>lenses(x)[1],teal)+tick(a,s.s,blue)+trace(a,s.s,s.magnification[0],orange)+trace(a,s.s,s.magnification[1],teal);
  return panel(a,body,id==='ringQuad'?l('One magnet, two signs','同一块磁铁，两种偏转方向'):l('A second lens changes the slope','第二片透镜改变斜率'),
   id==='ringQuad'?l('Orange tracks a horizontal edge and teal a vertical edge. The first dashed line marks the thin-lens kick on two initially parallel rays.','橙色表示水平边缘，青绿色表示竖直边缘。两条光学轨迹初始平行，在第一条虚线处受到薄透镜偏转。'):l('At the second lens the horizontal edge is farther from the centre and receives a stronger inward kick. The plotted heights are relative to the incident offset.','到达第二块磁铁时，水平边缘离轴更远，受到更强的向内偏转。纵轴取离轴量与入口值的比。'));
 }
 if(id==='ringDispersion'){
  const a=chart([14,16,18,20,22,23],[-14,-7,0,7,14],local,l('Dispersive offset / mm','色散引起的偏移 / mm'));
  return panel(a,a.curve(x=>sectorD(x)*10,orange)+a.curve(x=>-sectorD(x)*10,teal)+tick(a,s.s,blue)+trace(a,s.s,10*s.spread,orange)+trace(a,s.s,-10*s.spread,teal),
   l('Separate two momentum slices','分开两组不同动量的电子'),l('The local example starts with zero dispersion. The two groups differ from the reference momentum by ±1%. At a given position their displacement is D times the relative momentum error.','局部算例从零色散开始，两组动量相对参考值分别偏差 ±1%。在同一位置，离轴量等于色散函数 D 乘相对动量偏差。'),l('Sector and thin lens · local example','扇形弯铁与薄透镜 · 局部算例'));
 }
 if(id==='ringSextupole'){
  const a=chart([-1,-.5,0,.5,1],[.77,.775,.78,.785,.79],l('Momentum error / %','相对动量偏差 / %'),l('Effective focusing strength / m⁻¹','等效聚焦强度 / m⁻¹'));
  const g=p=>sextStrength(p/100,s.correction);
  return panel(a,a.curve(p=>sextStrength(p/100,0),grey)+a.curve(g,violet)+trace(a,-1,g(-1),teal)+trace(a,1,g(1),orange),
   l('Match the local focusing strengths','让局部聚焦强度接近'),l('Grey shows the uncorrected model. The sextupole adds a local gradient proportional to the displaced orbit Dδ. The ideal correction makes the slopes match here. A whole ring requires many such magnets.','灰线为未校正模型。六极场在离轴位置产生正比于 Dδ 的局部梯度。理想补偿使这里的聚焦强度趋于一致，全环还要靠多块磁铁配合。'),l('Linearized feed-down · local only','局部线性近似'));
 }
 if(id==='ringButtons'){
  const a=chart([23.5,24.5,25.5,26.5,27],[0,15,30,45,60],local,l('Integrated electrode signal / %','两侧感应信号积分 / %'));
  const signal=(x,j)=>50*(1+j*s.pickup/10)*ease(x,button-.095,button+.095);
  return panel(a,tick(a,s.s,blue)+[1,-1].map(j=>a.curve(x=>signal(x,j),j===1?orange:teal,2,301)+trace(a,s.s,signal(s.s,j),j===1?orange:teal)).join(''),
   l('A small left–right difference','左右两侧的小差值'),l('Compare the total charge sensed on the right in orange and on the left in teal. Their difference divided by their sum gives a normalized displacement. A 10 mm calibration scale is used here.','橙色表示右侧电极积分，青绿色表示左侧。两组信号之差除以它们的和，得到归一化偏移。这里用 10 毫米作为标定系数。'),l('Illustrative button calibration','电极标定示例'));
 }
 if(id==='ringFeedback'){
  const a=chart([1,8,16,24,32],[-.6,-.3,0,.3,.6],l('BPM index','位置探头编号'),l('Horizontal orbit error / mm','水平闭轨偏差 / mm'));
  const pts=arr=>arr.map((y,j)=>[a.X(j+1),a.Y(y)]),now=pts(s.orbit);
  return panel(a,line(pts(ringReadings(0)),grey,2)+line(now,teal)+now.map(([x,y])=>dot(x,y,blue,3.1)).join(''),
   l('Correct the whole orbit together','全环联动校正'),l('Grey marks the initial errors. Each simulated correction uses a 32 × 32 response matrix to reduce the errors together. Markers show the residual after applying the new settings.','灰线记录初始偏差。每次模拟校正都使用 32 × 32 响应矩阵，联合减小各点误差。蓝点是修正后的残差。'),l('Simulated errors and smooth optics','模拟误差与平滑聚焦近似'));
 }
 if(id==='ringLoss'){
  const a=chart([0,16.53,33.07,49.6,66.13],[-18,-12,-6,0],distance,l('Energy change / keV','能量变化 / keV'));
  return panel(a,a.curve(x=>-turnLoss(x),blue,2.6,420)+a.cursor(s.lossDistance,s.error,orange),l('One drop per bend','一块弯铁，一个台阶'),l('Each identical bend contributes about 2.09 keV of the 16.73 keV lost in one turn. The reference is 800 MeV and the vertical scale resolves only the tiny change.','八块相同弯铁各贡献约 2.09 千电子伏，每圈合计 16.73 千电子伏。纵轴只取与 800 兆电子伏参考值的微小差量。'),l('Dipoles only · no insertion-device loss','仅计弯铁辐射能损'));
 }
 if(id==='ringMainRF'||id==='ringHarmonic'){
  const main=id==='ringMainRF',a=chart([-30,-15,0,15,30],[-150,-75,0,75,150],l('Timing offset in RF degrees / °','相对到达相位 / °'),l('Accelerating voltage / kV','加速电压 / kV'));
  const curves=main?'':a.curve(x=>cavityVoltage(x*rad,0),grey)+a.curve(x=>RF.maxH*s.harmonic*Math.sin(4*x*rad),violet,1.9);
  return panel(a,curves+a.curve(x=>cavityVoltage(x*rad,s.harmonic),blue)+trace(a,0,RF.loss,teal)+a.cursor(s.phase/rad,s.voltage,orange),
   main?l('Which voltage does the electron see?','电子经过时能看到多大电压？'):l('Flatten the slope near the bunch centre','减小束团中心附近的电压斜率'),
   main?l('The marker compares arrival phases. The synchronous electron samples 16.73 kV at the green dot even though the cavity voltage peaks at 250 kV.','移动标记比较不同到达相位。虽然示例峰值电压为 250 千伏，同步电子在绿色点只采样到 16.73 千伏。'):l('Grey shows the main cavity and violet the harmonic voltage. The blue sum has a smaller restoring slope while its centre stays at the energy-balance point.','灰线是主腔电压，紫线是谐波电压。两者叠加后的蓝线恢复斜率较小，中心仍通过补偿能损的工作点。'),l('Ideal phase relation · example voltages','理想相位关系 · 示例电压'));
 }
 if(id==='ringLength'){
  const a=chart([-90,-45,0,45,90],[0,10,20,30],l('Longitudinal coordinate / mm','束内纵向坐标 / mm'),l('Normalized line density / m⁻¹','归一化线密度 / m⁻¹'));
  return panel(a,a.curve(x=>1000*density(x,14.8),grey)+a.curve(x=>1000*density(x,s.width),blue)+trace(a,0,1000*density(0,s.width),teal),
   l('A lower peak at the same area','面积相同，峰值降低'),l('Grey shows the original bunch. In this small-amplitude approximation the rms length varies inversely with the square root of the restoring slope magnitude. Each curve has unit area.','灰线是原始束团。小振幅近似下，均方根束长与恢复斜率绝对值的平方根成反比。两条曲线都归一化到相同面积。'),l('Gaussian model · fixed energy spread','高斯近似 · 固定能散'));
 }
 if(id!=='ringToSource')return null;
 const start=C-half+.95,n=C+half-start,a=chart([0,4,8,12,n], [0,30,60,90],distance,l('Heading in plan view / °','俯视图中前进方向 / °'));
 const heading=x=>{const [dx,,dz]=ring.dir(start+x);return clamp(Math.atan2(dz,dx)/rad,0,90);};
 return panel(a,a.curve(heading,blue,2.5,290)+a.cursor(s.progress-start,heading(s.progress-start)),l('Align the bunch with the light source','束流与出光方向对齐'),
  l('Two 45° bends rotate the beam direction from the RF straight to the BL03U axis. A flat section on the graph indicates a straight path.','从射频直线节到 BL03U 轴线，两块弯铁各改变 45° 方向。图上的水平部分表示束流沿直线前进。'),l('Direction from the ring geometry','由储存环几何计算'));
}
