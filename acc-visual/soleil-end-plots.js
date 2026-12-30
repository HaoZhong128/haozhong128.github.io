import {chart,teal,orange,violet,blue,navy,grey,hot,label,dot,line} from './facility-chart.js';
import {DS as G,sampling as S,features,source,transmission,verticalSize,visibility,fringePitch,slitHeight,endPort} from './soleil-end.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:a.svg+svg});
const seg=(a,x,y,r,q,c,w=2,d='none')=>line([[a.X(x),a.Y(y)],[a.X(r),a.Y(q)]],c,w,d);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);
const list=(a,p,c,w=2)=>line(p.map(([x,y])=>[a.X(x),a.Y(y)]),c,w);
const table=(a,b,step,f)=>{const p=[];for(let j=a;j<=b;j+=step)p.push(f(j));return p;};
export function endPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,j,k,data:r,opd,bin,s:x}=s;
 const sim=l('Synthetic N₂ · three selected lines','模拟氮气谱 · 三条选定跃迁'),width=l('Wavenumber / cm⁻¹','波数 / cm⁻¹');
 const y=l('Relative signal','相对信号'),d=l('Optical path / m','光程 / m'),p=l('OPD / µm','光程差 / µm');
 const short=[100500,101000,101500,102000,102500],long=[90000,95000,100000,105000,110000],z=[0,.25,.5,.75,1];
 if(i<=1||i===7){
  const a=chart(long,z,width,y);
  return output(a,l('Illuminating the full band','整段光谱照明'),l('Half of the peak intensity occurs 3,500 cm⁻¹ to either side of the centre.','在中心波数两侧各偏移 3,500 cm⁻¹ 处，强度降为峰值的一半。'),l('Gaussian source model','高斯光源模型'),a.curve(source,violet)+seg(a,96500,.5,103500,.5,orange,3)+label(a.X(100000),a.Y(.5)-12,'7%',orange));
 }
 if(i<=3){
  const a=chart([20.1,20.3,20.5,20.7,20.9],[0,25,50,75,100],d,l('Offset / mm','横向偏移 / mm'));
  const u=Math.min(20.9,Math.max(20.1,x)),off=q=>-endPort(q)[2]*1e3;
  return output(a,l('A pair of silicon mirrors','双硅镜光路'),l('The beam exits parallel to the source axis. The block can be placed on the direct path.','出射光与入射轴平行。原来的直通路径上可以放置挡块。'),l('40° per turn','每次偏转 40°'),a.curve(off,teal)+a.cursor(u,off(u),orange));
 }
 if(i<=6||i===8||i===9){
  const a=chart([20,25,30,35,40,45.1],[0,1,2,3,4,5,6],d,l('Vertical size / mm','竖直尺寸 / mm'));
  const width=x=>1e3*verticalSize(x);
  return output(a,l('Two beam waists','两个束腰'),l('M2 forms a waist at the gas filter. MTF creates the vertical focus at the entrance slit.','M2 在气体滤光器处形成束腰。MTF 在入射狭缝处形成竖直焦点。'),l('Schematic envelope','包络示意'),a.curve(width,teal)+a.cursor(x,width(x),orange));
 }
 if(i<=13){
  const a=chart(short,z,width,l('Transmission','透射率'));
  return output(a,l('Selective absorption','选择性吸收'),l('Here the lines are broadened to show three separate dips in the light reaching the interferometer.','模型将三条谱线加宽，便于看清到达干涉仪的光中有三处凹陷。'),sim,a.curve(transmission,violet,2.4,348)+a.cursor(features[k],transmission(features[k]),orange));
 }
 if(i===23||i===24){
  const a=chart([-400,-200,0,200,400],z,l('Across slit / µm','跨狭缝 / µm'),l('Intensity','强度'));
  const pitch=fringePitch(S.base)*1e6,h=slitHeight*5e5,phi=2*Math.PI*t;
  const fringe=x=>.5+.5*Math.cos(2*Math.PI*x/pitch+phi),avg=.5+.5*visibility(S.base)*Math.cos(phi);
  const slit=[-h,h].map(x=>seg(a,x,0,x,1,grey,1.4,'3 4')).join('');
  return output(a,l('How the slit averages a fringe','狭缝怎样平均条纹'),l('The dashed lines enclose 50 µm. Orange shows their mean as a model fringe crosses the opening.','虚线之间为 50 µm 的开口，橙线显示一条示例亮纹经过时的平均强度。'),l('100 nm · one cycle','100 nm · 一个周期'),a.curve(fringe,violet)+slit+seg(a,-h,avg,h,avg,orange,4));
 }
 if(i<=18||i===22){
  const a=chart([45.1,45.75,46.4,47.05,47.7],[-.2,-.1,0,.1,.2],d,l('Vertical / mm','竖直位置 / mm'));
  const upper=x=>x<46.4?.16:.16-.32*(x-46.4)/1.3;
  return output(a,l('Two sampled strips','波前上的两个取样带'),l('Horizontal distance here follows the light through its return path. The tilt makes the two paths overlap.','横轴沿光路折返方向累加。上方镜组的小倾角使两路光在末端重合。'),l('Model offsets · enlarged','横向偏移放大示意'),a.curve(upper,blue)+seg(a,45.1,-.16,47.7,-.16,hot,2)+pt(a,x,upper(x),blue)+pt(a,x,-.16,hot));
 }
 if(i<=21){
  const a=chart(i===21?[0,.1,.2,.3,.4,.5]:[0,60,120,180,240],i===21?[0,.25,.5,.75,1]:[0,120,240,360,480],l('Roof travel / µm','镜面位移 / µm'),p);
  return output(a,l('Two legs change length','去程与回程一起改变'),l('Each sampling interval in optical path difference needs only half as much mirror travel.','光程差每增加一个采样步长，镜面只需要移动半个步长。'),l('Model scan','示例扫描'),a.curve(x=>2*x,blue)+a.cursor(opd*5e3,opd*1e4,orange));
 }
 if(i<=30){
  const tail=i===28,raw=i<=26,full=i===29,even=i===30;
  const step=S.dx*1e4,first=tail?166:even?-54:0,last=tail?308:raw?42:even?54:180;
  const ticks=tail?[4.8,5.8,6.8,7.8,9]:raw?[0,.3,.6,.9,1.25]:even?[-1.6,-.8,0,.8,1.6]:[0,1,2,3,4,5.25];
  const a=chart(full?[0,120,240,360,480]:ticks,raw?[0,.025,.05,.075,.1]:tail?[-r.tailLimit,-r.tailLimit/2,0,r.tailLimit/2,r.tailLimit]:full?[0,.25,.5,.75,1]:[-1,-.5,0,.5,1],p,tail?l('AC × 1000','交流分量 × 1000'):full?l('Progress','完成比例'):y);
  if(full){
   const x=opd*1e4;
   return output(a,l('One-sided acquisition','单边采集'),l('One point per trigger, with 16,385 readings from zero to maximum delay.','每次触发采集一个点，从零到最大光程差共 16,385 个读数。'),sim,seg(a,0,0,x,j/S.n,blue,3)+a.cursor(x,j/S.n,orange));
  }
  const val=(k,sample)=>raw?r[sample?'sample':'reference'].detector[k]:r[sample?'A':'B'].signal[k]/r.reference.dc*(tail?1e3:1);
  let svg='';
  for(const who of [false,true])svg+=list(a,table(first,last,1,z=>[z*step,val(Math.abs(z),who)]),who?teal:violet,who?1.86:1.25);
  svg+=label(421,21,l('Reference','参考'),violet)+label(560,21,'N₂',teal);
  if(!even)svg+=a.cursor(j*step,val(j,true),orange);
  return output(a,tail?l('Delayed oscillations','较长光程差处的振荡'):even?l('Even extension','偶对称延拓'):l('Detector scan','探测器记录'),
   tail?l('In this enlarged region the broad source has lost contrast while the sample still oscillates.','放大这一段可以看到宽带光源的反差已很弱，样品信号仍在振荡。'):
   even?l('For an ideal phase-corrected trace, positive delays also define the negative side.','理想相位校正后，正光程差一侧也决定了负光程差一侧。'):
   l('The trace includes the source envelope and the signatures of all selected lines.','记录同时包含光源包络和所有选中谱线的贡献。'),sim,svg);
 }
 const ticks=i===31?long:short,domain=i===31?y:i===32?'T':'τ';
 const a=chart(ticks,z,width,domain);
 const trace=(fn,c,w=2)=>list(a,table(Math.ceil(ticks[0]/S.ds),Math.floor(ticks.at(-1)/S.ds),i===31?3:1,j=>[j*S.ds,fn(j)]),c,w);
 const curve=j=>i===31?r.A.spectrum[j]:i===32?r.bands[j]:r.tau[j];
 let svg=trace(curve,teal);
 if(i===31)svg+=trace(j=>r.B.spectrum[j],violet,1.55);
 if(i===34)svg+=trace(j=>r.shortTau[j],orange);
 if(i<35)svg+=a.cursor(bin*S.ds,curve(bin),orange);
 else r.lines.forEach(({x,y},j)=>{svg+=pt(a,x,y,j===k?orange:blue)+label(a.X(x),a.Y(y)-13,'v′ = '+j,navy);});
 return output(a,i===31?l('Two Fourier spectra','两条傅里叶光谱'):i===32?l('Normalized transmission','归一化透射率'):l('Optical depth','光学厚度'),
  i===31?l('Purple is the empty cell. Green dips identify absorption in the sample.','紫色表示空池谱，绿色凹陷标出样品吸收。'):
  i===32?l('Division by the reference removes the undulator envelope.','除以参考谱，消去波荡器光源的包络。'):
  i===34?l('The short scan in orange broadens the features. Green uses all delay points.','橙色短扫描使吸收峰变宽。绿色使用所有光程差点。'):
  l('All three R(0) transitions start in the same lower state. The amplitudes and widths are illustrative.','三条 R(0) 跃迁从同一个下能级出发，峰高和线宽为示意。'),sim,svg);
}
