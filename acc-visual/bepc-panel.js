import {arrive,earlyKick,clamp,frac,sourceEnergy,eventAt,pathPoint,traceFit,storagePhase,balance,sigmaY,pulse,bump,U,turnNs,periodNs,lossKeV,rfPhase,shape} from './bepc-machine.js';
const E='#1565ce',P='#d04d36',G='#007d77',V='#8351bb',M='#b57418',ink='#23445e',muted='#637c92',rule='#d5e3ec';
export function readout(f,lang){
 const z=lang==='zh',a=(x,y)=>z?x:y;
 if(f.rewind)return ['BEPCII',a('切换脉冲','Switching pulses'),a('两次独立注入','Separate injections')];
 if(f.source)return ['LINAC',a('合成束流','Synthetic beam'),a('束流能量与速度调制为插值示意。','Energy and velocity modulation are illustrative.')];
 if(f.injection)return [f.q<0?'BER':'BPR',a('脉冲与凸轨','Kicks and bump'),a('时序取 450 ns 半正弦，横向位移已放大。','450 ns half-sines. Orbit offsets are magnified.')];
 if(f.view==='rings')return ['499.8 MHz',a('单圈能量收支','Energy per turn'),a('按升级设计计算，北侧每环两腔均分补能。','Upgrade design with equal gain in both cavities.')];
 return ['SIM-0001',a('合成事例','Synthetic event'),a('本例 p = pT。能量按缪子质量计算。','Here p = pT. Energy assumes the muon mass.')];
}
export function drawPanel(c,w,h,f,lang){
 const z=lang==='zh',s=(zh,en)=>z?zh:en;
 const text=(value,x,y,color=ink,size=11,align='left',weight=500,width=w-22)=>{
  c.fillStyle=color;c.textAlign=align;c.font=weight+' '+size+'px system-ui, sans-serif';c.fillText(value,x,y,width);
 };
 const curve=(pts,color,width=1.4)=>{
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
 };
 const series=(fn,n=90)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const dot=(x,y,r,col,fill=true)=>{
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=c.strokeStyle=col;c.lineWidth=1;
  if(fill)c.fill();else c.stroke();
 };
 const l=14,r=w-l,W=r-l,mid=w/2;
 const title=(a,b='')=>{text(a,l,22,ink,12,'left',620,W*.7);text(b,r,22,muted,10,'right',500,W*.3);};
 const row=(i,a,b,col=ink)=>{const y=h-69+19*i;text(a,l,y,muted,10,'left',500,W*.49);text(b,r,y,col,11,'right',580,W*.57);};
 const x=u=>l+u*W,top=42,lo=h-98,H=lo-top,cy=(lo+top)*.5;
 const frame=()=>{for(const y of [top,cy,lo])curve([[l,y],[r,y]],rule,.8);};
 if(f.rewind){
  title(s('切换注入模式','Changing mode'));text(f.direct&&f.q>0?'e⁺   →   e⁻':'e⁻   →   e⁺',mid,h*.51,ink,20,'center',610);return;
 }
 if(f.source){
  const a=f.source,p=a.phase,v=a.point[2],D=sourceEnergy(a);
  const en=D==null?'γ':D<1?(D*1000).toFixed(1)+' keV':D<1000?D.toFixed(1)+' MeV':(D/1e3).toFixed(3)+' GeV';
  if(a.q<0&&p<1.91){
   title(s('到达时间','Arrival time'),'±60 ps');frame();
   const times=series(u=>(u-.5)*.106,12);
   for(const q of times){
    const xi=mid+W*q/.12,xf=mid+W*arrive(q,v)/.12;
    curve([[xi,top+11],[xf,lo-14]],'#a1bfdf',1.3);
    dot(xi,top+11,2.5,muted);dot(xf,lo-14,3.15,E);
   }
   text(s('入射','Initial'),l,top-2,muted,10);text(s('当前','Now'),l,lo-1,E,10);
   const spread=(arrive(.053,v)-arrive(-.053,v))*1e3;
   row(0,s('电子能量','Energy'),en,E);row(1,s('时宽示例','Pulse span'),spread.toFixed(1)+' ps');
   row(2,s('前沿调制','Head kick'),((earlyKick(-.053)-.15)*1000).toFixed(1)+' keV',P);
   row(3,s('后沿调制','Tail kick'),'+'+((earlyKick(.053)-.15)*1000).toFixed(1)+' keV',E);
  }else if(a.q>0&&p>=2.68&&p<7){
   title(s('钨靶内转化','Inside tungsten'),'Ø10 × 8 mm');
   c.fillStyle='#eaf0f5';c.fillRect(x(.24),top,W*.52,H);
   curve([[x(.24),top],[x(.24),lo]],muted);curve([[x(.76),top],[x(.76),lo]],muted);
   const branch=x(.63),gamma=x(.356);
   curve([[l,cy],[l+(gamma-l)*clamp(p/3),cy]],E,2.5);
   dot(l+(gamma-l)*clamp(p/3),cy,4,E);
   if(p>=3){const g=gamma+(branch-gamma)*clamp(p-3);curve([[gamma,cy],[g,cy]],M,2.7);dot(g,cy,4,M);text('γ',g-4,cy-11,M,12);}
   if(p>=4)for(const d of [-1,1]){
    const k=clamp(p-4),xx=branch+(r-branch)*k,yy=cy-d*.31*H*k,color=d>0?P:E;
    curve([[branch,cy],[xx,yy]],color,2.5);dot(xx,yy,4,color);text(d>0?'e⁺':'e⁻',xx-15,yy+d*-8,color,11);
   }
   row(0,s('驱动电子','Drive electrons'),'240 MeV',E);row(1,s('材料','Target'),'W');
   row(2,s('转换','Conversion'),p<3?'e⁻':p<4?'e⁻ → γ':'γ → e⁻ + e⁺',p<4?M:P);
   row(3,s('捕获段','Solenoids'),'7 × 1 m · 0.5 T',G);
  }else{
   title(s('沿直线加速','Along the linac'),'GeV');frame();
   const X=z=>x((313.75-z)/201.75),Y=MeV=>lo-H*MeV/2350,c=a.q<0?E:P;
   const pts=[313.75,312.5,310,264.04,263.96,263.72,255.7,112].map(z=>[X(z),Y(sourceEnergy({point:[0,0,z],positronsVisible:a.q>0&&z<=263.96}))]);
   curve(pts,c,1.9);dot(X(v),Y(D),4,c);
   text('0',l,lo+12,muted,10);text('202 m',r,lo+12,muted,10,'right');
   row(0,s('当前粒子','Particle'),a.positronsVisible?'e⁺':'e⁻',c);row(1,s('能量','Energy'),en,c);
   row(2,s('射频','RF'),'2 856 MHz');row(3,s('出射能量','Exit energy'),'2.35 GeV');
  }
  return;
 }
 if(f.injection){
  const a=f.injection,c=a.q<0?E:P,dt=5.9/.299792458;
  title(s('冲击磁铁电流','Kicker currents'),'0–500 ns');frame();
  for(const k of [-1,1]){
   const col=k<0?V:M;
   curve(series(u=>[x(u),lo-H*pulse(u*500-k*dt)]),col,2);
   dot(x(clamp(a.time/500)),lo-H*(k<0?a.first:a.last),3.4,col);
  }
  curve([[x(clamp(a.time/500)),top],[x(clamp(a.time/500)),lo]],muted,.8);
  text('K1',l,top+11,V);text('K2',r,top+11,M,11,'right');
  row(0,s('支线','Branch'),a.q<0?'e⁻ · BER':'e⁺ · BPR',c);
  row(1,s('凸轨幅度','Orbit bump'),(100*pulse(a.time)).toFixed(1)+' %',G);
  row(2,s('相位推进','Phase advance'),'π');
  row(3,s('下次通过','Next passage'),turnNs.toFixed(2)+' ns');
  return;
 }
 if(f.view==='rings'){
  const p=frac(storagePhase(f.time/24)),B=balance(p);
  title(s('能量偏差','Energy offset'),'keV');frame();
  const y=n=>cy-n/lossKeV*H*.9;
  curve(series(u=>[x(u),y(balance(u).net)],484),G,1.94);
  dot(x(p),y(B.net),4,E);
  text('IP',l,lo+11,muted,10);text('N',mid,lo+11,muted,10,'center');text('IP',r,lo+11,muted,10,'right');
  row(0,s('当前偏差','Offset'),B.net.toFixed(1)+' keV',G);
  row(1,s('每圈能损','Loss per turn'),lossKeV.toFixed(1)+' keV');
  row(2,s('桶间距','RF period'),periodNs.toFixed(3)+' ns');
  row(3,s('束团数 / 桶数','Bunches / buckets'),'120 / 396');
  return;
 }
 const e=eventAt(f.time);
 if(e.t<3){
  title(s('竖直束腰','Vertical waist'),'±1.096 m');frame();
  const d=clamp(e.distance/1.096);
  for(const k of [-1,1]){
   const f=u=>cy+k*.47*H*sigmaY(1.096*u)/sigmaY(1.096);
   curve(series(u=>[x(u),f(2*u-1)]),G,1.75);
   for(const q of [-1,1])dot(x(.5+.5*q*d),f(q*d),3.7,q<0?E:P);
  }
  row(0,s('单束能量','Beam energy'),'2.35 GeV');row(1,s('完整交叉角','Crossing angle'),'22 mrad');
  row(2,'βᵧ*','13.5 mm');row(3,'σᵧ*', (sigmaY(0)*1e6).toFixed(2)+' μm',G);
  return;
 }
 const fit=!!e.fits.length;
 title(fit?s('径迹拟合','Track fit'):s('探测横截面','Transverse view'),'B = 1 T');
 const range=fit?.84:2.19,u=(lo-top+22)/(2*range);
 const proj=([,y,z])=>[mid+z*u,cy-y*u];
 for(const d of [.09,.1325,.175,.81,.89,1.2,1.5,1.969])if(d<range)dot(mid,cy,d*u,rule,false);
 if(e.product)for(const q of [-1,1])curve(series(f=>proj(pathPoint(q,e.travel*f))),q<0?G:V,2);
 for(const t of e.fits)curve(series(v=>proj(traceFit(t,.8*e.fitProgress*v))),t.charge<0?G:V,2);
 for(const h of e.hits)if(h.r<range)dot(...proj(h.measured),fit?2.15:1.9,M);
 let i=0;
 for(const [k,n]of Object.entries(e.counts)){
  const xx=x(.1+i++*.2);
  text(k,xx,h-70,muted,9,'center');text(String(n),xx,h-56,n?M:muted,11,'center',630);
 }
 if(fit){
  for(const t of e.fits)text((t.charge<0?'μ⁻':'μ⁺')+'  p '+t.pT.toFixed(3)+' GeV/c     E '+t.energy.toFixed(3)+' GeV',l,h-(t.charge<0?32:13),t.charge<0?G:V,10,'left',620);
 }else if(e.read){
  const i=Math.min(41,Math.floor(42*clamp((f.time-14)/3))),r=e.records[i];
  text(r.id+' #'+r.channel+' · ADC '+r.adc+' · '+r.timeNs.toFixed(3)+' ns',l,h-33,ink,10);
  text(e.stored?'EMC · '+e.records.filter(r=>r.id==='EMC').map(r=>r.deposit).join(' / ')+' MeV':s('组装事例','Building event')+' · '+(i+1)+' / 42',l,h-14,muted,10);
 }else{
  row(2,s('命中数','Hits'),String(e.hits.length),M);
  row(3,s('一级触发','Trigger'),e.accepted?s('接受','Accepted'):s('等待','Pending'),e.accepted?G:muted);
 }
}
