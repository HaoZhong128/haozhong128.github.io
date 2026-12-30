import {readPulse,IMS_AXES} from './hirfl-ims.js';
const n=(x,d=3)=>Number.isFinite(x)?x.toFixed(d):'—';
export function hirflPlot(stage,s,language){const w=(en,zh)=>language==='zh'?zh:en;let title='',description='',svg='',note=w('Synthetic data · fixed axes','合成数据 · 固定坐标轴');
 const axes=(x0,x1,y0,y1,xlabel,ylabel)=>{let a='<path d="M65 20V168H670" class="hirfl-axis"/>';for(let i=0;i<5;i++){const x=65+i*605/4,y=168-i*148/4;a+=`<text x="${x}" y="188" text-anchor="middle">${n(x0+(x1-x0)*i/4,2)}</text><text x="56" y="${y+4}" text-anchor="end">${n(y0+(y1-y0)*i/4,2)}</text>`;}return a+`<text x="670" y="207" text-anchor="end">${xlabel}</text><text x="65" y="12">${ylabel}</text>`;};
 const stroke=(a,b,c,d,color,width=1.6)=>'<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+color+'" stroke-width="'+width+'"/>';
 const line=(points,color,width=2)=>'<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
 const label=(x,y,t,color='#334e68')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" style="fill:'+color+'">'+t+'</text>';
 const pin=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
 const blue='#266ac1',green='#008579',orange='#dd7327';
 if(stage==='mcp'){
  const q=s.detector;
  title=w('Read the leading edge','读取上升沿');
  description=w('A carbon-foil hit produces secondary electrons. The two plates multiply the signal. Find half the pulse height.','碳膜释放的次级电子在两层微通道板中倍增。从阳极波形中找到半高位置。');
  const x=t=>65+605*(t-29.66)/1.04,y=v=>168-148*v/1000;
  svg=axes(29.66,30.70,0,1000,'t / ns',w('Pulse / a.u.','脉冲 / 任意单位'));
  if(q.samples.length){
   svg+=line(q.samples.map(p=>[x(p.timeNs),y(p.value)]),blue,2.5)+q.samples.map(p=>pin(x(p.timeNs),y(p.value),2.2,blue)).join('');
   if(q.timestamp!==null){
    const hit=readPulse(q.samples);svg+=stroke(65,y(hit.half),670,y(hit.half),green)+stroke(x(hit.timeNs),y(hit.half),x(hit.timeNs),168,orange)+pin(x(hit.timeNs),y(hit.half),4.8,orange);
    svg+=label(521,44,n(hit.timeNs,2)+' ns',orange);
   }
  }else{
   svg+=label(368,60,w('MCP multiplication','微通道内倍增'))+label(368,102,q.electrons.length+' e⁻',blue);
   svg+=stroke(204,134,532,134,'#dee9ec',6)+stroke(204,134,204+328*q.electrons.length/80,134,blue,6);
  }
  note=w('50 GHz sampling · illustrative half-height method','50 GHz 采样，半高定时为演示算法');
 }else if(stage==='cooling'){
  title=w('Random motion shrinks','随机运动逐渐收缩');description=w('Mean beam speed stays unchanged','平均束流速度保持不变');svg=axes(-4,4,-4,4,'x / mm','y / mm');for(let i=0;i<54;i++){const r=s.cooling.rmsMm*Math.sqrt((i+.5)/54),a=i*2.4;svg+=`<circle cx="${367.5+r*Math.cos(a)*605/8}" cy="${94-r*Math.sin(a)*148/8}" r="2.7" fill="#ca8056"/>`;}
 }else if(stage==='timing'){
  title=w('Distance divided by corrected time','间距除以校正飞行时间');description='v = 18.046 m / (t₂ − t₁ − δt)';note=w('Calibrated δt = −0.14683 ns · synthetic signals','标定 δt = −0.14683 ns · 合成信号');
  const q=s.timing;svg=`<text x="100" y="48">TOF1</text><text x="390" y="48">TOF2</text><text x="100" y="92" class="hirfl-value">${n(q.start)} ns</text><text x="390" y="92" class="hirfl-value">${n(q.stop)} ns</text><path d="M100 120H620" class="hirfl-axis"/><text x="100" y="156">Δt = ${n(q.flightNs)} ns</text><text x="390" y="156">v/c = ${q.flightNs===null?'—':n(18.046/(q.flightNs*.299792458),5)}</text>`;
 }else if(s.measurement){
  const m=s.measurement;
  if(stage==='turns'){
   const q=m.measurement;
   title=w('Two clocks at the same turn','同一圈上的两只时钟');
   description=q.first?'N = '+n(q.middle,1)+' · T = '+n(q.periodNs,5)+' ns':w('The second pass establishes a period.','重复过膜后才能计算周回时间。');
   // Subtract the tangent at the middle turn. The absolute times stay
   // visible beside the curved residuals from the two independent fits.
   const x=k=>58+k/512*345,y=ps=>142-ps*.72;
   svg=stroke(58,20,58,180,'#92acb9')+stroke(58,142,403,142,'#92acb9')+label(44,15,'ps');
   for(const ps of [-40,0,80,160])svg+=label(33,y(ps)+4,ps);
   for(const k of [0,128,256,384,512])svg+=label(x(k),199,k);
   svg+=label(224,22,w('Curvature after slope removal','扣除线性项后的弯曲'),green);
   if(q.first){
    for(const [fit,samples,c] of [[q.first,m.signals.one,blue],[q.second,m.signals.two,green]]){
     const v=(t,k)=>1000*(t-fit.midpoint-fit.periodNs*(k-fit.middle));
     const dots=samples.filter((p,j)=>j%4===0).map(p=>pin(x(p.turn),y(v(p.timeNs,p.turn)),1.6,c)).join('');
     const curve=samples.filter((p,j)=>j%4===0||j===samples.length-1).map(p=>[x(p.turn),y(v(fit.at(p.turn),p.turn))]);svg+=dots+line(curve,c);
    }
    svg+=stroke(x(q.middle),30,x(q.middle),178,orange,1.8);
   }
   svg+=label(551,29,'TOF1 / ns',blue)+label(551,110,'TOF2 / ns',green);
   for(let j=0;j<2;j++){
    const d=j?m.signals.two:m.signals.one;
    d.slice(-2).forEach((p,k)=>{svg+=label(558,53+j*81+k*22,'N '+p.turn+'    '+n(p.timeNs,2));});
   }
   note=n(q.storageNs/1000,1)+' µs · '+w('require >230 µs, ≥50 pairs in model','需超过 230 µs，模型另取至少 50 对');
  }else if(stage==='calibration'){
   title=w('Known references define Bρ(C)','已知参考离子标定 Bρ(C)');description=`C = vT · ${m.calibration.ready?w('calibration available','标定已建立'):w('adding known references','正在加入已知参考离子')}`;svg=axes(...IMS_AXES.orbit,...IMS_AXES.rigidity,'C / m','Bρ / Tm');const px=x=>65+(x-128.6)/.4*605,py=y=>168-(y-5.455)/.032*148;
   const c=m.calibration;
   if(c.ready){
    let d='';for(let i=0;i<90;i++){const x=128.6+.4*i/89,b=c.rigidity0*(x/c.circumference)**c.exponent;d+=(i?'L':'M')+px(x)+','+py(b);}
    svg+='<path d="'+d+'" stroke="#789aa9" stroke-width="2" fill="none"/>';
    const u=m.measurement.C;svg+=stroke(px(u),22,px(u),168,orange);
    svg+=label(202,42,w('Orange · held-out orbit','橙色为待测轨道'),orange);
   }
   for(const p of c.points)svg+=pin(px(p.C),py(p.rigidity),4,green);
  }else{
   title=w('Mass-to-charge from measured signals','由实测信号推算质荷比');description=`m/q = ${n(m.unknown.massOverQ,6)} u/e`;svg=axes(...IMS_AXES.mass,0,14,'m/q / (u/e)',w('event','事件'));m.records.forEach((r,i)=>svg+=`<circle cx="${65+(r.massOverQ-1.85)/.2*605}" cy="${168-(i+.5)/14*148}" r="4" fill="#328e9d"/>`);if(m.unknown.massOverQ!==null){const x=65+(m.unknown.massOverQ-1.85)/.2*605;svg+=stroke(x,21,x,168,orange,2.2)+label(548,19,w('Orange · test ion','橙色为待测离子'),orange);}
   note=w('Illustrative masses · neither Q nor nuclide identity is measured here','质量为演示值 · 此处不能独立测得 Q 或核素身份');
  }
 }else return null;
 return {title,description,note,svg};
}
