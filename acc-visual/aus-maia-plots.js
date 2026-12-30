import {XFM,lines,windows,windowCounts,rasterIndex,acquire,mapRGB,pulseHeight} from './aus-maia.js';
import {fraction} from './aus-time.js';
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
 for(const u of xt)svg+=line([[x(u),35],[x(u),185]])+text(x(u),207,u,dim,'middle');
 for(const u of yt)svg+=line([[58,y(u)],[438,y(u)]])+text(48,y(u)+5,u,dim,'end');
 return {x,y,svg};
}

const fe='#c05120',cu='#007d86',reject='#b63558',dark='#152f4a';
const {nx,ny,low,binWidth,beam}=XFM;
const colour=k=>k==='Fe'?fe:k==='Cu'?cu:dim;
const layerCache=new Map();
function layer(mode,count){
 const key=mode+'-'+count;
 if(layerCache.has(key))return layerCache.get(key);
 const data=acquire(),paths=new Map();
 for(let t=0;t<count;t++){
  const p=data[rasterIndex(t)],rgb=mapRGB(p,mode).map(x=>Math.min(255,Math.round(x/6)*6));
  const k='rgb('+rgb.join(',')+')';
  paths.set(k,(paths.get(k)||'')+'M'+p.x+' '+p.y+'h1v1h-1z');
 }
 const svg='<g shape-rendering="crispEdges">'+box(0,0,nx,ny,'#edf3f7',0)+Array.from(paths,([k,d])=>'<path d="'+d+'" fill="'+k+'"/>').join('')+'</g>';
 if(count===nx*ny)layerCache.set(key,svg);
 return svg;
}
function field(x,y,p,mode,n){
 return '<g transform="translate('+x+' '+y+') scale('+p+')">'+layer(mode,n)+'</g>';
}
const energy=i=>low+i*binWidth;
function histogram(s,l,mode){
 const H=acquire()[XFM.reference].hist,max=Math.ceil(Math.max(...H)/8)*8;
 const {x,y,svg}=plot([5,6,7,8,9,10],series(5,i=>max*i/4),l('Photon energy / keV','光子能量 / keV'),l('Counts per 50 eV bin','每 50 eV 谱道计数'));
 let v=svg;
 for(const k of ['Fe','Cu']){
  if(mode&&k!==mode)continue;
  const [a,b]=windows[k].peak;
  v+=box(x(energy(a)),35,x(energy(b))-x(energy(a)),150,k==='Fe'?'#ffe2cc':'#cdf0ee',0);
  if(mode){
   const [a,b]=windows[k].background;
   v+=box(x(energy(a)),35,x(energy(b))-x(energy(a)),150,'#d8e0ed',0)+text(x(energy((a+b)/2)),29,'B',dim,'middle',true);
  }
  v+=text(x(lines[k].alpha),29,k+' Kα',colour(k),'middle',true);
 }
 for(const [i,n]of s.hist.entries()){
  if(!n)continue;
  const hit=Object.keys(windows).find(k=>i>=windows[k].peak[0]&&i<windows[k].peak[1]);
  v+=box(x(energy(i))+.16,y(n),3.48,y(0)-y(n),hit&&(!mode||mode===hit)?colour(hit):'#6c849b',.25);
 }
 if(!mode&&s.hit.accepted)v+=dot(x(energy(s.hit.bin+.5)),y(s.hist[s.hit.bin]),blue,3.5);
 return v;
}
export function maiaPlot(stage,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 const {f,pixel,visited}=s;
 let title,description,note,svg='';
 if(stage==='sample'){
  title=l('One path in, many paths back','一束入射，多向返回');
  description=l('The beam passes through the narrow centre. Return photons hit the silicon on both sides. The housing ends 2.5 mm before the sample.','入射光穿过中央细孔。部分荧光向上游传播，落在孔两侧的硅阵列上。外壳前端距样品 2.5 mm。');
  note=l('Section · spot enlarged','剖面示意 · 放大光斑');
  svg+=box(110,39,174,158,'#dae5f0',13)+box(120,102,170,32,'#ffffff',0)+box(86,110,199,16,'#bb7546',2)+box(84,115,202,6,'white',0);
  for(const y of [39,135])svg+=box(275,y,12,62,teal,1);
  svg+=box(412,40,15,157,navy,3)+line([[22,118],[412,118]],'#ea9515',2.7);
  for(const y of [45,72,96,141,166,194]){
   const v=(f*4+y*.037)%1;
   svg+=line([[412,118],[287,y]],'#d37a50',1.4)+dot(412-125*v,118+(y-118)*v,fe,3.8);
  }
  svg+=dot(22+390*((f*4)%1),118,'#ec9400',5.2)+dot(412,118,'#ffbe31',6.4);
  svg+=text(86,24,l('Beam bore','入射孔'),navy,'start',true)+text(281,24,'Si',teal,'middle',true)+text(421,24,l('Sample','样品'),navy,'middle',true);
  svg+=line([[287,207],[287,215],[412,215],[412,207]],dim,1.4)+text(350,233,'10 mm',navy,'middle',true)+text(150,222,'18.5 keV →',amber,'middle',true);
  svg+=notes([[l('Bore diameter','入射孔径'),'0.5 mm',blue],[l('Silicon thickness','硅层厚度'),'0.4 mm',teal],[l('Nominal focus','标称焦斑'),'1 µm',amber]]);
 }else if(stage==='vacancy'){
  title=l('Where the photon energy goes','入射光子的能量分配');
  description=l('For this Fe K-shell absorption, the kinetic energy is the incident energy minus the binding energy. Recoil is neglected.','在这次铁 K 层光电吸收中，光电子动能等于入射能量减去结合能。这里忽略反冲。');
  note=l('Energy balance · Fe','能量守恒 · 铁');
  const x=E=>30+E/20*409,h=x(lines.Fe.edge),v=fraction(f,.46,.72);
  svg+=text(30,25,l('Incident X-ray','入射 X 射线'),navy,'start',true)+box(30,38,x(beam)-30,41,'#f4b448',4)+text(x(beam)-12,65,'18.50 keV',dark,'end',true,16);
  svg+=text(30,106,l('Binding energy','结合能'),teal,'start',true)+text(h+12,106,l('Photoelectron kinetic energy','光电子动能'),blue,'start',true);
  svg+=box(30,119,h-30,41,'#d3e8ea',4)+box(h,119,x(beam)-h,41,'#cee3f6',4);
  if(f>=.46)svg+=box(30,119,h-30,41,teal,4)+box(h,119,(x(beam)-h)*v,41,blue,4);
  svg+=text((30+h)/2,145,'7.112 keV',f>=.46?'white':teal,'middle',true,15)+text((h+x(beam))/2,145,'11.388 keV',v>.8?'white':dark,'middle',true,15);
  for(const k of [0,5,10,15,20])svg+=line([[x(k),173],[x(k),180]],dim,1.5)+text(x(k),200,k,dim,'middle');
  svg+=line([[30,173],[439,173]],dim,1.5)+text(228,227,l('Energy / keV','能量 / keV'),navy,'middle');
  svg+=notes([[l('Absorber','吸收原子'),'Fe · Z = 26',navy],[l('Energy balance','能量分配'),'K = Eγ − Eᵦ',blue],[l('K occupancy','K 层电子数'),f>=.46?'1 / 2':'2 / 2',teal]]);
 }else if(stage==='fluorescence'){
  title=l('Identify the emitting element','用谱线识别元素');
  description=l('Kα emission follows an L-to-K transition. The line energy depends on the element. The Cu line is shown for comparison.','L 层电子填补 K 层空位时可发出 Kα 光子。线能量取决于元素。铜谱线仅用于比较。');
  note=l('Reference lines · Kα₁','特征线参考 · Kα₁');
  const x=E=>48+(E-5)/5*387;
  svg+=text(48,22,l('Characteristic photon energy','特征光子能量'),navy,'start',true);
  for(const i of [5,6,7,8,9,10])svg+=line([[x(i),40],[x(i),180]])+text(x(i),204,i,dim,'middle');
  for(const k of ['Fe','Cu']){
   const X=x(lines[k].alpha),c=colour(k),active=k==='Fe'&&f>=.42;
   svg+=line([[X,181],[X,66]],c,active?5:2.2,active?'none':'5 4')+text(X,48,k+' Kα₁',c,'middle',true,16)+text(X+11,96,lines[k].alpha.toFixed(3),c,'start',true);
   if(active)svg+=dot(X,66,c,6);
  }
  svg+=line([[48,181],[435,181]],dim,1.4)+text(240,231,l('Energy / keV','能量 / keV'),navy,'middle');
  svg+=notes([[l('Upper shell','上能级'),'L₃ · 2p₃/₂',blue],[l('Lower shell','下能级'),'K · 1s',teal],[l('Emitted photon','发射光子'),f>=.42?'Fe · 6.404 keV':'—',fe]]);
 }else if(stage==='maia'){
  title=l('The opening and the silicon','中心开口与硅阵列');
  description=l('The 4 × 4 mm clearance is much wider than the 0.5 mm beam hole. Neither area contributes a readout channel.','阵列中心的 4 × 4 mm 让位区比直径 0.5 mm 的入射孔大得多。这两处都没有读出通道。');
  note=l('Front view · sample side','正视图 · 从样品看向上游');
  const v=10.5,x=25,y=17,cx=x+10*v,cy=y+10*v;
  svg+=box(x,y,20*v,20*v,'#3e89a3',1);
  for(let i=1;i<20;i++)svg+=line([[x+i*v,y],[x+i*v,y+20*v]],'#d3e6ee',.85)+line([[x,y+i*v],[x+20*v,y+i*v]],'#d3e6ee',.85);
  svg+=box(cx-2*v,cy-2*v,4*v,4*v,'#eaf2f7',0)+circle(cx,cy,18,'#c0d3e0')+circle(cx,cy,v*.25,navy,'#f3aa45',1.4);
  svg+=line([[cx+21,cy-21],[295,53]],navy,1.4)+line([[cx+21,cy+21],[295,191]],navy,1.4)+circle(349,122,87,'#f3f7fa',dim,1)+circle(349,122,76,'#c0d3e0')+circle(349,122,10.2,navy,'#f3aa45',2);
  svg+=text(349,93,l('Beam bore','入射小孔'),navy,'middle',true)+text(349,159,'Ø 0.5 mm',navy,'middle',true);
  svg+=notes([[l('Sensor grid','探测器栅格'),'20 × 20',blue],[l('Central clearance','中央让位区'),'4 × 4 mm',navy],[l('Active channels','有效通道'),'400 − 16 = 384',teal]]);
 }else if(stage==='event'){
  title=l('Last measured pulse','最近一次记录的脉冲');
  description=l('An illustrative gate rejects pulses lasting over 38 ticks above threshold. Only accepted events increment the spectrum at the selected sample pixel.','这里用示意门限剔除超阈时间大于 38 个时钟单位的脉冲。只有有效事件才会增加当前像素的能谱计数。');
  note=l('Synthetic pulse · arbitrary ticks','模拟脉冲 · 任意时钟单位');
  const {x,y,svg:axes}=plot([0,15,30,45,60],[0,2,4,6,8,10],l('Time / ticks','时间 / 时钟单位'),l('Pulse height / keV equivalent','脉冲高度 / 等效 keV'));
  const hit=pixel.events[s.processed-1],t=hit?.T,ready=!!hit,clr=hit?.accepted?teal:reject;
  svg+=axes+line([[x(0),y(2)],[x(60),y(2)]],amber,1.5,'5 4')+text(x(60)-6,y(2)-7,l('Threshold','门限'),amber,'end',true,12);
  if(ready){
   const pulse=series(241,i=>[x(i/4),y(pulseHeight(hit,i/4))]);
   svg+=line(pulse,clr,2.8);
   svg+=line([[x(5),y(2)+5],[x(5),y(2)+16],[x(5+t),y(2)+16],[x(5+t),y(2)+5]],clr,1.4);
   svg+=text(x(5+t/2),y(2)+30,'T = '+t,clr,'middle',true,12);
  }else svg+=text(x(30),y(5.6),l('Photon in flight','光子飞行中'),blue,'middle',true,16);
  svg+=notes([[l('Channel n  /  Energy E','通道 n  /  能量 E'),ready?hit.n+'  /  '+hit.E.toFixed(2)+' keV':'—',blue],[l('Duration gate','时间判别'),ready?(hit.accepted?l('Accept','接收'):l('Reject','拒绝'))+' · '+t+(hit.accepted?' ≤ 38':' > 38'):'—',clr],[l('Accepted at (15, 10)','像素 (15, 10) 有效计数'),String(s.counts),navy]]);
 }else if(stage==='spectrum'){
  title=l('From individual pulses to peaks','从脉冲到谱峰');
  description=l('Accepted events from across the 384-channel array enter this pixel. Fixed axes show the growing peaks. Only events in the 5–10 keV band are simulated.','来自 384 路阵列的有效事件合并到同一个样品像素。固定坐标轴显示谱峰增长。模拟仅覆盖 5 至 10 keV 能段。');
  note=l('Synthetic spectrum · fixed axes','合成能谱 · 固定坐标');
  svg+=histogram(s,l)+notes([[l('Pixel (15, 10)','像素 (15, 10)'),s.counts+' '+l('counts','计数'),navy],['Fe Kα · 6.40 keV',windowCounts(s.hist,'Fe').raw+' '+l('in window','窗内计数'),fe],['Cu Kα · 8.05 keV',windowCounts(s.hist,'Cu').raw+' '+l('in window','窗内计数'),cu]]);
 }else if(stage==='raster'){
  title=l('Write each row in sample coordinates','按样品坐标写入每一行');
  description=l('The encoder specifies the destination pixel, even as the stage reverses. Each coloured cell contains counts from a full spectrum.','即使样品台反向运动，编码器仍给出正确的样品坐标。每个色块的数值都来自对应像素的完整能谱。');
  note=l('Synthetic scan · motion enlarged','模拟扫描 · 放大位移');
  const u=11,x=98,y=18,Y=y+(pixel.y+.5)*u,X=x+(pixel.x+.5)*u;
  svg+=field(x,y,u,'mix',visited)+line([[x-15,Y],[x-3,Y]],blue,1.7)+dot(X,Y,'#ffc75a',5.6);
  for(const i of [0,8,17])svg+=text(x-26,y+(i+.5)*u+4,i+1,dim,'end');
  for(const i of [0,6,13,20,27])svg+=text(x+(i+.5)*u,236,i+1,dim,'middle');
  svg+=text(43,120,'y',navy,'middle',true)+text(428,236,'x',navy,'middle',true);
  svg+=notes([[l('Encoder position','编码器位置'),'('+(pixel.x+1)+', '+(pixel.y+1)+')',blue],[l('Current row','当前行'),(pixel.y+1)+' / 18  '+(pixel.y%2?'←':'→'),teal],[l('Complete spectra','已完成能谱'),visited+' / 504',navy]]);
 }else if(stage==='correct'){
  title=l('Subtract the background and divide by I₀','扣除本底，再除以 I₀');
  description=l('The coloured signal window and grey background window have equal width. The display uses net counts per million incident monitor counts.','彩色峰窗和灰色本底窗等宽。图中数值是每百万入射监视器计数对应的净计数。');
  note=l('Window estimate · synthetic data','能窗估计 · 合成数据');
  const k=f<.5?'Fe':'Cu',{raw,bg}=windowCounts(s.hist,k);
  svg+=histogram(s,l,k)+notes([[k+' · '+l('Peak − background','峰窗 − 本底'),raw+' − '+bg+' = '+(raw-bg),colour(k)],[l('Integrated I₀','入射积分 I₀'),pixel.i0.toLocaleString('en-US'),navy],[l('Net counts / 10⁶','每百万入射净计数'),pixel[k].toFixed(2),colour(k)]]);
 }else if(stage==='map'&&s.profile){
  title=l('A line through the copper vein','沿第 10 行横穿富铜带');
  description=l('Bars show ±1σ for independent peak and background counts with fixed I₀. A weak net signal can be negative after subtraction.','误差棒给出峰窗与本底窗独立计数的 ±1σ，假定 I₀ 已知。弱信号扣除本底后可能为负。');
  note=l('Row 10 · synthetic counts per million I₀','第 10 行 · 每百万入射计数的合成信号');
  const {points,selected:p}=s.profile;
  const {x,y,svg:axes}=plot([1,6,11,16,21,28],[-10,0,20,40,60,80,100],l('Pixel along row 10','第 10 行的像素序号'),l('Net signal per million','每百万入射净计数'));
  svg+=axes+line([[x(1),y(0)],[x(28),y(0)]],dim,1.5)+line([[x(p.x+1),35],[x(p.x+1),185]],navy,1.35,'4 3');
  for(const k of ['Fe','Cu']){
   const c=colour(k);
   svg+=line(points.map(q=>[x(q.x+1),y(q[k].value)]),c,2.5);
   for(const q of points){
    const xx=x(q.x+1),a=y(q[k].value-q[k].sigma),b=y(q[k].value+q[k].sigma);
    svg+=line([[xx,a],[xx,b]],c)+line([[xx-2.3,a],[xx+2.3,a]],c)+line([[xx-2.3,b],[xx+2.3,b]],c);
   }
   svg+=dot(x(p.x+1),y(p[k].value),c,5.4);
  }
  const show=v=>v.value.toFixed(1)+' ± '+v.sigma.toFixed(1);
  svg+=notes([[l('Sample pixel','样品像素'),'('+(p.x+1)+', 10)',navy],['Fe Kα',show(p.Fe),fe],['Cu Kα',show(p.Cu),cu]]);
 }else if(stage==='map'){
  title=l('One grain, two distributions','同一颗矿粒，两种元素分布');
  description=l('The two maps share the same coordinates. Brighter pixels indicate stronger signals on each fixed scale. Negative estimates clip to zero only for display.','两图使用相同样品坐标。各图色标固定，越亮表示该元素信号越强。负估计值仅在着色时截为零。');
  note=l('Synthetic maps · relative intensity','合成元素图 · 相对强度');
  for(const [i,k]of ['Fe','Cu'].entries()){
   const x=37+354*i,max=i?55:85;
   svg+=text(x,21,i?l('Copper · Cu Kα','铜 · Cu Kα'):l('Iron · Fe Kα','铁 · Fe Kα'),colour(k),'start',true,16)+text(x+280,21,'28 × 18 µm',dim,'end');
   svg+=field(x,30,10,k,504);
   svg+=text(x,235,'0',dim);
   for(let j=0;j<48;j++)svg+=box(x+20+4.75*j,223,4.9,10,'rgb('+mapRGB({[k]:max*j/47},k).join(',')+')',0);
   svg+=text(x+280,235,max,dim,'end');
  }
 }
 return {title,description,note,svg};
}
