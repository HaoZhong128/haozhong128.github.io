import {computeSlip,slipState,slipControls,SLIP} from './principle-slip.js';
import {twoPanelChartLayout} from './principle-chart-layout.js';
import {canvasText} from './i18n-core.js';
const signed=(v,d=3)=>(v<0?'−':'+')+Math.abs(v).toFixed(d);
export const slipEntries=[{
 id:'slip-factor',group:'longitudinal',device:'storage',title:'动量压缩与相位滑移',english:'Momentum compaction & phase slip',
 summary:'动量更高的粒子走得更快，也可能走得更远；两种作用共同决定它何时回到观测点。',
 explanation:'正动量压缩因子使高动量粒子的轨道更长，速度增加则缩短飞行时间。η<0 时速度效应占优，正动量偏差粒子提前到达；η>0 时路径效应占优，它反而延后到达。RF 相位稳定正是利用到达时间与能量之间的联系。',
 formula:'δ=Δp/p₀；ΔC/C₀=αcδ；η=αc−1/γ₀²\nΔT/T₀≈ηδ；T=C/(βc)；Δt(n)=n(T−T₀)',
 modelNote:'100 m 示意环，电子 γ₀=3–30；C(δ)=C₀(1+αcδ)，速度由相对论动量精确计算，不含 RF、辐射或横向振荡。图中按同一圈次比较到达时刻，动画 24 s 对应固定 8 μs；轨道偏移放大 100 倍，相对周回相位放大 8 倍，非真实轨迹比例。η=0 仅表示一阶等时，有限 δ 仍可产生高阶残余。本例跨越转变点以解释机制，不代表 HEPS 的能区或磁格。',
 keywords:['momentum compaction','slip factor','transition','alpha','eta','动量压缩','滑移因子','转变能量','相位滑移','到达时间'],
 sources:[{title:'CAS Prague 2026 · I. Karpov · Recap longitudinal beam dynamics, p. 11',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'},{title:'F. Tecker · Longitudinal Beam Dynamics in Circular Accelerators',url:'https://arxiv.org/abs/2011.02932'}],
 controls:slipControls,compute:computeSlip,draw:drawSlip,
 presets:[{id:'path',label:'路径效应占优',params:{gamma:20,alpha:.04,deltaPercent:1.5}},{id:'speed',label:'速度效应占优',params:{gamma:3,alpha:.04,deltaPercent:1.5}},{id:'transition',label:'一阶等时',params:{gamma:5,alpha:.04,deltaPercent:1.5}},{id:'reference',label:'零动量偏差',params:{gamma:20,alpha:.04,deltaPercent:0}}],
 events:r=>[0,1,12,20].map(n=>({id:'turn-'+n,label:n===0?'共同出发':`n = ${n}`,time:n*r.referencePeriodNs/SLIP.windowNs*24})),
 moment(r,time){const s=slipState(r,time);return `t = ${(s.timeNs/1000).toFixed(3)} μs · n₀ = ${s.referenceTurns.toFixed(2)} · ΔT = ${signed(r.periodShiftNs)} ns · Δt(n₀) = ${signed(s.arrivalOffsetNs)} ns`;}
}];
const C={a:'#008e96',b:'#8350bc',gold:'#b87816',blue:'#1763d5',muted:'#60768e',grid:'#d7e2ee',ink:'#172c48'};
function text(ctx,s,x,y,color=C.muted,size=11,align='left'){ctx.fillStyle=color;ctx.font=`${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(canvasText(ctx,s),x,y);}
function line(ctx,ps,color=C.grid,width=1,dash=[]){ctx.beginPath();ps.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
export function drawSlip(ctx,w,h,r,time=0,o={}){
 const {diagram:d,plot:p}=twoPanelChartLayout(w,h);
 text(ctx,'路径与速度共同决定到达时间',12,22,C.ink,12);
 text(ctx,'每圈时间差 · 一阶分解',d.x+6,d.y+12);
 const X=v=>d.x+42+(v+1)/2*(d.w-68),top=d.y+40,row=Math.max(28,Math.min(42,(d.h-70)/3));
 const rows=[['路径项',r.pathTermNs,C.gold],['速度项',r.speedTermNs,C.blue],['合计 ηδT₀',r.linearPeriodShiftNs,C.a]];
 for(const [i,[label,v,color]] of rows.entries()){
  const y=top+i*row;text(ctx,label,d.x+6,y,color,10);line(ctx,[[X(-1),y+10],[X(1),y+10]],C.grid);line(ctx,[[X(0),y+2],[X(0),y+18]],C.muted);
  line(ctx,[[X(0),y+10],[X(v),y+10]],color,7);text(ctx,signed(v)+' ns',d.x+d.w-6,y,color,10,'right');
  if(o.compare){const v2=[o.compare.pathTermNs,o.compare.speedTermNs,o.compare.linearPeriodShiftNs][i];line(ctx,[[X(0),y+19],[X(v2),y+19]],C.b,4);}
 }
 text(ctx,'−1 ns',X(-1),top+3*row-3,C.muted,10,'center');text(ctx,'0',X(0),top+3*row-3,C.muted,10,'center');text(ctx,'+1 ns',X(1),top+3*row-3,C.muted,10,'center');
 const box={x:p.x+42,y:p.y+30,w:p.w-58,h:Math.max(30,p.h-67)},xx=n=>box.x+n/24*box.w,yy=v=>box.y+box.h*(20-v)/40;
 text(ctx,'同圈到达时差 Δt [ns]',box.x,p.y+14);
 for(const n of [0,12,24]){line(ctx,[[xx(n),box.y],[xx(n),box.y+box.h]]);text(ctx,n,xx(n),box.y+box.h+15,C.muted,10,'center');}
 for(const v of [-20,0,20]){line(ctx,[[box.x,yy(v)],[box.x+box.w,yy(v)]],v===0?C.muted:C.grid);text(ctx,v,box.x-7,yy(v)+3,C.muted,10,'right');}
 ctx.save();ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h);ctx.clip();
 for(const [result,color] of [[r,C.a],...(o.compare?[[o.compare,C.b]]:[])]){
  const q=slipState(result,time),points=Array.from({length:25},(_,n)=>[xx(n),yy(n*result.periodShiftNs)]);
  line(ctx,points,color,1.3,[4,4]);if(o.trails!==false)line(ctx,[[xx(0),yy(0)],[xx(q.referenceTurns),yy(q.arrivalOffsetNs)]],color,2.5);
  ctx.beginPath();ctx.arc(xx(q.referenceTurns),yy(q.arrivalOffsetNs),4,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
 }ctx.restore();
 text(ctx,'圈次 n · 正值晚到，负值早到',box.x+box.w/2,box.y+box.h+32,C.muted,10,'center');
}
