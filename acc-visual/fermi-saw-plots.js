import {SAW,stationary,signal,delayTrace,frame,fftSpectra,tailFit,fringe,temperature} from './fermi-saw.js';
import {lerp} from './fermi-time.js';
const navy='#244562',grey='#5c7789',grid='#d5e3eb',teal='#008477',purple='#7241b6',blue='#156cba',gold='#c26806',red='#c84530';
const n=x=>+x.toFixed(2),seq=(k,fn)=>Array.from({length:k},(_,i)=>fn(i));
const txt=(x,y,a,c=navy,anchor='start',bold=false)=>'<text x="'+n(x)+'" y="'+n(y)+'" text-anchor="'+anchor+'" style="font-size:14px;fill:'+c+';font-weight:'+(bold?650:500)+'">'+a+'</text>';
const path=(q,c=grid,w=1.15,d='none')=>q.length<2?'':'<polyline points="'+q.map(p=>p.map(n).join(',')).join(' ')+'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>';
const dot=(x,y,c,r=5)=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+r+'" stroke="#fff" stroke-width="1.5" fill="'+c+'"/>';
const line=(a,b,c,w,d)=>path([a,b],c,w,d);
const label=(x,y,t,c=navy)=>txt(x,y,t,c,'middle',true);
const point=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
function chart(xs,ys,caption,unit,top){
 const x=u=>64+590*(u-xs[0])/(xs.at(-1)-xs[0]);
 const y=v=>189-151*(v-ys[0])/(ys.at(-1)-ys[0]);
 let base=txt(18,20,unit,navy,'start',true)+label(360,238,caption);
 for(const u of xs)base+=line([x(u),38],[x(u),189])+txt(x(u),210,u,grey,'middle');
 for(const u of ys)base+=line([64,y(u)],[654,y(u)])+txt(55,y(u)+5,u,grey,'end');
 for(const [x,t,c]of top||[])base+=txt(x,21,t,c,'middle',true);
 const curve=(fn,c,w=2.4,count=239)=>path(seq(count,i=>{
  const p=lerp(xs[0],xs.at(-1),i/(count-1));return [x(p),y(fn(p))];
 }),c,w);
 const mark=(u,v,c=gold)=>line([x(u),36],[x(u),190],c,1.6,'5 4')+dot(x(u),y(v),c);
 return {x,y,base,curve,mark};
}
export function sawPlot(id,s,lang){
 const l=(en,zh)=>lang==='zh'?zh:en;
 const {time,values,f}=s;
 let title,description,note,svg='';
 const relative=l('Relative intensity','相对强度'),delay=l('Probe delay / ps','探测延迟 / ps');
 const thermal=l('Thermal','热胀');
 const height=l('Height / pm','高度 / pm');
 if(id==='cross'){
  title=l('The angle sets the spacing','交叉角决定间距');
  description=l('Both pulses travel the same final distance. Their opposite horizontal wavevectors set the pitch of the grating.','两束泵浦光的最后一段光程相等。方向相反的波矢水平分量决定光栅周期。');
  note='Λ = 39.9 nm / (2 sin 13.8°) ≈ 83.6 nm';
  const a=[576,119];
  svg=line([37,119],a,grid,1.8,'5 5');
  for(const j of [-1,1]){
   const p=[166,119+100*j];
   svg+=line(p,a,gold,2.6)+dot(...point(p,a,s.pumpTravel),gold,7)+label(359,119+j*73,'13.8°',gold);
  }
  svg+=line([577,28],[577,212],teal,8)+label(627,117,'SrTiO₃',teal);
  svg+=txt(25,25,l('Top view','俯视图'),grey)+txt(36,99,l('39.9 nm pair','39.9 nm 光对'),gold);
 }else if(id==='fringes'){
  title=l('From light to a periodic pattern','从相干叠加到周期条纹');
  description=l('As the two beams overlap, bright and dark stripes form. The rising contrast illustrates the formation of the grating.','两束光重叠时出现相间的明暗条纹。逐渐增加的对比度用于展示光栅的形成。');
  note=l('Four periods of the enlarged field','局部图展示四个完整周期');
  const c=chart([-2,-1,0,1,2],[0,.25,.5,.75,1],l('Position / Λ','位置 / Λ'),relative);
  const g=u=>lerp(.5,fringe(u*SAW.pitch),s.contrast);
  svg=c.base+c.curve(g,gold,3)+c.mark(-2+4*f,g(-2+4*f),teal);
 }else if(id==='heat'){
  title=l('How far the heat reaches','能量沉积有多深');
  description=l('At a bright stripe, absorption falls exponentially into the crystal. The marker stops at one attenuation length.','从亮纹向晶体内部观察，吸收随深度指数衰减。标记停在一个衰减长度处。');
  note=l('Relative deposition at a bright fringe','亮纹处的相对能量沉积');
  const c=chart([0,8,16,24,32,40],[0,.25,.5,.75,1],l('Depth / nm','深度 / nm'),relative);
  const z=8*s.heat;
  svg=c.base+c.curve(d=>temperature(0,d),red,3)+c.mark(z,temperature(0,z),gold)+txt(c.x(8)+12,c.y(.368)-6,'1/e',gold);
 }else if(id==='launch'||id==='standing'){
  const travelling=id==='launch';
  title=travelling?l('Sum two travelling waves','把两列行波相加'):l('Fixed nodes, moving antinodes','波节固定，波腹起伏');
  description=travelling?l('The dark curve is the pointwise sum of the two moving curves. The thermal component is omitted here.','深色曲线是两条行波曲线逐点相加的结果。这里单独观察声波，略去热胀分量。'):l('The acoustic displacement changes sign twice per cycle. Its nodes stay at odd multiples of a quarter wavelength.','声波位移每个周期换向两次。波节始终位于四分之一波长的奇数倍处。');
  note=l('Acoustic part only · fixed vertical scale','声波分量 · 纵轴范围固定');
  const c=chart([-1,-.5,0,.5,1],[-8,-4,0,4,8],l('Position / Λ','位置 / Λ'),height,travelling?[[360,'+q',teal],[445,'−q',gold],[576,l('Sum','叠加'),navy]]:[]);
  const at=x=>stationary(x*SAW.pitch,time);
  svg=c.base;
  if(travelling)svg+=c.curve(x=>at(x).outbound,teal,2)+c.curve(x=>at(x).returning,gold,2);
  svg+=c.curve(x=>at(x).wave,navy,2.7);
  if(!travelling)for(const a of [-.75,-.25,.25,.75])svg+=dot(c.x(a),c.y(0),teal);
  svg+=dot(c.x(0),c.y(values.wave),blue,6);
 }else if(id==='probe'){
  title=l('Sample the surface at a chosen time','在指定时刻读取表面');
  description=l('The time axis starts with the pumps. The purple marker tracks the incoming light. The crystal is held at its arrival phase for inspection.','从泵浦时刻开始计时。紫色指针随探测光前进，三维晶体定格在探测光到达时的形状。');
  note=l('70 fs pulse · 19.34 ps acoustic cycle','脉宽 70 fs · 声波周期 19.34 ps');
  const c=chart([0,20,40,60,80],[-10,0,10,20],delay,height),u=s.probeTravel*time;
  svg=c.base+c.curve(x=>signal(x).total,blue)+c.mark(u,signal(u).total,purple)+dot(c.x(time),c.y(values.total),purple,6);
 }else if(id==='diffract'||id==='fold'){
  const fold=id==='fold';
  title=fold?l('A reflected path to the detector','折转后的探测光路'):l('Separate the diffraction orders','将衍射光与镜面反射光分开');
  description=fold?l('Seen from the side, the signal turns below the sample and reaches a downstream detector. The spacing is schematic.','从侧面看，信号在样品下方折向下游探测器。元件距离为示意。'):l('This projection shows the signed horizontal components of the incident and outgoing wavevectors. The angles are enlarged.','此图展示入射和出射波矢带符号的水平分量。为方便分辨，角度已放大。');
  note=fold?l('Side view · 10° surface tilt','侧视图 · 晶面倾角 10°'):l('Plan projection · reflected +1 order','俯视投影 · 反射式一级衍射');
  if(fold){
   const m=[168,158],a=[488,49],b=[622,207];
   svg=line([34,49],a,purple,3)+line([479,13],[499,111],navy,8)+label(550,57,'SrTiO₃',navy)+line(a,m,teal,3)+line(m,b,teal,3);
   svg+=line([168,133],[161,188],navy,8)+line([624,187],[620,230],navy,8)+label(657,212,'CCD')+label(94,164,'R ≈ 69%',teal);
   svg+=dot(...point(m,b,s.towardCCD),teal,7);
  }else{
   const a=[583,120],b=[97,26];
   // In plan projection the +1 order retraces the incoming path. Offset
   // their strokes by five pixels to show both directions. Tilt separates
   // the physical rays vertically, as the next panel shows.
   svg=line([586,25],[586,213],navy,8)+line([97,31],[583,125],purple,3)+line(a,b,teal,3)+line(a,[97,214],grey,1.5,'5 5');
   svg+=path([[270,52],[252,56],[267,65]],teal,2.5)+path([[370,77],[385,87],[367,90]],purple,2.5);
   svg+=line([91,120],a,grid,1.5,'4 4')+dot(...point(a,b,s.towardMirror),teal,7);
   svg+=txt(320,39,'+1 · +4.56°',teal)+txt(87,173,'0 · −4.56°',grey)+txt(101,84,'13.3 nm · −4.56°',purple);
  }
 }else if(id==='integrate'){
  title=l('A spot takes shape','一个光斑如何累积');
  description=l('Add each column of the synthetic CCD image. The vertical scale stays fixed from the first shot to the last.','将合成 CCD 图像沿每一列求和。从第一发到最后一发，纵轴范围保持不变。');
  note=l('Illustrative detector bins · no absolute efficiency','示意分箱 · 不表示绝对衍射效率');
  const {data}=frame(time,s.shots),sum=seq(SAW.cols,i=>seq(SAW.rows,j=>data[j*SAW.cols+i]).reduce((a,b)=>a+b,0));
  const c=chart([0,16,32,48,63],[0,200,400,600,800],l('CCD column','CCD 列'),l('Synthetic counts','模拟计数'));
  svg=c.base+path(sum.map((v,i)=>[c.x(i),c.y(v)]),teal,2.6)+dot(c.x(32),c.y(sum[32]),gold);
 }else if(id==='scan'){
  title=l('One point per delay','一个延迟点对应一个读数');
  description=l('Sum the pixels in each independent 500-shot exposure and divide by the brightest simulated frame (24,000 counts).','每个点独立积累 500 发。将像元计数求和，再除以模拟最亮帧的 24,000 个计数。');
  note=l('Synthetic scan · 1 ps step','合成延迟扫描 · 步长 1 ps');
  const c=chart([0,100,200,300,400,500,600],[0,.25,.5,.75,1],delay,relative);
  svg=c.base+path(seq(s.scan+1,k=>[c.x(k),c.y(delayTrace[k])]),teal,1.8)+c.mark(s.scan,delayTrace[s.scan]);
 }else if(id==='early'||id==='late'){
  const start=id==='early'?0:360,end=start?600:120;
  title=start?l('Opposite heights give equal light','正负起伏产生相同强度'):l('Thermal offset breaks the symmetry','热胀偏移打破对称性');
  description=start?l('The dots track the 2f peak-to-peak signal. Fitting its decay gives '+tailFit.decay.toFixed(1)+' ps, or '+tailFit.amplitudeDecay.toFixed(1)+' ps for displacement.','圆点表示倍频振荡的峰峰值。拟合其衰减得到 '+tailFit.decay.toFixed(1)+' 皮秒，对应的位移衰减时间为 '+tailFit.amplitudeDecay.toFixed(1)+' 皮秒。'):l('The thermal offset makes one half-cycle much stronger than the other. Compare the heights and the squared signal.','热胀偏移让相邻两个半周期的强度明显不同。对照观察位移与平方后的信号。');
  note=start?l('Height ÷ 4 pm · signal ÷ 0.04','位移除以 4 pm · 信号除以 0.04'):l('Height ÷ 20 pm · signal ÷ 1','位移除以 20 pm · 信号除以 1');
  const c=chart(seq(7,i=>lerp(start,end,i/6)),[-1,-.5,0,.5,1],delay,l('Scaled value','缩放值'),[[310,l('Height','位移'),blue],[471,l('Signal','强度'),teal],[600,thermal,gold]]);
  const u=start?4:20,y=t=>signal(t).total/u,P=t=>{
    const x=Math.min(600,Math.max(0,t)),i=Math.floor(x);
    return lerp(delayTrace[i],delayTrace[Math.min(600,i+1)],x-i)/(start?.04:1);
   };
  svg=c.base+c.curve(t=>signal(t).thermal/u,gold,1.7)+c.curve(y,blue,1.9,481)+c.curve(P,teal,2.4,481)+c.mark(time,P(time),teal)+dot(c.x(time),c.y(y(time)),blue);
  if(start){
   const points=tailFit.samples.filter(([t])=>t<=time).map(([t,a])=>[c.x(t),c.y(2*a/.04)]);
   svg+=path(points,navy,1.8,'4 3')+points.map(p=>dot(...p,navy,3.6)).join('');
  }
 }else{
  title=l('From a single wave to two spectral peaks','一种声波，两个频谱峰');
  description=l('Subtract a Gaussian average of the counts (σ = 9 ps), taper and Fourier transform. Each spectrum uses its own maximum.','用高斯平均估计计数背景（σ = 9 ps），扣除后加窗作傅里叶变换。两段频谱分别按各自的最大值归一化。');
  note=l('Hann window · 0–120 ps and 360–600 ps','汉宁窗 · 0–120 ps 和 360–600 ps');
  const c=chart([0,25,50,75,100,125,150],[0,.25,.5,.75,1],l('Frequency / GHz','频率 / GHz'),l('Relative amplitude','相对幅度'),[[438,l('Early','早段'),gold],[571,l('Late','晚段'),teal]]);
  svg=c.base;
  for(const [w,col] of [[fftSpectra.first,gold],[fftSpectra.last,teal]]){
   const count=Math.min(w.values.length,Math.floor(s.freq/w.df)+1);
   svg+=path(seq(Math.ceil(count/2),j=>[c.x(j*2*w.df),c.y(w.values[j*2])]),col,2.5);
   if(s.freq>=w.peak)svg+=label(c.x(w.peak)+42,53,w.peak.toFixed(1),col);
  }
  svg+=line([c.x(s.freq),34],[c.x(s.freq),193],navy,1.5,'5 4');
 }
 return {title,description,note,svg};
}
