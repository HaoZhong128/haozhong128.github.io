import {sourcePulse,drState,linacState,injectionState,record,detectorState,CM} from './superkekb-physics.js';
import {ease,sign,bumpAt,incomingOffset} from './superkekb-layout.js';
const blue='#226dc4',red='#d95e47',gold='#ca8a17',sea='#058c83',edge='#d9e6f0';
const turn=x=>x-Math.floor(x);
// Design energy balance, not live RF set points. Fractional losses are uniform
// across four arcs, and the recovery is shared equally among modeled cells.
export function ringBudget(q,f){
 const u=turn(f),her=q==='electron',loss=her?2.43:1.76;
 const sections=her?[[.23,8],[.73,4],[.77,4]]:[[.462,8],[.516,8],[.73,6]];
 const lost=[0,.25,.5,.75].reduce((s,k)=>s+Math.max(0,Math.min(1,(u-k-.06)/.13))/4,0);
 const gain=sections.reduce((s,[at,n])=>s+ease((u-at+.009)/.018)*n,0)/(her?16:22);
 return loss*(gain-lost);
}
export function diagnostic(frame,zh=false){
 const t=frame.local||0,k=frame.stage,w=(en,cn)=>zh?cn:en;
 let title='',note='',process='',draw;
 if(k==='electron'){
  const s=sourcePulse(k,t);
  title=w('Longitudinal bunch profile','纵向束团剖面');note=w('Same time scale throughout. The bunch contracts along its direction of travel.','横轴时间尺度不变，束团沿运动方向缩短。');
  process=t<1.5?w('Laser pulse','激光脉冲'):t<3?w('Emission','光电发射'):t<6.5?w('RF bunching','射频聚束'):t<13?w('Through the J-arc','穿过 J 形弧'):w('Next pulse · hot cathode','下一脉冲 · 热阴极');
  draw=g=>{g.line(x=>[x,30-24*Math.exp(-(((x-122)/68)**2))],edge);g.line(x=>[x,30-24*Math.exp(-(((x-122)/(s.long*115))**2))],blue);};
 }else if(k==='positron'){
  title=w('Charge separation','异号电荷分离');note=w('Gold marks bremsstrahlung. The field bends opposite charges in opposite directions.','金色代表轫致辐射。磁场使异号电荷向相反方向偏转。');
  process=t<4?w('Drive e⁻ → W','驱动电子 → 钨靶'):t<5?w('Bremsstrahlung','轫致辐射'):t<7?w('Pair conversion','产生正负电子对'):t<10?w('Solenoidal capture','螺线管捕获'):w('Select e⁺','保留正电子');
  draw=g=>{g.rect(64,4,5,32,gold);g.seg(2,20,65,20,blue);g.seg(69,20,94,20,gold);for(const n of [-1,1])g.line(x=>[x,20+n*14*ease((x-139)/54)],n<0?red:blue,95);const p=t<4?65*t/4:t<5?65+29*(t-4):94+143*ease((t-5)/9);for(const n of [-1,1])g.dot(p,20+n*14*ease((p-139)/54),t<4?blue:t<5?gold:n<0?red:blue);};
 }else if(k==='damping'){
  const a=drState(t);
  title=a.branch==='LTR'?w('ECS · energy spread','ECS · 能散'):a.branch==='RTL'?w('BCS · bunch length','BCS · 束长'):w('Transverse damping','横向阻尼');
  note=a.branch==='LTR'?w('Published simulation, full energy range ±5% → ±1.5%.','论文模拟的相对能量范围由 ±5% 收窄至 ±1.5%。'):a.branch==='RTL'?w('Published simulation, rms length 6.6 → 1.3 mm.','论文模拟的均方根束长由 6.6 mm 缩至 1.3 mm。'):w('40 ms corresponds to about 88,500 turns. Only a few are shown.','40 ms 约合 8.85 万圈，动画仅抽取几圈。');
  process=a.branch==='LTR'?'LTR · ±'+a.spread.toFixed(1)+'%':a.branch==='RTL'?'RTL · σz '+a.sigma.toFixed(1)+' mm':'DR · '+a.ms.toFixed(1)+' ms';
  const f=a.branch==='LTR'?a.spread/5:a.branch==='DR'?a.size:a.sigma/6.6;
  draw=g=>{g.oval(120,20,94,15,0,edge);g.oval(120,20,94*f,a.branch==='DR'?15*f:14,0,red);};
 }else if(k==='acceleration'){
  const s=linacState(t);
  title=w('Alternate pulses','逐脉冲切换');note=w('The blue bunch passes through the 3.5 mm offset hole. Final energies are shown.','蓝色电子束穿过距靶心 3.5 mm 的通孔。图示两种脉冲的末端能量。');
  process=t<5.5?'e⁺ · 1.1 → 4 GeV':t<9?w('Next HER pulse','下一枚 HER 脉冲'):t<13.4?w('Through the bore','穿过靶孔'):'e⁻ · 7 GeV';
  draw=g=>{g.rect(6,6,225,8,s.q==='electron'?blue:edge);g.rect(6,25,225*4/7,8,s.q==='positron'?red:edge);};
 }else if(k==='injection'){
  const a=injectionState(t),prefix=a.q==='electron'?'HER':'LER',v=a.v;
  title=w('Local bump · enlarged','局部凸轨 · 放大');note=w('Green follows stored charge. The septum keeps it apart from the arriving bunch.','绿色代表储存束。隔板把入射束和临时抬起的储存束隔开。');
  process=prefix+' · '+(v<7?w('Transfer','输运'):v<10?w('Raise the bump','抬起凸轨'):v<12.8?w('Septum','隔板'):v<16.2?w('Close the bump','闭合凸轨'):t<18?w('Next pulse','下一脉冲'):w('Circulation','循环'));
  draw=g=>{const b=x=>34-a.bump*bumpAt((x-120)/27)*52;g.line(x=>[x,b(x)],sea);g.seg(2,7,120,7,a.q==='electron'?blue:red);g.seg(82,13,120,13,gold);if(a.s>=-4&&a.s<4){const x=120+a.s*27;g.dot(x,b(x),sea);g.dot(x,a.s<0?7:b(x)-52*(incomingOffset-bumpAt(0))*Math.cos(a.s*.82),a.q==='electron'?blue:red);}};
 }else if(k==='rings'){
  title=w('One turn · design losses','单圈设计能损');note=w('HER 2.43 MeV, LER 1.76 MeV. Rising edges show illustrative RF recovery.','HER 2.43 MeV，LER 1.76 MeV。上升段表示示意补能。');
  process=t<6?w('Opposite directions','反向循环'):t<13?'Oho · ARES':t<21?'Nikko · SCC':t<25?'Fuji · ARES':w('Towards Belle II','前往 Belle II');
  draw=g=>{for(const q of ['electron','positron']){const c=q==='electron'?blue:red,at=x=>[x,19-11*ringBudget(q,x/240)];g.line(at,c);g.dot(...at(turn(.072*t)*240),c);}};
 }else if(k==='focus'){
  title=w('Overlap · 30 May 2026','交叠区 · 2026-05-30');note=w('σy* = 0.251 μm. σx*/tan(41.5 mrad) ≈ 0.36–0.38 mm. Widths exaggerated.','σy* 为 0.251 μm，σx*/tan(41.5 mrad) 约 0.36–0.38 mm。横向放大。');
  process=w('2,053 bunches per ring','每环 2053 束团');
  draw=g=>{for(const q of ['electron','positron']){const a=sign(q),s=record[q],d=(1-ease(t/12))*77;g.oval(120-a*d,20+d*.058,s.sigmaZ*9,6.2,-a*.115,a>0?blue:red);}};
 }else if(k==='detector'){
  const s=detectorState(t),f=s.measurements;
  title=t<10?w('Sampled layer crossings','分层穿越点'):t<19?w('Event selection','事例筛选'):w('Circle fit in the transverse plane','横截面圆拟合');
  process='√s ≈ '+CM.toFixed(3)+' GeV';
  note=t<10?w('The barrel tracks miss the forward ARICH.','桶部的两条径迹不经过前向 ARICH。'):t<19?w('Level 1 → readout → event building → high-level trigger','一级触发 → 读出 → 事例组装 → 高级触发'):w('pT = 0.2998 B R. Fitted radii in metres','pT = 0.2998 B R。拟合半径，单位 m')+' · '+f.map(o=>o.radius.toFixed(3)).join(' / ');
  draw=g=>{for(const h of s.hits)g.dot(120+52*h.measured[1],6-90*h.measured[2],h.measured[1]>0?blue:sea,1.36);};
 }
 return {title,note,process,draw};
}
export function drawDiagnostic(canvas,data){
 const ctx=canvas.getContext('2d');if(!ctx||!data.draw)return;
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,240,40);ctx.lineWidth=1.5;ctx.lineJoin='round';
 const seg=(x,y,a,b,c)=>{ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 seg(0,20,240,20,edge);
 data.draw({seg,
  line:(fn,c,from=0)=>{ctx.strokeStyle=c;ctx.beginPath();for(let j=from;j<=240;j+=1)ctx.lineTo(...fn(j));ctx.stroke();},
  dot:(x,y,c,r=3.3)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();},
  rect:(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);},
  oval:(x,y,a,b,t,c)=>{ctx.fillStyle=c+'30';ctx.strokeStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,t,0,2*Math.PI);ctx.fill();ctx.stroke();}
 });
}
