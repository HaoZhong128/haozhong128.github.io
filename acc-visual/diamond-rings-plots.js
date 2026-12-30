import {SR} from './diamond-track.js';
import {stations as st,envelope,gaps,ramp,transport,dispersion,bump,damped,energyTrace,wiggle,
    delta,atRF,injectionOffset,srMagnets} from './diamond-rings.js';
import {lerp,fraction,smooth} from './diamond-time.js';
import {ringReading} from './diamond-rings-text.js';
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
export function ringPlot(stage,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en;
 const rows=ringReading(stage,s,l),f=s.f;
 if(!rows)return null;
 function panel(title,description,note,base,fg){
  const info=rect(483,9,213,224,'#eaf2f7',11)+each(rows,([k,v],i)=>{
   const y=34+72*i;
   return (i?line([[500,y-18],[678,y-18]],'#ccdee9'):'')+text(500,y,k,muted,'start',13)+text(500,y+27,v,[blue,teal,ink][i],'start',18,650);
  });
  return {title,description,note,svg:'<g class="diamond-axes">'+base+'</g>'+fg+'<g class="diamond-readout">'+info+'</g>'};
 }

 const pi=Math.PI;
 const cross=(x,y,a,g,col)=>line([[x(a),38],[x(a),187]],'#90adc2',1.3,'3 4')+dot(x(a),y(g(a)),col,5);
 const curve=(x,y,a,b,g,col=blue,n=100)=>line(sample(n,a,b,u=>[x(u),y(g(u))]),col,2.4);
 const legend=(a,b,c=blue,d=teal)=>text(447,19,a,c,'end',14,600)+text(349,19,b,d,'end',14,600);

 const amber='#be6919';
 const scaled=l('Illustrative optics · fixed axes','示意光学 · 坐标轴固定');
 const pos=l('Distance / m','位置 / m');
 const level=(x,y,a,b,t,col)=>line([[x(a),y(t)],[x(b),y(t)]],col,1.6,'4 4');
 if(stage==='fodo'){
  const {x,y,base}=axes([2,4,6,8,10,12],[0,4,8,12,16],pos,'β / m');
  const h=z=>envelope(z).x,v=z=>envelope(z).y;
  return panel(l('How a FODO cell confines the beam','交替聚焦如何约束束流'),
   l('The horizontal and vertical beta functions peak at different magnets. A beam width scales with the square root of its beta function.','两个方向的 β 函数在不同的磁铁处达到峰值。束斑尺寸与对应方向 β 函数的平方根成正比。'),
   l('Thin lenses · fixed axes','薄透镜近似 · 固定坐标'),base,legend('βₓ','βᵧ')+
   each([3.6,7.2,10.8],(a,j)=>rect(x(a)-5,38,10,149,'#dceaf4')+text(x(a),52,j===1?'QD':'QF',ink,'middle',12))+
   curve(x,y,2,12,h)+curve(x,y,2,12,v,teal)+cross(x,y,s.u,h,blue)+dot(x(s.u),y(v(s.u)),teal,5));
 }
 if(stage==='petra'){
  const {x,y,base}=axes([-.9,-.6,-.3,0,.3,.6,.9],[0,1,2,3,4,5],l('From cavity centre / m','距腔中心 / m'),l('Accelerating gaps','加速间隙'));
  const steps=z=>gaps.reduce((v,a)=>v+smooth(fraction(z+st.petra,a-.098,a+.098)),0);
  return panel(l('The force reverses every half cycle','每半个周期电场反向'),
   l('Each step is a gap crossing. The five bars change colour as the fields alternate. Green means a forward force on the electron.','每级台阶代表通过一个间隙。五根色条随场向改变颜色，绿色表示电子受力向前。'),
   l('Synchronous passage','同步通过'),base,each(gaps,(a,i)=>rect(x(a-st.petra)-4,38,8,149,s.force[i]>=0?'#bfe6d9':'#e9dff6'))+
   curve(x,y,-.9,.9,steps)+cross(x,y,s.u-st.petra,steps,blue));
 }
 if(stage==='ramp'){
  const {x,y,base}=axes([0,20,40,60,80,100],[0,.5,1,1.5,2,2.5,3],l('Ramp time / ms','爬升时间 / ms'),'E / GeV · B / T');
  const e=z=>ramp(z/100).e/1000,b=z=>ramp(z/100).b;
  return panel(l('Match the field to momentum','按动量提高弯铁磁场'),
   l('At 5 Hz the RF supplies both the radiation loss (green) and the net energy gain (violet). Near extraction almost all of it replaces radiation.','5 Hz 升能时，射频供能同时用于补偿辐射损失（绿）和净升能（紫）。接近引出时，几乎全部用于补偿辐射。'),
   l('RF per turn','每圈射频供能')+'  '+s.acceleration.toFixed(1)+' = '+s.radiation.toFixed(1)+' + '+s.increase.toFixed(1)+' keV',base,legend('E','B')+
   curve(x,y,0,100,e)+curve(x,y,0,100,b,teal)+cross(x,y,s.ms,e,blue)+dot(x(s.ms),y(s.b),teal)+
   rect(64,44,146,35,'#ffffff',6)+text(68,58,l('Loss / gain · keV','辐射 / 净增 · keV'),ink,'start',12,600)+
   rect(68,65,135,8,grid)+rect(68,65,135*s.radiation/s.acceleration,8,teal)+rect(68+135*s.radiation/s.acceleration,65,135*s.increase/s.acceleration,8,purple));
 }
 if(stage==='extract'){
  const {x,y,base}=axes([-150,-50,50,150,250,380],[0,25,50,75,100],l('From start of flat top / ns','相对平顶起点 / ns'),l('Kicker field / %','快踢场强 / %'));
  const field=t=>100*smooth(fraction(t,-150,0));
  return panel(l('The beam arrives on the flat top','束团在平顶期间通过'),
   l('The green region marks the passage through the 1 m magnet. The moving marker slows down to show the short crossing.','绿色窄条标出电子通过 1 m 磁铁的时间。游标在这里放慢，方便观察短暂的穿越过程。'),
   l('Illustrative timing','脉冲时序示意'),base,rect(x(25)-1,38,4,149,'#a7e1cc')+curve(x,y,-150,380,field)+cross(x,y,s.us*1000,field,blue));
 }
 if(stage==='septum'){
  const {x,y,base}=axes([0,.5,1,1.5,2,2.6],[0,30,60,90,120],l('From BEPS entrance / m','距预切割磁铁入口 / m'),l('Added deflection / mrad','新增偏转 / mrad'));
  const b=m=>4.7*fraction(m,0,.36)+108*fraction(m,.57,1.77);
  return panel(l('A small bend, then a large one','从微小偏转到主偏转'),
   l('Only the two septum fields are included. The nearly flat interval separates the two magnetic lengths.','曲线只计入两块切割磁铁的作用。两段有场区之间是偏转角保持不变的漂移段。'),
   l('Nominal magnetic lengths','标称磁长'),base,rect(x(0),38,x(.36)-x(0),149,'#d9ecec')+
   rect(x(.57),38,x(1.77)-x(.57),149,'#ddeaf3')+text(x(.18),63,'BEPS',teal,'middle',12)+text(x(1),63,'BES',blue,'middle')+
   curve(x,y,0,2.54,b)+cross(x,y,s.m,b,blue));
 }
 if(stage==='transfer'){
  const {x,y,base}=axes([0,17,34,51,68],[0,.5,1,1.5,2],l('Along BTS / m','BTS 里程 / m'),l('Relative width','相对束宽'));
  const a=m=>transport(m).x/.032,b=m=>transport(m).y/.032;
  return panel(l('Refocus between bends','在弯铁之间重新聚焦'),
   l('The shaded sections mark the three main bends. Blue and green show how the two projected widths change around the doublets.','阴影标出三块主弯铁。蓝绿两线分别表示水平、竖直束宽在双联组附近的变化。'),
   scaled,base,legend('x','y')+each(st.btsB,(m,i)=>rect(x(m)-8,38,16,149,'#e0ebf2')+text(x(m),53,'D'+(i+1),ink,'middle',12))+
   curve(x,y,0,68,a,blue,240)+curve(x,y,0,68,b,teal,240)+cross(x,y,s.m,a,blue)+dot(x(s.m),y(b(s.m)),teal));
 }
 if(stage==='bump'){
  const {x,y,base}=axes([-4,-2,0,2,4],[0,4,8,12,16,20],l('From S01 centre / m','相对 S01 中心 / m'),l('Inward offset / mm','向内偏移 / mm'));
  const b=z=>bump(z)*s.strength;
  return panel(l('Make a local orbit bump','产生局部闭轨凸起'),
   l('K1 and K4 kick one way, K2 and K3 the other. The dashed outline shows the largest excursion after 2.5 µs.','K1 和 K4 同向，K2 和 K3 反向。虚线表示 2.5 µs 后的最大凸轨。'),
   l('Half sine · thin kicks','半正弦脉冲 · 薄透镜近似'),base,
   each(st.srK,(a,i)=>text(x(a),53,'K'+(i+1),purple,'middle')+rect(x(a)-3,61,6,126,'#e0d8ef'))+
   line(sample(96,-4,4,z=>[x(z),y(bump(z))]),muted,1.6,'4 4')+curve(x,y,-4,4,b,teal)+cross(x,y,0,b,teal));
 }
 if(stage==='inject'){
  const {x,y,base}=axes([-3.2,-2.4,-1.6,-.8,0],[0,20,40,60,80],l('Distance to exit / m','相对出口 / m'),l('Offset on display / mm','按显示比例折算的偏移 / mm'));
  const b=z=>injectionOffset(z+68);
  return panel(l('Parallel paths at the exit','出口处的两条平行轨迹'),
   l('The blue trajectory approaches the stored beam in green. Only the exit spacing is set by the 7.5 mm reference. The approach is schematic.','蓝色新束接近绿色已存束。出口间距采用 7.5 mm 参考值，上游曲线为放大后的示意。'),
   l('Scaled geometry','位置按示意图折算'),base,legend(l('New','新束'),l('Stored','已存束'))+
   rect(x(-1.67),38,x(0)-x(-1.67),149,'#e2ebf2')+curve(x,y,-3.2,0,b)+curve(x,y,-3.2,0,bump,teal)+cross(x,y,s.u,b,blue));
 }
 if(stage==='damp'){
  const {x,y,base}=axes([-10,0,10,20,25],[-8,-4,0,4,8],l('Inward position / mm','向内偏移 / mm'),l('Normalized angle','归一化角度'));
  const history=sample(224,0,f,a=>{const b=damped(a);return [x(b.x),y(b.p)];});
  return panel(l('A shrinking oscillation','逐渐缩小的振荡'),
   l('Green marks the centre of the moving orbit. The first two turns follow the reference tune. Later the phase and damping time are compressed separately.','绿色标记是随凸轨变化的中心。前两圈采用参考工作点，此后分别压缩振荡相位和阻尼时间。'),
   l('2018 reference · τ ≈ 6000 turns','2018 参考值 · τ ≈ 6000 圈'),base,line(history,blue,1.8)+dot(x(s.old),y(0),teal,6)+dot(x(s.x),y(s.p),blue,4.5));
 }
 if(stage==='buckets'){
  const {x,y,base}=axes([852,880,900,936,960,988],[0,.25,.5,.75,1],l('RF tick · next turn after 936','射频时钟 · 第 936 拍后进入下一圈'),l('Relative charge','相对电荷'));
  const tick=s.tick+1,charge=t=>s.charge[(Math.floor(t)-1)%936]/s.charge[0];
  return panel(l('See the entire empty interval','看清完整的空桶区间'),
   l('The narrow bars are consecutive time slots crossing S01. The blue mark follows the same passage as in the ring view.','窄条代表依次通过 S01 的时间槽。蓝点指向当前时隙，与环上束列的运动同步。'),
   l('Standard pattern · simulated charge','标准填充结构 · 电荷示意'),base,
   rect(x(901),38,x(937)-x(901),149,'#f8e7c9')+text(x(919),90,'36',amber,'middle',18,700)+
   each(sample(136,852,988,z=>z),t=>rect(x(t)-.85,y(charge(t)),1.7,187-y(charge(t)),teal,0))+cross(x,y,tick,t=>charge(Math.floor(t)),blue));
 }
 if(stage==='topUp'){
  const {x,y,base}=axes([887,889,892,895,897],[0,.2,.4,.6,.8],l('RF bucket','射频桶序号'),'Q / nC');
  const cols=sample(10,887,897,t=>Math.round(t)),left=Math.max(0,-s.u/SR.C*936);
  return panel(l('Charge added to bucket 892','第 892 桶获得的电荷'),
   l('Only the blue column changes at capture. The bars show eleven consecutive buckets in the 900-bunch train.','俘获时只有蓝色柱子升高。这里展示 900 个束团中相邻的 11 个桶。'),
   l('Synthetic deficit','合成欠填示例'),base,each(cols,v=>rect(x(v)-9,y(s.charge[v-1]),18,187-y(s.charge[v-1]),v===892?blue:teal))+
   line([[x(887),y(s.charge[886])],[x(897),y(s.charge[886])]],muted,1.3,'4 4')+
   text(x(892),54,left>0?l('RF ticks until capture','距补注的射频拍数')+'  '+Math.ceil(left):l('At S01 · bucket 892 filled','S01 · 第 892 桶已补注'),amber,'middle',14,600));
 }
 if(stage==='dba'||stage==='ddba'){
  const {x,y,base}=axes([0,4,8,12,16,20,24],[0,.1,.2,.3],l('Along the cell / m','单元内位置 / m'),'Dₓ / m');
  const a=s.u-s.pos,d=z=>dispersion(z+a,s.cell),dbl=s.cell===2;
  const bars=each(srMagnets.filter(m=>m.cell===s.cell&&m.kind==='B'),m=>rect(x(m.s-a-m.length/2),38,16.41*m.length,149,dbl?'#f2d4df':'#d5e8f4'));
  return panel(dbl?l('Two smaller dispersion peaks','两个较小的色散峰'):l('One dispersion peak','一个色散峰'),
   l('Dispersion measures the horizontal displacement per fractional momentum change. Both cell views retain the same axes.','色散表示相对动量偏差引起的水平位置变化。两种单元使用相同的坐标范围。'),
   scaled,base,bars+(dbl?rect(x(10),38,x(13.4)-x(10),149,'#d8ebe6')+text(x(11.7),65,'J02',teal,'middle'):'')+
   curve(x,y,0,dbl?23.371:23.4,d)+cross(x,y,s.pos,d,blue));
 }
 if(stage==='vmxm'){
  const {x,y,base}=axes([35,37,39,41,43,44],[-1,0,1],l('Periods from upstream end','从上游起算的周期数'),l('Relative deflection','相对横向偏移'));
  const a=z=>wiggle(st.vmxm-.021*95.5/2+z*.021)/.0062;
  return panel(l('One oscillation every 21 mm','每 21 mm 完成一次摆动'),
   l('This view shows nine of the 95.5 periods. The 0.80 T example uses the planar fundamental on axis.','图中选取 95.5 个周期中的 9 个。0.80 T 示例采用平面波荡器轴上基频公式。'),
   l('Transverse motion enlarged','横向摆幅放大'),base,curve(x,y,35,44,a,blue,260)+cross(x,y,s.periods,a,blue));
 }
 if(stage==='normal'||stage==='srf'){
  const warm=stage==='normal',m=st.rf[s.cell],p=((s.field.phase*180/pi+1620)%360)-180;
  const {x,y,base}=axes([-180,-90,0,90,180],[-1,-.5,0,.5,1],l('RF phase / °','射频相位 / °'),l('Accelerating voltage / MV','加速电压 / MV'));
  const v=t=>m.voltage*.001*Math.sin(t*pi/180),phase=atRF(m.s,m).phase*180/pi;
  return panel(warm?l('A smaller step from copper','铜腔提供的一级补能'):l('More energy at the same phase','相同相位下补回更多能量'),
   l('The dot moves with RF phase. The green circle marks the phase at the gap centre. Compare both systems on the same vertical scale.','蓝点跟随射频相位移动，绿色圆点标记通过间隙中心时的相位。两种腔使用相同的纵轴范围。'),
   l('Example voltages','示例腔压'),base,curve(x,y,-180,180,v)+level(x,y,-180,180,m.gain/1000,teal)+dot(x(phase),y(v(phase)),teal,7)+cross(x,y,p,v,blue));
 }
 if(stage==='energy'){
  const {x,y,base}=axes([0,100,200,300,400,500,562],[-800,-600,-400,-200,0,200],l('From S21 entrance / m','距 S21 入口 / m'),'ΔE / keV',62,443);
  const a=z=>energyTrace(z).net;
  return panel(l('Return to the initial energy','回到起始能量'),
   l('Drops follow the 50 bends. The four upward steps use an illustrative voltage split and total 988 keV per turn, the reference loss without insertion devices.','50 块弯铁造成能量下降。四次补能按示例腔压分配，总计 988 keV，对应不计插入件时的参考损失。'),
   l('2018 bare lattice','2018 年裸环参考值'),base,level(x,y,0,SR.C,0,teal)+each(st.rf,m=>rect(x((m.s-delta+SR.C)%SR.C)-1.3,38,2.6,149,'#eed2a7'))+
   curve(x,y,0,SR.C,a,blue,680)+cross(x,y,s.len,a,blue));
 }
 return null;
}
