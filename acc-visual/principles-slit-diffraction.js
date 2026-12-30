import {computeSlitDiffraction,slitControls,slitSnapshot,slitPhasors,SLIT} from './principle-slit-diffraction.js';
import {twoPanelChartLayout} from './principle-chart-layout.js';
export const slitDiffractionEntries=[{
 id:'slit-diffraction',group:'beamline-optics',title:'狭缝与衍射',english:'Slit aperture & Fraunhofer diffraction',
 summary:'狭缝越窄，透过的光越少，衍射主瓣却越宽；缝内各处的波叠加形成明暗条纹。',
 comparisonNote:'叶片收起 · 开口与屏幕分列显示',
 explanation:'狭缝首先限制能通过的空间范围。对相干光，同一开口内各处的波在某个观察方向上存在光程差：正前方同相叠加形成中央亮纹；第一暗纹方向上，不同位置的贡献相互抵消。这里沿屏幕正向扫描，左图用首尾相接的箭头表示波的复振幅相加，右图显示强度。负向条纹与正向对称。',
 formula:'λ = hc/E，β = πa sinθ/λ\nA(θ)/A(0) = sinβ/β\nI(θ)/I(0) = (sinβ/β)²\na sinθ₁ = λ，中央主瓣全宽 = 2L tanθ₁',
 modelNote:'理想一维单狭缝，均匀、完全相干、单色平面波垂直入射；固定屏距 L = 20 m。以半缝宽定义的菲涅耳数 (a/2)²/(λL) < 0.018，使用夫琅禾费远场模型。忽略有限相干性、叶片粗糙度、反射及另一横向的衍射。每组曲线按自身中心峰值归一，不能用峰高比较光量；相对透过量另按相同入射光子通量密度、12 μm 开口为基准给出。屏幕仅显示 ±150 μrad，远端尾部未画出。缝宽、角度及纵向距离采用不同固定示意比例；参数不代表 HEPS 实际线站。',
 device:'beamlines',keywords:['狭缝','衍射','夫琅禾费','相干','光程差','sinc','Fraunhofer','暗纹','相位相加'],
 sources:[{title:'MIT OCW · 单缝衍射与强度分布',url:'https://ocw.mit.edu/courses/8-02t-electricity-and-magnetism-spring-2005/d29b4747c80d0b106628c1af86541ffa_ch14_inter_diffr.pdf'},{title:'ESRF · Coherent Diffraction by Slits',url:'https://www.esrf.fr/UsersAndScience/Publications/Highlights/2001/methods/METH1.html'}],
 controls:slitControls,compute:computeSlitDiffraction,
 presets:[{id:'narrow',label:'收小狭缝',params:{widthUM:2,energyKeV:8}},{id:'wide',label:'打开狭缝',params:{widthUM:12,energyKeV:8}},{id:'hard',label:'提高光子能量',params:{widthUM:4,energyKeV:12}}],
 events:r=>[{id:'center',label:'中央亮纹',time:0},{id:'dark',label:'第一暗纹',time:r.firstMinimumRad/SLIT.maxAngleRad*24},{id:'side',label:'第一旁瓣',time:r.sideMaximumRad/SLIT.maxAngleRad*24},{id:'end',label:'扫描末端',time:24}],
 moment(r,time){const s=slitSnapshot(r,time);return `观察角 θ=${(s.thetaRad*1e6).toFixed(2)} μrad · 屏幕 y=${s.screenMM.toFixed(3)} mm；I/I(0)=${s.intensity.toFixed(4)}。${s.description}。`;},
 draw:drawSlitDiffraction
}];
const mint='#008e96',purple='#8350bc',gray='#8192a8',grid='#dce5f1';
function text(ctx,str,x,y,color=gray,size=11,align='left'){ctx.font=`${size}px system-ui, sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(str,x,y);}
function path(ctx,points,color,width=1.5,dash=[]){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function arrow(ctx,a,b,color,width=1.5){path(ctx,[a,b],color,width);const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);if(length<3)return;const ux=dx/length,uy=dy/length,h=Math.min(4,length*.4);path(ctx,[[b[0]-h*ux+h*.5*uy,b[1]-h*uy-h*.5*ux],b,[b[0]-h*ux-h*.5*uy,b[1]-h*uy+h*.5*ux]],color,width);}
function dot(ctx,x,y,color,r=3){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
export function drawSlitDiffraction(ctx,w,h,r,time,options={}){
 const {diagram:d,plot:p}=twoPanelChartLayout(w,h),s=slitSnapshot(r,time),other=options.compare;
 text(ctx,'狭缝内的波怎样相加',14,23,'#294360',13);text(ctx,'固定比例',w-14,23,gray,11,'right');
 text(ctx,'复振幅 · 各组中心峰值归一',d.x+8,d.y+13,gray,10);
 const radius=Math.max(1,Math.min((d.w-74)/2,(d.h-92)/2)),cx=d.x+d.w/2,cy=d.y+36+radius;
 ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.strokeStyle=grid;ctx.lineWidth=1;ctx.stroke();
 path(ctx,[[cx-radius,cy],[cx+radius,cy]],grid,1);path(ctx,[[cx,cy-radius],[cx,cy+radius]],grid,1);
 text(ctx,'Re',cx+radius+6,cy+4,gray,9);text(ctx,'Im',cx-6,cy-radius-6,gray,9);
 const phasor=(result,color)=>{const chain=slitPhasors(result,s.thetaRad),toPoint=p=>[cx+p[0]*radius,cy-p[1]*radius];for(let i=1;i<chain.length;i++)arrow(ctx,toPoint(chain[i-1]),toPoint(chain[i]),color,.8);arrow(ctx,[cx,cy],toPoint(chain.at(-1)),color,2.8);dot(ctx,...toPoint(chain.at(-1)),color,2.6);};
 phasor(r,mint);if(other)phasor(other,purple);
 const label=other||options.mode==='a'?'A':options.mode==='b'?'B':'当前';
 text(ctx,`${label} |A| ${s.amplitude.toFixed(3)}`,d.x+8,d.y+d.h-22,mint,11);if(other)text(ctx,`B |A| ${slitSnapshot(other,time).amplitude.toFixed(3)}`,d.x+d.w/2,d.y+d.h-22,purple,11);
 text(ctx,'细箭头逐段相加 · 粗箭头为合成振幅',d.x+8,d.y+d.h-5,gray,10);
 const x=p.x+37,y=p.y+32,pw=p.w-54,ph=p.h-68,X=v=>x+(v*1e6+150)/300*pw,Y=v=>y+ph*(1-v);
 text(ctx,'相对强度 I / I(0)',x,p.y+12);text(ctx,'各组峰值归一 · 透过量见参数读数',x,p.y+26,gray,9);
 for(const theta of [-150,-75,0,75,150]){path(ctx,[[X(theta*1e-6),y],[X(theta*1e-6),y+ph]],grid,1);text(ctx,String(theta),X(theta*1e-6),y+ph+15,gray,10,'center');}
 for(const intensity of [0,.5,1]){path(ctx,[[x,Y(intensity)],[x+pw,Y(intensity)]],grid,1);text(ctx,String(intensity),x-7,Y(intensity)+4,gray,10,'right');}
 text(ctx,'观察角 θ [μrad]',x+pw,y+ph+31,gray,10,'right');
 ctx.save();ctx.beginPath();ctx.rect(x,y,pw,ph);ctx.clip();
 const curve=(result,color,secondary=false)=>{if(options.trails!==false)path(ctx,result.curve.map(q=>[X(q.thetaRad),Y(q.intensity)]),color,1.8,secondary?[5,3]:[]);const q=slitSnapshot(result,time);dot(ctx,X(q.thetaRad),Y(q.intensity),color,3.5);};
 curve(r,mint);if(other)curve(other,purple,true);path(ctx,[[X(s.thetaRad),y],[X(s.thetaRad),y+ph]],gray,1,[3,3]);ctx.restore();
}
