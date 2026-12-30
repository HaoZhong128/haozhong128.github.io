import {scope as C,idealContrast,probes,ray,measure,field,corrected,signedColour,cascades} from './bessy-speem.js';
import {fraction,smooth,mix,lerp} from './bessy-time.js';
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

const violet='#774db5',gray='#90a8b7',spot='#d46717';
const signed=v=>(v>=0?'+':'')+v.toFixed(3);
function cut(data,x,y,fn,color,dash='none'){
 let seg=[],v='';
 for(let j=0;j<256;j++){
  const p=data[32768+j];
  if(!p.valid){v+=line(seg,color,1.65,dash);seg=[];continue;}
  seg.push([x((j+.5)*5/256),y(fn(p))]);
 }
 return v+line(seg,color,1.65,dash);
}
export function speemPlot(stage,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;let title,description,note,svg='';
 const {f,y:height,probe,p,step,sample}=s;
 const a=measure(probe,1),b=measure(probe,-1);
 if(stage==='surface'){
  title=l('Two different axes','两条不同的轴线');
  description=l('The X-rays approach at a shallow angle. The microscope looks along the surface normal, collecting the emitted electrons.','X 射线以小角度掠入。显微镜沿表面法线收集逸出的电子。');
  note=l('Beam footprint and field enlarged','光斑和显微视场放大示意');
  svg=box(24,166,430,29,'#a8c5d9')+box(24,162,430,6,navy,0)+line([[273,36],[273,162]],dim,1.8,'5 4');
  svg+=line([[32,93],[273,162]],spot,3.1)+line([[254,150],[273,162],[249,165]],spot,2);
  svg+=text(37,77,l('Circular X-rays','圆偏振 X 射线'),amber,'start',true)+text(192,153,'16°',amber,'end',true);
  svg+=text(335,82,l('Electrons','电子'),blue,'start',true)+text(288,25,l('Normal','法线'),navy);
  for(const dx of [-25,0,25]){
   const x=273+dx;
   svg+=line([[x,161],[x,59]],blue,1.5)+line([[x-6,67],[x,59],[x+6,67]],blue,2);
   svg+=dot(x,159-97*((3*f+.02*dx+1)%1),blue);
  }
  svg+=text(240,220,l('Iron film','含铁薄膜'),navy,'middle')+notes([[l('Beam to film','光束与薄膜'),'16°',amber],[l('Beam to normal','光束与法线'),'74°',blue],[l('Field width','视场宽度'),'5 µm',teal]]);
 }else if(stage==='absorption'){
  title=l('A helicity-dependent transition','螺旋度影响跃迁概率');
  description=l('The circular polarization affects the transition probability. The photon energy remains 707 eV in both exposures.','圆偏振光的螺旋度影响跃迁概率。两次曝光的入射光子能量均为 707 eV。');
  note=l('Illustrative levels and occupations','能级与占据情况示意');
  const t=smooth(fraction(f,.40,.74));
  svg=box(64,44,333,35,'#cce9e0')+text(65,29,l('Unoccupied 3d states','未占据的 3d 态'),teal,'start',true);
  svg+=line([[63,186],[396,186]],navy,3)+text(65,214,l('Fe 2p₃/₂ core level','铁 2p₃/₂ 芯能级'),navy,'start',true);
  for(const x of [109,154,298])svg+=dot(x,186,blue,7);
  svg+=line([[226,181],[226,66]],blue,2,'4 4')+line([[218,75],[226,65],[234,75]],blue,2)+text(250,132,'707 eV',amber,'start',true);
  svg+=circle(226,186,8,'none',amber,2)+dot(226,lerp(186,61,t),blue,7.3);
  svg+=notes([[l('Absorption edge','吸收边'),'Fe L₃'],[l('Polarization','圆偏振度示例'),'|P₃| = 0.90',teal],[l('Core hole','芯空穴'),t<.1?l('Pending','尚未形成'):l('Created','已形成'),amber]]);
 }else if(stage==='cascade'){
  title=l('The surface favours escape','近表面电子更易逸出');
  description=l('Watch a collision split the energy between two paths. Three example tracks emerge from the surface. Others end inside the film.','观察电子在碰撞后如何传递能量。示例中三条轨迹越过表面，其余轨迹在薄膜内终止。');
  note=l('Selected paths · no absolute yield','路径示例 · 不代表实际产额');
  const pos=p=>[51+p[2]*38800,116-p[1]*18600];let escaped=0;
  svg=box(23,116,426,105,'#dfebf4')+line([[23,116],[449,116]],teal,2)+text(29,107,l('Vacuum','真空'),dim)+text(33,213,l('Film','薄膜'),dim);
  for(const [j,[a,b,start,end]] of cascades.entries()){
   const u=fraction(f,start,end),v=mix(a,b,u),c=j>4?dim:blue;
   if(u>0){svg+=line([pos(a),pos(v)],c,2.2)+dot(...pos(v),c);}
   if(v[1]>0)escaped++;
  }
  svg+=notes([[l('Collisions','碰撞次数'),String(Number(f>.22)+Number(f>.43)),blue],[l('Escaped here','示意逸出数'),escaped+' / 3',teal],[l('Surface sensitivity','表面敏感深度'),'≈ 5 nm']]);
 }else if(stage==='extractImage'){
  title=l('Energy from the extraction gap','提取间隙中的能量变化');
  description=l('An electron gains one electronvolt per volt of potential rise. At the objective it has gained 20 keV in this example.','电子每经过 1 V 的电势升高就获得 1 eV 动能。本例到达物镜时共获得 20 keV。');
  note=l('Uniform field · initial energy excluded','均匀场示意 · 仅计新增动能');
  const v=plot([0,25,50,75,100],[0,5,10,15,20],l('Distance across the gap / %','间隙内路程 / %'),l('Energy gain / keV','新增动能 / keV'));
  const t=height/C.gap;
  svg=v.svg+line([[v.x(0),v.y(0)],[v.x(100),v.y(20)]],soft,3)+line([[v.x(0),v.y(0)],[v.x(100*t),v.y(20*t)]],blue,3);
  svg+=dot(v.x(100*t),v.y(20*t),blue,6)+notes([[l('Potential rise','电势差'),(20*t).toFixed(1)+' kV',violet],[l('Charge','电子电荷'),'−e'],[l('Kinetic gain','动能增量'),(20*t).toFixed(1)+' keV',blue]]);
 }else if(stage==='electronLens'||stage==='pixels'){
  const final=stage==='pixels';
  title=final?l('Where the electrons land','电子最后落在哪里'):l('Two successive images','两级电子成像');
  description=final?l('The two bundles converge on separate pixels. The scale refers to the model column. The simulated image samples 5 µm across the specimen.','两组电子落在不同的像素上。图中位置对应示意光柱，合成图像在样品上的宽度为 5 微米。'):l('Follow each colour through the same lenses. Rays of one colour meet at the intermediate plane and again at the detector.','同一颜色表示同一物点。每组轨迹先在中间像面会聚，随后在探测器上再次会聚。');
  note=l('Unfolded ideal column · geometry scaled','理想电子光柱展开示意 · 尺度已调整');
  const v=plot([0,25,50,75,100],[-16,-8,0,8,16],l('Position along column / %','沿光柱位置 / %'),l('Transverse position · model units','横向位置 · 模型单位'));
  const x=t=>v.x(t*100/C.detector),y=t=>v.y(t*1000);
  svg=v.svg;
  for(const t of [C.objective,C.projector])svg+=line([[x(t),35],[x(t),185]],teal,3.3);
  svg+=line([[x(C.image),35],[x(C.image),185]],dim,1.6,'3 3');
  for(const [j,pixel]of probes.slice(0,2).entries())for(const u of [-.045,0,.045]){
   const c=j?teal:blue,xy=t=>[x(t),y(ray(pixel,u,0,t)[0])];
   svg+=line([0,C.objective,C.projector,C.detector].map(xy),c,1.5)+dot(...xy(height),c,3.8);
  }
  svg+=notes([[l('Object','物体'),'1×'],[l('Inverted image','中间倒像'),'−1.5×',teal],[l('Display image','最终示意像'),'+6×',blue]]);
 }else if(stage==='positive'||stage==='negative'){
  const minus=stage==='negative';
  title=minus?l('Same point, opposite helicity','同一位置，反向螺旋度'):l('Counting at one marked point','标记位置的计数');
  description=minus?l('The first exposure stays in orange. Purple tracks the second exposure at the same point. Both accumulate over the same time.','橙线保留第一次曝光，紫线记录相同像素的第二次曝光。两次曝光的时长相同。'):l('The white ring marks one pixel. Flashes sample new counts across the full detector. Image brightness is scaled to equal exposure.','白圈标出取样像素。闪点来自整个探测器的新增计数，图像亮度换算到相同曝光时长。');
  note=l('Synthetic electrons · equal exposure times','合成电子计数 · 两次等时曝光');
  const v=plot([0,3,6,9,12],[0,1000,2000,3000,4000],l('Exposure interval','曝光时间段'),l('Electron counts','电子计数'));
  svg=v.svg;
  for(const h of (minus?[1,-1]:[1])){
   const k=h===s.h?step:C.steps,c=h===1?spot:violet;
   const paths=series(k+1,i=>[v.x(i),v.y(measure(probe,h,i).N)]);
   svg+=line(paths,c,2.3)+dot(...paths.at(-1),c,5);
  }
  svg+=notes([['N₊',String(minus?a.N:sample.N),spot],['N₋',minus?String(sample.N):'—',violet],[l('Relative flux','相对通量'),sample.F.toFixed(3)]]);
 }else if(stage==='normalize'){
  title=l('Removing an illumination bias','消除照明差异');
  description=l('Both corrected counts refer to the same incident flux. The side images show the two exposures together.','把两次计数换算到相同入射通量。两侧小图分别保留两种螺旋度下的图像。');
  note=l('Known dark signal · registered images','暗计数已知 · 两图已配准');
  const v=plot([0,1], [0,1000,2000,3000,4000],'',l('Counts at the marked point','标记位置的计数'));
  svg=v.svg;
  for(const [j,m]of [a,b].entries()){
   const x=148+198*j,c=j?violet:spot,k=corrected(m,s.alpha);
   svg+=text(x,209,j?l('Negative','负螺旋度'):l('Positive','正螺旋度'),c,'middle',true);
   svg+=box(x-32,v.y(m.N),29,v.y(0)-v.y(m.N),gray,2)+box(x+3,v.y(k),29,v.y(0)-v.y(k),c,2);
   svg+=text(x,v.y(Math.max(m.N,k))-6,Math.round(k),c,'middle',true);
  }
  svg+=text(250,233,s.alpha<.5?l('Subtract the dark frame','减去暗场'):l('Divide by normalized flux','除以相对通量'),navy,'middle');
  svg+=notes([[l('Raw signal','原始计数'),String(sample.N),dim],[l('Dark counts','暗计数'),sample.D],[s.h>0?'I₊':'I₋',corrected(sample,s.alpha).toFixed(1),s.h>0?spot:violet]]);
 }else{
  const last=stage==='projection';
  title=last?l('One line across three domains','跨越三个磁畴的剖线'):l('Difference divided by sum','差分除以和');
  description=last?l('The teal dashed line is the ideal model. The solid line includes blur and counting noise. The white ring tracks the selected pixel.','青色虚线表示理想模型，实线加入成像模糊和计数噪声。白圈所选像素对应曲线上的圆点。'):l('Compare the corrected signals at one pixel. The line shows the asymmetry for the same row of the detector.','对照同一点的两次校正信号。曲线给出探测器同一行的归一化差分。');
  note=l('Synthetic XMCD · fixed scale ±0.20','合成 XMCD · 固定色标 ±0.20');
  const v=plot([0,1,2,3,4,5],[-.2,-.1,0,.1,.2],l('Across the field / µm','视场内位置 / µm'),'A');
  const x=v.x((probe%256+.5)*5/256);
  svg=v.svg+line([[58,v.y(0)],[438,v.y(0)]],gray,1.2)+cut(field(),v.x,v.y,p=>p.A,navy);
  if(last)svg+=cut(field(),v.x,v.y,p=>idealContrast(p.m),teal,'5 4');
  svg+=line([[x,35],[x,185]],teal,1.4,'3 2')+dot(x,v.y(p.A),p.A<0?blue:spot,5.4);
  for(let j=0;j<80;j++)svg+=box(125+3.12*j,7,3.22,12,'rgb('+signedColour(-.2+.4*j/79).join(',')+')',0);
  svg+=text(114,19,'−0.20',blue,'end')+text(386,19,'+0.20',amber);
  svg+=notes([['I₊',p.plus.toFixed(1),spot],['I₋',p.minus.toFixed(1),violet],['A',signed(p.A),p.A<0?blue:amber]]);
 }
 return {title,description,note,svg};
}
