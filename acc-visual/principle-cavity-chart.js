import {cavityEnvelope,beamLoadingState} from './principle-cavity-state.js';
import {canvasText} from './i18n-core.js';
const C={a:'#008e96',b:'#8350bc',gold:'#b87816',blue:'#527fa8',gray:'#60768e',grid:'#d7e2ee',ink:'#172c48'};
function text(c,s,x,y,color=C.gray,align='left'){c.fillStyle=color;c.font='11px system-ui,sans-serif';c.textAlign=align;c.textBaseline='alphabetic';c.fillText(canvasText(c,s),x,y);}
function line(c,pts,color,width=1.5,dash=[]){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);}
function dot(c,x,y,color){c.beginPath();c.arc(x,y,3.5,0,2*Math.PI);c.fillStyle=color;c.fill();}
function vector(c,p,start,end,color,dash=[]){const a=[p.X(start[0]),p.Y(start[1])],b=[p.X(end[0]),p.Y(end[1])],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);line(c,[a,b],color,1.8,dash);if(length>4){const size=Math.min(7,length*.35),ux=dx/length,uy=dy/length;line(c,[[b[0]-size*ux+size*.45*uy,b[1]-size*uy-size*.45*ux],b,[b[0]-size*ux-size*.45*uy,b[1]-size*uy+size*.45*ux]],color,1.5);}}
function plot(c,a,xmin,xmax,ymin,ymax,label,xlabel,equal=false){let p={x:a.x+42,y:a.y+34,w:a.w-58,h:a.h-65};if(equal){const size=Math.min(p.w,p.h);p.x+=(p.w-size)/2;p.w=p.h=size;}
 p.X=v=>p.x+(v-xmin)/(xmax-xmin)*p.w;p.Y=v=>p.y+p.h-(v-ymin)/(ymax-ymin)*p.h;text(c,label,a.x+4,a.y+12,C.ink);
 for(const v of [xmin,(xmin+xmax)/2,xmax]){line(c,[[p.X(v),p.y],[p.X(v),p.y+p.h]],C.grid,1);text(c,String(v),p.X(v),p.y+p.h+13,C.gray,'center');}
 for(const v of [ymin,(ymin+ymax)/2,ymax]){line(c,[[p.x,p.Y(v)],[p.x+p.w,p.Y(v)]],C.grid,1);text(c,String(v),p.x-5,p.Y(v)+3,C.gray,'right');}text(c,xlabel,p.x+p.w/2,p.y+p.h+28,C.gray,'center');return p;}
function clip(c,p,fn){c.save();c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();fn();c.restore();}
export function drawCavityEnvelope(c,w,h,r,t=0,o={}){draw(c,w,h,r,t,o,false);}
export function drawBeamLoading(c,w,h,r,t=0,o={}){draw(c,w,h,r,t,o,true);}
function draw(c,w,h,r,t,o,loading){
 const state=loading?beamLoadingState:cavityEnvelope,side=h<320,a=side?{x:8,y:26,w:(w-24)/2,h:h-34}:{x:8,y:26,w:w-16,h:(h-42)*.52},b=side?{x:16+(w-24)/2,y:26,w:(w-24)/2,h:h-34}:{x:8,y:34+a.h,w:w-16,h:h-42-a.h};
 text(c,loading?'腔压 = 驱动贡献 + 束流贡献':'腔场包络 · 固定物理时间',12,18,C.ink);
 const ph=plot(c,a,-.25,2.25,-1.25,1.25,loading?(o.mode&&o.mode!=='current'?'虚线：两项贡献 · 实线：腔压':'金：驱动 · 蓝：束流 · 青：腔压'):'复平面：实部与虚部','Re(a)',true),history=plot(c,b,0,loading?24:40,0,1.5,loading?'实线：腔压幅值 · 虚线：无负载':'实线：场幅 · 虚线：反射功率','t [μs]');
 text(c,'Im(a)',ph.x,a.y+28);
 line(c,[[ph.X(0),ph.y],[ph.X(0),ph.y+ph.h]],C.gray,1,[2,3]);
 if(loading)clip(c,history,()=>{c.fillStyle='#e9f4f3';c.fillRect(history.X(6),history.y,history.X(18)-history.X(6),history.h);line(c,[[history.x,history.Y(1)],[history.x+history.w,history.Y(1)]],C.gray,1,[4,4]);});
 for(const [result,second] of [[r,false],...(o.compare?[[o.compare,true]]:[])]){
  const color=second||o.mode==='b'?C.b:C.a,s=state(result,t),samples=Array.from({length:241},(_,i)=>state(result,i/10)),dash=second?[4,3]:[];
  clip(c,ph,()=>{if(o.trails!==false)line(c,samples.filter(v=>v.time<=s.time).map(v=>[ph.X(v.re),ph.Y(v.im)]),color,1,dash);
   if(loading){const genColor=second||['a','b','ab'].includes(o.mode)?color:C.gold,beamColor=second||['a','b','ab'].includes(o.mode)?color:C.blue;vector(c,ph,[0,0],s.generator,genColor,[5,3]);vector(c,ph,s.generator,[s.re,s.im],beamColor,[2,2]);}
   vector(c,ph,[0,0],[s.re,s.im],color);dot(c,ph.X(s.re),ph.Y(s.im),color);
  });
  clip(c,history,()=>{for(const [key,d] of loading?[['field',[]]]:[['field',[]],['reflectedFraction',[4,4]]]){c.globalAlpha=.3;line(c,samples.map(v=>[history.X(v.timeUs),history.Y(v[key])]),color,1,d);c.globalAlpha=1;if(o.trails!==false)line(c,[...samples.filter(v=>v.time<s.time),s].map(v=>[history.X(v.timeUs),history.Y(v[key])]),color,1.8,d);dot(c,history.X(s.timeUs),history.Y(s[key]),color);}
   line(c,[[history.X(s.timeUs),history.y],[history.X(s.timeUs),history.y+history.h]],color,1,[2,3]);});
 }
}
