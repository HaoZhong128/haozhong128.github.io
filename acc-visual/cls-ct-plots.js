import {CT,scan,probeU,coord} from './cls-ct.js';
import {clamp,lerp} from './cls-time.js';
const q=n=>+n.toFixed(2),navy='#203e5f',blue='#126bbf',dim='#506b80',soft='#d5e3ec',teal='#007b76',amber='#bd5c0b';
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const text=(x,y,value,c=dim,a='start',bold=false,size=14)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+a+'" style="fill:'+c+';font-size:'+size+'px;font-weight:'+(bold?650:450)+'">'+value+'</text>';
const line=(points,c=soft,w=1,dash='none')=>points.length>1?'<polyline fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'" points="'+points.map(p=>p.map(q).join(',')).join(' ')+'"/>':'';
const circle=(x,y,r,c,edge='none',w=1)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
const dot=(x,y,c,r=4)=>circle(x,y,r,c,'white',1.2);
const box=(x,y,w,h,c,r=5)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
function notes(rows){
 return box(478,10,222,224,'#e8f1f7',10)+rows.map(([k,v,c],i)=>{
  const y=34+72*i;
  return (i?line([[495,y-17],[681,y-17]],'#c3d8e5'):'')+text(495,y,k)+text(495,y+26,v,c||navy,'start',true,17);
 }).join('');
}
function plot(xt,yt,h,v,min=yt[0],max=yt.at(-1)){
 const x=a=>58+(a-xt[0])/(xt.at(-1)-xt[0])*380,y=a=>185-(a-min)/(max-min)*150;
 let svg=text(58,20,v,navy,'start',true)+text(248,233,h,navy,'middle');
 if(h)for(const u of xt)svg+=line([[x(u),35],[x(u),185]])+text(x(u),207,u,dim,'middle');
 for(const u of yt)svg+=line([[58,y(u)],[438,y(u)]])+text(48,y(u)+5,u,dim,'end');
 return {x,y,svg};
}


const {N}=CT;
const guide=(v,u,p,c=amber)=>line([[v.x(u),35],[v.x(u),185]],c,1.1,'3 3')+dot(v.x(u),v.y(p),c,4.6);
const slice=(v,fn,c=teal)=>line(series(N,i=>[v.x(coord(i)),v.y(fn(i))]),c,1.85);
export function ctPlot(id,s,lang){
 const l=(en,zh)=>lang==='zh'?zh:en,{f,row,channel:i,frame,band,rayRow}=s;
 const axis=l('Strip position u / mm','采样位置 u / mm'),xt=[-11,-5.5,0,5.5,11];
 const {raw,dark,flat,p,filtered,mu,frames,rawFrames}=scan();
 const synthetic=l('Synthetic absorption model','吸收模型合成数据');
 let title,description,svg,note=synthetic;
 if(id==='cell'||id==='stack'){
  const all=id==='stack';
  title=all?l('Overlap at each step','相邻扫描略有重叠'):l('A single field of view','一次照亮多高');
  description=all?l('Overlapping neighbouring volumes lets the experiment align adjacent scans. The total includes stage motion and the return.','用相邻扫描的共同区域拼接体数据。总耗时包含移动和复位。'):l('A 22 mm field covers the diameter. The narrow vertical field covers only part of the 65 mm height.','22 mm 视场覆盖整个直径，竖直方向只能覆盖 65 mm 高度中的一小段。');
  note=all?l('Exposure total · 69.3 s','累计曝光 69.3 s'):l('Published scan dimensions','文献扫描尺寸');
  svg=box(48,26,367,184,'#e8f1f7',8)+box(181,28,51,180,navy,4);
  const count=all?band:1;
  for(let k=0;k<count;k++){
   const y=all?28+k*19.91:107;
   svg+=box(140,y,133,20.72,k===count-1?'#f4ba48':'#51b5ae',1);
   if(all)svg+=text(128,y+15,String(k+1),dim,'end',true);
  }
  svg+=line([[290,28],[295,28],[295,208],[290,208]],dim,1.4)+text(306,123,'65 mm',navy);
  svg+=text(206,229,'18 mm',navy,'middle',true);
  svg+=notes(all?[[l('Bands shown','示意分段'),band+' / 9',teal],[l('Projections','投影总数'),'9 × 700'],[l('Including return','含复位'),'365 s']]:[[l('Horizontal','水平'),'22 mm'],[l('Vertical','竖直'),'7.48 mm',amber],[l('Height fraction','高度占比'),'11.5%']]);
 }else if(id==='section'||id==='reconstruct'){
  const origin=id==='section';
  title=origin?l('Across the winding','穿过卷绕层'):l('Compare the same row','比较同一行');
  description=origin?l('The peaks mark each crossing of the denser winding. The empty centre attenuates no photons in this model.','各个尖峰对应较密的卷绕层。模型中空心区域不衰减光子。'):l('Teal shows the reconstruction over the grey input profile. The finite pitch and window smooth thin interfaces.','青色是重建值，灰色是模型原值。采样有限且采用了窗函数，薄界面会变平滑。');
  const j=88*N,v=plot(xt,[0,.2,.4,.6],l('Position x / mm','位置 x / mm'),'μ / mm⁻¹',-.045,.66);
  svg=v.svg+slice(v,k=>mu[j+k],origin?teal:'#9aafbd');
  if(origin){
   const k=Math.round(f*(N-1));svg+=guide(v,coord(k),mu[j+k]);
  }else svg+=slice(v,k=>frames[frame][j+k]);
  svg+=notes(origin?[[l('Model pitch','卷绕节距'),'0.93 mm'],[l('Central bore','中心孔'),'Ø 2.62 mm'],[l('Tab radius from axis','标记到轴的距离'),'5 mm']]:[[l('Added views','叠加投影数'),frame*6+' / 180',teal],[l('Synthetic pixel','合成像素'),'125 µm'],[l('Tag coordinate u','标记投影 u'),s.u.toFixed(2)+' mm',amber]]);
 }else if(id==='attenuation'){
  title=l('From path to transmission','从路径到透射率');
  description=l('Move across the cell and compare the selected ray with the curve. Two identical layers multiply their transmissions.','横穿电芯，比较高亮光线与曲线上对应位置。两层相同材料的透射率相乘。');
  const v=plot([0,1,2,3,4],[0,.25,.5,.75,1],l('Line integral p','线积分 p'),'T = exp(−p)');
  svg=v.svg+line(series(121,k=>[v.x(k/30),v.y(Math.exp(-k/30))]),teal,2.1)+guide(v,p[i],Math.exp(-p[i]));
  svg+=notes([['u',coord(i).toFixed(2)+' mm'],['p',p[i].toFixed(3),amber],['T',(100*Math.exp(-p[i])).toFixed(1)+'%',teal]]);
 }else if(id==='scintillator'||id==='calibrate'){
  const sensor=id==='scintillator';
  title=sensor?l('Light across the stripe','条带亮度'):l('Three exposures','三组读数');
  description=sensor?l('Compare equally spaced channels. An unobstructed edge receives more light than a path through the winding.','比较等间距通道。两侧无遮挡处比穿过卷绕层的路径更亮。'):l('The open beam has a nonuniform profile. Remove the dark signal before dividing by the open-beam intensity.','空束在不同位置并不均匀。先扣暗场，再除以对应的空束强度。');
  const v=plot(xt,[0,6,12,18,24],axis,l('Signal / 1000 counts','信号 / 千计数'),-.4,25);
  svg=v.svg+slice(v,k=>raw[k]/1000);
  if(!sensor)svg+=slice(v,k=>dark[k]/1000,navy)+slice(v,k=>flat[k]/1000,blue);
  const k=sensor?Math.round(f*(N-1)):i;
  svg+=guide(v,coord(k),raw[k]/1000);
  svg+=notes(sensor?[[l('Screen position','屏面坐标'),coord(k).toFixed(2)+' mm'],[l('Signal','信号'),String(raw[k]),teal],[l('Material','闪烁体'),'LuAG:Ce']]:[['I',String(raw[i]),teal],['F',String(flat[i]),blue],['D',String(dark[i]),navy]]);
 }else if(id==='camera'){
  title=l('From 22 mm to 11 mm','从 22 mm 缩到 11 mm');
  description=l('Rays from each object point meet again at half the distance from the axis, on the opposite side.','同一个物点发出的光线在光轴另一侧会合，到光轴的距离减半。');
  note=l('Unfolded thin-lens model','展开的薄透镜示意');
  svg=line([[47,115],[437,115]],dim,1,'4 4')+box(297,24,11,182,'#aed8ea',5)+box(48,34,5,162,teal,2)+box(425,74,5,82,navy,2);
  for(const sign of [-1,1])for(const a of [-59,0,59]){
   const path=[[53,115+sign*67],[302,115+a],[426,115-sign*33.5]],color=sign===1?blue:amber;
   svg+=line(path,color,1.65);
   const t=s.travel,j=t<2/3?0:1,h=clamp(j?3*t-2:1.5*t);
   svg+=dot(...path[j].map((v,i)=>lerp(v,path[j+1][i],h)),color,3.1);
  }
  svg+=text(53,224,'22 mm',navy,'middle')+text(426,224,'11 mm',navy,'middle');
  svg+=notes([[l('Optical ratio','成像倍率'),'−0.5×'],[l('Sensor pixel','传感器像元'),'11 µm',teal],[l('At the cell','等效采样'),'22 µm']]);
 }else if(id==='rotation'||id==='sinogram'){
  title=l('Track the same point','追踪同一个标记');
  description=l('The tab lies 5 mm from the axis. Its detector coordinate follows the same curve traced on the projection map.','标记到旋转轴距离为 5 mm，其投影位置与正弦图中的轨迹一致。');
  const v=plot([0,45,90,135,180],[-5,0,5],l('Angle θ / °','角度 θ / °'),'u / mm',-5.7,5.7);
  svg=v.svg+line(series(row+1,k=>[v.x(k),v.y(probeU(k*Math.PI/180))]),teal,2.1)+guide(v,row,probeU(s.theta));
  svg+=notes([['θ',row+'°'],['u',probeU(s.theta).toFixed(2)+' mm',amber],[l('Recorded views','已采角度'),s.acquired+' / 180']]);
 }else if(id==='backproject'){
  title=l('The bore fills with blur','中心孔被模糊填满');
  description=l('The true central bore is empty. Backprojection gives its centre a positive value because rays also crossed the winding.','中心孔本是空的。穿过这里的光线还经过卷绕层，直接回填会让孔内出现非零信号。');
  note=l('Unfiltered sum scaled by 1/12','未滤波叠加值按 1/12 缩放');
  const v=plot(xt,[0,1,2,3],l('Position x / mm','位置 x / mm'),l('Backprojection','反投影值'),0,3.65),data=rawFrames[frame],n=88*N;
  svg=v.svg+slice(v,k=>data[n+k])+guide(v,coord(88),data[n+88]);
  svg+=notes([[l('Directions','方向'),frame+' / 12'],['θ',rayRow+'°'],[l('Central signal','中心信号'),data[n+88].toFixed(3),amber]]);
 }else{
  title=l('An edge creates two signs','边缘出现正负两侧');
  description=l('Grey shows the unfiltered profile scaled to fit. Teal is the filtered row at 60°. Negative values contribute to the sum.','灰色是缩放后的原始投影。青色是 60° 方向的滤波结果。负值也参与叠加。');
  const v=plot(xt,[-1,-.5,0,.5,1],axis,l('Filtered row / mm⁻¹','滤波值 / mm⁻¹'),-1,1.2),k=Math.round(f*(N-1)),n=60*N;
  svg=v.svg+slice(v,x=>p[n+x]/4,'#9aafbd')+slice(v,x=>filtered[n+x])+guide(v,coord(k),filtered[n+k]);
  svg+=notes([['u',coord(k).toFixed(2)+' mm'],['p',p[n+k].toFixed(3)],[l('Filtered','滤波值'),filtered[n+k].toFixed(3),teal]]);
 }
 return {title,description,note,svg};
}
