import {BTS,cell,charges,bunchPoint,offset,swap,kicks,monitors,spacing,SR,distFromBooster,turnsAt,reference} from './aps-storage.js';
import {storageReading} from './aps-storage-text.js';
import {clamp,lerp,smooth,sub} from './aps-time.js';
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
const referenceLine=points=>line(points,'#91a9bb',1.8,'4 4');
const chargeAt=i=>charges[(i+216)%216];
const voltageProfile=(x,v)=>4.5*Math.sin(x*Math.PI/180)-v*Math.sin(x*Math.PI/45);
export function storagePlot(stage,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en;
 const rows=storageReading(stage,s,l),f=s.f;
 if(!rows)return null;
 function panel(title,description,note,base,fg){
  const info=rect(483,9,213,224,'#eaf2f7',11)+each(rows,([k,v],i)=>{
   const y=34+72*i;
   return (i?line([[500,y-18],[678,y-18]],'#ccdee9'):'')+text(500,y,k,muted,'start',13)+text(500,y+27,v,[blue,teal,ink][i],'start',18,650);
  });
  return {title,description,note,svg:'<g class="aps-axes">'+base+'</g>'+fg+'<g class="aps-readout">'+info+'</g>'};
 }
 if(stage==='extraction'){
  const {x,y,base}=axes([0,2,4,6,8,10,12],[0,.2,.4,.6,.8],l('Distance from kicker / m','距冲击磁铁 / m'),l('Orbit separation · scaled','轨道间距 · 示意缩放'));
  const pt=m=>[x(m),y(distFromBooster(m))];
  const fg=each([[0,'K'],[8.12,'AC'],[9.97,'DC']],([m,t])=>rect(x(m)-4,39,8,147,'#ece6f6')+text(x(m)+7,56,t,purple))+
   line([[x(0),y(0)],[x(12),y(0)]],teal,2.2)+referenceLine(sample(55,0,11.4,pt))+line(sample(55,0,s.m,pt),blue,3)+dot(...pt(s.m),blue,5.5);
  return panel(l('Split from the booster','离开增强器闭轨'),l('The green baseline follows the circulating orbit. The separation grows after the kicker and the septa.','绿色基线沿着增强器闭轨。束团经过冲击磁铁和两台隔板磁铁，偏离闭轨的距离逐步增加。'),l('Offset enlarged','偏移放大'),base,fg);
 }
 if(stage==='bts'){
  const x=m=>34+(m-10)*9.67;
  const key=[['BO',10],['SR',BTS.start]];
  const base=text(34,22,l('Beam position monitors','束流位置监测器'),ink,'start',14,650)+
   each(key,([name,a],i)=>rect(x(a),39,(i?BTS.length-BTS.start:BTS.start-10)*9.67,132,i?'#e6eff7':'#e4f2f2',0)+text(x(a)+8,58,name,muted))+
   line([[x(10),107],[x(BTS.length),107]],'#8eabbc',2)+text(35,199,l('One plane','单平面'),teal)+text(x(BTS.start)+8,199,l('Two planes','双平面'),blue)+text(34,228,l('Distance from extraction / m','距引出点 / m'));
  const fg=each(BTS.elements.filter(e=>e.kind==='bpm'),e=>{
   const c=s.m>=e.s?teal:'#b0c5d4';
   return rect(x(e.s)-2.1,76,4.2,31,c)+(e.sr?rect(x(e.s)-2.1,108,4.2,31,s.m>=e.s?blue:c):'');
  })+each([10,20,30,40,50],m=>text(x(m),159,m,muted,'middle',13))+dot(x(s.m),107,blue,5.9);
  return panel(l('Across the tunnel wall','穿过隧道隔墙'),l('Bars mark all 14 monitors. A second bar below the axis means that both transverse coordinates are measured.','图中标出全部十四台探头。轴下方也有条形的位置可以同时测量两个横向坐标。'),l('Schematic stations','站位示意'),base,fg);
 }
 if(stage==='exchange'){
  const {c,s:sn,ex,ey}=s.profile;
  const point=(a,b)=>[127+17*(a*c-b*sn),113-17*(a*sn+b*c)];
  const base=text(127,19,l('Transverse profile','横截面束斑'),ink,'middle',14,620)+
   line([[42,113],[211,113]])+line([[127,34],[127,192]])+text(211,130,'x')+text(138,40,'y')+
   text(341,19,l('Projected emittance','投影发射度'),ink,'middle',14,620)+
   each([0,1,2,3,4,5,6],i=>line([[248+i*33,37],[248+i*33,188]])+text(248+i*33,208,i,muted,'middle'))+text(347,234,l('Skew sequence','斜四极序列'),ink,'middle');
  const fg=referenceLine(sample(80,0,2*Math.PI,a=>[127+68*Math.cos(a),113-17*Math.sin(a)]))+
   line(sample(80,0,2*Math.PI,a=>point(4*Math.cos(a),Math.sin(a))),blue,2.6)+
   each(sample(75,0,1,t=>t),t=>dot(...point(4*Math.sqrt(t)*Math.cos(t*182),Math.sqrt(t)*Math.sin(t*182)),teal,1.9))+
   each([0,1],i=>{
    const y=u=>187-148*u/17;
    const series=t=>1+15*(i?Math.sin(t*Math.PI/2):Math.cos(t*Math.PI/2))**2;
    const c=i?teal:blue;
    return line(sample(68,0,1,t=>[248+198*t,y(series(t))]),c,2.4)+dot(248+198*s.t,y(i?ey:ex),c,4.8)+text(226,y(series(0))+4,i?'εy':'εx',c,'middle');
   });
  return panel(l('Exchange in normalized coordinates','归一化坐标中的交换'),l('The blue and green projections trade places. The two eigen-emittances of the coupled beam stay constant in this ideal rotation.','水平与竖直投影一减一增。理想耦合旋转中，两项本征发射度均保持不变。'),l('Ideal coupled motion','理想耦合示例'),base,fg);
 }
 if(stage==='select'){
  const {x,y,base}=axes([-4,-3,-2,-1,0,1,2,3,4],[3,3.1,3.2,3.3,3.4,3.5],l('Bunch relative to target','与目标束团的编号差'),l('Bunch charge / nC','束团电荷 / nC'),68,438);
  const fg=each(Array.from({length:9},(_,i)=>i-4),i=>rect(x(i)-13,y(chargeAt(i)),26,y(3)-y(chargeAt(i)),i+4>s.index?'#d1dee8':i===0?red:teal))+
    line([[x(-4)-21,y(3.41)],[x(4)+19,y(3.41)]],blue,1.6,'5 4')+dot(x(s.index-4),y(chargeAt(s.index-4)),blue,5.1);
  return panel(l('Which bucket should be renewed?','哪个桶需要替换？'),l('Nine of the 216 bunches are shown. The dashed line is the charge of the incoming bunch. The vertical axis starts at 3 nC.','选取 216 团中的连续九团。虚线为新束团的电荷量，纵轴从 3 nC 起算。'),l('Illustrative charge sample','示例电荷'),base,fg);
 }
 if(stage==='decohere'){
  const pos=(a,b)=>[124+63*a,113-63*b],base=text(124,19,l('Vertical phase space','竖直相空间'),ink,'middle',14,620)+
   line([[43,113],[204,113]])+line([[124,33],[124,193]])+text(205,131,'y')+text(135,40,'pᵧ')+
   text(336,19,l('Vertical projection','竖直位置投影'),ink,'middle',14,620)+line([[254,113],[442,113]])+line([[254,33],[254,193]])+text(265,41,'y')+text(350,213,l('Particles per bin','每格粒子数'),ink,'middle');
  const bins=Array(16).fill(0);
  for(const [v]of s.cloud)bins[Math.floor((v+1.2)/.15)]++;
  const fg=referenceLine(sample(80,0,2*Math.PI,t=>pos(Math.sin(t),Math.cos(t))))+
   each(s.cloud,p=>dot(...pos(...p),red,3.5))+
   each(bins,(n,i)=>rect(255,183.6-9.45*i,n*3.74,8.4,red,1))+
   line([[254,113-63*s.mean],[444,113-63*s.mean]],blue,1.7,'4 4')+
   text(122,220,l('Kick amplitude A = 1','初始振幅 A = 1'),muted,'middle');
  return panel(l('From one phase to many','从同相到散相'),l('Watch at the same point each turn. The red particles fan out in phase and their vertical distribution broadens.','每圈在同一位置采样。红点的相位逐渐散开，右侧竖直位置投影随之展宽。'),l('Normalized example · turn sampling','归一化示例 · 逐圈采样'),base,fg);
 }
 if(stage==='septum'||stage==='swap'||stage==='absorber'){
  const pre=stage==='septum',sw=stage==='swap';
  const xt=pre?[-18,-15,-12,-9,-6,-3,0]:sw?[-.6,0,.6,1.2,1.8,2.4]:[2,3,4,5,6,7];
  const yt=pre?[0,1,2,3,4,5]:sw?[0,1,2,3,4,5]:[0,3,6,9,12,15];
  const {x,y,base}=axes(xt,yt,l('Position along injection straight / m','沿注入直段的位置 / m'),pre?l('Separation · display units','间距 · 显示单位'):l('Inward offset · ideal model / mm','向环内侧偏移 · 理想模型 / mm'));
  const coords=(u,fresh)=>[x(u),y(pre?(fresh?Math.hypot(...sub(bunchPoint(u,true),SR.at(u))):0):offset(u,fresh)*1000/swap.scale)];
  let fg='';
  if(pre)fg=rect(x(swap.entry),38,x(swap.exit)-x(swap.entry),149,'#e3f1ee')+text(x(swap.entry)-4,58,l('Septum','隔板磁铁'),teal,'end');
  if(sw)fg=each(kicks,(e,i)=>rect(x(e.s-e.length/2),38,e.length*(x(1)-x(0)),149,s.strength[i]>0?'#eae4f7':'#ecf0f6')+text(x(e.s),55,e.name,purple,'middle'));
  if(!pre&&!sw)fg=rect(x(swap.dump),44,13,70,'#9b8478')+text(x(swap.dump)+19,61,'BM-A',ink);
  for(const fresh of [false,true]){
   const lo=xt[0],hi=fresh?xt.at(-1):Math.min(xt.at(-1),swap.dump),c=fresh?blue:red;
   const at=u=>coords(u,fresh);
   fg+=line(sample(80,lo,hi,at),c,1.6,'5 4')+line(sample(80,lo,Math.min(hi,s.s),at),c,2.6);
   if(fresh||s.old)fg+=dot(...at(s.s),c,5.3);
  }
  if(!s.old)fg+=dot(...coords(swap.dump,false),'#dc8510',6.5);
  if(pre)return panel(l('Two approaches to the septum','隔板两侧的轨迹'),l('The blue trajectory approaches from the inside. The red bunch stays on the reference orbit until the striplines fire.','蓝色新束从环内侧接近。带状线脉冲到来之前，红色旧束仍沿参考轨道运动。'),l('Registered layout · enlarged gaps','配准布局 · 间距放大'),base,fg);
  if(sw)return panel(l('Equal kicks, different exit angles','同样的踢角，不同的出射方向'),l('The blue bunch starts at −3 mrad. Three +1 mrad kicks leave it parallel to the axis. The red bunch starts at zero and exits at +3 mrad.','新束初始角为 −3 mrad，经过三次 +1 mrad 偏转后回到轴向。旧束从零起步，以 +3 mrad 离开。'),l('Finite plates · ideal transport','有限极板 · 理想输运'),base,fg);
  return panel(l('The old trajectory ends here','旧束团轨迹在此终止'),l('Red ends at the absorber. Blue continues on axis. Gold marks retain the vertical distribution from the 250-turn example.','红色轨迹在吸收器处终止。蓝色新束沿轴向继续运动。金色落点保留前面 250 圈退相干示例的竖直分布。'),l('Illustrative absorber position','吸收器位置示意'),base,fg);
 }
 if(stage==='pickups'){
  const x=i=>82+i*84,y=n=>187-20*n;
  const base=text(53,20,l('Charge inside one time gate / nC','同一时间窗内的电荷 / nC'),ink,'start',14,620)+
   each([0,2,4,6],v=>line([[49,y(v)],[451,y(v)]])+text(39,y(v)+5,v,muted,'end'))+
   each(monitors,({name},i)=>text(x(i),211,name,ink,'middle',13));
  const fg=each(monitors,({q},i)=>{
   const {old:v,fresh:p}=monitors[i];
   return (i<s.n?rect(x(i)-16,y(v),32,v*20,red)+rect(x(i)-16,y(q),32,p*20,blue):rect(x(i)-16,y(q),32,q*20,'#dce7ef'))+
    (i<s.n?text(x(i),y(q)-7,q.toFixed(2),ink,'middle'):'');
  });
  return panel(l('The temporary double signal','短暂的双束信号'),l('The middle three pickups see red and blue in the same gate. Their sum is a local charge signal. The circulating current changes by much less.','中间三个探头在同一时间窗中同时看到新旧束团。两团相加得到局部电荷信号，环流仅有小幅变化。'),l('Synthetic time-gated signals','合成门控信号'),base,fg);
 }
 if(stage==='stored'){
  const point=(a,r)=>[123-r*Math.sin(a),116+r*Math.cos(a)],angle=s.s*2*Math.PI/SR.C+12.5*Math.PI/180;
  const base=text(124,20,l('216 bunches','216 个束团'),ink,'middle',14,620)+text(335,20,l('RF buckets','射频桶'),ink,'middle',14,620)+
   text(122,113,'6 GeV',ink,'middle',17,650)+text(122,136,'200 mA',teal,'middle')+text(336,216,'17.04 ns',ink,'middle',14,600);
  const fg=each(charges,(_,i)=>dot(...point(angle-i*2*Math.PI/216,78),i?teal:blue,i?1.65:5))+
   each(Array.from({length:19},(_,i)=>i-9),i=>rect(332+i*12,69,8,86,i%6?'#dee8ef':i?teal:blue))+
   line([[264,171],[264,181],[336,181],[336,171]],ink,1.6)+line([[336,171],[336,181],[408,181],[408,171]],ink,1.6);
  return panel(l('One orbit and a few RF buckets','整圈和局部桶列'),l('The ring holds 1296 RF buckets. Five stay empty between successive occupied buckets. The enlarged window moves with the replacement bunch.','全环有 1296 个射频桶，相邻占用桶之间空五个桶。右侧随动窗口始终跟着替换后的新束团。'),l('Brightness mode','亮度模式'),base,fg);
 }
 if(stage==='lattice'){
  const {x,y,base}=axes([0,5,10,15,20,25],[0,3,6,9],l('Distance in one sector / m','磁周期内位置 / m'),l('Net bend / °','累计偏转角 / °'));
  const pt=u=>[x(u),y(turnsAt(u))];
  const fg=each(SR.elements.slice(0,33).filter(e=>e.turn!==0),e=>rect(x(e.s-e.length/2),38,x(e.length)-x(0),149,e.turn<0?'#d9c8f2':'#f8e2e4',0))+
    referenceLine(sample(230,0,cell,pt))+line(sample(180,0,s.s,pt),blue,2.5)+dot(...pt(s.s),teal,5)+
    each(SR.elements.slice(0,33).filter(e=>e.turn<0),e=>line([pt(e.s-e.length/2),pt(e.s+e.length/2)],purple,3.3));
  return panel(l('Watch the angle step back','观察累计弯角的回落'),l('The six purple dips are reverse bends. The individual forward and reverse angles sum to 9° after each sector.','六处紫色回落对应六块反向弯铁。正反向弯角叠加，得到每个磁周期 9° 的净偏转。'),l('Integrated field model','积分磁场模型'),base,fg);
 }
 if(stage==='rf'){
  const {x,y,base}=axes([-3,-2,-1,0,1,2,3],[0,250,500,750,1000],l('Position in S36 / m','S36 直段位置 / m'),l('Cumulative energy gain / keV','累计能量增益 / keV'),62);
  const gain=t=>[-1.89,-.63,.63,1.89].reduce((v,x)=>v+smooth((t-x+.201)/.402)*2935/12,0);
  const pt=t=>[x(t),y(gain(t))],u=s.s+3*cell;
  const fg=each([-1.89,-.63,.63,1.89],t=>rect(x(t-.18),38,x(.36)-x(0),149,'#ece6f6'))+
    referenceLine(sample(100,-3,3,pt))+line(sample(100,-3,u,pt),blue,2.5)+dot(x(u),y(s.gain*1000),purple,5.5);
  return panel(l('Four accelerating gaps in S36','S36 的四个加速间隙'),l('With the bend loss shared evenly across twelve cavities, each gap delivers about 245 keV. Closing insertion-device gaps increases the required energy.','十二台腔平均分担弯铁辐射损失时，每台补回约 245 keV。减小插入件磁间隙时，所需补能还会增加。'),l('Bend losses only','仅计弯铁损失'),base,fg);
 }
 if(stage==='lengthen'){
  const u=axes([-45,0,45],[-4,0,4],l('Phase / °','相位 / °'),l('RF term / MV','射频分量 / MV'),40,207);
  const v=axes([-8,0,8],[0,.2,.4],l('Time / σ₀','时间 / σ₀'),l('Line density','线密度'),286,450);
  const voltage=h=>sample(76,-45,45,x=>[u.x(x),u.y(voltageProfile(x,h))]);
  const density=p=>p.points.filter(([x])=>Math.abs(x)<=8).map(([x,y])=>[v.x(x),v.y(y)]);
  const fg=referenceLine(voltage(0))+line(voltage(s.profile.v4),purple,2.6)+referenceLine(density(reference))+line(density(s.profile),teal,2.6);
  return panel(l('Same area, lower peak','总电荷相同，峰值降低'),l('The dashed curves show the unperturbed bunch. Integrating the combined RF voltage gives a flatter potential and a broader model distribution.','虚线对应未加谐波的情形。对合成射频电压积分可得到更平坦的势阱，模型中的束团分布随之展宽。'),l('Illustration · loss offset omitted','示意 · 略去同步相位偏置'),u.base+v.base,fg);
 }
 return null;
}
