import {diagnosticTime,bpmDisplayState,feedbackDisplayState,vacuumPressureFraction,clipSeriesY} from './principle-diagnostic-state.js';
import {canvasText} from './i18n-core.js';
const C={mint:'#008e96',gold:'#b87816',blue:'#1763d5',purple:'#8350bc',muted:'#60768e',grid:'#d7e2ee',ink:'#172c48',copper:'#ae6d34'},TAU=2*Math.PI;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const numeric=v=>Math.abs(v)>=1e4?v.toExponential(1):Number(v.toFixed(3)).toString();
function label(ctx,s,x,y,color=C.muted,size=11,align='left',width=Infinity){
 ctx.font=`${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=color;s=canvasText(ctx,s);
 const measure=s=>ctx.measureText?.(s)?.width??[...s].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.55)*size,0);
 if(measure(s)>width){while(s.length&&measure(s+'…')>width)s=s.slice(0,-1);s+='…';}ctx.fillText(s,x,y);
}
function line(ctx,points,color=C.mint,width=1.8,dash=[]){if(!points.length)return;ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.setLineDash([]);}
function dot(ctx,x,y,color=C.mint,r=3){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill();}
function cross(ctx,x,y,color=C.gold){line(ctx,[[x-4,y],[x+4,y]],color,1.5);line(ctx,[[x,y-4],[x,y+4]],color,1.5);}
function box(ctx,x,y,w,h,color=C.grid,fill='#f5f8fc'){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);ctx.strokeStyle=color;ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);}
function arrow(ctx,x1,y1,x2,y2,color=C.mint){line(ctx,[[x1,y1],[x2,y2]],color,1.4);const a=Math.atan2(y2-y1,x2-x1),r=Math.min(5,Math.hypot(x2-x1,y2-y1)*.3);line(ctx,[[x2-r*Math.cos(a-.5),y2-r*Math.sin(a-.5)],[x2,y2],[x2-r*Math.cos(a+.5),y2-r*Math.sin(a+.5)]],color,1.4);}
function clip(ctx,p,draw){ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();try{draw();}finally{ctx.restore();}}
function layout(w,h){
 const width=w-24,height=h-38,gap=18,side=h<320||w/h>1.75;
 if(side){const dw=(width-gap)*.43;return {diagram:{x:12,y:32,w:dw,h:height},plot:{x:12+dw+gap,y:32,w:width-dw-gap,h:height}};}
 const dh=Math.min(275,(height-gap)*.48);return {diagram:{x:12,y:32,w:width,h:dh},plot:{x:12,y:32+dh+gap,w:width,h:height-dh-gap}};
}
function header(ctx,w,title,compare){label(ctx,title,12,18,C.ink,12,'left',compare?w*.7-20:w-24);if(compare)label(ctx,'紫：B 对照',w-12,18,C.purple,11,'right');}
function graph(ctx,a,{xmin,xmax,ymin,ymax,xlabel,ylabel,xTicks,yTicks,top=24,log=false}){
 const p={x:a.x+42,y:a.y+top,w:a.w-54,h:a.h-top-31};p.X=v=>p.x+(v-xmin)/(xmax-xmin)*p.w;p.Y=v=>p.y+p.h-(log?(Math.log10(v)-Math.log10(ymin))/(Math.log10(ymax)-Math.log10(ymin)):(v-ymin)/(ymax-ymin))*p.h;
 for(const v of xTicks){line(ctx,[[p.X(v),p.y],[p.X(v),p.y+p.h]],C.grid,1);label(ctx,numeric(v),p.X(v),p.y+p.h+14,C.muted,11,'center');}
 for(const v of yTicks){line(ctx,[[p.x,p.Y(v)],[p.x+p.w,p.Y(v)]],C.grid,1);label(ctx,numeric(v),p.x-6,p.Y(v)+3,C.muted,11,'right');}
 label(ctx,ylabel,p.x,a.y+11,C.muted,11,'left',a.w-44);label(ctx,xlabel,p.x+p.w/2,a.y+a.h-2,C.muted,11,'center',a.w-4);return p;
}
function swatch(ctx,x,y,name,color,dash=[],width=70){line(ctx,[[x,y-4],[x+17,y-4]],color,1.8,dash);label(ctx,name,x+22,y,color,11,'left',width-22);}
function frame(draw){return(ctx,w,h,r,time=0,o={})=>{ctx.save();ctx.lineCap='round';ctx.lineJoin='round';try{draw(ctx,w,h,r,diagnosticTime(time),o||{});}finally{ctx.restore();}};}
const patterns=[[],[7,4],[1,4],[8,3,1,3]],channelNames=['R','L','T','B'],channelColors=[C.mint,C.gold,C.blue,C.copper];

export const drawBpm=frame((ctx,w,h,r,t,o)=>{
 header(ctx,w,'四电极信号 · ● 真实  + 标定',o.compare);
 const areas=layout(w,h),d=areas.diagram,hasBars=d.w>=300&&d.h>=150,apertureW=hasBars?d.w*.45:d.w;
 const cx=d.x+apertureW/2,cy=d.y+(d.h-30)/2,radius=Math.min(54,(apertureW-54)/2,(d.h-65)/2),state=bpmDisplayState(r,t),single=!o.mode||o.mode==='current';
 ctx.beginPath();ctx.arc(cx,cy,radius,0,TAU);ctx.strokeStyle=C.grid;ctx.lineWidth=1.5;ctx.stroke();
 line(ctx,[[cx-radius,cy],[cx+radius,cy]],C.grid,1,[3,3]);line(ctx,[[cx,cy-radius],[cx,cy+radius]],C.grid,1,[3,3]);
 const electrodes=[[cx+radius,cy],[cx-radius,cy],[cx,cy-radius],[cx,cy+radius]];
 electrodes.forEach(([x,y],i)=>{box(ctx,x-(i<2?3:9),y-(i<2?9:3),i<2?6:18,i<2?18:6,channelColors[i]);label(ctx,channelNames[i],x+(i===0?13:i===1?-13:0),y+(i===2?-11:i===3?20:4),channelColors[i],11,'center');});
 const pos=(x,y)=>[cx+x/r.radius*radius,cy-y/r.radius*radius];
 dot(ctx,...pos(r.params.x,r.params.y),C.mint,3.5);cross(ctx,...pos(r.measured.x,r.measured.y),C.gold);
 if(o.compare){dot(ctx,...pos(o.compare.params.x,o.compare.params.y),C.purple,3);cross(ctx,...pos(o.compare.measured.x,o.compare.measured.y),C.purple);}
 label(ctx,'孔径半径 20 mm',cx,d.y+d.h-5,C.muted,11,'center',apertureW-4);
 if(hasBars){const bx=d.x+d.w*.51,bw=d.w*.45;label(ctx,'即时幅度 / a.u.',bx,d.y+11,C.muted,11,'left',bw);r.signals.forEach((v,i)=>{const y=d.y+35+i*(d.h-62)/4;label(ctx,channelNames[i],bx,y,channelColors[i]);label(ctx,state.signals[i].toFixed(3),bx+bw,y,channelColors[i],11,'right');box(ctx,bx,y+6,bw,4,C.grid);ctx.fillStyle=channelColors[i];ctx.fillRect(bx,y+6,bw*state.signals[i]/1.55,4);});}
 const p=graph(ctx,areas.plot,{xmin:0,xmax:12,ymin:0,ymax:1.55,xlabel:'局部时间（ns）',ylabel:'信号包络（a.u.）',xTicks:[0,6,12],yTicks:[0,.75,1.5],top:44});
 channelNames.forEach((name,i)=>swatch(ctx,p.x+i*p.w/4,areas.plot.y+29,name,single?channelColors[i]:C.mint,patterns[i],p.w/4));
 clip(ctx,p,()=>{for(const [s,override] of [[r,null],...(o.compare?[[o.compare,C.purple]]:[])]){const at=bpmDisplayState(s,t);for(let i=0;i<4;i++){const c=override||(single?channelColors[i]:C.mint);ctx.globalAlpha=.3;line(ctx,s.waveform.map(v=>[p.X(v.time),p.Y(v.signals[i])]),c,1.4,patterns[i]);ctx.globalAlpha=1;if(o.trails!==false)line(ctx,s.waveform.filter(v=>v.time<=at.localTime).map(v=>[p.X(v.time),p.Y(v.signals[i])]),c,1.8,patterns[i]);dot(ctx,p.X(at.localTime),p.Y(at.signals[i]),c,3);}}line(ctx,[[p.X(state.localTime),p.y],[p.X(state.localTime),p.y+p.h]],C.muted,1,[2,4]);});
});

export const drawVacuum=frame((ctx,w,h,r,t,o)=>{
 header(ctx,w,'稳态压力 · 固定对数标尺',o.compare);
 const areas=layout(w,h),d=areas.diagram,x0=d.x+24,x1=d.x+d.w-24,cy=d.y+d.h*.4,half=Math.min(32,(d.h-82)/2)*Math.cbrt(r.params.conductance/1000),y0=cy-half,tubeH=2*half;
 box(ctx,x0,y0,x1-x0,tubeH,C.muted);line(ctx,[[x0,cy],[x1,cy]],C.grid,1,[3,3]);
 const density=clamp(vacuumPressureFraction(r.peakPressure),0,1),count=Math.round(8+density*46);
 for(let i=0;i<count;i++){const sign=i%2?1:-1,u=(i*.61803398875+t*.022)%1,angle=i*2.39996+t*(i%3+.5),x=(x0+x1)/2+sign*u*(x1-x0-8)/2,y=cy+Math.sin(angle)*half*.72;dot(ctx,x,y,C.blue,1.4);}
 for(const [i,x] of [x0,x1].entries()){line(ctx,[[x,cy+half],[x,cy+half+9]],C.muted,5);box(ctx,x-18,cy+half+9,36,20,C.mint);label(ctx,'泵',x,cy+half+23,C.mint,11,'center');arrow(ctx,x+(i?-20:20),cy+half*.5,x+(i?-4:4),cy+half*.5,C.mint);}
 for(let i=1;i<=3;i++){const x=x0+(x1-x0)*i/4;arrow(ctx,x,y0-14,x,y0-3,C.copper);}
 label(ctx,'均匀放气',d.x+d.w/2,Math.max(d.y+11,y0-22),C.copper,11,'center');label(ctx,'管长 10 m · 分子运动示意',d.x+d.w/2,d.y+d.h-4,C.muted,11,'center',d.w);
 const z=(t/24%1)*10,beamX=x0+z/10*(x1-x0);if(o.trails!==false)line(ctx,[[Math.max(x0,beamX-24),cy],[beamX,cy]],C.mint,1.7);dot(ctx,beamX,cy,C.mint,3.5);
 const p=graph(ctx,areas.plot,{xmin:0,xmax:10,ymin:.001,ymax:100,xlabel:'沿管位置 z（m）',ylabel:'P（μPa，对数刻度）',xTicks:[0,5,10],yTicks:[.001,.01,.1,1,10,100],log:true});
 clip(ctx,p,()=>{for(const [s,c] of [[r,C.mint],...(o.compare?[[o.compare,C.purple]]:[])]){line(ctx,s.profile.map(v=>[p.X(v.z),p.Y(v.pressure*1e6)]),c,2,c===C.purple?[5,4]:[]);const pressure=s.pumpPressure+s.totalLoad/(2*s.conductanceSI)*(z/10)*(1-z/10);dot(ctx,p.X(z),p.Y(pressure*1e6),c,4);}line(ctx,[[p.X(z),p.y],[p.X(z),p.y+p.h]],C.muted,1,[3,4]);});
});

export const drawFeedback=frame((ctx,w,h,r,t,o)=>{
 const state=feedbackDisplayState(r,t),areas=layout(w,h),d=areas.diagram;
 const overflow=Math.abs(state.current.closed)>10||o.compare&&Math.abs(feedbackDisplayState(o.compare,t).current.closed)>10;
 const anyOverflow=r.history.some(v=>Math.abs(v.closed)>10)||o.compare?.history.some(v=>Math.abs(v.closed)>10);
 header(ctx,w,`采样 n=${state.index} · ${overflow?'当前超出纵轴':anyOverflow?'全程含超出纵轴':`延迟 ${r.params.delay} 步`}`,o.compare);
 const bw=(d.w-28)/2,bh=Math.min(48,(d.h-38)/2),left=d.x+4,right=d.x+d.w-bw-4,top=d.y+5,bottom=d.y+d.h-25-bh;
 const positions=[[left,top],[right,top],[right,bottom],[left,bottom]];
 const nodes=[['测量 yₙ',numeric(state.current.closed)],[state.measurementAvailable?'采用 n='+state.measurementIndex:'初始零历史',numeric(state.measurement)],['增量 −g·y',numeric(state.increment)],['下步 u'+state.nextIndex,numeric(state.nextCorrection)]];
 nodes.forEach(([title,value],i)=>{const [x,y]=positions[i];box(ctx,x,y,bw,bh,i===2?C.mint:C.grid,'#fff');label(ctx,title,x+bw/2,y+15,C.muted,11,'center',bw-6);label(ctx,value,x+bw/2,y+bh-8,C.ink,11,'center',bw-6);});
 arrow(ctx,left+bw+2,top+bh/2,right-2,top+bh/2);arrow(ctx,right+bw/2,top+bh+2,right+bw/2,bottom-2);arrow(ctx,right-2,bottom+bh/2,left+bw+2,bottom+bh/2);arrow(ctx,left+bw/2,bottom-2,left+bw/2,top+bh+2,C.blue);
 label(ctx,(o.compare?'A 计算链 · ':'')+'数值 mm · ○ 采用测量',d.x+d.w/2,d.y+d.h-4,C.muted,11,'center',d.w);
 const p=graph(ctx,areas.plot,{xmin:0,xmax:24,ymin:-10,ymax:10,xlabel:'模型时间（s）',ylabel:'轨道位移（mm）',xTicks:[0,12,24],yTicks:[-10,0,10],top:56});
 const labelWidth=p.w/2;swatch(ctx,p.x,areas.plot.y+29,o.compare?'A 开环':'开环',C.gold,[6,4],labelWidth);swatch(ctx,p.x+labelWidth,areas.plot.y+29,o.compare?'A 闭环':'闭环',C.mint,[],labelWidth);
 if(o.compare){swatch(ctx,p.x,areas.plot.y+44,'B 开环',C.purple,[6,4],labelWidth);swatch(ctx,p.x+labelWidth,areas.plot.y+44,'B 闭环',C.purple,[],labelWidth);}
 const curve=(history,field,color,dash)=>{const segments=clipSeriesY(history.map(v=>[v.time,v[field]]),-10,10);ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=1.8;ctx.setLineDash(dash);let previous;for(const [a,b] of segments){if(!previous||previous[0]!==a[0]||previous[1]!==a[1])ctx.moveTo(p.X(a[0]),p.Y(a[1]));ctx.lineTo(p.X(b[0]),p.Y(b[1]));previous=b;}ctx.stroke();ctx.setLineDash([]);};
 clip(ctx,p,()=>{for(const [s,c] of [[r,C.mint],...(o.compare?[[o.compare,C.purple]]:[])]){const at=feedbackDisplayState(s,t);for(const [field,color,dash] of [['open',c===C.purple?c:C.gold,[6,4]],['closed',c,[]]]){ctx.globalAlpha=.3;curve(s.history,field,color,dash);ctx.globalAlpha=1;if(o.trails!==false)curve(s.history.slice(0,at.index+1),field,color,dash);const value=at.current[field];if(Math.abs(value)<=10)dot(ctx,p.X(at.current.time),p.Y(value),color,3.5);else{const y=p.Y(value>0?10:-10),sign=value>0?1:-1;line(ctx,[[p.X(at.current.time)-4,y+sign*7],[p.X(at.current.time),y+sign*1],[p.X(at.current.time)+4,y+sign*7]],color,2);}}
   if(at.measurementAvailable){const x=p.X(at.measurementTime),y=p.Y(clamp(at.measurement,-10,10)),lane=p.y+(c===C.purple?17:8);line(ctx,[[x,y],[x,lane],[p.X(at.current.time),lane]],c,1,[2,3]);ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.strokeStyle=c;ctx.lineWidth=1.8;ctx.stroke();}
  }line(ctx,[[p.X(state.current.time),p.y],[p.X(state.current.time),p.y+p.h]],C.muted,1,[2,4]);});
});
