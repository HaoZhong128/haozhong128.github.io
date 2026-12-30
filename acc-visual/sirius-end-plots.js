import {chart,label,line,dot,teal,blue,orange,hot,navy,grey} from './facility-chart.js';
import {SR as G,disperser,energy,wavelength,xRefs,oRefs,readIndex,correctedStep,throughput,apertureWidth} from './sirius-end.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:(a?.svg||'')+svg});
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);
export function endPlot(stage,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,s:x,nm,xr,op,data:p,col,row}=s;
 const sim=l('Synthetic measurement · relative scale','模拟测量 · 相对尺度'),dist=l('Optical path / m','光程 / m');
 if(i<=7){
  const a=chart([0,27,54,81,108,135],[0,100,200,300],dist,l('Horizontal offset / mm','水平偏移 / mm'));
  const z=x=>Math.max(0,Math.min(G.b.s,x)-G.a.s)*Math.sin(.01)*1e3;
  const path=a.curve(z,teal)+a.cursor(x,z(x),orange);
  return output(a,l('Two horizontal reflections','两次水平反射'),l('MH1 creates a secondary image. MH2 redirects the rays along a parallel axis.','MH1 形成次级像，MH2 让光束沿平行轴继续前进。'),l('Model deflection · transverse scale enlarged','示例偏转 · 横向放大'),path+label(a.X(26),a.Y(36),'MH1')+label(a.X(54),a.Y(293),'SSA · MH2'));
 }
 if(i===11){
  const a=chart([-2,-1,0,1,2],[0,.25,.5,.75,1],l('Detuning / eV','能量偏差 / eV'),l('Transmission','相对透过率'));
  return output(a,l('Four successive reflections','四次反射选择能量'),l('The blue trace is one assumed reflection profile. Four identical responses multiply to give the narrower green curve.','蓝线是一次反射的假设响应。四次相同响应相乘得到更窄的绿线。'),l('Gaussian example · not a calibrated bandpass','高斯示例 · 未使用实测带宽'),
   a.curve(x=>throughput(x,1),blue)+a.curve(x=>throughput(x),teal)+a.cursor(s.mismatch,s.transmission,orange));
 }
 if(i<=10){
  const a=chart([-.2,-.1,0,.1,.2],[0,5,10,15,20],l('Path relative to 130 m','相对 130 m 的光程'),l('Offset / mm','偏移 / mm'));
  const z=u=>G.crystals.reduce((sum,m)=>sum+Math.max(0,u+130-m.s)*(m.out[2]-m.d[2])*1e3,0);
  const v=Math.min(.2,Math.max(-.2,x-130));
  return output(a,l('The four-bounce channel','四次反射的光路'),l('After four Bragg reflections the selected energy returns to the original axis.','四次布拉格反射后，选定能量的光束回到原轴。'),l('8 mm nominal channel gap','标称沟道间隙 8 mm'),
   a.curve(z,teal)+G.crystals.map(m=>pt(a,m.s-130,z(m.s-130),blue,3.9)).join('')+a.cursor(v,z(v),orange));
 }
 if(i<=15){
  const a=chart([0,.2,.4,.6,.8,1],[0,.3,.6,.9,1.2],l('Distance to focus / m','距焦点 / m'),l('Relative width','相对宽度'));
  const width=apertureWidth;
  return output(a,l('A common focus','共用焦点'),l('Blue shows vertical focusing. Green shows horizontal focusing. Both widths narrow towards the same point.','蓝色为竖直聚焦，绿色为水平聚焦。两种宽度向同一焦点收窄。'),l('Schematic at TARUMÃ','TARUMÃ 光路示意'),
   a.curve(u=>width(u,.8),blue)+a.curve(u=>width(u,.5),teal)+a.cursor(Math.min(1,G.C-x),width(G.C-x,i===13?.8:.5),orange));
 }
 const spectrum=optical=>{
  const o=optical?op:xr,axis=optical?wavelength:energy,refs=optical?oRefs:xRefs;
  const a=chart(optical?[460,500,540,580,620,660,700,740]:[5.5,5.8,6.1,6.4,6.7,7,7.3],
   [0,.25,.5,.75,1,1.25],optical?l('Wavelength / nm','波长 / nm'):l('Photon energy / keV','光子能量 / keV'),l('Signal','相对信号'));
  const plot=(fn,c,w=1.8)=>line(axis.slice(0,i===21?s.bins:axis.length).map((x,k)=>[a.X(x),a.Y(Math.max(0,fn(o,refs[k],k)))]),c,w);
  let svg=plot((d,v,j)=>i===30?correctedStep(d,j,t):d.corrected[j],navy,2.1);
  if(i!==30){
   for(const j of [0,1])svg+=plot((d,r)=>d.weights[j]*r[j],j?teal:hot);
   svg+=label(445,24,'Eu³⁺',hot)+label(529,24,'Tb³⁺',teal);
  }else svg+=plot((q,v,j)=>q.raw[j]/1480,orange);
  const key=optical?nm:i===19||i===20?5.8457:i===21?energy[s.bins-1]:null;
  if(key)svg+=bar(a,key,0,key,1,orange,1,'4 4');
  return output(a,optical?l('Optical emission','光学发射谱'):l('Elemental fluorescence','特征 X 射线荧光'),
   i===30?l('Orange shows scaled raw data. Dark blue first subtracts background, then corrects response and flux.','橙色是缩放的原始读数。深蓝线逐步扣除背景，再校正响应与光通量。'):optical?l('The strongest selected bands lie near 595 nm and 545 nm. Colours identify elements.','选取的主要谱带在 595 nm 与 545 nm 附近。颜色用于区分元素。'):l('L-series peaks distinguish Eu and Tb even where the two signatures overlap.','铕与铽的 L 系谱线局部重叠，仍可通过整组谱形区分。'),sim,svg);
 };
 if(i<=17||i===28){
  const a=chart([-25,-12.5,0,12.5,25],[-25,-12.5,0,12.5,25],'x / µm','y / µm');
  const z=i===28?s.j:624;
  let svg='';
  for(let k=0;k<=Math.floor(z/25);k++){
   const x=k%2?24:-24,y=24-k*2;
   const q=k===Math.floor(z/25)?(i===28?s.x:-x):-x;
   svg+=bar(a,x,y,q,y,teal,1.68);
   if(k>0)svg+=bar(a,x,y,x,y+2,teal,1.34);
  }
  return output(a,l('A serpentine scan','逐行往返扫描'),l('Each row reverses direction. The stage coordinates identify both spectra at a point.','每行结束后扫描方向反转。样品台坐标把同一点的两条谱对应起来。'),l('2 µm per pixel','每像素 2 µm'),svg+pt(a,s.x,s.y,orange,5));
 }
 if(i===27){
  const a=chart([480,540,600,660,720],[-6,-3,0,3,6,9],l('Wavelength / nm','波长 / nm'),l('Detector offset / mm','探测面偏移 / mm'));
  const w=x=>1e3*disperser(x).x;
  return output(a,l('Grating dispersion','光栅色散'),l('The two selected bands land at different positions.','两条选定谱带到达探测器的不同位置。'),l('Model grating · 600 lines/mm','示例光栅 · 600 线/mm'),a.curve(w,navy)+pt(a,595,w(595),hot)+pt(a,545,w(545),teal)+a.cursor(nm,w(nm),orange));
 }
 if(i===29)return spectrum(t>=.5);
 if(i<=26||i===30||i===31)return spectrum(i===31?s.opticFit:i>=22&&i!==30);

 const ratio=i===35, xray=i===32, light=i===33;
 const a=chart([-24,-16,-8,0,8,16,24],[0,.25,.5,.75,1,1.25],l('Row at y = 4 µm · x / µm','第 11 行 · x / µm'),ratio?l('Relative ratio','相对比值'):l('Signal','相对信号'));
 const keys=ratio?['euRatio','tbRatio']:xray?['eu','tb']:light?['euLight','tbLight']:['eu','euLight'];
 const tags=ratio?['Eu','Tb']:xray?['Eu XRF','Tb XRF']:light?['Eu XEOL','Tb XEOL']:['Eu XRF','Eu XEOL'];
 const colors=xray?[hot,blue]:ratio||light?[hot,teal]:[blue,hot];
 let svg=bar(a,s.x,0,s.x,1.21,orange,1.6,'3 3');
 for(let k=0;k<2;k++){
  const key=keys[k],c=colors[k];
  svg+=label(422+136*k,21,tags[k],c);
  for(let j=0;j<25;j++){
   const x=2*j-24,y=readIndex(10,j)[key],before=j&&readIndex(10,j-1)[key];
   if(y===null)continue;
   if(j&&before!==null)svg+=bar(a,x-2,before,x,y,c,2.3);
   svg+=pt(a,x,y,c,j===col?5.5:2.7);
  }
 }
 return output(a,ratio?l('Light per unit XRF','单位荧光对应的发光强度'):xray?l('X-ray fluorescence across the grain','横切晶粒的 X 射线荧光'):light?l('Visible emission across the grain','横切晶粒的可见光发射'):l('One element, two signals','一种元素，两种信号'),
  ratio?l('Gaps exclude pixels with weak elemental signals. Both ratios use relative units.','元素信号过弱的像素留空。两个比值都用相对单位表示。'):
  xray?l('The two fitted elemental signals remain strong around x = −8 µm.','在 x = −8 µm 附近，两种元素的拟合信号都很强。'):
  light?l('The Eu emission dips near x = −8 µm, where Tb emission remains visible.','在 x = −8 µm 附近，铕发光减弱，铽发光仍然可见。'):
  l('Compare the two Eu profiles around x = −8 µm. The model includes local loss of light.','在 x = −8 µm 附近对照铕的两种信号，这里特意模拟了发光减弱。'),sim,svg);
}
