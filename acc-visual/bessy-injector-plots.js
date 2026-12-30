import {geometry as G,energyAt,delay,drive,dispersion,sizeAt,offset} from './bessy-injector.js';
import {injectorReading} from './bessy-injector-text.js';
import {clamp,smooth,fraction} from './bessy-time.js';
const ink='#204860',muted='#516d82',grid='#d7e5ef',blue='#116bc4',teal='#00847e',violet='#794dc0',amber='#c26011',pale='#8faabd';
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
const guide=(pts,c=pale)=>curve(pts,c,1.8,'4 4');
export function injectorPlot(stage,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,rows=injectorReading(stage,s,l);
 if(!rows)return null;
 const panel=(title,description,note,base,plot,stats=rows)=>{
  const info=box(483,9,213,224,'#eaf2f7',11)+each(stats,([name,value,c],i)=>{
   const y=34+72*i;
   return (i?curve([[500,y-18],[678,y-18]],'#ccdee9'):'')+text(500,y,name,muted,'start',13)+text(500,y+27,value,c||[blue,teal,ink][i],'start',18,true);
  });
  return {title,description,note,svg:'<g class="bessy-axes">'+base+'</g>'+plot+'<g class="bessy-readout">'+info+'</g>'};
 };
 const lineAt=(x,c=pale)=>curve([[x,38],[x,187]],c,1.6);
 const run=(x,y,a,b,fn,c,w=2.5)=>curve(sample(105,t=>{const u=a+(b-a)*t;return [x(u),y(fn(u))];}),c,w);
 if(stage==='gun'){
  const {x,y,base}=axes([0,2,4,6,8,10],[0,30,60,90],l('From cathode / cm','距阴极 / cm'),l('Kinetic energy / keV','动能 / keV'));
  const p=Math.min(10,s.s*100),e=z=>1000*energyAt(z/100);
  const graph=box(x(1.4)-3,38,6,149,s.gate>.5?'#4fb499':'#e7a368')+box(x(7.8)-3,38,6,149,muted)
   +run(x,y,0,10,e,pale)+run(x,y,0,p,e,blue,3.8)+dot(x(p),y(s.energy*1000),blue,5)
   +text(x(1.4)+7,65,l('Grid','栅极'),ink)+text(x(7.8)-7,160,l('Anode','阳极'),ink,'end');
  return panel(l('Gating and acceleration','放行与加速'),l('The grid picks the emission time. The cathode to anode potential sets the final energy.','栅极决定何时放行。阴极与阳极间的电势差决定出口动能。'),l('First 10 cm · schematic potential','前 10 厘米 · 示意电势分布'),base,graph);
 }
 if(stage==='pb1'||stage==='pb2'){
  const {x,y,base}=axes([-210,-105,0,105,210],[78,84,90,96,102],l('Relative arrival / ps','相对到达时间 / ps'),l('Kinetic energy / keV','动能 / keV'));
  const p=(u,t)=>{const m=delay(u,t);return [x(m.t),y(1000*m.e)];};
  const prev=stage==='pb1'?.40:.834;
  const graph=guide(sample(56,j=>p(prev,410*j-205)))+each([-1,1],k=>{
   const col=k<0?blue:teal;
   return curve(sample(40,j=>p(s.s,k*205*j)),col,2.6)+each(sample(9,j=>p(s.s,k*205*j)),a=>dot(...a,col,3.7));
  })+text(73,58,l('Early','先到'),blue)+text(425,170,l('Late','后到'),teal,'end');
  return panel(stage==='pb1'?l('Tilt the pulse in time and energy','在时间与能量间建立关联'):l('Less time between arrivals','到达时间进一步靠拢'),
   stage==='pb1'?l('The energy difference appears at the gap. The interval on the time axis then shrinks during the drift.','能量差先在腔隙产生，随后漂移使横轴上两端的时间间隔逐渐缩小。'):l('Compare the dashed input to the coloured points. All dots show the same central slices of a longer pulse.','对照灰色虚线和当前彩色点。两者都只跟踪原脉冲中间选出的一组电子。'),
   l('Thin gaps · illustrative transit factors','薄间隙模型 · 渡越因子为示例'),base,graph);
 }
 if(stage==='standing'||stage==='travelling'){
  const sw=stage==='standing',v=sw?G.sw:G.tw,limit=sw?22:96;
  const {x,y,base}=axes(sw?[1,4,7,10,13,16,19,22]:[1,16,32,48,64,80,96],[-1,0,1],l('Cell','单元编号'),l('Forward force / peak','向前的力 / 峰值'));
  const graph=each(v.cells,(_,j)=>{
   const a=drive(v,j,s.phase),c=a>=0?violet:amber,w=sw?9:3;
   return box(x(j+1)-w/2,Math.min(y(a),y(0)),w,Math.abs(y(a)-y(0)),c,.56);
  })+lineAt(x(clamp(s.phase+1,1,limit)),blue)+dot(x(s.cell),y(drive(v,s.cell-1,s.phase)),blue,4.6);
  return panel(sw?l('Fixed gaps, reversing fields','场在原地交替反向'):l('A crest every third cell','每隔三个单元出现波峰'),
   sw?l('Adjacent accelerating gaps have opposite signs. The blue dot follows the bunch. It arrives during a forward push.','相邻加速间隙的力方向相反。蓝点随束团前进，经过各个间隙时都受到向前的力。'):l('The violet bars peak in sequence. The bunch follows the moving peak from one cell to the next.','紫色柱依次达到峰值。束团跟随波峰逐个穿过加速单元。'),
   sw?l('Normalized RF · coupling nodes omitted','归一化射频力 · 省略耦合节点'):l('Phase shift 120° · constant gradient','相移 120° · 恒梯度'),base,graph);
 }
 if(stage==='glazer'){
  const {x,y,base}=axes([2.5,2.8,3.1,3.3,3.6],[-100,-50,0,50,100],l('From gun / m','距电子枪 / m'),l('Relative envelope / %','相对包络 / %'));
  const g=box(x(3.185),38,x(3.415)-x(3.185),149,'#e4eff4')+each([-1,1],k=>{
   const wave=z=>k*100*sizeAt(z)/.019;
   return run(x,y,2.5,3.6,wave,teal)+dot(x(s.s),y(wave(s.s)),blue,5);
  })+lineAt(x(s.s),blue)+text(x(3.30),116,'Glazer',ink,'middle',12,true);
  return panel(l('Turn a diverging beam inward','将发散轨迹转向内侧'),l('The shaded region is the lens. The beam narrows through its downstream fringe. The magnetic field redirects the electrons while the energy stays fixed.','阴影标出透镜所在位置。束流经过出口边缘场后变窄。磁场改变电子运动方向，电子动能保持不变。'),l('Illustrative transverse scale','横向尺寸示意'),base,g);
 }
 if(stage==='junction'||stage==='achromat'){
  const first=stage==='junction',end=first?2.5:17;
  const {x,y,base}=axes(first?[0,.5,1,1.5,2,2.5]:[0,2,5,8,11,14,17],[-.6,-.3,0,.3,.6],l('Injection line / m','注入线位置 / m'),l('Orbit offset / mm','轨迹偏移 / mm'));
  const graph=each(G.bends.filter(z=>z<=end),z=>box(x(z)-4,38,8,149,'#edbdad'))
   +each(G.q.filter(q=>q.s<=end),q=>box(x(q.s)-2,175,4,12,q.on?teal:pale))
   +each([-1,0,1],k=>{
    const fn=u=>k*2.5*dispersion(u),c=[teal,blue,violet][k+1];
    return run(x,y,0,end,fn,c,2)+dot(x(s.u),y(fn(s.u)),c,4.7);
   });
  return panel(first?l('Why the paths fan out','轨迹为何分开'):l('Recombine the momentum slices','不同动量的轨迹重新靠拢'),
   first?l('A fixed field bends the lower momentum sample further. The vertical distance between the two outer dots is their separation.','相同磁场令低动量电子转得更急。图中两个外侧点的纵向距离给出横向间距。'):l('The first pair of bends cancels the offset. In this example nine of the 23 quadrupoles are off, shown in grey.','第一对弯铁与其间的四极铁使偏移消失。在这组示例中，23 块四极铁中有 9 块关闭，图中以灰色表示。'),
   l('Example optics · x = Dₓ δ','示例光学设置 · x = Dₓ δ'),base,graph);
 }
 const {x,y,base}=axes([16.03,16.5,17,17.5,17.92],[0,25,50,75,100],l('Injection coordinate / m','注入位置 / m'),l('Relative scale / %','相对量 / %'));
 const dx=z=>100*offset(z)/offset(16.03),field=z=>100*smooth(fraction(z,17.25,17.46))*(1-smooth(fraction(z,17.73,17.92)));
 const graph=box(x(16.74),38,x(17.20)-x(16.74),149,'#eae4f4')+run(x,y,16.03,17.92,dx,blue)+run(x,y,16.03,17.92,field,amber)+dot(x(s.u),y(dx(s.u)),blue,4.8)+dot(x(s.u),y(100*s.pulse),amber,4.8)
  +text(109,59,l('Offset','偏移'),blue)+text(379,96,l('Kicker','快踢'),amber,'middle');
 return panel(l('Two channels merge','两条束流通道汇合'),l('The shaded section contains the septum blade. The kicker field peaks as the remaining offset approaches zero.','阴影区对应切割片。随着剩余偏移接近零，快踢磁场达到峰值。'),l('Local offset enlarged · pulse schematic','局部偏移已放大 · 脉冲为示意'),base,graph);
}
