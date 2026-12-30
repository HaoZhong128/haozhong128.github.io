import {padresReading} from './fermi-padres-text.js';
import {front,pm2,pm1a,pm1b,presto,bpm,absorption,diffract,first,detector,wavelength,arrival} from './fermi-padres.js';
import {fraction} from './fermi-time.js';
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

export function padresPlot(stage,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,rows=padresReading(stage,s,l);
 if(!rows)return null;
 const panel=(title,description,note,base,plot,stats=rows)=>{
  const info=box(483,9,213,224,'#eaf2f7',11)+each(stats,([name,value,c],i)=>{
   const y=34+72*i;
   return (i?curve([[500,y-18],[678,y-18]],'#ccdee9'):'')+text(500,y,name,muted,'start',13)+text(500,y+27,value,c||[blue,teal,ink][i],'start',18,true);
  });
  return {title,description,note,svg:'<g class="fermi-axes">'+base+'</g>'+plot+'<g class="fermi-readout">'+info+'</g>'};
 };
 const lineAt=(x,c=pale)=>curve([[x,38],[x,187]],c,1.6);
 const run=(x,y,a,b,fn,c,w=2.5)=>curve(sample(105,t=>{const u=a+(b-a)*t;return [x(u),y(fn(u))];}),c,w);

 if(stage==='aperture'){
  const {x,y,base}=axes([0,5,10,15,20],[0,.2,.4,.6,.8],l('Horizontal opening / mm','水平开口 / mm'),l('Full angular acceptance / mrad','水平全接收角 / mrad'));
  const plot=run(x,y,0,20,v=>v/25.7,pale)+run(x,y,0,s.gap,v=>v/25.7,teal)+lineAt(x(s.gap))+dot(x(s.gap),y(s.acceptance),teal,5)+
   text(75,61,'θ ≈ w / 25.7 m',ink);
  return panel(l('A smaller opening accepts a narrower cone','开口越小，通过的角度范围越窄'),l('A 20 mm opening at 25.7 m admits a full angle of about 0.78 mrad. Moving both inserts changes the overlap without shifting its centre.','距虚光源 25.7 米处的 20 毫米开口对应约 0.78 毫弧度的全接收角。两块光阑反向移动，重叠区的宽度改变，中心保持不动。'),l('Aperture and beam widths enlarged ×4','开口与光束宽度放大 4 倍'),base,plot);
 }
 if(stage==='bpm'){
  const {x,y,base}=axes([-1,-.5,0,.5,1],[-1,-.5,0,.5,1],l('Horizontal offset / mm','水平偏移 / mm'),'(Iᴿ − Iᴸ) / (Iᴿ + Iᴸ)');
  const plot=run(x,y,-1,1,v=>bpm(v).asymmetry,blue)+lineAt(x(s.bpm.offset),teal)+dot(x(s.bpm.offset),y(s.bpm.asymmetry),teal,5)+
   text(72,63,l('Equal currents at zero','居中时两侧电流相同'),ink);
  return panel(l('Compare the two edge currents','比较左右边缘的电流'),l('The difference changes sign as the spot crosses the centre. Dividing by the sum removes a common intensity change when the beam shape is stable.','光斑经过中心时，两侧电流之差改变符号。光斑形状稳定时，用差值除以两侧电流之和，可以消除整体光强变化的影响。'),l('Gaussian example · σ = 0.8 mm · width ×6','高斯光斑示例 · σ = 0.8 mm · 宽度放大 6 倍'),base,plot);
 }
 if(stage==='gas'){
  const {x,y,base}=axes([0,20,40,60,80,100],[0,3,6,9,12],l('Animation progress / %','动画进度 / %'),l('Positive ions collected','已收集的正离子数'));
  const steps=n=>[[0,0],...Array.from({length:n},(_,i)=>[[arrival(i)*100,i],[arrival(i)*100,i+1]]).flat()];
  const draw=(n,t,c)=>curve([...steps(n),[t,n]].map(([a,b])=>[x(a),y(b)]),c,2.5);
  const plot=draw(11,100,grid)+draw(s.ions,100*s.f,teal)+dot(x(100*s.f),y(s.ions),teal,5)+text(70,65,'N₂ + hν → N₂⁺ + e⁻',ink);
  return panel(l('Collect one charge at a time','每收集一个离子，计数增加一次'),l('The staircase advances when an ion reaches the collector. A calibrated response relates the total signal to photon number. Here the ionisation events are enlarged and slowed down.','正离子到达收集极时，阶梯上升一级。经标定后，总信号可以换算为光子数。图中放大并放慢了电离过程。'),l('Illustrative events · 2015 nitrogen configuration','电离事件示意 · 2015 年氮气方案'),base,plot);
 }
 if(stage==='attenuation'){
  const {x,y,base}=axes([0,1,2,3,4,5,6],[0,25,50,75,100],l('Path in the gas / m','气室内光程 / m'),l('Transmission / %','透射率 / %'));
  const plot=lineAt(x(s.length))+each([[13.3,violet],[39.9,amber]],([nm,c])=>{
   const fn=v=>100*absorption(v,nm);
   return run(x,y,0,6,fn,grid)+run(x,y,0,s.length,fn,c)+dot(x(s.length),y(fn(s.length)),c,5)+text(x(4),y(fn(4))+(nm===13.3?-10:20),nm+' nm',c);
  });
  return panel(l('Two colours lose different fractions','两种波长的光衰减程度不同'),l('Each extra metre removes a fixed fraction of the remaining light at a given wavelength. The monitors before and after the cell measure the change in pulse intensity.','对同一波长，气体均匀时每多走一米都会损失剩余光强的固定比例。气室前后的强度计可以比较脉冲强度的变化。'),l('T = exp(−μL) · example μ = 0.15, 0.28 m⁻¹','T = exp(−μL) · 示意 μ = 0.15、0.28 m⁻¹'),base,plot);
 }
 if(stage==='merge'){
  const {x,y,base}=axes([38,40,42,44,46,48,50],[-1,-.75,-.5,-.25,0],l('Longitudinal coordinate / m','纵向坐标 / m'),l('Offset from FEL-2 axis / m','相对 FEL-2 光轴的横向位移 / m'));
  const at=p=>[x(p[0]-251),y(p[2]+1)],path=[front(38),pm2,presto],p=front(s.d);
  const plot=curve([[x(38),y(-1)],at(pm1a),at(pm1b)],pale,2,'5 4')+curve(path.map(at),teal,2.1)+
   each([pm1a,pm1b,pm2,presto],p=>dot(...at(p),ink,3.8))+
   text(at(pm1a)[0],172,'PM1a',muted,'middle')+text(at(pm2)[0],61,'PM2a',ink,'middle')+
   text(at(pm1b)[0],91,'PM1b',ink,'middle')+text(439,166,'PRESTO',ink,'end')+
   dot(...at(p),violet,6);
  return panel(l('One route at a time','两条光路分时接入'),l('The solid line is the active FEL-2 path. The dashed FEL-1 route joins it at PM1b only when that mirror is inserted. The two sources do not feed the line together.','实线是这一轮的 FEL-2 光路。虚线表示另一轮运行时，FEL-1 经移入的 PM1b 接入公共段。两台自由电子激光器分时供光。'),l('Plan view · transverse scale expanded','俯视示意 · 横向比例放大'),base,plot);
 }
 if(stage==='presto'){
  const {x,y,base}=axes([0,7,14,21,28,35,42],[0,6,12,18,24],l('Wavelength / nm','波长 / nm'),l('Grazing exit angle β / °','出射掠射角 β / °'));
  const angle=v=>diffract(v).beta*180/Math.PI;
  const plot=box(56,y(18.4),387,y(9.2)-y(18.4),'#dcf0ed',0)+
   run(x,y,0,42,angle,pale)+run(x,y,6.7,27.6,angle,teal,3)+
   curve([[x(0),y(2.5)],[x(42),y(2.5)]],blue,2,'5 4')+text(432,163,'m = 0',blue,'end')+
   each([[13.3,violet],[39.9,amber]],([nm,c])=>dot(x(nm),y(angle(nm)),c,5)+
    text(x(nm)-10,y(angle(nm))-7,nm+' nm',c,'end'))+
   text(432,y(9.2)-6,'9.2° – 18.4°',teal,'end')+
   dot(x(13.3),y(first.beta*180/Math.PI),violet,5+3*Math.sin(Math.PI*fraction(s.f,.4,.85)));
  return panel(l('Which wavelength reaches the screen?','哪种波长能到达闪烁屏？'),l('The shaded band marks detector travel. The first-order curve enters that band near 6.7 nm and leaves near 27.6 nm. The dashed zero-order line stays at the 2.5° incidence angle.','阴影表示探测器的可移动角度范围。一级衍射曲线约在 6.7 至 27.6 纳米之间进入这一区域。虚线代表零级反射，其掠射角始终等于 2.5° 入射角。'),l('G2 · first order · selectable range','G2 光栅 · 一级衍射 · 可选范围'),base,plot);
 }
 if(stage==='sampler'){
  const {x,y,base}=axes([-24,-16,-8,0,8,16,24],[0,200,400,600,800],l('Wavelength offset from 13.3 nm / pm','相对 13.3 nm 的波长偏移 / pm'),l('Sum of each CCD column · model counts','CCD 每列信号之和 · 模拟计数'));
  const at=i=>x((wavelength(i)-13.3)*1000),im=detector();
  const plot=each(Array.from(im.spectrum),(n,i)=>box(at(i)-2,y(n),4,187-y(n),i<=s.col?teal:'#d2e4e9',.6))+
   lineAt(at(s.col),violet)+dot(at(s.col),y(s.counts),violet,4.4);
  return panel(l('Read the columns from left to right','从左到右读出每一列'),l('The green bars are sums of the same values shown in the enlarged screen image. The violet marker follows the current column. A narrow spectral line spans several columns.','绿柱由放大图中同一列的信号相加得到。紫色标记跟随当前读出的列。一条窄谱线仍会覆盖多列。'),l('Synthetic crop · 72 × 33 display bins · 9 pm input FWHM','模拟局部图 · 显示为 72 × 33 格 · 输入半高全宽 9 pm'),base,plot);
 }
 return null;
}
