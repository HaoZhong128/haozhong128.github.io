import {twoPanelChartLayout} from './principle-chart-layout.js';
import {radiationExcitationState} from './principle-radiation-excitation.js';
import {canvasText} from './i18n-core.js';
const C={teal:'#008e96',purple:'#8350bc',blue:'#527fa8',gray:'#60768e',grid:'#d7e2ee',ink:'#172c48'};
function text(c,s,x,y,color=C.gray,align='left',max=Infinity){c.font='11px system-ui,sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';s=canvasText(c,s);const measure=v=>c.measureText?.(v)?.width??v.length*6;if(measure(s)>max){while(s.length&&measure(s+'…')>max)s=s.slice(0,-1);s+='…';}c.fillText(s,x,y);}
function line(c,p,color,width=1.6,dash=[]){c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);}
function dot(c,x,y,color,r=3){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill();}
function panel(c,a,title,xmax,ymax,xlabel,ylabel,isotropic=false){const p={x:a.x+42,y:a.y+32,w:a.w-55,h:a.h-66};if(isotropic){const size=Math.min(p.w,p.h);p.x+=(p.w-size)/2;p.y+=(p.h-size)/2;p.w=p.h=size;}p.X=x=>p.x+(x+xmax)/(2*xmax)*p.w;p.Y=y=>p.y+p.h-(y+ymax)/(2*ymax)*p.h;text(c,title,a.x,a.y+11,C.ink,'left',a.w);text(c,ylabel,p.x,a.y+26,C.gray,'left',p.w);
 for(const v of [-xmax,0,xmax]){line(c,[[p.X(v),p.y],[p.X(v),p.y+p.h]],C.grid,1);text(c,String(v),p.X(v),p.y+p.h+13,C.gray,'center');}
 for(const v of [-ymax,0,ymax]){line(c,[[p.x,p.Y(v)],[p.x+p.w,p.Y(v)]],C.grid,1);text(c,String(v),p.x-5,p.Y(v)+3,C.gray,'right');}text(c,xlabel,p.x+p.w/2,p.y+p.h+29,C.gray,'center',a.w);return p;}
function clip(c,p,fn){c.save();c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();fn();c.restore();}
export function drawRadiationExcitation(c,w,h,r,t=0,o={}){
 const body={x:12,y:36,w:w-24,h:h-46},gap=20,layout=h<320?{diagram:{...body,w:(body.w-gap)/2},plot:{...body,x:12+(body.w+gap)/2,w:(body.w-gap)/2}}:twoPanelChartLayout(w,h);
 text(c,'物理坐标连续 · 振荡坐标改变',12,20,C.ink,'left',w-24);
 const physical=panel(c,layout.diagram,'原点：电子 · 空心点：新参考',12,3,'x [μm]','x′ [μrad]'),phase=panel(c,layout.plot,'单粒子不变量：2J = q² + p²',.35,.35,'q [√(nm·rad)]','p [√(nm·rad)]',true);
 for(const [result,second] of [[r,false],...(o.compare?[[o.compare,true]]:[])]){
  const s=radiationExcitationState(result,t),color=second||o.mode==='b'?C.purple:C.teal,reference=second||['a','b','ab'].includes(o.mode)?color:C.blue;
  clip(c,physical,()=>{line(c,[[physical.X(s.reference[0]*1e6),physical.Y(s.reference[1]*1e6)],[physical.X(0),physical.Y(0)]],reference,2,second?[3,3]:[]);c.beginPath();c.arc(physical.X(s.reference[0]*1e6),physical.Y(s.reference[1]*1e6),5,0,2*Math.PI);c.strokeStyle=reference;c.lineWidth=1.8;c.stroke();dot(c,physical.X(0),physical.Y(0),color,3);});
  clip(c,phase,()=>{if(o.trails!==false){const radius=Math.sqrt(s.actionNm);line(c,Array.from({length:97},(_,i)=>{const a=i/96*2*Math.PI;return[phase.X(radius*Math.cos(a)),phase.Y(radius*Math.sin(a))];}),color,1.5,second?[4,4]:[]);}line(c,[[phase.X(0),phase.Y(0)],[phase.X(s.normalized[0]),phase.Y(s.normalized[1])]],color,2);dot(c,phase.X(s.normalized[0]),phase.Y(s.normalized[1]),color,3.5);});
 }
}
