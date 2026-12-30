import {PANEL,grid,diffractionState,columnIndex,samplePixel} from './alba-diffraction.js';

const blue='#1768c9',orange='#d66712',teal='#007c83',rose='#be325e',violet='#7553be',ink='#204860',muted='#547187';
const colors=[orange,teal,'#c39214',violet,blue];
const q=n=>+n.toFixed(2),clamp=x=>Math.max(0,Math.min(1,x));
const txt=(x,y,t,align='start',c=muted,h=14,b=false)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-size:'+h+'px;font-weight:'+(b?600:400)+'">'+t+'</text>';
const group=(id,body)=>'<g class="dac-'+id+'">'+body+'</g>';
const pts=p=>p.map(row=>row.map(q).join(',')).join(' ');
const line=(points,c='#dce6ed',w=1,dash='none')=>points.length<2?'':'<polyline fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-dasharray="'+dash+'" points="'+pts(points)+'"/>';
const poly=(points,c)=>'<polygon points="'+pts(points)+'" fill="'+c+'"/>';
const dot=(x,y,c,r=3.5,stroke='white')=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width=".8"/>';
const rect=(x,y,w,h,c,r=2)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
const map=(a,fn)=>a.map(fn).join('');
const scale=(a,b,u,v)=>t=>u+(v-u)*(t-a)/(b-a);
function axes(xt,yt,xName,yName,left=54){
 const right=453,top=38,bottom=188;
 const x=scale(xt[0],xt.at(-1),left,right),y=scale(yt[0],yt.at(-1),bottom,top);
 const grid=txt(left,21,yName,'start',ink,14,true)+txt((left+right)/2,236,xName,'middle',ink)+
  map(xt,v=>line([[x(v),top],[x(v),bottom]])+txt(x(v),210,v,'middle'))+
  map(yt,v=>line([[left,y(v)],[right,y(v)]])+txt(left-9,y(v)+4.5,v,'end'));
 return {x,y,grid:group('axes',grid)};
}
function readout(rows){
 return group('readout',rect(482,9,214,224,'#eaf2f7',10)+map(rows,([name,value,c],i)=>{
  const y=34+i*72;
  return (i?line([[500,y-18],[678,y-18]],'#ccdee9'):'')+txt(500,y,name,'start',muted,13)+txt(500,y+27,value,'start',c||ink,18,true);
 }));
}

function section(s,w){
 let drawing=txt(19,24,w('Beam path','入射方向'),'start',ink,14,true)+txt(229,24,w('Metal gasket','金属垫片'),'middle',ink)
  +txt(439,24,w('Stop','挡束器'),'middle',ink);
 for(const sign of [-1,1]){
  const face=229+sign*10,back=229+sign*140;
  drawing+=poly([[face,105],[back,48],[back,198],[face,141]],'#abdded')
    +poly([[face,105],[back,48],[back,85],[face,116]],'#73b9d1')
    +poly([[face,141],[back,198],[back,162],[face,131]],'#79c5d9')
    +line([[face,105],[back,48],[back,198],[face,141],[face,105]],'#418bac',1.5)
    +rect(220,sign===1?138:43,18,65,'#ba8542');
  drawing+=txt(229+sign*109,225,w('Diamond','金刚石'),'middle',blue);
 }
 for(let i=0;i<28;i++)drawing+=dot(223+i%4*4,111+Math.floor(i/4)*4,i%2?orange:'#c99621',2,'none');
 drawing+=txt(229,225,w('Powder','粉末'),'middle',orange,14,true)+rect(436,100,10,46,ink);
 const tip=18+418*clamp(s.f/.64);
 drawing+=line([[18,123],[tip,123]],orange,2);
 for(let i=0;i<13;i++){
  const x=18+418*((i/13+2*s.f)%1);if(x<=tip)drawing+=dot(x,123,'#ffb11f',3.3,orange);
 }
 return drawing;
}

function cone(s,w){
 const px=35,py=124,k=.89,plane=px+PANEL.distance*k;
 let drawing=txt(px,23,w('Side view','侧视'),'start',ink,14,true)+txt(393,23,w('Face view','正视'),'middle',ink,14,true)+
  line([[px,py],[plane,py]],'#8facbd',1.3,'4 4')+line([[plane,35],[plane,213]],muted,3)+dot(px,py,orange,5);
 drawing+=rect(307,35,172,181,'#193551',5);
 for(const [i,r] of s.rings.entries()){
  const t=clamp((s.f-.065-i*.103)/.44);
  if(!t)continue;
  for(const sign of [-1,1]){
   const end=[px+PANEL.distance*k*t,py+sign*r.radiusMM*k*t];
   drawing+=line([[px,py],end],colors[i],1.6)+dot(...end,colors[i],3);
  }
  if(t===1)drawing+='<circle cx="393" cy="125" r="'+q(r.radiusMM*.705)+'" fill="none" stroke="'+['#ff9748','#6edfd4','#ffd061','#b4a1ef','#75bcff'][i]+'" stroke-width="2.1"/>';
 }
 return drawing+txt((px+plane)/2,232,'L = 250 mm','middle',ink)+txt(393,232,w('Ideal geometry','理想几何'),'middle');
}

function column(s,w){
 const g=grid(),i=columnIndex,dx=s.probe.x;
 const {x,y,grid:axis}=axes([-120,-60,0,60,120],[0,35,70,105,140],w('Sensor y (mm)','探测器 y (mm)'),w('Counts in one column','单列像素计数'),203);
 let drawing=txt(82,21,w('Sensor layout','传感器排列'),'middle',ink,14,true)+rect(9,39,146,153,ink,3);
 for(let j=0;j<18;j++)drawing+=rect(11+j%3*47.75,41+Math.floor(j/3)*25.05,46.6,23.1,'#476887',.5);
 const col=82+dx*.61;
 drawing+=line([[col,41],[col,189]],'#ffba4a',2.4)+txt(82,216,'x = 5.25 mm','middle',orange);
 let trace=[];
 for(let j=0;j<g.height;j++){
  const {k,y:u}=samplePixel(i,j);
  if(u< -120||u>120)continue;
  if(g.mask[k]){
   drawing+=line(trace,blue,1.4);trace=[];
   drawing+=rect(x(u)-.77,38,1.54,150,'#d7e2ea',0);
  }else trace.push([x(u),y(Math.min(140,s.image[k]))]);
 }
 return axis+drawing+line(trace,blue,1.4)+dot(x(s.probe.y),y(Math.min(140,s.probe.counts)),orange,4.4);
}

function profile(s,w,compare){
 const ticks=compare?[9.5,10,10.5,11,11.5,12,12.5,13]:[8,11,14,17,20,23];
 const {grid,x,y}=axes(ticks,[0,30,60,90,120],w('Scattering angle 2θ (°)','散射角 2θ (°)'),w('Mean counts per sampled pixel','每个采样像素的平均计数'));
 function trace(bins,c,dash){
  let path=[],out='';
  for(const b of bins){
   if(b.angleDeg<ticks[0]||b.angleDeg>ticks.at(-1))continue;
   if(!b.used){out+=line(path,c,2,dash);path=[];}
   else path.push([x(b.angleDeg),y(Math.min(b.intensity,120))]);
  }
  return out+line(path,c,2,dash);
 }
 let plot=grid;
 if(compare){
  plot+=trace(s.reference,blue,'4 3')+txt(300,21,w('Initial','初始'),'start',blue,14,true)+txt(392,21,w('Now','当前'),'start',orange,14,true);
 }
 plot+=trace(s.bins,compare?orange:teal);
 if(!compare){
  const k=s.bins.find(b=>Math.abs(b.angleDeg-s.angleDeg)<=.02);
  if(k?.used)plot+=dot(x(k.angleDeg),y(Math.min(k.intensity,120)),orange,4.5);
 }
 return plot;
}
function lattice(s,w){
 const {grid,x,y}=axes([0,2,4,6,8,10,12,14],[0,.25,.5,.75,1],'N = h² + k² + l²','1 / d²   (Å⁻²)');
 if(!s.fit)return grid;
 const f=s.fit,last=f.peaks.at(-1);
 const end=Math.min(14,.97/f.slope);
 return grid+line([[x(0),y(0)],[x(end),y(f.slope*end)]],teal,2.1)+map(f.peaks,(p,i)=>{
  const a=x(p.n),b=y(p.invD2),shade=p===last?orange:blue;
  return dot(a,b,shade,p===last?5.8:4.7)+txt(a,b+(i%2===1?24:-14),'('+p.hkl+')','middle',shade,14,true);
 });
}

export function diffractionPlot(stage,f,lang='en'){
 const s=diffractionState(stage,f);if(!s)return null;
 const w=(en,zh)=>lang==='zh'?zh:en;
 const note=w('Synthetic diffraction example','合成衍射示例');
 function show(title,description,drawing,rows){
  return {title,description,note,svg:group('plot',drawing+readout(rows))};
 }
 if(stage==='anvil')return show(w('Inside the gasket','垫片孔中的样品'),
  w('Two diamond tips hold the powder. A direct X-ray beam crosses the sample and ends at the beamstop. Dimensions are enlarged.','两颗金刚石的砧面夹住粉末。直射 X 光穿过样品，止于挡束器。局部尺寸放大。'),section(s,w),
  [[w('Photon energy','光子能量'),'30 keV',orange],[w('Wavelength','波长'),PANEL.wavelength.toFixed(4)+' Å',teal],[w('Powder structure','粉末结构'),w('Cubic · fcc','面心立方'),blue]]);
 if(stage==='powder')return show(w('From cones to rings','衍射锥与衍射环'),
  w('Crystallites in many orientations scatter at the same 2θ. Each cone cuts the flat sensor in a ring.','取向不同的晶粒在相同的 2θ 角散射。每个衍射锥与平面探测器相交成环。'),cone(s,w),
  [[w('Plane family','晶面族'),'{111}',orange],[w('Scattering angle','散射角'),s.angleDeg.toFixed(3)+'°',teal],[w('Radius on sensor','衍射环半径'),s.radiusMM.toFixed(2)+' mm',blue]]);
 if(stage==='pixels')return show(w('Read one column','读取一列像素'),
  w('The pale circle locates the sampled pixel in the gold column. Its count is the orange point. Grey stripes mark gaps and shadows. The frame samples one pixel in 25.','白圈定位金色列内的像素。橙点跟踪它的计数。灰色条带标记遮挡和缝隙。每 5 × 5 个像素采样一个。'),column(s,w),
  [[w('Relative exposure','相对曝光量'),Math.round(100*s.exposure)+' %',orange],[w('Sensor pitch','像素间距'),'150 µm',teal],[w('Pixel counts','标记像素计数'),String(s.probe.counts),orange]]);
 if(stage==='integration'){
  const b=s.bins.find(b=>Math.abs(b.angleDeg-s.angleDeg)<=.02);
  return show(w('Azimuthal integration','方位角积分'),
   w('Divide each bin sum by its valid pixel count. The orange point tracks the (111) bin as the azimuth sweeps forward. Errors assume Poisson counts.','按 2θ 分组，计数总和除以各组有效像素数。橙点跟随 (111) 分箱。用泊松统计估算不确定度。'),profile(s,w,false),
   [[w('Swept azimuth','已积分的方位角'),Math.round(360*s.sweep)+'°',orange],[w('Bin centre · 2θ','角度分箱中心 · 2θ'),b.angleDeg.toFixed(2)+'°',teal],
    [w('Mean ± std. error','平均值 ± 标准误'),b.used?b.intensity.toFixed(2)+' ± '+b.error.toFixed(2):'—',blue]]);
 }
 if(stage==='compression')return show(w('Smaller lattice spacing','晶面间距减小'),
  w('The first two peaks move to larger angles. The dashed trace holds the starting pattern on the same axes.','前两个峰移向更大的散射角。虚线保留初始衍射图谱，坐标轴固定。'),profile(s,w,true),
  [[w('Simulated strain','设定应变'),(s.strain*100).toFixed(2)+' %',orange],['d₁₁₁',s.rings[0].d.toFixed(4)+' Å',teal],[w('Predicted radius · 111','预测半径 · 111'),s.radiusMM.toFixed(2)+' mm',blue]]);
 return show(w('Infer the lattice','反推晶格常数'),
  w('Peak centroids give d from Bragg’s law. The slope is 1/a². Converting strain to pressure would require a material model.','由各峰质心与布拉格定律求 d。直线斜率为 1/a²。由应变推算压力还需要材料的状态方程。'),lattice(s,w),
  [[w('Peaks used','已纳入的峰'),(s.fit?.n||0)+' / 5',orange],[w('Fitted lattice · a','拟合晶格常数 · a'),s.fit?s.fit.a.toFixed(4)+' Å':'—',teal],
   ['Δa / a₀',s.fit?(100*s.fit.strain).toFixed(3)+' %':'—',blue]]);
}
