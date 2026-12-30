// Every trace uses the same state as the 3D scene. The axes remain fixed.
import {BO,SR,BTS,stations,cell,srOffset,achromat,ramp,orbitSize,storedCurrent,focusWave,optics,boExcursion} from './aus-rings.js';
import {ringReading} from './aus-rings-text.js';
import {lerp} from './aus-time.js';
const blue='#116bc4',red='#c6413e',teal='#00837c',purple='#794eba',ink='#244761',muted='#526d83',grid='#d7e5ef';
const q=x=>+x.toFixed(2),each=(a,fn)=>a.map(fn).join('');
const sample=(n,a,b,fn)=>Array.from({length:n+1},(_,i)=>fn(lerp(a,b,i/n)));
const rect=(x,y,w,h,c,r=2)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" fill="'+c+'" rx="'+r+'"/>';
const text=(x,y,t,c=muted,align='start',size=14,w=450)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-size:'+size+'px;font-weight:'+w+'">'+t+'</text>';
const line=(pts,c=grid,w=1.1,d='none')=>pts.length<2?'':'<polyline points="'+pts.map(p=>p.map(q).join(',')).join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+d+'" fill="none"/>';
const dot=(x,y,c,r=4)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width=".7"/>';
function axes(xt,yt,xLabel,yLabel,left=54,right=448){
 const x=t=>left+(right-left)*(t-xt[0])/(xt.at(-1)-xt[0]),y=t=>187-149*(t-yt[0])/(yt.at(-1)-yt[0]);
 const base=text(left,20,yLabel,ink,'start',14,620)+text((left+right)/2,235,xLabel,ink,'middle')+
  each(xt,t=>line([[x(t),38],[x(t),187]])+text(x(t),209,t,muted,'middle'))+
  each(yt,t=>line([[left,y(t)],[right,y(t)]])+text(left-9,y(t)+5,t,muted,'end'));
 return {x,y,base};
}
export function ringPlot(stage,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en;
 const rows=ringReading(stage,s,l),f=s.f;
 if(!rows)return null;
 function panel(title,description,note,base,fg){
  const info=rect(483,9,213,224,'#eaf2f7',11)+each(rows,([k,v],i)=>{
   const y=34+72*i;
   return (i?line([[500,y-18],[678,y-18]],'#ccdee9'):'')+text(500,y,k,muted,'start',13)+text(500,y+27,v,[blue,teal,ink][i],'start',18,650);
  });
  return {title,description,note,svg:'<g class="aus-axes">'+base+'</g>'+fg+'<g class="aus-readout">'+info+'</g>'};
 }

 const pi=Math.PI;
 const cross=(x,y,a,g,col)=>line([[x(a),38],[x(a),187]],'#90adc2',1.3,'3 4')+dot(x(a),y(g(a)),col,5);
 const curve=(x,y,a,b,g,col=blue,n=100)=>line(sample(n,a,b,u=>[x(u),y(g(u))]),col,2.4);
 const legend=(a,b,c=blue,d=teal)=>text(447,19,a,c,'end',14,600)+text(349,19,b,d,'end',14,600);
 if(stage==='combined'){
  const {x,y,base}=axes([1,3,5,7,9,10],[0,.5,1,1.5,2],l('Booster position / m','增强器位置 / m'),l('Relative width','相对束宽'));
  const h=u=>1-.488*focusWave(u),v=u=>2-h(u);
  const fg=each([4.1,5.8393,7.5786,9.3179],(a,j)=>rect(x(a)-19,39,38,147,j%2?'#e8f3fe':'#fcecef')+text(x(a),56,j%2?'BF':'BD',ink,'middle'))+
   curve(x,y,1.8,9.55,h)+curve(x,y,1.8,9.55,v,teal)+cross(x,y,s.u,h,blue)+dot(x(s.u),y(v(s.u)),teal,5)+legend('σx','σy');
  return panel(l('Alternating gradients','交替梯度'),l('Compare the horizontal and vertical beam envelopes at the highlighted position.','比较光标处水平和竖直两个方向的束流包络。'),l('The envelopes illustrate opposite focusing senses. They are not a fitted lattice solution.','包络表示相反的聚焦作用，未按实机光学参数拟合。'),base,fg);
 }
 if(stage==='boRF'){
  const {x,y,base}=axes([-1.2,-.6,0,.6,1.2],[-1,0,1],l('Distance from cavity centre / m','相对腔中心的距离 / m'),l('Force on an electron','电子受力 · 相对值'));
  const fg=each([-2,-1,0,1,2],j=>{
   const u=j*.3,a=(j%2?-1:1)*s.rfSign,b=y(a),c=a>=0?teal:purple;
   return rect(x(u)-15,Math.min(b,y(0)),30,Math.max(1,Math.abs(b-y(0))),c)+dot(x(u),y(1),teal,3);
  })+line([[x(s.x),38],[x(s.x),187]],blue,2)+dot(x(s.x),y(0),blue,5);
  return panel(l('Cross at the right instant','在合适的时刻过腔'),l('The five bars are simultaneous. The dots mark the forward force sampled at each gap centre.','五根柱表示同一时刻的力。圆点标出束团依次到达各间隙中心时采样到的前向力。'),l('Ideal crest crossing in π mode. Arrows and bars show force on a negative charge.','按 π 模理想峰值过腔演示。箭头与柱形都表示负电荷受到的力。'),base,fg);
 }
 if(stage==='ramp'){
  const {x,y,base}=axes([0,90,180,270,360,450],[0,1,2,3.2],l('Ramp time / ms','升能时间 / ms'),l('Energy and field','能量与磁场'));
  const a=t=>ramp(t/450).energy/1000,b=t=>ramp(t/450).bd;
  const fg=curve(x,y,0,450,a)+curve(x,y,0,450,b,teal)+cross(x,y,s.ms,a,blue)+dot(x(s.ms),y(s.bd),teal,5)+legend('E / GeV','BD / T');
  return panel(l('Field follows momentum','磁场跟随动量'),l('Bending radius stays fixed when momentum and dipole field rise together.','动量与弯转磁场成比例增加，弯转半径保持不变。'),l('Illustrative ramp to the storage energy. The BD field is scaled from the 3 GeV design value.','升能曲线示意匹配到储存能量的过程。BD 磁场由 3 GeV 设计值等比例换算。'),base,fg);
 }
 if(stage==='flatTop'){
  const {x,y,base}=axes([0,3,6,9,12,15],[0,25,50,75,100],l('First 15 ms at full energy','高能平台的前 15 毫秒'),l('Relative beam width / %','相对束宽 / %'));
  const w=t=>100*orbitSize(t),t=Math.min(s.ms,15);
  const fg=curve(x,y,0,15,w)+cross(x,y,t,w,blue)+line([[x(0),y(19)],[x(15),y(19)]],teal,1.6,'5 4')+text(x(14.5),y(28),l('Equilibrium','平衡束宽'),teal,'end');
  return panel(l('Damping at fixed energy','恒定能量下的阻尼'),l('Early passes are slowed down. The plot holds the first 15 ms while the clock runs to 150 ms.','起始阶段放慢演示。横轴固定展示平台前 15 毫秒，右侧计时继续至 150 毫秒。'),l('Illustrative width relaxing toward a finite floor, with the 3 GeV design time scale of 2.7 ms.','采用 3 GeV 设计阻尼时间尺度 2.7 毫秒，示意束宽趋向有限平衡值。'),base,fg);
 }
 if(stage==='bump'){
  const {x,y,base}=axes([-8,-4,0,4,8],[0,5,10,15,20],l('Distance from straight centre / m','距直段中心 / m'),l('Outward offset / mm','向外位移 / mm'));
  const path=u=>s.strength*boExcursion(BO.C/2+u);
  const fg=each(stations.boBump,(p,i)=>rect(x(p-BO.C/2)-3,39,6,147,'#e6dbf3')+text(x(p-BO.C/2),54,'K'+(i+1),purple,'middle',12))+
   line([[x(.26),y(18)],[x(1.78),y(18)]],red,4)+curve(x,y,-8,8,path)+dot(x(s.u-BO.C/2),y(s.mm),blue,5);
  return panel(l('Leave space before the blade','在切割片前保留间隙'),l('The slow bump brings the orbit close to the red blade without entering the transfer line.','慢凸轨让闭轨接近红色切割片，电子仍留在循环通道。'),l('The displacement is six times larger in the model. Longitudinal positions of the four trims are illustrative.','三维模型把横向位移放大六倍。四块凸轨磁铁的纵向站位为示意。'),base,fg);
 }
 if(stage==='extract'){
  const {x,y,base}=axes([-2.8,-2,-1,0,.4],[0,6,12,18,24,30],l('Distance from straight centre / m','距直段中心 / m'),l('Outward offset / mm','向外位移 / mm'));
  const path=u=>boExcursion(BO.C/2+u,true);
  const fg=rect(x(-1.86)-7,38,14,149,'#e9def7')+text(x(-1.86),58,l('Kick','快踢'),purple,'middle')+line([[x(-2.8),y(14.5)],[x(.4),y(14.5)]],teal,2,'4 4')+
   line([[x(.26),y(18)],[x(.4),y(18)]],red,4)+curve(x,y,-2.8,.26,path)+cross(x,y,Math.min(.26,s.x),path,blue);
  return panel(l('An angle becomes an offset','把角度差转化为位移'),l('Follow the extra drift displacement after the kick. The marker stops at the thin septum entrance.','快踢后出现额外的漂移位移。光标停在薄切割磁铁入口。'),l('The local estimate uses Δx ≈ Lθ and a schematic 2.12 m drift. The downstream turn is shown in 3D.','用 Δx ≈ Lθ 与示意漂移长度 2.12 米估算。后续偏转见三维模型。'),base,fg);
 }
 if(stage==='bts'){
  const {x,y,base}=axes([-24,-18,-12,-6,0],[12,18,24,30,36],l('Plan coordinate x / m','俯视坐标 x / m'),l('Plan coordinate −z / m','俯视坐标 −z / m'));
  const pt=m=>[x(BTS.at(m)[0]),y(-BTS.at(m)[2])];
  const track=line(sample(140,0,BTS.C,pt),muted,1.6,'4 3')+line(sample(104,0,s.m,pt),blue,2.6);
  const fg=track+each(BTS.bends,(b,i)=>{const [u,v]=pt(b.s);return dot(u,v,red,4.5)+text(u+11,v-4,'BA'+(i+1),ink);})+dot(...pt(s.m),blue,6);
  return panel(l('A one-way transfer','单向输运'),l('The four red points are bending magnets. The cursor follows the same path as the train.','四个红点标出主弯铁。光标与模型中的电子串沿同一条路径前进。'),l('Reconstructed from plan drawings. Bend centres and intervening drifts are approximate.','依据总装图重建，弯铁中心和中间漂移段位置为近似值。'),base,fg);
 }
 if(stage==='match'){
  const {x,y,base}=axes([0,20,40,60,80,100],[0,.5,1,1.5],l('Fraction of BTS / %','输运线进度 / %'),l('Relative width','相对束宽'));
  const h=a=>optics(a*BTS.C/100)*10,v=a=>optics(a*BTS.C/100+1.9)*10,t=100*s.m/BTS.C;
  const fg=each(BTS.quads,q=>rect(x(q.s/BTS.C*100)-1.6,39,3.2,147,'#d9e7f4'))+
   curve(x,y,0,100,h)+curve(x,y,0,100,v,teal)+cross(x,y,t,h,blue)+dot(x(t),y(v(t)),teal)+legend('σx','σy');
  return panel(l('Match both transverse planes','匹配两个横向平面'),l('The twelve narrow bands locate the quadrupoles. Compare horizontal and vertical widths at the cursor.','十二条细带标出四极磁铁位置。对照光标处的水平和竖直束宽。'),l('The curves illustrate matching. The septum angles are separate design values.','包络用于说明匹配过程。右侧切割磁铁角度为各自的设计值。'),base,fg);
 }
 if(stage==='srBump'){
  const {x,y,base}=axes([-20,-10,0,10,20],[0,25,50,75,100],l('Distance from S01 / m','相对 S01 的距离 / m'),l('Inward displacement / %','向内位移 / %'));
  const off=a=>100*srOffset(a)/srOffset(0)*s.strength;
  const fg=each(stations.srK,(p,i)=>rect(x(p)-4,39,8,147,'#ebddf4')+text(x(p),55,'K'+(i+1),purple,'middle',12))+
   curve(x,y,-20,20,off,teal,181)+dot(x(s.u),y(off(s.u)),teal,4.6);
  return panel(l('A local four-kicker bump','局部四踢凸轨'),l('The outer kickers bound the orbit change. The maximum lies at the septum in S01.','偏移局限在两台外侧冲击磁铁之间，最大位移位于 S01 切割磁铁处。'),l('The curve is a normalized response spanning S14 to S02. Displacements in the model are enlarged.','归一化轨道响应跨越 S14 到 S02。模型放大了横向位移。'),base,fg);
 }
 if(stage==='inject'){
  const {x,y,base}=axes([-2,-1,0,1,2.2],[0,1,2,3,4],l('Position relative to S01 / m','相对 S01 的位置 / m'),l('Inward offset · relative','向内偏移 · 相对值'));
  const a=u=>u<0?(BTS.at(BTS.C+u)[2]-SR.at(0)[2])/.112:(s.strength*srOffset(0)+s.dx)/.112;
  const b=u=>srOffset(u)*s.strength/.112,t=Math.max(s.u,-2);
  const fg=curve(x,y,-2,0,a,blue)+curve(x,y,0,2.2,a,blue)+curve(x,y,-2,2.2,b,teal)+
   line([[x(-1.9),y(1.80)],[x(0),y(1.80)]],red,2.4)+dot(x(t),y(a(t)),blue,5)+dot(x(t),y(b(t)),teal,5)+
   legend(l('New','新注入'),l('Stored','原有束团'));
  return panel(l('Two populations, one bucket','同一个桶里的两组电子'),l('The injected bunch approaches from the inside. As the bump collapses, a residual oscillation remains.','新束团从环内侧接近。凸轨撤去后，新电子仍有残余振荡。'),l('Only the relative orbit separation is shown. The red line marks the divider schematically.','仅演示两条轨迹的相对间距，红线示意切割片。'),base,fg);
 }
 if(stage==='damp'){
  const {x,y,base}=axes([-1,-.5,0,.5,1],[-1,-.5,0,.5,1],l('Normalized displacement','归一化位移'),l('Normalized angle','归一化角度'));
  const pt=t=>[x(Math.exp(-5.8*t)*Math.cos(12*pi*t)),y(-Math.exp(-5.8*t)*Math.sin(12*pi*t))];
  const fg=line(sample(360,0,1,pt),'#afcdda',1.7)+line(sample(260,0,s.f,pt),blue,2.3)+dot(x(0),y(0),teal,5)+dot(...pt(s.f),blue,5.5);
  return panel(l('An inward spiral','向内收缩的螺旋线'),l('The horizontal coordinate follows the blue centroid. The vertical coordinate records its normalized angle.','横坐标跟随蓝色束流中心的位置，纵坐标记录相应的归一化角度。'),l('Schematic phase-space samples at one observation point. Six visible cycles do not represent the machine tune.','同一观测点的相空间采样示意。图中六次振荡不代表实机工作点。'),base,fg);
 }
 if(stage==='topUp'){
  const {x,y,base}=axes([0,25,50,75,100],[200,200.2,200.4,200.6],l('Refill cycle / %','示例补注周期 / %'),l('Stored current / mA','储存电流 / mA'),66);
  const a=t=>storedCurrent(t/100);
  const steps=[[x(0),y(200.5)],[x(72),y(200)]];
  for(let j=0;j<75;j++){
   const z=x(72+19*j/75);
   steps.push([z,y(200+.5*j/75)],[z,y(200+.5*(j+1)/75)]);
  }
  steps.push([x(100),y(200.5)]);
  const fg=rect(x(72),39,x(91)-x(72),147,'#d9f1ec')+line(steps,blue,2.4)+cross(x,y,s.f*100,a,blue)+text(x(68),58,l('Refill','补注'),teal,'end');
  return panel(l('Keep the current near 200 mA','把电流维持在 200 毫安附近'),l('The shaded interval expands one 150 ns train. Each blue bunch adds charge to a green bunch already circulating. The empty gap stays clear.','底色区展开一次约 150 纳秒的补注。每个蓝色束团与一个绿色储存束团对齐，填充图样中的缺口保持空置。'),l('Illustrative cycle with expanded refill time. The charge is ΔI × 720.467 ns.','示例周期放慢补注过程。补入电荷按 ΔI × 720.467 纳秒计算。'),base,fg);
 }
 if(stage==='stored'){
  const {x,y,base}=axes([0,60,120,180,240,300,360],[0,.5,1],l('Fixed RF slot around the ring','环上固定的桶位序号'),l('Occupancy','占用情况'));
  const r=((s.u/SR.C)%1)*360;
  const fg=each(Array.from({length:360},(_,j)=>j),j=>((r-j+360)%360)<300?rect(x(j),y(1),1.12,y(0)-y(1),teal,0):'')+
   line([[x(r),38],[x(r),187]],'#ea9d26',2.4)+dot(x(r),y(1),'#ea9d26',5.7);
  return panel(l('A gap that moves with the beam','随束流移动的空隙'),l('The train head passes fixed positions around the ring. White space corresponds to sixty empty buckets.','束团串头部依次经过环上的固定位置。白色缺口对应六十个空桶。'),l('One illustrative fill pattern. The bucket spacing is approximately 2.00 ns.','这里选用一种典型填充方式，桶间隔约 2.00 纳秒。'),base,fg);
 }
 if(stage==='achromat'){
  const {x,y,base}=axes([0,3,6,9,12,15.5],[-1,-.5,0,.5,1],l('Position in the DBA cell / m','双弯单元内位置 / m'),l('Outward offset · relative','向外偏移 · 相对值'));
  const fg=each([4.95,cell-4.95],(a,i)=>rect(x(a-.87),38,x(1.74)-x(0),149,'#fae7e9')+text(x(a),56,'B'+(i+1),red,'middle'))+
   each([-1,1],q=>{const a=t=>q*achromat(t)/.155,c=q===1?blue:teal;return curve(x,y,0,cell,a,c)+dot(x(s.h),y(a(s.h)),c,5);})+legend('+δ','−δ');
  return panel(l('Cancel the momentum dependence','消除动量差引起的偏移'),l('Higher momentum bends less. The tracks reunite with zero relative slope at the end of the cell.','动量较高的电子偏转较少。两条轨迹在单元末端重新重合，相对斜率也归零。'),l('Ideal achromat illustration. Residual dispersion and nonlinear effects are omitted.','理想消色散示意，忽略残余色散和非线性效应。'),base,fg);
 }
 if(stage==='rf'){
  const {x,y,base}=axes([0,45,90,135,180],[0,.5,1,1.5,2],l('Arrival phase / °','到达相位 / °'),l('Energy gain / MeV','每圈增能 / MeV'));
  const a=t=>2*Math.sin(t*pi/180);
  const fg=curve(x,y,0,180,a)+line([[x(0),y(.932)],[x(180),y(.932)]],teal,2.1,'6 3')+
   text(x(90),y(.932)-9,'932 keV',teal,'middle')+dot(x(180-Math.asin(.466)*180/pi),y(.932),teal,5)+cross(x,y,s.phase,a,blue);
  return panel(l('Find the synchronous phase','找到同步相位'),l('Scan the combined voltage to the falling-side crossing. At 200 mA the dipole radiation alone carries away 186.4 kW.','沿合成射频波形扫描到下降沿交点。储存电流为 200 毫安时，仅弯铁辐射就带走 186.4 千瓦功率。'),l('The phase scan is separate from the flight animation. Installed tanks are shown without assigning an active set. Insertion-device losses are excluded.','相位扫描独立于飞行动画。显示全部装机腔体，不指定实际投运组合。能损未计插入件。'),base,fg);
 }
 return null;
}
