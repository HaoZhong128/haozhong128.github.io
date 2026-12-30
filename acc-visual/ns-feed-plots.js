import {chart,line,dot,blue,teal,orange,hot,violet,navy,grey} from './facility-chart.js';
import {NS,energy,beta,gate,slice,deltaSH,deltaPB,fan,field,booster as R,feedTR as B,ltb as T,ramp,entranceOffset,extractionOffset,slowOffset,targetOffset} from './ns-feed.js';
import {gun} from './ns-feed-orbit.js';
import {clamp,ease,TAU,rad} from './ns-time.js';
import {feedText} from './ns-feed-text.js';
const {sin,cos,exp,PI}=Math,unit=[0,.25,.5,.75,1],delay=[-150,-75,0,75,150],rms=[-1,-.5,0,.5,1];
const gauss=(x,S)=>exp(-.5*(x/S)**2);
export function feedPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 const {i,t,f,s:x,u}=s,[en,zh,d,h]=feedText[id];
 let a,marks='',note='';
 const axes=(xs,ys,xu,yu,b,c)=>{a=chart(xs,ys,xu,yu);note=l(b,c);};
 const follow=(fn,x,c=blue)=>{marks+=a.curve(fn,c)+a.cursor(x,fn(x),c);};
 const fixed=(fn,c=grey,w=2.4)=>{marks+=a.curve(fn,c,w);};
 const horizontal=(y,c=grey)=>{marks+=line([[64,a.Y(y)],[648,a.Y(y)]],c,1.5,'5 5');};
 const show=(v,y,c)=>{marks+=dot(a.X(v),a.Y(y),c,4.4);};
 const integrated=[16,21,51].includes(i);
 if(i===0){
  axes(unit,unit,l('Emission window','发射时间窗'),l('Released fraction','逸出比例'),'Normalised emission sample. Dot count is illustrative.','用采样点表示发射过程，纵轴为归一化比例。');
  follow(v=>ease(v),f);
 }else if(i===1){
  axes([-205,-100,0,100,205],unit,'ps',l('Grid transmission','栅极透过率'),'Example gate with smooth edges. The half-height width is 300 ps.','示例栅极脉冲采用平滑边缘，半高全宽为 300 ps。');
  follow(gate,t*410-205);
 }else if(i===2){
  axes([0,15,30,45,60,69],[0,.15,.3,.45,.6],'mm','v / c','A uniform gap field is used here. Energy grows linearly and speed grows more slowly.','这里假定间隙中的电场均匀。动能线性上升，速度增幅逐渐减小。');
  follow(v=>beta(energy(.003+.001*v)),clamp(1e3*x-3,0,69));
 }else if(i===3||i===8||integrated){
  const width=i===3?300:20,S=width/Math.sqrt(8*Math.log(2)),W=width*1.8,I=v=>500*gauss(v,S)/S/Math.sqrt(TAU);
  axes(rms.map(v=>v*W),i===3?[0,.4,.8,1.2,1.6]:[0,6,12,18,24],'ps',l('Current / A','流强 / A'),'Illustrative Gaussian with a fixed integral of 0.50 nC. Monitor bandwidth is omitted.','用积分为 0.50 nC 的高斯脉冲示意，省略监测器的有限带宽。');
  follow(I,W*(2*t-1),teal);
 }else if(i===4||i===6){
  const sh=i===4,d=sh?150:50.22;
  axes(sh?delay:[-60,-30,0,30,60],sh?[-5,-2.5,0,2.5,5]:rms,'ps','ΔE / keV','Earlier slices at left lose energy. Later slices at right gain energy. RF amplitudes are illustrative.','左侧先到的时间片失能，右侧后到的时间片增能。射频幅值为示例。');
  horizontal(0,navy);follow(v=>1e3*(sh?deltaSH(v):deltaPB(v)),(2*t-1)*d,t<.5?teal:orange);
 }else if(i===5||i===7){
  axes(delay,delay,l('Initial time / ps','初始时间 / ps'),l('Arrival time / ps','到达时间 / ps'),'Grey shows no compression. The coloured points follow the same slices from the gun.','灰线表示未压缩的情况。彩色点跟随电子枪发出的同一组时间片。');
  fixed(v=>v);fixed(v=>slice(v,x),blue);
  for(let j=-10;j<=10;j++)show(j*15,slice(j*15,x),j<0?teal:j?orange:blue);
 }else if(i===9||i===10){
  const z=i===9?20*t:Math.max(0,x-2.34)*100;
  axes([0,5,10,15,20,25,30,35],rms,'cm',l('RF field / peak','射频场 / 峰值'),'A 3 GHz wave in the structure advances about 10 cm in a period. The bunch rides one phase.','结构中约 3 GHz 的波每个周期前进约 10 cm。束团跟随同一个相位。');
  follow(v=>cos(TAU*(v-z)/10),z,orange);
 }else if(i===12){
  axes([0,.25,.5,.75,1],[0,.5,1,1.5,2],'m','σ / σ₀','Horizontal in teal and vertical in orange. This envelope sketch illustrates alternating lens action.','青色为水平包络，橙色为垂直包络。曲线示意交替聚焦作用。');
  for(const k of [-1,1])follow(v=>1+.41*k*sin(TAU*v)-.24*v,t,k<0?teal:orange);
 }else if(i<16){
  axes([0,5,10,15,20,25,30],[0,50,100,150,200],'m','MeV','Dashed line at 200 MeV design energy. Equal gains within each RF pair illustrate the 170 MeV mode.','虚线为 200 MeV 设计能量。同一射频站的两段等分增能，得到 170 MeV。');
  horizontal(200,orange);follow(energy,x);
 }else if([17,18,19,20,49,50].includes(i)){
  const bts=i>40,shift=v=>fan(v,bts?'bts':'ltb')*(bts?4.5:6.4);
  axes(bts?[12,16,20,24,28,32]:[0,4,8,12,16],[-8,-4,0,4,8],'m',l('Position shift / mm','位置偏移 / mm'),'Test rays at opposite momentum errors. Dispersion is interpolated. Red bars show the adjustable slit.','两条测试轨迹的动量偏差相反。色散采用插值示意，红线为可调狭缝。');
  horizontal(0,blue);const end=bts?29.88569:5.986;
  const opening=i===18||i===50?8-5*t:i<18||i===49?8:3;
  for(const j of [-1,1]){
   const c=j<0?teal:orange,through=shift(end)<=opening;
   const v0=bts?12:0,v1=through?(bts?32:16):end;
   marks+=line(Array.from({length:100},(_,k)=>{const v=v0+(v1-v0)*k/99;return [a.X(v),a.Y(j*shift(v))];}),c);
   if(through||x<=end)show(x,j*shift(x),c);
   marks+=line([[a.X(end),a.Y(j*8)],[a.X(end),a.Y(j*opening)]],hot,4);
  }
  show(x,0,blue);
 }else if(i===22||i===52){
  const p=i===22?T:B;
  axes(i===22?[18,19,20,21,22]:[36,37,38,39,40],[-1,-.5,0,.5,1],'m',l('Lens strength / relative','相对透镜强度'),'Signed quadrupole strengths illustrate matching. Magnet centres follow the controls table.','正负四极铁强度示意匹配作用。中心位置来自控制系统元件表。');
  const q=p.stations.filter(v=>v.name.match(/^Q[0-9]+$/));
  follow(v=>q.reduce((r,m,j)=>r+(-1)**j*.82*gauss(v-m.s,.087),0),x,violet);
 }else if(i<=25){
  axes(i===23?[21.5,22,22.5,23,23.5]:[23.35,24,25,26,27],i===23?[0,60,120,180,240]:[0,9,18,27,36],'m',l('Outwards / mm','向外偏移 / mm'),'Grey marks the reference axis. Opposite kicks bring the 27 mm offset and the residual slope to zero.','灰色为参考轴。两次反向偏转将 27 mm 的偏移量和残余角度都降至零。');
  horizontal(0,navy);follow(v=>v>=T.C?0:1e3*entranceOffset(v),x);
 }else if([26,30,36,41].includes(i)){
  const start=i===36?39.6:79.2;
  const pos=i===36?x-R.C:i===41?x-9*R.C:x;
  axes(i===36?[39.6,50,60,70,83]:i===41?[79.2,99,118.8,138.6,158.4]:[79.2,89.1,99,108.9,118.8],i===41?[0,45,90,135,180]:i===36?[0,25,50,75,100]:[0,30,60,90],'m',l('Turn angle / °','累计转角 / °'),'Each bend adds angle. Flat portions are straight sections with no guide field.','弯铁逐块增加累计转角。曲线平坦处是没有主偏转场的直段。');
  follow(v=>(R.heading(start)-R.heading(v))/rad,pos);
 }else if(i===27||i===28){
  const bd=i===27;
  axes([-20,-10,0,10,20],bd?[55,60,65,70,75]:[15,20,25,30,35],'mm','B / mT','Field profile at 170 MeV, based on the nominal dipole, quadrupole and sextupole terms.','按额定二极、四极和六极项缩放得到的 170 MeV 场分布。');
  follow(v=>1e3*field(bd?'BD':'BF',v/1e3,170/3000),t*40-20,bd?blue:teal);
 }else if(i===29){
  axes([-20,-10,0,10,20],rms,'mm',l('Relative field and slope','相对场强与梯度'),'Blue shows the quadratic field. Orange is its local gradient. Both are normalised independently.','蓝线为二次场强，橙线为局部梯度，分别归一化。');
  follow(v=>(v/20)**2,t*40-20);follow(v=>v/20,t*40-20,orange);
 }else if(i<=32){
  const T0=1e9*NS.T;
  axes([0,528,1056,1584,2112],unit,'ns',l('Signal / peak','信号 / 峰值'),'One bunch returns every 528.34 ns. Pulses are widened to resolve individual turns.','一个束团每 528.34 ns 返回一次。脉冲已加宽以分辨各圈。');
  follow(v=>gauss(v-Math.round(v/T0)*T0,33),t*2112,teal);
 }else if(i<=34){
  axes([0,1,2,3,4,5,6],rms,l('Cell index','腔节序号'),l('Field polarity','场的极性'),'The field in neighbouring cells reverses every half period. Orange follows the accelerating phase.','每半个周期场极性反转。橙点跟随加速相位逐节前进。');
  const p=6*t;fixed(v=>cos(PI*v)*cos(PI*p),blue);
  for(let j=0;j<7;j++)show(j,(-1)**j*cos(PI*p),blue);
  show(Math.round(p),Math.abs(cos(PI*p)),orange);
 }else if(i===35){
  axes([0,45,90,135,180],[0,50,100,150,200],'φ / °','ΔE / keV','Blue shows effective electron energy gain. Orange indicates the synchronous phase near 180°.','蓝线为电子得到的能量，橙点为接近 180° 的同步相位。');
  follow(v=>200*sin(v*rad),t*180);show(s.phase/rad,200*sin(s.phase),orange);
 }else if(i===37||i===38){
  const energy=i===37;
  axes([0,100,200,300,400],energy?[0,.75,1.5,2.25,3]:[0,.3,.6,.9,1.2],'ms',energy?'GeV':'T',energy?'A half-cosine ramp illustrates the 170 MeV to 3 GeV cycle.':'Blue BD and teal BF are scaled with momentum in the relativistic limit.',energy?'用半余弦曲线近似从 170 MeV 到 3 GeV 的升能。':'蓝线 BD 和青线 BF 按相对论极限下的动量比例升高。');
  follow(v=>energy?ramp(v/400).E/1e3:ramp(v/400).BD,u*400);
  if(!energy)follow(v=>ramp(v/400).BF,u*400,teal);
 }else if(i<=40){
  axes([0,100,200,300,400],i===39?[0,175,350,525,700]:[0,1.5,3,4.5,6],'ms',l('keV per turn','每圈 keV'),i===39?'Orange gives the E⁴ loss. Blue gives RF energy. Their small difference raises the beam energy.':'Net gain equals RF input minus radiation loss. It vanishes at full energy.',i===39?'橙线为随能量四次方变化的损失，蓝线为射频供能。两者之差用于升能。':'净增能等于射频供能减去辐射损失。在全能量平顶处净增能为零。');
  if(i===39){
   follow(v=>{const b=ramp(v/400);return (b.gain+b.loss)*1e3;},u*400);
   marks+=a.curve(v=>ramp(v/400).loss*1e3,orange,1.9);
  }else follow(v=>ramp(v/400).gain*1e3,u*400,teal);
 }else if(i===42){
  axes([0,1.7,3.4,5.1,6.83],[0,5,10,15,20],'m',l('Outwards / mm','向外偏移 / mm'),'Four local bends give a closed bump. Intermediate amplitudes show the slow field rising.','四次局部偏转形成闭合凸轨。中间幅值示意慢磁场建立。');
  fixed(v=>-1e3*slowOffset(v));
  fixed(v=>-1e3*slowOffset(v)*t,teal);
  show(3.415,-1e3*slowOffset(3.415)*t,teal);
 }else if(i===43){
  axes([-528,-264,0,264,528],unit,'ns',l('Fast kick / peak','快踢场 / 峰值'),'Illustrative 300 ns pulse centred on the chosen passage. Adjacent turns see no kick.','示例脉冲时长 300 ns，对准选定的这一次经过。相邻两圈没有快踢。');
  follow(v=>Math.abs(v)<150?cos(PI*v/300):0,1056*t-528,orange);
 }else if(i<=46){
  axes(i===46?[0,1.5,3,4.5,6]:[0,1,2,3,4.1],i===46?[0,60,120,180,240]:[0,15,30,45,60],'m',l('Outwards / mm','向外偏移 / mm'),'Teal follows the closed bump. Blue follows extraction. The short red line marks the first septum.','青线为闭合凸轨，蓝线为引出轨迹，红色短线为第一块隔板。');
  fixed(v=>-1e3*slowOffset(v),teal);
  follow(v=>-1e3*extractionOffset(v),x);
  marks+=line([[a.X(3.46),a.Y(23.6)],[a.X(4.06),a.Y(23.6)]],hot,3);
 }else if(i===47){
  axes([5.89,7,9,11,13],[-10,-7.5,-5,-2.5,0],'m',l('Net turn / °','净转角 / °'),'The two opposite bends cancel their angular change while retaining a lateral displacement.','两块反向弯铁的转角相互抵消，保留横向位移。');
  const q=B.heading(6);
  follow(v=>(B.heading(v)-q)/rad,x);
 }else if(i===48){
  axes([-6,-3,0,3,6],[0,25,50,75,100],'mm','%','Teal tracks the outside electrode, orange the inside. Example linear response with a 12 mm scale.','青色为外侧电极，橙色为内侧电极。用 12 mm 标度的线性响应示意。');
  for(const j of [-1,1])follow(v=>50*(1+j*v/12),s.position*1e3,j<0?teal:orange);
 }else{
  const near=i===56,mid=i===55;
  axes(near?[43.9,44,44.1,44.2,44.36254]:mid?[42.35,42.85,43.35,43.85,44.36254]:[39,40,41,42,43],near?[0,10,20,30,40]:mid?[0,45,90,135,180]:[0,180,360,540,720],'m',l('Inward offset / mm','向内偏移 / mm'),'Distance from the C30 nominal tangent. Teal is the bumped stored beam. Red marks the near face of the blade.','位置相对 C30 参考切线。青线是储存束凸轨，红线表示隔板靠近储存束一侧的表面。');
  horizontal(15,teal);
  if(mid||near)marks+=line([[a.X(near?43.9:43.06254),a.Y(17.5)],[648,a.Y(17.5)]],hot,2);
  follow(v=>targetOffset(v)*1e3,clamp(x,39,44.36254));
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
