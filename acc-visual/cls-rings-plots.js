// All charts use the same sample as the moving marker in the registered scene.
import {stations as st,envelope,rampBR,boBump,srBump,gaps,rotated,population,stop,notch,tunes,correction,beamline} from './cls-rings.js';
import {lerp,fraction} from './cls-time.js';
import {ringReading} from './cls-rings-text.js';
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
  return {title,description,note,svg:'<g class="cls-axes">'+base+'</g>'+fg+'<g class="cls-readout">'+info+'</g>'};
 }

 const pi=Math.PI;
 const cross=(x,y,a,g,col)=>line([[x(a),38],[x(a),187]],'#90adc2',1.3,'3 4')+dot(x(a),y(g(a)),col,5);
 const curve=(x,y,a,b,g,col=blue,n=100)=>line(sample(n,a,b,u=>[x(u),y(g(u))]),col,2.4);
 const legend=(a,b,c=blue,d=teal)=>text(447,19,a,c,'end',14,600)+text(349,19,b,d,'end',14,600);

 const amber='#be6919';
 const scaled=l('Illustrative optics · fixed axes','示意光学 · 坐标轴固定');
 const pos=l('Distance / m','位置 / m');
 const level=(x,y,a,b,t,col)=>line([[x(a),y(t)],[x(b),y(t)]],col,1.6,'4 4');
 if(stage==='lattice'){
  const {x,y,base}=axes([2,4,6,8,10],[0,4,8,12,16],pos,'β / m');
  const h=v=>envelope(v).x,v=u=>envelope(u).y;
  return panel(l('Exchange the beam widths','束斑宽高交替变化'),l('The blue curve follows the horizontal envelope through a focusing lens and the green curve the vertical plane. The width varies as √β.','蓝线和绿线分别表示水平和竖直方向的 β 函数。束斑宽度与 √β 成正比。'),l('Thin-lens cell model','薄透镜单元示意'),base,
   each([3.662,7.324],(t,i)=>rect(x(t)-7,39,14,147,'#e5edf3')+text(x(t),53,i?'QD':'QF',ink,'middle'))+
   legend('βₓ','βᵧ')+curve(x,y,2,10,h)+curve(x,y,2,10,v,teal)+cross(x,y,s.u,h,blue)+dot(x(s.u),y(v(s.u)),teal));
 }
 if(stage==='doris'){
  const {x,y,base}=axes([91,92,93,94,95,96],[0,2,4,6,8,10],pos,l('Effective gaps','已过间隙'));
  const G=z=>gaps.reduce((a,b)=>{const t=fraction(z,b-.097,b+.097);return a+t*t*(3-2*t)},0);
  const xa=x;
  return panel(l('Fields alternate in each string','每座腔内场向交替'),l('The bunch meets the accelerating phase at each step. The two groups of five are fed by the same klystron.','每一级台阶都表示束团在正确的相位穿过一个间隙。两组五单元腔由同一台速调管供电。'),l('Gap count · schematic extent','间隙计数 · 腔间距示意'),base,
   each(gaps,(m,i)=>rect(xa(m)-4,38,8,149,i<5?'#daeafb':'#cee9e5'))+curve(x,y,91,96,G)+cross(xa,y,s.u,G,blue));
 }
 if(stage==='rampBR'){
  const {x,y,base}=axes([0,150,300,450,600],[0,1,2,3],l('After injection / ms','注入后时间 / ms'),'E / GeV · B / T');
  const en=t=>rampBR(t/600).energy/1000,b=t=>rampBR(t/600).field;
  return panel(l('The same orbit at higher energy','能量升高，轨道不变'),l('At fixed bending radius, the magnet field tracks momentum. The hardware samples only a few of the roughly 1.75 million turns.','弯转半径固定时，磁场随动量同步增加。约 175 万圈中，画面只选取了少量圈次。'),l('Example 600 ms ramp','600 ms 爬升示例'),base,
   legend('E','B')+curve(x,y,0,600,en)+curve(x,y,0,600,b,teal)+cross(x,y,s.ms,en,blue)+dot(x(s.ms),y(s.field),teal));
 }
 if(stage==='bump'||stage==='extract'){
  const fire=stage==='extract',{x,y,base}=axes([40,42,44,46,48,50],[0,8,16,24,32],l('Booster coordinate / m','增强器里程 / m'),l('Outward shift / mm','外移量 / mm'));
  const b=t=>boBump(t)*(fire?1:s.strength),d=t=>boBump(t,true),last=st.blade;
  const fg=rect(x(last),y(19.5),x(50)-x(last),y(18)-y(19.5),amber)+text(x(last)-5,y(18)-6,l('Blade','隔片'),amber,'end')+
   curve(x,y,40,50,b,teal)+(fire?curve(x,y,st.kick,last,d,blue)+cross(x,y,Math.min(last,s.u),d,blue):cross(x,y,last,b,teal));
  return panel(fire?l('The fast kick adds clearance','快踢提供额外偏移'):l('Use less fast kick','慢凸轨减轻快踢负担'),
   fire?l('Blue follows the kicked trajectory to the entrance. Green shows the preceding pass. The copper strip marks the divider.','蓝线跟随快踢后的电子到达入口，绿线显示上一圈轨道，铜色条为隔片。'):l('The circulating beam approaches the divider from below. The fast kicker has not fired yet.','循环束的外移量逐渐接近隔片位置。此时快踢尚未触发。'),
   l('Plan fit · nominal offsets','按图拟合 · 标称偏移'),base,fg);
 }
 if(stage==='halo'||stage==='scrape'){
  const j=s.j,{x,y,base}=axes([-2,-1,0,1,2],[-2,-1,0,1,2],l('Normalized position X','归一化位置 X'),l('Normalized angle P','归一化角度 P'),66,437);
  const fg=each([-1,1],a=>line([[x(a),38],[x(a),187]],amber,1.7,'5 4'))+
   each(population,a=>{
    const u=rotated(a,s.m),halt=stop(a);
    if(halt<s.m-.28)return '';
    return dot(x(u.x),y(u.p),halt<=s.m?amber:halt===Infinity?blue:halt<7?red:purple,3.6);
   });
  return panel(j?l('Angle becomes position','角度变成位置'):l('One cut in phase space','相空间中的第一次裁剪'),
   j?l('The distribution rotates between the stations. The violet tails that passed the first pair now lie outside the same horizontal limits.','分布在两站之间旋转。原来通过第一对刮板的紫色尾部现在落在相同的水平边界之外。'):l('The broken lines are the horizontal acceptance. Red points hit copper. Violet points are still within the opening.','虚线表示水平接收边界。红点撞击铜刃，紫点仍在开口内。'),
   l('Synthetic · 10 pC per marker','合成样本 · 每点 10 pC'),base,fg);
 }
 if(stage==='bts'){
  const {x,y,base}=axes([10,16,22,28,34],[0,18,36,54,72],l('BTS position / m','BTS 里程 / m'),l('Accumulated bend / °','主弯累计角 / °'));
  const value=m=>st.btsB.reduce((a,b)=>a+18*fraction(m,b-1.14,b+1.14),0);
  return panel(l('Match through four cells','四个单元中的匹配'),l('Each increase is a dipole. Blue and green marks bracket it with a defocusing and a focusing lens. The septa are counted separately.','每个上升段对应一块弯铁，前后两色标记表示散焦与聚焦四极铁。切割磁铁的转角另计。'),l('D → B → F · four sets','D → B → F · 四组'),base,
   each(st.btsQ.slice(2),(m,i)=>rect(x(m)-3,38,6,149,i%2?'#cce6ec':'#d9e6f6'))+curve(x,y,10,34,value)+cross(x,y,s.m,value,blue));
 }
 if(stage==='clock'){
  const {x,y,base}=axes([0,171,342,513,684,855],[0,1,2,3,4,5],l('RF periods','射频周期'),l('Completed turns','累计圈数'));
  return panel(l('Two integer counts coincide','两个整数圈次相遇'),l('A circled point marks a full turn. Both rails count whole turns again at 1.710 µs. This is a timing diagram, with no second injection.','圆点表示走完一整圈。约 1.710 µs 后两环同时走完整数圈。此处只标时钟，不另行注入。'),l('500.04 MHz reference','500.04 MHz 参考频率'),base,
   legend('BR','SR')+each([171,285],(n,i)=>curve(x,y,0,855,t=>t/n,i?teal:blue)+each(sample(855/n,0,855,t=>t),t=>dot(x(t),y(t/n),i?teal:blue,3.6)))+
   cross(x,y,s.n,t=>t/171,blue)+dot(x(s.n),y(s.sr),teal,5));
 }
 if(stage==='kickers'){
  const {x,y,base}=axes([-14,-7,0,7,14],[-20,-10,0,10],l('From S01 centre / m','相对 S01 中心 / m'),'x / mm');
  const fn=t=>s.strength*srBump(t);
  return panel(l('The arcs change the sign','弧区使偏移反向'),l('Negative x points inward. The grey outline is the full pulse. The local orbit reverses sign inside both arcs before it closes.','负方向指向环内，灰线是脉冲达到峰值时的轨道。凸轨在两侧弧区改变偏移方向后闭合。'),l('Nominal shape · fitted','标称轨道形状拟合'),base,
   each(st.srK,(z,i)=>rect(x(z)-3,55,6,127,'#e0d9ee')+text(x(z),52,'K'+(i+1),purple,'middle',12))+
   curve(x,y,-14,14,srBump,'#a3b3be')+curve(x,y,-14,14,fn,teal)+cross(x,y,1.48,fn,teal));
 }
 if(stage==='inject'){
  const {x,y,base}=axes([-3,-2,-1,0],[-500,-400,-300,-200,-100,0],l('Relative to exit / m','相对出口 / m'),'x / mm');
  const p=beamline.at(beamline.C),d=beamline.dir(beamline.C);
  const fn=z=>{const a=beamline.at(beamline.C+z);return -26+250*((a[0]-p[0])*d[2]-(a[2]-p[2])*d[0]);};
  return panel(l('Two paths, one direction','两条通道，同一出射方向'),l('The new bunch arrives from inside the ring. It becomes parallel at the exit and remains separated from the stored bunch.','新束从环内一侧接近，在出口处与已存束平行，二者仍有间距。'),l('Transverse plan fit','横向位置按图拟合'),base,
   level(x,y,-3,0,-15,teal)+curve(x,y,-3,0,fn,blue)+cross(x,y,Math.max(-3,s.u-st.inj),fn,blue));
 }
 if(stage==='damp'){
  const {x,y,base}=axes([-30,-20,-10,0,10,20],[-15,-10,-5,0,5,10,15],'x / mm',l('Scaled angle','归一化角度'));
  const pos=n=>{const a=11*Math.exp(-4.95*fraction(n,3,16)),p=2*pi*tunes.x*n;
   return [x(-15*Math.sin(pi*Math.min(1,(3+n)/6))-a*Math.cos(p)),y(a*Math.sin(p))];};
  return panel(l('Spiral toward the stored orbit','向已存束轨道收敛'),l('The centre moves back over the next three turns. Later turns are compressed to show damping. The blue spot shrinks toward the green centre.','三圈内凸轨中心退回。后续圈次经压缩，蓝点逐步向绿色中心收敛。'),l('Schematic damping','阻尼时间示意'),base,
   line(sample(210,0,s.n,pos),blue,1.8)+each([0,1,2,3].filter(n=>n<=s.n),n=>dot(...pos(n),blue,3.4))+dot(x(s.old),y(0),teal,5)+dot(x(s.offset),y(s.angle),blue,5));
 }
 if(stage==='current'){
  const {x,y,base}=axes([0,1,2,3,4],[0,.25,.5,.75,1],l('Transformer sequence','电流互感器顺序'),'Q / nC');
  const fg=each(s.meters,({name,q,fill,flash,seen},i)=>{
   const v=x(i+1),b=149*q*fill,c=[blue,purple,teal][i];
   return (flash>.18?rect(v-38,38,76,149,'#fff0d5'):'')+
    rect(v-25,187-b,50,b,c)+text(v,176-b,seen?name+' '+q.toFixed(2):name,ink,'middle',13,600);
  });
  return panel(l('Count charge at three points','三处电荷测量'),l('After scraping, 0.58 nC reaches the ICT. Of this, 0.57 nC is captured. That adds 1 mA over a 570 ns revolution. The two percentages use different denominators.','两次刮束后 ICT 测得 0.58 nC，其中 0.57 nC 被俘获，按 570 ns 回旋周期折合约 1 mA。俘获率与总效率的分母不同。'),l('Synthetic fill and top-up','模拟填充与补注'),base,fg);
 }
 if(stage==='gradient'){
  const {x,y,base}=axes([-6,-3,0,3,6],[1.1,1.2,1.3,1.4,1.5,1.6],l('Across a pole / mm','极面横坐标 / mm'),'B / T');
  const field=q=>1.354-.0387*q;
  return panel(l('More than a uniform bend','弯铁的横向梯度'),l('A transverse scan through the gap gives a decreasing field. This gradient also acts on the vertical motion.','沿横向扫过弯铁间隙，可见磁场随位置下降。这一梯度同时作用于竖直运动。'),l('Design field profile','设计磁场剖面'),base,
   curve(x,y,-6,6,field)+cross(x,y,-6+12*f,field,blue)+dot(x(0),y(1.354),teal));
 }
 if(stage==='rf'){
  const {x,y,base}=axes([-180,-90,0,90,180],[-2.4,-1.2,0,1.2,2.4],l('Phase / °','相位 / °'),'V / MV');
  const v=a=>2.4*Math.sin(pi*a/180),phase=(s.phase*180/pi+360*(s.u-st.rf)/.59954+1260)%360-180;
  return panel(l('Replace 876 keV per turn','每圈补回 876 keV'),l('The moving dot shows the field phase. At the green mark the electron crosses the centre. Bends alone radiate about 193 kW at 220 mA.','蓝点随场相位移动，绿点标出电子穿过腔中心的时刻。220 mA 时，仅弯铁辐射功率约为 193 kW。'),l('Bends only · ΔE = eV sin φ','仅弯铁 · ΔE = eV sin φ'),base,
   curve(x,y,-180,180,v)+level(x,y,-180,180,.876,teal)+dot(x(s.phase*180/pi),y(.876),teal,6)+cross(x,y,phase,v,blue));
 }
 if(stage==='tune'){
  const {x,y,base}=axes([.22,.24,.26,.28,.30,.32],[-1,-.75,-.5,-.25,0],l('Fractional tune','工作点小数部分'),l('Relative signal','相对信号'));
  return panel(l('Find the negative dips','寻找两个负凹口'),l('The horizontal and vertical notches shift away from their targets. The target frequencies are marked by broken lines.','水平与竖直凹口从目标位置移开，虚线标出目标频率。'),l('Synthetic spectra','模拟频谱'),base,
   each([tunes.x,tunes.y],t=>line([[x(t),38],[x(t),187]],muted,1.2,'4 4'))+legend('x','y')+each([s.x,s.y],(p,i)=>curve(x,y,.22,.32,q=>notch(q,p),i?teal:blue,165)+dot(x(p),y(-.92),i?teal:blue)));
 }
 if(stage==='feedback'){
  const {x,y,base}=axes([0,4,8,12,16],[-6,-3,0,3,6,9],l('Time / s','时间 / s'),'ΔQ × 10⁻³');
  return panel(l('Reduce both errors','同时减小两项偏差'),l('A 0.8 gain corrects 80% of the measured error at each update. Horizontal and vertical errors approach zero in four steps.','增益为 0.8 时，每次校正消除测得偏差的 80%。四次调节后，两个方向的误差都接近零。'),l('Simulated 2 × 2 response','模拟 2 × 2 响应'),base,
   legend('ΔQₓ','ΔQᵧ')+each(['x','y'],(key,i)=>{
    const a=t=>1000*(correction(t)[key]-tunes[key]),c=i?teal:blue;
    return line([0,3.999,4,7.999,8,11.999,12,15.999,16].map(t=>[x(t),y(a(t))]),c,2.3)+cross(x,y,s.sec,a,c);
   }));
 }
 return null;
}
