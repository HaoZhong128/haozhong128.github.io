import {radiationTime,dampingState,phasePoint,bendingPoint,bendingState,monochromatorState} from './principle-radiation-state.js';
import {canvasText} from './i18n-core.js';
import {dampingEnsemble,dampingSampleHistory,dampingTracers} from './principle-damping-ensemble.js';
const C={a:'#008e96',b:'#8350bc',gold:'#b87816',text:'#172c48',muted:'#60768e',grid:'#d7e2ee',blue:'#527fa8',copper:'#ae6d34'},TAU=Math.PI*2;
const samples=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
function text(ctx,s,x,y,color=C.muted,size=11,align='left',width=Infinity){ctx.font=`${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=color;s=canvasText(ctx,s);const measure=s=>ctx.measureText?.(s)?.width??[...s].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.55)*size,0);if(measure(s)>width){while(s.length&&measure(s+'…')>width)s=s.slice(0,-1);s+='…';}ctx.fillText(s,x,y);}
function line(ctx,points,color=C.a,width=1.8,dash=[]){if(!points.length)return;ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.setLineDash([]);}
function dot(ctx,x,y,color=C.a,r=3){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill();}
function clip(ctx,p,fn){ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();try{fn();}finally{ctx.restore();}}
function layout(w,h){const body={x:12,y:33,w:w-24,h:h-40},gap=20;if(h<320||w/h>1.75){const dw=(body.w-gap)*.49;return{diagram:{...body,w:dw},plot:{...body,x:body.x+dw+gap,w:body.w-dw-gap}};}const dh=Math.min(275,(body.h-gap)*.49);return{diagram:{...body,h:dh},plot:{...body,y:body.y+dh+gap,h:body.h-dh-gap}};}
function header(ctx,w,title,o){text(ctx,title,12,18,C.text,12,'left',o.compare?w-115:w-24);if(o.compare)text(ctx,'紫：B 对照',w-12,18,C.b,11,'right');}
function graph(ctx,a,{xmin,xmax,ymin,ymax,xlabel,ylabel,xticks,yticks,top=27,bottom=32,log=false}){const p={x:a.x+42,y:a.y+top,w:a.w-54,h:a.h-top-bottom};p.X=v=>p.x+((log?Math.log10(v):v)-xmin)/(xmax-xmin)*p.w;p.Y=v=>p.y+p.h-(v-ymin)/(ymax-ymin)*p.h;
 for(const v of xticks){line(ctx,[[p.X(v),p.y],[p.X(v),p.y+p.h]],C.grid,1);text(ctx,v,p.X(v),p.y+p.h+14,C.muted,11,'center');}for(const v of yticks){line(ctx,[[p.x,p.Y(v)],[p.x+p.w,p.Y(v)]],C.grid,1);text(ctx,v,p.x-6,p.Y(v)+3,C.muted,11,'right');}
 text(ctx,ylabel,p.x,a.y+11,C.muted,11,'left',a.w-44);text(ctx,xlabel,p.x+p.w/2,p.y+p.h+29,C.muted,11,'center',a.w-6);return p;}
function frame(fn){return(ctx,w,h,r,time=0,o={})=>{ctx.save();ctx.lineCap='round';ctx.lineJoin='round';try{fn(ctx,w,h,r,radiationTime(time),o||{});}finally{ctx.restore();}};}
const states=(r,o)=>[[r,C.a],...(o.compare?[[o.compare,C.b]]:[])];
const currentName=o=>o.mode==='b'?'B':o.mode==='a'||o.mode==='ab'?'A':'当前';

export const drawDamping=frame((ctx,w,h,r,t,o)=>{
 header(ctx,w,'阻尼与扩散 · 固定标尺',o);const {diagram:d,plot:a}=layout(w,h),phase=graph(ctx,d,{xmin:-.9,xmax:.9,ymin:-150,ymax:150,xlabel:'x（mm）',ylabel:'x′（μrad）',xticks:[-.9,0,.9],yticks:[-150,0,150],bottom:50});
 clip(ctx,phase,()=>{for(const [s,color] of states(r,o)){const state=dampingState(s.params,t),ellipse=(e,c,dash=[])=>line(ctx,samples(101,u=>{const p=phasePoint(e,2,u*TAU);return[phase.X(p.x),phase.Y(p.xp)];}),c,1.6,dash);ellipse(state.emittance,color,[6,4]);if(o.trails!==false)for(const points of dampingTracers(s,t))line(ctx,points.map(p=>[phase.X(p.x),phase.Y(p.xp)]),color,.8);for(const p of dampingEnsemble(s,t).particles)dot(ctx,phase.X(p.x),phase.Y(p.xp),color,s===r?1.7:1.2);}});
 const outside=s=>dampingEnsemble(s,t).particles.filter(p=>Math.abs(p.x)>.9||Math.abs(p.xp)>150).length;
 text(ctx,`连续扩散 2σ · 视窗外 ${o.compare?`A ${outside(r)}/96 · B ${outside(o.compare)}/96`:`${outside(r)}/96`}`,d.x+d.w/2,d.y+d.h-3,C.muted,11,'center',d.w);
 const p=graph(ctx,a,{xmin:0,xmax:24,ymin:0,ymax:12,xlabel:'模型时间（s）',ylabel:'ε（nm·rad）',xticks:[0,12,24],yticks:[0,6,12],top:58});
 text(ctx,r.equilibrium===null?(r.params.excitation===0?'保持初值':'无有限平衡'):`${currentName(o)} 平衡：${r.equilibrium.toFixed(3)}`,p.x,a.y+29,C.gold,11,'left',p.w);
 const overflow=states(r,o).filter(([s])=>s.history.some(v=>v.emittance>12)||dampingSampleHistory(s).some(v=>v.emittance>12)).map(([s])=>(s===r?currentName(o):'B')+' >12 nm·rad');
 text(ctx,overflow.length?'图窗外：'+overflow.join(' · '):'实线：样本 · 虚线：连续扩散',p.x,a.y+44,C.muted,11,'left',p.w);
 clip(ctx,p,()=>{for(const [s,color] of states(r,o)){if(s.equilibrium!==null&&s.equilibrium<=12)line(ctx,[[p.X(0),p.Y(s.equilibrium)],[p.X(24),p.Y(s.equilibrium)]],s===r?C.gold:C.b,1,[2,4]);line(ctx,s.history.map(v=>[p.X(v.time),p.Y(v.emittance)]),color,1,[5,4]);line(ctx,dampingSampleHistory(s).map(v=>[p.X(v.time),p.Y(v.emittance)]),color,1.8);dot(ctx,p.X(t),p.Y(dampingEnsemble(s,t).emittance),color,3.5);}line(ctx,[[p.X(t),p.y],[p.X(t),p.y+p.h]],C.muted,1,[2,4]);});
});

export const drawBending=frame((ctx,w,h,r,t,o)=>{
 header(ctx,w,'电子转弯 · 光沿切线传播',o);const {diagram:d,plot:a}=layout(w,h),X=x=>d.x+12+(x+1)/5*(d.w-24),Y=z=>d.y+25+(1-z/.85)*(d.h-60),compared=['a','b','ab'].includes(o.mode);
 clip(ctx,d,()=>{ctx.fillStyle='#e8eef5';ctx.fillRect(X(0),d.y+20,X(2)-X(0),d.h-43);line(ctx,[[X(-1),Y(0)],[X(4),Y(0)]],C.grid,1,[3,4]);for(const [s,color] of states(r,o)){const at=bendingState(s,t),photon=s===r&&!compared?C.gold:color;if(o.trails!==false)line(ctx,samples(121,u=>{const p=bendingPoint(s,-1+4*u);return[X(p.x),Y(p.z)];}),color,1.8,s===r?[]:[5,4]);for(const point of at.photons){const origin=bendingPoint(s,point.emissionS);if(o.trails!==false)line(ctx,[[X(origin.x),Y(origin.z)],[X(point.x),Y(point.z)]],photon,1,[3,4]);dot(ctx,X(point.x),Y(point.z),photon,2.4);}dot(ctx,X(at.electron.x),Y(at.electron.z),color,4);}});
 text(ctx,'2 m 弯铁 · 横向放大',d.x+d.w/2,d.y+12,C.blue,11,'center',d.w);text(ctx,o.compare?'A 青 · B 紫 · 固定比例':o.mode==='b'?'B：紫 · 固定几何比例':o.mode==='a'?'A：青 · 固定几何比例':'青：电子 · 金：光子',d.x+d.w/2,d.y+d.h-3,C.muted,11,'center',d.w);
 const p=graph(ctx,a,{xmin:-1,xmax:2,ymin:0,ymax:1,xlabel:'光子能量（keV，对数）',ylabel:'谱形 F（ε/εc）',xticks:[.1,1,10,100],yticks:[0,.5,1],top:44,log:true});
 text(ctx,`${currentName(o)} εc = ${r.criticalKeV.toFixed(2)} keV`,p.x,a.y+29,C.gold,11,'left',p.w);
 clip(ctx,p,()=>{for(const [s,color] of states(r,o)){line(ctx,s.spectrum.map(v=>[p.X(v.energyKeV),p.Y(v.value)]),color,1.8,s===r?[]:[5,4]);line(ctx,[[p.X(s.criticalKeV),p.y],[p.X(s.criticalKeV),p.y+p.h]],s===r?C.gold:C.b,1,[3,4]);}});
});

export const drawMonochromator=frame((ctx,w,h,r,t,o)=>{
 header(ctx,w,'双晶选能 · 固定出射高度',o);const {diagram:d,plot:a}=layout(w,h),scale=Math.min((d.w-22)/12,(d.h-85)/2.2),X=x=>d.x+d.w/2+x*scale,Y=y=>d.y+25+(1.9-y)*scale;
 text(ctx,`Si(111) · ${r.energyKeV.toFixed(2)} keV`,d.x+d.w/2,d.y+12,C.text,11,'center',d.w);
 clip(ctx,d,()=>{for(const [s,color] of states(r,o)){const g=s.geometry,at=monochromatorState(s,t),points=[[-6,0],g.first,g.second,[6,1.4]];if(o.trails!==false)line(ctx,points.map(p=>[X(p[0]),Y(p[1])]),color,1.8,s===r?[]:[5,4]);if(s===r)for(const c of [g.first,g.second])line(ctx,[-1,1].map(sign=>[X(c[0]+sign*.65*Math.cos(s.theta)),Y(c[1]+sign*.65*Math.sin(s.theta))]),C.blue,7);if(s===r){line(ctx,[[X(g.first[0]),Y(0)],[X(.55),Y(0)]],C.grid,1,[3,4]);line(ctx,[[X(.6),Y(0)-5],[X(.6),Y(0)+5]],C.muted,3);const rejectedX=-6+at.distance;if(rejectedX<=.55)dot(ctx,X(rejectedX),Y(0),C.gold,2.3);}dot(ctx,X(at.position[0]),Y(at.position[1]),color,3.5);}});
 const axisY=d.y+d.h-26,energyX=e=>d.x+16+(e-2)/14*(d.w-32);line(ctx,[[energyX(2),axisY],[energyX(16),axisY]],C.grid,1.6);for(const e of [2,8,16])text(ctx,e,energyX(e),axisY+14,C.muted,11,'center');for(const [s,color] of states(r,o))line(ctx,[[energyX(s.energyKeV),axisY-5],[energyX(s.energyKeV),axisY+5]],color,2);text(ctx,'中心能量（keV）',d.x+d.w/2,axisY-12,C.muted,11,'center',d.w);
 const p=graph(ctx,a,{xmin:-20,xmax:20,ymin:0,ymax:1,xlabel:'E − 各自 E₀（eV）',ylabel:'局部谱 · 相对传输',xticks:[-20,0,20],yticks:[0,.5,1],top:44});text(ctx,'各自中心对齐',p.x,a.y+29,C.muted,11,'left',p.w);
 clip(ctx,p,()=>{for(const [s,color] of states(r,o))line(ctx,s.spectrum.map(v=>[p.X(v.offsetEV),p.Y(v.value)]),color,1.8,s===r?[]:[5,4]);});
});
