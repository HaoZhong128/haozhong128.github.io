import {geometry as G,injectorLine as L,wcm,energyAt,force,envelope,disperse,side,kickerField} from './diamond-injector.js';
import {BO} from './diamond-track.js';
import {sub,clamp,smooth,fraction} from './diamond-time.js';
import {injectorReading} from './diamond-injector-text.js';
const ink='#204860',muted='#516d82',grid='#d7e5ef',blue='#106bcc',teal='#008577',violet='#813cca',amber='#c26011',pale='#8faabd';
const q=n=>+n.toFixed(2),each=(a,f)=>a.map(f).join('');
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const text=(x,y,s,c=muted,align='start',size=14,bold=false)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-size:'+size+'px;font-weight:'+(bold?630:440)+'">'+s+'</text>';
const curve=(ps,c=grid,w=1.1,d='none')=>ps.length<2?'':'<polyline points="'+ps.map(p=>p.map(q).join(',')).join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+d+'" fill="none"/>';
const dot=(x,y,c=blue,r=4)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width=".8"/>';
const box=(x,y,w,h,c,r=2)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
function axes(xs,ys,hor,vert){
 const x=v=>56+387*(v-xs[0])/(xs.at(-1)-xs[0]),y=v=>187-149*(v-ys[0])/(ys.at(-1)-ys[0]);
 const base=text(55,20,vert,ink,'start',14,true)+text(250,235,hor,ink,'middle')+
  each(xs,h=>curve([[x(h),38],[x(h),187]])+text(x(h),209,h,muted,'middle'))+
  each(ys,v=>curve([[56,y(v)],[443,y(v)]])+text(46,y(v)+4,v,muted,'end'));
 return {x,y,base};
}

export function injectorPlot(stage,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,rows=injectorReading(stage,s,l);
 if(!rows)return null;
 const panel=(title,description,note,base,plot,stats=rows)=>{
  const info=box(483,9,213,224,'#eaf2f7',11)+each(stats,([name,value,c],i)=>{
   const y=34+72*i;
   return (i?curve([[500,y-18],[678,y-18]],'#ccdee9'):'')+text(500,y,name,muted,'start',13)+text(500,y+27,value,c||[blue,teal,ink][i],'start',18,true);
  });
  return {title,description,note,svg:'<g class="diamond-axes">'+base+'</g>'+plot+'<g class="diamond-readout">'+info+'</g>'};
 };
 const lineAt=(x,c=pale)=>curve([[x,38],[x,187]],c,1.6);
 const run=(x,y,a,b,fn,c,w=2.5)=>curve(sample(105,t=>{const u=a+(b-a)*t;return [x(u),y(fn(u))];}),c,w);

 if(stage==='gun'){
  const {x,y,base}=axes([-1.5,-1,-.5,0,.5,1,1.5],[0,.5,1],l('Short pulse / ns','短脉冲时间 / ns'),l('Relative cathode drive','相对阴极驱动幅值'));
  const drive=t=>Math.exp(-4*Math.LN2*t*t),t=clamp((s.f-.33)/.28,-1.5,1.5);
  const plot=run(x,y,-1.5,1.5,drive,pale)+run(x,y,-1.5,t,drive,blue,3)+
   curve([[x(-.5),y(.5)],[x(.5),y(.5)]],teal,2.5)+text(x(.61),y(.5)-5,'1 ns',teal)+
   lineAt(x(t),blue)+dot(x(t),y(drive(t)),blue,5);
  return panel(l('Gate the emission','控制发射时刻'),l('The grid sets the pulse duration. The voltage between the cathode and the anode sets the final kinetic energy.','栅极决定放行的时间窗口。阴极和阳极间的电压决定电子引出后的动能。'),l('Example drive envelope','示意驱动包络'),base,plot);
 }
 if(stage==='subharmonic'){
  const {x,y,base}=axes([-500,-250,0,250,500],[-1,-.5,0,.5,1],l('Arrival relative to centre / ps','相对到达时刻 / ps'),l('Speed change · relative','速度改变量 · 相对值'));
  const plot=curve([[x(-500),y(0)],[x(500),y(0)]],pale,2)+
   each([-1,1],h=>{
    const at=t=>[x(t*h*s.width/2),y(t*h*s.chirp)],col=h<0?blue:teal;
    return curve([at(0),at(1)],col,2.4)+each(sample(10,t=>t),t=>dot(...at(t),col,4.7));
   });
  return panel(l('First change speed, then time','先调速，再压缩'),l('The line tilts across the gap. As the bunch drifts, the early and late groups keep their speed difference but arrive closer together.','过间隙时分布倾斜。漂移中两组电子的速度差仍在，到达时间却越来越接近。'),l('Linearized core · illustrative widths','束核线性近似 · 宽度为示意'),base,plot);
 }
 if(stage==='satellites'){
  const {x,y,base}=axes([-1000,-667,-333,0,333,667,1000],[0,.5,1],l('Delay at WCM2 / ps','WCM2 处相对时间 / ps'),l('Wall current · relative','壁流 · 相对值'));
  const plot=run(x,y,-1000,1000,t=>wcm(t,0),pale,2)+run(x,y,-1000,1000,t=>wcm(t,s.mode),blue,3.1)+
   each([-2,-1,1,2],j=>dot(x(j*1000/3),y(wcm(j*1000/3,s.mode)),amber,4.2))+
   text(x(-973),56,l('Grey · off','灰色 · 关闭'),muted);
  return panel(l('One bucket dominates','主峰集中到一个桶'),l('Compare the downstream WCM2 response. The measured width of about 185 ps includes the monitor bandwidth. The true bunch can be shorter.','这里对比下游壁流监视器的响应。约 185 ps 的测量宽度受带宽影响，实际束团可以更短。'),l('Synthetic traces · two settings','两种设置的模拟波形'),base,plot);
 }
 if(stage==='buncher'){
  const {x,y,base}=axes([1,1.2,1.4,1.6,1.8,2.1],[0,50,100,150,200],l('From the cathode / m','距阴极 / m'),l('Model FWHM / ps','示意半高全宽 / ps'));
  const w=z=>182-71*smooth(fraction(z,G.pbu.a,G.fbu.a))-98*smooth(fraction(z,G.fbu.a,G.fbu.b));
  const plot=each([G.pbu,G.fbu],(a,i)=>box(x(a.a),38,x(a.b)-x(a.a),149,'#e7f2f8')+
   each(Array.from({length:a.n},(_,j)=>j),j=>box(x(a.a+(a.b-a.a)*j/a.n),178,1.8,9,muted))+
   text(x(i?1.52:1.12),61,i?'FBU · 16':'PBU · 4',ink,i?'middle':'start'))+
   run(x,y,1,2.1,w,pale)+run(x,y,1,s.s,w,blue,3.1)+dot(x(s.s),y(s.width),blue,5);
  return panel(l('Four cells, then sixteen','四格之后是十六格'),l('PBU advances the phase by 120° per cell. FBU advances it by 160°. A larger cell spacing accommodates the faster wave.','初聚束段相邻单元相差 120°，末聚束段相差 160°。更大的单元间距与更高的行波相速相配合。'),l('Illustrative compression','脉冲压缩示意'),base,plot);
 }
 if(stage==='first'){
  const {x,y,base}=axes([-4,-2,0,2,4],[-1,0,1],l('Cells from nearest cell','相对最近单元的编号'),l('Forward force · relative','前向力 · 相对值'));
  const j=Math.round(s.phase),p=s.phase-j;
  const plot=curve([[x(-4),y(0)],[x(4),y(0)]],pale)+
   run(x,y,-4,4,u=>force(s.section,u,p),pale,1.8)+
   each(sample(8,t=>t*8-4).filter(i=>i+j>=0&&i+j<s.section.n),u=>{
    const a=force(s.section,u,p),c=a>0?violet:amber;
    return curve([[x(u),y(0)],[x(u),y(a)]],c,5)+dot(x(u),y(a),c,4);
   })+lineAt(x(p),blue)+dot(x(p),y(1),blue,5);
  return panel(l('Three cells per RF cycle','一个射频周期跨三格'),l('The bars show the instantaneous force in each cell. The blue point travels with an accelerating crest.','竖线显示各单元内的瞬时作用力，蓝点与加速波峰一起向前。'),l('Moving window · ideal crest','随束团移动的窗口 · 理想波峰'),base,plot);
 }
 if(stage==='triplet'){
  const {x,y,base}=axes([7.3,7.8,8.3,8.8,9.3,9.8],[0,.5,1,1.5,2],l('From the cathode / m','距阴极 / m'),l('RMS size · relative','均方根尺寸 · 相对值'));
  const plot=each(G.triplet,(z,i)=>box(x(z)-12,38,24,149,'#e5eff4')+text(x(z),53,i===1?'QD':'QF',ink,'middle'))+
   lineAt(x(s.s))+each([1,-1],h=>{
    const c=h===1?violet:teal;
    return run(x,y,7.3,9.8,z=>envelope(z,h),c)+dot(x(s.s),y(envelope(s.s,h)),c,5);
   });
  return panel(l('Two changing envelopes','两个平面的包络'),l('Violet follows horizontal size and teal follows vertical size. Each lens changes the slopes in opposite directions. The beam energy stays fixed.','紫色跟踪水平尺寸，青色跟踪竖直尺寸。每块四极铁使两条曲线的斜率向相反方向改变，束流能量保持不变。'),l('Thin lenses · example matching','薄透镜匹配示例'),base,plot);
 }
 if(stage==='second'){
  const {x,y,base}=axes([0,3,6,9,12,15],[0,25,50,75,100],l('From the cathode / m','距阴极 / m'),l('Kinetic energy / MeV','动能 / MeV'));
  const plot=each(G.acc,(a,i)=>box(x(a.a),38,x(a.b)-x(a.a),149,'#e4f0f9')+text(x((a.a+a.b)/2),i?163:65,i?'AS2':'AS1',ink,'middle'))+
   run(x,y,0,15,energyAt,pale)+run(x,y,0,s.s,energyAt,blue,3.2)+dot(x(s.s),y(s.energy),blue,5);
  return panel(l('Two independent RF feeds','两套独立射频馈源'),l('The first klystron drives PBU, FBU and AS1. The second drives AS2. The flat section between AS1 and AS2 is the magnetic triplet.','第一台速调管驱动两段 S 波段聚束结构和 AS1。第二台驱动 AS2。两段加速管之间的水平线对应三联四极铁。'),l('Intermediate energy gains are illustrative','中间能量分配为示意'),base,plot);
 }
 if(stage==='dispersionLTB'||stage==='slitLTB'){
  const slit=stage==='slitLTB';
  const {x,y,base}=axes(slit?[19.4,20,20.5,21,21.5]:[15,16,17,18,19,20],[-2,-1,0,1,2],l('From the cathode / m','距阴极 / m'),l('Horizontal offset / mm','水平偏移 / mm'));
  const gap=disperse(G.slit,.3).mm;
  const plot=(slit?box(x(G.slit)-4,y(2),8,y(gap)-y(2),ink)+box(x(G.slit)-4,y(-gap),8,y(-2)-y(-gap),ink)+
   lineAt(x(G.otr))+text(x(G.otr)+7,54,'OTR3',ink):box(x(16.94),38,x(17.56)-x(16.94),149,'#e3eff7')+text(x(17.25),57,'D1',ink,'middle'))+
   each([-.6,0,.6],dp=>{
    const c=dp<0?teal:dp===0?blue:violet,a=slit?19.4:15,b=slit&&!dp?21.5:20,z=Math.min(s.s,b);
    const mm=u=>disperse(u,dp).mm;
    return run(x,y,a,b,mm,pale,1.5)+run(x,y,a,z,mm,c,2.6)+dot(x(z),y(mm(z)),slit&&dp&&s.s>=20?amber:c,5);
   });
  return slit?panel(l('Two jaws set a momentum window','两块狭缝刃限定动量范围'),l('Orange marks show where the outer groups stop. The on-axis group continues. The 27 cm dispersion at OTR3 comes from a separate commissioning measurement.','橙点标记两组偏离中心的电子被截获的位置。轴上电子继续前行。OTR3 处的 27 cm 色散来自单独的调试测量。'),l('Example setting · 3D offsets enlarged','示意设置 · 模型放大横向偏移'),base,plot):
   panel(l('Momentum becomes position','动量差转化为位置差'),l('At each position the horizontal shift is x = D × Δp/p. The test groups have momentum offsets of −0.6%, zero and +0.6%.','在每个位置，水平偏移满足 x = D × Δp/p。三组示例电子的相对动量偏差为 −0.6%、零、+0.6%。'),l('Illustrative dispersion profile','示意色散分布'),base,plot);
 }
 if(stage==='match'){
  const {x,y,base}=axes([0,5,10,15,20,25,30.9],[0,1,2,3,4],l('Along LTB / m','沿输运线里程 / m'),l('Offset from booster straight / m','距增强器直线的距离 / m'));
  const v=side(BO.dir(0)),offset=z=>sub(L.at(z+15),BO.at(0)).reduce((sum,t,i)=>sum+t*v[i],0);
  const plot=each([2.25,7,26.5],(z,j)=>lineAt(x(z))+text(x(z)+6,j===0?98:66,['D1','D2','BIS'][j],ink))+
   run(x,y,0,30.9,offset,pale)+run(x,y,0,s.s-15,offset,blue,3.1)+dot(x(s.s-15),y(offset(s.s-15)),blue,5);
  return panel(l('Follow the transfer line','沿输运线接近增强器'),l('The offset is measured from the extension of the booster injection straight. It reaches zero at the kicker exit.','以增强器注入直线的延长线为基准，沿输运线观察横向距离。到达快踢出口时，距离降至零。'),l('Fitted plan · bends rescaled','平面拟合 · 偏转角经缩放'),base,plot);
 }
 if(stage==='capture'){
  const {x,y,base}=axes([-190,0,190,340,528],[0,1,2,3,4,5],l('Time from kicker centre / ns','相对踢磁铁中心时刻 / ns'),l('Kicker field / mT','快踢磁场 / mT'));
  const field=t=>5*kickerField(t);
  const plot=box(x(190),38,x(340)-x(190),149,'#fff0dd')+run(x,y,-190,528,field,pale)+
   run(x,y,-190,s.ns,field,violet,3)+lineAt(x(s.ns),blue)+dot(x(s.ns),y(field(s.ns)),blue,5)+
   text(x(527),72,l('Return','返回'),ink,'end')+lineAt(x(528),teal);
  return panel(l('Turn the kicker off in time','在下一圈前撤场'),l('The pulse arrives near the centre of a 380 ns flat top. The field falls in 150 ns. The bunch comes back after the field has vanished.','电子脉冲在 380 ns 平顶的中部附近到达。磁场用 150 ns 回落，束团下一圈返回时磁场已消失。'),l('Nominal timing · geometry rescaled','标称时序 · 偏转角经缩放'),base,plot);
 }
 return null;
}
