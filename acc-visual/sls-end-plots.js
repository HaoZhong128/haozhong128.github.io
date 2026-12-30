import {chart,teal,orange,violet,blue,navy,grey,hot,label,dot,line} from './facility-chart.js';
import {XIL as G,endPort,visibility,intensity,wave,idealWidth,pixel,latent,diffract,fullWidth,extract} from './sls-end.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:a.svg+svg});
const seg=(a,x,y,r,q,c,w=2,d='none')=>line([[a.X(x),a.Y(y)],[a.X(r),a.Y(q)]],c,w,d);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);
const list=(a,p,c,w=2)=>line(p.map(([x,y])=>[a.X(x),a.Y(y)]),c,w);
export function endPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,u,s:x,row,contrast,w,v,fit,dose,rd}=s;
 const sim=l('Synthetic image · calibrated model scale','合成图像 · 模型标尺'),coord=l('Across the lines / nm','横跨线条 / nm');
 const pos=l('Optical distance / m','光程 / m'),vis=l('Visibility','可见度');
 if(i<=5){
  const a=chart([10,12,14,16,18,20,22],[-.4,-.2,0,.2,.4],pos,l('Outward offset / m','向外偏移 / m'));
  const z=u=>G.outward*endPort(u)[2],q=Math.max(10,x);
  const pts=[10,...G.mirrors.map(m=>m.s),22].map(x=>[x,z(x)]);
  return output(a,l('Mirror turns','反射镜转向'),l('The three close reflections near 19 m suppress harmonics and restore the original heading.','19 m 附近三次密集反射抑制高次谐波，并恢复进入该组件时的方向。'),l('Illustrative mirror positions','单镜位置示意'),list(a,pts,teal,2.6)+G.mirrors.map(m=>pt(a,m.s,z(m.s),blue,3)).join('')+a.cursor(q,z(q),orange));
 }
 if(i>=7&&i<=9||i===25||i===26){
  const a=chart([0,20,40,60,80,100],[0,.25,.5,.75,1],l('Diameter / µm','孔径 / µm'),vis);
  return output(a,l('Source size and coherence','光源尺寸与相干性'),l('The curve assumes a uniform circular source and equal intensities in the two selected orders.','曲线采用均匀圆形光源，两束选定衍射光按等强处理。'),l('Model · 12 m propagation','模型 · 传播 12 m'),a.curve(visibility,violet)+a.cursor(rd,v,orange));
 }
 if(i<=12){
  const a=chart([14,18,22,26,30,34],[0,1,2,3,4,5],pos,l('Full width / mm','全宽 / mm'));
  const b=z=>1000*fullWidth(z,rd);
  return output(a,l('Relay through Ph0','光束通过 Ph0'),l('The pinhole sits at the narrowest part of this illustrative beam envelope. Light then spreads towards the mask.','针孔放在示意光束包络最窄处，出射光随后向掩模扩展。'),l('Example envelope','示例包络'),a.curve(b,blue)+a.cursor(x,b(x),orange)+label(a.X(22),153,'Ph0',teal));
 }
 if(i<16){
  const a=chart([-160,-96,-32,32,96,160],[0,.25,.5,.75,1],l('Grating coordinate / nm','光栅坐标 / nm'),l('Open fraction','开口示意'));
  let svg='';
  for(let k=-2;k<=2;k++){
   const v=k*64;svg+=list(a,[[v-32,1],[v-16,1],[v-16,0],[v+16,0],[v+16,1],[v+32,1]],teal,2.8);
  }
  return output(a,l('One grating window','单个光栅窗口'),l('Five repeated cells are shown. Each has the same line and opening width in this model.','图中有五个重复单元，每个单元中栅线和开口等宽。'),l('Binary mask approximation','二值掩模近似'),svg+seg(a,0,.63,64,.63,orange,2.5)+label(a.X(32),a.Y(.69),'64 nm',orange));
 }
 if(i<=19){
  const a=chart([0,.5,1,1.5,2,2.5,3],[-.8,-.4,0,.4,.8],l('From mask / mm','距掩模距离 / mm'),l('Vertical / mm','竖直位置 / mm'));
  let svg='';
  for(const j of [-1,1]){
   const z=G.offset*1e3*j,y=i===16?z:z*(1-s.eo);
   svg+=seg(a,0,z,3,z,navy,1.6,'4 4')+seg(a,0,z,3,0,j<0?blue:hot,2.4)+pt(a,3*s.eo,y,orange);
  }
  return output(a,l('Where the orders land','各衍射级的落点'),l('Dashed lines indicate the zero orders. The two first orders meet in the centre.','虚线表示零级光，两束一级光在中间相交。'),l('3 mm gap · side view','3 mm 间隙 · 侧视'),svg);
 }
 if(i<=21){
  const a=chart([-64,-32,0,32,64],[-2,-1,0,1,2],coord,l('Electric field','相对电场'));
  const e=(x,k)=>wave(x,0,2*t,k);
  return output(a,l('Field at the film','胶层表面的电场'),l('The two fields change with time. The dark trace shows their sum at one instant.','两个电场随时间变化。深色线表示同一时刻二者之和。'),l('Equal amplitude · common polarization','等振幅 · 同偏振'),a.curve(x=>e(x,-1),blue,1.7)+a.curve(x=>e(x,1),hot,1.7)+a.curve(x=>e(x,-1)+e(x,1),navy));
 }
 if(i===24){
  const a=chart([13.2,13.35,13.5,13.65,13.8],[11.8,12,12.2,12.4,12.6],l('Wavelength / nm','波长 / nm'),l('Diffraction / °','衍射角 / °'));
  const y=x=>diffract(x)*180/Math.PI;
  return output(a,l('Angle varies with wavelength','角度随波长改变'),l('For both wavelengths either side of 13.5 nm, the formula λ/(2 sin θ) gives 32 nm.','13.5 nm 两侧的波长代入 λ/(2 sin θ)，都得到 32 nm。'),l('Common overlap','共同覆盖区域'),a.curve(y,teal)+a.cursor(w,y(w),orange));
 }
 if(i<=28){
  const a=chart([-64,-32,0,32,64],[0,.5,1,1.5,2],coord,i<27?l('Intensity','相对光强'):l('Relative dose','相对曝光量'));
  const D=u=>dose*intensity(u,contrast,w);
  let svg=a.curve(D,teal);
  if(i>=27)svg+=seg(a,-64,1,64,1,orange,1.75,'4 4')+label(535,21,l('Threshold','阈值'),orange);
  if(i===28)svg+=a.curve(q=>latent(q),violet);
  if(i<24)svg+=a.cursor(u,D(u),orange);
  return output(a,i>=27?l('Threshold response','阈值响应'):l('Cycle-averaged intensity','周期平均光强'),
   i>=27?l('Only the regions above the dashed threshold remain in the negative-tone model.','负性响应模型中，虚线阈值以上的区域会保留。'):l('Dark fringes fall halfway between adjacent bright peaks.','暗纹位于相邻亮纹的正中间。'),l('32 nm spacing','32 nm 间距'),svg);
 }
 if(i===29){
  const a=chart([.65,.8,.95,1.1,1.25,1.4],[0,5,10,15,20,25],l('Relative dose','相对剂量'),l('Width / nm','线宽 / nm'));
  return output(a,l('Line response','线宽响应'),l('Width depends on exposure even though the spacing of the maxima is constant.','光强峰之间的距离固定，线宽仍随曝光量而改变。'),l('Threshold model','阈值模型'),a.curve(q=>idealWidth(q),teal)+a.cursor(dose,idealWidth(dose),orange));
 }
 if(i===32){
  const a=chart([0,5,10,15,20,25,30,35,40],[0,.1,.2,.3,.4,.5],l('Cycles per 320 nm','每 320 nm 周期数'),l('Fourier amplitude','傅里叶幅度'));
  const svg=fit.peaks.slice(0,s.bins).map((v,j)=>seg(a,j+1,0,j+1,v,j+1===s.best?orange:blue,4)).join('');
  return output(a,l('Strongest periodic signal','最强周期信号'),l('The peak gives 10 cycles in the field. Smaller harmonics reflect the shape of each line.','主峰表示视场内有 10 个周期。较弱的谐波反映线条轮廓。'),sim,svg);
 }
 if(i===33){
  const a=chart([-4,-2,0,2,4],[-160,-80,0,80,160],l('Line number','线序号'),l('Centre / nm','中心位置 / nm'));
  return output(a,l('Fitted centres','中心位置拟合'),l('The slope through nine complete line centres estimates the pitch.','拟合九条完整线条的中心位置，由直线斜率估计周期。'),sim,a.curve(j=>j*s.slope+s.origin,teal)+s.lines.map((v,k)=>pt(a,k-4,v,orange)).join(''));
 }
 if(i===35){
  const a=chart([0,16,32,48,63],[-2,-1,0,1,2],l('Image column','图像列序号'),l('Edge deviation / nm','边缘偏移 / nm'));
  const v=(r,j)=>fit.edges[r][j].x-fit.meanEdge[j];
  const svg=[9,10].map((j,k)=>list(a,fit.edges.map((e,r)=>[r,v(r,j)]),k?hot:blue,2)).join('');
  return output(a,l('Variation along one line','沿线边缘的起伏'),l('The left and right edge traces are centred separately. Noise contributes to both.','左右边缘分别减去各自均值，两者都受噪声影响。'),sim,svg+a.cursor(row,v(row,9),orange));
 }
 const a=chart([-80,-40,0,40,80],[0,.25,.5,.75,1],coord,l('Grayscale','灰度'));
 const z=i===36?fit.signal:fit.image[row];
 const svg=list(a,z.flatMap((v,j)=>Math.abs(pixel(j))<80?[[pixel(j),v]]:[]),navy)
  +seg(a,-80,.49,80,.49,teal,1.6,'4 4')
  +(i===36?extract(z):fit.edges[row]).filter(e=>Math.abs(e.x)<80).map(e=>pt(a,e.x,.49,e.dir>0?hot:blue,3.5)).join('')
  +(i===31||i===34?seg(a,u,0,u,1,orange,1.6,'4 4'):'')
  +(i===34?seg(a,s.left,.49,u,.49,orange,3):'');
 return output(a,i===36?l('Mean profile','平均轮廓'):l('Measured cross-section','测量截面'),l('The two colours indicate opposite edge directions. The distance between consecutive rising edges estimates one period.','两种颜色代表不同的边缘方向。相邻上升沿间的距离给出一个周期的估计。'),sim,svg);
}
