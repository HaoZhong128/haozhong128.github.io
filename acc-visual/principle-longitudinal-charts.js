// Screen-space layouts keep type readable independently of apparatus geometry.
import {canvasText} from './i18n-core.js';
import {rfPosition,injectionPosition,injectionPoint,INJECTION_MOTION,bunchMotion} from './principle-motion.js';
import {bunchArrival} from './principle-bunch-state.js';
const PI=Math.PI,TAU=2*PI;
const C={mint:'#008e96',gold:'#b87816',blue:'#1763d5',compare:'#8350bc',muted:'#60768e',grid:'#d7e2ee',ink:'#172c48',panel:'#f5f8fc',copper:'#ae6d34'};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rounded=(v,n=2)=>Number(v.toFixed(n));
const deg=v=>v*180/PI;
const wrap=v=>((v+PI)%TAU+TAU)%TAU-PI;

export function longitudinalLayout(w,h){
 const x=12,y=32,width=w-24,height=h-y-6,gap=14;
 const side=w>=540&&(w/h>=1.9||h<400);
 if(side){const dw=(width-gap)*.47;return {diagram:{x,y,w:dw,h:height},plot:{x:x+dw+gap,y,w:width-dw-gap,h:height}};}
 const dh=h<280?Math.max(44,Math.min(78,height*.34)):Math.min(260,(height-gap)*.49);
 return {diagram:{x,y,w:width,h:dh},plot:{x,y:y+dh+gap,w:width,h:height-dh-gap}};
}
export function rfDiagramGeometry(a){
 const height=Math.min(114,a.h*.54),cy=a.y+a.h*.4;
 return {left:a.x+a.w*.33,right:a.x+a.w*.67,cy,height,x:a.x+8,y:a.y+2,w:a.w-16,h:a.h-4};
}
function text(ctx,value,x,y,color=C.muted,size=11,align='left',maxWidth=Infinity){
 ctx.font=`${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=color;
 let s=canvasText(ctx,value);const measure=t=>ctx.measureText?.(t)?.width??[...t].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.55)*size,0);
 if(measure(s)>maxWidth){while(s.length&&measure(s+'…')>maxWidth)s=s.slice(0,-1);s+='…';}
 ctx.fillText(s,x,y);
}
function line(ctx,points,color=C.mint,width=2,dash=[]){
 if(!points.length)return;ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.setLineDash([]);
}
function dot(ctx,x,y,color=C.mint,r=4){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill();}
function box(ctx,x,y,w,h,fill=C.panel,stroke=C.grid){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);}
function arrow(ctx,x1,y1,x2,y2,color=C.mint){
 line(ctx,[[x1,y1],[x2,y2]],color,1.8);const a=Math.atan2(y2-y1,x2-x1),s=Math.min(6,Math.hypot(x2-x1,y2-y1)*.3);
 line(ctx,[[x2-s*Math.cos(a-.5),y2-s*Math.sin(a-.5)],[x2,y2],[x2-s*Math.cos(a+.5),y2-s*Math.sin(a+.5)]],color,1.8);
}
function clip(ctx,p,fn){ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();try{fn();}finally{ctx.restore();}}
function header(ctx,w,title,compare){
 text(ctx,title,12,18,C.ink,12,'left',compare?w*.67-20:w-24);
 if(compare)text(ctx,compare,w-12,18,C.compare,11,'right',w*.33-12);
}
function axes(ctx,a,{xmin,xmax,ymin,ymax,xlabel,ylabel,xTicks,yTicks}){
 const p={x:a.x+39,y:a.y+23,w:a.w-51,h:Math.max(8,a.h-55)};
 p.X=v=>p.x+(v-xmin)/(xmax-xmin)*p.w;p.Y=v=>p.y+p.h-(v-ymin)/(ymax-ymin)*p.h;
 const xs=xTicks??[xmin,(xmin+xmax)/2,xmax],ys=yTicks??[ymin,(ymin+ymax)/2,ymax];
 for(const v of xs){line(ctx,[[p.X(v),p.y],[p.X(v),p.y+p.h]],C.grid,1);text(ctx,rounded(v),p.X(v),p.y+p.h+14,C.muted,11,'center');}
 for(const v of ys){line(ctx,[[p.x,p.Y(v)],[p.x+p.w,p.Y(v)]],C.grid,1);text(ctx,rounded(v),p.x-7,p.Y(v)+3,C.muted,11,'right');}
 if(ymin<0&&ymax>0)line(ctx,[[p.x,p.Y(0)],[p.x+p.w,p.Y(0)]],'#9aafc4',1);
 text(ctx,ylabel,p.x,a.y+11,C.muted,11,'left',a.w-43);
 text(ctx,xlabel,p.x+p.w/2,a.y+a.h-2,C.muted,11,'center',a.w-8);
 return p;
}
function frame(draw){return(ctx,w,h,r,time=0,options={})=>{ctx.save();ctx.lineCap='round';ctx.lineJoin='round';try{draw(ctx,w,h,r,clamp(Number.isFinite(time)?time:0,0,24),options||{});}finally{ctx.restore();}};}

export const drawRF=frame((ctx,w,h,r,time,o)=>{
 const state=r.deltaEnergyMeV>.01?'加速':r.deltaEnergyMeV<-.01?'减速':'无净能量交换';
 header(ctx,w,`φ = ${r.params.phaseDeg}° · ${state}`,o.compare?`B · φ=${o.compare.params.phaseDeg}°`:null);
 const l=longitudinalLayout(w,h);
 const voltage=axes(ctx,l.diagram,{xmin:-180,xmax:180,ymin:-2.1,ymax:2.1,xlabel:'RF 相位（°）',ylabel:'V（MV）· 金：此刻 / 灰：到达',xTicks:[-180,0,180],yTicks:[-2,0,2]});
 clip(ctx,voltage,()=>{
  line(ctx,Array.from({length:181},(_,i)=>{const phi=-180+i*2;return [voltage.X(phi),voltage.Y(2*Math.cos(phi*PI/180))];}),C.gold,1.8);
  for(const [v,color] of [[r,C.muted],...(o.compare?[[o.compare,C.compare]]:[])]){line(ctx,[[voltage.X(v.params.phaseDeg),voltage.y],[voltage.X(v.params.phaseDeg),voltage.y+voltage.h]],color,1.2,[3,4]);dot(ctx,voltage.X(v.params.phaseDeg),voltage.Y(v.gapVoltageMV),color,4.5);}
  const phase=wrap((time-12)*PI/3);dot(ctx,voltage.X(deg(phase)),voltage.Y(2*Math.cos(phase)),C.gold,5.5);
  // The ends are the same RF phase. Show the live point on both boundaries
  // so a +180° arrival visibly meets it instead of appearing a cycle away.
  if(Math.abs(phase+PI)<1e-8)dot(ctx,voltage.X(180),voltage.Y(-2),C.gold,5.5);
 });
 const p=axes(ctx,l.plot,{xmin:-180,xmax:180,ymin:-2.1,ymax:2.1,xlabel:'到达相位 φ（°）',ylabel:'ΔK（MeV）',xTicks:l.plot.w>380?[-180,-90,0,90,180]:[-180,0,180],yTicks:[-2,0,2]});
 clip(ctx,p,()=>{line(ctx,r.wave.map(v=>[p.X(v.phaseDeg),p.Y(v.gainMeV)]));for(const [v,color,dash] of [[r,C.blue,[3,4]],...(o.compare?[[o.compare,C.compare,[5,4]]]:[])]){line(ctx,[[p.X(v.params.phaseDeg),p.y],[p.X(v.params.phaseDeg),p.y+p.h]],color,1.5,dash);dot(ctx,p.X(v.params.phaseDeg),p.Y(v.deltaEnergyMeV),color,4.5);}});
});

export const drawBucket=frame((ctx,w,h,r,time,o)=>{
 const identity=o.mode==='b'?'紫：B':o.mode==='a'||o.mode==='ab'?'青：A':'青：当前';
 header(ctx,w,`金：分界线 · ${identity}轨道`,o.compare?'紫：B 轨道':null);
 const p=axes(ctx,{x:12,y:32,w:w-24,h:h-38},{xmin:-180,xmax:180,ymin:-5.5,ymax:5.5,xlabel:'相位偏差 φ（°，360° 折回）',ylabel:'归一化能差 p（1）',xTicks:w>520?[-180,-90,0,90,180]:[-180,0,180],yTicks:h<240?[-4,0,4]:[-4,-2,0,2,4]});
 clip(ctx,p,()=>{
  ctx.beginPath();r.separatrix.forEach((v,i)=>i?ctx.lineTo(p.X(deg(v.phase)),p.Y(v.pUpper)):ctx.moveTo(p.X(deg(v.phase)),p.Y(v.pUpper)));[...r.separatrix].reverse().forEach(v=>ctx.lineTo(p.X(deg(v.phase)),p.Y(v.pLower)));ctx.closePath();ctx.fillStyle='#e3f3f2';ctx.fill();
  for(const level of [.2,.65,1.25,1.8,2.6])for(const sign of [-1,1]){let segment=[];for(let i=0;i<=180;i++){const phase=-PI+TAU*i/180,val=2*r.a*(level-1+Math.cos(phase));if(val>=0)segment.push([p.X(deg(phase)),p.Y(sign*Math.sqrt(val))]);else if(segment.length){line(ctx,segment,'#a4c8cb',1);segment=[];}}line(ctx,segment,'#a4c8cb',1);}
  for(const [v,color,dash] of [[r,C.mint,[]],...(o.compare?[[o.compare,C.compare,[5,4]]]:[])]){
   for(const field of ['pUpper','pLower'])line(ctx,v.separatrix.map(q=>[p.X(deg(q.phase)),p.Y(q[field])]),color===C.mint?C.gold:color,1.8,dash);
   const end=Math.min(v.trajectory.length-1,Math.round(time/24*(v.trajectory.length-1)));
   if(o.trails!==false){let segment=[],previous=null;for(const q of v.trajectory.slice(Math.max(0,end-420),end+1)){const phi=wrap(q.phase);if(previous!==null&&Math.abs(phi-previous)>PI){line(ctx,segment,color,2,dash);segment=[];}segment.push([p.X(deg(phi)),p.Y(q.p)]);previous=phi;}line(ctx,segment,color,2,dash);}
   const q=v.trajectory[end],x=p.X(deg(wrap(q.phase))),y=p.Y(q.p);dot(ctx,x,y,color,5);
   const dx=q.p*180/PI*p.w/360,dy=v.a*Math.sin(q.phase)*p.h/11,len=Math.hypot(dx,dy);
   if(len>1e-6)arrow(ctx,x,y,x+dx/len*24,y+dy/len*24,color);
  }
  dot(ctx,p.X(0),p.Y(0),C.ink,3);for(const x of [-179,179]){line(ctx,[[p.X(x)-4,p.Y(0)-4],[p.X(x)+4,p.Y(0)+4]],C.copper,2);line(ctx,[[p.X(x)-4,p.Y(0)+4],[p.X(x)+4,p.Y(0)-4]],C.copper,2);}
 });
});

function pairedPlots(w,h){
 const side=h<300||w/h>1.7,gap=18,width=w-24,height=h-38;
 if(side){const dw=(width-gap)/2;return [{x:12,y:32,w:dw,h:height},{x:12+dw+gap,y:32,w:dw,h:height}];}
 const dh=(height-gap)/2;return [{x:12,y:32,w:width,h:dh},{x:12,y:32+dh+gap,w:width,h:dh}];
}
export const drawBunch=frame((ctx,w,h,r,time,o)=>{
 header(ctx,w,!o.mode||o.mode==='current'?'金：早到 · 蓝：晚到':o.mode==='b'?'紫：B 粒子':'青：A 粒子',o.compare?'紫：B 粒子':null);
 const [a,b]=pairedPlots(w,h),motion=bunchMotion(time);
 const p=axes(ctx,a,{xmin:-.25,xmax:1.25,ymin:-100,ymax:100,xlabel:'漂移位置 z（m）',ylabel:'到达时间 τ（ps）',xTicks:[0,.5,1],yTicks:[-60,0,60]});
 const q=axes(ctx,b,{xmin:-65,xmax:65,ymin:-100,ymax:100,xlabel:'入口 τ入（ps）',ylabel:'当前 τ（ps）· 虚线：出口',xTicks:[-60,0,60],yTicks:[-60,0,60]});
 const populations=[[r,null],...(o.compare?[[o.compare,C.compare]]:[])];
 const color=(v,override)=>override||(o.mode&&o.mode!=='current'?C.mint:v.id<31/3?C.gold:v.id>31*2/3?C.blue:C.mint);
 clip(ctx,p,()=>{const half=.075*r.params.driftM;box(ctx,p.X(-half),p.y,p.X(half)-p.X(-half),p.h,'#f7eedf',C.copper);for(const [s,override] of populations){line(ctx,[[p.X(s.params.driftM),p.y],[p.X(s.params.driftM),p.y+p.h]],override||C.muted,1,[3,4]);for(const v of s.particles){const c=color(v,override);if(o.trails!==false){ctx.globalAlpha=.35;line(ctx,v.trajectory.map(n=>[p.X(n.z),p.Y(n.tPs)]),c,1,override?[4,3]:[]);ctx.globalAlpha=1;}dot(ctx,p.X((motion.center+4)/8*s.params.driftM),p.Y(bunchArrival(v,motion.fraction)),c,v.id%5===0?3.3:2.3);}}});
 clip(ctx,q,()=>{for(const [s,override] of populations){ctx.globalAlpha=.45;line(ctx,s.particles.map(v=>[q.X(v.tInPs),q.Y(v.tOutPs)]),override||C.muted,1.5,[4,3]);ctx.globalAlpha=1;for(const v of s.particles)dot(ctx,q.X(v.tInPs),q.Y(bunchArrival(v,motion.fraction)),color(v,override),2.7);}});
});

export const drawInjection=frame((ctx,w,h,r,time,o)=>{
 header(ctx,w,'踢轨匹配 · 横向偏移放大',o.compare?'B 对照（紫色）':null);
 const l=longitudinalLayout(w,h),a=l.diagram,compact=a.h<90,cy=a.y+a.h*(compact?.22:.38),kickX=a.x+a.w*.43,x0=a.x+6,x1=a.x+a.w-6,scale=(x1-kickX)/INJECTION_MOTION.target,vertical=Math.max(8,Math.min(44,a.h*.22));
 const project=(s,x)=>{const v=injectionPoint(x,s.residualMrad,s.params.timingNs);return [kickX+v[0]*scale,cy-v[1]*vertical/(INJECTION_MOTION.target*.45)];};
 box(ctx,kickX-INJECTION_MOTION.halfLength*scale,cy-vertical,2*INJECTION_MOTION.halfLength*scale,vertical*2,'#f7eedf',C.gold);
 line(ctx,[[x0,cy],[x1,cy]],C.muted,1,[4,4]);
 clip(ctx,{x:x0,y:a.y,w:x1-x0,h:Math.max(18,a.h*.63)},()=>{for(const [s,c] of [[r,C.mint],...(o.compare?[[o.compare,C.compare]]:[])]){if(o.trails!==false)line(ctx,[project(s,(x0-kickX)/scale),project(s,0),project(s,INJECTION_MOTION.target)],c,2,c===C.compare?[4,3]:[]);const [x,y]=project(s,injectionPosition(s,time));dot(ctx,x,y,c,4.5);}});
 const slotY=a.y+a.h-19,slotX=t=>a.x+a.w/2+t*a.w*.17;
 for(const t of [-2,0,2]){box(ctx,slotX(t)-21,slotY,42,18,t===0?'#e3f3f2':'#edf3fa',t===0?C.mint:C.grid);text(ctx,t===0?'空桶':'占用',slotX(t),slotY+13,t===0?C.mint:C.muted,11,'center');}
 for(const [s,c] of [[r,C.mint],...(o.compare?[[o.compare,C.compare]]:[])])arrow(ctx,slotX(s.params.timingNs),slotY-12,slotX(s.params.timingNs),slotY-2,c);
 if(!compact){text(ctx,'踢轨器',kickX,cy-vertical-8,C.gold,11,'center');text(ctx,'RF 桶间隔 2 ns（示意）',a.x,cy+vertical+21,C.muted,11,'left',a.w);}
 const p=axes(ctx,l.plot,{xmin:-3,xmax:3,ymin:0,ymax:2.2,xlabel:'相对空桶时间 t（ns）',ylabel:'踢角 θ（mrad）',xTicks:[-3,0,3],yTicks:[0,1,2]});
 clip(ctx,p,()=>{ctx.fillStyle='#e3f3f2';ctx.fillRect(p.X(-.5),p.y,p.X(.5)-p.X(-.5),p.h);line(ctx,[[p.x,p.Y(1)],[p.x+p.w,p.Y(1)]],C.muted,1,[3,4]);for(const [s,c] of [[r,C.mint],...(o.compare?[[o.compare,C.compare]]:[])]){line(ctx,s.pulse.map(v=>[p.X(v.tNs),p.Y(v.kickMrad)]),c===C.mint?C.gold:c,2,c===C.compare?[5,4]:[]);line(ctx,[[p.X(s.params.timingNs),p.y],[p.X(s.params.timingNs),p.y+p.h]],c,1.5,[3,4]);dot(ctx,p.X(s.params.timingNs),p.Y(s.centralKickMrad),c,4.5);}});
});

export {drawCavityEnvelope as drawCavity} from './principle-cavity-chart.js';

export const drawWake=frame((ctx,w,h,r,time,o)=>{
 header(ctx,w,'实线：当前能差 · 虚线：出口能差',o.compare?'B 对照（紫色）':null);
 // Match the existing 3D apparatus and its entrance/exit events; sigma changes
 // the packet length on this fixed spatial scale, never the camera scale.
 const l=longitudinalLayout(w,h),a=l.diagram,cy=a.y+a.h*.48,ch=Math.min(100,a.h*.6),X=x=>a.x+8+(x+8)/17.5*(a.w-16),left=X(-2.5),right=X(2.5),headWorld=-4+time/24*12.5,head=X(headWorld),pxPerMm=.18*(a.w-16)/17.5;
 const energy=v=>v.energyKeV*clamp((headWorld-v.sMm*.18+2.5)/5,0,1);
 box(ctx,left,cy-ch/2,right-left,ch,'#edf3fa',C.copper);for(let i=0;i<9;i++){const x=left+(i+.3)*(right-left)/9;line(ctx,[[x,cy-ch/2],[x,cy-ch*.31]],C.copper,2);line(ctx,[[x,cy+ch*.31],[x,cy+ch/2]],C.copper,2);}
 if(o.trails!==false)line(ctx,[[X(Math.max(-7,headWorld-1.3)),cy],[head,cy]],C.mint,1.3);
 clip(ctx,{x:a.x,y:a.y,w:a.w,h:a.h},()=>{if(head>left&&r.params.chargeNC>0){const points=[];for(let x=left;x<=Math.min(right,head);x+=1){const d=(head-x)/pxPerMm;points.push([x,cy-ch*.27*(r.params.chargeNC/3)*Math.exp(-d/10)*Math.cos(TAU*d/6)]);}line(ctx,points,C.gold,2);}for(const [s,c] of [[r,null],...(o.compare?[[o.compare,C.compare]]:[])])for(const v of s.slices.filter((_,i)=>i%3===0))dot(ctx,head-v.sMm*pxPerMm,cy-energy(v)/45*ch*.31,c||(v.id===0?C.mint:v.energyKeV<0?C.blue:C.gold),2+v.weight*28);});
 if(a.h>90)text(ctx,'束首在右 · 尾场只向后作用',a.x+a.w/2,a.y+a.h-6,C.gold,11,'center',a.w);
 const p=axes(ctx,l.plot,{xmin:0,xmax:18,ymin:-45,ymax:35,xlabel:'距束首 s（mm） → 束尾',ylabel:'切片 ΔK（keV）',xTicks:[0,9,18],yTicks:[-40,0,30]});
 clip(ctx,p,()=>{for(const [s,c] of [[r,C.blue],...(o.compare?[[o.compare,C.compare]]:[])]){ctx.globalAlpha=.4;line(ctx,s.slices.map(v=>[p.X(v.sMm),p.Y(v.energyKeV)]),c,1.5,[5,4]);ctx.globalAlpha=1;line(ctx,s.slices.map(v=>[p.X(v.sMm),p.Y(energy(v))]),c,2);const v=s.slices.at(-1);dot(ctx,p.X(v.sMm),p.Y(energy(v)),c===C.blue?C.mint:c,4.5);}});
});
