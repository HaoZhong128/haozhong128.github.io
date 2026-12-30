// Normalized, deterministic teaching maps, independent of any HEPS lattice.
import {observationTurn,tuneObservation,chromaticObservation} from './principle-observation.js';
import {threePanelChartLayout,turnWindow} from './principle-chart-layout.js';
const TAU=2*Math.PI,TURNS=256;
const C={a:'#008e96',b:'#8350bc',gold:'#b87816',red:'#c45159',ink:'#d7e2ee',text:'#172c48',muted:'#60768e'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const control=(key,label,min,max,step,value,unit='')=>({key,label,min,max,step,value,unit});
const normalize=(controls,input={})=>Object.fromEntries(controls.map(c=>{const raw=input?.[c.key],v=raw==null||raw===''?NaN:Number(raw);return [c.key,clamp(Number.isFinite(v)?v:c.value,c.min,c.max)];}));
const metric=(label,value,unit='')=>({label,value,unit});
const source={title:'CERN Accelerator School · A first taste of nonlinear beam dynamics',url:'https://arxiv.org/html/2201.01532v1'};
const linearSource={title:'USPAS 2024 · Linear Motion and Stability',url:'https://www.toddsatogata.net/2024-USPAS/lectures/2024-01-22-pm-UspasAccelPhysics-Lecture.pdf'};
const nonlinearSource={title:'USPAS 2024 · Nonlinear Dynamics and Chaos',url:'https://www.toddsatogata.net/2024-USPAS/lectures/2024-02-01-pm-UspasAccelPhysics-Lecture.pdf'};
const chromaticSource={title:'CERN · 横向动力学与色品校正',url:'https://indico.cern.ch/event/1294829/contributions/5545577/attachments/2700968/4688116/Lecture_2_TLBD.pdf'};
const casSource={title:'CAS Prague 2026 · F. Tecker · Recap transverse beam dynamics, pp. 23–34',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'};
const turnTime=turn=>turn/TURNS*24;
const events=()=>[{id:'launch',label:'初始偏移',time:0},{id:'turn64',label:'第 64 圈',time:6},{id:'turn128',label:'第 128 圈',time:12},{id:'turn256',label:'第 256 圈',time:24}];
const rotation=(x,p,q)=>{const mu=TAU*q,c=Math.cos(mu),s=Math.sin(mu);return [c*x+s*p,-s*x+c*p];};

const tune={
 id:'tune',group:'transverse',title:'横向振荡与工作点',english:'Betatron oscillations & tune',device:'storage',
 summary:'工作点决定每圈横向相位前进多少；同一监测点逐圈采样可看见它。',
 explanation:'粒子绕参考轨道作横向振荡。Q 是每圈的振荡次数；逐圈采样只能识别其小数部分。相空间中的旋转和逐圈位置曲线来自同一个一圈映射，金线标出常见低阶共振位置。',
 formula:'(X, P)ₙ₊₁ = R(2πQ)(X, P)ₙ；R(μ) = [[cos μ, sin μ], [−sin μ, cos μ]]；2J = X² + P²',
 modelNote:'仅展示工作点的小数部分，两平面独立、无误差的一圈线性归一化映射；初始 X = Y = A，P = Pᵧ = 0。X、P 均为无量纲归一化坐标；不对应真实毫米。共振线是参考，在本理想模型中不会单独导致失稳。32 圈映射至 24 秒。环中只跟踪一个连续运动的探针，金点保留最近一次 BPM 采样；曲线和相空间也显示该次采样。连续环上相位采用等相移分布的示意，不表示整数工作点或 HEPS 磁格。',
 keywords:['工作点','横向振荡','betatron','tune','逐圈','共振','相空间'],sources:[casSource,source,linearSource],
 controls:[control('qx','水平工作点 Qₓ',.05,.5,.005,.28),control('qy','垂直工作点 Qᵧ',.05,.5,.005,.31),control('amplitude','初始归一化振幅 A',.1,1.5,.05,.8)],
 presets:[{id:'generic',label:'非整数相位采样',params:{qx:.28,qy:.31,amplitude:.8}},{id:'quarter',label:'四圈重复',params:{qx:.25,qy:.3,amplitude:.8}},{id:'half',label:'半整数参考',params:{qx:.5,qy:.31,amplitude:.8}}],
 events:()=>[0,8,16,32].map(n=>({id:n?'turn'+n:'launch',label:n?'第 '+n+' 圈':'初始偏移',time:n/32*24})),moment(r,time){const s=tuneObservation(r,time);return `最近 BPM 采样：第 ${s.n} 圈 · X = ${s.sample.x.toFixed(3)} · P = ${s.sample.p.toFixed(3)}；水平每圈相移 ${(360*r.params.qx).toFixed(1)}°。环中探针连续前进，单粒子振幅守恒。`;},
 compute(input){const params=normalize(this.controls,input),{qx,qy,amplitude}=params,history=[];let x=amplitude,p=0,y=amplitude,py=0;
  for(let turn=0;turn<=32;turn++){history.push({turn,x,p,y,py});[x,p]=rotation(x,p,qx);[y,py]=rotation(y,py,qy);}
  return {params,turns:32,history,metrics:[metric('水平每圈相移',360*qx,'°'),metric('垂直每圈相移',360*qy,'°'),metric('初始作用量 Jₓ',amplitude**2/2),metric('理想线性运动','振幅守恒')]};
 },draw:drawTune
};
const chromaticity={
 id:'chromaticity',group:'transverse',title:'色品与六极磁铁校正',english:'Chromaticity & sextupole correction',device:'storage',
 summary:'动量差造成工作点展宽；色散处的六极铁可抵消一阶色品。',
 explanation:'四极铁的聚焦强度随动量变化。色散先按动量把粒子横向分开，六极场在这些不同偏移处提供不同的等效四极梯度。校正后工作点更集中，同相激发的质心振荡可保持更久。',
 formula:'Q(δ) = Q₀ + ξδ；ξ = ξnat + βₛDₛ(K₂L)/(4π)；δ = Δp/p；Δk₁L = (K₂L)Dₛδ',
 modelNote:'只研究水平一阶色品：Q₀ = 0.28，ξnat = −8，βₛ = 10 m。17 个等权动量组按 δᵢ = (i−8)σδ/√24 均匀采样，样本 rms 恰为 σδ。同相初始振幅 0.8；无量纲横向坐标。环中只有一组 17 个动量粒子，中央相位图保留最近一次 BPM 采样；色散闭轨偏移在环中均匀放大示意，不表示实际 D(s)。有限组采样可出现再相干。六极铁仅保留色散馈入的线性项，不含几何非线性、纵向振荡、阻尼或集体效应；质心减弱是相位散开，不是单粒子振幅衰减。',
 keywords:['色品','六极铁','chromaticity','sextupole','动量展宽','退相干'],sources:[casSource,source,chromaticSource],
 controls:[control('strength','等效积分六极强度 K₂L',0,50,.5,8*Math.PI,'m⁻²'),control('spread','rms 动量展宽 σδ',.02,.5,.01,.2,'%'),control('dispersion','六极铁处色散 Dₛ',0,.8,.02,.4,'m')],
 presets:[{id:'uncorrected',label:'无六极校正',params:{strength:0,spread:.2,dispersion:.4}},{id:'corrected',label:'一阶色品归零',params:{strength:8*Math.PI,spread:.2,dispersion:.4}},{id:'nodispersion',label:'移至零色散处',params:{strength:8*Math.PI,spread:.2,dispersion:0}}],
 events(r){const decoherence=r.history.find(p=>p.coherence<.5);return [...events(),...(decoherence?[{id:'decoherence',label:'相干幅度首次低于 50%',time:turnTime(decoherence.turn)}]:[])].sort((a,b)=>a.time-b.time);},
 moment(r,time){const n=chromaticObservation(r,time).n;return `第 ${n} 圈 · 色品 ξ = ${r.chromaticity.toFixed(2)}，相干幅度为初始的 ${(100*r.history[n].coherence).toFixed(1)}%；单粒子振幅保持不变。`;},
 compute(input){const params=normalize(this.controls,input),chromaticity=-8+10*params.dispersion*params.strength/(4*Math.PI),groups=Array.from({length:17},(_,i)=>{const delta=(i-8)/Math.sqrt(24)*params.spread/100;return {delta,q:.28+chromaticity*delta,offset:params.dispersion*delta};});
  const history=Array.from({length:TURNS+1},(_,turn)=>{let x=0,p=0;for(const g of groups){x+=.8*Math.cos(TAU*g.q*turn)/groups.length;p-=.8*Math.sin(TAU*g.q*turn)/groups.length;}return {turn,x,p,coherence:Math.hypot(x,p)/.8};});
  const tuneSpread=Math.abs(chromaticity)*16/Math.sqrt(24)*params.spread/100;
  return {params,turns:TURNS,chromaticity,groups,history,tuneSpread,metrics:[metric('校正后水平色品 ξ',chromaticity),metric('全范围工作点展宽',tuneSpread),metric('六极铁馈入系数',params.strength*params.dispersion,'m⁻¹'),metric('第 256 圈相干幅度',history.at(-1).coherence*100,'%')]};
 },draw:drawChromaticity
};

function track(q,strength,x,p){const history=[{turn:0,x,p}];let lossTurn=null;
 for(let turn=1;turn<=TURNS;turn++){[x,p]=rotation(x,p-strength*x*x,q);history.push({turn,x,p});if(Math.hypot(x,p)>4){lossTurn=turn;break;}}
 return {history,lossTurn};
}
const aperture={
 id:'dynamic-aperture',group:'transverse',title:'非线性共振与动态孔径',english:'Nonlinear resonance & dynamic aperture',device:'storage',
 summary:'相同六极踢在不同工作点累积，有限圈数内的存活范围会发生变化。',
 explanation:'六极铁的二次踢会扭曲线性相空间轨迹，并在低阶共振附近显著改变运动。每个初始点都用同一个保辛映射逐圈跟踪；青色初始点完成 256 圈，红色点达到发散阈值。',
 formula:'(X, P)ₙ₊₁ = R(2πQₓ)(X, P − λX²)ₙ；λ = ½(K₂L)β³ᐟ²√εref；共振条件 mQₓ = 整数',
 modelNote:'单平面无耗散 Hénon 映射：薄六极踢后接线性旋转；λ 是无量纲强度。320 个初始点（20 个半径 ×16 个相位）跟踪 256 圈。√(X²+P²)>4 定义数值发散；不是机械孔径。内核半径是从中心向外连续、全部采样相位存活的最大采样半径，网格上限 1.8。有限圈存活不能证明长期稳定；不含垂直耦合、阻尼、色品或真实 HEPS 磁格。',
 keywords:['动态孔径','非线性','共振','六极铁','Hénon','存活','保辛'],sources:[source,nonlinearSource],
 controls:[control('qx','水平工作点 Qₓ',.2,.4,.001,.31),control('strength','归一化六极强度 λ',0,1.4,.05,.7),control('amplitude','探针初始振幅 A',.05,1.8,.05,.8)],
 presets:[{id:'linear',label:'线性参考',params:{qx:.31,strength:0,amplitude:.8}},{id:'third',label:'靠近三阶共振',params:{qx:1/3,strength:1,amplitude:.8}},{id:'detuned',label:'离开三阶共振',params:{qx:.28,strength:.7,amplitude:.8}}],
 events(r){return [...events(),...(r.lossTurn==null?[]:[{id:'loss',label:`探针达到发散阈值 · 第 ${r.lossTurn} 圈`,time:turnTime(r.lossTurn)}])].sort((a,b)=>a.time-b.time);},
 moment(r,time){const n=Math.floor(moment(time));return `第 ${n} 圈 · ${r.lossTurn!==null&&n>=r.lossTurn?`探针已于第 ${r.lossTurn} 圈达到数值发散阈值`:'探针仍在跟踪范围内'}；存活图统计完整 256 圈。`;},
 compute(input){const params=normalize(this.controls,input),probe=track(params.qx,params.strength,params.amplitude,0),launches=[];let coreRadius=0,core=true;
  for(let j=1;j<=20;j++){const radius=1.8*j/20;let all=true;for(let i=0;i<16;i++){const angle=TAU*i/16,x=radius*Math.cos(angle),p=radius*Math.sin(angle),{lossTurn}=track(params.qx,params.strength,x,p);launches.push({x,p,radius,lossTurn});if(lossTurn!==null)all=false;}core=core&&all;if(core)coreRadius=radius;}
  const survival=launches.filter(p=>p.lossTurn===null).length/launches.length;
  return {params,turns:TURNS,...probe,launches,coreRadius,survival,metrics:[metric('采样点 256 圈存活率',survival*100,'%'),metric('连续存活内核半径',coreRadius),metric('探针结果',probe.lossTurn===null?'完成 256 圈':`第 ${probe.lossTurn} 圈发散`),metric('距 3Qₓ = 1',Math.abs(3*params.qx-1))]};
 },draw:drawAperture
};
export const dynamicsEntries=[tune,chromaticity,aperture];

function text(ctx,s,x,y,color=C.muted,size=11,align='left'){ctx.fillStyle=color;ctx.font=`${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(String(s),x,y);}
function line(ctx,pts,color=C.a,width=1.8,dash=[]){if(!pts.length)return;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function dot(ctx,x,y,color=C.a,r=2.4){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill();}
function plot(ctx,x,y,w,h,xmin,xmax,ymin,ymax,xlabel,ylabel){const p={x,y,w,h,X:v=>x+(v-xmin)/(xmax-xmin)*w,Y:v=>y+h-(v-ymin)/(ymax-ymin)*h};for(let i=0;i<=4;i++){line(ctx,[[x+i*w/4,y],[x+i*w/4,y+h]],C.ink,1);line(ctx,[[x,y+i*h/4],[x+w,y+i*h/4]],C.ink,1);if(w>=120||i%2===0)text(ctx,(xmin+(xmax-xmin)*i/4).toFixed(xmax>10?0:2),x+i*w/4,y+h+16,C.muted,10,'center');text(ctx,(ymax-(ymax-ymin)*i/4).toFixed(2),x-7,y+i*h/4+4,C.muted,10,'right');}text(ctx,xlabel,x+w,y+h+33,C.muted,11,'right');text(ctx,ylabel,x,y-12);return p;}
function clipped(ctx,p,fn){ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();fn();ctx.restore();}
function curve(ctx,p,data,xkey,ykey,color=C.a,dash=[]){clipped(ctx,p,()=>line(ctx,data.map(d=>[p.X(d[xkey]),p.Y(d[ykey])]),color,1.8,dash));}
function moment(time,r){return r?observationTurn(r,time):clamp(Number.isFinite(time)?time:0,0,24)/24*TURNS;}
function marker(ctx,p,n,color=C.gold){clipped(ctx,p,()=>line(ctx,[[p.X(n),p.y],[p.X(n),p.y+p.h]],color,1,[3,4]));}
function title(ctx,w,s,time,r){text(ctx,s,16,22,C.text,14);text(ctx,`BPM n = ${Math.floor(moment(time,r))} / ${r?.turns||256}`,w-16,22,C.gold,11,'right');}
function plotBox(area,square=false){const w=area.w-50,h=area.h-64,size=Math.min(w,h);return square?[area.x+38+(w-size)/2,area.y+26,size,size]:[area.x+38,area.y+26,w,h];}
function turnCurve(ctx,p,r,time,ykey='x',color=C.a,dash=[]){const [lo,hi]=turnWindow(time,r.turns);curve(ctx,p,r.history.filter(d=>d.turn>=lo&&d.turn<=hi),'turn',ykey,color,dash);}
function turnPlot(ctx,area,r,time,other,range=1.6){const [lo,hi]=turnWindow(time,r.turns),p=plot(ctx,...plotBox(area),lo,hi,-range,range,'n · 32 圈窗口','横向位置 X [归一化]');turnCurve(ctx,p,r,time);if(other)turnCurve(ctx,p,other,time,'x',C.b,[5,3]);marker(ctx,p,Math.floor(moment(time,r)));return p;}
function phasePlot(ctx,area,r,time,options,range=1.6){
 const p=plot(ctx,...plotBox(area,true),-range,range,-range,range,'X [归一化]','P [归一化]'),n=Math.floor(moment(time,r));
 clipped(ctx,p,()=>{for(const [result,color] of [[r,C.a],[options.compare,C.b]])if(result){
  if(options.trails!==false)for(const point of result.history.filter(d=>d.turn<=n))dot(ctx,p.X(point.x),p.Y(point.p),color,1.5);
  // A lost probe has no later instantaneous state; do not hold its last sample forever.
  if(result.lossTurn==null||n<result.lossTurn){const point=result.history[n];if(point)dot(ctx,p.X(point.x),p.Y(point.p),color,4);}
 }});return p;
}
function primaryLegend(options,subject){const state=options.mode==='b'?'B':options.mode==='a'||options.mode==='ab'?'A':'当前';return `${options.mode==='b'?'紫':'青'}：${state} ${subject}`;}
function drawTune(ctx,w,h,r,time,options={}){
 title(ctx,w,'逐圈振荡、相空间与工作点',time,r);
 const state=options.mode==='b'?'B':options.mode==='a'||options.mode==='ab'?'A':'当前';
 text(ctx,`X：${state}`,16,42,C.a);text(ctx,`Y：${state}`,16+(w-32)/3,42,C.gold);if(options.compare)text(ctx,'X：B',16+2*(w-32)/3,42,C.b);
 const [wave,phase,workingPoint]=threePanelChartLayout(w,h),p=turnPlot(ctx,wave,r,time,options.compare);
 turnCurve(ctx,p,r,time,'y',C.gold,[3,3]);phasePlot(ctx,phase,r,time,options);
 const q=plot(ctx,...plotBox(workingPoint,true),.05,.5,.05,.5,'Qₓ 小数部分','Qᵧ 小数部分');
 line(ctx,[[q.X(.05),q.Y(.05)],[q.X(.5),q.Y(.5)]],C.gold,1,[3,3]);
 line(ctx,[[q.X(1/3),q.y],[q.X(1/3),q.y+q.h]],C.gold,1,[3,3]);text(ctx,'3Qₓ = 1',q.X(1/3)-4,q.y+14,C.gold,10,'right');
 clipped(ctx,q,()=>{dot(ctx,q.X(r.params.qx),q.Y(r.params.qy),C.a,5);if(options.compare){const b=options.compare.params;line(ctx,[[q.X(b.qx)-5,q.Y(b.qy)],[q.X(b.qx)+5,q.Y(b.qy)]],C.b,3);}});
}
function drawChromaticity(ctx,w,h,r,time,options={}){
 title(ctx,w,'动量与相位散开',time,r);
 text(ctx,`${options.mode==='b'?'B':options.mode==='a'||options.mode==='ab'?'A':'当前'} 质心`,16,42,C.a);if(options.compare)text(ctx,'B 质心',w*.35,42,C.b);text(ctx,'单粒子振幅 0.8',w-16,42,C.muted,10,'right');
 const [wave,coherence,momentum]=threePanelChartLayout(w,h);turnPlot(ctx,wave,r,time,options.compare,1);
 const p=plot(ctx,...plotBox(coherence),0,TURNS,0,1.05,'n · 完整 256 圈','相干幅度 |⟨X + iP⟩| / 0.8');
 curve(ctx,p,r.history,'turn','coherence');if(options.compare)curve(ctx,p,options.compare.history,'turn','coherence',C.b,[5,3]);marker(ctx,p,Math.floor(moment(time,r)));
 const q=plot(ctx,...plotBox(momentum),-1,1,.1,.5,'δ [%]','Qₓ');
 clipped(ctx,q,()=>{for(const [result,color] of [[r,C.a],[options.compare,C.b]])if(result){const data=result.groups.map(g=>({delta:g.delta*100,q:g.q}));curve(ctx,q,data,'delta','q',color);for(const g of data)dot(ctx,q.X(g.delta),q.Y(g.q),color,2);}});
}
function drawAperture(ctx,w,h,r,time,options={}){
 title(ctx,w,'薄六极踢后的逐圈轨迹与初始点存活图',time,r);
 text(ctx,`${primaryLegend(options,'256 圈存活')} · 红：发散${options.compare?' · 紫：B 连续内核':''}`,16,42);
 const [wave,phase,survival]=threePanelChartLayout(w,h),p=turnPlot(ctx,wave,r,time,options.compare,2),[lo,hi]=turnWindow(time,r.turns);
 const state=options.mode==='b'?'B':options.mode==='a'||options.mode==='ab'?'A':'当前';
 if(r.lossTurn!==null){
  if(r.lossTurn>=lo&&r.lossTurn<=hi){marker(ctx,p,r.lossTurn,C.red);text(ctx,`${state}：第 ${r.lossTurn} 圈发散`,p.x+p.w-5,p.y+14,C.red,10,'right');}
  else if(r.lossTurn<lo){text(ctx,`${state}：第 ${r.lossTurn} 圈后`,p.x+p.w/2,p.y+22,C.red,11,'center');text(ctx,'无探针数据',p.x+p.w/2,p.y+39,C.red,11,'center');}
 }
 phasePlot(ctx,phase,r,time,options,2);
 const q=plot(ctx,...plotBox(survival,true),-2,2,-2,2,'初始 X₀','初始 P₀');
 clipped(ctx,q,()=>{for(const point of r.launches)dot(ctx,q.X(point.x),q.Y(point.p),point.lossTurn===null?C.a:C.red,2.3);
  if(options.compare){const b=options.compare;line(ctx,Array.from({length:81},(_,i)=>{const a=TAU*i/80;return [q.X(b.coreRadius*Math.cos(a)),q.Y(b.coreRadius*Math.sin(a))];}),C.b,2,[4,3]);}
  dot(ctx,q.X(r.params.amplitude),q.Y(0),C.gold,4);
 });
}
