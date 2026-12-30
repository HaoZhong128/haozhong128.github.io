import {twoPanelChartLayout} from './principle-chart-layout.js';
import {canvasText} from './i18n-core.js';
import {periodFieldSum,undulatorInterferenceState} from './principle-undulator-interference.js';
const C={teal:'#008e96',purple:'#8350bc',gold:'#b87816',gray:'#60768e',grid:'#d7e2ee',ink:'#172c48'};
function text(c,s,x,y,color=C.gray,align='left',max=Infinity){c.font='11px system-ui,sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';s=canvasText(c,s);const measure=v=>c.measureText?.(v)?.width??v.length*6;if(measure(s)>max){while(s.length&&measure(s+'…')>max)s=s.slice(0,-1);s+='…';}c.fillText(s,x,y);}
function line(c,p,color,width=1.6,dash=[]){c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);}
function dot(c,x,y,color,r=3){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill();}
function panel(c,a,title,range,ticks,xlabel,ylabel,isotropic=false){const [xmin,xmax,ymin,ymax]=range,p={x:a.x+35,y:a.y+32,w:a.w-47,h:a.h-66};if(isotropic){const size=Math.min(p.w,p.h);p.x+=(p.w-size)/2;p.y+=(p.h-size)/2;p.w=p.h=size;}p.X=x=>p.x+(x-xmin)/(xmax-xmin)*p.w;p.Y=y=>p.y+p.h-(y-ymin)/(ymax-ymin)*p.h;text(c,title,a.x,a.y+11,C.ink,'left',a.w);text(c,ylabel,p.x,a.y+26,C.gray,'left',p.w);
 for(const v of ticks[0]){line(c,[[p.X(v),p.y],[p.X(v),p.y+p.h]],C.grid,1);text(c,String(v),p.X(v),p.y+p.h+13,C.gray,'center');}
 for(const v of ticks[1]){line(c,[[p.x,p.Y(v)],[p.x+p.w,p.Y(v)]],C.grid,1);text(c,String(v),p.x-5,p.Y(v)+3,C.gray,'right');}
 text(c,xlabel,p.x+p.w/2,p.y+p.h+29,C.gray,'center',a.w);return p;
}
function clip(c,p,fn){c.save();c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();fn();c.restore();}
export function drawUndulatorInterference(c,w,h,r,t=0,o={}){
 const short=h<320,base=twoPanelChartLayout(w,h),gap=20,body={x:12,y:36,w:w-24,h:h-46};
 const areas=short?{diagram:{...body,w:(body.w-gap)/2},plot:{...body,x:12+(body.w+gap)/2,w:(body.w-gap)/2}}:base;
 text(c,'同一电子 · 周期辐射的场相加',12,20,C.ink,'left',w-24);
 const p=panel(c,areas.diagram,'场矢量首尾相接',[-13,13,-13,13],[[-12,0,12],[-12,0,12]],'Re(S)','Im(S)',true),q=panel(c,areas.plot,'当前周期数的干涉强度',[-12.5,12.5,0,144],[[-12.5,0,12.5],[0,72,144]],'Δ = (Eγ/E₁ − 1) [%]','|S|² / |E单周期|²');
 for(const [result,secondary] of [[r,false],...(o.compare?[[o.compare,true]]:[])]){
  const state=undulatorInterferenceState(result,t),color=secondary||o.mode==='b'?C.purple:C.teal;
  clip(c,p,()=>{line(c,state.chain.map(([x,y])=>[p.X(x),p.Y(y)]),color,1.6,secondary?[3,3]:[]);state.chain.slice(1).forEach(([x,y])=>dot(c,p.X(x),p.Y(y),color,1.8));line(c,[[p.X(0),p.Y(0)],[p.X(state.real),p.Y(state.imag)]],secondary?color:C.gold,2.8);dot(c,p.X(state.real),p.Y(state.imag),color,3.5);});
  clip(c,q,()=>{const curve=Array.from({length:301},(_,i)=>{const delta=-12.5+25*i/300;return[q.X(delta),q.Y(periodFieldSum(state.count,delta).intensity)];});line(c,curve,color,1.8,secondary?[4,4]:[]);dot(c,q.X(result.params.detuning||0),q.Y(state.intensity),secondary?color:C.gold,4);});
 }
}
