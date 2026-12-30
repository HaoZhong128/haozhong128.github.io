import {computeChicane,chicaneControls,chicaneSnapshot,chicaneTime,CHICANE} from './principle-chicane.js';
import {twoPanelChartLayout} from './principle-chart-layout.js';
export const chicaneEntries=[{
 id:'chicane',group:'longitudinal',title:'磁压缩器与能量啁啾',english:'Magnetic chicane & energy chirp',device:'linac',
 summary:'用四块弯铁产生路径差，观察束团压缩、展宽，以及过压缩后的头尾交换。',
 comparisonNote:'外壳收起 · 各自路径与到达分布',
 explanation:'这里的电子速度均近似光速。高动量电子偏转较小、走较短的路径；让束尾动量高于束首，束尾就能提前到达出口。啁啾方向相反会拉长束团；路径差过大时，原束尾越过原束首。弯铁不改变电子能量，压缩也不会自动消除能散。',
 formula:'ζ = c(t−t参考)，ζ > 0 为晚到的束尾；δ = (p−p₀)/p₀\nδ = hζ₀ + δu；ζ(x) = ζ₀ + ℓ(x,δ)−ℓ(x,0)\n薄踢模型：θδ = θ/(1+δ)，ℓ(x,δ) = x−x入口 + A(x)[secθδ−1]\n出口 R₅₆ = ∂ℓ/∂δ|₀ = −2Lθ secθ tanθ ≈ −2Lθ²\n一阶：ζ出 ≈ (1+hR₅₆)ζ₀ + R₅₆δu',
 modelNote:'独立原理模型，不表示 HEPS 安装了此磁压缩器。四次理想薄踢位于 x=0、1、1.7、2.7 m，偏转符号为 +、−、−、+；两侧斜漂移水平投影 L=1 m，中间平行漂移 0.7 m。A(x) 是已通过的两段斜漂移水平投影之和，出口为 2L。假设 v=c、δ 保持不变；保留此薄踢模型的几何路径差，不包含有限磁铁长度、边缘聚焦、空间电荷、尾场或相干同步辐射。入口 85 个高斯权重采样点经二阶矩匹配，σζ=0.5 mm、非相关 σδ=0.1%。图中使用这些权重计算 RMS。轨道间距、到达时间条和装置采用各自固定的示意比例；播放时间表示观察面扫描，非真实飞行时间。',
 keywords:['chicane','R56','R₅₆','磁压缩','能量啁啾','路径差','过压缩','束长','头尾交换'],
 sources:[{title:'ANL · Magnetic bunch compression (APS LEUTL)',url:'https://arxiv.org/pdf/physics/0008114'},{title:'elegant · 纵向坐标与 momentum chirp',url:'https://ops.aps.anl.gov/manuals/elegant.14.8/node16.html'}],
 controls:chicaneControls,compute:computeChicane,
 presets:[{id:'no-chirp',label:'无能量啁啾',params:{chirp:0,angleMrad:140}},{id:'compress',label:'压缩',params:{chirp:20,angleMrad:140}},{id:'over',label:'过压缩',params:{chirp:40,angleMrad:140}}],
 events:r=>[{id:'start',label:'入口分布',time:0},{id:'first',label:'经过第一块弯铁',time:chicaneTime(0)},{id:'middle',label:'进入平行漂移段',time:chicaneTime(1)},...(r.minimumX>1e-9&&r.minimumX<CHICANE.exit-1e-9?[{id:'minimum',label:'通道内最短束长',time:chicaneTime(r.minimumX)}]:[]),{id:'exit',label:'出口分布',time:chicaneTime(CHICANE.exit)}],
 moment(r,time){const s=chicaneSnapshot(r,time);return `观察面 x=${s.x.toFixed(2)} m · RMS 束长 ${(s.sigma*1000).toFixed(3)} mm（入口 0.500 mm）；${s.description}。圆点追踪原束首，方块追踪原束尾；ζ 向右为晚到。`;},
 draw:drawChicane
}];
const cyan='#008e96',purple='#8350bc',gray='#8192a8',grid='#dce5f1';
function text(c,s,x,y,color=gray,size=11,align='left'){c.font=`${size}px system-ui, sans-serif`;c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(s,x,y);}
function line(c,p,color,width=1.5,dash=[]){c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);}
function dot(c,x,y,color,size=2){c.beginPath();c.arc(x,y,size,0,Math.PI*2);c.fillStyle=color;c.fill();}
function frame(c,b,{title,xmin,xmax,ymin,ymax,xticks,yticks,xlabel}){
 const x=b.x+37,y=b.y+31,w=Math.max(1,b.w-50),h=Math.max(1,b.h-68),X=v=>x+(v-xmin)/(xmax-xmin)*w,Y=v=>y+(ymax-v)/(ymax-ymin)*h;
 text(c,title,x,b.y+12,gray,11);
 for(const v of xticks){line(c,[[X(v),y],[X(v),y+h]],grid,1);text(c,String(v),X(v),y+h+14,gray,11,'center');}
 for(const v of yticks){line(c,[[x,Y(v)],[x+w,Y(v)]],grid,1);text(c,String(v),x-6,Y(v)+3,gray,11,'right');}
 text(c,xlabel,x+w,y+h+30,gray,11,'right');return {x,y,w,h,X,Y};
}
export function drawChicane(c,w,h,r,time,options={}){
 const panelWidth=(w-44)/2,{diagram,plot}=h<260?{diagram:{x:12,y:36,w:panelWidth,h:h-46},plot:{x:32+panelWidth,y:36,w:panelWidth,h:h-46}}:twoPanelChartLayout(w,h),s=chicaneSnapshot(r,time),other=options.compare;
 text(c,'到达先后与动量 · 束长沿通道变化',14,23,'#294360',13);text(c,'固定坐标',w-14,23,gray,11,'right');
 const p=frame(c,diagram,{title:'纵向相空间 · δ [%]',xmin:-5.5,xmax:5.5,ymin:-8,ymax:8,xticks:[-5,0,5],yticks:[-8,0,8],xlabel:'ζ [mm] · 右侧晚到'});
 c.save();c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();
 const scatter=(result,color)=>{const q=chicaneSnapshot(result,time);for(const v of q.particles){c.globalAlpha=.25+.75*Math.sqrt(v.weight/result.particles[42].weight);dot(c,p.X(v.z*1000),p.Y(v.delta*100),color,1.7);}c.globalAlpha=1;const head=[p.X(q.headZ*1000),p.Y(-result.params.chirp*CHICANE.sigmaZ*100)],tail=[p.X(q.tailZ*1000),p.Y(result.params.chirp*CHICANE.sigmaZ*100)];c.beginPath();c.arc(...head,4,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=1.6;c.stroke();c.strokeRect(tail[0]-3.5,tail[1]-3.5,7,7);};
 scatter(r,cyan);if(other)scatter(other,purple);c.restore();
 const q=frame(c,plot,{title:'RMS 束长 σζ [mm]',xmin:CHICANE.start,xmax:CHICANE.end,ymin:0,ymax:1.6,xticks:[0,1,1.7,2.7],yticks:[0,.8,1.6],xlabel:'观察面 x [m]'});
 c.save();c.beginPath();c.rect(q.x,q.y,q.w,q.h);c.clip();
 line(c,[[q.x,q.Y(.5)],[q.x+q.w,q.Y(.5)]],gray,1,[2,4]);
 const curve=(result,color,dash=[])=>{if(options.trails!==false)line(c,result.history.map(v=>[q.X(v.x),q.Y(v.sigma*1000)]),color,1.8,dash);const current=chicaneSnapshot(result,time);dot(c,q.X(current.x),q.Y(current.sigma*1000),color,3.5);};
 curve(r,cyan);if(other)curve(other,purple,[5,3]);line(c,[[q.X(s.x),q.y],[q.X(s.x),q.y+q.h]],gray,1,[3,3]);c.restore();
}
