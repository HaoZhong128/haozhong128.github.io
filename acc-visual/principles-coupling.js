import {computeCoupling,couplingState,couplingControls} from './principle-coupling.js';
import {ellipseCov} from './principle-transverse-state.js';
import {twoPanelChartLayout} from './principle-chart-layout.js';
import {canvasText} from './i18n-core.js';
export const couplingEntries=[{
 id:'coupling',group:'transverse',device:'storage',title:'斜四极磁铁与横向耦合',english:'Skew quadrupole & transverse coupling',
 summary:'转动四极磁铁后，水平偏移能产生垂直踢角；原本独立的两个横向平面开始关联。',
 explanation:'0° 是普通四极铁，分别作用于 x、y 平面；45° 是纯斜四极铁，Δx′ 与 y 成正比，Δy′ 与 x 成正比。观察扁平束流离开磁铁后在垂直方向展开，并比较 x–y′ 相关性。反转转角会反转相关方向。投影发射度增大不等于四维相空间体积增大。',
 formula:'Δx′=−K(cos2θ·x+sin2θ·y)\nΔy′=−K(sin2θ·x−cos2θ·y)\nΣout=MΣinMᵀ；εₓ=√detΣₓ，εᵧ=√detΣᵧ\n√detΣ₄D=常数',
 modelNote:'单个滚转薄四极透镜，s=0；前后漂移 −1 至 4 m，24 s 动画对应固定 5 m 路程。透镜前定义 εₓ=1、εᵧ=0.1 nm·rad，βₓ=βᵧ=5 m，αₓ=αᵧ=0，无初始耦合。确定性样本精确匹配此协方差。各图坐标固定，实线为投影 1 rms 椭圆；散点超范围时裁切。模型忽略边缘场、能散、非线性和辐射；不表示储存环中的平衡发射度或周期性交换。',
 keywords:['coupling','skew quadrupole','roll','4D emittance','斜四极','横向耦合','投影发射度','四维相空间'],
 sources:[{title:'CAS Prague 2026 · F. Tecker · Recap transverse beam dynamics, pp. 14–16, 20, 31',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'},{title:'CAS · V. Ziemann · Imperfections and Correction, pp. 18, 54',url:'https://indico.cern.ch/event/1022988/contributions/4500191/attachments/2319216/3960958/vz_cas21_imperfections_and_corrections.pdf'}],
 controls:couplingControls,compute:computeCoupling,draw:drawCoupling,
 presets:[{id:'normal',label:'普通四极铁',params:{strength:.3,roll:0}},{id:'skew',label:'纯斜四极铁',params:{strength:.3,roll:45}},{id:'reverse',label:'反向斜四极铁',params:{strength:.3,roll:-45}},{id:'off',label:'关闭磁场',params:{strength:0,roll:45}}],
 events:()=>[{id:'entrance',label:'上游束流',time:0},{id:'kick',label:'通过薄透镜',time:4.8},{id:'screen',label:'下游屏幕',time:24}],
 moment(r,time){const s=couplingState(r,time);return `s = ${s.s.toFixed(2)} m · εₓ = ${(s.emittanceX*1e9).toFixed(3)} nm·rad · εᵧ = ${(s.emittanceY*1e9).toFixed(3)} nm·rad · √detΣ = ${(s.volume4D*1e18).toFixed(3)} (nm·rad)²`;}
}];
const C={teal:'#008e96',purple:'#8350bc',gray:'#8194a9',grid:'#d7e2ee',ink:'#172c48',gold:'#b87816'};
function text(ctx,s,x,y,color=C.gray,align='left'){ctx.font='11px system-ui,sans-serif';ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(canvasText(ctx,s),x,y);}
function line(ctx,points,color=C.grid,dash=[]){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function panel(ctx,area,title,axisLabel,extentX,extentY){
 const box={x:area.x+47,y:area.y+34,w:area.w-64,h:area.h-72},X=v=>box.x+(v/extentX+1)/2*box.w,Y=v=>box.y+(1-v/extentY)/2*box.h;
 text(ctx,title,area.x+8,area.y+13,C.ink);
 for(const t of [-1,0,1]){line(ctx,[[X(t*extentX),box.y],[X(t*extentX),box.y+box.h]]);line(ctx,[[box.x,Y(t*extentY)],[box.x+box.w,Y(t*extentY)]]);text(ctx,String(t*extentX),X(t*extentX),box.y+box.h+14,C.gray,'center');text(ctx,String(t*extentY),box.x-7,Y(t*extentY)+4,C.gray,'right');}
 text(ctx,axisLabel,box.x,area.y+29);text(ctx,'x [μm]',box.x+box.w,box.y+box.h+30,C.gray,'right');return {...box,X,Y};
}
export function drawCoupling(ctx,w,h,r,time=0,o={}){
 const {diagram,plot}=twoPanelChartLayout(w,h);text(ctx,'同一切面 · 固定坐标',14,22,C.ink);
 const panels=[{p:panel(ctx,diagram,'横向束斑 x–y','y [μm]',500,500),a:0,b:2},{p:panel(ctx,plot,'跨平面相关 x–y′','y′ [μrad]',500,70),a:0,b:3}];
 for(const {p,a,b} of panels){ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();
  for(const [result,color] of [[r,C.teal],...(o.compare?[[o.compare,C.purple]]:[])]){const state=couplingState(result,time),c=state.covariance,sub=[c[a*4+a],c[a*4+b],c[b*4+a],c[b*4+b]];
   line(ctx,ellipseCov(sub).map(v=>[p.X(v[0]*1e6),p.Y(v[1]*1e6)]),color);
   state.particles.forEach((v,i)=>{ctx.beginPath();ctx.arc(p.X(v[a]*1e6),p.Y(v[b]*1e6),i===0?2.8:1.5,0,2*Math.PI);ctx.fillStyle=i===0&&!o.compare?C.gold:color;ctx.fill();});
  }ctx.restore();
 }
}
