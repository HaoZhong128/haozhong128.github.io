import {twoPanelChartLayout} from './principle-chart-layout.js';
import {canvasText} from './i18n-core.js';
import {achromatState} from './principle-achromat.js';
import {dispersionState} from './principle-dispersion.js';
const C={teal:'#008e96',blue:'#1763d5',gold:'#b87816',purple:'#8350bc',gray:'#60768e',grid:'#d7e2ee',ink:'#172c48'};
function text(ctx,s,x,y,color=C.gray,align='left'){ctx.fillStyle=color;ctx.font='11px system-ui,sans-serif';ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(canvasText(ctx,s),x,y);}
function line(ctx,p,color=C.teal,dash=[]){ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.strokeStyle=color;ctx.lineWidth=1.7;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function dot(ctx,x,y,color,r=3){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
function panel(ctx,a,title,[xmin,xmax,ymin,ymax],xlabel,ylabel){
 const p={x:a.x+48,y:a.y+42,w:a.w-67,h:a.h-81};p.X=v=>p.x+(v-xmin)/(xmax-xmin)*p.w;p.Y=v=>p.y+p.h-(v-ymin)/(ymax-ymin)*p.h;
 text(ctx,title,a.x+10,a.y+14,C.ink);text(ctx,ylabel,p.x,a.y+31);
 for(let i=0;i<=4;i++){const x=xmin+(xmax-xmin)*i/4,y=ymin+(ymax-ymin)*i/4;line(ctx,[[p.X(x),p.y],[p.X(x),p.y+p.h]],C.grid);line(ctx,[[p.x,p.Y(y)],[p.x+p.w,p.Y(y)]],C.grid);text(ctx,Number(x.toFixed(2)).toString(),p.X(x),p.y+p.h+15,C.gray,'center');text(ctx,Number(y.toFixed(2)).toString(),p.x-7,p.Y(y)+4,C.gray,'right');}
 text(ctx,xlabel,p.x+p.w,p.y+p.h+31,C.gray,'right');return p;
}
function clipped(ctx,p,draw){ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();draw();ctx.restore();}
const primary=o=>o.mode==='b'?C.purple:C.teal;
function momentumColor(p,r,o,second=false){if(second)return C.purple;if(o.mode&&o.mode!=='current')return primary(o);const centered=p.delta-(r.deltaMean??r.delta??0),threshold=(r.spread||0)*.3;return centered<-threshold?C.blue:centered>threshold?C.gold:C.teal;}
export function drawAchromat(ctx,w,h,r,time=0,o={}){
 const {diagram,plot}=twoPanelChartLayout(w,h),s=achromatState(r,time);
 text(ctx,'双弯之间的色散生成与闭合',14,22,C.ink);
 const d=panel(ctx,diagram,'色散沿程变化',[-1,5,-.2,.5],'s [m]','D [m]'),p=panel(ctx,plot,'当前位置与角度',[-5,5,-2,2],'x [mm]','x′ [mrad]');
 clipped(ctx,d,()=>{
  for(const [result,color] of [[r,primary(o)],...(o.compare?[[o.compare,C.purple]]:[])]){line(ctx,result.path.map(v=>[d.X(v.s),d.Y(v.d)]),color,result===r?[]:[5,4]);const q=achromatState(result,time);dot(ctx,d.X(q.s),d.Y(q.d),color,4);}
  line(ctx,[[d.X(s.s),d.y],[d.X(s.s),d.y+d.h]],C.gold,[3,4]);
 });
 for(const [at,name] of [[0,'B1'],[2,'Q'],[4,'B2']])text(ctx,name,d.X(at),d.y+12,C.gray,'center');
 clipped(ctx,p,()=>{for(const [result,second] of [[r,false],...(o.compare?[[o.compare,true]]:[])]){const q=achromatState(result,time);q.particles.forEach(v=>dot(ctx,p.X(v.x*1000),p.Y(v.xp*1000),momentumColor(v,{deltaMean:0},o,second),v.delta===0?2.6:4));}});
}
export function drawDispersionOptics(ctx,w,h,r,time=0,o={}){
 const {diagram,plot}=twoPanelChartLayout(w,h),s=dispersionState(r,time);
 text(ctx,'同一束团 · 当前切面 · 固定坐标',14,22,C.ink);
 const d=panel(ctx,diagram,'质心与 ±1 rms 包络',[0,12,-4,4],'s [m]','x [mm]'),p=panel(ctx,plot,'动量与位置相关',[-.65,.65,-4,4],'δ [%]','x [mm]');
 clipped(ctx,d,()=>{for(const [result,color] of [[r,primary(o)],...(o.compare?[[o.compare,C.purple]]:[])]){
  line(ctx,result.path.map(q=>[d.X(q.s),d.Y(q.x*1000)]),color,result===r?[]:[5,4]);
  for(const sign of [-1,1])line(ctx,result.path.map(q=>[d.X(q.s),d.Y((q.x+sign*q.sigma)*1000)]),color,[2,4]);
  const q=dispersionState(result,time);line(ctx,[[d.X(q.s),d.Y((q.x-q.sigma)*1000)],[d.X(q.s),d.Y((q.x+q.sigma)*1000)]],color);dot(ctx,d.X(q.s),d.Y(q.x*1000),color,4);
 }line(ctx,[[d.X(s.s),d.y],[d.X(s.s),d.y+d.h]],C.gold,[3,4]);});
 clipped(ctx,p,()=>{for(const [result,second] of [[r,false],...(o.compare?[[o.compare,true]]:[])]){
  const q=dispersionState(result,time),color=second?C.purple:primary(o);
  line(ctx,[[-.65,-.0065*q.d],[.65,.0065*q.d]].map(([delta,x])=>[p.X(delta),p.Y(x*1000)]),color,[4,3]);
  q.particles.forEach(v=>dot(ctx,p.X(v.delta*100),p.Y(v.x*1000),momentumColor(v,result,o,second),1.8));
  dot(ctx,p.X(result.delta*100),p.Y(q.x*1000),color,4);
 }});
}
