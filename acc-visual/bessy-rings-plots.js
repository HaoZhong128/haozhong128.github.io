// Fixed scales and readouts share the same instantaneous state as the hardware.
import {stations,twiss,ramp,boOffset,srOffset,btsSize,current,pattern,gateHalf,bucketPeriod,top,beta,rfState,beamline,inward} from './bessy-rings.js';
import {SR} from './bessy-track.js';
import {lerp,sub} from './bessy-time.js';
import {ringReading} from './bessy-rings-text.js';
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
  return {title,description,note,svg:'<g class="bessy-axes">'+base+'</g>'+fg+'<g class="bessy-readout">'+info+'</g>'};
 }

 const pi=Math.PI;
 const cross=(x,y,a,g,col)=>line([[x(a),38],[x(a),187]],'#90adc2',1.3,'3 4')+dot(x(a),y(g(a)),col,5);
 const curve=(x,y,a,b,g,col=blue,n=100)=>line(sample(n,a,b,u=>[x(u),y(g(u))]),col,2.4);
 const legend=(a,b,c=blue,d=teal)=>text(447,19,a,c,'end',14,600)+text(349,19,b,d,'end',14,600);

 const amber='#be6919';
 if(stage==='fodo'){
  const {x,y,base}=axes([0,1,2,3,4,5,6],[0,3,6,9,12,15],l('Distance in cell / m','单元内位置 / m'),'β / m');
  const h=t=>twiss(t).x,v=t=>twiss(t).y;
  const fg=each([[1.3107,'QF'],[3,'B'],[4.69,'QD']],([t,name])=>rect(x(t)-13,39,26,147,'#e6eff8')+text(x(t),55,name,ink,'middle',13))+
   curve(x,y,0,6,h)+curve(x,y,0,6,v,teal)+legend('βx','βy')+
   cross(x,y,s.u-30,h,blue)+dot(x(s.u-30),y(s.tw.y),teal,5);
  return panel(l('One cell, two envelopes','同一个单元的两条包络'),l('The horizontal beta is largest near QF. The vertical beta is largest near QD. At fixed emittance each width scales as the square root of beta.','水平 β 在 QF 附近最大，竖直 β 在 QD 附近最大。固定发射度时，束宽正比于 β 的平方根。'),l('Periodic solution for ideal magnets with finite lengths.','按有限长度理想磁铁求周期解。'),base,fg);
 }
 if(stage==='position'){
  const X=251,Y=119;
  const bg='<circle cx="251" cy="119" r="78" fill="#f3f8fc" stroke="#b0c4d5"/>'+line([[X-81,Y],[X+81,Y]])+line([[X,Y-82],[X,Y+82]]);
  const fg=each(s.pads,(v,i)=>{
   const a=pi*i/2,c=i%2?purple:teal;
   return rect(X+78*Math.cos(a)-(i%2?25:10),Y-78*Math.sin(a)-(i%2?10:25),i%2?50:20,i%2?20:50,c,5)+
    text(X+122*Math.cos(a),Y-104*Math.sin(a)+5,(v*100).toFixed(1)+'%',c,'middle',15,600)+
    dot(X+57*Math.cos(a),Y-57*Math.sin(a),c,4+15*v);
  })+dot(X+9*s.x,Y-9*s.y,blue,8);
  return panel(l('Opposite electrodes','比较相对的两个电极'),l('Subtract opposite signals and divide by the four-button sum. A centred bunch gives 25% in each channel.','相对电极的信号相减，再除以四路信号之和。束团居中时，每路都占 25%。'),l('Linear response close to centre. Offsets magnified.','近轴线性响应，位移示意放大。'),bg,fg);
 }
 if(stage==='synchrotron'){
  const {x,y,base}=axes([-.72,-.3,0,.3,.72],[-1,0,1],l('Distance from centre / m','距腔中心 / m'),l('Relative force','相对纵向力'));
  const amplitude=t=>Math.cos(pi*t/.3);
  let fg=curve(x,y,-.72,.72,amplitude,purple);
  for(let j=-1;j<=1;j++){
   const h=amplitude(s.x)*(j?-1:1),a=.3*j;
   fg+=line([[x(a),y(0)],[x(a),y(h)]],h<0?purple:teal,12)+dot(x(a),y(h),h<0?purple:teal);
  }
  fg+=line([[x(s.x),37],[x(s.x),190]],blue,2,'4 3')+dot(x(s.x),y(s.field),blue,5);
  return panel(l('Arrive with the right sign','到达时恰好同向'),l('The curve follows the field at the centre cell. Bars show the force in all three gaps at the current instant. Each bar is positive as the bunch crosses it.','曲线表示中央单元的场随束团前进而变化。柱子表示当前三个间隙内的相对受力。束团经过哪一处，哪一处的力就朝前。'),l('Example crest crossing at nearly the speed of light.','示例取接近光速时到达波峰的情形。'),base,fg);
 }
 if(stage==='white'){
  const {x,y,base}=axes([0,10,20,30,40,50],[0,.25,.5,.75,1],l('Time in cycle / ms','周期内时间 / ms'),l('Dipole field / T','弯铁磁场 / T'));
  const field=t=>Math.max(0,ramp(t).field),active=curve(x,y,5.229,s.ms,field,blue);
  const fg=curve(x,y,5.229,50,field,'#9bb3c8')+active+cross(x,y,s.ms,field,blue)+
   line([[x(38.192),y(0)],[x(38.192),y(.86)]],teal,1.65,'3 3')+dot(x(38.192),y(.86),teal)+
   text(x(38.192)-9,54,l('Extract','引出'),teal,'end',14,650)+dot(x(47.634),y(field(47.634)),amber)+
   text(x(47.634),22,l('Peak','峰值'),amber,'middle',14,620);
  return panel(l('Rising branch of a White cycle','White 周期的上升段'),l('The blue trace stops at extraction. The magnet current keeps rising until 47.634 ms, after the bunch has left.','蓝线到引出时结束。此后磁铁电流继续上升，在 47.634 毫秒时达到峰值，束团已离环。'),l('An example ramp covering about 103,000 turns.','示例升能过程约为 10.3 万圈。'),base,fg);
 }
 if(stage==='prebump'||stage==='extract'){
  const kick=stage==='extract',a=kick?-7:-12,b=kick?2:6;
  const {x,y,base}=axes(kick?[-7,-5,-3,-1,1,2]:[-12,-9,-6,-3,0,3,6],[0,.5,1,1.5,2,2.5],l('Along booster / m','相对引出直段中心 / m'),l('Offset / blade position','偏移量 / 切割片位置'));
  const pre=t=>boOffset(t)/stations.boBlade,exit=t=>boOffset(t,true)/stations.boBlade;
  const head=t=>kick?exit(t):s.strength*pre(t),end=kick?Math.min(s.u,-.82):s.u;
  const fg=curve(x,y,a,b,pre,teal)+curve(x,y,a,end,head)+cross(x,y,end,head,blue)+
   line([[x(-.82),y(1)],[x(-.13),y(1)]],amber,5)+text(x(-.475),y(1)-10,l('Blade','切割片'),amber,'middle',13,600)+
   (kick?line([[x(stations.kick),38],[x(stations.kick),187]],purple,1.5,'3 3')+text(x(stations.kick),31,l('Kick','快踢'),purple,'middle'):line([[x(-.82),y(0)],[x(-.82),y(1)]],amber,1,'4 3'));
  return panel(kick?l('A kick becomes separation','由角度变成间距'):l('An orbit below the threshold','凸轨还没越过分界线'),
   kick?l('At the entrance the blue path is above the blade. Without the pulse the green path stays on the ring side.','在切割片入口，蓝色轨迹已越过分界线。没有快踢时，绿色轨迹仍在环内一侧。'):l('The green curve is the largest pre-bump. Even then the orbit stays below one blade offset.','绿色曲线是预凸轨达到最大时的轨道。此时偏移量仍小于到达切割片所需的距离。'),
   l('Scaled trajectories up to the blade entrance.','轨道偏移已放大，跟踪到切割片入口。'),base,fg);
 }
 if(stage==='transfer'){
  const {x,y,base}=axes([2,4,6,8,10,12,13],[0,.5,1,1.5,2],l('Transfer coordinate / m','输运线位置 / m'),l('Width index','相对束宽'));
  const g=t=>btsSize(t)/.04;
  const fg=rect(x(6.345-.889),39,x(1.778)-x(0),147,'#f8e6e6')+text(x(6.345),54,'B1',red,'middle')+
   each(stations.btsQ.filter(t=>t<13),t=>rect(x(t)-3,39,6,147,'#d4e9ef'))+
   curve(x,y,2,13,g)+cross(x,y,s.m,g,blue);
  return panel(l('A changing beam width','输运中的束宽变化'),l('Blue bands show the quadrupoles and the red band marks the first bend. A narrow bunch can expand again between magnets.','蓝色窄带表示各块四极铁，红色宽带标出第一块弯铁。束团在磁铁之间还会再次展宽。'),l('Illustrative envelope at fixed energy.','固定能量下的示意包络。'),base,fg);
 }
 if(stage==='collimate'){
  const {x,y,base}=axes([-1.5,-1,-.5,0,.5,1,1.5],[0,.5,1],l('Offset / half aperture','偏移量 / 半孔径'),l('Relative density','相对密度'));
  const g=t=>.87*Math.exp(-5*t*t)+.13*Math.exp(-.37*t*t);
  const fg=each([-1,1],sign=>rect(x(sign<0?-1.5:1),39,x(.5)-x(0),147,'#f8e2d8'))+
   line(sample(100,-1.5,1.5,t=>[x(t),y(g(t))]),red,2.3,'5 3')+curve(x,y,-1,1,g,blue)+
   each([-1,1],sign=>line([[x(sign),39],[x(sign),187]],amber,3))+
   (s.stopped?'':each([-1,1],sign=>dot(x(1.18*sign),y(g(1.18)),red,5)))+
   text(443,22,s.stopped?l('After','通过后'):l('Before','通过前'),s.stopped?teal:red,'end',14,650);
  return panel(l('Core and tails','束芯与外围'),l('The dashed profile includes a broad halo. At the jaws, particles outside the opening stop and only the central profile continues.','虚线表示包含束晕的入射分布。经过挡块后，开口外侧的粒子被截住，只有中央部分继续前进。'),l('Schematic profile at the second scraper.','第二组刮束器处的示意分布。'),base,fg);
 }

 if(stage==='kickers'||stage==='inject'){
  const injection=stage==='inject',a=-2.8,b=2.8;
  const {x,y,base}=axes([-2.5,-1.25,0,1.25,2.5],[0,10,20,30,40,50],l('Distance from H01 / m','距 H01 中心 / m'),l('Inward offset / mm','向环内偏移 / mm'));
  const scale=17/.131,path=t=>srOffset(t)*scale*s.strength;
  const arrive=t=>{
   if(t>=.4)return path(t)+.108*scale;
   const diff=sub(beamline.at(beamline.C+t-.4),SR.at(t)),n=inward(SR.dir(t));
   return scale*(diff[0]*n[0]+diff[2]*n[2]);
  };
  const jaw=stations.blade*scale;
  const yClip=t=>y(Math.min(t,50));
  const fg=each(stations.srK,(t,i)=>rect(x(t)-6,39,12,147,'#e7dff8')+text(x(t),54,'K'+(i+1),purple,'middle',12,620))+
   line([[x(-.687),y(jaw)],[x(.387),y(jaw)]],amber,5)+curve(x,y,a,b,path,teal)+
   dot(x(s.u),y(path(s.u)),teal,5)+(injection?curve(x,yClip,a,s.u,arrive,blue)+dot(x(s.u),yClip(arrive(s.u)),blue,5):'');
  return panel(injection?l('Shared timing, different orbits','到达时间相同，横向位置不同'):l('Two pairs of kickers','两对冲击磁铁'),
   injection?l('The yellow blade separates incoming blue electrons from stored green electrons. The blue path keeps an offset as the bump falls.','黄色切割片分隔新束与储存束。凸轨回落时，蓝色新束仍保留相对绿色储存束的偏移。'):l('K1 and K2 create a parallel displacement. K3 and K4 close it. Beyond the four magnets the ideal orbit is unchanged.','K1 和 K2 产生平移，K3 和 K4 闭合凸轨。四块磁铁之外的理想轨道保持不变。'),
   l('17 mm design bump. Incoming offset illustrative.','17 毫米设计凸轨，入射偏移量为示意。'),base,fg);
 }
 if(stage==='damp'){
  const {x,y,base}=axes([-1,-.5,0,.5,1],[-1,-.5,0,.5,1],'x / A₀','x′ / A′₀',149,298);
  const fg=line(sample(300,0,f,t=>[x(Math.exp(-4.6*t)*Math.cos(10*pi*t)),y(-Math.exp(-4.6*t)*Math.sin(10*pi*t))]),blue,2)+
   dot(x(0),y(0),teal,5)+dot(x(s.x),y(s.xp),blue,5);
  return panel(l('Damping in phase space','相空间中的阻尼'),l('Position and angle both oscillate. The incoming centroid spirals towards the stored centroid as its oscillation decays.','位置和偏角都在振荡。随着振幅衰减，注入束的中心沿螺旋线趋近储存束中心。'),l('Normalized coordinates and compressed time.','归一化坐标，时间已压缩。'),base,fg);
 }
 if(stage==='topUp'){
  const {x,y,base}=axes([0,25,50,75,100],[299.5,299.75,300],l('Progress in one refill cycle / %','一次补注过程 / %'),l('Current / mA','储存流强 / mA'),77);
  const g=t=>current(t/100);
  const fg=line(sample(160,0,100,t=>[x(t),y(g(t))]),'#a2b9c9',1.5,'5 3')+
   curve(x,y,0,100*f,g,teal,201)+cross(x,y,f*100,g,blue)+
   line([[x(100*top.arrival),40],[x(100*top.arrival),185]],purple,1.5,'3 4');
  return panel(l('Current from captured charge','俘获电荷与流强'),l('Captured charge times revolution frequency gives the extra current. The booster cycles at 10 Hz, but the ring is refilled much less often.','俘获电荷乘以回旋频率就是流强增量。增强器循环频率是 10 Hz，实际补注的间隔要长得多。'),l('Example refill. Decay and injection times rescaled separately.','补注示例，衰减与注入时间分别缩放。'),base,fg);
 }
 if(stage==='hybrid'||stage==='timing'){
  const detail=stage==='timing',colour=t=>t==='slice'?amber:t==='ppre'?purple:t==='solo'?red:teal;
  const {x,y,base}=axes(detail?[-40,-20,0,20,40]:[1,100,200,300,400],[0,1,2,3,4],
   detail?l('Time from bunch 201 / ns','相对 201 号束团的时间 / ns'):l('RF bucket','射频桶号'),l('Bunch current / mA','单团流强 / mA'));
  const at=t=>detail?(t.n-201)*bucketPeriod:t.n;
  const pulse=detail?s.dt:(((s.u-45)/.6)%400+400)%400+1;
  const fg=(detail?rect(x(-gateHalf),36,x(gateHalf)-x(-gateHalf),151,s.pass?'#ffe09c':s.gateOpen?'#b4f2e8':'#e3f5f3'):'' )+each(pattern.filter(q=>q.mA&&(!detail||Math.abs(q.n-201)<=19)),q=>line([[x(at(q)),y(0)],[x(at(q)),y(q.mA)]],colour(q.kind),detail?4:q.kind==='train'?.98:3.1))+
   line([[x(pulse),35],[x(pulse),190]],blue,1.75,'3 3')+
   (detail?text(x(0),24,'#201',red,'middle',15,670):text(283,22,'PPRE',purple,'middle',13,650)+text(387,22,l('Slicing','切片'),amber,'middle',13,650));
  return panel(detail?l('Waiting for bunch 201','等待 201 号束团'):l('All 400 time slots','400 个时间槽'),
   detail?l('The shaded gate spans ±5 ns around the red bunch. Outside this window, a passing bunch gives no detector signal.','底色标出红色单团前后各 5 纳秒的时间窗。窗外也有束团经过，但探测器不记录它们。'):l('The blue cursor follows the bucket passing L04. Large bunches replace ordinary ones in selected slots.','蓝色光标标出经过 L04 的桶。特殊大电荷束团占用主束列中的特定位置。'),
   detail?l('Illustrative detector gate. Pulse widths enlarged.','时间门为示例，脉冲宽度已放大。'):l('Illustrative ordinary bunch currents normalized to 300 mA total.','普通束团流强按总流强 300 mA 归一化。'),base,fg);
 }
 if(stage==='beta'){
  const {x,y,base}=axes([0,3,6,9,12,15],[0,.25,.5,.75,1,1.25],l('Along the arc / m','沿弧段的距离 / m'),'σx / σ₀');
  const g=t=>Math.sqrt(beta(t)/17);
  const fg=each([5.1825,9.8175],t=>rect(x(t-.4275),39,x(.855)-x(0),147,'#f8e6e6'))+
   curve(x,y,0,15,g)+cross(x,y,s.m,g,blue)+text(x(0),54,'H03',teal)+text(x(15),160,'L04',teal,'end');
  return panel(l('Width at fixed emittance','发射度不变时的束宽'),l('Compare the two waists at the ends. Changing beta from 17 m to 1 m reduces the width by a factor of about four.','比较弧段两端的束腰。β 从 17 米降至 1 米，水平束宽缩小到原来的约四分之一。'),l('Illustrative envelope without energy spread.','示意包络，略去能散的影响。'),base,fg);
 }
 if(stage==='rf'){
  const {x,y,base}=axes([223,224,225,226,227],[0,70,140,210,280],l('Along the ring / m','沿环位置 / m'),l('Energy regained / keV','补回能量 / keV'));
  const g=t=>rfState(t).gain;
  const fg=each(stations.rf,t=>rect(x(t)-8,39,16,147,'#f5e6d7'))+
   curve(x,y,222.83,227.17,g,teal,220)+cross(x,y,s.u,g,blue);
  return panel(l('Four steps of 70 keV','分四次各补回 70 keV'),l('At 165.5° the synchronous electron samples one quarter of the 1.12 MV peak voltage. Its energy rises by 280 keV in all.','在 165.5° 的同步相位，电子感受到的电压为 1.12 MV 峰值的四分之一。四座腔合计带来 280 keV 的增能。'),l('Equal sharing and sinusoidal voltage assumed.','假设四腔均分，腔压按正弦变化。'),base,fg);
 }
 return null;
}
